import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { PublicKey } from "@solana/web3.js";

export type CertificateType = "livre" | "ecole";
export type CertificateStatus =
  | "awaiting_learner_signature"
  | "pending"
  | "minted"
  | "revoked";

export interface CertificateRecord {
  id: string;
  type: CertificateType;
  documentTitle: string;
  learnerName: string;
  courseName: string; // Intitulé : examen du livre ou nom de la formation de l'école
  organizationName: string; // Plateforme 3W ou nom de l'école
  trainerName: string; // AGODO Koffi Vergès pour le livre, ou formateur école
  trainingStartDate?: string;
  trainingEndDate?: string;
  examDate?: string;
  score?: number; // Uniquement pour l'examen du livre (>= 28)
  totalQuestions?: number; // 30 pour le livre
  walletAddress: string; // Wallet de l'apprenant (propriétaire du NFT)
  trainerWalletAddress: string; // Wallet du formateur ou de la plateforme
  payerRole: "apprenant" | "ecole";
  payerWalletAddress: string;
  signedMessage?: string;
  trainerSignature?: string; // Signature Ed25519 base58
  learnerSignature?: string; // Signature Ed25519 base58
  // E-mail strictement facultatif (jamais affiché en entier)
  emailNormalized?: string;
  emailHash?: string;
  emailMasked?: string;
  // Paiement 5 USD en SOL
  paymentUsd: number;
  paymentSol?: number;
  paymentLamports?: number;
  treasuryAddress?: string;
  // Dates & état
  issuedAt: string;
  mintedAt?: string;
  revokedAt?: string;
  revokedReason?: string;
  status: CertificateStatus;
  // Stockage & On-chain
  storage?: "irys-devnet" | "local";
  imageTxId?: string;
  imageUri?: string;
  metadataTxId?: string;
  metadataUri?: string;
  assetAddress?: string;
  txSignature?: string;
}

export interface ExamPassRecord {
  token: string;
  walletAddress: string;
  score: number;
  totalQuestions: number;
  passedAt: string;
  usedForCertificateId?: string;
}

export interface EnterpriseConsultationRecord {
  id: string;
  companyName: string;
  activity: string;
  whoPays: string;
  needType: "paiement" | "reserve" | "emprunt" | "mixte";
  details: string;
  contactEmail?: string;
  walletAddress?: string;
  createdAt: string;
}

const DATA_DIR = path.join(process.cwd(), ".data");
const STORE_PATH = path.join(DATA_DIR, "certificates.json");
const EXAM_PASSES_PATH = path.join(DATA_DIR, "exam-passes.json");
const CONSULTATIONS_PATH = path.join(DATA_DIR, "consultations.json");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(normalizeEmail(email));
}

export function isValidSolanaAddress(address: string): boolean {
  try {
    new PublicKey(address);
    return true;
  } catch {
    return false;
  }
}

export function hashEmail(emailNormalized: string): string {
  return crypto.createHash("sha256").update(emailNormalized).digest("hex");
}

export function maskEmail(emailNormalized: string): string {
  const [local, domain] = emailNormalized.split("@");
  if (!local || !domain) return "***";
  if (local.length <= 2) {
    return `${local[0]}*@${domain}`;
  }
  return `${local[0]}${"*".repeat(Math.min(local.length - 2, 5))}${local[local.length - 1]}@${domain}`;
}

export function generateCertificateId(): string {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `CERT-${year}-${suffix}`;
}

export function formatCertificateDateLabel(record: {
  type: CertificateType;
  trainingStartDate?: string;
  trainingEndDate?: string;
  examDate?: string;
  issuedAt: string;
}): string {
  if (record.type === "ecole" && record.trainingStartDate) {
    if (record.trainingEndDate && record.trainingEndDate !== record.trainingStartDate) {
      return `Du ${record.trainingStartDate} au ${record.trainingEndDate}`;
    }
    return record.trainingStartDate;
  }
  return (record.examDate ?? record.issuedAt).slice(0, 10);
}

/**
 * Normalise d'éventuels anciens enregistrements v1 dans `.data/certificates.json`
 * pour garantir une rétrocompatibilité totale.
 */
function hydrateLegacyRecord(raw: Partial<CertificateRecord>): CertificateRecord {
  const issuedAt = raw.issuedAt || new Date().toISOString();
  return {
    id: raw.id || generateCertificateId(),
    type: raw.type === "livre" || raw.type === "ecole" ? raw.type : "ecole",
    documentTitle:
      raw.documentTitle || "Certificat de fin de formation",
    learnerName: raw.learnerName || raw.emailMasked || "Apprenant vérifié",
    courseName: raw.courseName || "Formation Web3 & Solana",
    organizationName: raw.organizationName || "Plateforme 3W",
    trainerName: raw.trainerName || "AGODO Koffi Vergès",
    trainingStartDate: raw.trainingStartDate,
    trainingEndDate: raw.trainingEndDate,
    examDate: raw.examDate,
    score: raw.score,
    totalQuestions: raw.totalQuestions,
    walletAddress: raw.walletAddress || "",
    trainerWalletAddress: raw.trainerWalletAddress || raw.walletAddress || "",
    payerRole: raw.payerRole || "apprenant",
    payerWalletAddress: raw.payerWalletAddress || raw.walletAddress || "",
    signedMessage: raw.signedMessage,
    trainerSignature: raw.trainerSignature,
    learnerSignature: raw.learnerSignature,
    emailNormalized: raw.emailNormalized,
    emailHash: raw.emailHash,
    emailMasked: raw.emailMasked,
    paymentUsd: typeof raw.paymentUsd === "number" ? raw.paymentUsd : 5,
    paymentSol: raw.paymentSol,
    paymentLamports: raw.paymentLamports,
    treasuryAddress: raw.treasuryAddress,
    issuedAt,
    mintedAt: raw.mintedAt,
    revokedAt: raw.revokedAt,
    revokedReason: raw.revokedReason,
    status: raw.status || "pending",
    storage: raw.storage,
    imageTxId: raw.imageTxId,
    imageUri: raw.imageUri,
    metadataTxId: raw.metadataTxId,
    metadataUri: raw.metadataUri,
    assetAddress: raw.assetAddress,
    txSignature: raw.txSignature,
  };
}

async function readJsonArray<T>(filePath: string): Promise<T[]> {
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === "ENOENT") return [];
    throw err;
  }
}

async function writeJsonArray<T>(filePath: string, data: T[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tempPath = `${filePath}.${crypto.randomBytes(4).toString("hex")}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(data, null, 2), "utf-8");
  await fs.rename(tempPath, filePath);
}

async function readStore(): Promise<CertificateRecord[]> {
  const rows = await readJsonArray<Partial<CertificateRecord>>(STORE_PATH);
  return rows.map(hydrateLegacyRecord);
}

async function writeStore(records: CertificateRecord[]): Promise<void> {
  await writeJsonArray(STORE_PATH, records);
}

/**
 * Empêche toute fuite d'email complet dans les réponses publiques API.
 */
export function toPublicCertificate(record: CertificateRecord) {
  return {
    id: record.id,
    type: record.type,
    documentTitle: record.documentTitle,
    learnerName: record.learnerName,
    courseName: record.courseName,
    organizationName: record.organizationName,
    trainerName: record.trainerName,
    trainingStartDate: record.trainingStartDate,
    trainingEndDate: record.trainingEndDate,
    examDate: record.examDate,
    dateLabel: formatCertificateDateLabel(record),
    score: record.type === "livre" ? record.score : undefined,
    totalQuestions: record.type === "livre" ? record.totalQuestions : undefined,
    walletAddress: record.walletAddress,
    trainerWalletAddress: record.trainerWalletAddress,
    payerRole: record.payerRole,
    payerWalletAddress: record.payerWalletAddress,
    signedMessage: record.signedMessage,
    trainerSignature: record.trainerSignature,
    learnerSignature: record.learnerSignature,
    emailMasked: record.emailMasked,
    emailHash: record.emailHash,
    paymentUsd: record.paymentUsd,
    paymentSol: record.paymentSol,
    paymentLamports: record.paymentLamports,
    treasuryAddress: record.treasuryAddress,
    issuedAt: record.issuedAt,
    mintedAt: record.mintedAt,
    revokedAt: record.revokedAt,
    revokedReason: record.revokedReason,
    status: record.status,
    storage: record.storage,
    imageTxId: record.imageTxId,
    imageUri: record.imageUri,
    metadataTxId: record.metadataTxId,
    metadataUri: record.metadataUri,
    assetAddress: record.assetAddress,
    txSignature: record.txSignature,
  };
}

export async function createOrUpdateCertificate(
  record: CertificateRecord
): Promise<CertificateRecord> {
  const records = await readStore();
  const idx = records.findIndex((r) => r.id === record.id);
  if (idx >= 0) {
    records[idx] = record;
  } else {
    records.push(record);
  }
  await writeStore(records);
  return record;
}

export async function saveCertificateStorage(params: {
  id: string;
  storage: "irys-devnet" | "local";
  imageTxId?: string;
  imageUri: string;
  metadataTxId?: string;
  metadataUri: string;
}): Promise<CertificateRecord> {
  const records = await readStore();
  const record = records.find((r) => r.id === params.id);
  if (!record) {
    throw new Error("Certificat introuvable.");
  }

  record.storage = params.storage;
  record.imageTxId = params.imageTxId;
  record.imageUri = params.imageUri;
  record.metadataTxId = params.metadataTxId;
  record.metadataUri = params.metadataUri;

  await writeStore(records);
  return record;
}

export async function confirmCertificateRecord(params: {
  id: string;
  payerWalletAddress: string;
  assetAddress: string;
  txSignature: string;
}): Promise<CertificateRecord> {
  const records = await readStore();
  const record = records.find((r) => r.id === params.id);
  if (!record) {
    throw new Error("Certificat introuvable.");
  }
  if (
    record.payerWalletAddress !== params.payerWalletAddress &&
    record.walletAddress !== params.payerWalletAddress
  ) {
    throw new Error("Ce wallet ne correspond pas au payeur attendu.");
  }
  if (record.status === "minted") {
    return record;
  }

  record.status = "minted";
  record.assetAddress = params.assetAddress;
  record.txSignature = params.txSignature;
  record.mintedAt = new Date().toISOString();

  await writeStore(records);
  return record;
}

export async function revokeCertificateRecord(params: {
  id: string;
  reason?: string;
}): Promise<CertificateRecord> {
  const records = await readStore();
  const record = records.find((r) => r.id === params.id);
  if (!record) {
    throw new Error("Certificat introuvable.");
  }
  if (record.status !== "minted" && record.status !== "revoked") {
    throw new Error("Seul un certificat émis peut être révoqué.");
  }

  record.status = "revoked";
  record.revokedAt = record.revokedAt || new Date().toISOString();
  record.revokedReason = params.reason?.trim() || "Révoqué par l'émetteur";

  await writeStore(records);
  return record;
}

export async function getCertificateById(
  id: string
): Promise<CertificateRecord | null> {
  const records = await readStore();
  const needle = id.trim().toUpperCase();
  return records.find((r) => r.id.toUpperCase() === needle) ?? null;
}

export async function listCertificatesByWallet(
  walletAddress: string
): Promise<CertificateRecord[]> {
  const records = await readStore();
  return records
    .filter(
      (r) =>
        (r.walletAddress === walletAddress ||
          r.trainerWalletAddress === walletAddress) &&
        (r.status === "minted" || r.status === "revoked")
    )
    .sort((a, b) =>
      (b.mintedAt ?? b.issuedAt).localeCompare(a.mintedAt ?? a.issuedAt)
    );
}

export async function listPendingSchoolCertificates(
  walletAddress: string
): Promise<CertificateRecord[]> {
  const records = await readStore();
  return records
    .filter(
      (r) =>
        r.type === "ecole" &&
        (r.status === "awaiting_learner_signature" || r.status === "pending") &&
        (r.walletAddress === walletAddress ||
          r.trainerWalletAddress === walletAddress)
    )
    .sort((a, b) => b.issuedAt.localeCompare(a.issuedAt));
}

export async function listRecentPublicCertificates(
  limit = 6
): Promise<CertificateRecord[]> {
  const records = await readStore();
  return records
    .filter((r) => r.status === "minted" || r.status === "revoked")
    .sort((a, b) =>
      (b.mintedAt ?? b.issuedAt).localeCompare(a.mintedAt ?? a.issuedAt)
    )
    .slice(0, limit);
}

/** Lecture administrative de tous les certificats, tous statuts confondus. */
export async function listAllCertificates(): Promise<CertificateRecord[]> {
  const records = await readStore();
  return records.sort((a, b) =>
    (b.mintedAt ?? b.issuedAt).localeCompare(a.mintedAt ?? a.issuedAt)
  );
}

// --- Exam Pass Store (valide côté serveur que le score >= 28/30) ---

export async function createExamPass(params: {
  walletAddress: string;
  score: number;
  totalQuestions: number;
}): Promise<ExamPassRecord> {
  const passes = await readJsonArray<ExamPassRecord>(EXAM_PASSES_PATH);
  const record: ExamPassRecord = {
    token: `PASS-${crypto.randomBytes(12).toString("hex")}`,
    walletAddress: params.walletAddress,
    score: params.score,
    totalQuestions: params.totalQuestions,
    passedAt: new Date().toISOString(),
  };
  passes.push(record);
  await writeJsonArray(EXAM_PASSES_PATH, passes);
  return record;
}

export async function getExamPassByToken(
  token: string
): Promise<ExamPassRecord | null> {
  const passes = await readJsonArray<ExamPassRecord>(EXAM_PASSES_PATH);
  return passes.find((p) => p.token === token) ?? null;
}

export async function markExamPassUsed(
  token: string,
  certificateId: string
): Promise<void> {
  const passes = await readJsonArray<ExamPassRecord>(EXAM_PASSES_PATH);
  const pass = passes.find((p) => p.token === token);
  if (pass) {
    pass.usedForCertificateId = certificateId;
    await writeJsonArray(EXAM_PASSES_PATH, passes);
  }
}

// --- Enterprise Consultations Store ---

export async function saveEnterpriseConsultation(
  input: Omit<EnterpriseConsultationRecord, "id" | "createdAt">
): Promise<EnterpriseConsultationRecord> {
  const list = await readJsonArray<EnterpriseConsultationRecord>(
    CONSULTATIONS_PATH
  );
  const record: EnterpriseConsultationRecord = {
    ...input,
    id: `CONS-${new Date().getFullYear()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`,
    createdAt: new Date().toISOString(),
  };
  list.push(record);
  await writeJsonArray(CONSULTATIONS_PATH, list);
  return record;
}
