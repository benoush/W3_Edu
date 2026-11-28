/**
 * Examen du livre : 10 questions, 9 bonnes réponses minimum.
 *
 * `NEXT_PUBLIC_CERT_PREVIEW=1` reste disponible ponctuellement pour forcer un
 * aperçu à 1 question / 1 point et désactiver l'émission on-chain. Ce mode est
 * désactivé en production.
 */
export const EXAM_PREVIEW = process.env.NEXT_PUBLIC_CERT_PREVIEW === "1";

export const EXAM_QUESTION_LIMIT = EXAM_PREVIEW ? 1 : 10;
export const EXAM_PASSING_SCORE = EXAM_PREVIEW ? 1 : 9;
