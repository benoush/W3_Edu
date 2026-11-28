import {
  Connection,
  PublicKey,
  SystemProgram,
  Transaction,
  TransactionInstruction,
  clusterApiUrl,
} from "@solana/web3.js";

export const W3_CERT_PROGRAM_ID = new PublicKey(
  process.env.NEXT_PUBLIC_W3_CERT_PROGRAM_ID?.trim() ||
    "CCNysRQDCJR3fCs67Y5emPcNDvsic3Zo282MVgLpHs4D"
);

export const CERT_STATUS_AWAITING_LEARNER = 0;
export const CERT_STATUS_READY = 1;
export const CERT_STATUS_ISSUED = 2;
export const CERT_STATUS_REVOKED = 3;
export const CERT_KIND_LIVRE = 0;
export const CERT_KIND_ECOLE = 1;

const DEVNET_RPC =
  process.env.NEXT_PUBLIC_SOLANA_RPC_URL || clusterApiUrl("devnet");

export function devnetConnection(): Connection {
  return new Connection(DEVNET_RPC, "confirmed");
}

export function configPda(): PublicKey {
  return PublicKey.findProgramAddressSync(
    [Buffer.from("config")],
    W3_CERT_PROGRAM_ID
  )[0];
}

export function certificatePda(certificateId: string): PublicKey {
  return PublicKey.findProgramAddressSync(
    [Buffer.from("cert"), Buffer.from(certificateId)],
    W3_CERT_PROGRAM_ID
  )[0];
}

export interface CertificateAccount {
  status: number;
  kind: "livre" | "ecole";
  learner: string;
  trainer: string;
  payer: string;
  score: number;
  total: number;
  issuedAt: string;
  learnerName: string;
  courseName: string;
  organizationName: string;
  trainerName: string;
  metadataUri: string;
}

function encodeStr(value: string, max: number): Buffer {
  const bytes = Buffer.from(value, "utf8");
  if (bytes.length > max) {
    throw new Error(`« ${value.slice(0, 24)} » dépasse ${max} octets.`);
  }
  return Buffer.concat([Buffer.from([bytes.length]), bytes]);
}

function readFixed(data: Uint8Array, start: number, length: number): string {
  const slice = data.subarray(start, start + length);
  const end = slice.indexOf(0);
  const bytes = end === -1 ? slice : slice.subarray(0, end);
  return new TextDecoder().decode(bytes);
}

export function decodeConfigAccount(data: Uint8Array): {
  authority: string;
  treasury: string;
  lamports: number;
  minScore: number;
} | null {
  if (data.length < 75 || data[0] !== 1) return null;
  return {
    authority: new PublicKey(data.subarray(1, 33)).toBase58(),
    treasury: new PublicKey(data.subarray(33, 65)).toBase58(),
    lamports: Number(Buffer.from(data.subarray(65, 73)).readBigUInt64LE()),
    minScore: data[73],
  };
}

export function decodeCertificateAccount(
  data: Uint8Array
): CertificateAccount | null {
  if (data.length < 526 || data[0] !== 2) return null;
  const issued = Number(
    Buffer.from(data.subarray(102, 110)).readBigInt64LE()
  );
  return {
    status: data[1],
    kind: data[2] === CERT_KIND_ECOLE ? "ecole" : "livre",
    learner: new PublicKey(data.subarray(3, 35)).toBase58(),
    trainer: new PublicKey(data.subarray(35, 67)).toBase58(),
    payer: new PublicKey(data.subarray(67, 99)).toBase58(),
    score: data[99],
    total: data[100],
    issuedAt: new Date(issued * 1000).toISOString(),
    learnerName: readFixed(data, 110, 64),
    courseName: readFixed(data, 174, 80),
    organizationName: readFixed(data, 254, 64),
    trainerName: readFixed(data, 318, 48),
    metadataUri: readFixed(data, 366, 160),
  };
}

export async function fetchCertificateAccount(
  connection: Connection,
  certificateId: string
): Promise<CertificateAccount | null> {
  const info = await connection.getAccountInfo(certificatePda(certificateId));
  if (!info || !info.owner.equals(W3_CERT_PROGRAM_ID)) return null;
  return decodeCertificateAccount(info.data);
}

function textFields(fields: {
  learnerName: string;
  courseName: string;
  organizationName: string;
  trainerName: string;
  metadataUri: string;
  certificateId: string;
}): Buffer {
  return Buffer.concat([
    encodeStr(fields.learnerName, 64),
    encodeStr(fields.courseName, 80),
    encodeStr(fields.organizationName, 64),
    encodeStr(fields.trainerName, 48),
    encodeStr(fields.metadataUri, 160),
    encodeStr(fields.certificateId, 32),
  ]);
}

export function buildInitializeIx(params: {
  authority: PublicKey;
  treasury: PublicKey;
  rentPayer: PublicKey;
  lamports: number;
}): TransactionInstruction {
  const data = Buffer.alloc(9);
  data[0] = 0;
  data.writeBigUInt64LE(BigInt(params.lamports), 1);
  return new TransactionInstruction({
    programId: W3_CERT_PROGRAM_ID,
    keys: [
      { pubkey: params.authority, isSigner: true, isWritable: false },
      { pubkey: configPda(), isSigner: false, isWritable: true },
      { pubkey: params.treasury, isSigner: false, isWritable: false },
      { pubkey: params.rentPayer, isSigner: true, isWritable: true },
      { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
    ],
    data,
  });
}

export function buildSetPriceIx(params: {
  authority: PublicKey;
  lamports: number;
}): TransactionInstruction {
  const data = Buffer.alloc(9);
  data[0] = 1;
  data.writeBigUInt64LE(BigInt(params.lamports), 1);
  return new TransactionInstruction({
    programId: W3_CERT_PROGRAM_ID,
    keys: [
      { pubkey: params.authority, isSigner: true, isWritable: false },
      { pubkey: configPda(), isSigner: false, isWritable: true },
    ],
    data,
  });
}

export function buildSetMinScoreIx(params: {
  authority: PublicKey;
  minScore: number;
}): TransactionInstruction {
  const data = Buffer.alloc(2);
  data[0] = 7;
  data[1] = params.minScore;
  return new TransactionInstruction({
    programId: W3_CERT_PROGRAM_ID,
    keys: [
      { pubkey: params.authority, isSigner: true, isWritable: false },
      { pubkey: configPda(), isSigner: false, isWritable: true },
    ],
    data,
  });
}

export function buildIssueBookIx(params: {
  learner: PublicKey;
  authority: PublicKey;
  treasury: PublicKey;
  score: number;
  total: number;
  learnerName: string;
  courseName: string;
  organizationName: string;
  trainerName: string;
  metadataUri: string;
  certificateId: string;
}): TransactionInstruction {
  const data = Buffer.concat([
    Buffer.from([2, params.score, params.total]),
    textFields(params),
  ]);
  return new TransactionInstruction({
    programId: W3_CERT_PROGRAM_ID,
    keys: [
      { pubkey: params.learner, isSigner: true, isWritable: true },
      { pubkey: params.authority, isSigner: true, isWritable: true },
      { pubkey: configPda(), isSigner: false, isWritable: false },
      {
        pubkey: certificatePda(params.certificateId),
        isSigner: false,
        isWritable: true,
      },
      { pubkey: params.treasury, isSigner: false, isWritable: true },
      { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
    ],
    data,
  });
}

export function buildOpenSchoolIx(params: {
  trainer: PublicKey;
  learner: PublicKey;
  payer: PublicKey;
  learnerName: string;
  courseName: string;
  organizationName: string;
  trainerName: string;
  metadataUri: string;
  certificateId: string;
}): TransactionInstruction {
  return new TransactionInstruction({
    programId: W3_CERT_PROGRAM_ID,
    keys: [
      { pubkey: params.trainer, isSigner: true, isWritable: true },
      { pubkey: params.learner, isSigner: false, isWritable: false },
      { pubkey: params.payer, isSigner: false, isWritable: false },
      {
        pubkey: certificatePda(params.certificateId),
        isSigner: false,
        isWritable: true,
      },
      { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
    ],
    data: Buffer.concat([Buffer.from([3]), textFields(params)]),
  });
}

export function buildCountersignIx(params: {
  learner: PublicKey;
  certificateId: string;
}): TransactionInstruction {
  return new TransactionInstruction({
    programId: W3_CERT_PROGRAM_ID,
    keys: [
      { pubkey: params.learner, isSigner: true, isWritable: false },
      {
        pubkey: certificatePda(params.certificateId),
        isSigner: false,
        isWritable: true,
      },
    ],
    data: Buffer.from([4]),
  });
}

export function buildRevokeIx(params: {
  authority: PublicKey;
  certificateId: string;
}): TransactionInstruction {
  return new TransactionInstruction({
    programId: W3_CERT_PROGRAM_ID,
    keys: [
      { pubkey: params.authority, isSigner: true, isWritable: false },
      { pubkey: configPda(), isSigner: false, isWritable: false },
      {
        pubkey: certificatePda(params.certificateId),
        isSigner: false,
        isWritable: true,
      },
    ],
    data: Buffer.from([6]),
  });
}

export function buildPaySchoolIx(params: {
  payer: PublicKey;
  treasury: PublicKey;
  certificateId: string;
}): TransactionInstruction {
  return new TransactionInstruction({
    programId: W3_CERT_PROGRAM_ID,
    keys: [
      { pubkey: params.payer, isSigner: true, isWritable: true },
      { pubkey: configPda(), isSigner: false, isWritable: false },
      {
        pubkey: certificatePda(params.certificateId),
        isSigner: false,
        isWritable: true,
      },
      { pubkey: params.treasury, isSigner: false, isWritable: true },
      { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
    ],
    data: Buffer.from([5]),
  });
}

type SendTransaction = (
  transaction: Transaction,
  connection: Connection
) => Promise<string>;

export async function sendCertificateTransaction(params: {
  connection: Connection;
  feePayer: PublicKey;
  sendTransaction: SendTransaction;
  instructions: TransactionInstruction[];
  preparedBase64?: string;
}): Promise<string> {
  const transaction = params.preparedBase64
    ? Transaction.from(Buffer.from(params.preparedBase64, "base64"))
    : new Transaction().add(...params.instructions);
  if (!params.preparedBase64) {
    const { blockhash, lastValidBlockHeight } =
      await params.connection.getLatestBlockhash("confirmed");
    transaction.feePayer = params.feePayer;
    transaction.recentBlockhash = blockhash;
    transaction.lastValidBlockHeight = lastValidBlockHeight;
  }
  const signature = await params.sendTransaction(transaction, params.connection);
  await params.connection.confirmTransaction(signature, "confirmed");
  return signature;
}
