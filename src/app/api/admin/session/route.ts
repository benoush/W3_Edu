import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import {
  adminSecret,
  clearAdminCookie,
  setAdminCookie,
} from "@/lib/admin-auth";

export async function POST(req: NextRequest) {
  const secret = adminSecret();
  if (!secret) {
    return NextResponse.json(
      { error: "ADMIN_SECRET n'est pas défini sur le serveur." },
      { status: 503 }
    );
  }
  const body = await req.json().catch(() => ({}));
  const password = typeof body?.password === "string" ? body.password : "";
  const left = Buffer.from(password);
  const right = Buffer.from(secret);
  const same =
    left.length === right.length && timingSafeEqual(left, right);
  if (!same) {
    return NextResponse.json({ error: "Mot de passe refusé." }, { status: 401 });
  }
  await setAdminCookie();
  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  await clearAdminCookie();
  return NextResponse.json({ ok: true });
}
