import { promises as fs } from "node:fs";
import path from "node:path";
import { DATA_DIR } from "./storage-paths";

const BOOK_DIR = path.join(DATA_DIR, "book");
const PDF_PATH = path.join(BOOK_DIR, "3w-un-bitcoin.pdf");
const INFO_PATH = path.join(BOOK_DIR, "info.json");

export const BOOK_MAX_BYTES = 30 * 1024 * 1024;

export interface BookAssetInfo {
  fileName: string;
  size: number;
  uploadedAt: string;
  pageCount?: number | null;
}

async function ensureDir(): Promise<void> {
  await fs.mkdir(BOOK_DIR, { recursive: true });
}

export async function getBookAssetInfo(): Promise<BookAssetInfo | null> {
  try {
    const raw = await fs.readFile(INFO_PATH, "utf8");
    return JSON.parse(raw) as BookAssetInfo;
  } catch {
    return null;
  }
}

export async function readBookPdf(): Promise<Buffer | null> {
  try {
    return await fs.readFile(PDF_PATH);
  } catch {
    return null;
  }
}

export async function saveBookPdf(file: {
  name: string;
  size: number;
  type: string;
  arrayBuffer(): Promise<ArrayBuffer>;
}): Promise<BookAssetInfo> {
  if (file.size === 0 || file.size > BOOK_MAX_BYTES) {
    throw new Error("Le PDF doit faire moins de 30 Mo.");
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  if (bytes.subarray(0, 4).toString("latin1") !== "%PDF") {
    throw new Error("Le fichier envoyé n’est pas un PDF.");
  }

  await ensureDir();
  await fs.writeFile(PDF_PATH, bytes);

  const info: BookAssetInfo = {
    fileName: file.name || "3w-un-bitcoin.pdf",
    size: bytes.length,
    uploadedAt: new Date().toISOString(),
    pageCount: null,
  };
  await fs.writeFile(INFO_PATH, JSON.stringify(info, null, 2), "utf8");
  return info;
}

export async function setBookPageCount(pageCount: number): Promise<void> {
  const info = (await getBookAssetInfo()) ?? {
    fileName: "3w-un-bitcoin.pdf",
    size: 0,
    uploadedAt: new Date().toISOString(),
  };
  await ensureDir();
  await fs.writeFile(
    INFO_PATH,
    JSON.stringify({ ...info, pageCount }, null, 2),
    "utf8"
  );
}
