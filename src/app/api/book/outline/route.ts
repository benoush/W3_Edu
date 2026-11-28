import { NextResponse } from "next/server";
import { readBookAccess } from "@/lib/book-access";
import { getBookOutline } from "@/lib/book-render";

export const dynamic = "force-dynamic";

export async function GET() {
  const access = await readBookAccess();
  if (!access) {
    return NextResponse.json({ error: "Livre verrouillé." }, { status: 401 });
  }
  return NextResponse.json({ outline: await getBookOutline() });
}
