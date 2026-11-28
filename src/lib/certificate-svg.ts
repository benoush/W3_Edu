import {
  formatCertificateDateLabel,
  type CertificateRecord,
} from "./certificates-store";
import { buildQrCodeSvgGroup } from "./qr-svg";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function shortValue(value: string | undefined, head = 8, tail = 6): string {
  if (!value) return "En attente";
  if (value.length <= head + tail + 3) return value;
  return `${value.slice(0, head)}...${value.slice(-tail)}`;
}

function truncateText(value: string, maxLen: number): string {
  if (value.length <= maxLen) return value;
  return `${value.slice(0, maxLen - 1)}…`;
}

/**
 * Rend le certificat officiel 1200x630 SVG contenant tous les éléments
 * requis par `certificat-solana.md` (sans jamais exposer d'e-mail complet ni de clé secrète) :
 * - Titre du document
 * - Nom de l'apprenant
 * - Intitulé (examen du livre ou formation d'école)
 * - Organisme (Plateforme 3W ou école)
 * - Dates (formation ou examen)
 * - Score (uniquement pour l'examen du livre)
 * - Nom du formateur
 * - Identifiant public
 * - Lien et QR code de la page /verifier
 * - Signature numérique du formateur + signature numérique de l'apprenant
 * - Statut Solana & mention non-diplôme d'État
 */
export function renderCertificateSvg(
  record: CertificateRecord,
  appBaseUrl?: string
): string {
  const baseUrl = (
    appBaseUrl ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "http://localhost:3000"
  ).replace(/\/$/, "");
  const verifyUrl = `${baseUrl}/verifier?id=${encodeURIComponent(record.id)}`;

  const id = escapeXml(record.id);
  const title = escapeXml(truncateText(record.documentTitle.toUpperCase(), 54));
  const learner = escapeXml(truncateText(record.learnerName, 44));
  const course = escapeXml(truncateText(record.courseName, 58));
  const org = escapeXml(truncateText(record.organizationName, 42));
  const trainer = escapeXml(truncateText(record.trainerName, 36));
  const dateLabel = escapeXml(formatCertificateDateLabel(record));
  const scoreBadge =
    record.type === "livre" && typeof record.score === "number"
      ? `${record.score}/${record.totalQuestions ?? 10}`
      : null;

  const trainerSigShort = escapeXml(shortValue(record.trainerSignature, 10, 6));
  const learnerSigShort = escapeXml(shortValue(record.learnerSignature, 10, 6));
  const learnerWalletShort = escapeXml(shortValue(record.walletAddress, 6, 6));
  const trainerWalletShort = escapeXml(
    shortValue(record.trainerWalletAddress, 6, 6)
  );
  const txSignature = escapeXml(
    record.txSignature || "En attente de confirmation"
  );

  const qrSvg = buildQrCodeSvgGroup({
    text: verifyUrl,
    x: 974,
    y: 130,
    size: 152,
    darkColor: "#101a14",
    lightColor: "#ffffff",
  });

  const isRevoked = record.status === "revoked";
  const badgeColor = isRevoked ? "#8f3d3d" : "#526b48";
  const badgeLabel = isRevoked
    ? `RÉVOQUÉ LE ${(record.revokedAt ?? "").slice(0, 10)}`
    : record.type === "livre"
      ? "EXAMEN DU LIVRE · SOLANA"
      : "CERTIFICAT D'ÉCOLE · SOLANA";

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="paper" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="100%" stop-color="#fafaf7" />
    </linearGradient>
    <linearGradient id="accent" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#8ca876" />
      <stop offset="100%" stop-color="#f2b33d" />
    </linearGradient>
    <radialGradient id="wash" cx="100%" cy="0%" r="70%">
      <stop offset="0%" stop-color="#8ca876" stop-opacity="0.16" />
      <stop offset="100%" stop-color="#8ca876" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="warm-wash" cx="0%" cy="100%" r="55%">
      <stop offset="0%" stop-color="#f2b33d" stop-opacity="0.12" />
      <stop offset="100%" stop-color="#f2b33d" stop-opacity="0" />
    </radialGradient>
  </defs>

  <rect width="1200" height="630" fill="url(#paper)" />
  <rect width="1200" height="630" fill="url(#wash)" />
  <rect width="1200" height="630" fill="url(#warm-wash)" />

  <rect x="24" y="24" width="1152" height="582" rx="24" fill="none" stroke="#e7e7e0" stroke-width="1.5" />
  <path d="M48 54h160" stroke="url(#accent)" stroke-width="5" stroke-linecap="round" />

  <rect x="64" y="68" width="360" height="34" rx="17" fill="${badgeColor}" fill-opacity="0.1" />
  <circle cx="84" cy="85" r="5" fill="${badgeColor}" />
  <text x="98" y="90" fill="${badgeColor}" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="700" letter-spacing="0.7">${escapeXml(badgeLabel)}</text>

  <text x="1136" y="90" text-anchor="end" fill="#101a14" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="15" font-weight="700">${id}</text>

  <text x="64" y="145" fill="#526b48" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="700" letter-spacing="2">${title}</text>
  <text x="64" y="196" fill="#101a14" font-family="system-ui, -apple-system, sans-serif" font-size="38" font-weight="800">${learner}</text>
  <rect x="64" y="211" width="180" height="4" rx="2" fill="url(#accent)" />

  <text x="64" y="251" fill="#7e976a" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="700" letter-spacing="1.2">INTITULÉ</text>
  <text x="64" y="281" fill="#101a14" font-family="system-ui, -apple-system, sans-serif" font-size="23" font-weight="700">${course}</text>

  <text x="64" y="327" fill="#7e976a" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="700" letter-spacing="1.2">ORGANISME</text>
  <text x="64" y="351" fill="#101a14" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="600">${org}</text>

  <text x="410" y="327" fill="#7e976a" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="700" letter-spacing="1.2">DATE(S)</text>
  <text x="410" y="351" fill="#101a14" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="600">${dateLabel}</text>

  ${
    scoreBadge
      ? `<rect x="740" y="306" width="166" height="52" rx="13" fill="#8ca876" fill-opacity="0.16" />
  <text x="823" y="327" text-anchor="middle" fill="#526b48" font-family="system-ui, sans-serif" font-size="10" font-weight="700" letter-spacing="1">SCORE EXAMEN</text>
  <text x="823" y="349" text-anchor="middle" fill="#101a14" font-family="ui-monospace, monospace" font-size="18" font-weight="800">${escapeXml(scoreBadge)}</text>`
      : ""
  }

  <rect x="966" y="124" width="170" height="204" rx="18" fill="#ffffff" stroke="#e7e7e0" />
  ${qrSvg}
  <text x="1051" y="298" text-anchor="middle" fill="#101a14" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="700">SCANNER POUR VÉRIFIER</text>
  <text x="1051" y="316" text-anchor="middle" fill="#526b48" font-family="system-ui, -apple-system, sans-serif" font-size="10">Certificat public · Solana</text>

  <rect x="64" y="380" width="520" height="126" rx="16" fill="#ffffff" stroke="#e7e7e0" />
  <rect x="64" y="380" width="5" height="126" rx="2.5" fill="#8ca876" />
  <text x="88" y="408" fill="#526b48" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="700" letter-spacing="1.2">SIGNATURE FORMATEUR</text>
  <text x="88" y="436" fill="#101a14" font-family="system-ui, -apple-system, sans-serif" font-size="17" font-weight="700">${trainer}</text>
  <text x="88" y="462" fill="#596258" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="12">Wallet : ${trainerWalletShort}</text>
  <text x="88" y="486" fill="#526b48" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="11">Ed25519 : ${trainerSigShort}</text>

  <rect x="612" y="380" width="524" height="126" rx="16" fill="#ffffff" stroke="#e7e7e0" />
  <rect x="612" y="380" width="5" height="126" rx="2.5" fill="#f2b33d" />
  <text x="636" y="408" fill="#7b5b13" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="700" letter-spacing="1.2">SIGNATURE APPRENANT</text>
  <text x="636" y="436" fill="#101a14" font-family="system-ui, -apple-system, sans-serif" font-size="17" font-weight="700">${learner}</text>
  <text x="636" y="462" fill="#596258" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="12">Wallet : ${learnerWalletShort}</text>
  <text x="636" y="486" fill="#526b48" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="11">Ed25519 : ${learnerSigShort}</text>

  <rect x="64" y="520" width="1072" height="68" rx="14" fill="#101a14" />
  <text x="84" y="543" fill="#b9c9ae" font-family="system-ui, -apple-system, sans-serif" font-size="10" font-weight="700" letter-spacing="1.2">IDENTIFIANT DE TRANSACTION · SOLANA DEVNET</text>
  <text x="84" y="566" fill="#ffffff" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="10.5" font-weight="600">${txSignature}</text>
  <text x="64" y="600" fill="#596258" font-family="system-ui, -apple-system, sans-serif" font-size="10">Attestation éducative vérifiable sur Solana · Ceci n'est pas un diplôme d'État.</text>

  ${
    isRevoked
      ? `<g transform="translate(600, 315) rotate(-18)">
    <rect x="-240" y="-44" width="480" height="88" rx="14" fill="#4c0519" fill-opacity="0.88" stroke="#fb7185" stroke-width="3" />
    <text x="0" y="14" text-anchor="middle" fill="#fda4af" font-family="system-ui, sans-serif" font-size="42" font-weight="900" letter-spacing="8">RÉVOQUÉ</text>
  </g>`
      : ""
  }
</svg>`;
}
