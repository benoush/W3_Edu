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
const PDF_KV_KEY = "book:pdf";
const INFO_KV_KEY = "book:info";
const PAGE_CACHE_PREFIX = "book:page";

export const BOOK_MAX_BYTES = 30 * 1024 * 1024;

export interface BookAssetInfo {
  fileName: string;
  size: number;
  uploadedAt: string;
  pageCount?: number | null;
}

interface KvSettings {
  accountId: string;
  namespaceId: string;
  apiToken: string;
}

function kvSettings(): KvSettings | null {
  const accountId = process.env.CF_ACCOUNT_ID?.trim();
  const namespaceId = process.env.CF_KV_NAMESPACE_ID?.trim();
  const apiToken = process.env.CF_API_TOKEN?.trim();
  if (!accountId || !namespaceId || !apiToken) return null;
  return { accountId, namespaceId, apiToken };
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

/** KV d’abord, puis R2, sinon le dossier local. */
export function bookStorageLabel(): string {
  if (kvSettings()) return "Cloudflare KV (durable)";
  if (r2Settings()) return "Cloudflare R2 (durable)";
  return "Local (.data, temporaire)";
}

function kvUrl(settings: KvSettings, key: string): string {
  // CF_API_BASE_URL sert seulement aux tests locaux avec un serveur factice.
  const base = (
    process.env.CF_API_BASE_URL?.trim() || "https://api.cloudflare.com/client/v4"
  ).replace(/\/$/, "");
  return `${base}/accounts/${settings.accountId}/storage/kv/namespaces/${settings.namespaceId}/values/${encodeURIComponent(key)}`;
}

async function readKv(settings: KvSettings, key: string): Promise<Buffer | null> {
  const response = await fetch(kvUrl(settings, key), {
    headers: {
      Authorization: `Bearer ${settings.apiToken}`,
      Accept: "application/octet-stream",
    },
    cache: "no-store",
  });
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`Cloudflare KV : lecture impossible (${response.status}).`);
  }
  return Buffer.from(await response.arrayBuffer());
}

async function writeKv(
  settings: KvSettings,
  key: string,
  bytes: Buffer
): Promise<void> {
  const body = bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength
  ) as ArrayBuffer;
  const response = await fetch(kvUrl(settings, key), {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${settings.apiToken}`,
      "Content-Type": "application/octet-stream",
    },
    body,
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`Cloudflare KV : écriture impossible (${response.status}).`);
  }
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

async function readAsset(
  objectKey: string,
  kvKey: string,
  localPath: string
): Promise<Buffer | null> {
  const kv = kvSettings();
  if (kv) return readKv(kv, kvKey);
  const r2 = r2Settings();
  return r2 ? readR2(r2, objectKey) : readLocal(localPath);
}

async function writeAsset(
  objectKey: string,
  kvKey: string,
  localPath: string,
  bytes: Buffer,
  contentType: string
): Promise<void> {
  const kv = kvSettings();
  if (kv) {
    await writeKv(kv, kvKey, bytes);
    return;
  }
  const r2 = r2Settings();
  if (r2) {
    await writeR2(r2, objectKey, bytes, contentType);
    return;
  }
  await fs.mkdir(BOOK_DIR, { recursive: true });
  await fs.writeFile(localPath, bytes);
}

export async function getBookAssetInfo(): Promise<BookAssetInfo | null> {
  const raw = await readAsset(INFO_OBJECT_KEY, INFO_KV_KEY, INFO_PATH);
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
  return readAsset(PDF_OBJECT_KEY, PDF_KV_KEY, PDF_PATH);
}

/** Cache des pages rendues sans filigrane : propre à une version du PDF. */
export async function readBookPageCache(key: string): Promise<Buffer | null> {
  const kv = kvSettings();
  if (!kv) return null;
  try {
    return await readKv(kv, `${PAGE_CACHE_PREFIX}:${key}`);
  } catch {
    return null;
  }
}

export async function writeBookPageCache(
  key: string,
  bytes: Buffer
): Promise<void> {
  const kv = kvSettings();
  if (!kv) return;
  try {
    await writeKv(kv, `${PAGE_CACHE_PREFIX}:${key}`, bytes);
  } catch {
    // Le cache est une optimisation : une panne KV ne doit pas bloquer la lecture.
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

  const info: BookAssetInfo = {
    fileName: file.name || "3w-un-bitcoin.pdf",
    size: bytes.length,
    uploadedAt: new Date().toISOString(),
    pageCount: null,
  };

  await writeAsset(
    PDF_OBJECT_KEY,
    PDF_KV_KEY,
    PDF_PATH,
    bytes,
    "application/pdf"
  );
  await writeAsset(
    INFO_OBJECT_KEY,
    INFO_KV_KEY,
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
    INFO_KV_KEY,
    INFO_PATH,
    Buffer.from(JSON.stringify({ ...info, pageCount }, null, 2), "utf8"),
    "application/json"
  );
}
