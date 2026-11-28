import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";

// La bibliothèque `qrcode` n'expose pas ses types dans cette version.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const QRCode = require("qrcode") as {
  toBuffer: (
    text: string,
    options?: Record<string, unknown>
  ) => Promise<Buffer>;
};

export interface PdfCertificate {
  id: string;
  type: "livre" | "ecole";
  documentTitle: string;
  learnerName: string;
  courseName: string;
  organizationName: string;
  trainerName: string;
  examDate?: string;
  trainingStartDate?: string;
  trainingEndDate?: string;
  score?: number;
  totalQuestions?: number;
  walletAddress: string;
  trainerWalletAddress: string;
  trainerSignature?: string;
  learnerSignature?: string;
  txSignature?: string;
  status: "awaiting_learner_signature" | "pending" | "minted" | "revoked";
  revokedAt?: string;
  revokedReason?: string;
  issuedAt: string;
}

const INK = rgb(0.07, 0.13, 0.11);
const PAPER = rgb(0.98, 0.96, 0.91);
const SAGE = rgb(0.18, 0.42, 0.33);
const STONE = rgb(0.84, 0.82, 0.77);
const MUTED = rgb(0.38, 0.43, 0.4);
const REVOKED = rgb(0.65, 0.13, 0.18);

function safe(value: string): string {
  return value
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/…/g, "...")
    .replace(/≈/g, "~")
    .replace(/•/g, "-")
    .replace(/\u00a0/g, " ");
}

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const words = safe(text).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [""];
  const lines: string[] = [];
  let line = words[0];
  for (const word of words.slice(1)) {
    const candidate = `${line} ${word}`;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) line = candidate;
    else {
      lines.push(line);
      line = word;
    }
  }
  lines.push(line);
  return lines;
}

function drawLabel(
  page: PDFPage,
  font: PDFFont,
  label: string,
  x: number,
  y: number
) {
  page.drawText(safe(label.toUpperCase()), {
    x,
    y,
    size: 8,
    font,
    color: MUTED,
  });
}

function drawBlock(
  page: PDFPage,
  font: PDFFont,
  label: string,
  value: string,
  x: number,
  y: number,
  width: number,
  height: number,
  valueSize = 11
) {
  page.drawRectangle({
    x,
    y,
    width,
    height,
    color: PAPER,
    borderColor: STONE,
    borderWidth: 1,
  });
  drawLabel(page, font, label, x + 10, y + height - 16);
  const lines = wrapText(value || "-", font, valueSize, width - 20);
  lines.slice(0, 3).forEach((line, index) => {
    page.drawText(line, {
      x: x + 10,
      y: y + height - 32 - index * (valueSize + 3),
      size: valueSize,
      font,
      color: INK,
    });
  });
}

function dateLabel(cert: PdfCertificate): string {
  if (cert.type === "ecole" && cert.trainingStartDate) {
    return cert.trainingEndDate && cert.trainingEndDate !== cert.trainingStartDate
      ? `Du ${cert.trainingStartDate} au ${cert.trainingEndDate}`
      : cert.trainingStartDate;
  }
  return (cert.examDate ?? cert.issuedAt).slice(0, 10);
}

export async function buildCertificatePdf(
  cert: PdfCertificate,
  verifyUrl: string
): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`${cert.documentTitle} - ${cert.id}`);
  pdf.setAuthor("Plateforme 3W");
  pdf.setSubject("Certificat verifiable sur Devnet");
  pdf.setCreator("Plateforme 3W");

  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const page = pdf.addPage([842, 595]);

  page.drawRectangle({ x: 0, y: 0, width: 842, height: 595, color: PAPER });
  page.drawRectangle({ x: 22, y: 22, width: 798, height: 551, borderColor: INK, borderWidth: 2 });
  page.drawRectangle({ x: 22, y: 523, width: 798, height: 50, color: SAGE });

  page.drawText("PLATEFORME 3W", {
    x: 40,
    y: 542,
    size: 13,
    font: bold,
    color: PAPER,
  });
  const headerRight = "CERTIFICAT VERIFIABLE - SOLANA DEVNET";
  page.drawText(headerRight, {
    x: 802 - regular.widthOfTextAtSize(headerRight, 9),
    y: 542,
    size: 9,
    font: regular,
    color: PAPER,
  });

  const title = safe(cert.documentTitle.toUpperCase());
  page.drawText(title.slice(0, 68), {
    x: 40,
    y: 488,
    size: 18,
    font: bold,
    color: INK,
  });
  page.drawText(`Identifiant : ${cert.id}`, {
    x: 40,
    y: 463,
    size: 10,
    font: regular,
    color: MUTED,
  });

  drawLabel(page, regular, "Atteste que", 40, 428);
  page.drawText(safe(cert.learnerName).slice(0, 64), {
    x: 40,
    y: 397,
    size: 26,
    font: bold,
    color: INK,
  });
  page.drawText(safe(cert.courseName).slice(0, 90), {
    x: 40,
    y: 368,
    size: 12,
    font: regular,
    color: INK,
  });
  page.drawText(`Organisme : ${safe(cert.organizationName)}`, {
    x: 40,
    y: 347,
    size: 11,
    font: regular,
    color: MUTED,
  });
  page.drawText(`Formateur : ${safe(cert.trainerName)}`, {
    x: 40,
    y: 329,
    size: 11,
    font: regular,
    color: MUTED,
  });

  const score =
    cert.type === "livre" && typeof cert.score === "number"
      ? `${cert.score}/${cert.totalQuestions ?? 10}`
      : undefined;
  drawBlock(page, regular, "Date(s)", dateLabel(cert), 40, 240, 190, 66);
  drawBlock(page, regular, "Score (examen du livre)", score ?? "Non applicable", 240, 240, 170, 66);
  drawBlock(page, regular, "Prix d'emission", "5 USD en SOL", 420, 240, 170, 66);
  drawBlock(page, regular, "Statut", cert.status === "revoked" ? "REVOQUE" : "EMIS SUR DEVNET", 600, 240, 202, 66);

  drawBlock(page, regular, "Wallet apprenant", cert.walletAddress, 40, 158, 370, 68, 9);
  drawBlock(page, regular, "Wallet formateur", cert.trainerWalletAddress, 420, 158, 382, 68, 9);
  drawBlock(page, regular, "Signature Ed25519 formateur", cert.trainerSignature ?? "Non signee", 40, 78, 370, 68, 8);
  drawBlock(page, regular, "Signature Ed25519 apprenant", cert.learnerSignature ?? "Non signee", 420, 78, 382, 68, 8);

  if (cert.txSignature) {
    page.drawText(`Transaction Solana : ${safe(cert.txSignature)}`, {
      x: 40,
      y: 60,
      size: 7,
      font: regular,
      color: MUTED,
    });
  }

  const qrPng = await QRCode.toBuffer(verifyUrl, {
    type: "png",
    width: 256,
    margin: 1,
    errorCorrectionLevel: "M",
  });
  const qr = await pdf.embedPng(qrPng);
  page.drawRectangle({ x: 744, y: 306, width: 78, height: 78, color: PAPER, borderColor: STONE, borderWidth: 1 });
  page.drawImage(qr, { x: 748, y: 310, width: 70, height: 70 });
  page.drawText("Verifier", { x: 762, y: 296, size: 8, font: bold, color: INK });

  page.drawText(`Verification : ${safe(verifyUrl)}`, {
    x: 40,
    y: 38,
    size: 7,
    font: regular,
    color: MUTED,
  });
  page.drawText("Ce document n'est pas un diplome d'Etat. Verifiez toujours l'identifiant sur /verifier.", {
    x: 40,
    y: 28,
    size: 7,
    font: bold,
    color: REVOKED,
  });

  if (cert.status === "revoked") {
    page.drawRectangle({ x: 300, y: 450, width: 500, height: 28, color: REVOKED });
    page.drawText(
      `REVOQUE le ${(cert.revokedAt ?? "").slice(0, 10)} - ${safe(cert.revokedReason ?? "Annule par l'emetteur")}`,
      { x: 312, y: 460, size: 9, font: bold, color: PAPER }
    );
  }

  return pdf.save();
}
