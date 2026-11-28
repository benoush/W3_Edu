"use client";

import {
  Connection,
  Keypair,
  PublicKey,
  SystemProgram,
  Transaction,
  type TransactionSignature,
} from "@solana/web3.js";
import type { SendTransactionOptions } from "@solana/wallet-adapter-base";
import { createUmi } from "@metaplex-foundation/umi-bundle-defaults";
import {
  createNoopSigner,
  createSignerFromKeypair,
  signerIdentity,
} from "@metaplex-foundation/umi";
import {
  fromWeb3JsKeypair,
  fromWeb3JsPublicKey,
  toWeb3JsInstruction,
} from "@metaplex-foundation/umi-web3js-adapters";
import { create, mplCore } from "@metaplex-foundation/mpl-core";

export interface MintCertificateParams {
  connection: Connection;
  /** Wallet connecté qui paie les 5 $ en SOL + frais de mint (apprenant ou école) */
  payerPublicKey: PublicKey;
  /** Wallet de l'apprenant qui reçoit définitivement le NFT Soulbound */
  ownerPublicKey: PublicKey;
  sendTransaction: (
    transaction: Transaction,
    connection: Connection,
    options?: SendTransactionOptions
  ) => Promise<TransactionSignature>;
  certificateId: string;
  certificateType: "livre" | "ecole";
  learnerName: string;
  courseName: string;
  organizationName: string;
  trainerName: string;
  score?: number;
  issuedAt: string;
  metadataUri: string;
  trainerSignature?: string;
  learnerSignature?: string;
  /** Paiement obligatoire de 5 $ en SOL vers la trésorerie de la plateforme */
  paymentLamports: number;
  treasuryPublicKey: PublicKey;
  onStatusChange?: (stage: MintStage) => void;
}

export type MintStage = "building" | "signing" | "confirming";

export interface MintCertificateResult {
  assetAddress: string;
  signature: string;
}

/**
 * Construit et exécute en UNE seule transaction Solana atomique :
 * 1. Le paiement obligatoire de 5 USD en SOL vers la trésorerie de la plateforme (`SystemProgram.transfer`)
 * 2. L'émission du certificat NFT Soulbound (non-transférable) via Metaplex Core (`PermanentFreezeDelegate`, `ImmutableMetadata`, `Attributes`)
 */
export async function mintCertificateWithWeb3Js(
  params: MintCertificateParams
): Promise<MintCertificateResult> {
  const {
    connection,
    payerPublicKey,
    ownerPublicKey,
    sendTransaction,
    certificateId,
    certificateType,
    learnerName,
    courseName,
    organizationName,
    trainerName,
    score,
    issuedAt,
    metadataUri,
    trainerSignature,
    learnerSignature,
    paymentLamports,
    treasuryPublicKey,
    onStatusChange,
  } = params;

  onStatusChange?.("building");

  // 1. Génère une paire de clés unique pour l'Asset NFT Metaplex Core
  const assetKeypair = Keypair.generate();

  // 2. Initialise Umi en mode construction d'instruction avec le programme Metaplex Core
  const umi = createUmi(connection.rpcEndpoint).use(mplCore());
  const payerUmiPublicKey = fromWeb3JsPublicKey(payerPublicKey);
  const ownerUmiPublicKey = fromWeb3JsPublicKey(ownerPublicKey);
  const payerNoopSigner = createNoopSigner(payerUmiPublicKey);
  umi.use(signerIdentity(payerNoopSigner));

  const assetUmiSigner = createSignerFromKeypair(
    umi,
    fromWeb3JsKeypair(assetKeypair)
  );

  const attributeList: Array<{ key: string; value: string }> = [
    { key: "certificate_id", value: certificateId },
    { key: "type", value: certificateType },
    { key: "learner", value: learnerName.slice(0, 64) },
    { key: "course", value: courseName.slice(0, 64) },
    { key: "organization", value: organizationName.slice(0, 64) },
    { key: "trainer", value: trainerName.slice(0, 64) },
    { key: "payment_usd", value: "5" },
    { key: "issued_at", value: issuedAt.slice(0, 10) },
    { key: "soulbound", value: "true" },
  ];

  if (certificateType === "livre" && typeof score === "number") {
    attributeList.push({ key: "exam_score", value: `${score}/30` });
  }
  if (trainerSignature) {
    attributeList.push({
      key: "trainer_sig",
      value: trainerSignature.slice(0, 32),
    });
  }
  if (learnerSignature) {
    attributeList.push({
      key: "learner_sig",
      value: learnerSignature.slice(0, 32),
    });
  }

  // 3. Instruction Metaplex Core `create` (Soulbound + ImmutableMetadata + Attributes)
  const umiBuilder = create(umi, {
    asset: assetUmiSigner,
    name: `Certificat ${certificateId}`,
    uri: metadataUri,
    owner: ownerUmiPublicKey,
    payer: payerNoopSigner,
    updateAuthority: payerUmiPublicKey,
    plugins: [
      {
        type: "PermanentFreezeDelegate",
        frozen: true,
        authority: { type: "None" },
      },
      {
        type: "ImmutableMetadata",
      },
      {
        type: "Attributes",
        attributeList,
      },
    ],
  });

  const web3Instructions = umiBuilder
    .getInstructions()
    .map((ix) => toWeb3JsInstruction(ix));

  // 4. Instruction de paiement obligatoire de 5 USD en SOL vers la trésorerie
  const paymentIx = SystemProgram.transfer({
    fromPubkey: payerPublicKey,
    toPubkey: treasuryPublicKey,
    lamports: paymentLamports,
  });

  // 5. Assemble la Transaction Solana atomique (Paiement 5 $ SOL + Mint Metaplex Core)
  const { blockhash, lastValidBlockHeight } =
    await connection.getLatestBlockhash("confirmed");

  const transaction = new Transaction({
    feePayer: payerPublicKey,
    blockhash,
    lastValidBlockHeight,
  });

  transaction.add(paymentIx);
  for (const ix of web3Instructions) {
    transaction.add(ix);
  }

  // 6. Signature par le wallet Solana connecté (+ cosignature de l'Asset Keypair)
  onStatusChange?.("signing");
  const signature = await sendTransaction(transaction, connection, {
    signers: [assetKeypair],
    preflightCommitment: "confirmed",
  });

  // 7. Confirmation on-chain sur Solana Devnet
  onStatusChange?.("confirming");
  const confirmation = await connection.confirmTransaction(
    {
      signature,
      blockhash,
      lastValidBlockHeight,
    },
    "confirmed"
  );

  if (confirmation.value.err) {
    throw new Error(
      `La transaction a échoué on-chain : ${JSON.stringify(confirmation.value.err)}`
    );
  }

  return {
    assetAddress: assetKeypair.publicKey.toBase58(),
    signature,
  };
}
