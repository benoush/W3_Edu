import { NextRequest, NextResponse } from "next/server";
import { getCertificateById } from "@/lib/certificates-store";
import { renderCertificateSvg } from "@/lib/certificate-svg";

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
    return new NextResponse("Certificat introuvable", { status: 404 });
  }

  const svg = renderCertificateSvg(record, resolveBaseUrl(req));

  return new NextResponse(svg, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-cache",
    },
  });
}
