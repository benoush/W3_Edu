import { resolveAppBaseUrl } from "@/lib/app-url";
import { renderCertificateSvg } from "@/lib/certificate-svg";
import {
  EXAM_PASSING_SCORE,
  EXAM_QUESTION_LIMIT,
} from "@/lib/exam-settings";
import type { CertificateRecord } from "@/lib/certificates-store";

export const dynamic = "force-dynamic";

const DEMO_WALLET = "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU";
const PLATFORM_WALLET = "5KeUWc4RjgTpyJH7WWq7Ky5Ut2uiCehvE3V3A9pRK9a4";

export default async function CertificatePreviewPage({
  searchParams,
}: {
  searchParams: Promise<{ score?: string }>;
}) {
  const params = await searchParams;
  const requested = Number(params.score);
  const score =
    Number.isFinite(requested) && requested >= 0
      ? Math.min(Math.floor(requested), EXAM_QUESTION_LIMIT)
      : EXAM_PASSING_SCORE;

  const record: CertificateRecord = {
    id: "CERT-DEMO-APERCU",
    type: "livre",
    documentTitle: "Certificat — Examen du livre 3W, UN BITCOIN",
    learnerName: "Votre nom complet",
    courseName: "Lecture et examen de 3W, UN BITCOIN",
    organizationName: "Plateforme 3W",
    trainerName: "AGODO Koffi Vergès",
    examDate: new Date().toISOString().slice(0, 10),
    score,
    totalQuestions: EXAM_QUESTION_LIMIT,
    walletAddress: DEMO_WALLET,
    trainerWalletAddress: PLATFORM_WALLET,
    payerRole: "apprenant",
    payerWalletAddress: DEMO_WALLET,
    paymentUsd: 5,
    status: "minted",
    issuedAt: new Date().toISOString(),
    mintedAt: new Date().toISOString(),
    storage: "local",
  };

  const svg = renderCertificateSvg(record, resolveAppBaseUrl());
  const downloadUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

  return (
    <section className="pb-16">
      <h1>Aperçu du certificat</h1>
      <p className="mt-4 max-w-[62ch]">
        Rendu de démonstration avec {EXAM_QUESTION_LIMIT} questions et un score
        de {score}/{EXAM_QUESTION_LIMIT}. Aucun paiement, aucune signature et
        aucune transaction Solana ne sont effectués. Le QR code pointe vers la
        page de vérification.
      </p>
      <p className="mt-3 max-w-[62ch] text-revoked">
        Aperçu sans transaction : le programme sur Devnet exige {EXAM_PASSING_SCORE}{" "}
        bonnes réponses sur {EXAM_QUESTION_LIMIT} pour émettre un vrai certificat.
      </p>

      <div
        className="mt-8 overflow-hidden rounded-2xl border border-stone bg-white"
        // SVG généré côté serveur à partir de données de démonstration constantes.
        dangerouslySetInnerHTML={{ __html: svg }}
      />

      <div className="mt-8 flex flex-wrap gap-4">
        <a
          className="rounded-full bg-ink px-5 py-3 text-[14px] font-medium text-paper underline-offset-4 hover:underline"
          href={downloadUrl}
          download="apercu-certificat-3w.svg"
        >
          Télécharger le SVG
        </a>
        <a
          className="rounded-full border border-stone px-5 py-3 text-[14px] font-medium underline-offset-4 hover:underline"
          href="/examen"
        >
          Retour à l’examen
        </a>
      </div>
    </section>
  );
}
