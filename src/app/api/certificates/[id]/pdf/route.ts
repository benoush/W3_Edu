import { NextRequest, NextResponse } from "next/server";
import { resolveAppBaseUrl } from "@/lib/app-url";
import { certificateRecordFromChain } from "@/lib/certificate-chain";
import { renderCertificateSvg } from "@/lib/certificate-svg";
import { buildCertificatePdfFromSvg } from "@/lib/certificate-pdf-document";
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

  try {
    // Même fonction que la route /image : le PDF est une copie fidèle de
    // l'aperçu affiché sur le site, sans mise en page parallèle.
    const svg = renderCertificateSvg(record, baseUrl);
    const pdf = await buildCertificatePdfFromSvg(svg, record.id);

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
