import { createHmac, randomBytes, timingSafeEqual } from "crypto";
import { EXAM_PASSING_SCORE, EXAM_QUESTION_LIMIT } from "./exam-settings";

interface ExamPassPayload {
  walletAddress: string;
  score: number;
  totalQuestions: number;
  passedAt: string;
  nonce: string;
}

/**
 * Jeton d'examen autonome : le score est signé avec ADMIN_SECRET et vérifié
 * sans dépendre du registre `/tmp`, qui n'est pas partagé entre les functions
 * Vercel. Les anciens jetons `PASS-...` restent acceptés par le registre.
 */
function signingKey(): string | null {
  const secret = process.env.ADMIN_SECRET?.trim();
  return secret ? `${secret}:w3-exam-pass` : null;
}

export function createSignedExamPass(params: {
  walletAddress: string;
  score: number;
  totalQuestions: number;
  passedAt: string;
}): string | null {
  const key = signingKey();
  if (!key) return null;
  const payload: ExamPassPayload = {
    ...params,
    nonce: randomBytes(8).toString("hex"),
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const mac = createHmac("sha256", key).update(encoded).digest("base64url");
  return `EPASS.${encoded}.${mac}`;
}

export function verifySignedExamPass(token: string): ExamPassPayload | null {
  if (!token.startsWith("EPASS.")) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [, encoded, mac] = parts;
  const key = signingKey();
  if (!key) return null;

  const expected = createHmac("sha256", key).update(encoded).digest("base64url");
  if (mac.length !== expected.length) return null;
  if (!timingSafeEqual(Buffer.from(mac), Buffer.from(expected))) return null;

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as Partial<ExamPassPayload>;
    if (
      typeof payload.walletAddress !== "string" ||
      typeof payload.score !== "number" ||
      !Number.isInteger(payload.score) ||
      payload.score < EXAM_PASSING_SCORE ||
      payload.totalQuestions !== EXAM_QUESTION_LIMIT ||
      typeof payload.passedAt !== "string" ||
      typeof payload.nonce !== "string"
    ) {
      return null;
    }
    return payload as ExamPassPayload;
  } catch {
    return null;
  }
}
