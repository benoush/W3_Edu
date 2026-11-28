"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useWallet } from "@solana/wallet-adapter-react";
import { ChevronDown } from "lucide-react";
import type { CourseCatalogueData } from "@/lib/content-loader";
import { BOOK_CHAPTERS } from "@/lib/book-content";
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
              )}
            </div>
          )}
        </article>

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
      </div>
    </div>
  );
}
