"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Layers,
  Lock,
  ShieldAlert,
} from "lucide-react";
import type { CourseCatalogueData } from "@/lib/content-loader";
import { BOOK_CHAPTERS } from "@/lib/book-content";
import { usePlatform } from "./SolanaWalletProvider";
import { WalletConnectGate } from "./WalletConnectGate";

interface BookReaderProps {
  bookMeta: CourseCatalogueData["livre_3w_un_bitcoin"];
}

export function BookReader({ bookMeta }: BookReaderProps) {
  const { readChapters, markChapterRead, markBookCompleted, isBookCompleted } =
    usePlatform();
  const [activeIndex, setActiveIndex] = useState(0);

  const currentChapter = BOOK_CHAPTERS[activeIndex];
  const allIds = BOOK_CHAPTERS.map((c) => c.id);

  // Marque automatiquement le chapitre ouvert comme consulté
  useEffect(() => {
    if (currentChapter) {
      markChapterRead(currentChapter.id);
    }
  }, [currentChapter, markChapterRead]);

  const progressPct = Math.min(
    100,
    Math.round((readChapters.length / BOOK_CHAPTERS.length) * 100)
  );

  return (
    <WalletConnectGate sectionName="la lecture de 3W, UN BITCOIN">
      <div className="space-y-8">
        {/* En-tête du livre */}
        <section className="rounded-3xl border border-slate-800 bg-slate-900/75 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-amber-300 bg-amber-500/10 border border-amber-500/30 px-3 py-1 rounded-full">
              <Lock className="w-3.5 h-3.5" />
              Lecture seule intégrée • Aucun téléchargement ni impression
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
              {bookMeta.titre}
            </h1>
            <p className="text-sm sm:text-base text-slate-300">
              {bookMeta.sous_titre} — <strong>{bookMeta.auteur}</strong> (
              {bookMeta.annee}, ISBN {bookMeta.isbn})
            </p>
            <p className="text-xs text-slate-400 leading-relaxed">
              {bookMeta.acces.raison} {bookMeta.avertissement}
            </p>
          </div>

          <div className="flex flex-col gap-2.5 shrink-0 min-w-[230px]">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Progression lecture</span>
                <span className="font-mono font-bold text-emerald-300">
                  {readChapters.length}/{BOOK_CHAPTERS.length} blocs (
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
                Passer l&apos;examen du livre (30 questions)
              </Link>
            ) : (
              <p className="text-[11px] text-slate-400 text-center">
                Parcourez les 7 blocs du livre pour débloquer l&apos;examen
                officiel (30 questions, 28/30 requis).
              </p>
            )}
          </div>
        </section>

        {/* Corps du lecteur lecture seule */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sommaire des chapitres */}
          <aside className="lg:col-span-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-2 pb-1">
              Chapitres pour les bases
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
                      {chap.chapitres}
                    </p>
                    <p className="text-xs sm:text-sm font-semibold leading-snug mt-0.5">
                      {chap.titre}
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
                Acheter l&apos;ouvrage complet sur 3wunbitcoin.com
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
                  {currentChapter.chapitres}
                </span>
              </div>
              <span className="text-[11px] font-mono text-slate-500">
                LECTURE SEULE • © {bookMeta.auteur}
              </span>
            </div>

            <div className="space-y-3">
              <h2 className="text-2xl font-extrabold text-white">
                {currentChapter.titre}
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                {currentChapter.resume}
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
                  <p>{point}</p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 flex items-start gap-3 text-xs sm:text-sm text-emerald-100">
              <ShieldAlert className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
              <p>{currentChapter.encadrePratique}</p>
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
                Chapitre précédent
              </button>

              {activeIndex < BOOK_CHAPTERS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setActiveIndex((i) => i + 1)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-slate-950 bg-gradient-to-r from-purple-400 to-emerald-300 hover:brightness-105 transition cursor-pointer"
                >
                  Chapitre suivant
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-2.5">
                  {!isBookCompleted && (
                    <button
                      type="button"
                      onClick={() => markBookCompleted(allIds)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-500/40 transition cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Confirmer la fin de lecture
                    </button>
                  )}
                  <Link
                    href="/certificats?tab=livre"
                    onClick={() => markBookCompleted(allIds)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-slate-950 bg-gradient-to-r from-purple-400 to-emerald-300 hover:brightness-105 transition"
                  >
                    <Award className="w-4 h-4" />
                    Passer l&apos;examen du livre (30 questions)
                  </Link>
                </div>
              )}
            </div>
          </article>
        </div>

        {/* Suite logique après le livre : Formation DeFi */}
        <section className="rounded-2xl border border-purple-500/30 bg-purple-950/20 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-purple-300" />
              Après le livre : les 5 leçons « Aller plus loin en finance
              décentralisée »
            </p>
            <p className="text-xs text-slate-300">
              Tokenisation &amp; RWA, tokenomics, stablecoins, risques DeFi et
              DAO — avec cours vérifiés du catalogue.
            </p>
          </div>
          <Link
            href="/formation-defi"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-purple-500/25 hover:bg-purple-500/35 border border-purple-400/40 transition shrink-0"
          >
            Ouvrir les 5 leçons DeFi
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </section>
      </div>
    </WalletConnectGate>
  );
}
