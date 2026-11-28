#!/usr/bin/env node
// Crée une seule fois le compte de configuration du programme w3-cert sur Devnet.
// L'autorité et le payeur de rente sont la clé de signature de la plateforme.
const fs = require("fs");
const path = require("path");
const {
  Connection,
  Keypair,
  PublicKey,
  SystemProgram,
  Transaction,
  TransactionInstruction,
  clusterApiUrl,
} = require("@solana/web3.js");

const PROGRAM_ID = new PublicKey(
  process.env.NEXT_PUBLIC_W3_CERT_PROGRAM_ID ||
    "CCNysRQDCJR3fCs67Y5emPcNDvsic3Zo282MVgLpHs4D"
);
const RPC = process.env.NEXT_PUBLIC_SOLANA_RPC_URL || clusterApiUrl("devnet");

function loadAuthority() {
  const envKey = process.env.PLATFORM_SIGNER_PRIVATE_KEY?.trim();
  const raw =
    envKey && envKey.startsWith("[")
      ? envKey
      : fs.readFileSync(
          path.join(__dirname, "..", ".data", "platform-signer-keypair.json"),
          "utf8"
        );
  return Keypair.fromSecretKey(Uint8Array.from(JSON.parse(raw)));
}

async function solUsd() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(
      "https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd",
      { signal: controller.signal }
    );
    clearTimeout(timer);
    const json = await res.json();
    if (res.ok && Number(json?.solana?.usd) > 1) return Number(json.solana.usd);
  } catch {
    // fallback ci-dessous
  }
  return Number(process.env.FALLBACK_SOL_USD_PRICE || 150);
}

async function main() {
  const authority = loadAuthority();
  const connection = new Connection(RPC, "confirmed");
  const [config] = PublicKey.findProgramAddressSync(
    [Buffer.from("config")],
    PROGRAM_ID
  );
  if (await connection.getAccountInfo(config)) {
    console.log("Configuration déjà présente :", config.toBase58());
    return;
  }

  const price = await solUsd();
  const lamports = Math.round((5 / price) * 1e9);
  const data = Buffer.alloc(9);
  data[0] = 0;
  data.writeBigUInt64LE(BigInt(lamports), 1);
  const instruction = new TransactionInstruction({
    programId: PROGRAM_ID,
    keys: [
      { pubkey: authority.publicKey, isSigner: true, isWritable: false },
      { pubkey: config, isSigner: false, isWritable: true },
      { pubkey: authority.publicKey, isSigner: false, isWritable: false },
      { pubkey: authority.publicKey, isSigner: true, isWritable: true },
      { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
    ],
    data,
  });
  const { blockhash, lastValidBlockHeight } =
    await connection.getLatestBlockhash("confirmed");
  const transaction = new Transaction({
    feePayer: authority.publicKey,
    blockhash,
    lastValidBlockHeight,
  }).add(instruction);
  transaction.sign(authority);
  const signature = await connection.sendRawTransaction(transaction.serialize());
  await connection.confirmTransaction(
    { signature, blockhash, lastValidBlockHeight },
    "confirmed"
  );
  console.log("Configuration créée :", config.toBase58());
  console.log("Autorité / trésorerie :", authority.publicKey.toBase58());
  console.log("Prix initial :", lamports, "lamports (SOL =", price, "USD)");
  console.log("Signature :", signature);
}

main().catch((err) => {
  console.error("Échec :", err instanceof Error ? err.message : err);
  process.exit(1);
});
