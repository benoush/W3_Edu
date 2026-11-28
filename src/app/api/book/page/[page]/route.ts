import { NextResponse } from "next/server";
import { readBookAccess } from "@/lib/book-access";
import { renderBookPage } from "@/lib/book-render";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ page: string }> }
) {
  const access = await readBookAccess();
  if (!access) {
    return NextResponse.json({ error: "Livre verrouillé." }, { status: 401 });
  }

  const { page: rawPage } = await context.params;
  const pageNumber = Number(rawPage);
  if (!Number.isInteger(pageNumber) || pageNumber < 1 || pageNumber > 2000) {
    return NextResponse.json({ error: "Page invalide." }, { status: 400 });
  }

  const shortWallet = `${access.wallet.slice(0, 4)}…${access.wallet.slice(-4)}`;
  const watermark = `${shortWallet} · ${new Date(access.iat * 1000)
    .toISOString()
    .slice(0, 10)}`;

  try {
    const png = await renderBookPage(pageNumber, watermark);
    if (!png) {
      return NextResponse.json({ error: "Page introuvable." }, { status: 404 });
    }
    return new NextResponse(new Uint8Array(png), {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "no-store, max-age=0",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "La page n’a pas pu être générée." },
      { status: 500 }
    );
  }
}
