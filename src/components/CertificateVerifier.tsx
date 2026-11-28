"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowUpRight, Loader2 } from "lucide-react";
import { partialPersonName, shortenAddress } from "@/lib/format";
import { translate } from "@/lib/i18n";
import type { PublicCertificateDto } from "@/lib/certificate-pdf";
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
