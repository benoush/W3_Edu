import { NextRequest, NextResponse } from "next/server";
import {
  getCertificateById,
  isValidSolanaAddress,
  listPendingSchoolCertificates,
  toPublicCertificate,
} from "@/lib/certificates-store";

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id")?.trim();
  const wallet = req.nextUrl.searchParams.get("wallet")?.trim();

  if (id) {
    const record = await getCertificateById(id);
    if (!record || record.type !== "ecole") {
      return NextResponse.json(
        { error: "Certificat d'école introuvable." },
        { status: 404 }
      );
    }
    return NextResponse.json({ certificate: toPublicCertificate(record) });
  }

  if (!wallet || !isValidSolanaAddress(wallet)) {
    return NextResponse.json(
      { error: "Paramètre wallet ou id requis." },
      { status: 400 }
    );
  }

  const list = await listPendingSchoolCertificates(wallet);
  return NextResponse.json({
    certificates: list.map(toPublicCertificate),
  });
}
