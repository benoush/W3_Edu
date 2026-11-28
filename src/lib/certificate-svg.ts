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
      ? `${record.score}/${record.totalQuestions ?? 30}`
      : null;

  const trainerSigShort = escapeXml(shortValue(record.trainerSignature, 10, 6));
  const learnerSigShort = escapeXml(shortValue(record.learnerSignature, 10, 6));
  const learnerWalletShort = escapeXml(shortValue(record.walletAddress, 6, 6));
  const trainerWalletShort = escapeXml(
    shortValue(record.trainerWalletAddress, 6, 6)
  );
  const txShort = record.txSignature
    ? escapeXml(shortValue(record.txSignature, 10, 8))
    : "Transaction Solana (5 $ en SOL)";

  const qrSvg = buildQrCodeSvgGroup({
    text: verifyUrl,
    x: 974,
    y: 130,
    size: 152,
    darkColor: "#090d1a",
    lightColor: "#ffffff",
  });

  const isRevoked = record.status === "revoked";
  const badgeColor = isRevoked ? "#fb7185" : "#14F195";
  const badgeLabel = isRevoked
    ? `RÉVOQUÉ LE ${(record.revokedAt ?? "").slice(0, 10)}`
    : record.type === "livre"
      ? "EXAMEN DU LIVRE • SOLANA"
      : "CERTIFICAT D'ÉCOLE • SOLANA";

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#070b18" />
      <stop offset="50%" stop-color="#111a34" />
      <stop offset="100%" stop-color="#081520" />
    </linearGradient>
    <linearGradient id="accent" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#9945FF" />
      <stop offset="100%" stop-color="#14F195" />
    </linearGradient>
    <radialGradient id="glow1" cx="12%" cy="15%" r="45%">
      <stop offset="0%" stop-color="#9945FF" stop-opacity="0.25" />
      <stop offset="100%" stop-color="#9945FF" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="glow2" cx="88%" cy="88%" r="45%">
      <stop offset="0%" stop-color="#14F195" stop-opacity="0.18" />
      <stop offset="100%" stop-color="#14F195" stop-opacity="0" />
    </radialGradient>
  </defs>

  <rect width="1200" height="630" fill="url(#bg)" />
  <rect width="1200" height="630" fill="url(#glow1)" />
  <rect width="1200" height="630" fill="url(#glow2)" />

  <!-- Cadres -->
  <rect x="24" y="24" width="1152" height="582" rx="22" fill="none" stroke="url(#accent)" stroke-width="2.5" opacity="0.88" />
  <rect x="38" y="38" width="1124" height="554" rx="16" fill="none" stroke="#94a3b8" stroke-opacity="0.18" stroke-width="1" />

  <!-- Bandeau supérieur -->
  <rect x="64" y="62" width="320" height="34" rx="17" fill="${badgeColor}" fill-opacity="0.14" stroke="${badgeColor}" stroke-opacity="0.45" />
  <circle cx="84" cy="79" r="5" fill="${badgeColor}" />
  <text x="98" y="84" fill="${badgeColor}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="13" font-weight="700" letter-spacing="0.8">${escapeXml(badgeLabel)}</text>

  <text x="1132" y="84" text-anchor="end" fill="#e2e8f0" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="16" font-weight="700">${id}</text>

  <!-- Zone principale gauche -->
  <text x="64" y="140" fill="#94a3b8" font-family="system-ui, -apple-system, sans-serif" font-size="15" font-weight="700" letter-spacing="2.8">${title}</text>
  <text x="64" y="192" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="36" font-weight="800">${learner}</text>
  <rect x="64" y="210" width="210" height="4" rx="2" fill="url(#accent)" />

  <text x="64" y="250" fill="#94a3b8" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="600">INTITULÉ</text>
  <text x="64" y="278" fill="#f8fafc" font-family="system-ui, -apple-system, sans-serif" font-size="24" font-weight="700">${course}</text>

  <!-- Organisme / Dates / Score -->
  <text x="64" y="324" fill="#64748b" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="700" letter-spacing="1.2">ORGANISME</text>
  <text x="64" y="348" fill="#e2e8f0" font-family="system-ui, -apple-system, sans-serif" font-size="17" font-weight="600">${org}</text>

  <text x="410" y="324" fill="#64748b" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="700" letter-spacing="1.2">DATE(S)</text>
  <text x="410" y="348" fill="#e2e8f0" font-family="system-ui, -apple-system, sans-serif" font-size="17" font-weight="600">${dateLabel}</text>

  ${
    scoreBadge
      ? `<rect x="740" y="308" width="166" height="50" rx="12" fill="#14F195" fill-opacity="0.14" stroke="#14F195" stroke-opacity="0.45" />
  <text x="823" y="328" text-anchor="middle" fill="#94a3b8" font-family="system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1">SCORE EXAMEN</text>
  <text x="823" y="349" text-anchor="middle" fill="#14F195" font-family="ui-monospace, monospace" font-size="18" font-weight="800">${escapeXml(scoreBadge)}</text>`
      : ""
  }

  <!-- QR Code de vérification -->
  ${qrSvg}
  <text x="1050" y="303" text-anchor="middle" fill="#cbd5e1" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="11" font-weight="700">VÉRIFIER SUR /verifier</text>
  <text x="1050" y="320" text-anchor="middle" fill="#64748b" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="10">${id}</text>

  <!-- Double signature numérique -->
  <rect x="64" y="388" width="520" height="128" rx="14" fill="#0f172a" fill-opacity="0.82" stroke="#334155" stroke-width="1" />
  <text x="88" y="416" fill="#9945FF" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="700" letter-spacing="1.4">SIGNATURE FORMATEUR</text>
  <text x="88" y="444" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="18" font-weight="700">${trainer}</text>
  <text x="88" y="470" fill="#94a3b8" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="13">Wallet : ${trainerWalletShort}</text>
  <text x="88" y="494" fill="#14F195" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="12">Ed25519 : ${trainerSigShort}</text>

  <rect x="612" y="388" width="520" height="128" rx="14" fill="#0f172a" fill-opacity="0.82" stroke="#334155" stroke-width="1" />
  <text x="636" y="416" fill="#14F195" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="700" letter-spacing="1.4">SIGNATURE APPRENANT</text>
  <text x="636" y="444" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="18" font-weight="700">${learner}</text>
  <text x="636" y="470" fill="#94a3b8" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="13">Wallet : ${learnerWalletShort}</text>
  <text x="636" y="494" fill="#14F195" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="12">Ed25519 : ${learnerSigShort}</text>

  <!-- Pied de page -->
  <text x="64" y="554" fill="#94a3b8" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="12">Solana Tx : ${txShort}</text>
  <text x="64" y="575" fill="#64748b" font-family="system-ui, -apple-system, sans-serif" font-size="12">Attestation privée vérifiable on-chain (ce n&apos;est pas un diplôme d&apos;État) • Metaplex Core Soulbound</text>
  <text x="1132" y="575" text-anchor="end" fill="#64748b" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="12">Vérification : ${escapeXml(truncateText(verifyUrl, 48))}</text>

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
