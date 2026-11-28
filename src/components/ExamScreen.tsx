"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useWallet } from "@solana/wallet-adapter-react";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  RotateCcw,
  XCircle,
} from "lucide-react";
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
    passedAt?: string;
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
      <section className="grid gap-6 pb-16 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div
          className={`rounded-[2rem] border p-6 shadow-sm sm:p-9 lg:p-10 ${
            ok
              ? "border-sage/30 bg-gradient-to-br from-sage/20 via-paper to-amber/15"
              : "border-amber/30 bg-gradient-to-br from-amber/20 via-paper to-sage/10"
          }`}
        >
          <p
            className={`inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/70 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] ${
              ok ? "text-sage-deep" : "text-ink/70"
            }`}
          >
            {ok ? (
              <CheckCircle2 className="h-4 w-4" aria-hidden />
            ) : (
              <XCircle className="h-4 w-4" aria-hidden />
            )}
            {ok ? "Examen réussi" : "Examen terminé"}
          </p>
          <h1 className="mt-5 max-w-[20ch] text-3xl sm:text-4xl">
            {ok ? "Félicitations, vous avez réussi." : "Chaque tentative fait progresser."}
          </h1>
          <p className="mt-3 max-w-[56ch] text-[15px] leading-relaxed text-ink/70">
            {ok
              ? "Votre résultat atteint le seuil requis. Vous pouvez maintenant établir votre certificat."
              : `Le certificat s’ouvre à partir de ${result.passingScore} bonnes réponses. Relisez les notions, puis repassez l’examen gratuitement.`}
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-[180px_minmax(0,1fr)]">
            <div className="flex flex-col items-center justify-center rounded-2xl border border-white/75 bg-white/75 p-5 text-center shadow-sm">
              <span className="font-display text-6xl font-bold leading-none text-ink sm:text-7xl">
                {result.score}
              </span>
              <span className="mt-2 text-sm font-medium text-ink/60">
                sur {result.totalQuestions}
              </span>
            </div>
            <div className="flex flex-col justify-center rounded-2xl border border-white/75 bg-white/75 p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="font-semibold text-ink">Votre score</span>
                <span className="font-medium text-ink/60">
                  Seuil : {result.passingScore}/{result.totalQuestions}
                </span>
              </div>
              <div
                className="relative mt-4 h-3 overflow-hidden rounded-full bg-stone"
                role="progressbar"
                aria-label={`Score ${result.score} sur ${result.totalQuestions}`}
                aria-valuenow={result.score}
                aria-valuemin={0}
                aria-valuemax={result.totalQuestions}
              >
                <div
                  className={`h-full rounded-full transition-[width] ${
                    ok ? "bg-sage-deep" : "bg-amber"
                  }`}
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round((result.score / result.totalQuestions) * 100)
                    )}%`,
                  }}
                />
              </div>
              <p className="mt-3 text-sm text-ink/60">
                {ok
                  ? `${result.score - result.passingScore} point(s) au-dessus du seuil requis.`
                  : `${Math.max(0, result.passingScore - result.score)} bonne(s) réponse(s) à gagner pour atteindre le seuil.`}
              </p>
            </div>
          </div>
        </div>

        <aside
          className={`self-start rounded-[2rem] border bg-white p-5 shadow-sm sm:p-6 ${
            ok ? "border-sage/25" : "border-stone"
          }`}
        >
          <span
            className={`grid h-12 w-12 place-items-center rounded-2xl ${
              ok ? "bg-sage/15 text-sage-deep" : "bg-amber/20 text-ink"
            }`}
          >
            {ok ? (
              <Award className="h-6 w-6" aria-hidden />
            ) : (
              <BookOpen className="h-6 w-6" aria-hidden />
            )}
          </span>
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.14em] text-sage-deep">
            Prochaine étape
          </p>
          <h2 className="mt-2 font-display text-xl font-semibold">
            {ok ? "Établir votre certificat" : "Revoir le livre"}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink/65">
            {ok
              ? "Vérifiez les informations de votre certificat avant de le signer et de le publier."
              : "Reprenez les chapitres à votre rythme. Vous pourrez repasser l’examen sans frais."}
          </p>
          {ok ? (
            <Button
              variant="accent"
              className="mt-6 w-full gap-2"
              onClick={() => router.push("/certificat/nouveau")}
            >
              Établir le certificat
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Button>
          ) : (
            <>
              <ButtonLink href="/livre" variant="secondary" className="mt-6 w-full gap-2">
                <BookOpen className="h-4 w-4" aria-hidden />
                Relire le livre
              </ButtonLink>
              <Button
                className="mt-3 w-full gap-2"
                onClick={() => {
                  setResult(null);
                  setAnswers({});
                  setIndex(0);
                }}
              >
                <RotateCcw className="h-4 w-4" aria-hidden />
                Repasser l&apos;examen
              </Button>
            </>
          )}
          <p className="mt-5 border-t border-stone pt-4 text-xs leading-relaxed text-ink/55">
            {ok
              ? "Le certificat est une attestation éducative, pas un diplôme d’État."
              : "Vous gardez votre résultat actuel; une nouvelle tentative ne coûte rien."}
          </p>
        </aside>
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
        passedAt: data.passedAt,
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
