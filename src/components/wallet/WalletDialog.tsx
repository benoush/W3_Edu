"use client";

import { WalletReadyState, type WalletName } from "@solana/wallet-adapter-base";
import { useWallet } from "@solana/wallet-adapter-react";
import { ArrowRight, Check, Loader2, LockKeyhole, Wallet } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Modal } from "../ui/Modal";

export function WalletDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { wallets, select, connect, connecting, connected, wallet } = useWallet();
  const [error, setError] = useState<string | null>(null);
  const attempted = useRef<string | null>(null);

  useEffect(() => {
    if (connected && open) onClose();
  }, [connected, open, onClose]);

  useEffect(() => {
    if (!open || !wallet || connected || connecting) return;
    if (attempted.current !== wallet.adapter.name) return;
    connect().catch(() => {
      setError("La connexion a été refusée dans le wallet.");
    });
  }, [open, wallet, connected, connecting, connect]);

  const choose = (name: WalletName) => {
    setError(null);
    const found = wallets.find((item) => item.adapter.name === name);
    if (!found || found.readyState === WalletReadyState.NotDetected) {
      setError("Wallet non trouvé. Installez-le, puis revenez.");
      return;
    }
    attempted.current = name;
    select(name);
  };

  const seen = new Set<string>();
  const list = wallets.filter((item) => {
    if (seen.has(item.adapter.name)) return false;
    seen.add(item.adapter.name);
    return true;
  });

  return (
    <Modal open={open} title="Continuer avec un wallet" onClose={onClose}>
      <div className="mb-5 flex gap-3 rounded-2xl bg-sage/10 p-4 text-sm text-ink/75">
        <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-sage-deep" aria-hidden />
        <p>
          Connectez votre wallet pour continuer. Vous gardez vos clés : nous ne
          demandons jamais votre phrase secrète.
        </p>
      </div>
      <ul className="space-y-2.5">
        {list.length === 0 && (
          <li className="flex items-center gap-3 rounded-2xl border border-stone bg-paper p-4 text-sm text-ink/70">
            <Wallet className="h-5 w-5 shrink-0 text-sage-deep" aria-hidden />
            Aucun wallet Solana détecté dans ce navigateur.
          </li>
        )}
        {list.map((item) => (
          <li key={item.adapter.name}>
            <button
              type="button"
              onClick={() => choose(item.adapter.name)}
              className="group flex min-h-[68px] w-full items-center justify-between gap-3 rounded-2xl border border-stone bg-white px-4 py-3 text-left transition hover:border-sage hover:bg-sage/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              <span className="flex min-w-0 items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-paper text-sage-deep transition group-hover:bg-sage/15">
                  <Wallet className="h-5 w-5" aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{item.adapter.name}</span>
                  <span className="block text-xs text-ink/55">
                    {item.readyState === WalletReadyState.Installed
                      ? "Prêt à se connecter"
                      : "Non détecté"}
                  </span>
                </span>
              </span>
              <span
                className={`flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                  item.readyState === WalletReadyState.Installed
                    ? "bg-sage/15 text-ink"
                    : "bg-paper text-ink/55"
                }`}
              >
                {item.readyState === WalletReadyState.Installed ? (
                  <Check className="h-3.5 w-3.5" aria-hidden />
                ) : null}
                {item.readyState === WalletReadyState.Installed ? "Détecté" : "Choisir"}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </span>
            </button>
          </li>
        ))}
      </ul>
      {connecting && (
        <p className="mt-4 flex items-center gap-2 rounded-xl bg-paper p-3 text-sm text-ink/70">
          <Loader2 className="allow-motion h-4 w-4 animate-spin text-sage-deep" />
          En attente de votre wallet
        </p>
      )}
      {error && (
        <p className="mt-4 rounded-xl border border-revoked/20 bg-revoked-soft p-3 text-sm text-revoked" role="alert">
          {error}
        </p>
      )}
    </Modal>
  );
}

export function WalletGuide({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Modal open={open} title="Créer un wallet" onClose={onClose}>
      <ol className="list-decimal space-y-3 pl-5">
        <li>
          Installez Phantom, Solflare ou Backpack, depuis le site officiel de
          l&apos;application.
        </li>
        <li>
          Notez la phrase secrète sur papier, hors ligne. Ne la partagez avec
          personne, y compris cette plateforme.
        </li>
        <li>Revenez ici et choisissez « Continuer avec un wallet ».</li>
      </ol>
    </Modal>
  );
}
