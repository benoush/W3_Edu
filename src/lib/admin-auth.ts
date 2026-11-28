import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const COOKIE = "w3_admin";

export function adminSecret(): string | null {
  const value = process.env.ADMIN_SECRET?.trim();
  return value || null;
}

function sessionToken(secret: string): string {
  return createHmac("sha256", secret).update("w3-admin").digest("base64url");
}

export async function isAdmin(): Promise<boolean> {
  const secret = adminSecret();
  if (!secret) return false;
  const got = (await cookies()).get(COOKIE)?.value;
  if (!got) return false;
  const expected = sessionToken(secret);
  const left = Buffer.from(got);
  const right = Buffer.from(expected);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export async function setAdminCookie(): Promise<void> {
  const secret = adminSecret();
  if (!secret) throw new Error("ADMIN_SECRET est absent.");
  (await cookies()).set(COOKIE, sessionToken(secret), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
}

export async function clearAdminCookie(): Promise<void> {
  (await cookies()).delete(COOKIE);
}
