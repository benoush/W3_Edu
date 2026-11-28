"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useWallet } from "@solana/wallet-adapter-react";
import {
  Connection,
  PublicKey,
  SystemProgram,
  Transaction,
  TransactionInstruction,
  clusterApiUrl,
} from "@solana/web3.js";
import bs58 from "bs58";
import { ArrowLeft, ArrowRight, Lock, ShieldCheck } from "lucide-react";
import { Button, ButtonLink } from "./ui/Button";
import { WalletConnectGate } from "./WalletConnectGate";

interface Quote {
  lamports: number;
  amountUsd: number;
  amountSol: number;
  treasuryAddress: string;
  solUsd: number;
}

interface BookStatus {
  priceUsd: number;
  quote: Quote;
  hasPdf: boolean;
  unlocked: boolean;
  unlockedAt: string | null;
}

const MEMO_PROGRAM_ID = new PublicKey(
  "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr"
);

const connection = new Connection(
  process.env.NEXT_PUBLIC_SOLANA_RPC_URL || clusterApiUrl("devnet"),
  "confirmed"
);

function ProtectedReader({ status }: { status: BookStatus }) {
  const { publicKey } = useWallet();
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/book/meta", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) {
          const data = (await response.json().catch(() => null)) as
            | { error?: string }
            | null;
          throw new Error(data?.error || "Métadonnées indisponibles.");
        }
        return response.json() as Promise<{ pageCount: number }>;
      })
      .then((data) => {
        if (active) setPageCount(data.pageCount);
      })
      .catch((err: Error) => active && setError(err.message));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const block = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && ["p", "s"].includes(event.key.toLowerCase())) {
        event.preventDefault();
      }
    };
    window.addEventListener("keydown", block);
    return () => window.removeEventListener("keydown", block);
  }, []);

  const pageLabel = useMemo(
    () => (pageCount ? `${page} / ${pageCount}` : `Page ${page}`),
    [page, pageCount]
  );

  return (
    <div
      className="book-protected min-h-screen bg-paper pb-16"
      onContextMenu={(event) => event.preventDefault()}
      onCopy={(event) => event.preventDefault()}
      onCut={(event) => event.preventDefault()}
      onDragStart={(event) => event.preventDefault()}
    >
      <header className="sticky top-0 z-30 border-b border-stone bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1400px] items-center gap-4 px-5 py-4 sm:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[14px] text-ink/70 hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour
          </Link>
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-[17px] font-semibold">
              3W, UN BITCOIN
            </p>
            <p className="text-[12px] text-ink/60">Lecture protégée · Solana Devnet</p>
          </div>
          <span className="rounded-full border border-sage/30 bg-sage/10 px-3 py-1 text-[12px] font-medium">
            {pageLabel}
          </span>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1400px] gap-8 px-5 py-8 sm:px-8 lg:grid-cols-[260px_minmax(0,1fr)_260px]">
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <p className="text-[12px] font-semibold tracking-[0.12em] text-ink/50">
            SOMMAIRE
          </p>
          <div className="mt-4 grid grid-cols-4 gap-2 lg:grid-cols-1">
            {Array.from({ length: pageCount ?? 1 }, (_, index) => index + 1).map(
              (number) => (
                <button
                  key={number}
                  type="button"
                  onClick={() => setPage(number)}
                  className={`h-10 rounded-full border text-[13px] transition ${
                    number === page
                      ? "border-sage bg-sage text-ink"
                      : "border-stone bg-white text-ink/70 hover:border-sage"
                  }`}
                >
                  {number}
                </button>
              )
            )}
          </div>
        </aside>

        <section>
          {error && <p className="mb-4 text-revoked">{error}</p>}
          <div className="overflow-hidden rounded-2xl border border-stone bg-white shadow-[0_18px_48px_rgba(16,26,20,0.07)]">
            {/* La source PDF n'est jamais exposée : seule la page rendue est servie. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={page}
              src={`/api/book/page/${page}`}
              alt={`Page ${page} du livre 3W, UN BITCOIN`}
              className="block h-auto w-full select-none"
              draggable={false}
            />
          </div>
          <div className="mt-5 flex items-center justify-between gap-3">
            <Button
              variant="secondary"
              disabled={page <= 1}
              onClick={() => setPage((value) => Math.max(1, value - 1))}
            >
              <ArrowLeft className="h-4 w-4" />
              Précédent
            </Button>
            <Button
              disabled={pageCount != null && page >= pageCount}
              onClick={() => setPage((value) => value + 1)}
            >
              Suivant
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </section>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-2xl border border-stone bg-white p-5">
            <p className="flex items-center gap-2 font-medium text-sage-deep">
              <ShieldCheck className="h-4 w-4" />
              Accès débloqué
            </p>
            <p className="mt-3 break-all text-[13px] text-ink/70">
              {publicKey?.toBase58()}
            </p>
            <p className="mt-4 text-[13px] leading-relaxed text-ink/60">
              Chaque page porte un filigrane lié à ce wallet. Le fichier PDF n’est
              jamais téléchargé ni affiché directement.
            </p>
            <p className="mt-3 text-[12px] leading-relaxed text-ink/50">
              Aucun lecteur web ne peut empêcher une capture d’écran ou un
              enregistrement externe. Le filigrane permet d’identifier la fuite.
            </p>
            {status.unlockedAt && (
              <p className="mt-4 text-[12px] text-ink/50">
                Depuis le {status.unlockedAt.slice(0, 10)}
              </p>
            )}
            <ButtonLink href="/examen" className="mt-5 w-full">
              Passer à l’examen
            </ButtonLink>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Paywall({ status, onUnlocked }: { status: BookStatus; onUnlocked: () => void }) {
  const { publicKey, signMessage, sendTransaction } = useWallet();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pay = async () => {
    if (!publicKey || !signMessage || !sendTransaction || !status.hasPdf) return;
    setBusy(true);
    setError(null);
    try {
      const wallet = publicKey.toBase58();
      const nonce = crypto.randomUUID();
      const signedMessage = new TextEncoder().encode(
        `3W-LIVRE:${wallet}:${nonce}`
      );
      const walletSignature = await signMessage(signedMessage);
      if (!walletSignature) throw new Error("Signature refusée.");

      const memo = `3W-BOOK:${wallet}:${nonce}`;
      const transaction = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: publicKey,
          toPubkey: new PublicKey(status.quote.treasuryAddress),
          lamports: status.quote.lamports,
        }),
        new TransactionInstruction({
          programId: MEMO_PROGRAM_ID,
          keys: [],
          data: new TextEncoder().encode(memo) as unknown as Buffer,
        })
      );
      transaction.feePayer = publicKey;
      const { blockhash, lastValidBlockHeight } =
        await connection.getLatestBlockhash("confirmed");
      transaction.recentBlockhash = blockhash;

      const txSignature = await sendTransaction(transaction, connection, {
        preflightCommitment: "confirmed",
      });
      const confirmation = await connection.confirmTransaction(
        { signature: txSignature, blockhash, lastValidBlockHeight },
        "confirmed"
      );
      if (confirmation.value.err) throw new Error("Transaction non confirmée.");

      const response = await fetch("/api/book/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          walletAddress: wallet,
          walletSignature: bs58.encode(walletSignature),
          txSignature,
          nonce,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Déblocage impossible.");
      onUnlocked();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Paiement impossible.");
    } finally {
      setBusy(false);
    }
  };

  const restore = async () => {
    if (!publicKey || !signMessage) return;
    setBusy(true);
    setError(null);
    try {
      const wallet = publicKey.toBase58();
      const nonce = crypto.randomUUID();
      const signature = await signMessage(
        new TextEncoder().encode(`3W-RESTORE:${wallet}:${nonce}`)
      );
      if (!signature) throw new Error("Signature refusée.");
      const response = await fetch("/api/book/restore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          walletAddress: wallet,
          walletSignature: bs58.encode(signature),
          nonce,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Récupération impossible.");
      onUnlocked();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Récupération impossible.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
      <div className="rounded-[2rem] border border-stone bg-white p-6 shadow-[0_18px_48px_rgba(16,26,20,0.07)] sm:p-10">
        <div className="flex items-center gap-2 text-[12px] font-semibold tracking-[0.12em] text-ink/50">
          <Lock className="h-4 w-4" />
          LIVRE · ACCÈS PAYANT
        </div>
        <h1 className="mt-5 max-w-[18ch] font-display text-4xl font-semibold sm:text-5xl">
          3W, UN BITCOIN
        </h1>
        <p className="mt-5 max-w-[62ch] text-ink/70">
          Le livre se débloque à partir de 5 dollars en SOL sur Solana Devnet.
          Le paiement est vérifié on-chain avant l’ouverture du lecteur.
        </p>

        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          <div>
            <p className="text-[13px] text-ink/55">Prix</p>
            <p className="mt-1 font-display text-2xl font-semibold">5 USD</p>
          </div>
          <div>
            <p className="text-[13px] text-ink/55">Montant</p>
            <p className="mt-1 font-display text-2xl font-semibold">
              {status.quote.amountSol} SOL
            </p>
          </div>
          <div>
            <p className="text-[13px] text-ink/55">Réseau</p>
            <p className="mt-1 font-display text-2xl font-semibold">Devnet</p>
          </div>
        </div>

        {!status.hasPdf && (
          <p className="mt-6 rounded-2xl border border-amber/40 bg-amber-soft p-4 text-[14px]">
            Le PDF n’est pas encore déposé. L’administrateur peut l’importer
            depuis le panneau « Livre » de l’administration.
          </p>
        )}
        {error && <p className="mt-6 text-revoked">{error}</p>}

        <div className="mt-8 flex flex-wrap gap-3">
          <Button variant="accent" disabled={busy || !status.hasPdf} onClick={() => void pay()}>
            {busy ? "Paiement en cours…" : "Débloquer le livre"}
          </Button>
          <Button
            variant="secondary"
            disabled={busy || !publicKey || !signMessage}
            onClick={() => void restore()}
          >
            J’ai déjà payé
          </Button>
          <ButtonLink href="/examen" variant="secondary">
            Voir l’examen
          </ButtonLink>
        </div>
        <p className="mt-3 text-[12px] text-ink/50">
          Paiement déjà effectué mais accès perdu ? Récupérez-le avec le même wallet.
        </p>
        <p className="mt-5 text-[13px] leading-relaxed text-ink/55">
          Aucune phrase secrète n’est demandée. Le wallet affiche la transaction
          avant signature. Le certificat reste un parcours séparé, également à
          5 dollars, délivré seulement après 9 bonnes réponses sur 10.
        </p>
      </div>
    </div>
  );
}

function BookExperience() {
  const { publicKey } = useWallet();
  const [status, setStatus] = useState<BookStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!publicKey) return;
    try {
      const response = await fetch(
        `/api/book/status?wallet=${encodeURIComponent(publicKey.toBase58())}`,
        { cache: "no-store" }
      );
      if (!response.ok) throw new Error("Statut indisponible.");
      setStatus((await response.json()) as BookStatus);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lecture impossible.");
    }
  }, [publicKey]);

  useEffect(() => {
    void load();
  }, [load]);

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20 text-center text-revoked">
        {error}
      </div>
    );
  }
  if (!status) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20 text-center text-ink/55">
        Vérification de l’accès…
      </div>
    );
  }
  if (status.unlocked && status.hasPdf) {
    return <ProtectedReader status={status} />;
  }
  return <Paywall status={status} onUnlocked={() => void load()} />;
}

export function PaidBookReader() {
  return (
    <WalletConnectGate sectionName="au livre 3W, UN BITCOIN">
      <BookExperience />
    </WalletConnectGate>
  );
}
