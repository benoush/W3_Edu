"use client";

import Link from "next/link";
import { useWallet } from "@solana/wallet-adapter-react";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  LockKeyhole,
  Wallet,
} from "lucide-react";
import { useEffect, useState } from "react";
import { readQuizDraft } from "@/lib/quiz-draft";
import { shortenAddress } from "@/lib/format";
import { Button, ButtonLink } from "../ui/Button";
import { Card } from "../ui/Card";
import { ProgressBar } from "../ui/ProgressBar";
import { useWalletUi } from "../shell/wallet-ui";

const CARDS = [
  {
    href: "/livre",
    title: "Le livre",
    text: "Lecture en ligne de 3W, UN BITCOIN.",
    icon: BookOpen,
    tone: "bg-sage/15 text-sage-deep",
  },
  {
    href: "/lecons",
    title: "Les leçons",
    text: "Cinq leçons courtes de finance décentralisée.",
    icon: Compass,
    tone: "bg-amber/20 text-ink",
  },
  {
    href: "/examen",
    title: "Le certificat",
    text: "Examen à 28/30, puis 5 $ en SOL.",
    icon: Award,
    tone: "bg-ink/5 text-ink",
  },
];

export function HomeGate() {
  const { connected, publicKey } = useWallet();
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
      <div className="py-10 sm:py-16">
        <section className="grid min-h-[min(620px,calc(100vh-12rem))] items-center gap-12 lg:grid-cols-[1.05fr_.95fr]">
          <div className="home-rise max-w-xl">
            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-sage/30 bg-sage/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-ink">
              <span className="h-2 w-2 rounded-full bg-sage-deep" />
              APPRENDRE · COMPRENDRE · CERTIFIER
            </p>
            <h1 className="max-w-[13ch] text-balance text-4xl sm:text-5xl">
              Votre parcours Web3 commence ici.
            </h1>
            <p className="home-rise-late mt-6 max-w-[48ch] text-[16px] text-ink/75 sm:text-lg">
              Connectez un wallet Solana pour lire <em>3W, UN BITCOIN</em>,
              explorer les métiers Web3 et découvrir la DeFi. L&apos;examen
              ouvre le certificat à partir de 28 bonnes réponses sur 30.
            </p>
            <div className="home-rise-late mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              <Button
                onClick={openWallet}
                aria-label="Continuer avec un wallet"
                className="w-full gap-2 rounded-full px-3 shadow-[0_8px_24px_rgba(16,26,20,0.12)] sm:w-auto sm:gap-3 sm:px-6"
              >
                <Wallet className="h-4 w-4" aria-hidden />
                <span className="sm:hidden">Me connecter</span>
                <span className="hidden sm:inline">Continuer avec un wallet</span>
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Button>
              <button
                type="button"
                onClick={openGuide}
                className="text-left text-[15px] text-ink/75 underline decoration-stone underline-offset-4 transition hover:text-ink hover:decoration-ink"
              >
                Je n&apos;ai pas encore de wallet
              </button>
            </div>
            <p className="mt-5 flex items-center gap-2 text-sm text-ink/60">
              <LockKeyhole className="h-4 w-4 text-sage-deep" aria-hidden />
              Votre phrase secrète reste privée. Elle ne nous est jamais demandée.
            </p>
          </div>

          <div className="home-rise-late relative mx-auto w-full max-w-[560px]">
            <div
              aria-hidden
              className="absolute -inset-5 rounded-[3rem] bg-sage/10 blur-2xl"
            />
            <div className="relative overflow-hidden rounded-[2rem] border border-stone bg-white/85 p-5 shadow-[0_16px_48px_rgba(16,26,20,0.08)] sm:p-7">
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-ink/55">
                  Un parcours, à votre rythme
                </span>
                <span className="grid h-10 w-10 place-items-center rounded-full bg-sage/15 text-sage-deep">
                  <Compass className="h-5 w-5" aria-hidden />
                </span>
              </div>
              <div className="mt-7 rounded-2xl bg-paper p-5 sm:p-6">
                <p className="font-display text-2xl font-bold tracking-tight">3W</p>
                <p className="mt-1 text-sm text-ink/60">
                  Comprendre avant de se lancer.
                </p>
                <div className="mt-6 space-y-3">
                  <div className="flex items-center gap-3 rounded-xl border border-stone bg-white px-3.5 py-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-sage/15 text-sage-deep">
                      <BookOpen className="h-4 w-4" aria-hidden />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold">Lire</span>
                      <span className="block text-xs text-ink/55">Le livre et les leçons</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-3 rounded-xl border border-stone bg-white px-3.5 py-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-amber/20 text-ink">
                      <Compass className="h-4 w-4" aria-hidden />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold">Explorer</span>
                      <span className="block text-xs text-ink/55">Les métiers du Web3</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-3 rounded-xl border border-stone bg-white px-3.5 py-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-sage/15 text-sage-deep">
                      <Award className="h-4 w-4" aria-hidden />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold">Valider</span>
                      <span className="block text-xs text-ink/55">Un certificat sur Solana</span>
                    </span>
                  </div>
                </div>
              </div>
              <p className="mt-5 text-center text-xs text-ink/55">
                Phantom · Solflare · Backpack et wallets compatibles
              </p>
            </div>
          </div>
        </section>

        <nav
          aria-label="Avant d'entrer"
          className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-stone pt-5 text-sm text-ink/70"
        >
          <span className="font-medium text-ink/50">Explorer librement</span>
          <Link href="/livre" className="underline-offset-4 hover:text-ink hover:underline">
            Le livre
          </Link>
          <Link href="/lecons" className="underline-offset-4 hover:text-ink hover:underline">
            Les leçons
          </Link>
          <Link href="/verifier" className="underline-offset-4 hover:text-ink hover:underline">
            Vérifier un certificat
          </Link>
        </nav>
      </div>
    );
  }

  const started = draft.step > 0 && !draft.submitted;
  const label = draft.submitted
    ? "Voir mes métiers"
    : started
      ? "Reprendre le quiz"
      : "Faire le quiz";
  const href = draft.submitted ? "/resultat" : "/quiz";
  const walletAddress = shortenAddress(publicKey?.toBase58());

  return (
    <div className="space-y-12 pb-12">
      <section className="relative overflow-hidden rounded-[2rem] border border-sage/30 bg-gradient-to-br from-sage/20 via-paper to-amber/20 p-6 sm:p-10">
        <div
          aria-hidden
          className="absolute -right-16 -top-24 h-64 w-64 rounded-full bg-sage/25 blur-3xl"
        />
        <div
          aria-hidden
          className="absolute -bottom-16 right-1/3 h-40 w-40 rounded-full bg-amber/20 blur-3xl"
        />
        <div className="relative grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-sage/30 bg-white/70 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-ink/70">
              <span className="h-2 w-2 rounded-full bg-sage-deep" />
              Votre espace 3W
            </p>
            <h1 className="home-rise mt-5 max-w-[16ch] text-3xl sm:text-4xl">
              Reprendre 3W, UN BITCOIN
            </h1>
            <p className="mt-4 max-w-[48ch] text-[15px] text-ink/70 sm:text-base">
              Poursuivez votre lecture ou reprenez le quiz d&apos;orientation là
              où vous l&apos;avez laissé.
            </p>
            {started && (
              <div className="mt-6 max-w-md rounded-2xl border border-white/70 bg-white/60 p-4">
                <ProgressBar
                  value={draft.step}
                  max={draft.total}
                  label={`Quiz : ${draft.step} sur ${draft.total}`}
                />
              </div>
            )}
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
              <ButtonLink
                href="/livre"
                className="home-rise-late gap-2 rounded-full shadow-[0_6px_18px_rgba(16,26,20,0.12)]"
              >
                <BookOpen className="h-4 w-4" aria-hidden />
                Ouvrir le livre
                <ArrowRight className="h-4 w-4" aria-hidden />
              </ButtonLink>
              <ButtonLink href={href} variant="text" className="gap-1.5 font-medium">
                {label}
                <ArrowRight className="h-4 w-4" aria-hidden />
              </ButtonLink>
            </div>
            <p className="mt-4 text-sm text-ink/60">
              Le quiz oriente, il ne certifie pas. Environ 3 minutes.
            </p>
          </div>

          <aside className="w-full rounded-2xl border border-white/70 bg-white/75 p-5 shadow-[0_8px_24px_rgba(16,26,20,0.05)] backdrop-blur">
            <p className="flex items-center gap-2 text-sm font-semibold text-ink">
              <CheckCircle2 className="h-4 w-4 text-sage-deep" aria-hidden />
              Wallet connecté
            </p>
            {walletAddress && (
              <p className="mt-2 font-mono text-sm text-ink/65">
                {walletAddress}
              </p>
            )}
            <p className="mt-4 border-t border-stone pt-3 text-xs leading-relaxed text-ink/60">
              Votre wallet vous permet de signer et de recevoir vos certificats.
              Vos clés restent sous votre contrôle.
            </p>
          </aside>
        </div>
      </section>

      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sage-deep">
              Continuer
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold tracking-normal">
              Votre parcours d&apos;apprentissage
            </h2>
          </div>
          <p className="max-w-[32ch] text-sm text-ink/60">
            Choisissez une étape et avancez à votre rythme.
          </p>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
        {CARDS.map((card) => (
          <Card
            key={card.href}
            hover
            className="group border-stone bg-white transition hover:-translate-y-0.5 hover:border-sage"
          >
            <div className="flex items-start justify-between gap-4">
              <span className={`grid h-11 w-11 place-items-center rounded-xl ${card.tone}`}>
                <card.icon className="h-5 w-5" aria-hidden />
              </span>
              <ArrowUpRight className="h-4 w-4 text-ink/40 transition group-hover:text-sage-deep" aria-hidden />
            </div>
            <h3 className="mt-5 font-display text-xl font-semibold tracking-normal">
              {card.title}
            </h3>
            <p className="mt-2 min-h-12 max-w-[28ch] text-[15px] text-ink/65">
              {card.text}
            </p>
            <Link
              href={card.href}
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-ink underline decoration-stone underline-offset-4 transition hover:decoration-sage-deep"
            >
              Explorer
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </Card>
        ))}
        </div>
      </section>
    </div>
  );
}
