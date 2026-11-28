import path from "node:path";
import { pathToFileURL } from "node:url";
import { createCanvas, Image, loadImage } from "@napi-rs/canvas";
import {
  getBookAssetInfo,
  readBookPageCache,
  readBookPdf,
  writeBookPageCache,
  type BookAssetInfo,
} from "./book-store";

interface OutlineRaw {
  title?: string;
  dest?: string | unknown[] | null;
  items?: OutlineRaw[];
}

interface PdfPageLike {
  getViewport(options: { scale: number }): { width: number; height: number };
  render(params: {
    canvasContext: unknown;
    viewport: unknown;
    canvas: unknown;
  }): { promise: Promise<void> };
}

interface PdfDocumentLike {
  numPages: number;
  getPage(pageNumber: number): Promise<PdfPageLike>;
  getOutline(): Promise<OutlineRaw[]>;
  getPageIndex(ref: unknown): Promise<number>;
  getDestination(id: string): Promise<unknown[] | null>;
}

type PdfjsModule = {
  getDocument(params: Record<string, unknown>): {
    promise: Promise<PdfDocumentLike>;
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

let documentCache: { key: string; document: PdfDocumentLike } | null = null;
let assetCache: { asset: BookAssetInfo; checkedAt: number } | null = null;
const pageCache = new Map<string, Buffer>();
const PAGE_CACHE_LIMIT = 40;
const ASSET_CACHE_MS = 30_000;

async function currentAsset(): Promise<BookAssetInfo | null> {
  if (assetCache && Date.now() - assetCache.checkedAt < ASSET_CACHE_MS) {
    return assetCache.asset;
  }
  const asset = await getBookAssetInfo();
  assetCache = asset ? { asset, checkedAt: Date.now() } : null;
  return asset;
}

async function openDocument(): Promise<PdfDocumentLike | null> {
  const asset = await currentAsset();
  if (!asset) {
    documentCache = null;
    pageCache.clear();
    return null;
  }
  const key = `${asset.uploadedAt}:${asset.size}`;
  if (documentCache?.key === key) return documentCache.document;

  const pdf = await readBookPdf();
  if (!pdf) return null;
  const pdfjs = await loadPdfjs();
  const document = await pdfjs.getDocument({
    data: new Uint8Array(pdf),
    useSystemFonts: false,
    standardFontDataUrl: standardFontDataUrl(),
  }).promise;
  documentCache = { key, document };
  pageCache.clear();
  return document;
}

export interface BookOutlineItem {
  title: string;
  page: number;
  children: BookOutlineItem[];
}

/** Sommaire issu des signets du PDF, avec repli hiérarchique. */
export async function getBookOutline(): Promise<BookOutlineItem[]> {
  const document = await openDocument();
  if (!document) return [];

  let outline: OutlineRaw[];
  try {
    outline = (await document.getOutline()) ?? [];
  } catch {
    return [];
  }

  const walk = async (items: OutlineRaw[]): Promise<BookOutlineItem[]> => {
    const result: BookOutlineItem[] = [];
    for (const item of items) {
      let page = 1;
      try {
        if (Array.isArray(item.dest) && item.dest.length) {
          page = (await document.getPageIndex(item.dest[0])) + 1;
        } else if (typeof item.dest === "string") {
          const resolved = await document.getDestination(item.dest);
          if (Array.isArray(resolved) && resolved.length) {
            page = (await document.getPageIndex(resolved[0])) + 1;
          }
        }
      } catch {
        page = 1;
      }
      result.push({
        title: String(item.title ?? "Sans titre").trim() || "Sans titre",
        page: Number.isFinite(page) && page > 0 ? page : 1,
        children: await walk(item.items ?? []),
      });
    }
    return result;
  };
  return walk(outline);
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

  const cacheKey = `${documentCache?.key ?? ""}:${pageNumber}`;
  let base = pageCache.get(cacheKey) ?? (await readBookPageCache(cacheKey));
  if (!base) {
    const page = await document.getPage(pageNumber);
    const viewport = page.getViewport({ scale: 1.7 });
    const canvas = createCanvas(
      Math.ceil(viewport.width),
      Math.ceil(viewport.height)
    );
    const context = canvas.getContext("2d");
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: context, viewport, canvas }).promise;
    base = canvas.toBuffer("image/png");
    pageCache.set(cacheKey, base);
    await writeBookPageCache(cacheKey, base);
    if (pageCache.size > PAGE_CACHE_LIMIT) {
      const oldest = pageCache.keys().next().value;
      if (oldest != null) pageCache.delete(oldest);
    }
  } else if (!pageCache.has(cacheKey)) {
    pageCache.set(cacheKey, base);
  }

  const image = await loadImage(base);
  const output = createCanvas(image.width, image.height);
  const context = output.getContext("2d");
  context.drawImage(image, 0, 0);
  drawWatermark(context, output.width, output.height, watermark);
  return output.toBuffer("image/png");
}
