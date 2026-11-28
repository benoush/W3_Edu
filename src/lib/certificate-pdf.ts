"use client";

export interface PublicCertificateDto {
  id: string;
  type: "livre" | "ecole";
  documentTitle: string;
  learnerName: string;
  courseName: string;
  organizationName: string;
  trainerName: string;
  trainingStartDate?: string;
  trainingEndDate?: string;
  examDate?: string;
  dateLabel: string;
  score?: number;
  totalQuestions?: number;
  walletAddress: string;
  trainerWalletAddress: string;
  payerRole: "apprenant" | "ecole";
  payerWalletAddress: string;
  signedMessage?: string;
  trainerSignature?: string;
  learnerSignature?: string;
  emailMasked?: string;
  emailHash?: string;
  paymentUsd: number;
  paymentSol?: number;
  paymentLamports?: number;
  treasuryAddress?: string;
  issuedAt: string;
  mintedAt?: string;
  revokedAt?: string;
  revokedReason?: string;
  status: "awaiting_learner_signature" | "pending" | "minted" | "revoked";
  storage?: "irys-devnet" | "local";
  imageTxId?: string;
  imageUri?: string;
  metadataTxId?: string;
  metadataUri?: string;
  assetAddress?: string;
  txSignature?: string;
}

function escapeHtml(val: string): string {
  return val
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Ouvre une fenêtre PDF imprimable (paysage A4) propre pour CV / LinkedIn,
 * affichant toutes les informations exigées par `certificat-solana.md`,
 * les deux signatures numériques, le QR code et la transaction Solana.
 */
export function openPrintableCertificatePdf(
  cert: PublicCertificateDto,
  verifyUrl: string
) {
  const imageSrc = `/api/certificates/${encodeURIComponent(cert.id)}/image`;
  const isRevoked = cert.status === "revoked";

  const html = `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(cert.documentTitle)} — ${escapeHtml(cert.id)}</title>
  <style>
    @page { size: A4 landscape; margin: 12mm; }
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #0f172a;
      background: #ffffff;
      margin: 0;
      padding: 16px;
    }
    .sheet {
      max-width: 1020px;
      margin: 0 auto;
      border: 2px solid #1e293b;
      border-radius: 16px;
      padding: 20px;
    }
    .svg-wrap {
      border-radius: 12px;
      overflow: hidden;
      border: 1px solid #cbd5e1;
      margin-bottom: 16px;
    }
    .svg-wrap img {
      width: 100%;
      height: auto;
      display: block;
    }
    .grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      font-size: 12px;
    }
    .box {
      border: 1px solid #cbd5e1;
      border-radius: 10px;
      padding: 10px 12px;
      background: #f8fafc;
    }
    .label {
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #64748b;
      font-weight: 700;
      margin-bottom: 4px;
    }
    .mono {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      word-break: break-all;
      font-size: 11px;
      color: #0f172a;
    }
    .revoked {
      background: #ffe4e6;
      border: 1px solid #fb7185;
      color: #9f1239;
      padding: 8px 12px;
      border-radius: 8px;
      font-weight: 700;
      margin-bottom: 12px;
      font-size: 13px;
    }
    .footer {
      margin-top: 12px;
      font-size: 11px;
      color: #475569;
      display: flex;
      justify-content: space-between;
      gap: 12px;
      border-top: 1px solid #e2e8f0;
      padding-top: 8px;
    }
    .actions {
      text-align: right;
      margin-bottom: 12px;
    }
    .btn {
      background: #0f172a;
      color: #ffffff;
      border: none;
      padding: 8px 16px;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
    }
    @media print {
      .actions { display: none; }
      body { padding: 0; }
    }
  </style>
</head>
<body>
  <div class="actions">
    <button class="btn" onclick="window.print()">Enregistrer en PDF / Imprimer</button>
  </div>
  <div class="sheet">
    ${
      isRevoked
        ? `<div class="revoked">ATTENTION : Ce certificat a été RÉVOQUÉ le ${escapeHtml((cert.revokedAt || "").slice(0, 10))} (${escapeHtml(cert.revokedReason || "Annulé par l'émetteur")}).</div>`
        : ""
    }
    <div class="svg-wrap">
      <img src="${imageSrc}" alt="Certificat ${escapeHtml(cert.id)}" />
    </div>
    <div class="grid">
      <div class="box">
        <div class="label">Signature numérique du formateur (${escapeHtml(cert.trainerName)})</div>
        <div class="mono">Wallet : ${escapeHtml(cert.trainerWalletAddress)}</div>
        <div class="mono">Sig Ed25519 : ${escapeHtml(cert.trainerSignature || "Non signée")}</div>
      </div>
      <div class="box">
        <div class="label">Signature numérique de l'apprenant (${escapeHtml(cert.learnerName)})</div>
        <div class="mono">Wallet : ${escapeHtml(cert.walletAddress)}</div>
        <div class="mono">Sig Ed25519 : ${escapeHtml(cert.learnerSignature || "Non signée")}</div>
      </div>
      <div class="box">
        <div class="label">Transaction Solana (Paiement 5 $ en SOL &amp; émission NFT)</div>
        <div class="mono">${escapeHtml(cert.txSignature || "En attente")}</div>
      </div>
      <div class="box">
        <div class="label">Vérification publique (preuve opposable)</div>
        <div class="mono">${escapeHtml(verifyUrl)}</div>
        <div class="mono">Identifiant : ${escapeHtml(cert.id)}${cert.type === "livre" && typeof cert.score === "number" ? ` • Score : ${cert.score}/${cert.totalQuestions ?? 30}` : ""}</div>
      </div>
    </div>
    <div class="footer">
      <span>Ce document n'est pas un diplôme d'État. Un PDF seul peut être imité : vérifiez toujours l'identifiant sur /verifier.</span>
      <span>Organisme : ${escapeHtml(cert.organizationName)}</span>
    </div>
  </div>
</body>
</html>`;

  const win = window.open("", "_blank", "noopener,noreferrer");
  if (win) {
    win.document.open();
    win.document.write(html);
    win.document.close();
  }
}
