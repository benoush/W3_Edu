"use client";

export interface PublicCertificateDto {
  id: string;
  type: "livre" | "ecole";
  documentTitle: string;
  learnerName: string;
  courseName: string;
  organizationName: string;
  trainerName: string;
  trainingStartDate?: string;
  trainingEndDate?: string;
  examDate?: string;
  dateLabel: string;
  score?: number;
  totalQuestions?: number;
  walletAddress: string;
  trainerWalletAddress: string;
  payerRole: "apprenant" | "ecole";
  payerWalletAddress: string;
  signedMessage?: string;
  trainerSignature?: string;
  learnerSignature?: string;
  emailMasked?: string;
  emailHash?: string;
  paymentUsd: number;
  paymentSol?: number;
  paymentLamports?: number;
  treasuryAddress?: string;
  issuedAt: string;
  mintedAt?: string;
  revokedAt?: string;
  revokedReason?: string;
  status: "awaiting_learner_signature" | "pending" | "minted" | "revoked";
  storage?: "irys-devnet" | "local";
  imageTxId?: string;
  imageUri?: string;
  metadataTxId?: string;
  metadataUri?: string;
  assetAddress?: string;
  txSignature?: string;
}

/**
 * Télécharge un vrai PDF généré côté serveur. L'ancienne version ouvrait
 * `about:blank` avec `noopener`, ce qui renvoyait `null` et ne produisait
 * qu'une page blanche dans Chrome.
 */
export function openPrintableCertificatePdf(
  cert: Pick<PublicCertificateDto, "id">,
  _verifyUrl?: string
) {
  if (typeof window === "undefined") return;

  const url = `/api/certificates/${encodeURIComponent(cert.id)}/pdf`;
  const link = document.createElement("a");
  link.href = url;
  link.download = `certificat-${cert.id}.pdf`;
  link.target = "_blank";
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
}
