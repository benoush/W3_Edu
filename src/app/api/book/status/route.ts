import { NextRequest, NextResponse } from "next/server";
import { readBookAccess } from "@/lib/book-access";
import { getBookAssetInfo } from "@/lib/book-store";
import { getCertificateSolQuote } from "@/lib/sol-price";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const wallet = req.nextUrl.searchParams.get("wallet")?.trim() || "";
  const [access, quote, asset] = await Promise.all([
    readBookAccess(),
    getCertificateSolQuote(),
    getBookAssetInfo(),
  ]);

  return NextResponse.json({
    priceUsd: quote.amountUsd,
    quote,
    hasPdf: Boolean(asset),
    unlocked: Boolean(access && (!wallet || access.wallet === wallet)),
    unlockedAt: access ? new Date(access.iat * 1000).toISOString() : null,
  });
}
