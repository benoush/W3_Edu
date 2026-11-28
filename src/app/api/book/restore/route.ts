import { NextResponse } from "next/server";
import { PublicKey } from "@solana/web3.js";
import bs58 from "bs58";
import nacl from "tweetnacl";
import { createBookAccessToken, setBookAccessCookie } from "@/lib/book-access";
import { inspectBookPayment } from "@/lib/book-payment";
import { getCertificateSolQuote } from "@/lib/sol-price";
import { devnetConnection } from "@/lib/w3-cert";

export const dynamic = "force-dynamic";

interface RestoreBody {
  walletAddress?: string;
  walletSignature?: string;
  nonce?: string;
}

/** Rétablit l'accès après un paiement déjà confirmé si le cookie a été perdu. */
export async function POST(req: Request) {
  try {
    const body = (await req.json()) as RestoreBody;
    const { walletAddress, walletSignature, nonce } = body;
    if (!walletAddress || !walletSignature || !nonce) {
      return NextResponse.json({ error: "Données incomplètes." }, { status: 400 });
    }

    let wallet: PublicKey;
    try {
      wallet = new PublicKey(walletAddress);
    } catch {
      return NextResponse.json({ error: "Wallet invalide." }, { status: 400 });
    }

    const signedMessage = new TextEncoder().encode(
      `3W-RESTORE:${walletAddress}:${nonce}`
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

    const quote = await getCertificateSolQuote();
    const treasury = new PublicKey(quote.treasuryAddress);
    const minimum = Math.floor(quote.lamports * 0.95);
    const expectedPrefix = `3W-BOOK:${walletAddress}:`;
    const connection = devnetConnection();
    const signatures = await connection.getSignaturesForAddress(treasury, {
      limit: 30,
    });

    for (const item of signatures) {
      const transaction = await connection.getTransaction(item.signature, {
        commitment: "confirmed",
        maxSupportedTransactionVersion: 0,
      });
      if (!transaction || transaction.meta?.err) continue;
      const { received, memos } = inspectBookPayment(transaction, treasury);
      if (received < minimum) continue;
      if (!memos.some((value) => value.includes(expectedPrefix))) continue;

      const token = createBookAccessToken({
        wallet: walletAddress,
        txSignature: item.signature,
      });
      await setBookAccessCookie(token);
      return NextResponse.json({
        unlocked: true,
        txSignature: item.signature,
        lamports: received,
      });
    }

    return NextResponse.json(
      { error: "Aucun paiement du livre trouvé pour ce wallet sur Devnet." },
      { status: 404 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Récupération impossible." },
      { status: 500 }
    );
  }
}
