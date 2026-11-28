import { NextRequest, NextResponse } from "next/server";
import {
  isValidSolanaAddress,
  listCertificatesByWallet,
  toPublicCertificate,
} from "@/lib/certificates-store";
import { listCertificatesFromChain } from "@/lib/certificate-chain";

export async function GET(req: NextRequest) {
  const wallet = req.nextUrl.searchParams.get("wallet") || "";
  if (!isValidSolanaAddress(wallet)) {
    return NextResponse.json(
      { error: "Paramètre wallet manquant ou invalide." },
      { status: 400 }
    );
  }

  const [stored, chained] = await Promise.all([
    listCertificatesByWallet(wallet),
    listCertificatesFromChain(wallet).catch(() => []),
  ]);

  // Le registre local peut être vide sur une instances Vercel : la chaîne fait
  // foi. On déduplique par identifiant en privilégiant la fiche locale, qui
  // contient les signatures et la transaction complètes.
  const byId = new Map<string, (typeof stored)[number]>();
  for (const record of [...chained, ...stored]) {
    byId.set(record.id.toUpperCase(), record);
  }

  return NextResponse.json({
    certificates: [...byId.values()].map(toPublicCertificate),
  });
}
