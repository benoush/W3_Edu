import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "w3_book";
export const BOOK_ACCESS_MAX_AGE = 60 * 60 * 24 * 30;

export interface BookAccessPayload {
  wallet: string;
  txSignature: string;
  iat: number;
  exp: number;
}

function secret(): string | null {
  const value =
    process.env.BOOK_ACCESS_SECRET?.trim() || process.env.ADMIN_SECRET?.trim();
  return value || null;
}

function sign(data: string, key: string): string {
  return createHmac("sha256", key).update(data).digest("base64url");
}

export function createBookAccessToken(
  payload: Omit<BookAccessPayload, "iat" | "exp">
): string {
  const key = secret();
  if (!key) throw new Error("BOOK_ACCESS_SECRET ou ADMIN_SECRET est absent.");
  const now = Math.floor(Date.now() / 1000);
  const body: BookAccessPayload = {
    ...payload,
    iat: now,
    exp: now + BOOK_ACCESS_MAX_AGE,
  };
  const encoded = Buffer.from(JSON.stringify(body)).toString("base64url");
  return `${encoded}.${sign(encoded, key)}`;
}

export async function readBookAccess(): Promise<BookAccessPayload | null> {
  const key = secret();
  if (!key) return null;
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) return null;

  const expected = sign(encoded, key);
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return null;

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as BookAccessPayload;
    if (!payload.wallet || !payload.txSignature) return null;
    if (typeof payload.exp !== "number" || payload.exp < Date.now() / 1000) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export async function setBookAccessCookie(token: string): Promise<void> {
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: BOOK_ACCESS_MAX_AGE,
  });
}
