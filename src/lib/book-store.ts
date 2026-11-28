import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import {
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { DATA_DIR } from "./storage-paths";

const BOOK_DIR = path.join(DATA_DIR, "book");
const PDF_PATH = path.join(BOOK_DIR, "3w-un-bitcoin.pdf");
const INFO_PATH = path.join(BOOK_DIR, "info.json");

const PDF_OBJECT_KEY = "3w-un-bitcoin.pdf";
const INFO_OBJECT_KEY = "info.json";

export const BOOK_MAX_BYTES = 30 * 1024 * 1024;

export interface BookAssetInfo {
  fileName: string;
  size: number;
  uploadedAt: string;
  pageCount?: number | null;
}

interface R2Settings {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucket: string;
}

function r2Settings(): R2Settings | null {
  const accountId = process.env.R2_ACCOUNT_ID?.trim();
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim();
  const bucket = process.env.R2_BUCKET?.trim();
  if (!accountId || !accessKeyId || !secretAccessKey || !bucket) return null;
  return { accountId, accessKeyId, secretAccessKey, bucket };
}

/** R2 quand les quatre variables sont présentes, sinon le dossier local. */
export function bookStorageLabel(): string {
  return r2Settings() ? "Cloudflare R2 (durable)" : "Local (.data, temporaire)";
}

let clientCache: { fingerprint: string; client: S3Client } | null = null;

function r2Client(settings: R2Settings): S3Client {
  const fingerprint = createHash("sha256")
    .update(
      `${settings.accountId}:${settings.accessKeyId}:${settings.secretAccessKey}`
    )
    .digest("hex");
  if (clientCache?.fingerprint !== fingerprint) {
    clientCache = {
      fingerprint,
      client: new S3Client({
        region: "auto",
        endpoint: `https://${settings.accountId}.r2.cloudflarestorage.com`,
        forcePathStyle: true,
        credentials: {
          accessKeyId: settings.accessKeyId,
          secretAccessKey: settings.secretAccessKey,
        },
      }),
    };
  }
  return clientCache.client;
}

function isMissingObject(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const candidate = error as {
    name?: string;
    $metadata?: { httpStatusCode?: number };
  };
  return (
    candidate.$metadata?.httpStatusCode === 404 ||
    candidate.name === "NoSuchKey" ||
    candidate.name === "NotFound"
  );
}

async function readR2(settings: R2Settings, key: string): Promise<Buffer | null> {
  try {
    const response = await r2Client(settings).send(
      new GetObjectCommand({ Bucket: settings.bucket, Key: key })
    );
    if (!response.Body) return null;
    return Buffer.from(await response.Body.transformToByteArray());
  } catch (error) {
    if (isMissingObject(error)) return null;
    throw error;
  }
}

async function writeR2(
  settings: R2Settings,
  key: string,
  body: Buffer,
  contentType: string
): Promise<void> {
  await r2Client(settings).send(
    new PutObjectCommand({
      Bucket: settings.bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: "no-store",
    })
  );
}

async function readLocal(filePath: string): Promise<Buffer | null> {
  try {
    return await fs.readFile(filePath);
  } catch {
    return null;
  }
}

async function readAsset(objectKey: string, localPath: string) {
  const settings = r2Settings();
  return settings
    ? readR2(settings, objectKey)
    : readLocal(localPath);
}

async function writeAsset(
  objectKey: string,
  localPath: string,
  bytes: Buffer,
  contentType: string
): Promise<void> {
  const settings = r2Settings();
  if (settings) {
    await writeR2(settings, objectKey, bytes, contentType);
    return;
  }
  await fs.mkdir(BOOK_DIR, { recursive: true });
  await fs.writeFile(localPath, bytes);
}

export async function getBookAssetInfo(): Promise<BookAssetInfo | null> {
  const raw = await readAsset(INFO_OBJECT_KEY, INFO_PATH);
  if (!raw) return null;
  try {
    const info = JSON.parse(raw.toString("utf8")) as BookAssetInfo;
    return typeof info?.fileName === "string" && typeof info.size === "number"
      ? info
      : null;
  } catch {
    return null;
  }
}

export async function readBookPdf(): Promise<Buffer | null> {
  return readAsset(PDF_OBJECT_KEY, PDF_PATH);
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

  const info: BookAssetInfo = {
    fileName: file.name || "3w-un-bitcoin.pdf",
    size: bytes.length,
    uploadedAt: new Date().toISOString(),
    pageCount: null,
  };

  await writeAsset(PDF_OBJECT_KEY, PDF_PATH, bytes, "application/pdf");
  await writeAsset(
    INFO_OBJECT_KEY,
    INFO_PATH,
    Buffer.from(JSON.stringify(info, null, 2), "utf8"),
    "application/json"
  );
  return info;
}

export async function setBookPageCount(pageCount: number): Promise<void> {
  const info = (await getBookAssetInfo()) ?? {
    fileName: "3w-un-bitcoin.pdf",
    size: 0,
    uploadedAt: new Date().toISOString(),
  };
  await writeAsset(
    INFO_OBJECT_KEY,
    INFO_PATH,
    Buffer.from(JSON.stringify({ ...info, pageCount }, null, 2), "utf8"),
    "application/json"
  );
}
