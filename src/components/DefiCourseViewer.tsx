"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BookOpen,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Layers,
} from "lucide-react";
import type { DefiPlanData } from "@/lib/content-loader";
import { WalletConnectGate } from "./WalletConnectGate";
import { useAppPreferences } from "./AppPreferences";
import { translate } from "@/lib/i18n";

interface DefiCourseViewerProps {
  plan: DefiPlanData;
  initialModuleId?: string;
}

/**
 * Rendu inline simple pour **gras**, *italique* et liens https://...
 */
function renderInlineText(text: string, language: "fr" | "en"): React.ReactNode[] {
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*|https?:\/\/[^\s)]+)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="text-white font-semibold">
          {translate(part.slice(2, -2), language)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={idx} className="text-slate-200 italic">
          {translate(part.slice(1, -1), language)}
        </em>
      );
    }
    if (/^https?:\/\//.test(part)) {
      return (
        <a
          key={idx}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="text-emerald-300 hover:underline break-all"
        >
          {part}
        </a>
      );
    }
    return <React.Fragment key={idx}>{translate(part, language)}</React.Fragment>;
  });
}

/**
 * Parseur Markdown propre dédié aux 5 leçons de `plan-formation-defi/*.md`
 * (titres, paragraphes, listes à puces, listes numérotées et tableaux GFM).
 * Coupe la section finale « ## Aller plus loin » puisqu'elle est affichée via le bouton dédié `plan.bouton.label`.
 */
function LessonMarkdown({
  content,
  language,
}: {
  content: string;
  language: "fr" | "en";
}) {
  const cleaned = content.replace(/\r\n/g, "\n");
  // Coupe la section finale "## Aller plus loin" pour l'afficher dans le bouton dédié selon `consigne_devs`
  const furtherHeading =
    language === "en" ? "\n## Go further" : "\n## Aller plus loin";
  const splitIdx = cleaned.indexOf(furtherHeading);
  const mainBody = splitIdx >= 0 ? cleaned.slice(0, splitIdx) : cleaned;

  const lines = mainBody.split("\n");
  const elements: React.ReactNode[] = [];

  let i = 0;
  let keyCounter = 0;

  while (i < lines.length) {
    const line = lines[i].trim();

    if (!line) {
      i++;
      continue;
    }

    // Titre H1
    if (line.startsWith("# ")) {
      elements.push(
        <h2
          key={keyCounter++}
          className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight"
        >
          {renderInlineText(line.slice(2), language)}
        </h2>
      );
      i++;
      continue;
    }

    // Titre H2
    if (line.startsWith("## ")) {
      elements.push(
        <h3
          key={keyCounter++}
          className="text-lg sm:text-xl font-bold text-white pt-4 border-t border-slate-800/80"
        >
          {renderInlineText(line.slice(3), language)}
        </h3>
      );
      i++;
      continue;
    }

    // Tableau GFM (ex. LotLink dans 02-tokenomics.md)
    if (line.startsWith("|")) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        tableLines.push(lines[i].trim());
        i++;
      }
      const rows = tableLines
        .filter((l) => !/^\|[\s-|]+\|$/.test(l))
        .map((l) =>
          l
            .split("|")
            .slice(1, -1)
            .map((cell) => cell.trim())
        );

      if (rows.length > 0) {
        const [header, ...bodyRows] = rows;
        elements.push(
          <div
            key={keyCounter++}
            className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950/70"
          >
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-900 text-slate-300 border-b border-slate-800">
                <tr>
                  {header.map((cell, ci) => (
                    <th key={ci} className="px-4 py-3 font-semibold">
                      {renderInlineText(cell, language)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-slate-300">
                {bodyRows.map((row, ri) => (
                  <tr key={ri} className="hover:bg-slate-900/40">
                    {row.map((cell, ci) => (
                      <td key={ci} className="px-4 py-3">
                        {renderInlineText(cell, language)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }
      continue;
    }

    // Liste à puces
    if (line.startsWith("- ")) {
      const items: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("- ")) {
        items.push(lines[i].trim().slice(2));
        i++;
      }
      elements.push(
        <ul
          key={keyCounter++}
          className="list-disc pl-5 space-y-2 text-sm sm:text-base text-slate-300 leading-relaxed"
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInlineText(item, language)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Liste numérotée
    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      elements.push(
        <ol
          key={keyCounter++}
          className="list-decimal pl-5 space-y-2 text-sm sm:text-base text-slate-300 leading-relaxed"
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInlineText(item, language)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // Paragraphe standard
    elements.push(
      <p
        key={keyCounter++}
        className="text-sm sm:text-base text-slate-300 leading-relaxed"
      >
        {renderInlineText(line, language)}
      </p>
    );
    i++;
  }

  return <div className="space-y-4">{elements}</div>;
}

export function DefiCourseViewer({
  plan,
  initialModuleId,
}: DefiCourseViewerProps) {
  const initialIndex = Math.max(
    0,
    plan.modules_rediges.findIndex((m) => m.id === initialModuleId)
  );
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [showCourses, setShowCourses] = useState(false);

  const currentModule = plan.modules_rediges[activeIndex];
  const { language } = useAppPreferences();
  const t = (text: string) => translate(text, language);

  const handleSelectModule = (idx: number) => {
    setActiveIndex(idx);
    setShowCourses(false);
  };

  return (
    <WalletConnectGate sectionName="la formation finance décentralisée">
      <div className="space-y-8">
        {/* En-tête */}
        <section className="rounded-3xl border border-slate-800 bg-slate-900/75 p-6 sm:p-8 space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-purple-300 bg-purple-500/10 border border-purple-500/30 px-3 py-1 rounded-full">
            <Layers className="w-3.5 h-3.5" />{t("5 leçons courtes • Après le livre 3W, UN BITCOIN")}
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
            {t(plan.titre)}
          </h1>
          <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
            {t(plan.reponse_livre)}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
            <span className="inline-flex items-center gap-1.5 text-amber-300 bg-amber-500/10 border border-amber-500/25 px-3 py-1 rounded-lg">
              <AlertTriangle className="w-3.5 h-3.5" />
              {t(plan.avertissement)}
            </span>
            <Link
              href="/livre"
              className="inline-flex items-center gap-1.5 text-emerald-300 hover:underline"
            >
              <BookOpen className="w-3.5 h-3.5" />
              {t("Revoir les bases dans 3W, UN BITCOIN")}
            </Link>
          </div>
        </section>

        {/* Layout 2 colonnes */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Liste des 5 leçons */}
          <aside className="lg:col-span-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-2 pb-1">
              {t("Modules")} ({plan.modules_rediges.length})
            </p>
            {plan.modules_rediges.map((mod, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => handleSelectModule(idx)}
                  className={`w-full text-left rounded-xl p-3.5 border transition cursor-pointer ${
                    active
                      ? "border-emerald-400/60 bg-emerald-500/10 text-white"
                      : "border-transparent hover:bg-slate-800/70 text-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-mono text-purple-300">
                    <span>{t("Leçon")} 0{idx + 1}</span>
                    <span>~{Math.max(3, Math.round(mod.mots / 200))} min</span>
                  </div>
                  <p className="text-sm font-bold mt-1 leading-snug">
                    {t(mod.titre)}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                    {t("Prérequis :")} {t(mod.prerequis)}
                  </p>
                </button>
              );
            })}
          </aside>

          {/* Contenu complet de la leçon + bouton « Aller plus loin » */}
          <article className="lg:col-span-8 rounded-3xl border border-slate-800 bg-slate-900/80 p-6 sm:p-8 space-y-6">
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 text-xs text-slate-400 flex flex-wrap items-center justify-between gap-2">
              <span>
                <strong className="text-slate-200">{t("Prérequis :")}</strong>{" "}
                {t(currentModule.prerequis)}
              </span>
              <span className="font-mono text-slate-500">
                {currentModule.mots} {t("mots")}
              </span>
            </div>

            <LessonMarkdown
              content={
                language === "en"
                  ? currentModule.contenu_en ?? currentModule.contenu
                  : currentModule.contenu
              }
              language={language}
            />

            {/* Bouton « Aller plus loin » vers le catalogue vérifié (plan.json -> consigne_devs) */}
            <div className="pt-6 border-t border-slate-800 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setShowCourses((v) => !v)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold text-slate-950 bg-gradient-to-r from-purple-400 to-emerald-300 hover:brightness-105 transition cursor-pointer"
                >
                  {t(plan.bouton.label)} ({currentModule.cours.length} {t("cours vérifiés")})
                  {showCourses ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>

                <div className="flex items-center gap-2">
                  {activeIndex > 0 && (
                    <button
                      type="button"
                      onClick={() => handleSelectModule(activeIndex - 1)}
                      className="px-3.5 py-2 rounded-xl text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                    >
                      {t("Leçon précédente")}
                    </button>
                  )}
                  {activeIndex < plan.modules_rediges.length - 1 && (
                    <button
                      type="button"
                      onClick={() => handleSelectModule(activeIndex + 1)}
                      className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-slate-700 cursor-pointer"
                    >
                      {t("Leçon suivante →")}
                    </button>
                  )}
                </div>
              </div>

              {showCourses && (
                <div className="rounded-2xl border border-emerald-500/30 bg-slate-950/80 p-5 space-y-3">
                  <p className="text-xs text-slate-400">
                    {t("Cours externes sélectionnés dans le catalogue vérifié (la plateforme n'héberge pas ces cours ; ils sont en anglais, avec leçons gratuites ou audit Coursera).")}
                    {currentModule.note ? ` ${t(currentModule.note)}` : ""}
                  </p>
                  <div className="space-y-2.5">
                    {currentModule.cours.map((cours) => (
                      <a
                        key={cours.id}
                        href={cours.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-xl border border-slate-800 bg-slate-900/70 hover:border-emerald-400/50 p-4 flex items-center justify-between gap-3 transition"
                      >
                        <div>
                          <p className="text-sm font-bold text-white">
                            {t(cours.titre)}
                          </p>
                          <p className="text-xs text-slate-400 font-mono mt-0.5 break-all">
                            {cours.url}
                          </p>
                        </div>
                        <ExternalLink className="w-4 h-4 text-emerald-300 shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </article>
        </div>
      </div>
    </WalletConnectGate>
  );
}
