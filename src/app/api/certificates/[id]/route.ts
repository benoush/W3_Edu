import { NextRequest, NextResponse } from "next/server";
import { getCertificateById } from "@/lib/certificates-store";
import { buildCertificateMetadata } from "@/lib/irys-uploader";

function resolveBaseUrl(req: NextRequest): string {
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  }
  const host = req.headers.get("host") || "localhost:3000";
  const protocol = req.headers.get("x-forwarded-proto") || "http";
  return `${protocol}://${host}`;
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const record = await getCertificateById(id);

  if (!record) {
    return NextResponse.json(
      { error: "Certificat introuvable." },
      { status: 404 }
    );
  }

  const baseUrl = resolveBaseUrl(req);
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
