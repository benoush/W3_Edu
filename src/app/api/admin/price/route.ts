import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { setCertificatePrice } from "@/lib/w3-cert-admin";

export async function POST(req: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Session admin requise." }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));
  const lamports = Number(body?.lamports);
  try {
    const signature = await setCertificatePrice(lamports);
    return NextResponse.json({ signature });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Prix non écrit.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
