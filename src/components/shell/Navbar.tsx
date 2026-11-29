"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useWallet } from "@solana/wallet-adapter-react";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { shortenAddress } from "@/lib/format";
import { useWalletUi } from "./wallet-ui";

const LINKS = [
  { href: "/", label: "Parcours" },
  { href: "/livre", label: "Livre" },
  { href: "/lecons", label: "Leçons" },
  { href: "/entreprises", label: "Entreprises" },
  { href: "/verifier", label: "CERTIFICAT" },
];

export function Navbar({
  mode,
}: {
  mode: "connect" | "focus" | "full";
}) {
  const pathname = usePathname();
  const { connected, publicKey, disconnect } = useWallet();
  const { openWallet } = useWalletUi();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setCompact(y > last && y > 80);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setMenu(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const active = (href: string) =>
    href === "/"
      ? pathname === "/" || pathname === "/quiz" || pathname === "/resultat"
      : pathname.startsWith(href);

  const address = shortenAddress(publicKey?.toBase58());

  return (
    <>
      <header
        className={`no-print fixed top-4 left-1/2 z-50 flex h-16 -translate-x-1/2 items-center border border-stone bg-paper/85 px-2 shadow-[0_4px_16px_rgba(16,26,20,0.06)] backdrop-blur-[12px] transition-[width,max-width] duration-200 ${
          compact && mode === "full"
            ? "w-[min(420px,calc(100%-32px))] rounded-full"
            : "w-[min(1280px,calc(100%-32px))] rounded-full"
        }`}
      >
        <Link
          href="/"
          className="shrink-0 px-4 font-display text-lg font-semibold tracking-normal"
        >
          3W
        </Link>

        {mode === "full" && !compact && (
          <nav className="mx-auto hidden items-center gap-1 lg:flex" aria-label="Parcours">
            {LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-3 py-2 text-[15px] font-medium ${
                  active(item.href) ? "bg-stone" : ""
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}

        {mode === "connect" && (
          <Link href="/verifier" className="ml-auto mr-2 rounded-full px-3 py-2 text-[15px]">
            CERTIFICAT
          </Link>
        )}

        <div className={`${mode === "connect" ? "" : "ml-auto"} flex items-center gap-2`}>
          {mode === "focus" ? (
            <Link href="/" className="mr-2 rounded-full px-4 py-2 text-[15px]">
              Quitter
            </Link>
          ) : mode === "connect" ? null : connected ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenu((v) => !v)}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-sage px-5 text-[15px] font-medium text-ink"
              >
                <span className="h-2 w-2 rounded-full bg-ink" aria-hidden />
                {address}
              </button>
              {menu && (
                <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-stone bg-paper p-2 shadow-[0_4px_16px_rgba(16,26,20,0.06)]">
                  <Link href="/" className="block rounded-xl px-3 py-2" onClick={() => setMenu(false)}>
                    Mon parcours
                  </Link>
                  <Link href="/certificats" className="block rounded-xl px-3 py-2" onClick={() => setMenu(false)}>
                    Mes certificats
                  </Link>
                  <button
                    type="button"
                    className="block w-full rounded-xl px-3 py-2 text-left"
                    onClick={() => {
                      setMenu(false);
                      disconnect().catch(() => {});
                    }}
                  >
                    Se déconnecter
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={openWallet}
              className="hidden h-12 items-center rounded-full bg-sage px-6 text-[15px] font-medium text-ink lg:inline-flex"
            >
              Entrer
            </button>
          )}

          {mode === "full" && (
            <button
              type="button"
              className="grid h-12 w-12 place-items-center rounded-full border border-stone lg:hidden"
              aria-expanded={open}
              aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          )}
        </div>
      </header>

      {open && mode === "full" && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-ink/30"
            aria-label="Fermer le menu"
            onClick={() => setOpen(false)}
          />
          <div className="absolute top-4 right-4 left-4 rounded-3xl border border-stone bg-paper p-4 shadow-[0_4px_16px_rgba(16,26,20,0.06)]">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-display text-lg font-semibold">3W</span>
              <button
                type="button"
                className="grid h-10 w-10 place-items-center rounded-full border border-stone"
                onClick={() => setOpen(false)}
                aria-label="Fermer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="flex flex-col" aria-label="Parcours">
              {LINKS.map((item) => (
                <Link key={item.href} href={item.href} className="rounded-xl px-3 py-3">
                  {item.label}
                </Link>
              ))}
            </nav>
            {!connected && (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  openWallet();
                }}
                className="mt-3 h-12 w-full rounded-full bg-sage text-[15px] font-medium text-ink"
              >
                Entrer
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
