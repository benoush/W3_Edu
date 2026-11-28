import { NextRequest, NextResponse } from "next/server";
import { readBookAccess } from "@/lib/book-access";
import { getBookAssetInfo } from "@/lib/book-store";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const wallet = req.nextUrl.searchParams.get("wallet")?.trim() || "";
  const [access, asset] = await Promise.all([
    readBookAccess(),
    getBookAssetInfo(),
  ]);

  return NextResponse.json({
    free: true,
    hasPdf: Boolean(asset),
    unlocked: Boolean(access && (!wallet || access.wallet === wallet)),
    unlockedAt: access ? new Date(access.iat * 1000).toISOString() : null,
  });
}
