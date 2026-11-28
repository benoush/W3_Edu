"use client";

import { usePathname } from "next/navigation";
<<<<<<< HEAD
import { LAMPORTS_PER_SOL } from "@solana/web3.js";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import {
  Award,
  BookOpen,
  Building2,
  Coins,
  Compass,
  GraduationCap,
  Layers,
  Loader2,
  Languages,
  Moon,
  RefreshCw,
  ShieldCheck,
  Sun,
  User,
  Users,
} from "lucide-react";
import { usePlatform } from "./SolanaWalletProvider";
import { useAppPreferences } from "./AppPreferences";
import { translate } from "@/lib/i18n";

const WalletMultiButton = dynamic(
  async () =>
    (await import("@solana/wallet-adapter-react-ui")).WalletMultiButton,
  { ssr: false }
);

const NAV_ITEMS = [
  { href: "/", label: "Orientation", icon: Compass },
  { href: "/livre", label: "Livre 3W", icon: BookOpen },
  { href: "/formation-defi", label: "Leçons DeFi", icon: Layers },
  { href: "/certificats", label: "Certificats", icon: Award },
  { href: "/entreprises", label: "Entreprises", icon: Building2 },
  { href: "/verifier", label: "Vérifier", icon: ShieldCheck },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { connection } = useConnection();
  const { publicKey, connected } = useWallet();
  const { role, setRole } = usePlatform();
  const { language, setLanguage, theme, setTheme } = useAppPreferences();
  const t = (text: string) => translate(text, language);
=======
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
>>>>>>> 115bf99c70f6405efa0da4b7a328a1b877713476

  const mode = useMemo(() => {
    if (pathname.startsWith("/livre")) return "book" as const;
    if (pathname === "/quiz" || pathname === "/examen") return "focus" as const;
    if (pathname === "/" && !connected) return "connect" as const;
    if (pathname === "/verifier") return "full" as const;
    return "full" as const;
  }, [pathname, connected]);

  const openWallet = useCallback(() => setWalletOpen(true), []);
  const openGuide = useCallback(() => setGuideOpen(true), []);

  return (
<<<<<<< HEAD
    <div className="min-h-screen flex flex-col">
      <header className="no-print border-b border-slate-800/80 bg-slate-950/75 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-purple-500/20">
              <GraduationCap className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm sm:text-base tracking-tight text-white group-hover:text-emerald-300 transition">
                  {t("3W Plateforme Édu")}
                </span>
                <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  SOLANA DEVNET
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                {t("Orientation Web3 • 3W, UN BITCOIN • Certificats Solana")}
              </p>
            </div>
          </Link>

          <nav className="flex items-center gap-1 overflow-x-auto max-w-full py-0.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                    active
                      ? "bg-purple-500/20 text-white border border-purple-500/40"
                      : "text-slate-300 hover:text-white hover:bg-slate-800/70"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {t(item.label)}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLanguage(language === "fr" ? "en" : "fr")}
              aria-label={t("Changer la langue")}
              title={language === "fr" ? t("Passer en anglais") : t("Passer en français")}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-700 px-3 text-xs font-semibold text-slate-200 transition hover:bg-slate-800"
            >
              <Languages className="h-4 w-4" />
              {language.toUpperCase()}
            </button>
            <button
              type="button"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label={t(theme === "dark" ? "Passer en mode clair" : "Passer en mode sombre")}
              title={t(theme === "dark" ? "Mode clair" : "Mode sombre")}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 text-slate-200 transition hover:bg-slate-800"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
            <WalletMultiButton />
          </div>
        </div>

        {/* Barre compacte de session quand le wallet est connecté */}
        {connected && publicKey && (
          <div className="border-t border-slate-800/70 bg-slate-900/50">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center rounded-lg border border-slate-700/80 bg-slate-950/70 p-0.5">
                  <button
                    type="button"
                    onClick={() => setRole("apprenant")}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-medium transition cursor-pointer ${
                      role === "apprenant"
                        ? "bg-emerald-500/20 text-emerald-200"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <User className="w-3 h-3" />
                    {t("Apprenant")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole("formateur")}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-medium transition cursor-pointer ${
                      role === "formateur"
                        ? "bg-purple-500/25 text-purple-200"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <Users className="w-3 h-3" />
                    {t("Formateur d'école")}
                  </button>
                </div>

                <div className="flex items-center gap-1.5 text-slate-300 font-mono">
                  <Coins className="w-3.5 h-3.5 text-emerald-400" />
                  <span>
                    {balanceSol === null
                      ? "—"
                      : `${balanceSol.toFixed(4)} SOL`}
                  </span>
                  <button
                    type="button"
                    onClick={refreshBalance}
                    disabled={loadingBalance}
                    title={t("Actualiser le solde Devnet")}
                    className="text-slate-400 hover:text-white cursor-pointer"
                  >
                    <RefreshCw
                      className={`w-3 h-3 ${loadingBalance ? "animate-spin" : ""}`}
                    />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {airdropNotice && (
                  <span className="text-emerald-300 hidden sm:inline">
                    {t(airdropNotice)}
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleAirdrop}
                  disabled={airdropping}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-semibold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 transition disabled:opacity-50 cursor-pointer"
                >
                  {airdropping ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Coins className="w-3 h-3" />
                  )}
                  {t("Airdrop 1 SOL (Devnet)")}
                </button>
              </div>
            </div>
=======
    <WalletUiProvider value={{ openWallet, openGuide }}>
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[80] focus:rounded-full focus:bg-paper focus:px-4 focus:py-2"
      >
        Aller au contenu
      </a>
      {mode !== "book" && <Navbar mode={mode} />}
      <main
        id="contenu"
        className={mode === "book" ? "min-h-screen" : "min-h-screen pt-24"}
      >
        {mode === "book" ? (
          children
        ) : (
          <div className="mx-auto w-full max-w-[1120px] px-5 md:px-8 lg:px-12">
            {children}
>>>>>>> 115bf99c70f6405efa0da4b7a328a1b877713476
          </div>
        )}
      </main>
<<<<<<< HEAD

      <footer className="no-print border-t border-slate-800/80 bg-slate-950/60 mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <div className="space-y-1">
            <p className="text-slate-200 font-semibold">
              {t("Plateforme d’orientation Web3 & Certificats Solana — Autour de « 3W, UN BITCOIN » (AGODO Koffi Vergès)")}
            </p>
            <p>
              {t("Contenu éducatif uniquement — pas un conseil en investissement. Les certificats Solana ne sont pas des diplômes d’État ; leur authenticité se vérifie sur")}{" "}
              <Link
                href="/verifier"
                className="text-emerald-300 hover:underline"
              >
                /verifier
              </Link>
              .
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link href="/verifier" className="hover:text-white transition">
              {t("Vérifier un certificat")}
            </Link>
            <Link href="/entreprises" className="hover:text-white transition">
              {t("Consultation entreprises")}
            </Link>
            <a
              href="https://www.3wunbitcoin.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition"
            >
              3wunbitcoin.com
            </a>
          </div>
        </div>
      </footer>
    </div>
=======
      {mode !== "focus" && mode !== "book" && <Footer />}
      <WalletDialog open={walletOpen} onClose={() => setWalletOpen(false)} />
      <WalletGuide open={guideOpen} onClose={() => setGuideOpen(false)} />
    </WalletUiProvider>
>>>>>>> 115bf99c70f6405efa0da4b7a328a1b877713476
  );
}
