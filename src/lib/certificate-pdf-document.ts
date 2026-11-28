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
  const png = await sharp(Buffer.from(svg))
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
