"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { clusterApiUrl } from "@solana/web3.js";
import { WalletAdapterNetwork } from "@solana/wallet-adapter-base";
import {
  ConnectionProvider,
  WalletProvider,
  useWallet,
} from "@solana/wallet-adapter-react";
import { WalletModalProvider } from "@solana/wallet-adapter-react-ui";
import { PhantomWalletAdapter } from "@solana/wallet-adapter-phantom";
import "@solana/wallet-adapter-react-ui/styles.css";

export type PlatformRole = "apprenant" | "formateur";

interface PlatformContextValue {
  role: PlatformRole;
  setRole: (role: PlatformRole) => void;
  readChapters: string[];
  markChapterRead: (chapterId: string) => void;
  markBookCompleted: (allChapterIds: string[]) => void;
  isBookCompleted: boolean;
}

const PlatformContext = createContext<PlatformContextValue>({
  role: "apprenant",
  setRole: () => {},
  readChapters: [],
  markChapterRead: () => {},
  markBookCompleted: () => {},
  isBookCompleted: false,
});

export function usePlatform() {
  return useContext(PlatformContext);
}

function PlatformStateProvider({ children }: { children: React.ReactNode }) {
  const { publicKey } = useWallet();
  const [role, setRoleState] = useState<PlatformRole>("apprenant");
  const [readChapters, setReadChapters] = useState<string[]>([]);

  const walletKey = publicKey?.toBase58() || "guest";

  useEffect(() => {
    try {
      const savedRole = localStorage.getItem("3w_platform_role");
      if (savedRole === "apprenant" || savedRole === "formateur") {
        setRoleState(savedRole);
      }
      const savedChapters = localStorage.getItem(`3w_book_read_${walletKey}`);
      if (savedChapters) {
        const parsed = JSON.parse(savedChapters);
        if (Array.isArray(parsed)) setReadChapters(parsed);
      } else {
        setReadChapters([]);
      }
    } catch {
      // Ignore storage errors
    }
  }, [walletKey]);

  const setRole = useCallback((next: PlatformRole) => {
    setRoleState(next);
    try {
      localStorage.setItem("3w_platform_role", next);
    } catch {
      // ignore
    }
  }, []);

  const markChapterRead = useCallback(
    (chapterId: string) => {
      setReadChapters((prev) => {
        if (prev.includes(chapterId)) return prev;
        const next = [...prev, chapterId];
        try {
          localStorage.setItem(
            `3w_book_read_${walletKey}`,
            JSON.stringify(next)
          );
        } catch {
          // ignore
        }
        return next;
      });
    },
    [walletKey]
  );

  const markBookCompleted = useCallback(
    (allChapterIds: string[]) => {
      setReadChapters(allChapterIds);
      try {
        localStorage.setItem(
          `3w_book_read_${walletKey}`,
          JSON.stringify(allChapterIds)
        );
      } catch {
        // ignore
      }
    },
    [walletKey]
  );

  const isBookCompleted = readChapters.length >= 7;

  return (
    <PlatformContext.Provider
      value={{
        role,
        setRole,
        readChapters,
        markChapterRead,
        markBookCompleted,
        isBookCompleted,
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
}

interface SolanaWalletProviderProps {
  children: React.ReactNode;
}

export function SolanaWalletProvider({ children }: SolanaWalletProviderProps) {
  const network = WalletAdapterNetwork.Devnet;

  const endpoint = useMemo(
    () => process.env.NEXT_PUBLIC_SOLANA_RPC_URL || clusterApiUrl(network),
    [network]
  );

  // Phantom explicite + auto-détection Wallet Standard (Solflare, Backpack et autres wallets Solana)
  const wallets = useMemo(() => [new PhantomWalletAdapter()], []);

  return (
    <ConnectionProvider
      endpoint={endpoint}
      config={{ commitment: "confirmed" }}
    >
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          <PlatformStateProvider>{children}</PlatformStateProvider>
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}
