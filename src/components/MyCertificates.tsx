"use client";

import { useCallback, useEffect, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { FileDown, Loader2, Search } from "lucide-react";
import { shortenAddress } from "@/lib/format";
import {
  openPrintableCertificatePdf,
  type PublicCertificateDto,
} from "@/lib/certificate-pdf";
import { ButtonLink } from "./ui/Button";
import { WalletConnectGate } from "./WalletConnectGate";

export function MyCertificates() {
  return (
    <WalletConnectGate sectionName="vos certificats">
      <MyCertificatesList />
    </WalletConnectGate>
  );
}

function MyCertificatesList() {
  const { publicKey } = useWallet();
  const wallet = publicKey?.toBase58();
  const [certificates, setCertificates] = useState<PublicCertificateDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!wallet) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(
        `/api/certificates?wallet=${encodeURIComponent(wallet)}`,
        { cache: "no-store" }
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Impossible de charger vos certificats.");
      }
      setCertificates(data.certificates ?? []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de charger vos certificats."
      );
    } finally {
      setLoading(false);
    }
  }, [wallet]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <section className="pb-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1>Mes certificats</h1>
          <p className="mt-3 max-w-[60ch] text-ink/70">
            Certificats émis pour le wallet {wallet ? shortenAddress(wallet) : ""}.
            La liste est reconstruite depuis Solana Devnet, même si le registre
            temporaire du site a été vidé.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-full border border-stone px-5 py-2.5 text-[14px] font-medium disabled:opacity-60"
        >
          {loading ? (
            <Loader2 className="allow-motion h-4 w-4 animate-spin" />
          ) : (
            <Search className="h-4 w-4" />
          )}
          Actualiser
        </button>
      </div>

      {error && (
        <p className="mt-8 rounded-2xl border border-revoked/20 bg-revoked-soft p-4 text-revoked">
          {error}
        </p>
      )}

      {!loading && !error && certificates.length === 0 && (
        <div className="mt-8 rounded-[2rem] border border-stone bg-white/80 p-8 text-center">
          <p className="font-semibold">Aucun certificat émis pour ce wallet.</p>
          <p className="mt-2 text-sm text-ink/65">
            Réussissez l’examen du livre (9 bonnes réponses sur 10), puis établissez
            votre certificat.
          </p>
          <ButtonLink href="/examen" className="mt-6">
            Passer l’examen
          </ButtonLink>
        </div>
      )}

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {certificates.map((certificate) => (
          <article
            key={certificate.id}
            className="overflow-hidden rounded-[2rem] border border-stone bg-white shadow-[0_12px_36px_rgba(16,26,20,0.05)]"
          >
            <a
              href={`/api/certificates/${encodeURIComponent(certificate.id)}/image`}
              target="_blank"
              rel="noopener noreferrer"
              className="block bg-paper"
            >
              {/* SVG généré par notre route, sans dépendance distante. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/api/certificates/${encodeURIComponent(certificate.id)}/image`}
                alt={`Aperçu du certificat ${certificate.id}`}
                className="h-auto w-full"
              />
            </a>
            <div className="space-y-3 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-xs text-ink/60">{certificate.id}</p>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    certificate.status === "revoked"
                      ? "bg-revoked-soft text-revoked"
                      : "bg-sage/15 text-sage-deep"
                  }`}
                >
                  {certificate.status === "revoked" ? "Révoqué" : "Valide"}
                </span>
              </div>
              <h2 className="font-display text-lg">{certificate.courseName}</h2>
              <p className="text-sm text-ink/65">
                {certificate.dateLabel}
                {typeof certificate.score === "number" &&
                  ` • Score ${certificate.score}/${certificate.totalQuestions ?? 10}`}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <ButtonLink
                  href={`/verifier?id=${encodeURIComponent(certificate.id)}`}
                  variant="secondary"
                >
                  Voir / vérifier
                </ButtonLink>
                <button
                  type="button"
                  onClick={() => void openPrintableCertificatePdf(certificate)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-ink px-5 py-3 text-[14px] font-medium text-paper"
                >
                  <FileDown className="h-4 w-4" />
                  Télécharger le PDF
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
