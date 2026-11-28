import os from "os";
import path from "path";

/**
 * Sur Vercel, `process.cwd()` pointe vers `/var/task`, un dossier en lecture
 * seule. Le serveur ne peut donc pas y créer `.data/`. Les Functions ont en
 * revanche accès à `/tmp` (inscriptible, mais éphémère et propre à chaque
 * instance). En local on garde le dossier `.data/` historique.
 */
export const IS_VERCEL =
  process.env.VERCEL === "1" || process.cwd().startsWith("/var/task");

const DATA_DIR = IS_VERCEL
  ? path.join(os.tmpdir(), "w3-edu-data")
  : path.join(process.cwd(), ".data");

export const STORE_PATHS = {
  certificates: path.join(DATA_DIR, "certificates.json"),
  examPasses: path.join(DATA_DIR, "exam-passes.json"),
  consultations: path.join(DATA_DIR, "consultations.json"),
  platformKeypair: path.join(DATA_DIR, "platform-signer-keypair.json"),
  irysKeypair: path.join(DATA_DIR, "irys-devnet-keypair.json"),
} as const;

export { DATA_DIR };
