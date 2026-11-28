import path from "node:path";
import { pathToFileURL } from "node:url";
import { createCanvas, Image } from "@napi-rs/canvas";
import { readBookPdf } from "./book-store";

type PdfjsModule = {
  getDocument(params: Record<string, unknown>): {
    promise: Promise<{
      numPages: number;
      getPage(pageNumber: number): Promise<{
        getViewport(options: { scale: number }): {
          width: number;
          height: number;
        };
        render(params: {
          canvasContext: unknown;
          viewport: unknown;
          canvas: unknown;
        }): { promise: Promise<void> };
      }>;
    }>;
  };
};

let pdfjsPromise: Promise<PdfjsModule> | null = null;

function loadPdfjs(): Promise<PdfjsModule> {
  if (!pdfjsPromise) {
    if (!(globalThis as { Image?: unknown }).Image) {
      (globalThis as { Image?: unknown }).Image = Image;
    }
    pdfjsPromise = import("pdfjs-dist/legacy/build/pdf.mjs").then(
      (module) => module as unknown as PdfjsModule
    );
  }
  return pdfjsPromise;
}

/** En Node, pdfjs résout ses polices standard depuis une URL `file://`. */
function standardFontDataUrl(): string {
  const directory = path.join(
    process.cwd(),
    "node_modules",
    "pdfjs-dist",
    "standard_fonts"
  );
  return pathToFileURL(`${directory}${path.sep}`).href;
}

async function openDocument() {
  const pdf = await readBookPdf();
  if (!pdf) return null;
  const pdfjs = await loadPdfjs();
  const document = await pdfjs.getDocument({
    data: new Uint8Array(pdf),
    useSystemFonts: false,
    standardFontDataUrl: standardFontDataUrl(),
  }).promise;
  return document;
}

export async function getBookPageCount(): Promise<number | null> {
  const document = await openDocument();
  return document?.numPages ?? null;
}

function drawWatermark(
  context: ReturnType<ReturnType<typeof createCanvas>["getContext"]>,
  width: number,
  height: number,
  watermark: string
): void {
  context.save();
  context.globalAlpha = 0.09;
  context.fillStyle = "#101a14";
  context.font = "600 22px Inter, sans-serif";
  context.translate(width / 2, height / 2);
  context.rotate(-Math.PI / 7);
  const text = `3W · ${watermark}`;
  const step = 280;
  for (let y = -height; y < height; y += step) {
    for (let x = -width; x < width; x += step) {
      context.fillText(text, x, y);
    }
  }
  context.restore();
}

/** Rend une page du PDF en PNG. Le PDF source ne quitte jamais le serveur. */
export async function renderBookPage(
  pageNumber: number,
  watermark: string
): Promise<Buffer | null> {
  const document = await openDocument();
  if (!document || pageNumber < 1 || pageNumber > document.numPages) return null;

  const page = await document.getPage(pageNumber);
  const viewport = page.getViewport({ scale: 1.7 });
  const canvas = createCanvas(
    Math.ceil(viewport.width),
    Math.ceil(viewport.height)
  );
  const context = canvas.getContext("2d");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  await page
    .render({ canvasContext: context, viewport, canvas })
    .promise;
  drawWatermark(context, canvas.width, canvas.height, watermark);
  return canvas.toBuffer("image/png");
}
