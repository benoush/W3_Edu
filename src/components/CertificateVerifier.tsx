"use client";

<<<<<<< HEAD
import React, { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  Search,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import {
  openPrintableCertificatePdf,
  type PublicCertificateDto,
} from "@/lib/certificate-pdf";
import { useAppPreferences } from "./AppPreferences";
import { translate } from "@/lib/i18n";
=======
import { useCallback, useEffect, useState } from "react";
import { ArrowUpRight, Loader2 } from "lucide-react";
import { partialPersonName, shortenAddress } from "@/lib/format";
import type { PublicCertificateDto } from "@/lib/certificate-pdf";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";
>>>>>>> 115bf99c70f6405efa0da4b7a328a1b877713476

interface VerificationPayload {
  certificate: PublicCertificateDto;
  verification: {
    valid: boolean;
    revoked: boolean;
    revokedAt: string | null;
    revokedReason: string | null;
    verifyUrl: string;
    qrSvg: string;
  };
}

export function CertificateVerifier({ initialId }: { initialId?: string }) {
  const { language } = useAppPreferences();
  const t = (text: string) => translate(text, language);
  const [queryId, setQueryId] = useState(initialId || "");
  const [loading, setLoading] = useState(false);
  const [missing, setMissing] = useState(false);
  const [networkError, setNetworkError] = useState(false);
  const [result, setResult] = useState<VerificationPayload | null>(null);

  const runVerify = useCallback(async (idToCheck: string) => {
    const clean = idToCheck.trim();
    if (!clean) return;
    setLoading(true);
    setMissing(false);
    setNetworkError(false);
    setResult(null);
    try {
      const response = await fetch(
        `/api/certificates/verify?id=${encodeURIComponent(clean)}`
      );
<<<<<<< HEAD
      const data = await res.json();
      if (!res.ok) {
        setResult(null);
        setError(t(data.error || "Certificat introuvable dans le registre."));
      } else {
        setResult(data as VerificationPayload);
=======
      const data = await response.json();
      if (!response.ok) {
        setMissing(true);
        return;
>>>>>>> 115bf99c70f6405efa0da4b7a328a1b877713476
      }
      setResult(data as VerificationPayload);
    } catch {
<<<<<<< HEAD
      setError(t("Erreur réseau lors de la vérification."));
=======
      setNetworkError(true);
>>>>>>> 115bf99c70f6405efa0da4b7a328a1b877713476
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialId) runVerify(initialId);
  }, [initialId, runVerify]);

  const certificate = result?.certificate;
  const revoked = Boolean(result?.verification.revoked);

  return (
<<<<<<< HEAD
    <div className="max-w-4xl mx-auto space-y-8">
      {/* En-tête public (sans connexion wallet requise) */}
      <section className="rounded-3xl border border-slate-800 bg-slate-900/75 p-6 sm:p-8 space-y-4">
        <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full">
          <ShieldCheck className="w-3.5 h-3.5" />
          {t("Page publique de vérification (/verifier)")}
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
          {t("Vérifier l'authenticité d'un certificat Solana")}
        </h1>
        <p className="text-sm text-slate-300 leading-relaxed">
          {t("Un PDF seul peut être imité. Collez ici l'identifiant public (ex. CERT-2026-XXXXXX) pour relire le registre, contrôler les deux signatures numériques (formateur + apprenant) et ouvrir la transaction Solana.")}
=======
    <section className="mx-auto flex max-w-[480px] flex-col items-center pb-16 text-center">
      <h1>Vérifier un certificat</h1>
      <form
        className="mt-8 w-full"
        onSubmit={(event) => {
          event.preventDefault();
          runVerify(queryId);
        }}
      >
        <label className="sr-only" htmlFor="cert-id">
          Identifiant du certificat
        </label>
        <input
          id="cert-id"
          value={queryId}
          onChange={(event) => setQueryId(event.target.value)}
          placeholder="CERT-2026-A1B2C3"
          className="h-[52px] w-full rounded-full border border-stone bg-paper px-5 text-center"
        />
        <p className="mt-3 text-left text-[15px]">
          L&apos;identifiant a la forme CERT-2026-A1B2C3. Il est sur le
          certificat, à côté du QR.
>>>>>>> 115bf99c70f6405efa0da4b7a328a1b877713476
        </p>
        <Button type="submit" className="mt-4 w-full" disabled={loading || !queryId.trim()}>
          {loading ? (
            <>
              <Loader2 className="allow-motion h-4 w-4 animate-spin" />
              Vérification
            </>
          ) : (
            "Vérifier"
          )}
        </Button>
      </form>

<<<<<<< HEAD
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 pt-1">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={queryId}
              onChange={(e) => setQueryId(e.target.value)}
              placeholder={t("Collez l'identifiant du certificat (ex. CERT-2026-A1B2C3)")}
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-700 font-mono text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !queryId.trim()}
            className="px-6 py-3 rounded-xl text-sm font-bold text-slate-950 bg-gradient-to-r from-purple-400 to-emerald-300 hover:brightness-105 disabled:opacity-50 transition inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ShieldCheck className="w-4 h-4" />
            )}
            {t("Vérifier")}
          </button>
        </form>

        {recentCerts.length > 0 && (
          <div className="pt-2 flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span>{t("Derniers certificats émis :")}</span>
            {recentCerts.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setQueryId(c.id);
                  runVerify(c.id);
                }}
                className="font-mono px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer"
              >
                {c.id}
              </button>
            ))}
          </div>
        )}
      </section>

      {error && (
        <div className="rounded-2xl border border-rose-500/35 bg-rose-500/10 p-5 flex items-start gap-3 text-sm text-rose-200">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <span>{t(error)}</span>
        </div>
      )}

      {result && (
        <section className="space-y-6">
          {/* Statut Valide ou Révoqué */}
          {result.verification.revoked ? (
            <div className="rounded-2xl border border-rose-500/50 bg-rose-500/15 p-5 flex items-start gap-3 text-rose-100">
              <ShieldAlert className="w-6 h-6 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-extrabold text-base text-rose-200">
                  {t("CERTIFICAT RÉVOQUÉ — Le")}{" "}
                  {(result.verification.revokedAt || "").slice(0, 10)}
                </p>
                <p className="text-xs sm:text-sm text-rose-200/90 mt-1">
                  {t("Motif :")}{" "}
                  {result.verification.revokedReason ||
                    t("Annulé par l'organisme émetteur.")}
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-emerald-500/45 bg-emerald-500/15 p-5 flex flex-wrap items-center justify-between gap-3 text-emerald-100">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
                <div>
                  <p className="font-extrabold text-base text-white">
                    {t("Certificat authentique et vérifié on-chain")}
                  </p>
                  <p className="text-xs text-emerald-200">
                    {t("Identifiant")} {result.certificate.id} • {t("Non-transférable (Soulbound) • Ce n'est pas un diplôme d'État.")}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  openPrintableCertificatePdf(
                    result.certificate,
                    result.verification.verifyUrl
                  )
                }
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 transition cursor-pointer"
              >
                <Download className="w-4 h-4" />
                {t("Télécharger PDF")}
              </button>
            </div>
          )}

          {/* Aperçu SVG officiel */}
          <div className="rounded-2xl overflow-hidden border border-slate-700 bg-slate-950 shadow-xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/api/certificates/${encodeURIComponent(result.certificate.id)}/image`}
              alt={`Certificat ${result.certificate.id}`}
              className="w-full h-auto block"
            />
          </div>

          {/* Fiche détaillée + QR Code */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-8 rounded-2xl border border-slate-800 bg-slate-900/75 p-6 space-y-4">
              <h2 className="text-lg font-bold text-white">
                {t("Informations inscrites au registre")}
              </h2>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                <div>
                  <dt className="text-slate-400">{t("Titre du document")}</dt>
                  <dd className="font-semibold text-white mt-0.5">
                    {t(result.certificate.documentTitle)}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400">{t("Nom de l'apprenant")}</dt>
                  <dd className="font-semibold text-white mt-0.5">
                    {t(result.certificate.learnerName)}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400">{t("Intitulé")}</dt>
                  <dd className="font-semibold text-white mt-0.5">
                    {t(result.certificate.courseName)}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400">{t("Organisme")}</dt>
                  <dd className="font-semibold text-white mt-0.5">
                    {t(result.certificate.organizationName)}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400">{t("Date(s)")}</dt>
                  <dd className="font-semibold text-white mt-0.5">
                    {t(result.certificate.dateLabel)}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400">{t("Formateur")}</dt>
                  <dd className="font-semibold text-white mt-0.5">
                    {t(result.certificate.trainerName)}
                  </dd>
                </div>
                {result.certificate.type === "livre" &&
                  typeof result.certificate.score === "number" && (
                    <div>
                      <dt className="text-slate-400">{t("Score examen du livre")}</dt>
                      <dd className="font-mono font-bold text-emerald-300 mt-0.5">
                        {result.certificate.score} /{" "}
                        {result.certificate.totalQuestions ?? 30}
                      </dd>
                    </div>
                  )}
                <div>
                  <dt className="text-slate-400">{t("Identifiant public")}</dt>
                  <dd className="font-mono font-bold text-purple-300 mt-0.5">
                    {result.certificate.id}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="md:col-span-4 rounded-2xl border border-slate-800 bg-slate-900/75 p-6 flex flex-col items-center justify-center text-center gap-3">
              <div
                className="rounded-xl overflow-hidden bg-white p-2"
                dangerouslySetInnerHTML={{
                  __html: result.verification.qrSvg,
                }}
              />
              <p className="text-xs text-slate-300 font-semibold">
                {t("QR de vérification publique")}
              </p>
              <button
                type="button"
                onClick={() => copyLink(result.verification.verifyUrl)}
                className="inline-flex items-center gap-1.5 text-xs text-emerald-300 hover:underline cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                {copied ? t("Lien copié !") : t("Copier le lien /verifier")}
              </button>
            </div>
          </div>

          {/* Double signature cryptographique + Preuve Solana */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-purple-300 uppercase tracking-wider">
                  {t("Signature numérique du formateur")}
                </span>
                {result.verification.trainerSignatureVerified && (
                  <span className="text-emerald-300 font-semibold">
                    ✓ Ed25519 valide
                  </span>
                )}
              </div>
              <p className="text-slate-200 font-semibold">
                {result.certificate.trainerName}
              </p>
              <p className="font-mono text-slate-400 break-all">
                {t("Wallet :")} {result.certificate.trainerWalletAddress}
              </p>
              <p className="font-mono text-slate-300 break-all bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                {result.certificate.trainerSignature || "—"}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-emerald-300 uppercase tracking-wider">
                  {t("Signature numérique de l'apprenant")}
                </span>
                {result.verification.learnerSignatureVerified && (
                  <span className="text-emerald-300 font-semibold">
                    ✓ Ed25519 valide
                  </span>
                )}
              </div>
              <p className="text-slate-200 font-semibold">
                {result.certificate.learnerName}
              </p>
              <p className="font-mono text-slate-400 break-all">
                {t("Wallet :")} {result.certificate.walletAddress}
              </p>
              <p className="font-mono text-slate-300 break-all bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                {result.certificate.learnerSignature || "—"}
              </p>
            </div>
          </div>

          {/* Transaction Solana + Explorateurs */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-3 text-xs">
            <p className="font-bold text-white text-sm">
              {t("Preuve blockchain Solana (paiement 5 $ en SOL & émission NFT)")}
            </p>
            {result.certificate.txSignature && (
              <p className="font-mono text-slate-300 break-all">
                {t("Transaction :")} {result.certificate.txSignature}
              </p>
            )}
            {result.certificate.assetAddress && (
              <p className="font-mono text-slate-400 break-all">
                {t("Asset Metaplex Core :")} {result.certificate.assetAddress}
              </p>
            )}
            <div className="flex flex-wrap gap-2.5 pt-1">
              {result.certificate.txSignature && (
                <a
                  href={`https://explorer.solana.com/tx/${result.certificate.txSignature}?cluster=devnet`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-semibold bg-purple-500/20 hover:bg-purple-500/30 text-purple-200 border border-purple-500/35 transition"
                >
                  {t("Voir la transaction sur Solana Explorer")}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              {result.certificate.assetAddress && (
                <a
                  href={`https://core.metaplex.com/explorer/${result.certificate.assetAddress}?env=devnet`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-semibold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 border border-emerald-500/30 transition"
                >
                  {t("Metaplex Core Explorer")}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              {result.certificate.metadataUri && (
                <a
                  href={result.certificate.metadataUri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-semibold bg-sky-500/15 hover:bg-sky-500/25 text-sky-200 border border-sky-500/30 transition"
                >
                  {t("Métadonnées JSON (Irys / Arweave)")}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
=======
      <div className="mt-10 w-full text-left" aria-live="polite">
        {networkError && (
          <div>
            <p>Impossible de charger cette page.</p>
            <Button className="mt-4" onClick={() => runVerify(queryId)}>
              Réessayer
            </Button>
          </div>
        )}
        {missing && (
          <div>
            <Badge tone="missing">Introuvable</Badge>
            <p className="mt-3">
              Aucun certificat ne correspond à cet identifiant.
            </p>
>>>>>>> 115bf99c70f6405efa0da4b7a328a1b877713476
          </div>
        )}
        {certificate && revoked && (
          <div>
            <Badge tone="revoked">Révoqué</Badge>
            <p className="mt-3">
              Annulé le {(result?.verification.revokedAt || "").slice(0, 10)}.
              {result?.verification.revokedReason
                ? ` ${result.verification.revokedReason}`
                : ""}
            </p>
          </div>
        )}
        {certificate && !revoked && <Badge tone="valid">Certificat valide</Badge>}
        {certificate && (
          <dl className="mt-6 space-y-3">
            <div>
              <dt className="text-[15px]">Nom</dt>
              <dd>{partialPersonName(certificate.learnerName)}</dd>
            </div>
            <div>
              <dt className="text-[15px]">Intitulé</dt>
              <dd>{certificate.courseName}</dd>
            </div>
            <div>
              <dt className="text-[15px]">Organisme</dt>
              <dd>{certificate.organizationName}</dd>
            </div>
            <div>
              <dt className="text-[15px]">Date</dt>
              <dd>{certificate.dateLabel}</dd>
            </div>
            {typeof certificate.score === "number" && (
              <div>
                <dt className="text-[15px]">Score</dt>
                <dd>
                  {certificate.score} sur {certificate.totalQuestions ?? 30}
                </dd>
              </div>
            )}
            {certificate.txSignature && (
              <div>
                <dt className="text-[15px]">Transaction Solana</dt>
                <dd>
                  <a
                    href={`https://explorer.solana.com/tx/${certificate.txSignature}?cluster=devnet`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 underline-offset-4 hover:underline"
                  >
                    {shortenAddress(certificate.txSignature, 4, 4)}
                    <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </a>
                </dd>
              </div>
            )}
          </dl>
        )}
      </div>
    </section>
  );
}
