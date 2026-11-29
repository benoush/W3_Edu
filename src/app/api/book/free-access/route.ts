import { NextResponse } from "next/server";
import { PublicKey } from "@solana/web3.js";
import bs58 from "bs58";
import nacl from "tweetnacl";
import { createBookAccessToken, setBookAccessCookie } from "@/lib/book-access";
import { getBookAssetInfo } from "@/lib/book-store";

export const dynamic = "force-dynamic";

interface FreeAccessBody {
  walletAddress?: string;
  walletSignature?: string;
  nonce?: string;
}

/** Accès gratuit au livre : une signature du wallet remplace l'ancien paiement. */
export async function POST(req: Request) {
  try {
    const body = (await req.json()) as FreeAccessBody;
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
      `3W-FREE:${walletAddress}:${nonce}`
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

    if (!(await getBookAssetInfo())) {
      return NextResponse.json(
        { error: "Le PDF du livre n’est pas encore disponible." },
        { status: 404 }
      );
    }

    const token = createBookAccessToken({
      wallet: walletAddress,
      txSignature: "free",
    });
    await setBookAccessCookie(token);
    return NextResponse.json({ unlocked: true, free: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Accès impossible." },
      { status: 500 }
    );
  }
}
