"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useWallet } from "@solana/wallet-adapter-react";
import { ChevronDown } from "lucide-react";
import type { CourseCatalogueData } from "@/lib/content-loader";
import { BOOK_CHAPTERS } from "@/lib/book-content";
import { usePlatform } from "./SolanaWalletProvider";
<<<<<<< HEAD
import { WalletConnectGate } from "./WalletConnectGate";
import { useAppPreferences } from "./AppPreferences";
import { translate } from "@/lib/i18n";
=======
import { useWalletUi } from "./shell/wallet-ui";
import { Button } from "./ui/Button";
import { ProgressBar } from "./ui/ProgressBar";
>>>>>>> 115bf99c70f6405efa0da4b7a328a1b877713476

const RENVOIS: Record<string, { index: number; label: string }[]> = {
  "ch-1-3": [{ index: 2, label: "Wallet, clés et signature" }],
  "ch-4": [{ index: 2, label: "Wallet, clés et signature" }],
  "ch-5-7": [{ index: 3, label: "Risques de la finance décentralisée" }],
  "ch-8": [{ index: 5, label: "Signaux d'alerte et arnaques" }],
  "ch-9": [{ index: 6, label: "Check-lists avant chaque geste" }],
  "ch-10-12": [{ index: 2, label: "Connecter, approuver, signer" }],
  "ch-13": [{ index: 0, label: "Revenir au registre partagé" }],
};

export function BookReader({
  bookMeta,
}: {
  bookMeta: CourseCatalogueData["livre_3w_un_bitcoin"];
<<<<<<< HEAD
}

export function BookReader({ bookMeta }: BookReaderProps) {
  const { language } = useAppPreferences();
  const t = (text: string) => translate(text, language);
  const { readChapters, markChapterRead, markBookCompleted, isBookCompleted } =
    usePlatform();
=======
}) {
  const { connected } = useWallet();
  const { openWallet } = useWalletUi();
  const router = useRouter();
  const { readChapters, markChapterRead, isBookCompleted } = usePlatform();
>>>>>>> 115bf99c70f6405efa0da4b7a328a1b877713476
  const [activeIndex, setActiveIndex] = useState(0);
  const [tocOpen, setTocOpen] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const chapter = BOOK_CHAPTERS[activeIndex];
  const total = BOOK_CHAPTERS.length;
  const read = chapter ? readChapters.includes(chapter.id) : false;

  useEffect(() => {
    const node = endRef.current;
    if (!connected || !node || !chapter) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          markChapterRead(chapter.id);
        }
      },
      { threshold: 0.8 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [chapter, connected, markChapterRead]);

  const preview = !connected;
  const atEnd = !preview && activeIndex === total - 1;
  const unread = BOOK_CHAPTERS.filter((item) => !readChapters.includes(item.id));

  return (
<<<<<<< HEAD
    <WalletConnectGate sectionName="la lecture de 3W, UN BITCOIN">
      <div className="space-y-8">
        {/* En-tête du livre */}
        <section className="rounded-3xl border border-slate-800 bg-slate-900/75 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-amber-300 bg-amber-500/10 border border-amber-500/30 px-3 py-1 rounded-full">
              <Lock className="w-3.5 h-3.5" />
              {t("Lecture seule intégrée • Aucun téléchargement ni impression")}
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
              {t(bookMeta.titre)}
            </h1>
            <p className="text-sm sm:text-base text-slate-300">
              {t(bookMeta.sous_titre)} — <strong>{bookMeta.auteur}</strong> (
              {bookMeta.annee}, ISBN {bookMeta.isbn})
            </p>
            <p className="text-xs text-slate-400 leading-relaxed">
              {t(bookMeta.acces.raison)} {t(bookMeta.avertissement)}
            </p>
          </div>

          <div className="flex flex-col gap-2.5 shrink-0 min-w-[230px]">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">{t("Progression lecture")}</span>
                <span className="font-mono font-bold text-emerald-300">
                  {readChapters.length}/{BOOK_CHAPTERS.length} {t("blocs")} (
                  {progressPct}%)
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-purple-500 to-emerald-400 transition-all"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {isBookCompleted ? (
              <Link
                href="/certificats?tab=livre"
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-xs font-bold text-slate-950 bg-gradient-to-r from-purple-400 to-emerald-300 hover:brightness-105 transition"
              >
                <Award className="w-4 h-4" />
                {t("Passer l'examen du livre (30 questions)")}
              </Link>
            ) : (
              <p className="text-[11px] text-slate-400 text-center">
                {t("Parcourez les 7 blocs du livre pour débloquer l'examen officiel (30 questions, 28/30 requis).")}
              </p>
            )}
          </div>
        </section>

        {/* Corps du lecteur lecture seule */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sommaire des chapitres */}
          <aside className="lg:col-span-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-2 pb-1">
              {t("Chapitres pour les bases")}
            </p>
            {BOOK_CHAPTERS.map((chap, idx) => {
              const isRead = readChapters.includes(chap.id);
              const isActive = idx === activeIndex;
              return (
                <button
                  key={chap.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`w-full text-left rounded-xl p-3 border transition flex items-start justify-between gap-2 cursor-pointer ${
                    isActive
                      ? "border-purple-500/60 bg-purple-500/15 text-white"
                      : "border-transparent hover:bg-slate-800/70 text-slate-300"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-mono text-emerald-300">
                      {t(chap.chapitres)}
                    </p>
                    <p className="text-xs sm:text-sm font-semibold leading-snug mt-0.5">
                      {t(chap.titre)}
                    </p>
                  </div>
                  {isRead && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                  )}
                </button>
              );
            })}

            <div className="pt-3 mt-3 border-t border-slate-800 px-2 space-y-2 text-xs text-slate-400">
              <a
                href={bookMeta.site}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-purple-300 hover:text-purple-200 underline"
              >
                {t("Acheter l'ouvrage complet sur 3wunbitcoin.com")}
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </aside>

          {/* Zone de lecture protégée (lecture seule : pas de sélection, pas de clic droit, masquée à l'impression) */}
          <article
            onContextMenu={(e) => e.preventDefault()}
            onCopy={(e) => e.preventDefault()}
            className="book-readonly-protected select-none lg:col-span-8 rounded-3xl border border-slate-800 bg-slate-900/80 p-6 sm:p-8 space-y-6 relative overflow-hidden"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-mono font-bold text-emerald-300 uppercase">
                  {t(currentChapter.chapitres)}
                </span>
              </div>
              <span className="text-[11px] font-mono text-slate-500">
                {t("LECTURE SEULE • ©")} {bookMeta.auteur}
              </span>
            </div>

            <div className="space-y-3">
              <h2 className="text-2xl font-extrabold text-white">
                {t(currentChapter.titre)}
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                {t(currentChapter.resume)}
              </p>
            </div>

            <div className="space-y-3">
              {currentChapter.pointsCles.map((point, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-800/90 bg-slate-950/60 p-4 text-sm text-slate-200 leading-relaxed flex items-start gap-3"
                >
                  <span className="w-6 h-6 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/35 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <p>{t(point)}</p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 flex items-start gap-3 text-xs sm:text-sm text-emerald-100">
              <ShieldAlert className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
              <p>{t(currentChapter.encadrePratique)}</p>
            </div>

            {/* Navigation chapitres */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800">
              <button
                type="button"
                disabled={activeIndex === 0}
                onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 disabled:opacity-40 transition cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                {t("Chapitre précédent")}
              </button>

              {activeIndex < BOOK_CHAPTERS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setActiveIndex((i) => i + 1)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-slate-950 bg-gradient-to-r from-purple-400 to-emerald-300 hover:brightness-105 transition cursor-pointer"
                >
                  {t("Chapitre suivant")}
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-2.5">
                  {!isBookCompleted && (
=======
    <div className="book-readonly-protected min-h-screen">
      <div className="no-print sticky top-0 z-40 border-b border-stone bg-paper px-5 py-4 md:px-8">
        <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-4">
          <Link href="/" className="text-[15px] underline-offset-4 hover:underline">
            Retour
          </Link>
          <p className="truncate font-display text-lg font-semibold tracking-normal">
            {bookMeta.titre}
          </p>
          <p className="shrink-0 text-[15px]">
            {activeIndex + 1} sur {total}
          </p>
        </div>
        <div className="mx-auto mt-3 max-w-[1120px]">
          <ProgressBar
            value={readChapters.length}
            max={total}
            label={`${readChapters.length} chapitres lus sur ${total}`}
          />
        </div>
      </div>

      <div className="mx-auto grid max-w-[1120px] gap-10 px-5 py-8 lg:grid-cols-[200px_minmax(0,65ch)_240px] lg:items-start lg:px-8">
        <aside className="no-print lg:sticky lg:top-28">
          <button
            type="button"
            className="flex w-full items-center justify-between lg:hidden"
            onClick={() => setTocOpen((open) => !open)}
            aria-expanded={tocOpen}
          >
            Sommaire
            <ChevronDown className={`h-4 w-4 ${tocOpen ? "rotate-180" : ""}`} />
          </button>
          <nav aria-label="Sommaire" className={tocOpen ? "mt-3" : "mt-3 hidden lg:block"}>
            <ol className="space-y-1">
              {BOOK_CHAPTERS.map((item, index) => {
                const done = readChapters.includes(item.id);
                const current = index === activeIndex;
                return (
                  <li key={item.id}>
>>>>>>> 115bf99c70f6405efa0da4b7a328a1b877713476
                    <button
                      type="button"
                      aria-current={current ? "true" : undefined}
                      onClick={() => {
                        if (preview && index > 0) {
                          openWallet();
                          return;
                        }
                        setActiveIndex(index);
                        setTocOpen(false);
                      }}
                      className={`flex w-full items-baseline justify-between gap-3 rounded-xl px-3 py-2 text-left text-[15px] ${
                        current ? "bg-stone" : ""
                      }`}
                    >
<<<<<<< HEAD
                      <CheckCircle2 className="w-4 h-4" />
                      {t("Confirmer la fin de lecture")}
                    </button>
                  )}
                  <Link
                    href="/certificats?tab=livre"
                    onClick={() => markBookCompleted(allIds)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-slate-950 bg-gradient-to-r from-purple-400 to-emerald-300 hover:brightness-105 transition"
                  >
                    <Award className="w-4 h-4" />
                    {t("Passer l'examen du livre (30 questions)")}
                  </Link>
                </div>
=======
                      <span>{item.chapitres}</span>
                      <span className="shrink-0 text-[13px] text-ink/70">
                        {done ? "Lu" : ""}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>
        </aside>

        <article
          className="min-w-0"
        >
          <h1 className="text-balance">{chapter.titre}</h1>
          <p className="mt-8 max-w-[65ch]">{chapter.resume}</p>
          <div className="mt-10 space-y-6">
            {chapter.pointsCles.map((point) => (
              <p key={point} className="max-w-[65ch]">
                {point}
              </p>
            ))}
          </div>
          <div ref={endRef} className="h-8" aria-hidden="true" />

          <div className="no-print mt-6 flex flex-wrap items-center justify-between gap-4">
            {activeIndex > 0 ? (
              <Button
                variant="text"
                onClick={() => setActiveIndex((index) => index - 1)}
              >
                Chapitre précédent
              </Button>
            ) : (
              <span />
            )}
            {preview ? (
              <Button onClick={openWallet}>Continuer avec un wallet</Button>
            ) : (
              !atEnd && (
                <Button onClick={() => setActiveIndex((index) => index + 1)}>
                  Chapitre suivant
                </Button>
              )
            )}
          </div>

          {atEnd && (
            <div className="no-print mt-10 rounded-2xl border border-stone p-6">
              {isBookCompleted ? (
                <>
                  <p>
                    Les sept blocs sont lus. L&apos;examen compte 30 questions.
                    28 bonnes réponses ouvrent le certificat.
                  </p>
                  <Button className="mt-6" onClick={() => router.push("/examen")}>
                    Passer l&apos;examen
                  </Button>
                </>
              ) : (
                <>
                  <p>
                    Descendez jusqu&apos;au bas de chaque bloc pour le compter
                    comme lu. Il en reste {unread.length}.
                  </p>
                  <ul className="mt-4 space-y-2">
                    {unread.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          className="underline-offset-4 hover:underline"
                          onClick={() =>
                            setActiveIndex(
                              BOOK_CHAPTERS.findIndex((chapterItem) => chapterItem.id === item.id)
                            )
                          }
                        >
                          {item.chapitres}
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
>>>>>>> 115bf99c70f6405efa0da4b7a328a1b877713476
              )}
            </div>
          )}
        </article>

<<<<<<< HEAD
        {/* Suite logique après le livre : Formation DeFi */}
        <section className="rounded-2xl border border-purple-500/30 bg-purple-950/20 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-purple-300" />
              {t("Après le livre : les 5 leçons « Aller plus loin en finance décentralisée »")}
            </p>
            <p className="text-xs text-slate-300">
              {t("Tokenisation & RWA, tokenomics, stablecoins, risques DeFi et DAO — avec cours vérifiés du catalogue.")}
            </p>
          </div>
          <Link
            href="/formation-defi"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-purple-500/25 hover:bg-purple-500/35 border border-purple-400/40 transition shrink-0"
          >
            {t("Ouvrir les 5 leçons DeFi")}
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </section>
=======
        <aside className="border-t border-stone pt-6 lg:sticky lg:top-28 lg:border-t-0 lg:pt-0">
          <p className="font-display text-xl font-semibold tracking-normal">
            {chapter.chapitres}
          </p>
          <p className="mt-2 text-[15px]">
            {preview
              ? "Ce premier chapitre se lit sans wallet. La suite et l'examen demandent une connexion."
              : read
                ? "Chapitre lu"
                : "Pas encore lu"}
          </p>
          <p className="mt-8 rounded-2xl border border-stone bg-paper p-4 text-[15px]">
            {chapter.encadrePratique}
          </p>
          <h2 className="mt-8 font-display text-lg font-semibold tracking-normal">
            Renvois
          </h2>
          <ul className="mt-3 space-y-2 text-[15px]">
            {(RENVOIS[chapter.id] ?? []).map((item) => (
              <li key={item.label}>
                <button
                  type="button"
                  className="text-left underline-offset-4 hover:underline"
                  onClick={() => {
                    if (preview) {
                      openWallet();
                      return;
                    }
                    setActiveIndex(item.index);
                  }}
                >
                  {item.label}
                </button>
              </li>
            ))}
            {chapter.id === "ch-8" && (
              <li>
                <Link href="/lecons" className="underline-offset-4 hover:underline">
                  Cinq leçons de finance décentralisée
                </Link>
              </li>
            )}
            {chapter.id === "ch-9" && (
              <li>
                <Link href="/verifier" className="underline-offset-4 hover:underline">
                  Vérifier un certificat
                </Link>
              </li>
            )}
          </ul>
        </aside>
>>>>>>> 115bf99c70f6405efa0da4b7a328a1b877713476
      </div>
    </div>
  );
}
