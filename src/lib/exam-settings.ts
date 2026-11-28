/**
 * Mode temporaire de démonstration du certificat.
 * `NEXT_PUBLIC_CERT_PREVIEW=1` réduit l'examen à une question, abaisse le seuil
 * à 1/1 et remplace l'émission on-chain par un aperçu du certificat.
 * Le programme Solana continue d'exiger 28/30 : aucun certificat n'est minté
 * dans ce mode.
 */
export const EXAM_PREVIEW = process.env.NEXT_PUBLIC_CERT_PREVIEW === "1";

export const EXAM_QUESTION_LIMIT = EXAM_PREVIEW ? 1 : 30;
export const EXAM_PASSING_SCORE = EXAM_PREVIEW ? 1 : 28;
