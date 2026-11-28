import fs from "fs/promises";
import { Keypair } from "@solana/web3.js";
import nacl from "tweetnacl";
import { encodeSignatureBase58 } from "./signature-utils";
import { DATA_DIR, IS_VERCEL, STORE_PATHS } from "./storage-paths";

const PLATFORM_KEYPAIR_PATH = STORE_PATHS.platformKeypair;

let cachedPlatformKeypair: Keypair | null = null;

/**
 * Charge ou génère la paire de clés Ed25519 de la plateforme / auteur
 * (utilisée pour la signature formateur de l'examen du livre 3W, UN BITCOIN
 * et comme adresse de trésorerie par défaut si NEXT_PUBLIC_TREASURY_WALLET n'est pas défini).
 */
export async function readPlatformSignerPublicKey(): Promise<string | null> {
  const envKey = process.env.PLATFORM_SIGNER_PRIVATE_KEY?.trim();
  if (envKey?.startsWith("[")) {
    const parsed = JSON.parse(envKey);
    if (Array.isArray(parsed) && parsed.length === 64) {
      return Keypair.fromSecretKey(Uint8Array.from(parsed)).publicKey.toBase58();
    }
  }
  try {
    const raw = await fs.readFile(PLATFORM_KEYPAIR_PATH, "utf-8");
    const secret = JSON.parse(raw);
    if (Array.isArray(secret) && secret.length === 64) {
      return Keypair.fromSecretKey(Uint8Array.from(secret)).publicKey.toBase58();
    }
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code !== "ENOENT") throw err;
  }
  return null;
}

export async function getPlatformSignerKeypair(): Promise<Keypair> {
  if (cachedPlatformKeypair) return cachedPlatformKeypair;

  const envKey = process.env.PLATFORM_SIGNER_PRIVATE_KEY?.trim();
  if (envKey) {
    if (envKey.startsWith("[")) {
      const parsed = JSON.parse(envKey);
      if (Array.isArray(parsed) && parsed.length === 64) {
        cachedPlatformKeypair = Keypair.fromSecretKey(Uint8Array.from(parsed));
        return cachedPlatformKeypair;
      }
    }
  }

  try {
    const raw = await fs.readFile(PLATFORM_KEYPAIR_PATH, "utf-8");
    const secret = JSON.parse(raw);
    if (Array.isArray(secret) && secret.length === 64) {
      cachedPlatformKeypair = Keypair.fromSecretKey(Uint8Array.from(secret));
      return cachedPlatformKeypair;
    }
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code !== "ENOENT") throw err;
  }

  if (IS_VERCEL) {
    throw new Error(
      "PLATFORM_SIGNER_PRIVATE_KEY est obligatoire sur Vercel : une clé générée à la volée serait perdue et changerait l'autorité du programme."
    );
  }

  const fresh = Keypair.generate();
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(
    PLATFORM_KEYPAIR_PATH,
    JSON.stringify(Array.from(fresh.secretKey)),
    { encoding: "utf-8", mode: 0o600 }
  );
  cachedPlatformKeypair = fresh;
  return fresh;
}

export async function signWithPlatformKey(message: string): Promise<{
  walletAddress: string;
  signatureBase58: string;
}> {
  const keypair = await getPlatformSignerKeypair();
  const messageBytes = new TextEncoder().encode(message);
  const sig = nacl.sign.detached(messageBytes, keypair.secretKey);
  return {
    walletAddress: keypair.publicKey.toBase58(),
    signatureBase58: encodeSignatureBase58(sig),
  };
}
