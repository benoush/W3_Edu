import { PDFDocument } from "pdf-lib";
import sharp from "sharp";

/**
 * Le PDF est construit depuis le SVG officiel rendu sur le site. On évite ainsi
 * toute divergence de mise en page entre l'aperçu web et le fichier PDF.
 */
export async function buildCertificatePdfFromSvg(
  svg: string,
  certificateId: string
): Promise<Uint8Array> {
  // librsvg (utilisé par sharp) ne sait pas interpréter les @font-face data
  // URI et rend alors des zéros à la place du texte. On retire ce bloc pour
  // laisser les polices système faire le rendu côté serveur. Le PDF principal
  // reste généré dans le navigateur depuis le SVG avec ses polices embarquées.
  const rasterizableSvg = svg.replace(/<style>[\s\S]*?<\/style>/, "");

  const png = await sharp(Buffer.from(rasterizableSvg))
    .resize({ width: 2400 })
    .png({ compressionLevel: 9 })
    .toBuffer();

  const pdf = await PDFDocument.create();
  pdf.setTitle(`Certificat - ${certificateId}`);
  pdf.setAuthor("Plateforme 3W");
  pdf.setSubject("Certificat verifiable sur Solana Devnet");
  pdf.setCreator("Plateforme 3W");

  const image = await pdf.embedPng(png);
  const pageWidth = 300;
  const pageHeight = (pageWidth * image.height) / image.width;
  const page = pdf.addPage([pageWidth, pageHeight]);
  page.drawImage(image, {
    x: 0,
    y: 0,
    width: pageWidth,
    height: pageHeight,
  });

  return pdf.save();
}
