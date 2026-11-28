"use client";

import { useEffect, useMemo, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Compass,
  GraduationCap,
  Sparkles,
} from "lucide-react";
import type { CourseCatalogueData, OrientationQuizData } from "@/lib/content-loader";
import { evaluateOrientation } from "@/lib/orientation-engine";
import { readQuizDraft } from "@/lib/quiz-draft";
import { Accordion } from "../ui/Accordion";
import { ButtonLink } from "../ui/Button";
import { Card } from "../ui/Card";
import { LockedCard } from "../ui/LockedCard";

export function ResultScreen({
  quiz,
  catalogue,
}: {
  quiz: OrientationQuizData;
  catalogue: CourseCatalogueData;
}) {
  const { connected } = useWallet();
  const [ready, setReady] = useState(false);
  const [openJob, setOpenJob] = useState<string | null>(null);
  const draft = useMemo(() => (ready ? readQuizDraft() : null), [ready]);

  useEffect(() => {
    setReady(true);
  }, []);

  if (!connected) {
    return (
      <LockedCard sentence="Connectez un wallet pour voir vos métiers." />
    );
  }

  if (!ready || !draft) return <div className="h-40 rounded-2xl bg-stone" />;

  if (!draft.submitted) {
    return (
      <div className="max-w-[680px]">
        <h1>Pas encore de métiers.</h1>
        <p className="mt-4">Passez le quiz pour en recevoir trois.</p>
        <ButtonLink href="/quiz" className="mt-8">
          Faire le quiz
        </ButtonLink>
      </div>
    );
  }

  const result = evaluateOrientation(draft.answers, quiz, catalogue);
  const phrase = catalogue.strategie_apprentissage.phrase_resultat;
  const visibility =
    quiz.page_resultat.sections.find((section) => section.id === "visibilite")
      ?.etapes ?? [];
  const selectedJob = result.topJobs.find((item) => item.job.id === openJob);

  return (
    <div className="space-y-10 pb-16">
      <header className="relative overflow-hidden rounded-[2rem] border border-sage/30 bg-gradient-to-br from-sage/20 via-paper to-amber/15 p-6 sm:p-9 lg:p-10">
        <div className="relative grid items-end gap-8 xl:grid-cols-[minmax(0,1fr)_300px]">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/70 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-sage-deep">
              <Sparkles className="h-4 w-4" aria-hidden />
              Votre orientation est prête
            </p>
            <h1 className="mt-5 max-w-[24ch] text-3xl sm:text-4xl">
              {result.profileSummary}
            </h1>
            <p className="mt-4 max-w-[65ch] text-[15px] leading-relaxed text-ink/70 sm:text-base">
              Voici trois métiers à explorer à partir de vos réponses. Ce sont
              des pistes pour commencer, pas une décision à prendre à votre place.
            </p>
          </div>
          <div className="rounded-2xl border border-white/70 bg-white/75 p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sage-deep">
              Un premier conseil
            </p>
            <p className="mt-2 text-sm leading-relaxed text-ink/75">{phrase}</p>
          </div>
        </div>
      </header>

      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sage-deep">
              Vos résultats
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold">
              Trois métiers à découvrir
            </h2>
          </div>
          <p className="max-w-[36ch] text-sm text-ink/60">
            Ouvrez une fiche pour voir les cours recommandés et la prochaine étape.
          </p>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {result.topJobs.map((item, index) => {
            const selected = openJob === item.job.id;
            const tone =
              index === 0
                ? "bg-sage/15 text-sage-deep"
                : index === 1
                  ? "bg-amber/20 text-ink"
                  : "bg-ink/5 text-ink/70";
            return (
              <Card
                key={item.job.id}
                className={`group border-stone bg-white p-5 transition sm:p-6 ${
                  selected ? "border-sage ring-1 ring-sage/30" : "hover:border-sage"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <span className={`grid h-11 w-11 place-items-center rounded-xl ${tone}`}>
                    {index === 0 ? (
                      <Compass className="h-5 w-5" aria-hidden />
                    ) : index === 1 ? (
                      <GraduationCap className="h-5 w-5" aria-hidden />
                    ) : (
                      <Sparkles className="h-5 w-5" aria-hidden />
                    )}
                  </span>
                  <span className="rounded-full bg-paper px-3 py-1 text-xs font-semibold text-ink/55">
                    Piste {index + 1}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-xl font-semibold tracking-normal">
                  {item.job.nom}
                </h3>
                <p className="mt-2 inline-flex rounded-full bg-sage/10 px-2.5 py-1 text-xs font-medium text-sage-deep">
                  {item.accessLabel}
                </p>
                <p className="mt-4 min-h-[4.5rem] text-[15px] leading-relaxed text-ink/70">
                  {item.job.resume}
                </p>
                <button
                  type="button"
                  aria-expanded={selected}
                  onClick={() =>
                    setOpenJob((current) =>
                      current === item.job.id ? null : item.job.id
                    )
                  }
                  className="mt-5 inline-flex h-11 items-center gap-2 rounded-full border border-stone px-5 text-sm font-medium transition hover:border-sage hover:bg-sage/10"
                >
                  {selected ? "Masquer les cours" : "Voir les cours"}
                  <ArrowRight
                    className={`h-4 w-4 transition-transform ${selected ? "rotate-90" : ""}`}
                    aria-hidden
                  />
                </button>
              </Card>
            );
          })}
        </div>
      </section>

      {selectedJob && (
        <section className="rounded-[2rem] border border-sage/25 bg-sage/5 p-5 sm:p-7">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sage-deep">
                Parcours recommandé
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold">
                Explorer le métier : {selectedJob.job.nom}
              </h2>
            </div>
            <ButtonLink href="/lecons" variant="secondary" className="gap-2">
              Découvrir les leçons DeFi
              <ArrowRight className="h-4 w-4" aria-hidden />
            </ButtonLink>
          </div>
          {selectedJob.recommendedCourses.length === 0 ? (
            <p className="mt-5 rounded-xl border border-stone bg-white/80 p-4 text-sm text-ink/70">
              Pas encore de cours référencé pour ce métier. Commencez par les
              leçons DeFi et les bases du livre.
            </p>
          ) : (
            <ul className="mt-5 grid gap-3 md:grid-cols-2">
              {selectedJob.recommendedCourses.map((course) => (
                <li key={course.id}>
                  <a
                    href={course.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex h-full items-center justify-between gap-4 rounded-2xl border border-stone bg-white p-4 transition hover:border-sage"
                  >
                    <span>
                      <span className="block font-medium text-ink">{course.titre}</span>
                      <span className="mt-1 block text-sm text-ink/60">
                        {course.plateforme}
                      </span>
                    </span>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-ink/40 group-hover:text-sage-deep"
                      aria-hidden
                    />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {result.surpriseJob && (
        <section className="flex flex-col gap-4 rounded-2xl border border-amber/25 bg-amber/10 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink/55">
              Une piste inattendue
            </p>
            <h2 className="mt-1 font-display text-xl font-semibold">
              {result.surpriseJob.job.nom}
            </h2>
            <p className="mt-2 max-w-[70ch] text-sm leading-relaxed text-ink/70">
              {result.surpriseJob.job.resume}
            </p>
          </div>
          <ButtonLink href="/lecons" variant="secondary" className="shrink-0 gap-2">
            Explorer les leçons
            <ArrowRight className="h-4 w-4" aria-hidden />
          </ButtonLink>
        </section>
      )}

      <section>
        <div className="mb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sage-deep">
            Et maintenant ?
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold">
            Choisissez votre prochaine étape
          </h2>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="border-sage/25 bg-gradient-to-br from-sage/15 to-white p-5 sm:p-6">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/80 text-sage-deep">
              <BookOpen className="h-5 w-5" aria-hidden />
            </span>
            <h3 className="mt-4 font-display text-xl font-semibold">
              Découvrir les leçons de DeFi
            </h3>
            <p className="mt-2 max-w-[55ch] text-sm leading-relaxed text-ink/65">
              Cinq leçons courtes pour comprendre les mécanismes et les risques
              de la finance décentralisée.
            </p>
            <ButtonLink href="/lecons" className="mt-5 gap-2">
              Voir les leçons
              <ArrowRight className="h-4 w-4" aria-hidden />
            </ButtonLink>
          </Card>
          <Card className="border-amber/25 bg-gradient-to-br from-amber/15 to-white p-5 sm:p-6">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/80 text-ink/75">
              <Compass className="h-5 w-5" aria-hidden />
            </span>
            <h3 className="mt-4 font-display text-xl font-semibold">
              Construire vos connaissances de base
            </h3>
            <p className="mt-2 max-w-[55ch] text-sm leading-relaxed text-ink/65">
              Lire le livre 3W, UN BITCOIN à votre rythme, sans téléchargement.
            </p>
            <ButtonLink href="/livre" variant="secondary" className="mt-5 gap-2">
              Ouvrir le livre
              <ArrowRight className="h-4 w-4" aria-hidden />
            </ButtonLink>
            {result.socleCourses[0] && (
              <p className="mt-5 border-t border-amber/25 pt-4 text-sm text-ink/65">
                Cours court suggéré : <strong>{result.socleCourses[0].titre}</strong>
                {result.socleCourses[0].heures_estimees
                  ? ` · environ ${result.socleCourses[0].heures_estimees} h`
                  : ""}
                {" · "}
                {result.socleCourses[0].langues.includes("fr")
                  ? "en français"
                  : "en anglais"}
              </p>
            )}
          </Card>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <Accordion title="Cours complémentaires">
          <ul className="space-y-3">
            {result.topJobs.flatMap((item) =>
              item.deepDiveCourses.map((course) => (
                <li key={`${item.job.id}-${course.id}`}>
                  <a
                    href={course.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sage-deep underline-offset-4 hover:text-ink hover:underline"
                  >
                    {course.titre}
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                  </a>
                </li>
              ))
            )}
            {result.topJobs.every((item) => item.deepDiveCourses.length === 0) && (
              <li>Pas de parcours long dans le catalogue pour ces métiers.</li>
            )}
          </ul>
        </Accordion>
        <Accordion title="Plan de visibilité (3 étapes)">
          <ol className="list-decimal space-y-2 pl-5 marker:text-sage-deep">
            {visibility.slice(0, 3).map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </Accordion>
      </section>

      {result.cta.isEnterprise && (
        <div className="rounded-2xl border border-stone bg-paper p-5 sm:flex sm:items-center sm:justify-between">
          <p className="font-medium">Vous pensez à un usage professionnel du Web3 ?</p>
          <ButtonLink href="/entreprises" className="mt-4 gap-2 sm:mt-0">
            Aider mon entreprise
            <ArrowRight className="h-4 w-4" aria-hidden />
          </ButtonLink>
        </div>
      )}
    </div>
  );
}
