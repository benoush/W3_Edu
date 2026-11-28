"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { ArrowLeft, ArrowRight, Check, Compass, LockKeyhole, Sparkles } from "lucide-react";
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

  const completedAnswers = Object.values(draft.answers).filter((value) =>
    Array.isArray(value) ? value.length > 0 : Boolean(value.trim())
  ).length;

  return (
    <section className="space-y-6 pb-16">
      <header className="rounded-[2rem] border border-sage/30 bg-gradient-to-br from-sage/20 via-paper to-amber/15 p-6 sm:p-8 lg:p-10">
        <p className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/70 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-sage-deep">
          <Compass className="h-4 w-4" aria-hidden />
          {quiz.meta.nom} · {quiz.meta.duree_estimee_minutes} min
        </p>
        <div className="mt-5 grid items-end gap-6 lg:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <h1 className="max-w-[22ch] text-3xl sm:text-4xl">
              Découvrez les métiers Web3 qui vous ressemblent.
            </h1>
            <p className="mt-4 max-w-[65ch] text-[15px] leading-relaxed text-ink/70 sm:text-base">
              Dix questions pour relier vos compétences à de nouvelles pistes
              professionnelles. Votre progression est enregistrée sur cet appareil.
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-white/70 bg-white/75 px-4 py-3 shadow-sm">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-amber/20 text-ink">
              <Sparkles className="h-5 w-5" aria-hidden />
            </span>
            <span>
              <span className="block text-xs text-ink/55">Réponses données</span>
              <span className="block font-display text-lg font-semibold">
                {completedAnswers} <span className="text-sm font-medium text-ink/55">/ {total}</span>
              </span>
            </span>
          </div>
        </div>
      </header>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div className="rounded-[2rem] border border-stone bg-white p-5 shadow-sm sm:p-8 lg:p-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="rounded-full bg-sage/15 px-3 py-1.5 text-xs font-semibold text-sage-deep">
              Question {draft.stepIndex + 1} sur {total}
            </p>
            <p className="text-sm font-medium text-ink/60">
              {Math.round(((draft.stepIndex + 1) / total) * 100)} % du parcours
            </p>
          </div>
          <div className="mt-4">
            <ProgressBar
              value={draft.stepIndex + 1}
              max={total}
              label={`Progression · ${draft.stepIndex + 1} sur ${total}`}
            />
          </div>

          <div className="mt-8 border-b border-stone pb-6">
            <h2 className="max-w-[38ch] font-display text-2xl font-semibold leading-tight sm:text-3xl">
              {question.texte}
            </h2>
            {question.aide && (
              <p className="mt-3 max-w-[60ch] text-[15px] leading-relaxed text-ink/65">
                {question.aide}
              </p>
            )}
            {question.type === "choix_multiple" && (
              <p className="mt-3 inline-flex rounded-full bg-amber/15 px-3 py-1.5 text-sm font-medium text-ink/75">
                Jusqu&apos;à {question.max_choix ?? 3} réponses ·{" "}
                {draft.answers.q4.length} sélectionnée(s)
              </p>
            )}
          </div>

          <div className="mt-6 grid gap-3 md:grid-cols-2">
            {question.type === "texte_libre" ? (
              <div className="md:col-span-2">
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
            <p id="quiz-error" className="mt-4 rounded-xl bg-revoked-soft p-3 text-sm text-revoked" role="alert">
              Choisissez une réponse pour continuer.
            </p>
          )}

          <div className="mt-8 flex flex-col-reverse gap-3 border-t border-stone pt-6 sm:flex-row sm:items-center sm:justify-between">
            <Button
              variant="secondary"
              disabled={draft.stepIndex === 0}
              onClick={() => {
                setAttempted(false);
                persist({ ...draft, stepIndex: Math.max(0, draft.stepIndex - 1) });
              }}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden />
              Précédent
            </Button>
            <Button onClick={goNext} disabled={!valid} aria-describedby="quiz-error">
              {draft.stepIndex === total - 1 ? "Voir mes métiers" : "Suivant"}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Button>
          </div>
        </div>

        <aside className="space-y-4 xl:sticky xl:top-28">
          <div className="rounded-2xl border border-sage/25 bg-gradient-to-br from-sage/10 to-white p-5">
            <p className="font-display text-lg font-semibold">Votre parcours</p>
            <ol className="mt-4 grid grid-cols-5 gap-2 xl:grid-cols-2">
              {quiz.questions.map((item, itemIndex) => {
                const answeredValue = draft.answers[item.id as keyof OrientationAnswers];
                const answered = Array.isArray(answeredValue)
                  ? answeredValue.length > 0
                  : Boolean(answeredValue.trim());
                const current = itemIndex === draft.stepIndex;
                return (
                  <li
                    key={item.id}
                    aria-current={current ? "step" : undefined}
                    aria-label={`Question ${itemIndex + 1}${answered ? ", répondue" : ""}${current ? ", en cours" : ""}`}
                    className={`grid h-9 w-9 place-items-center rounded-xl text-xs font-semibold ${
                      current
                        ? "bg-ink text-white ring-2 ring-sage ring-offset-2"
                        : answered
                          ? "bg-sage/20 text-sage-deep"
                          : "bg-paper text-ink/45"
                    }`}
                  >
                    {answered && !current ? (
                      <Check className="h-4 w-4" aria-hidden />
                    ) : (
                      itemIndex + 1
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
          <div className="rounded-2xl border border-amber/25 bg-amber/10 p-5">
            <p className="font-semibold text-ink">À savoir</p>
            <p className="mt-2 text-sm leading-relaxed text-ink/70">
              Ce quiz vous oriente vers des pistes à explorer. Il ne délivre pas
              de certificat et il n&apos;y a pas de mauvaise réponse.
            </p>
          </div>
          <div className="flex items-start gap-3 rounded-2xl border border-stone bg-white/80 p-4 text-sm text-ink/65">
            <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-sage-deep" aria-hidden />
            Vos réponses restent enregistrées sur cet appareil.
          </div>
        </aside>
      </div>
    </section>
  );
}
