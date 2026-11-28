import { NextResponse } from "next/server";
import {
  PublicKey,
  type MessageCompiledInstruction,
  type TransactionInstruction,
} from "@solana/web3.js";
import bs58 from "bs58";
import nacl from "tweetnacl";
import { createBookAccessToken, setBookAccessCookie } from "@/lib/book-access";
import { getCertificateSolQuote } from "@/lib/sol-price";
import { devnetConnection } from "@/lib/w3-cert";

export const dynamic = "force-dynamic";

const MEMO_PROGRAM_ID = new PublicKey(
  "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr"
);

interface UnlockBody {
  walletAddress?: string;
  walletSignature?: string;
  txSignature?: string;
  nonce?: string;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as UnlockBody;
    const { walletAddress, walletSignature, txSignature, nonce } = body;
    if (!walletAddress || !walletSignature || !txSignature || !nonce) {
      return NextResponse.json({ error: "Données incomplètes." }, { status: 400 });
    }

    let wallet: PublicKey;
    try {
      wallet = new PublicKey(walletAddress);
    } catch {
      return NextResponse.json({ error: "Wallet invalide." }, { status: 400 });
    }

    const signedMessage = new TextEncoder().encode(
      `3W-LIVRE:${walletAddress}:${nonce}`
    );
    let signatureOk = false;
    try {
      signatureOk = nacl.sign.detached.verify(
        signedMessage,
        bs58.decode(walletSignature),
        wallet.toBytes()
      );
    } catch {
      signatureOk = false;
    }
    if (!signatureOk) {
      return NextResponse.json(
        { error: "Signature du wallet invalide." },
        { status: 400 }
      );
    }

    const connection = devnetConnection();
    const transaction = await connection.getTransaction(txSignature, {
      commitment: "confirmed",
      maxSupportedTransactionVersion: 0,
    });
    if (!transaction || transaction.meta?.err) {
      return NextResponse.json(
        { error: "Transaction introuvable ou échouée sur Devnet." },
        { status: 400 }
      );
    }

    const quote = await getCertificateSolQuote();
    const treasury = new PublicKey(quote.treasuryAddress);
    const message = transaction.transaction.message;
    const accountKeys = message.getAccountKeys().staticAccountKeys;
    const treasuryIndex = accountKeys.findIndex((key) => key.equals(treasury));
    if (treasuryIndex < 0) {
      return NextResponse.json(
        { error: "La transaction ne crédite pas la trésorerie 3W." },
        { status: 400 }
      );
    }
    const received =
      (transaction.meta?.postBalances?.[treasuryIndex] ?? 0) -
      (transaction.meta?.preBalances?.[treasuryIndex] ?? 0);
    if (received < Math.floor(quote.lamports * 0.95)) {
      return NextResponse.json(
        { error: `Paiement insuffisant : ${received} lamports reçus.` },
        { status: 400 }
      );
    }

    const memo = `3W-BOOK:${walletAddress}:${nonce}`;
    const instructionGroups = message as unknown as {
      instructions?: TransactionInstruction[];
      compiledInstructions?: MessageCompiledInstruction[];
    };
    const legacyInstructions = instructionGroups.instructions ?? [];
    const compiledInstructions = instructionGroups.compiledInstructions ?? [];
    const decoder = new TextDecoder();
    const hasMemo =
      legacyInstructions.some(
        (instruction) =>
          instruction.programId.equals(MEMO_PROGRAM_ID) &&
          decoder.decode(instruction.data).includes(memo)
      ) ||
      compiledInstructions.some((instruction) => {
        const programId = accountKeys[instruction.programIdIndex];
        return (
          programId?.equals(MEMO_PROGRAM_ID) === true &&
          decoder.decode(instruction.data).includes(memo)
        );
      });
    if (!hasMemo) {
      return NextResponse.json(
        { error: "Mémo de paiement absent ou incorrect." },
        { status: 400 }
      );
    }

    const token = createBookAccessToken({ wallet: walletAddress, txSignature });
    await setBookAccessCookie(token);

    return NextResponse.json({
      unlocked: true,
      amountUsd: quote.amountUsd,
      lamports: received,
      txSignature,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Déblocage impossible." },
      { status: 500 }
    );
  }
}
