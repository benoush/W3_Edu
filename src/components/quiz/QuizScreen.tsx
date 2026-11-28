"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import type { OrientationQuizData } from "@/lib/content-loader";
import {
  EMPTY_ANSWERS,
  readQuizDraft,
  writeQuizDraft,
  type QuizDraft,
} from "@/lib/quiz-draft";
import type { OrientationAnswers } from "@/lib/orientation-engine";
import { Button } from "../ui/Button";
import { Choice } from "../ui/Choice";
import { LockedCard } from "../ui/LockedCard";
import { ProgressBar } from "../ui/ProgressBar";
import { TextArea } from "../ui/Field";

export function QuizScreen({ quiz }: { quiz: OrientationQuizData }) {
  const { connected } = useWallet();
  const router = useRouter();
  const [draft, setDraft] = useState<QuizDraft>({
    stepIndex: 0,
    answers: EMPTY_ANSWERS,
    submitted: false,
  });
  const [ready, setReady] = useState(false);
  const [attempted, setAttempted] = useState(false);

  useEffect(() => {
    const saved = readQuizDraft();
    setDraft(saved.submitted ? { ...saved, submitted: false } : saved);
    setReady(true);
  }, []);

  const question = quiz.questions[draft.stepIndex];
  const total = quiz.questions.length;

  const valid = useMemo(() => {
    if (!question) return false;
    if (!question.obligatoire) return true;
    const value = draft.answers[question.id as keyof OrientationAnswers];
    if (Array.isArray(value)) return value.length > 0;
    return typeof value === "string" && value.trim().length > 0;
  }, [draft.answers, question]);

  if (!connected) {
    return (
      <LockedCard sentence="Connectez un wallet pour passer le quiz. Un wallet est l'application qui signe à votre place, sans partager la phrase secrète." />
    );
  }

  if (!ready || !question) return <div className="h-40 rounded-2xl bg-stone" />;

  const persist = (next: QuizDraft) => {
    setDraft(next);
    writeQuizDraft(next);
  };

  const goNext = () => {
    if (!valid) {
      setAttempted(true);
      return;
    }
    setAttempted(false);
    if (draft.stepIndex < total - 1) {
      persist({ ...draft, stepIndex: draft.stepIndex + 1 });
      return;
    }
    writeQuizDraft({ ...draft, submitted: true });
    router.push("/resultat");
  };

  const selectSingle = (optionId: string) => {
    persist({
      ...draft,
      answers: { ...draft.answers, [question.id]: optionId },
    });
  };

  const toggleMulti = (optionId: string) => {
    const max = question.max_choix ?? 3;
    const current = draft.answers.q4;
    const next = current.includes(optionId)
      ? current.filter((id) => id !== optionId)
      : current.length >= max
        ? current
        : [...current, optionId];
    persist({ ...draft, answers: { ...draft.answers, q4: next } });
  };

  return (
    <section className="mx-auto max-w-[680px] pb-28">
      <ProgressBar
        value={draft.stepIndex + 1}
        max={total}
        label={`${draft.stepIndex + 1} sur ${total}`}
      />
      <h2 className="mt-8 font-display text-[26px] font-semibold">{question.texte}</h2>
      {question.type === "choix_multiple" && (
        <p className="mt-3 text-[15px]">
          Choisissez jusqu&apos;à {question.max_choix ?? 3} réponses.{" "}
          {draft.answers.q4.length} sur {question.max_choix ?? 3} choisis.
        </p>
      )}

      <div className="mt-8 grid gap-3 lg:grid-cols-2">
        {question.type === "texte_libre" ? (
          <div className="lg:col-span-2">
            <TextArea
              id="q9"
              label="Vos compétences"
              maxLength={question.max_caracteres ?? 500}
              value={draft.answers.q9}
              error={
                attempted && !valid
                  ? "Choisissez une réponse pour continuer."
                  : undefined
              }
              footer={
                <span>
                  {draft.answers.q9.length} / {question.max_caracteres ?? 500}
                </span>
              }
              onChange={(event) =>
                persist({
                  ...draft,
                  answers: {
                    ...draft.answers,
                    q9: event.target.value.slice(0, question.max_caracteres ?? 500),
                  },
                })
              }
            />
          </div>
        ) : (
          question.options?.map((option) => {
            const checked =
              question.type === "choix_multiple"
                ? draft.answers.q4.includes(option.id)
                : draft.answers[question.id as keyof OrientationAnswers] === option.id;
            const blocked =
              question.type === "choix_multiple" &&
              !checked &&
              draft.answers.q4.length >= (question.max_choix ?? 3);
            return (
              <Choice
                key={option.id}
                type={question.type === "choix_multiple" ? "checkbox" : "radio"}
                name={question.id}
                value={option.id}
                label={option.label}
                checked={Boolean(checked)}
                disabled={blocked}
                onChange={() =>
                  question.type === "choix_multiple"
                    ? toggleMulti(option.id)
                    : selectSingle(option.id)
                }
              />
            );
          })
        )}
      </div>

      {attempted && !valid && question.type !== "texte_libre" && (
        <p id="quiz-error" className="mt-4 text-[15px] text-revoked" role="alert">
          Choisissez une réponse pour continuer.
        </p>
      )}

      <div className="mt-10 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button
          variant="secondary"
          disabled={draft.stepIndex === 0}
          onClick={() => {
            setAttempted(false);
            persist({ ...draft, stepIndex: Math.max(0, draft.stepIndex - 1) });
          }}
        >
          Précédent
        </Button>
        <Button onClick={goNext} disabled={!valid} aria-describedby="quiz-error">
          {draft.stepIndex === total - 1 ? "Voir mes métiers" : "Suivant"}
        </Button>
      </div>
      <p className="mt-8 text-[15px] text-ink/70">
        Ce quiz oriente. Il ne crée pas de certificat.
      </p>
    </section>
  );
}
