import { PublicKey, Transaction } from "@solana/web3.js";
import {
  getPlatformSignerKeypair,
  readPlatformSignerPublicKey,
} from "./platform-signer";
import { getTreasuryAddress } from "./sol-price";
import {
  buildInitializeIx,
  buildIssueBookIx,
  buildPaySchoolIx,
  buildRevokeIx,
  buildSetMinScoreIx,
  buildSetPriceIx,
  certificatePda,
  configPda,
  decodeConfigAccount,
  devnetConnection,
  W3_CERT_PROGRAM_ID,
} from "./w3-cert";

const CONFIG_PRICE_OFFSET = 65;

export async function ensureConfigAndPrice(lamports: number): Promise<{
  authority: PublicKey;
  treasury: PublicKey;
  configExists: boolean;
  priceMatches: boolean;
}> {
  const authority = (await getPlatformSignerKeypair()).publicKey;
  const treasury = new PublicKey(await getTreasuryAddress());
  const connection = devnetConnection();
  const info = await connection.getAccountInfo(configPda());
  const configExists = Boolean(info && info.data.length >= 73 && info.data[0] === 1);
  const onChain = configExists
    ? Buffer.from(info!.data.subarray(CONFIG_PRICE_OFFSET, CONFIG_PRICE_OFFSET + 8)).readBigUInt64LE()
    : null;
  return {
    authority,
    treasury,
    configExists,
    priceMatches: onChain === BigInt(lamports),
  };
}

/** Crée une seule fois le compte de configuration on-chain. */
export async function initializeConfig(lamports: number): Promise<string> {
  if (!Number.isInteger(lamports) || lamports < 10_000) {
    throw new Error("Le prix doit être un nombre entier d'au moins 10 000 lamports.");
  }
  const authority = await getPlatformSignerKeypair();
  const treasury = new PublicKey(await getTreasuryAddress());
  const connection = devnetConnection();
  if (await connection.getAccountInfo(configPda())) {
    throw new Error("La configuration existe déjà sur Devnet. Utilise le formulaire de prix.");
  }
  const { blockhash, lastValidBlockHeight } =
    await connection.getLatestBlockhash("confirmed");
  const transaction = new Transaction({
    feePayer: authority.publicKey,
    blockhash,
    lastValidBlockHeight,
  }).add(
    buildInitializeIx({
      authority: authority.publicKey,
      treasury,
      rentPayer: authority.publicKey,
      lamports,
    })
  );
  transaction.sign(authority);
  const signature = await connection.sendRawTransaction(transaction.serialize());
  await connection.confirmTransaction(
    { signature, blockhash, lastValidBlockHeight },
    "confirmed"
  );
  return signature;
}

/** Change le score minimum requis sur la configuration existante. */
export async function setMinScore(minScore: number): Promise<string> {
  if (!Number.isInteger(minScore) || minScore < 1 || minScore > 10) {
    throw new Error("Le score minimum doit être un entier entre 1 et 10.");
  }
  const authority = await getPlatformSignerKeypair();
  const connection = devnetConnection();
  const { blockhash, lastValidBlockHeight } =
    await connection.getLatestBlockhash("confirmed");
  const transaction = new Transaction({
    feePayer: authority.publicKey,
    blockhash,
    lastValidBlockHeight,
  }).add(
    buildSetMinScoreIx({
      authority: authority.publicKey,
      minScore,
    })
  );
  transaction.sign(authority);
  const signature = await connection.sendRawTransaction(transaction.serialize());
  await connection.confirmTransaction(
    { signature, blockhash, lastValidBlockHeight },
    "confirmed"
  );
  return signature;
}

export async function buildBookIssueTransaction(params: {
  learner: string;
  lamports: number;
  score: number;
  total: number;
  learnerName: string;
  courseName: string;
  organizationName: string;
  trainerName: string;
  metadataUri: string;
  certificateId: string;
}): Promise<string> {
  const state = await ensureConfigAndPrice(params.lamports);
  const authorityKey = await getPlatformSignerKeypair();
  const learner = new PublicKey(params.learner);
  const connection = devnetConnection();
  const { blockhash, lastValidBlockHeight } =
    await connection.getLatestBlockhash("confirmed");
  const transaction = new Transaction({
    feePayer: learner,
    blockhash,
    lastValidBlockHeight,
  });
  if (!state.configExists) {
    transaction.add(
      buildInitializeIx({
        authority: state.authority,
        treasury: state.treasury,
        rentPayer: learner,
        lamports: params.lamports,
      })
    );
  } else if (!state.priceMatches) {
    transaction.add(
      buildSetPriceIx({
        authority: state.authority,
        lamports: params.lamports,
      })
    );
  }
  transaction.add(
    buildIssueBookIx({
      learner,
      authority: state.authority,
      treasury: state.treasury,
      score: params.score,
      total: params.total,
      learnerName: params.learnerName,
      courseName: params.courseName,
      organizationName: params.organizationName,
      trainerName: params.trainerName,
      metadataUri: params.metadataUri || "",
      certificateId: params.certificateId,
    })
  );
  transaction.partialSign(authorityKey);
  return transaction.serialize({ requireAllSignatures: false }).toString("base64");
}

export async function buildSchoolPayTransaction(params: {
  payer: string;
  lamports: number;
  certificateId: string;
}): Promise<string> {
  const state = await ensureConfigAndPrice(params.lamports);
  const authorityKey = await getPlatformSignerKeypair();
  const payer = new PublicKey(params.payer);
  const connection = devnetConnection();
  const { blockhash, lastValidBlockHeight } =
    await connection.getLatestBlockhash("confirmed");
  const transaction = new Transaction({
    feePayer: payer,
    blockhash,
    lastValidBlockHeight,
  });
  if (!state.configExists) {
    transaction.add(
      buildInitializeIx({
        authority: state.authority,
        treasury: state.treasury,
        rentPayer: payer,
        lamports: params.lamports,
      })
    );
  } else if (!state.priceMatches) {
    transaction.add(
      buildSetPriceIx({
        authority: state.authority,
        lamports: params.lamports,
      })
    );
  }
  transaction.add(
    buildPaySchoolIx({
      payer,
      treasury: state.treasury,
      certificateId: params.certificateId,
    })
  );
  if (!state.configExists || !state.priceMatches) {
    transaction.partialSign(authorityKey);
  }
  return transaction.serialize({ requireAllSignatures: false }).toString("base64");
}

export async function readChainOverview() {
  const connection = devnetConnection();
  const [program, config] = await Promise.all([
    connection.getAccountInfo(W3_CERT_PROGRAM_ID),
    connection.getAccountInfo(configPda()),
  ]);
  const decoded = config ? decodeConfigAccount(config.data) : null;
  const authorityAddress = decoded?.authority ?? (await readPlatformSignerPublicKey());
  const authorityLamports = authorityAddress
    ? await connection.getBalance(new PublicKey(authorityAddress)).catch(() => null)
    : null;
  return {
    programId: W3_CERT_PROGRAM_ID.toBase58(),
    cluster: "devnet",
    executable: Boolean(program?.executable),
    programLamports: program?.lamports ?? 0,
    config: decoded,
    configAddress: configPda().toBase58(),
    authorityAddress,
    authorityLamports,
  };
}

export async function setCertificatePrice(lamports: number): Promise<string> {
  if (!Number.isInteger(lamports) || lamports < 10_000) {
    throw new Error("Le prix doit être un nombre entier d'au moins 10 000 lamports.");
  }
  const state = await ensureConfigAndPrice(lamports);
  if (!state.configExists) {
    throw new Error(
      "Le prix est écrit au premier paiement. Aucun certificat n'a encore créé la configuration."
    );
  }
  if (state.priceMatches) return "already";
  const authorityKey = await getPlatformSignerKeypair();
  const connection = devnetConnection();
  const { blockhash, lastValidBlockHeight } =
    await connection.getLatestBlockhash("confirmed");
  const transaction = new Transaction({
    feePayer: authorityKey.publicKey,
    blockhash,
    lastValidBlockHeight,
  }).add(buildSetPriceIx({ authority: authorityKey.publicKey, lamports }));
  transaction.sign(authorityKey);
  const signature = await connection.sendRawTransaction(transaction.serialize());
  await connection.confirmTransaction(
    { signature, blockhash, lastValidBlockHeight },
    "confirmed"
  );
  return signature;
}

export async function revokeCertificateOnChain(
  certificateId: string
): Promise<string | null> {
  const connection = devnetConnection();
  const account = await connection.getAccountInfo(certificatePda(certificateId));
  if (!account) return null;
  const authorityKey = await getPlatformSignerKeypair();
  const { blockhash, lastValidBlockHeight } =
    await connection.getLatestBlockhash("confirmed");
  const transaction = new Transaction({
    feePayer: authorityKey.publicKey,
    blockhash,
    lastValidBlockHeight,
  }).add(
    buildRevokeIx({
      authority: authorityKey.publicKey,
      certificateId,
    })
  );
  transaction.sign(authorityKey);
  const signature = await connection.sendRawTransaction(transaction.serialize());
  await connection.confirmTransaction(
    { signature, blockhash, lastValidBlockHeight },
    "confirmed"
  );
  return signature;
}
