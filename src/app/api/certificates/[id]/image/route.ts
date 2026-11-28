import { NextRequest, NextResponse } from "next/server";
import { getCertificateById } from "@/lib/certificates-store";
import { renderCertificateSvg } from "@/lib/certificate-svg";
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
    return new NextResponse("Certificat introuvable", { status: 404 });
  }

  const svg = renderCertificateSvg(record, resolveRequestBaseUrl(req));

  return new NextResponse(svg, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-cache",
    },
  });
}
