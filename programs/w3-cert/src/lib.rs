//! Programme des certificats 3W.
//! Le compte certificat est la source de vérité. Il n'existe pas d'instruction
//! de transfert : le certificat reste lié au wallet de l'apprenant.

use solana_program::{
    account_info::AccountInfo,
    entrypoint,
    entrypoint::ProgramResult,
    program::invoke_signed,
    program_error::ProgramError,
    pubkey::Pubkey,
    rent::Rent,
    system_instruction,
    sysvar::Sysvar,
};

entrypoint!(process_instruction);

solana_program::declare_id!("CCNysRQDCJR3fCs67Y5emPcNDvsic3Zo282MVgLpHs4D");

const CONFIG_SIZE: usize = 75;
const CERT_SIZE: usize = 526;
const TAG_CONFIG: u8 = 1;
const TAG_CERT: u8 = 2;
const STATUS_AWAITING_LEARNER: u8 = 0;
const STATUS_READY: u8 = 1;
const STATUS_ISSUED: u8 = 2;
const STATUS_REVOKED: u8 = 3;
const KIND_LIVRE: u8 = 0;
const KIND_ECOLE: u8 = 1;
const DEFAULT_MIN_SCORE: u8 = 9;
const DEFAULT_TOTAL_QUESTIONS: u8 = 10;

const ERR_SCORE: u32 = 1;
const ERR_AUTHORITY: u32 = 2;
const ERR_TREASURY: u32 = 3;
const ERR_BOOK_TITLE: u32 = 4;
const ERR_LEARNER: u32 = 5;
const ERR_PAYER: u32 = 6;
const ERR_STATUS: u32 = 7;

fn process_instruction(
    program_id: &Pubkey,
    accounts: &[AccountInfo],
    data: &[u8],
) -> ProgramResult {
    let (tag, rest) = data.split_first().ok_or(ProgramError::InvalidInstructionData)?;
    match tag {
        0 => initialize(program_id, accounts, rest),
        1 => set_price(program_id, accounts, rest),
        2 => issue_book(program_id, accounts, rest),
        3 => open_school(program_id, accounts, rest),
        4 => countersign(program_id, accounts),
        5 => pay_school(program_id, accounts),
        6 => revoke(program_id, accounts),
        7 => set_min_score(program_id, accounts, rest),
        _ => Err(ProgramError::InvalidInstructionData),
    }
}

fn initialize(program_id: &Pubkey, accounts: &[AccountInfo], data: &[u8]) -> ProgramResult {
    let price = read_u64(data)?;
    let authority = acc(accounts, 0)?;
    let config = acc(accounts, 1)?;
    let treasury = acc(accounts, 2)?;
    let rent_payer = acc(accounts, 3)?;
    let system = acc(accounts, 4)?;
    if !authority.is_signer || !rent_payer.is_signer {
        return Err(ProgramError::MissingRequiredSignature);
    }
    if !config.data_is_empty() {
        return Err(ProgramError::AccountAlreadyInitialized);
    }
    let (expected, bump) = Pubkey::find_program_address(&[b"config"], program_id);
    if config.key != &expected {
        return Err(ProgramError::InvalidSeeds);
    }
    create_pda(rent_payer, config, system, CONFIG_SIZE, program_id, &[b"config", &[bump]])?;
    let mut raw = config.try_borrow_mut_data()?;
    raw[0] = TAG_CONFIG;
    raw[1..33].copy_from_slice(authority.key.as_ref());
    raw[33..65].copy_from_slice(treasury.key.as_ref());
    raw[65..73].copy_from_slice(&price.to_le_bytes());
    raw[73] = DEFAULT_MIN_SCORE;
    raw[74] = bump;
    Ok(())
}

fn set_price(program_id: &Pubkey, accounts: &[AccountInfo], data: &[u8]) -> ProgramResult {
    let price = read_u64(data)?;
    let authority = acc(accounts, 0)?;
    let config = acc(accounts, 1)?;
    if !authority.is_signer {
        return Err(ProgramError::MissingRequiredSignature);
    }
    require_config(program_id, config)?;
    require_authority(config, authority.key)?;
    let mut raw = config.try_borrow_mut_data()?;
    raw[65..73].copy_from_slice(&price.to_le_bytes());
    Ok(())
}

/// Met à jour le score minimum sans recréer le compte de configuration.
/// Données : [7, min_score]. Autorité uniquement.
fn set_min_score(program_id: &Pubkey, accounts: &[AccountInfo], data: &[u8]) -> ProgramResult {
    let mut rest = data;
    let min_score = read_u8(&mut rest)?;
    if min_score == 0 || min_score > DEFAULT_TOTAL_QUESTIONS {
        return Err(ProgramError::Custom(ERR_SCORE));
    }
    let authority = acc(accounts, 0)?;
    let config = acc(accounts, 1)?;
    if !authority.is_signer {
        return Err(ProgramError::MissingRequiredSignature);
    }
    require_config(program_id, config)?;
    require_authority(config, authority.key)?;
    config.try_borrow_mut_data()?[73] = min_score;
    Ok(())
}

fn issue_book(program_id: &Pubkey, accounts: &[AccountInfo], data: &[u8]) -> ProgramResult {
    let mut rest = data;
    let score = read_u8(&mut rest)?;
    let total = read_u8(&mut rest)?;
    let name = read_bytes(&mut rest, 64)?;
    let course = read_bytes(&mut rest, 80)?;
    let org = read_bytes(&mut rest, 64)?;
    let trainer_name = read_bytes(&mut rest, 48)?;
    let uri = read_bytes(&mut rest, 160)?;
    let id = read_bytes(&mut rest, 32)?;

    let learner = acc(accounts, 0)?;
    let authority = acc(accounts, 1)?;
    let config = acc(accounts, 2)?;
    let certificate = acc(accounts, 3)?;
    let treasury = acc(accounts, 4)?;
    let system = acc(accounts, 5)?;

    if !learner.is_signer || !authority.is_signer {
        return Err(ProgramError::MissingRequiredSignature);
    }
    require_config(program_id, config)?;
    require_authority(config, authority.key)?;
    require_treasury(config, treasury.key)?;
    let min_score = config.try_borrow_data()?[73];
    let price = u64::from_le_bytes(config.try_borrow_data()?[65..73].try_into().unwrap());
    if total == 0 || score > total || score < min_score {
        return Err(ProgramError::Custom(ERR_SCORE));
    }
    pay(learner, treasury, system, price)?;
    write_cert(
        program_id,
        learner,
        certificate,
        system,
        id,
        CertFields {
            status: STATUS_ISSUED,
            kind: KIND_LIVRE,
            learner: learner.key,
            trainer: authority.key,
            payer: learner.key,
            score,
            total,
            name,
            course,
            org,
            trainer_name,
            uri,
        },
    )
}

fn open_school(program_id: &Pubkey, accounts: &[AccountInfo], data: &[u8]) -> ProgramResult {
    let mut rest = data;
    let name = read_bytes(&mut rest, 64)?;
    let course = read_bytes(&mut rest, 80)?;
    let org = read_bytes(&mut rest, 64)?;
    let trainer_name = read_bytes(&mut rest, 48)?;
    let uri = read_bytes(&mut rest, 160)?;
    let id = read_bytes(&mut rest, 32)?;
    if contains_book_title(course) {
        return Err(ProgramError::Custom(ERR_BOOK_TITLE));
    }

    let trainer = acc(accounts, 0)?;
    let learner = acc(accounts, 1)?;
    let payer = acc(accounts, 2)?;
    let certificate = acc(accounts, 3)?;
    let system = acc(accounts, 4)?;
    if !trainer.is_signer {
        return Err(ProgramError::MissingRequiredSignature);
    }
    if trainer.key == learner.key {
        return Err(ProgramError::Custom(ERR_LEARNER));
    }
    write_cert(
        program_id,
        trainer,
        certificate,
        system,
        id,
        CertFields {
            status: STATUS_AWAITING_LEARNER,
            kind: KIND_ECOLE,
            learner: learner.key,
            trainer: trainer.key,
            payer: payer.key,
            score: 0,
            total: 0,
            name,
            course,
            org,
            trainer_name,
            uri,
        },
    )
}

fn countersign(program_id: &Pubkey, accounts: &[AccountInfo]) -> ProgramResult {
    let learner = acc(accounts, 0)?;
    let certificate = acc(accounts, 1)?;
    if !learner.is_signer {
        return Err(ProgramError::MissingRequiredSignature);
    }
    require_certificate(program_id, certificate)?;
    let mut raw = certificate.try_borrow_mut_data()?;
    if raw[0] != TAG_CERT || raw[1] != STATUS_AWAITING_LEARNER {
        return Err(ProgramError::Custom(ERR_STATUS));
    }
    if learner.key.as_ref() != &raw[3..35] {
        return Err(ProgramError::Custom(ERR_LEARNER));
    }
    raw[1] = STATUS_READY;
    Ok(())
}

fn pay_school(program_id: &Pubkey, accounts: &[AccountInfo]) -> ProgramResult {
    let payer = acc(accounts, 0)?;
    let config = acc(accounts, 1)?;
    let certificate = acc(accounts, 2)?;
    let treasury = acc(accounts, 3)?;
    let system = acc(accounts, 4)?;
    if !payer.is_signer {
        return Err(ProgramError::MissingRequiredSignature);
    }
    require_config(program_id, config)?;
    require_certificate(program_id, certificate)?;
    require_treasury(config, treasury.key)?;
    let price = u64::from_le_bytes(config.try_borrow_data()?[65..73].try_into().unwrap());
    {
        let raw = certificate.try_borrow_data()?;
        if raw[0] != TAG_CERT || raw[1] != STATUS_READY || raw[2] != KIND_ECOLE {
            return Err(ProgramError::Custom(ERR_STATUS));
        }
        if payer.key.as_ref() != &raw[67..99] {
            return Err(ProgramError::Custom(ERR_PAYER));
        }
    }
    pay(payer, treasury, system, price)?;
    certificate.try_borrow_mut_data()?[1] = STATUS_ISSUED;
    Ok(())
}

fn revoke(program_id: &Pubkey, accounts: &[AccountInfo]) -> ProgramResult {
    let authority = acc(accounts, 0)?;
    let config = acc(accounts, 1)?;
    let certificate = acc(accounts, 2)?;
    if !authority.is_signer {
        return Err(ProgramError::MissingRequiredSignature);
    }
    require_config(program_id, config)?;
    require_certificate(program_id, certificate)?;
    require_authority(config, authority.key)?;
    let mut raw = certificate.try_borrow_mut_data()?;
    if raw[0] != TAG_CERT || raw[1] != STATUS_ISSUED {
        return Err(ProgramError::Custom(ERR_STATUS));
    }
    raw[1] = STATUS_REVOKED;
    Ok(())
}

struct CertFields<'a> {
    status: u8,
    kind: u8,
    learner: &'a Pubkey,
    trainer: &'a Pubkey,
    payer: &'a Pubkey,
    score: u8,
    total: u8,
    name: &'a [u8],
    course: &'a [u8],
    org: &'a [u8],
    trainer_name: &'a [u8],
    uri: &'a [u8],
}

fn write_cert<'a>(
    program_id: &Pubkey,
    payer: &AccountInfo<'a>,
    certificate: &AccountInfo<'a>,
    system: &AccountInfo<'a>,
    id: &[u8],
    fields: CertFields,
) -> ProgramResult {
    let (expected, bump) = Pubkey::find_program_address(&[b"cert", id], program_id);
    if certificate.key != &expected {
        return Err(ProgramError::InvalidSeeds);
    }
    if !certificate.data_is_empty() {
        return Err(ProgramError::AccountAlreadyInitialized);
    }
    create_pda(
        payer,
        certificate,
        system,
        CERT_SIZE,
        program_id,
        &[b"cert", id, &[bump]],
    )?;
    let mut raw = certificate.try_borrow_mut_data()?;
    raw[0] = TAG_CERT;
    raw[1] = fields.status;
    raw[2] = fields.kind;
    raw[3..35].copy_from_slice(fields.learner.as_ref());
    raw[35..67].copy_from_slice(fields.trainer.as_ref());
    raw[67..99].copy_from_slice(fields.payer.as_ref());
    raw[99] = fields.score;
    raw[100] = fields.total;
    raw[101] = bump;
    let now = solana_program::clock::Clock::get()?.unix_timestamp;
    raw[102..110].copy_from_slice(&now.to_le_bytes());
    write_fixed(&mut raw[110..174], fields.name);
    write_fixed(&mut raw[174..254], fields.course);
    write_fixed(&mut raw[254..318], fields.org);
    write_fixed(&mut raw[318..366], fields.trainer_name);
    write_fixed(&mut raw[366..526], fields.uri);
    Ok(())
}

fn create_pda<'a>(
    payer: &AccountInfo<'a>,
    account: &AccountInfo<'a>,
    system: &AccountInfo<'a>,
    space: usize,
    program_id: &Pubkey,
    seeds: &[&[u8]],
) -> ProgramResult {
    if account.data_is_empty() {
        let lamports = Rent::get()?.minimum_balance(space);
        invoke_signed(
            &system_instruction::create_account(payer.key, account.key, lamports, space as u64, program_id),
            &[payer.clone(), account.clone(), system.clone()],
            &[seeds],
        )?;
    }
    Ok(())
}

fn pay<'a>(
    from: &AccountInfo<'a>,
    to: &AccountInfo<'a>,
    system: &AccountInfo<'a>,
    lamports: u64,
) -> ProgramResult {
    invoke_signed(
        &system_instruction::transfer(from.key, to.key, lamports),
        &[from.clone(), to.clone(), system.clone()],
        &[],
    )
}

fn acc<'a, 'info>(
    accounts: &'a [AccountInfo<'info>],
    index: usize,
) -> Result<&'a AccountInfo<'info>, ProgramError> {
    accounts.get(index).ok_or(ProgramError::NotEnoughAccountKeys)
}

fn require_config(program_id: &Pubkey, config: &AccountInfo) -> ProgramResult {
    let (expected, _) = Pubkey::find_program_address(&[b"config"], program_id);
    if config.key != &expected || config.owner != program_id {
        return Err(ProgramError::InvalidAccountData);
    }
    Ok(())
}

fn require_certificate(program_id: &Pubkey, certificate: &AccountInfo) -> ProgramResult {
    if certificate.owner != program_id {
        return Err(ProgramError::InvalidAccountData);
    }
    Ok(())
}

fn require_authority(config: &AccountInfo, authority: &Pubkey) -> ProgramResult {
    let raw = config.try_borrow_data()?;
    if raw.len() < CONFIG_SIZE || raw[0] != TAG_CONFIG || &raw[1..33] != authority.as_ref() {
        return Err(ProgramError::Custom(ERR_AUTHORITY));
    }
    Ok(())
}

fn require_treasury(config: &AccountInfo, treasury: &Pubkey) -> ProgramResult {
    let raw = config.try_borrow_data()?;
    if raw.len() < CONFIG_SIZE || raw[0] != TAG_CONFIG || &raw[33..65] != treasury.as_ref() {
        return Err(ProgramError::Custom(ERR_TREASURY));
    }
    Ok(())
}

fn contains_book_title(course: &[u8]) -> bool {
    let upper: Vec<u8> = course.iter().map(|byte| byte.to_ascii_uppercase()).collect();
    upper.windows(10).any(|window| window == b"UN BITCOIN")
}

fn write_fixed(dest: &mut [u8], src: &[u8]) {
    dest.fill(0);
    let n = src.len().min(dest.len());
    dest[..n].copy_from_slice(&src[..n]);
}

fn read_u64(data: &[u8]) -> Result<u64, ProgramError> {
    let bytes: [u8; 8] = data
        .get(..8)
        .ok_or(ProgramError::InvalidInstructionData)?
        .try_into()
        .unwrap();
    Ok(u64::from_le_bytes(bytes))
}

fn read_u8(data: &mut &[u8]) -> Result<u8, ProgramError> {
    let (value, rest) = data.split_first().ok_or(ProgramError::InvalidInstructionData)?;
    *data = rest;
    Ok(*value)
}

fn read_bytes<'a>(data: &mut &'a [u8], max: usize) -> Result<&'a [u8], ProgramError> {
    let len = read_u8(data)? as usize;
    if len > max || data.len() < len {
        return Err(ProgramError::InvalidInstructionData);
    }
    let (head, rest) = data.split_at(len);
    *data = rest;
    Ok(head)
}
