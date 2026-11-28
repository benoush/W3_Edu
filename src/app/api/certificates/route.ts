import { NextRequest, NextResponse } from "next/server";
import {
  isValidSolanaAddress,
  listCertificatesByWallet,
  toPublicCertificate,
} from "@/lib/certificates-store";

export async function GET(req: NextRequest) {
  const wallet = req.nextUrl.searchParams.get("wallet") || "";
  if (!isValidSolanaAddress(wallet)) {
    return NextResponse.json(
      { error: "Paramètre wallet manquant ou invalide." },
      { status: 400 }
    );
  }

  const records = await listCertificatesByWallet(wallet);

  return NextResponse.json({
    certificates: records.map(toPublicCertificate),
  });
}
