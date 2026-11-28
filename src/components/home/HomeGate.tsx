"use client";

import Link from "next/link";
import { useWallet } from "@solana/wallet-adapter-react";
import { useEffect, useState } from "react";
import { readQuizDraft } from "@/lib/quiz-draft";
import { Button, ButtonLink } from "../ui/Button";
import { Card } from "../ui/Card";
import { ProgressBar } from "../ui/ProgressBar";
import { useWalletUi } from "../shell/wallet-ui";

const CARDS = [
  {
    href: "/livre",
    title: "Le livre",
    text: "Lecture en ligne de 3W, UN BITCOIN.",
  },
  {
    href: "/lecons",
    title: "Les leçons",
    text: "Cinq leçons courtes de finance décentralisée.",
  },
  {
    href: "/examen",
    title: "Le certificat",
    text: "Examen à 28/30, puis 5 $ en SOL.",
  },
];

export function HomeGate() {
  const { connected } = useWallet();
  const { openWallet, openGuide } = useWalletUi();
  const [draft, setDraft] = useState({ step: 0, submitted: false, total: 10 });

  useEffect(() => {
    const saved = readQuizDraft();
    const answered = Object.values(saved.answers).filter((value) =>
      Array.isArray(value) ? value.length > 0 : Boolean(value)
    ).length;
    setDraft({
      step: answered,
      submitted: saved.submitted,
      total: 10,
    });
  }, [connected]);

  if (!connected) {
    return (
      <section className="flex min-h-[calc(100vh-12rem)] max-w-[720px] flex-col justify-center py-16">
        <h1 className="home-rise max-w-[16ch] text-balance">
          Le livre se lit ici.
        </h1>
        <p className="home-rise-late mt-8 max-w-[46ch]">
          Connectez un wallet pour lire 3W, UN BITCOIN. L&apos;examen, à 28
          bonnes réponses sur 30, ouvre le certificat à 5 dollars en SOL.
        </p>
        <Button onClick={openWallet} className="home-rise-late mt-10 w-fit">
          Continuer avec un wallet
        </Button>
        <button
          type="button"
          onClick={openGuide}
          className="mt-4 w-fit text-left text-[15px] underline-offset-4 hover:underline"
        >
          Je n&apos;ai pas encore de wallet
        </button>
        <nav aria-label="Avant d'entrer" className="mt-16 flex flex-wrap gap-x-8 gap-y-3">
          <Link href="/livre" className="underline-offset-4 hover:underline">
            Le livre
          </Link>
          <Link href="/lecons" className="underline-offset-4 hover:underline">
            Les leçons
          </Link>
          <Link href="/verifier" className="underline-offset-4 hover:underline">
            Vérifier un certificat
          </Link>
        </nav>
      </section>
    );
  }

  const started = draft.step > 0 && !draft.submitted;
  const label = draft.submitted
    ? "Voir mes métiers"
    : started
      ? "Reprendre le quiz"
      : "Faire le quiz";
  const href = draft.submitted ? "/resultat" : "/quiz";

  return (
    <div className="pb-8">
      <section className="max-w-[680px]">
        <h1 className="home-rise max-w-[16ch]">
          Reprendre 3W, UN BITCOIN
        </h1>
        <p className="mt-6 max-w-[42ch]">
          Sept blocs se lisent ici. L&apos;examen s&apos;ouvre quand ils sont
          lus, jusqu&apos;au bas de chaque page.
        </p>
        {started && (
          <div className="mt-6 max-w-md">
            <ProgressBar
              value={draft.step}
              max={draft.total}
              label={`${draft.step} sur ${draft.total}`}
            />
          </div>
        )}
        <ButtonLink href="/livre" className="home-rise-late mt-8">
          Ouvrir le livre
        </ButtonLink>
        <ButtonLink href={href} variant="text" className="mt-4">
          {label}
        </ButtonLink>
        <p className="mt-3 text-[15px] text-ink/70">
          Le quiz oriente. Il ne certifie pas. Environ 3 minutes.
        </p>
      </section>

      <section className="mt-14 grid gap-6 lg:mt-24 lg:grid-cols-3">
        {CARDS.map((card) => (
          <Card key={card.href} hover>
            <h2 className="font-display text-xl font-semibold tracking-normal">
              {card.title}
            </h2>
            <p className="mt-3 max-w-[28ch] text-[15px]">{card.text}</p>
            <Link href={card.href} className="mt-6 inline-block underline-offset-4 hover:underline">
              Voir
            </Link>
          </Card>
        ))}
      </section>
    </div>
  );
}
