import { NextResponse } from "next/server";
import { readBookAccess } from "@/lib/book-access";
import { getBookAssetInfo, setBookPageCount } from "@/lib/book-store";
import { getBookPageCount } from "@/lib/book-render";

export const dynamic = "force-dynamic";

export async function GET() {
  const access = await readBookAccess();
  if (!access) {
    return NextResponse.json({ error: "Livre verrouillé." }, { status: 401 });
  }

  const asset = await getBookAssetInfo();
  if (!asset) {
    return NextResponse.json({ error: "Livre non disponible." }, { status: 404 });
  }

  let pageCount = asset.pageCount ?? null;
  if (pageCount == null) {
    pageCount = await getBookPageCount();
    if (pageCount != null) await setBookPageCount(pageCount);
  }

  return NextResponse.json({ pageCount, title: "3W, UN BITCOIN" });
}
