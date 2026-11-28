import { NextRequest, NextResponse } from "next/server";
import { getCertificateById } from "@/lib/certificates-store";
import { buildCertificateMetadata } from "@/lib/irys-uploader";
import { certificateRecordFromChain } from "@/lib/certificate-chain";
import { resolveRequestBaseUrl } from "@/lib/app-url";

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

  const baseUrl = resolveRequestBaseUrl(req);
  const imageUrl =
    record.imageUri || `${baseUrl}/api/certificates/${record.id}/image`;

  const metadata = buildCertificateMetadata(record, imageUrl, baseUrl);

  return NextResponse.json(metadata, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=300",
    },
  });
}
