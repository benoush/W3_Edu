"use client";

import { usePathname } from "next/navigation";
import { useWallet } from "@solana/wallet-adapter-react";
import { useCallback, useMemo, useState } from "react";
import { Footer } from "./shell/Footer";
import { Navbar } from "./shell/Navbar";
import { WalletUiProvider } from "./shell/wallet-ui";
import { WalletDialog, WalletGuide } from "./wallet/WalletDialog";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { connected } = useWallet();
  const [walletOpen, setWalletOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  const mode = useMemo(() => {
    if (pathname.startsWith("/admin")) return "admin" as const;
    if (pathname.startsWith("/livre")) return "book" as const;
    if (pathname === "/quiz" || pathname === "/examen") return "focus" as const;
    if (pathname === "/" && !connected) return "connect" as const;
    if (pathname === "/verifier") return "full" as const;
    return "full" as const;
  }, [pathname, connected]);

  const openWallet = useCallback(() => setWalletOpen(true), []);
  const openGuide = useCallback(() => setGuideOpen(true), []);

  return (
    <WalletUiProvider value={{ openWallet, openGuide }}>
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[80] focus:rounded-full focus:bg-paper focus:px-4 focus:py-2"
      >
        Aller au contenu
      </a>
      {mode !== "book" && mode !== "admin" && <Navbar mode={mode} />}
      <main
        id="contenu"
        className={
          mode === "book" || mode === "admin"
            ? "min-h-screen"
            : "min-h-screen pt-24"
        }
      >
        {mode === "book" || mode === "admin" ? (
          children
        ) : (
          <div className="mx-auto w-full max-w-[1440px] px-5 md:px-8 lg:px-12">
            {children}
          </div>
        )}
      </main>
      {mode !== "focus" && mode !== "book" && mode !== "admin" && <Footer />}
      <WalletDialog open={walletOpen} onClose={() => setWalletOpen(false)} />
      <WalletGuide open={guideOpen} onClose={() => setGuideOpen(false)} />
    </WalletUiProvider>
  );
}
