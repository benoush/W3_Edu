"use client";

import React from "react";
import { ArrowUpRight } from "lucide-react";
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
          className="font-display pt-8 text-2xl font-semibold"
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
              <thead className="border-b border-stone bg-stone/60">
                <tr>
                  {header.map((cell, ci) => (
                    <th key={ci} className="px-4 py-3 font-semibold">
                      {renderInlineText(cell, activeLanguage)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone">
                {bodyRows.map((row, ri) => (
                  <tr key={ri}>
                    {row.map((cell, ci) => (
                      <td key={ci} className="px-4 py-3">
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
          className="list-disc space-y-2 pl-5"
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
          className="list-decimal space-y-2 pl-5"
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
        className="leading-relaxed"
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
    <article className="mx-auto max-w-[680px] pb-16">
      <h1>{currentModule.titre}</h1>
      <p className="mt-3 text-[15px]">
        {preview
          ? `Lecture d'environ ${readingMinutes(currentModule.mots)} minutes. Cette première leçon se lit sans wallet. La suite demande une connexion.`
          : `Lecture d'environ ${readingMinutes(currentModule.mots)} minutes.`}
      </p>
      <div className="mt-8">
        <Callout>
          Ce contenu est éducatif. Ce n&apos;est pas un conseil en investissement.
        </Callout>
      </div>
      <div className="mt-10 space-y-4">
        <LessonMarkdown content={currentModule.contenu} />
      </div>
      <section className="mt-14 border-t border-stone pt-8">
        <h2 className="font-display text-2xl font-semibold">Aller plus loin</h2>
        <div className="mt-4 divide-y divide-stone rounded-2xl border border-stone">
          {currentModule.cours.map((cours) => {
            const meta = coursesById[cours.id];
            const langue = meta?.langues?.includes("fr") ? "en français" : "en anglais";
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
                className="flex items-center justify-between gap-4 px-4 py-4"
              >
                <span>
                  <span className="block font-medium">{cours.titre}</span>
                  <span className="text-[15px]">
                    {meta?.plateforme ?? "Catalogue"} · {langue} · {prix}
                  </span>
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden />
              </a>
            );
          })}
        </div>
        <p className="mt-3 text-[15px]">
          Ces cours s&apos;ouvrent ailleurs. La plateforme ne les héberge pas.
        </p>
      </section>
      <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:justify-between">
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
  );
}
