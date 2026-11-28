"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useWallet } from "@solana/wallet-adapter-react";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, ChevronDown } from "lucide-react";
import type { CourseCatalogueData } from "@/lib/content-loader";
import { BOOK_CHAPTERS } from "@/lib/book-content";
import { EXAM_PASSING_SCORE, EXAM_QUESTION_LIMIT } from "@/lib/exam-settings";
import { usePlatform } from "./SolanaWalletProvider";
import { useWalletUi } from "./shell/wallet-ui";
import { Button } from "./ui/Button";
import { ProgressBar } from "./ui/ProgressBar";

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
}) {
  const { connected } = useWallet();
  const { openWallet } = useWalletUi();
  const router = useRouter();
  const { readChapters, markChapterRead, isBookCompleted } = usePlatform();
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
    <div className="book-readonly-protected min-h-screen bg-gradient-to-b from-sage/10 via-paper to-amber/10">
      <div className="no-print sticky top-0 z-40 border-b border-sage/20 bg-paper/90 px-4 py-3 shadow-[0_4px_16px_rgba(16,26,20,0.04)] backdrop-blur-md sm:px-5 md:px-8">
        <div className="mx-auto grid max-w-[1440px] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
          <Link
            href="/"
            aria-label="Retour à l'accueil"
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-ink px-3.5 text-sm font-medium text-paper shadow-sm transition hover:bg-sage hover:text-ink sm:px-4"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Retour
          </Link>
          <p className="truncate text-center font-display text-sm font-semibold tracking-normal sm:text-base">
            {bookMeta.titre}
          </p>
          <p className="shrink-0 rounded-full bg-sage/15 px-3 py-1.5 text-xs font-semibold text-ink sm:text-sm">
            {activeIndex + 1} sur {total}
          </p>
        </div>
        <div className="mx-auto mt-3 max-w-[1440px] rounded-xl border border-stone/70 bg-white/70 px-3 py-2">
          <ProgressBar
            value={readChapters.length}
            max={total}
            label={`${readChapters.length} chapitres lus sur ${total}`}
          />
        </div>
      </div>

      <div className="mx-auto grid max-w-[1440px] gap-6 px-4 py-6 sm:gap-8 sm:px-5 sm:py-8 lg:grid-cols-[220px_minmax(0,1fr)_280px] lg:items-start lg:gap-8 lg:px-8">
        <aside className="no-print lg:sticky lg:top-28">
          <button
            type="button"
            className="flex w-full items-center justify-between rounded-xl border border-stone bg-white/80 px-4 py-3 text-sm font-semibold shadow-sm lg:hidden"
            onClick={() => setTocOpen((open) => !open)}
            aria-expanded={tocOpen}
          >
            Sommaire
            <ChevronDown
              className={`h-4 w-4 transition-transform ${tocOpen ? "rotate-180" : ""}`}
            />
          </button>
          <nav
            aria-label="Sommaire"
            className={`mt-3 rounded-2xl border border-stone bg-white/75 p-2 shadow-sm ${
              tocOpen ? "" : "hidden lg:block"
            }`}
          >
            <p className="px-3 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/50">
              Dans ce livre
            </p>
            <ol className="space-y-1">
              {BOOK_CHAPTERS.map((item, index) => {
                const done = readChapters.includes(item.id);
                const current = index === activeIndex;
                return (
                  <li key={item.id}>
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
                      className={`flex w-full items-baseline justify-between gap-3 rounded-xl border-l-2 px-3 py-2 text-left text-sm transition ${
                        current
                          ? "border-sage-deep bg-sage/15 font-semibold text-ink"
                          : "border-transparent text-ink/70 hover:bg-paper hover:text-ink"
                        }`}
                    >
                      <span>{item.chapitres}</span>
                      <span className="shrink-0 text-xs font-medium text-sage-deep">
                        {done ? "Lu" : ""}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>
        </aside>

        <article className="min-w-0 rounded-[1.75rem] border border-stone bg-white/90 px-5 py-7 shadow-[0_12px_36px_rgba(16,26,20,0.05)] sm:px-8 sm:py-10">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full bg-sage/15 px-3 py-1.5 text-xs font-semibold text-sage-deep">
            <BookOpen className="h-3.5 w-3.5" aria-hidden />
            Chapitre {activeIndex + 1}
          </p>
          <h1 className="max-w-[20ch] text-balance text-3xl sm:text-4xl">
            {chapter.titre}
          </h1>
          <p className="mt-7 max-w-[72ch] rounded-r-2xl border-l-4 border-sage bg-sage/10 px-5 py-4 text-base leading-relaxed text-ink/80 sm:text-lg">
            {chapter.resume}
          </p>
          <div className="mt-8 space-y-4 sm:mt-10 sm:space-y-5">
            {chapter.pointsCles.map((point) => (
              <p
                key={point}
                className="max-w-[72ch] rounded-r-xl border-l-2 border-amber/70 bg-paper/80 px-4 py-4 leading-8 text-ink/85 sm:px-5"
              >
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
                <ArrowLeft className="h-4 w-4" aria-hidden />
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
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Button>
              )
            )}
          </div>

          {atEnd && (
            <div className="no-print mt-10 rounded-2xl border border-sage/30 bg-gradient-to-br from-sage/10 to-amber/10 p-6">
              {isBookCompleted ? (
                <>
                  <p className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-sage-deep">
                    <CheckCircle2 className="h-4 w-4" aria-hidden />
                    Lecture terminée
                  </p>
                  <p>
                    Les sept blocs sont lus. L&apos;examen compte {EXAM_QUESTION_LIMIT} questions.
                    {EXAM_PASSING_SCORE} bonnes réponses ouvrent le certificat.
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
              )}
            </div>
          )}
        </article>

        <aside className="space-y-5 rounded-2xl border border-stone bg-white/80 p-5 shadow-sm lg:sticky lg:top-28">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/50">
              Dans le livre
            </p>
            <p className="mt-1 font-display text-xl font-semibold tracking-normal">
              {chapter.chapitres}
            </p>
          </div>
          <p
            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
              preview
                ? "bg-amber/20 text-ink"
                : read
                  ? "bg-sage/20 text-sage-deep"
                  : "bg-paper text-ink/60"
            }`}
          >
            {preview
              ? "Aperçu sans wallet"
              : read
                ? "Chapitre lu"
                : "Pas encore lu"}
          </p>
          {preview && (
            <p className="text-sm leading-relaxed text-ink/70">
              Ce premier chapitre se lit sans wallet. La suite et l&apos;examen
              demandent une connexion.
            </p>
          )}
          <p className="rounded-2xl border border-amber/25 bg-amber/10 p-4 text-sm leading-relaxed text-ink/80">
            {chapter.encadrePratique}
          </p>
          <h2 className="mt-8 font-display text-lg font-semibold tracking-normal">
            Renvois
          </h2>
          <ul className="space-y-2 text-sm">
            {(RENVOIS[chapter.id] ?? []).map((item) => (
              <li key={item.label}>
                <button
                  type="button"
                  className="text-left text-sage-deep underline-offset-4 hover:text-ink hover:underline"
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
                <Link href="/lecons" className="text-sage-deep underline-offset-4 hover:text-ink hover:underline">
                  Cinq leçons de finance décentralisée
                </Link>
              </li>
            )}
            {chapter.id === "ch-9" && (
              <li>
                <Link href="/verifier" className="text-sage-deep underline-offset-4 hover:text-ink hover:underline">
                  Vérifier un certificat
                </Link>
              </li>
            )}
          </ul>
        </aside>
      </div>
    </div>
  );
}
