"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  FileBadge,
  FileDown,
  Loader2,
  Search,
  ShieldCheck,
} from "lucide-react";
import Image from "next/image";
import { partialPersonName, shortenAddress } from "@/lib/format";
import { translate } from "@/lib/i18n";
import {
  openPrintableCertificatePdf,
  type PublicCertificateDto,
} from "@/lib/certificate-pdf";
import { useAppPreferences } from "./AppPreferences";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";

interface VerificationPayload {
  certificate: PublicCertificateDto;
  verification: {
    valid: boolean;
    revoked: boolean;
    revokedAt: string | null;
    revokedReason: string | null;
    trainerSignatureVerified: boolean;
    learnerSignatureVerified: boolean;
    onChain: boolean;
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
      const data = await response.json();
      if (!response.ok) {
        setMissing(true);
        return;
      }
      setResult(data as VerificationPayload);
    } catch {
      setNetworkError(true);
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
    <>
      <section id="certificat" className="pb-8">
        <div className="flex flex-col gap-6 rounded-[2rem] border border-stone bg-white/90 p-6 shadow-[0_12px_36px_rgba(16,26,20,0.05)] sm:p-8 lg:flex-row lg:items-stretch">
          <div className="flex min-w-0 flex-1 flex-col justify-center">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sage-deep">
              Espace certificat
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl">Certificat</h1>
            <p className="mt-3 max-w-[52ch] text-[15px] leading-relaxed text-ink/70">
              Deux parcours distincts : préparer la délivrance d’un certificat
              en tant que centre de formation, ou vérifier un certificat déjà
              établi.
            </p>
          </div>
          <div className="rounded-2xl border border-amber/40 bg-amber-soft p-5 lg:w-[min(100%,460px)]">
            <div className="flex items-start justify-between gap-3">
              <p className="flex items-center gap-2 font-display text-xl font-semibold">
                <FileBadge
                  className="h-5 w-5 shrink-0 text-sage-deep"
                  aria-hidden
                />
                Délivrer un certificat
              </p>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-amber/40 bg-white/70 px-2.5 py-1 text-[11px] font-medium text-ink/65">
                <Clock3 className="h-3 w-3" aria-hidden />
                À venir
              </span>
            </div>
            <p className="mt-3 text-[14px] leading-relaxed text-ink/70">
              Fonctionnalité à venir, réservée aux responsables de centres de
              formation. Ils fourniront une preuve de profession contenant une
              preuve de l’enregistrement officiel de l’école ou du centre de
              formation légalement reconnu, avant de pouvoir débloquer
              l’autorisation de délivrer des certificats.
            </p>
          </div>
        </div>
      </section>

      <section
        id="verifier-certificat"
        className="grid gap-6 pb-16 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]"
      >
      <div className="rounded-[2rem] border border-sage/30 bg-gradient-to-br from-sage/20 via-paper to-amber/15 p-6 sm:p-8 lg:p-10">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/75 text-sage-deep shadow-sm">
          <ShieldCheck className="h-6 w-6" aria-hidden />
        </span>
        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.14em] text-sage-deep">
          Registre public
        </p>
        <h2 className="mt-2 max-w-[16ch] text-3xl sm:text-4xl">
          Vérifier un certificat
        </h2>
        <p className="mt-4 max-w-[48ch] text-[15px] leading-relaxed text-ink/70">
          Confirmez l&apos;authenticité d&apos;un certificat et consultez les
          informations qui sont publiquement vérifiables.
        </p>

        <form
          className="mt-8 rounded-2xl border border-white/70 bg-white/75 p-4 shadow-sm sm:p-5"
          onSubmit={(event) => {
            event.preventDefault();
            runVerify(queryId);
          }}
        >
          <label className="mb-2 block text-sm font-medium text-ink" htmlFor="cert-id">
            Identifiant du certificat
          </label>
          <input
            id="cert-id"
            value={queryId}
            onChange={(event) => setQueryId(event.target.value)}
            placeholder="CERT-2026-A1B2C3"
            className="h-[52px] w-full rounded-xl border border-stone bg-paper px-4 font-mono text-sm tracking-wide transition focus:border-sage-deep focus:outline-none"
          />
          <p className="mt-2 text-sm text-ink/60">
            L&apos;identifiant figure sur le certificat, à côté du QR code.
          </p>
          <Button
            type="submit"
            className="mt-5 w-full gap-2"
            disabled={loading || !queryId.trim()}
          >
            {loading ? (
              <>
                <Loader2 className="allow-motion h-4 w-4 animate-spin" />
                Vérification en cours
              </>
            ) : (
              <>
                <Search className="h-4 w-4" aria-hidden />
                Vérifier le certificat
              </>
            )}
          </Button>
        </form>
        <p className="mt-5 text-sm text-ink/60">
          La consultation est publique et ne nécessite pas de connexion wallet.
        </p>
      </div>

      <div className="min-h-[360px] rounded-[2rem] border border-stone bg-white/90 p-5 shadow-[0_12px_36px_rgba(16,26,20,0.05)] sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink/50">
              Résultat
            </p>
            <h2 className="mt-1 font-display text-xl font-semibold">
              État du certificat
            </h2>
          </div>
          {loading && (
            <span className="inline-flex items-center gap-2 rounded-full bg-sage/15 px-3 py-1.5 text-xs font-medium text-ink">
              <Loader2 className="allow-motion h-3.5 w-3.5 animate-spin" />
              Recherche
            </span>
          )}
        </div>

        <div className="mt-6" aria-live="polite">
          {networkError && (
            <div className="rounded-2xl border border-revoked/20 bg-revoked-soft p-5">
              <p className="font-semibold text-revoked">
                Impossible de charger cette page.
              </p>
              <Button
                className="mt-4"
                variant="secondary"
                onClick={() => runVerify(queryId)}
              >
                Réessayer
              </Button>
            </div>
          )}
          {missing && (
            <div className="rounded-2xl border border-amber/30 bg-amber/10 p-5">
              <Badge tone="missing">Introuvable</Badge>
              <p className="mt-3 text-ink/75">
                Aucun certificat ne correspond à cet identifiant. Vérifiez les
                caractères saisis puis réessayez.
              </p>
            </div>
          )}
          {certificate && revoked && (
            <div className="rounded-2xl border border-revoked/20 bg-revoked-soft p-5">
              <Badge tone="revoked">Révoqué</Badge>
              <p className="mt-3 text-revoked">
                Annulé le {(result?.verification.revokedAt || "").slice(0, 10)}.
                {result?.verification.revokedReason
                  ? ` ${result.verification.revokedReason}`
                  : ""}
              </p>
            </div>
          )}
          {certificate && !revoked && (
            <div className="rounded-2xl border border-sage/30 bg-sage/10 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 font-semibold text-sage-deep">
                  <CheckCircle2 className="h-5 w-5" aria-hidden />
                  <span>Certificat valide</span>
                </div>
                <Badge tone="valid">
                  {result?.verification.onChain
                    ? "Authentifié sur Devnet"
                    : "Authentifié"}
                </Badge>
              </div>
            </div>
          )}
          {!certificate && !loading && !networkError && !missing && (
            <div className="grid min-h-[260px] place-items-center rounded-2xl bg-paper/75 px-6 py-10 text-center">
              <div className="max-w-sm">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-sage/15 text-sage-deep">
                  <Search className="h-6 w-6" aria-hidden />
                </span>
                <p className="mt-4 font-semibold text-ink">
                  Aucun certificat recherché
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink/60">
                  Entrez un identifiant pour afficher ici le statut et les
                  informations vérifiables.
                </p>
              </div>
            </div>
          )}
          {certificate && (
            <>
              <dl className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-stone bg-paper/70 p-4">
                  <dt className="text-xs font-medium uppercase tracking-wide text-ink/50">
                    Nom
                  </dt>
                  <dd className="mt-1 font-medium text-ink">
                    {partialPersonName(certificate.learnerName)}
                  </dd>
                </div>
                <div className="rounded-xl border border-stone bg-paper/70 p-4">
                  <dt className="text-xs font-medium uppercase tracking-wide text-ink/50">
                    Date
                  </dt>
                  <dd className="mt-1 font-medium text-ink">{certificate.dateLabel}</dd>
                </div>
                <div className="rounded-xl border border-stone bg-paper/70 p-4">
                  <dt className="text-xs font-medium uppercase tracking-wide text-ink/50">
                    Intitulé
                  </dt>
                  <dd className="mt-1 font-medium text-ink">{certificate.courseName}</dd>
                </div>
                <div className="rounded-xl border border-stone bg-paper/70 p-4">
                  <dt className="text-xs font-medium uppercase tracking-wide text-ink/50">
                    Organisme
                  </dt>
                  <dd className="mt-1 font-medium text-ink">
                    {certificate.organizationName}
                  </dd>
                </div>
                {typeof certificate.score === "number" && (
                  <div className="rounded-xl border border-stone bg-paper/70 p-4">
                    <dt className="text-xs font-medium uppercase tracking-wide text-ink/50">
                      Score
                    </dt>
                    <dd className="mt-1 font-medium text-ink">
                      {certificate.score} sur {certificate.totalQuestions ?? 10}
                    </dd>
                  </div>
                )}
                {certificate.txSignature && (
                  <div className="rounded-xl border border-stone bg-paper/70 p-4 sm:col-span-2">
                    <dt className="text-xs font-medium uppercase tracking-wide text-ink/50">
                      Transaction Solana
                    </dt>
                    <dd className="mt-1">
                      <a
                        href={`https://explorer.solana.com/tx/${certificate.txSignature}?cluster=devnet`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 break-all font-mono text-sm text-sage-deep underline-offset-4 hover:underline"
                      >
                        {shortenAddress(certificate.txSignature, 8, 8)}
                        <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden />
                      </a>
                    </dd>
                  </div>
                )}
              </dl>
              <div className="mt-5 overflow-hidden rounded-2xl border border-stone bg-paper">
                <Image
                  src={`/api/certificates/${encodeURIComponent(certificate.id)}/image`}
                  alt={`Certificat ${certificate.documentTitle}`}
                  width={1200}
                  height={630}
                  unoptimized
                  className="h-auto w-full"
                />
              </div>
              <Button
                type="button"
                className="mt-4 w-full gap-2"
                onClick={() =>
                  openPrintableCertificatePdf(
                    certificate,
                    result.verification.verifyUrl
                  )
                }
              >
                <FileDown className="h-4 w-4" aria-hidden />
                Télécharger ou imprimer le certificat
              </Button>
            </>
          )}
        </div>
      </div>
    </section>
    </>
  );
}
