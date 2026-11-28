import { PublicKey } from "@solana/web3.js";
import nacl from "tweetnacl";
import bs58 from "bs58";

export interface CertificateSummaryPayload {
  certificateId: string;
  type: "livre" | "ecole";
  documentTitle: string;
  learnerName: string;
  learnerWallet: string;
  courseName: string;
  organizationName: string;
  trainerName: string;
  trainerWallet: string;
  dateLabel: string;
  score?: number;
  totalQuestions?: number;
}

/**
 * Construit le résumé canonique signé cryptographiquement (Ed25519)
 * par l'apprenant et par le formateur (ou la plateforme pour le livre).
 */
export function buildCanonicalCertificateMessage(
  payload: CertificateSummaryPayload
): string {
  const lines = [
    "PLATEFORME 3W — SIGNATURE DE CERTIFICAT SOLANA",
    `Identifiant: ${payload.certificateId}`,
    `Type: ${payload.type === "livre" ? "Examen du livre 3W, UN BITCOIN" : "Formation école du numérique"}`,
    `Titre: ${payload.documentTitle}`,
    `Apprenant: ${payload.learnerName}`,
    `Wallet apprenant: ${payload.learnerWallet}`,
    `Intitulé: ${payload.courseName}`,
    `Organisme: ${payload.organizationName}`,
    `Formateur: ${payload.trainerName}`,
    `Wallet formateur: ${payload.trainerWallet}`,
    `Date(s): ${payload.dateLabel}`,
  ];

  if (payload.type === "livre" && typeof payload.score === "number") {
    lines.push(
      `Score examen: ${payload.score}/${payload.totalQuestions ?? 30}`
    );
  }

  lines.push("Prix émission: 5 USD en SOL");
  return lines.join("\n");
}

export function buildRevocationMessage(
  certificateId: string,
  reason: string
): string {
  return [
    "PLATEFORME 3W — RÉVOCATION DE CERTIFICAT",
    `Identifiant: ${certificateId}`,
    `Motif: ${reason || "Annulation par l'émetteur"}`,
  ].join("\n");
}

/**
 * Vérifie une signature Ed25519 produite par un wallet Solana (`signMessage`)
 * ou par une Keypair Solana (`nacl.sign.detached`).
 */
export function verifySolanaSignature(params: {
  message: string;
  signatureBase58: string;
  walletAddress: string;
}): boolean {
  try {
    const pubkeyBytes = new PublicKey(params.walletAddress).toBytes();
    const signatureBytes = bs58.decode(params.signatureBase58);
    if (signatureBytes.length !== 64) return false;
    const messageBytes = new TextEncoder().encode(params.message);
    return nacl.sign.detached.verify(messageBytes, signatureBytes, pubkeyBytes);
  } catch {
    return false;
  }
}

export function encodeSignatureBase58(signatureBytes: Uint8Array): string {
  return bs58.encode(signatureBytes);
}
