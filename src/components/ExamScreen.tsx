"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useWallet } from "@solana/wallet-adapter-react";
import { writeExamPass } from "@/lib/exam-pass";
import { usePlatform } from "./SolanaWalletProvider";
import { Button, ButtonLink } from "./ui/Button";
import { Choice } from "./ui/Choice";
import { LockedCard } from "./ui/LockedCard";
import { ProgressBar } from "./ui/ProgressBar";

interface Question {
  id: string;
  texte: string;
  options: Array<{ id: string; label: string }>;
}

const DEMO_WALLET = "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU";

export function ExamScreen({
  questions,
  passingScore,
  preview,
}: {
  questions: Question[];
  passingScore: number;
  preview: boolean;
}) {
  const { connected, publicKey } = useWallet();
  const { isBookCompleted } = usePlatform();
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{
    score: number;
    totalQuestions: number;
    passingScore: number;
    passed: boolean;
    passToken?: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [grading, setGrading] = useState(false);
  const [reviewing, setReviewing] = useState(false);

  if (!connected && !preview) {
    return (
      <LockedCard sentence="Connectez un wallet pour passer l'examen. Il est gratuit." />
    );
  }

  if (!isBookCompleted && !preview) {
    return (
      <div className="mx-auto max-w-[680px]">
        <h1>Lisez le livre d&apos;abord</h1>
        <p className="mt-4">
          L&apos;examen de {questions.length} questions s&apos;ouvre après la
          lecture de 3W, UN BITCOIN.
        </p>
        <ButtonLink href="/livre" className="mt-8">
          Ouvrir le livre
        </ButtonLink>
      </div>
    );
  }

  if (result) {
    const ok = result.passed;
    return (
      <section className="mx-auto max-w-[680px] text-center">
        <p className="font-display text-[96px] leading-none font-semibold">
          {result.score}
        </p>
        <p className="mt-2">sur {result.totalQuestions}</p>
        {ok ? (
          <>
            <p className="mt-6">
              Score atteint.{" "}
              {preview
                ? "Voici le rendu du certificat, sans paiement ni transaction."
                : "Vous pouvez établir le certificat."}
            </p>
            {preview ? (
              <ButtonLink
                href={`/apercu-certificat?score=${result.score}`}
                variant="accent"
                className="mt-8"
              >
                Voir l&apos;aperçu du certificat
              </ButtonLink>
            ) : (
              <Button
                variant="accent"
                className="mt-8"
                onClick={() => router.push("/certificat/nouveau")}
              >
                Établir le certificat
              </Button>
            )}
          </>
        ) : (
          <>
            <p className="mt-6">
              Vous avez {result.score} sur {result.totalQuestions}. Il faut au
              moins {result.passingScore} pour le certificat. Relisez le livre
              et repassez l&apos;examen, il est gratuit.
            </p>
            <ButtonLink href="/livre" variant="secondary" className="mt-8">
              Relire le livre
            </ButtonLink>
            <button
              type="button"
              className="mt-4 block w-full underline-offset-4 hover:underline"
              onClick={() => {
                setResult(null);
                setAnswers({});
                setIndex(0);
              }}
            >
              Repasser l&apos;examen
            </button>
          </>
        )}
      </section>
    );
  }

  const question = questions[index];
  const picked = answers[question.id];
  const unanswered = questions.filter((item) => !answers[item.id]).length;

  const submit = async () => {
    const walletAddress = publicKey?.toBase58() ?? (preview ? DEMO_WALLET : "");
    if (!walletAddress) return;
    setGrading(true);
    setError(null);
    try {
      const response = await fetch("/api/exam/grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          walletAddress,
          answers,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Impossible de corriger.");
      writeExamPass({
        wallet: walletAddress,
        score: data.score,
        totalQuestions: data.totalQuestions,
        passingScore: data.passingScore,
        passToken: data.passToken,
        passed: data.passed,
      });
      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de charger cette page."
      );
    } finally {
      setGrading(false);
    }
  };

  if (reviewing) {
    return (
      <section className="mx-auto max-w-[680px] pb-16">
        <h1>Relire avant le score</h1>
        <p className="mt-4 max-w-[52ch]">
          Le score se calcule à l&apos;envoi. {passingScore} bonnes réponses sur{" "}
          {questions.length} ouvrent le certificat. Vous pouvez encore changer
          une réponse.
        </p>
        <ol className="mt-8 space-y-4">
          {questions.map((item, itemIndex) => {
            const chosen = item.options.find(
              (option) => option.id === answers[item.id]
            );
            return (
              <li key={item.id} className="border-b border-stone pb-4">
                <p>
                  {itemIndex + 1}. {item.texte}
                </p>
                <p className="mt-2">{chosen?.label ?? "Sans réponse"}</p>
                <button
                  type="button"
                  className="mt-2 underline-offset-4 hover:underline"
                  onClick={() => {
                    setIndex(itemIndex);
                    setReviewing(false);
                  }}
                >
                  Modifier
                </button>
              </li>
            );
          })}
        </ol>
        {error && (
          <p className="mt-4 text-revoked" role="alert">
            {error}
          </p>
        )}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
          <Button variant="text" onClick={() => setReviewing(false)}>
            Revenir à la question
          </Button>
          <Button disabled={grading || unanswered > 0} onClick={submit}>
            {grading ? "En attente" : "Voir le score"}
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-[680px] pb-16">
      <ProgressBar
        value={index + 1}
        max={questions.length}
        label={`Question ${index + 1} sur ${questions.length}`}
      />
      <h2 className="mt-8 font-display text-[26px] font-semibold">
        {question.texte}
      </h2>
      <div className="mt-8 grid gap-3">
        {question.options.map((option) => (
          <Choice
            key={option.id}
            name={question.id}
            value={option.id}
            label={option.label}
            checked={picked === option.id}
            onChange={() =>
              setAnswers((current) => ({ ...current, [question.id]: option.id }))
            }
          />
        ))}
      </div>
      {error && (
        <p className="mt-4 text-revoked" role="alert">
          {error}
        </p>
      )}
      <div className="mt-10 flex items-center justify-between gap-4">
        {index > 0 ? (
          <Button variant="text" onClick={() => setIndex((value) => value - 1)}>
            Précédent
          </Button>
        ) : (
          <span />
        )}
        {index < questions.length - 1 ? (
          <Button
            disabled={!picked}
            onClick={() => setIndex((value) => value + 1)}
          >
            Suivant
          </Button>
        ) : (
          <Button disabled={!picked} onClick={() => setReviewing(true)}>
            Relire mes réponses
          </Button>
        )}
      </div>
    </section>
  );
}
