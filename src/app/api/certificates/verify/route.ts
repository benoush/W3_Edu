import { NextRequest, NextResponse } from "next/server";
import {
  getCertificateById,
  listRecentPublicCertificates,
  toPublicCertificate,
} from "@/lib/certificates-store";
import { verifySolanaSignature } from "@/lib/signature-utils";
import { buildStandaloneQrSvg } from "@/lib/qr-svg";

function resolveBaseUrl(req: NextRequest): string {
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  }
  const host = req.headers.get("host") || "localhost:3000";
  const protocol = req.headers.get("x-forwarded-proto") || "http";
  return `${protocol}://${host}`;
}

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id")?.trim();
  const recentOnly = req.nextUrl.searchParams.get("recent") === "true";

  if (recentOnly && !id) {
    const recent = await listRecentPublicCertificates(6);
    return NextResponse.json({
      certificates: recent.map(toPublicCertificate),
    });
  }

  if (!id) {
    return NextResponse.json(
      { error: "Veuillez saisir un identifiant de certificat (ex. CERT-2026-XXXXXX)." },
      { status: 400 }
    );
  }

  const record = await getCertificateById(id);
  if (!record || (record.status !== "minted" && record.status !== "revoked")) {
    return NextResponse.json(
      {
        error:
          "Aucun certificat émis trouvé pour cet identifiant dans le registre.",
      },
      { status: 404 }
    );
  }

  const trainerSignatureVerified = Boolean(
    record.signedMessage &&
      record.trainerSignature &&
      verifySolanaSignature({
        message: record.signedMessage,
        signatureBase58: record.trainerSignature,
        walletAddress: record.trainerWalletAddress,
      })
  );

  const learnerSignatureVerified = Boolean(
    record.signedMessage &&
      record.learnerSignature &&
      verifySolanaSignature({
        message: record.signedMessage,
        signatureBase58: record.learnerSignature,
        walletAddress: record.walletAddress,
      })
  );

  const baseUrl = resolveBaseUrl(req);
  const verifyUrl = `${baseUrl}/verifier?id=${encodeURIComponent(record.id)}`;
  const qrSvg = buildStandaloneQrSvg(verifyUrl, 160);

  return NextResponse.json({
    certificate: toPublicCertificate(record),
    verification: {
      valid: record.status === "minted",
      revoked: record.status === "revoked",
      revokedAt: record.revokedAt ?? null,
      revokedReason: record.revokedReason ?? null,
      trainerSignatureVerified,
      learnerSignatureVerified,
      verifyUrl,
      qrSvg,
    },
  });
}
