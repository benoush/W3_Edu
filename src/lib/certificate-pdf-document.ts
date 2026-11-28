import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PDFDocument } from "pdf-lib";
import * as resvg from "@resvg/resvg-wasm";
import {
  INTER_TTF_400,
  INTER_TTF_600,
  INTER_TTF_700,
  INTER_TTF_800,
  INTER_TTF_900,
} from "./certificate-fonts-ttf.generated";

const FONT_BUFFERS = [
  INTER_TTF_400,
  INTER_TTF_600,
  INTER_TTF_700,
  INTER_TTF_800,
  INTER_TTF_900,
].map((base64) => Buffer.from(base64, "base64"));

let wasmInit: Promise<void> | null = null;

function initResvg(): Promise<void> {
  if (!wasmInit) {
    // Chemin construit à l'exécution pour éviter que webpack n'essaie
    // d'empaqueter le fichier .wasm comme un module WebAssembly.
    const wasmPath = join(
      process.cwd(),
      "node_modules",
      "@resvg",
      "resvg-wasm",
      "index_bg.wasm"
    );
    wasmInit = resvg.initWasm(readFileSync(wasmPath));
  }
  return wasmInit;
}

/**
 * Le PDF de repli est rendu depuis le même SVG que l'aperçu web. On utilise
 * resvg avec les polices Inter embarquées : contrairement à librsvg/sharp, il
 * applique les graisses demandées et ne remplace pas le texte par des zéros.
 */
export async function buildCertificatePdfFromSvg(
  svg: string,
  certificateId: string
): Promise<Uint8Array> {
  await initResvg();

  // Les @font-face du SVG sont utiles au navigateur, mais resvg préfère recevoir
  // les polices via fontBuffers. On garde le même nom de famille pour les
  // attributs font-weight du document.
  const renderableSvg = svg
    .replace(/<style>[\s\S]*?<\/style>/, "")
    .replace(/3WInter/g, "Inter");

  const rendered = new resvg.Resvg(renderableSvg, {
    fitTo: { mode: "width", value: 2400 },
    font: {
      loadSystemFonts: false,
      fontBuffers: FONT_BUFFERS,
      defaultFontFamily: "Inter",
    },
  }).render();

  const png = rendered.asPng();

  const pdf = await PDFDocument.create();
  pdf.setTitle(`Certificat - ${certificateId}`);
  pdf.setAuthor("Plateforme 3W");
  pdf.setSubject("Certificat verifiable sur Solana Devnet");
  pdf.setCreator("Plateforme 3W");

  const image = await pdf.embedPng(png);
  const pageWidth = 300;
  const pageHeight = (pageWidth * rendered.height) / rendered.width;
  const page = pdf.addPage([pageWidth, pageHeight]);
  page.drawImage(image, {
    x: 0,
    y: 0,
    width: pageWidth,
    height: pageHeight,
  });

  return pdf.save();
}
