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

function fallbackDownload(certId: string) {
  const url = `/api/certificates/${encodeURIComponent(certId)}/pdf`;
  const link = document.createElement("a");
  link.href = url;
  link.download = `certificat-${certId}.pdf`;
  link.target = "_blank";
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
}

/**
 * Génère un PDF à partir du SVG exact affiché sur le site. Le rendu se fait
 * dans le navigateur, qui utilise les polices embarquées du SVG : le PDF est
 * donc identique à l'aperçu web, sans mise en page parallèle.
 */
export async function openPrintableCertificatePdf(
  cert: Pick<PublicCertificateDto, "id">,
  _verifyUrl?: string
): Promise<void> {
  if (typeof window === "undefined") return;

  try {
    const response = await fetch(
      `/api/certificates/${encodeURIComponent(cert.id)}/image`,
      { cache: "no-store" }
    );
    if (!response.ok) throw new Error("Image du certificat indisponible");

    const svg = await response.text();
    const svgUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    const image = new Image();
    image.decoding = "async";
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("Rendu SVG impossible"));
      image.src = svgUrl;
    });

    const canvas = document.createElement("canvas");
    canvas.width = 2400;
    canvas.height = 1260;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas indisponible");
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    const { jsPDF } = await import("jspdf");
    const pdf = new jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: [300, 157.5],
      compress: true,
    });
    pdf.addImage(
      canvas.toDataURL("image/png"),
      "PNG",
      0,
      0,
      300,
      157.5,
      undefined,
      "FAST"
    );
    pdf.save(`certificat-${cert.id}.pdf`);
  } catch {
    fallbackDownload(cert.id);
  }
}
