"use client";

import React from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Clock3,
  LockKeyhole,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useWallet } from "@solana/wallet-adapter-react";
import type { CourseItem, DefiPlanData } from "@/lib/content-loader";
import { translate } from "@/lib/i18n";
import { readingMinutes } from "@/lib/format";
import { useWalletUi } from "./shell/wallet-ui";
import { Button, ButtonLink } from "./ui/Button";
import { Callout } from "./ui/Callout";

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
        <strong key={idx} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={idx}>
          {part.slice(1, -1)}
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
          className="underline-offset-4 hover:underline break-all"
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
  language?: "fr" | "en";
}) {
  const activeLanguage = language ?? "fr";
  const cleaned = content.replace(/\r\n/g, "\n");
  // Coupe la section finale "## Aller plus loin" pour l'afficher dans le bouton dédié selon `consigne_devs`
  const furtherHeading =
    activeLanguage === "en" ? "\n## Go further" : "\n## Aller plus loin";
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
      i++;
      continue;
    }

    // Titre H2
    if (line.startsWith("## ")) {
      elements.push(
        <h3
          key={keyCounter++}
          className="border-b border-sage/20 pb-3 pt-8 font-display text-xl font-semibold text-ink sm:text-2xl"
        >
          {renderInlineText(line.slice(3), activeLanguage)}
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
            className="overflow-x-auto rounded-2xl border border-stone"
          >
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-sage/20 bg-sage/10">
                <tr>
                  {header.map((cell, ci) => (
                    <th key={ci} className="px-4 py-3 font-semibold text-ink">
                      {renderInlineText(cell, activeLanguage)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone">
                {bodyRows.map((row, ri) => (
                  <tr key={ri}>
                    {row.map((cell, ci) => (
                      <td key={ci} className="px-4 py-3 text-ink/75">
                        {renderInlineText(cell, activeLanguage)}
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
          className="list-disc space-y-2 pl-5 leading-relaxed marker:text-sage-deep"
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInlineText(item, activeLanguage)}</li>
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
          className="list-decimal space-y-2 pl-5 leading-relaxed marker:text-sage-deep"
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInlineText(item, activeLanguage)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // Paragraphe standard
    elements.push(
      <p
        key={keyCounter++}
        className="leading-8 text-ink/80"
      >
        {renderInlineText(line, activeLanguage)}
      </p>
    );
    i++;
  }

  return <div className="space-y-4">{elements}</div>;
}

export function DefiCourseViewer({
  plan,
  initialModuleId,
  coursesById = {},
}: DefiCourseViewerProps & {
  coursesById?: Record<string, CourseItem>;
}) {
  const { connected } = useWallet();
  const { openWallet } = useWalletUi();
  const router = useRouter();
  const index = Math.max(
    0,
    plan.modules_rediges.findIndex((module) => module.id === initialModuleId)
  );
  const preview = !connected;
  const visibleIndex = preview ? 0 : index;
  const currentModule = plan.modules_rediges[visibleIndex] ?? plan.modules_rediges[0];
  const previous = preview ? undefined : plan.modules_rediges[visibleIndex - 1];
  const next = preview ? undefined : plan.modules_rediges[visibleIndex + 1];

  if (!currentModule) return null;

  return (
    <div className="pb-16">
      <header className="rounded-[2rem] border border-sage/30 bg-gradient-to-br from-sage/20 via-paper to-amber/15 p-6 sm:p-8 lg:p-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/70 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-sage-deep">
              <BookOpen className="h-3.5 w-3.5" aria-hidden />
              Formation DeFi · Leçon {visibleIndex + 1} sur {plan.modules_rediges.length}
            </p>
            <h1 className="mt-5 max-w-[22ch] text-3xl sm:text-4xl">
              {currentModule.titre}
            </h1>
            <p className="mt-4 max-w-[65ch] text-[15px] leading-relaxed text-ink/70 sm:text-base">
              {preview
                ? "Cette première leçon se lit sans wallet. Connectez-vous pour poursuivre le parcours."
                : "Poursuivez votre parcours de formation à votre rythme."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/75 px-4 py-2 text-sm font-medium text-ink">
              <Clock3 className="h-4 w-4 text-sage-deep" aria-hidden />
              Environ {readingMinutes(currentModule.mots)} min
            </span>
            <span className="rounded-full border border-white/70 bg-white/75 px-4 py-2 text-sm font-medium text-ink">
              {currentModule.mots} mots
            </span>
          </div>
        </div>
      </header>

      <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <article className="min-w-0 rounded-[2rem] border border-stone bg-white/90 p-6 shadow-[0_12px_36px_rgba(16,26,20,0.05)] sm:p-8 lg:p-10">
          <div className="rounded-2xl border border-amber/25 bg-amber/10 p-4">
            <Callout>
              Ce contenu est éducatif. Ce n&apos;est pas un conseil en investissement.
            </Callout>
          </div>
          <div className="mt-8 space-y-5 text-ink/85">
            <LessonMarkdown content={currentModule.contenu} />
          </div>

          <section className="mt-12 border-t border-stone pt-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sage-deep">
                  Pour approfondir
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold">
                  Aller plus loin
                </h2>
              </div>
              <p className="text-sm text-ink/60">
                Ressources externes sélectionnées
              </p>
            </div>
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              {currentModule.cours.map((cours) => {
                const meta = coursesById[cours.id];
                const langue = meta?.langues?.includes("fr")
                  ? "en français"
                  : "en anglais";
                const prix =
                  meta?.gratuit === true || meta?.gratuit === "gratuit"
                    ? "gratuit"
                    : meta
                      ? "voir l'offre"
                      : "cours externe";
                return (
                  <a
                    key={cours.id}
                    href={cours.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex min-h-24 items-center justify-between gap-4 rounded-2xl border border-stone bg-paper/70 p-4 transition hover:border-sage hover:bg-sage/5"
                  >
                    <span>
                      <span className="block font-semibold text-ink">
                        {cours.titre}
                      </span>
                      <span className="mt-1 block text-sm text-ink/60">
                        {meta?.plateforme ?? "Catalogue"} · {langue} · {prix}
                      </span>
                    </span>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-ink/45 transition group-hover:text-sage-deep"
                      aria-hidden
                    />
                  </a>
                );
              })}
            </div>
            <p className="mt-4 text-sm text-ink/60">
              Ces cours s&apos;ouvrent ailleurs. La plateforme ne les héberge pas.
            </p>
          </section>

          <div className="mt-10 flex flex-col gap-3 border-t border-stone pt-6 sm:flex-row sm:justify-between">
            {previous ? (
              <ButtonLink href={`/lecons/${previous.id}`} variant="secondary">
                Leçon précédente
              </ButtonLink>
            ) : (
              <span />
            )}
            {preview ? (
              <Button onClick={openWallet}>Continuer avec un wallet</Button>
            ) : next ? (
              <ButtonLink href={`/lecons/${next.id}`} variant="secondary">
                Leçon suivante
              </ButtonLink>
            ) : (
              <ButtonLink href="/livre" variant="secondary">
                Revenir au livre
              </ButtonLink>
            )}
          </div>
        </article>

        <aside className="space-y-5 xl:sticky xl:top-28 xl:self-start">
          <section className="rounded-2xl border border-sage/25 bg-white/85 p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sage-deep">
              Dans cette formation
            </p>
            <h2 className="mt-2 font-display text-xl font-semibold">
              {plan.titre}
            </h2>
            <ol className="mt-5 space-y-2">
              {plan.modules_rediges.map((module, moduleIndex) => {
                const current = moduleIndex === visibleIndex;
                const locked = preview && moduleIndex > 0;
                return (
                  <li key={module.id}>
                    <button
                      type="button"
                      aria-current={current ? "step" : undefined}
                      onClick={() => {
                        if (locked) {
                          openWallet();
                          return;
                        }
                        router.push(`/lecons/${module.id}`);
                      }}
                      className={`flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left transition ${
                        current
                          ? "border-sage/40 bg-sage/15 text-ink"
                          : "border-transparent text-ink/70 hover:border-stone hover:bg-paper"
                      }`}
                    >
                      <span
                        className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-xs font-semibold ${
                          current
                            ? "bg-sage text-ink"
                            : "bg-paper text-ink/55"
                        }`}
                      >
                        {locked ? (
                          <LockKeyhole className="h-3.5 w-3.5" aria-hidden />
                        ) : moduleIndex < visibleIndex ? (
                          <CheckCircle2 className="h-4 w-4 text-sage-deep" aria-hidden />
                        ) : (
                          String(moduleIndex + 1).padStart(2, "0")
                        )}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs font-medium text-ink/50">
                          Leçon {moduleIndex + 1}
                        </span>
                        <span className="mt-0.5 block truncate text-sm font-medium">
                          {module.titre}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </section>

          <section className="rounded-2xl border border-amber/25 bg-amber/10 p-5">
            <p className="text-sm font-semibold text-ink">À garder en tête</p>
            <p className="mt-2 text-sm leading-relaxed text-ink/70">
              {plan.avertissement}
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
