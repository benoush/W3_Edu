import fs from "fs/promises";
import { Keypair, clusterApiUrl } from "@solana/web3.js";
import { Uploader } from "@irys/upload";
import { Solana } from "@irys/upload-solana";
import {
  formatCertificateDateLabel,
  type CertificateRecord,
} from "./certificates-store";
import { renderCertificateSvg } from "./certificate-svg";
import { DATA_DIR, IS_VERCEL, STORE_PATHS } from "./storage-paths";

const UPLOADER_KEYPAIR_PATH = STORE_PATHS.irysKeypair;

const IRYS_GATEWAY_URL = (
  process.env.NEXT_PUBLIC_IRYS_GATEWAY_URL || "https://gateway.irys.xyz"
).replace(/\/$/, "");

const SOLANA_RPC_URL =
  process.env.NEXT_PUBLIC_SOLANA_RPC_URL || clusterApiUrl("devnet");

export interface IrysUploadResult {
  storage: "irys-devnet" | "local";
  imageTxId?: string;
  imageUri: string;
  metadataTxId?: string;
  metadataUri: string;
  uploaderAddress?: string;
}

type SolanaIrysUploader = Awaited<ReturnType<typeof createIrysUploader>>;

let cachedUploaderPromise: Promise<SolanaIrysUploader> | null = null;

async function loadOrCreateUploaderKeypair(): Promise<Keypair> {
  const envKey = process.env.IRYS_SOLANA_PRIVATE_KEY?.trim();

  if (envKey) {
    if (envKey.startsWith("[")) {
      const parsed = JSON.parse(envKey);
      if (!Array.isArray(parsed) || parsed.length !== 64) {
        throw new Error(
          "IRYS_SOLANA_PRIVATE_KEY (JSON) doit contenir un tableau de 64 octets."
        );
      }
      return Keypair.fromSecretKey(Uint8Array.from(parsed));
    }

    const buf = /^[0-9a-fA-F]{128}$/.test(envKey)
      ? Buffer.from(envKey, "hex")
      : Buffer.from(envKey, "base64");
    if (buf.length === 64) {
      return Keypair.fromSecretKey(Uint8Array.from(buf));
    }

    throw new Error(
      "Format IRYS_SOLANA_PRIVATE_KEY non reconnu. Utilisez un tableau JSON de 64 octets."
    );
  }

  try {
    const raw = await fs.readFile(UPLOADER_KEYPAIR_PATH, "utf-8");
    const secret = JSON.parse(raw);
    if (Array.isArray(secret) && secret.length === 64) {
      return Keypair.fromSecretKey(Uint8Array.from(secret));
    }
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code !== "ENOENT") throw err;
  }

  if (IS_VERCEL) {
    throw new Error(
      "IRYS_SOLANA_PRIVATE_KEY est obligatoire sur Vercel : aucune clé d'upload ne peut être persistée dans le serveur."
    );
  }

  const fresh = Keypair.generate();
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(
    UPLOADER_KEYPAIR_PATH,
    JSON.stringify(Array.from(fresh.secretKey)),
    { encoding: "utf-8", mode: 0o600 }
  );
  return fresh;
}

async function createIrysUploader() {
  const keypair = await loadOrCreateUploaderKeypair();
  return Uploader(Solana)
    .withWallet(keypair.secretKey)
    .withRpc(SOLANA_RPC_URL)
    .devnet();
}

async function getIrysUploader(): Promise<SolanaIrysUploader> {
  if (!cachedUploaderPromise) {
    cachedUploaderPromise = createIrysUploader().catch((err) => {
      cachedUploaderPromise = null;
      throw err;
    });
  }
  return cachedUploaderPromise;
}

export function buildCertificateMetadata(
  record: CertificateRecord,
  imageUri: string,
  baseUrl?: string
) {
  const verifyUrl = baseUrl
    ? `${baseUrl.replace(/\/$/, "")}/verifier?id=${encodeURIComponent(record.id)}`
    : undefined;

  const attributes: Array<{ trait_type: string; value: string }> = [
    { trait_type: "Identifiant public", value: record.id },
    {
      trait_type: "Type",
      value:
        record.type === "livre"
          ? "Examen du livre 3W, UN BITCOIN"
          : "Certificat d'école du numérique",
    },
    { trait_type: "Apprenant", value: record.learnerName },
    { trait_type: "Intitulé", value: record.courseName },
    { trait_type: "Organisme", value: record.organizationName },
    { trait_type: "Formateur", value: record.trainerName },
    { trait_type: "Date(s)", value: formatCertificateDateLabel(record) },
    { trait_type: "Transfert", value: "Soulbound (Non-transférable)" },
    { trait_type: "Paiement émission", value: `${record.paymentUsd} USD en SOL` },
    { trait_type: "Réseau", value: "Solana Devnet" },
  ];

  if (record.type === "livre" && typeof record.score === "number") {
    attributes.push({
      trait_type: "Score examen",
      value: `${record.score}/${record.totalQuestions ?? 10}`,
    });
  }
  if (record.trainerSignature) {
    attributes.push({
      trait_type: "Signature formateur (Ed25519)",
      value: record.trainerSignature.slice(0, 24),
    });
  }
  if (record.learnerSignature) {
    attributes.push({
      trait_type: "Signature apprenant (Ed25519)",
      value: record.learnerSignature.slice(0, 24),
    });
  }
  if (record.emailHash) {
    attributes.push({
      trait_type: "Email SHA-256",
      value: record.emailHash,
    });
  }

  return {
    name: `${record.documentTitle} — ${record.id}`,
    symbol: "3WCERT",
    description: `${record.documentTitle} délivré à ${record.learnerName} par ${record.organizationName} (${record.courseName}). Attestation vérifiable sur /verifier (ce n'est pas un diplôme d'État).`,
    image: imageUri,
    ...(verifyUrl ? { external_url: verifyUrl } : {}),
    attributes,
    properties: {
      category: "image",
      files: [{ uri: imageUri, type: "image/svg+xml" }],
    },
  };
}

/**
 * Upload le certificat SVG (avec QR code) puis le JSON Metaplex sur Irys / Arweave Devnet.
 * En cas d'indisponibilité réseau temporaire d'Irys, bascule proprement vers les routes locales.
 */
export async function uploadCertificateToIrys(
  record: CertificateRecord,
  baseUrl?: string
): Promise<IrysUploadResult> {
  try {
    const irys = await getIrysUploader();

    const svgContent = renderCertificateSvg(record, baseUrl);
    const imageReceipt = await irys.upload(svgContent, {
      tags: [
        { name: "Content-Type", value: "image/svg+xml" },
        { name: "App-Name", value: "3W-Plateforme-Solana" },
        { name: "Certificate-Id", value: record.id },
        { name: "Certificate-Type", value: record.type },
        { name: "Asset-Type", value: "certificate-image" },
      ],
    });

    const imageTxId = imageReceipt.id;
    const imageUri = `${IRYS_GATEWAY_URL}/${imageTxId}`;

    const metadata = buildCertificateMetadata(record, imageUri, baseUrl);
    const metadataReceipt = await irys.upload(
      JSON.stringify(metadata, null, 2),
      {
        tags: [
          { name: "Content-Type", value: "application/json" },
          { name: "App-Name", value: "3W-Plateforme-Solana" },
          { name: "Certificate-Id", value: record.id },
          { name: "Certificate-Type", value: record.type },
          { name: "Asset-Type", value: "certificate-metadata" },
        ],
      }
    );

    const metadataTxId = metadataReceipt.id;
    const metadataUri = `${IRYS_GATEWAY_URL}/${metadataTxId}`;

    return {
      storage: "irys-devnet",
      imageTxId,
      imageUri,
      metadataTxId,
      metadataUri,
      uploaderAddress: irys.address,
    };
  } catch (err) {
    console.warn(
      "[Irys] Upload indisponible, repli vers l'hébergement local :",
      err instanceof Error ? err.message : err
    );
    const origin = (
      baseUrl ||
      process.env.NEXT_PUBLIC_APP_URL ||
      "http://localhost:3000"
    ).replace(/\/$/, "");
    return {
      storage: "local",
      imageUri: `${origin}/api/certificates/${record.id}/image`,
      metadataUri: `${origin}/api/certificates/${record.id}`,
    };
  }
}
