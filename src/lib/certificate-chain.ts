import { PublicKey } from "@solana/web3.js";
import type { CertificateRecord } from "./certificates-store";
import {
  CERT_STATUS_ISSUED,
  CERT_STATUS_REVOKED,
  W3_CERT_PROGRAM_ID,
  certificatePda,
  decodeCertificateAccount,
  devnetConnection,
  fetchCertificateAccount,
  type CertificateAccount,
} from "./w3-cert";

/**
 * Le registre local (`/tmp` sur Vercel) est éphémère et propre à chaque
 * instance. La chaîne, elle, est permanente : on reconstruit une fiche
 * affichable depuis les comptes du programme quand le registre ne l'a plus.
 */

interface IrysMetadata {
  name?: string;
  image?: string;
  attributes?: Array<{ trait_type?: string; key?: string; value?: unknown }>;
}

async function fetchMetadata(uri: string): Promise<IrysMetadata | null> {
  try {
    const response = await fetch(uri, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) return null;
    return (await response.json()) as IrysMetadata;
  } catch {
    return null;
  }
}

function attribute(meta: IrysMetadata | null, label: string): string | undefined {
  const found = meta?.attributes?.find(
    (item) => item.trait_type === label || item.key === label
  );
  return typeof found?.value === "string" ? found.value : undefined;
}

function isPublic(account: CertificateAccount): boolean {
  return (
    account.status === CERT_STATUS_ISSUED ||
    account.status === CERT_STATUS_REVOKED
  );
}

function recordFromAccount(
  id: string,
  account: CertificateAccount,
  meta: IrysMetadata | null
): CertificateRecord {
  const livre = account.kind === "livre";
  return {
    id,
    type: account.kind,
    documentTitle: livre
      ? "Certificat — Examen du livre 3W, UN BITCOIN"
      : "Certificat de fin de formation",
    learnerName: account.learnerName || attribute(meta, "Apprenant") || "",
    courseName: account.courseName || attribute(meta, "Intitulé") || "",
    organizationName:
      account.organizationName || attribute(meta, "Organisme") || "",
    trainerName: account.trainerName || attribute(meta, "Formateur") || "",
    examDate: (attribute(meta, "Date(s)") || account.issuedAt).slice(0, 10),
    score: livre ? account.score : undefined,
    totalQuestions: livre ? account.total : undefined,
    walletAddress: account.learner,
    trainerWalletAddress: account.trainer,
    payerRole: account.payer === account.learner ? "apprenant" : "ecole",
    payerWalletAddress: account.payer,
    trainerSignature: attribute(meta, "Signature formateur (Ed25519)"),
    learnerSignature: attribute(meta, "Signature apprenant (Ed25519)"),
    paymentUsd: 5,
    issuedAt: account.issuedAt,
    mintedAt: account.issuedAt,
    status: account.status === CERT_STATUS_REVOKED ? "revoked" : "minted",
    revokedAt:
      account.status === CERT_STATUS_REVOKED ? account.issuedAt : undefined,
    storage: account.metadataUri ? "irys-devnet" : undefined,
    imageUri: meta?.image,
    metadataUri: account.metadataUri || undefined,
    assetAddress: certificatePda(id).toBase58(),
  };
}

export async function certificateRecordFromChain(
  id: string,
  connection = devnetConnection()
): Promise<CertificateRecord | null> {
  const account = await fetchCertificateAccount(connection, id);
  if (!account || !isPublic(account)) return null;
  const meta = account.metadataUri
    ? await fetchMetadata(account.metadataUri)
    : null;
  // L'identifiant public est porté par les métadonnées Irys.
  const metaId = attribute(meta, "Identifiant public");
  return recordFromAccount(metaId || id, account, meta);
}

export async function listCertificatesFromChain(
  walletAddress: string,
  connection = devnetConnection()
): Promise<CertificateRecord[]> {
  const accounts = await connection.getProgramAccounts(W3_CERT_PROGRAM_ID, {
    filters: [
      { dataSize: 526 },
      { memcmp: { offset: 3, bytes: walletAddress } },
    ],
  });

  const records = await Promise.all(
    accounts.map(async ({ pubkey, account }) => {
      const decoded = decodeCertificateAccount(account.data);
      if (!decoded || !isPublic(decoded)) return null;
      const meta = decoded.metadataUri
        ? await fetchMetadata(decoded.metadataUri)
        : null;
      const id = attribute(meta, "Identifiant public") || pubkey.toBase58();
      return recordFromAccount(id, decoded, meta);
    })
  );

  return records
    .filter((record): record is CertificateRecord => record !== null)
    .sort((a, b) =>
      (b.mintedAt ?? b.issuedAt).localeCompare(a.mintedAt ?? a.issuedAt)
    );
}

export async function listRecentCertificatesFromChain(
  limit = 6,
  connection = devnetConnection()
): Promise<CertificateRecord[]> {
  const accounts = await connection.getProgramAccounts(W3_CERT_PROGRAM_ID, {
    filters: [{ dataSize: 526 }],
  });

  const records = await Promise.all(
    accounts.slice(0, limit * 4).map(async ({ pubkey, account }) => {
      const decoded = decodeCertificateAccount(account.data);
      if (!decoded || !isPublic(decoded)) return null;
      const meta = decoded.metadataUri
        ? await fetchMetadata(decoded.metadataUri)
        : null;
      const id = attribute(meta, "Identifiant public") || pubkey.toBase58();
      return recordFromAccount(id, decoded, meta);
    })
  );

  return records
    .filter((record): record is CertificateRecord => record !== null)
    .sort((a, b) =>
      (b.mintedAt ?? b.issuedAt).localeCompare(a.mintedAt ?? a.issuedAt)
    )
    .slice(0, limit);
}

export function certificatePdaAddress(id: string): string {
  return certificatePda(id).toBase58();
}

export function isCertificatePublicKey(value: string): boolean {
  try {
    return new PublicKey(value).toBase58() === value;
  } catch {
    return false;
  }
}
