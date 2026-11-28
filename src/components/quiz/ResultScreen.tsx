"use client";

import { useEffect, useMemo, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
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

  return (
    <div className="pb-8">
      <h1 className="max-w-[20ch] text-[36px]">{result.profileSummary}</h1>

      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {result.topJobs.map((item) => (
          <Card key={item.job.id}>
            <h2 className="font-display text-xl font-semibold tracking-normal">
              {item.job.nom}
            </h2>
            <p className="mt-2 text-[15px]">{item.accessLabel}</p>
            <p className="mt-3 line-clamp-2">{item.job.resume}</p>
            <button
              type="button"
              className="mt-6 h-12 rounded-full border border-ink px-6 text-[15px]"
              onClick={() =>
                setOpenJob((current) =>
                  current === item.job.id ? null : item.job.id
                )
              }
            >
              Voir les cours
            </button>
          </Card>
        ))}
      </div>

      {result.surpriseJob && (
        <p className="mt-8 max-w-[680px]">
          Métier surprise : {result.surpriseJob.job.nom}.{" "}
          {result.surpriseJob.job.resume}
        </p>
      )}

      <p className="mt-10 max-w-[680px] text-[20px] leading-snug">{phrase}</p>

      <section className="mt-10 max-w-[680px]">
        <h2 className="font-display text-2xl font-semibold">Pour commencer</h2>
        <Card className="mt-6">
          <p className="font-medium">Lire le livre 3W, UN BITCOIN</p>
          <p className="mt-1 text-[15px]">Lecture en ligne, sans téléchargement.</p>
          <ButtonLink href="/livre" variant="secondary" className="mt-4">
            Ouvrir le livre
          </ButtonLink>
          {result.socleCourses[0] && (
            <p className="mt-6 border-t border-stone pt-4 text-[15px]">
              Cours court : {result.socleCourses[0].titre}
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
      </section>

      {openJob && (
        <section className="mt-8 max-w-[680px]">
          {result.topJobs
            .filter((item) => item.job.id === openJob)
            .map((item) => (
              <div key={item.job.id}>
                {item.recommendedCourses.length === 0 ? (
                  <p>
                    Pas encore de cours pour ce métier. Commencez par le livre
                    et les bases.
                  </p>
                ) : (
                  <ul className="space-y-3">
                    {item.recommendedCourses.map((course) => (
                      <li key={course.id}>
                        <a
                          href={course.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline-offset-4 hover:underline"
                        >
                          {course.titre}
                        </a>
                        <span className="text-[15px]"> · {course.plateforme}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
        </section>
      )}

      <div className="mt-8 max-w-[680px]">
        <Accordion title="Pour aller plus loin">
          <ul className="space-y-3">
            {result.topJobs.flatMap((item) =>
              item.deepDiveCourses.map((course) => (
                <li key={`${item.job.id}-${course.id}`}>
                  <a
                    href={course.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline-offset-4 hover:underline"
                  >
                    {course.titre}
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
          <ol className="list-decimal space-y-2 pl-5">
            {visibility.slice(0, 3).map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </Accordion>
      </div>

      {result.cta.isEnterprise && (
        <ButtonLink href="/entreprises" className="mt-10">
          Aider mon entreprise
        </ButtonLink>
      )}
    </div>
  );
}
