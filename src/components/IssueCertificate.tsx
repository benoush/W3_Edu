"use client";

import { useEffect, useState } from "react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { Loader2 } from "lucide-react";
import { sendCertificateTransaction } from "@/lib/w3-cert";
import { readExamPass } from "@/lib/exam-pass";
import {
  EXAM_PASSING_SCORE,
  EXAM_PREVIEW,
  EXAM_QUESTION_LIMIT,
} from "@/lib/exam-settings";
import { shortenAddress } from "@/lib/format";
import {
  buildCanonicalCertificateMessage,
  encodeSignatureBase58,
} from "@/lib/signature-utils";
import {
  openPrintableCertificatePdf,
  type PublicCertificateDto,
} from "@/lib/certificate-pdf";
import { Button, ButtonLink } from "./ui/Button";
import { Field } from "./ui/Field";
import { LockedCard } from "./ui/LockedCard";
import { Modal } from "./ui/Modal";

interface Quote {
  amountSol: number;
  lamports: number;
  treasuryAddress: string;
  platformSignerAddress: string;
}

function makeClientCertId(): string {
  const year = new Date().getFullYear();
  const bytes = new Uint8Array(3);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
  return `CERT-${year}-${hex}`;
}

export function IssueCertificate() {
  const { connected, publicKey, signMessage, sendTransaction } = useWallet();
  const { connection } = useConnection();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [issued, setIssued] = useState<PublicCertificateDto | null>(null);

  useEffect(() => {
    fetch("/api/sol-price")
      .then((response) => response.json())
      .then((data) => {
        if (data.amountSol) setQuote(data);
      })
      .catch(() => setError("Impossible de charger le cours du SOL."));
  }, []);

  if (EXAM_PREVIEW) {
    return (
      <div className="max-w-[680px]">
        <h1>Mode aperçu</h1>
        <p className="mt-4">
          L&apos;émission on-chain est désactivée : le programme Solana exige
          {EXAM_PASSING_SCORE}/{EXAM_QUESTION_LIMIT}. Le rendu du certificat est
          visible sans paiement ni transaction.
        </p>
        <ButtonLink href="/apercu-certificat" variant="accent" className="mt-8">
          Voir l&apos;aperçu du certificat
        </ButtonLink>
      </div>
    );
  }

  if (!connected || !publicKey) {
    return (
      <LockedCard sentence="Connectez le wallet qui paiera les 5 dollars en SOL." />
    );
  }

  const stored = readExamPass();
  if (
    !stored?.passed ||
    stored.wallet !== publicKey.toBase58() ||
    !stored.passToken ||
    stored.totalQuestions !== EXAM_QUESTION_LIMIT ||
    stored.score < EXAM_PASSING_SCORE
  ) {
    return (
      <div className="max-w-[680px]">
        <h1>Pas encore de certificat</h1>
        <p className="mt-4">
          Passez (ou repassez) l&apos;examen du livre pour en obtenir un :{" "}
          {EXAM_QUESTION_LIMIT} questions, {EXAM_PASSING_SCORE} bonnes réponses
          minimum. Le bouton n&apos;apparaît qu&apos;après réussite.
        </p>
        <ButtonLink href="/examen" className="mt-8">
          Passer l&apos;examen
        </ButtonLink>
      </div>
    );
  }

  const pay = async () => {
    if (!signMessage || !quote) {
      setError("Ce wallet ne peut pas signer. Utilisez Phantom, Solflare ou Backpack.");
      return;
    }
    setError(null);
    setConfirm(false);
    try {
      const certificateId = makeClientCertId();
      const examDate = (stored.passedAt ?? new Date().toISOString()).slice(0, 10);
      const message = buildCanonicalCertificateMessage({
        certificateId,
        type: "livre",
        documentTitle: "Certificat — Examen du livre 3W, UN BITCOIN",
        learnerName: name.trim(),
        learnerWallet: publicKey.toBase58(),
        courseName: "Lecture et examen de 3W, UN BITCOIN",
        organizationName: "Plateforme 3W",
        trainerName: "AGODO Koffi Vergès",
        trainerWallet: quote.platformSignerAddress,
        dateLabel: examDate,
        score: stored.score,
        totalQuestions: stored.totalQuestions,
      });
      setBusy("En attente de votre wallet");
      const signatureBytes = await signMessage(new TextEncoder().encode(message));
      const learnerSignature = encodeSignatureBase58(signatureBytes);
      const prepared = await fetch("/api/certificates/prepare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "livre",
          certificateId,
          passToken: stored.passToken,
          learnerName: name.trim(),
          walletAddress: publicKey.toBase58(),
          learnerSignature,
          email: email.trim() || undefined,
        }),
      });
      const prepData = await prepared.json();
      if (!prepared.ok) {
        const apiError = prepData.error || "Préparation impossible.";
        throw new Error(
          prepared.status === 403 &&
            apiError.includes("Réussite à l'examen requise")
            ? "Votre autorisation d'examen est obsolète. Repassez l'examen du livre, puis réessayez."
            : apiError
        );
      }
      if (!prepData.chain?.transaction || !prepData.chain.certificateAddress) {
        throw new Error("Le programme de certificat n'a pas préparé la transaction.");
      }
      const txSignature = await sendCertificateTransaction({
        connection,
        feePayer: publicKey,
        sendTransaction,
        instructions: [],
        preparedBase64: prepData.chain.transaction,
      });
      const confirmed = await fetch("/api/certificates/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          certificateId: prepData.certificate.id,
          payerWalletAddress: publicKey.toBase58(),
          assetAddress: prepData.chain.certificateAddress,
          txSignature,
        }),
      });
      const confirmData = await confirmed.json();
      if (!confirmed.ok) {
        throw new Error(confirmData.error || "Le paiement n'a pas été confirmé. Aucun certificat n'a été établi.");
      }
      setIssued(confirmData.certificate);
      setBusy(null);
    } catch (err) {
      setBusy(null);
      const message = err instanceof Error ? err.message : "Le paiement n'a pas été confirmé.";
      setError(
        message.toLowerCase().includes("reject")
          ? "Le paiement n'a pas été confirmé. Aucun certificat n'a été établi."
          : message
      );
    }
  };

  if (issued) {
    const verifyUrl = `/verifier?id=${issued.id}`;
    const imageUrl = `/api/certificates/${encodeURIComponent(issued.id)}/image`;
    return (
      <div className="max-w-[760px]">
        <h1>Certificat établi</h1>
        <p className="mt-4">Identifiant {issued.id}</p>
        <a
          href={imageUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 block overflow-hidden rounded-2xl border border-stone bg-white"
        >
          {/* SVG généré par notre route API, sans dépendance distante. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imageUrl} alt={`Aperçu du certificat ${issued.id}`} className="h-auto w-full" />
        </a>
        <p className="mt-2 text-sm text-ink/60">
          Aperçu du certificat. Ouvrez-le pour l’agrandir, puis enregistrez le PDF.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button onClick={() => openPrintableCertificatePdf(issued)}>
            Télécharger le PDF
          </Button>
          <ButtonLink href={verifyUrl} variant="secondary">
            Voir la vérification
          </ButtonLink>
          <ButtonLink href="/certificats" variant="secondary">
            Mes certificats
          </ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-10 lg:grid-cols-5">
      <div className="aspect-[1/1.414] rounded-2xl border border-stone bg-paper p-6 lg:col-span-2">
        <p className="font-display text-xl font-semibold">
          Lecture et examen de 3W, UN BITCOIN
        </p>
        <p className="mt-6">{name.trim() || "Votre nom"}</p>
        <p className="mt-2 text-[15px]">
          Score : {stored.score} sur {stored.totalQuestions}
        </p>
        <p className="mt-8 text-[13px]">Identifiant après paiement</p>
      </div>
      <div className="lg:col-span-3">
        <h1>Établir le certificat</h1>
        <dl className="mt-6 space-y-2">
          <div>
            <dt className="text-[15px]">Ce que vous obtenez</dt>
            <dd>Lecture et examen de 3W, UN BITCOIN</dd>
          </div>
          <div>
            <dt className="text-[15px]">Score</dt>
            <dd>
              {stored.score} sur {stored.totalQuestions}
            </dd>
          </div>
          <div>
            <dt className="text-[15px]">Montant</dt>
            <dd>
              5 $ en SOL
              {quote ? ` (≈ ${quote.amountSol.toFixed(4)} SOL au cours du jour)` : ""}
            </dd>
          </div>
          <div>
            <dt className="text-[15px]">Payé depuis</dt>
            <dd>{shortenAddress(publicKey.toBase58())}</dd>
          </div>
        </dl>
        <p className="mt-3 text-[15px]">
          SOL est la monnaie du réseau Solana. Le montant suit le cours du jour.
        </p>
        <form
          className="mt-8 space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (!name.trim()) return;
            setConfirm(true);
          }}
        >
          <Field
            id="learner-name"
            label="Nom sur le certificat"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
          <Field
            id="learner-email"
            label="E-mail pour le lien du PDF, facultatif"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          {error && (
            <p className="text-revoked" role="alert">
              {error}{" "}
              {error.includes("Repassez l'examen") && (
                <ButtonLink href="/examen" className="underline">
                  Repasser l&apos;examen
                </ButtonLink>
              )}{" "}
              <button type="button" className="underline" onClick={() => setError(null)}>
                Réessayer
              </button>
            </p>
          )}
          <Button
            type="submit"
            variant="accent"
            className="w-full sm:w-auto"
            disabled={Boolean(busy) || !quote}
          >
            {busy ? (
              <>
                <Loader2 className="allow-motion h-4 w-4 animate-spin" />
                {busy}
              </>
            ) : (
              "Payer et établir"
            )}
          </Button>
        </form>
      </div>
      <Modal
        open={confirm}
        title="Confirmer le paiement"
        onClose={() => setConfirm(false)}
      >
        <p>
          {name.trim() || "Votre nom"}, score {stored.score} sur{" "}
          {stored.totalQuestions}.{" "}
          {quote ? `${quote.amountSol.toFixed(4)} SOL` : "5 $ en SOL"}, payés
          depuis {shortenAddress(publicKey.toBase58())}.
        </p>
        <p className="mt-3 text-[15px]">
          Vous signez le résumé, puis le wallet envoie le paiement. Sans
          confirmation, aucun certificat n&apos;est établi.
        </p>
        <Button variant="accent" className="mt-6 w-full" onClick={pay}>
          Payer et établir
        </Button>
      </Modal>
    </div>
  );
}
