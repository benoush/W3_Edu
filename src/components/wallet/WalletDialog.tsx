"use client";

import { WalletReadyState, type WalletName } from "@solana/wallet-adapter-base";
import { useWallet } from "@solana/wallet-adapter-react";
import { Loader2 } from "lucide-react";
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
      <p className="mb-4 text-[15px]">
        Un wallet est l&apos;application qui garde vos clés. La plateforme demande
        de le connecter, puis de signer. Elle ne demande jamais la phrase secrète.
      </p>
      <ul className="space-y-2">
        {list.length === 0 && (
          <li className="text-[15px]">Aucun wallet Solana détecté dans ce navigateur.</li>
        )}
        {list.map((item) => (
          <li key={item.adapter.name}>
            <button
              type="button"
              onClick={() => choose(item.adapter.name)}
              className="flex h-12 w-full items-center justify-between rounded-full border border-stone px-5 text-left transition duration-150 hover:border-ink"
            >
              <span>{item.adapter.name}</span>
              <span className="text-[13px] text-ink/70">
                {item.readyState === WalletReadyState.Installed
                  ? "Détecté"
                  : "Non trouvé"}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {connecting && (
        <p className="mt-4 flex items-center gap-2 text-[15px]">
          <Loader2 className="allow-motion h-4 w-4 animate-spin" />
          En attente de votre wallet
        </p>
      )}
      {error && (
        <p className="mt-4 text-[15px] text-revoked" role="alert">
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
