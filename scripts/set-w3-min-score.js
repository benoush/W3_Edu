#!/usr/bin/env node
// Met à jour le score minimum de la configuration w3-cert existante sur Devnet.
// Le signataire doit être l'autorité du compte de configuration.
const fs = require("fs");
const path = require("path");
const {
  Connection,
  Keypair,
  PublicKey,
  Transaction,
  TransactionInstruction,
  clusterApiUrl,
} = require("@solana/web3.js");

const PROGRAM_ID = new PublicKey(
  process.env.NEXT_PUBLIC_W3_CERT_PROGRAM_ID ||
    "CCNysRQDCJR3fCs67Y5emPcNDvsic3Zo282MVgLpHs4D"
);
const RPC = process.env.NEXT_PUBLIC_SOLANA_RPC_URL || clusterApiUrl("devnet");
const MIN_SCORE = Number(process.argv[2] || 9);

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

async function main() {
  if (!Number.isInteger(MIN_SCORE) || MIN_SCORE < 1 || MIN_SCORE > 10) {
    throw new Error("Le score minimum doit être un entier entre 1 et 10.");
  }
  const authority = loadAuthority();
  const connection = new Connection(RPC, "confirmed");
  const [config] = PublicKey.findProgramAddressSync(
    [Buffer.from("config")],
    PROGRAM_ID
  );
  const info = await connection.getAccountInfo(config);
  if (!info) throw new Error("Configuration on-chain introuvable.");

  const data = Buffer.alloc(2);
  data[0] = 7;
  data[1] = MIN_SCORE;
  const instruction = new TransactionInstruction({
    programId: PROGRAM_ID,
    keys: [
      { pubkey: authority.publicKey, isSigner: true, isWritable: false },
      { pubkey: config, isSigner: false, isWritable: true },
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
  const after = await connection.getAccountInfo(config);
  console.log("Score minimum on-chain :", after.data[73], "/ 10");
  console.log("Signature :", signature);
}

main().catch((err) => {
  console.error("Échec :", err instanceof Error ? err.message : err);
  process.exit(1);
});
