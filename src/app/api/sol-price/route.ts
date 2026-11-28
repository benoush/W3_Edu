import { NextResponse } from "next/server";
import { getCertificateSolQuote } from "@/lib/sol-price";
import { getPlatformSignerKeypair } from "@/lib/platform-signer";

export async function GET() {
  try {
    const [quote, platformKeypair] = await Promise.all([
      getCertificateSolQuote(),
      getPlatformSignerKeypair(),
    ]);

    return NextResponse.json({
      ...quote,
      platformSignerAddress: platformKeypair.publicKey.toBase58(),
    });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Impossible de récupérer le cours SOL/USD.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
