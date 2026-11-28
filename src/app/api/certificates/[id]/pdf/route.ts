import { NextRequest, NextResponse } from "next/server";
import { resolveAppBaseUrl } from "@/lib/app-url";
import { certificateRecordFromChain } from "@/lib/certificate-chain";
import { buildCertificatePdf } from "@/lib/certificate-pdf-document";
import { getCertificateById } from "@/lib/certificates-store";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const record =
    (await getCertificateById(id)) ??
    (await certificateRecordFromChain(id).catch(() => null));

  if (!record) {
    return NextResponse.json(
      { error: "Certificat introuvable." },
      { status: 404 }
    );
  }

  const baseUrl = req.nextUrl.origin || resolveAppBaseUrl();
  const verifyUrl = `${baseUrl}/verifier?id=${encodeURIComponent(record.id)}`;

  try {
    const pdf = await buildCertificatePdf(
      {
        id: record.id,
        type: record.type,
        documentTitle: record.documentTitle,
        learnerName: record.learnerName,
        courseName: record.courseName,
        organizationName: record.organizationName,
        trainerName: record.trainerName,
        examDate: record.examDate,
        trainingStartDate: record.trainingStartDate,
        trainingEndDate: record.trainingEndDate,
        score: record.score,
        totalQuestions: record.totalQuestions,
        walletAddress: record.walletAddress,
        trainerWalletAddress: record.trainerWalletAddress,
        trainerSignature: record.trainerSignature,
        learnerSignature: record.learnerSignature,
        txSignature: record.txSignature,
        status: record.status,
        revokedAt: record.revokedAt,
        revokedReason: record.revokedReason,
        issuedAt: record.issuedAt,
      },
      verifyUrl
    );

    return new NextResponse(Buffer.from(pdf), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="certificat-${record.id}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Le PDF du certificat n'a pas pu être généré." },
      { status: 500 }
    );
  }
}
