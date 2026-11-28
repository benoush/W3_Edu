"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useWallet } from "@solana/wallet-adapter-react";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  HelpCircle,
  Lock,
  ShieldCheck,
  User,
  Users,
  Wallet,
} from "lucide-react";
import { usePlatform } from "./SolanaWalletProvider";
import { useAppPreferences } from "./AppPreferences";
import { useWalletUi } from "./shell/wallet-ui";
import { translate } from "@/lib/i18n";

interface WalletConnectGateProps {
  children: React.ReactNode;
  sectionName?: string;
}

/**
 * Première page : se connecter avec un wallet Solana (`connexion.md`).
 * L'e-mail ne remplace pas le wallet ; il reste facultatif après connexion.
 */
export function WalletConnectGate({
  children,
  sectionName,
}: WalletConnectGateProps) {
  const { connected } = useWallet();
  const { openWallet } = useWalletUi();
  const { role, setRole } = usePlatform();
  const { language } = useAppPreferences();
  const t = (text: string) => translate(text, language);
  const [showWalletGuide, setShowWalletGuide] = useState(false);

  if (connected) {
    return <>{children}</>;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 py-6 sm:py-10">
      <div className="space-y-7 rounded-[2rem] border border-stone bg-white p-5 shadow-[0_16px_48px_rgba(16,26,20,0.07)] sm:p-9">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-sage/30 bg-sage/10 px-3 py-1 text-xs font-medium text-ink/75">
            <Wallet className="h-3.5 w-3.5 text-sage-deep" />
            {t("Entrée par wallet Solana • Aucune phrase secrète demandée")}
          </div>
          <h1 className="max-w-[18ch] text-3xl font-bold text-ink sm:text-4xl">
            {t("Entrer sur la plateforme")}
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-ink/70 sm:text-base">
            {sectionName
              ? `${t("Pour accéder à")} ${t(sectionName)}`
              : t("Pour accéder au quiz d'orientation, au livre en lecture seule, aux leçons DeFi et aux certificats")}
            {t(", connectez un wallet Solana (Phantom, Solflare, Backpack ou autre wallet détecté). C'est votre compte : il servira aussi à signer votre certificat et à régler les 5 $ en SOL uniquement si vous demandez une émission.")}
          </p>
        </div>

        {/* Choix du rôle selon connexion.md */}
        <div className="space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink/55">
            {t("Choisissez votre rôle")}
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setRole("apprenant")}
              className={`cursor-pointer rounded-2xl border p-4 text-left transition ${
                role === "apprenant"
                  ? "border-sage-deep bg-sage/10"
                  : "border-stone bg-paper hover:border-sage"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
                  <User className="h-4 w-4 text-sage-deep" />
                  {t("Apprenant")}
                </span>
                {role === "apprenant" && (
                  <CheckCircle2 className="h-4 w-4 text-sage-deep" />
                )}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-ink/65">
                {t("Orientation métier, lecture de")} <em>3W, UN BITCOIN</em>, {t("leçons DeFi, examen (28/30) et signature de vos certificats.")}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setRole("formateur")}
              className={`cursor-pointer rounded-2xl border p-4 text-left transition ${
                role === "formateur"
                  ? "border-amber bg-amber/10"
                  : "border-stone bg-paper hover:border-amber"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
                  <Users className="h-4 w-4 text-ink/70" />
                  {t("Formateur d'une école")}
                </span>
                {role === "formateur" && (
                  <CheckCircle2 className="h-4 w-4 text-ink/70" />
                )}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-ink/65">
                {t("Certifiez vos apprenants en fin de formation (double signature formateur + apprenant, 5 $ en SOL par certificat).")}
              </p>
            </button>
          </div>
        </div>

        {/* Bouton principal : Continuer avec un wallet */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={openWallet}
            className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full bg-ink px-6 py-4 text-base font-semibold text-paper shadow-[0_8px_24px_rgba(16,26,20,0.12)] transition hover:bg-sage hover:text-ink active:scale-[0.99]"
          >
            <Wallet className="h-5 w-5" />
            {t("Continuer avec un wallet")}
            <ArrowRight className="h-4 w-4" />
          </button>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink/60">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-sage-deep" />
              {t("Phantom • Solflare • Backpack • Wallets Solana compatibles")}
            </span>
            <button
              type="button"
              onClick={() => setShowWalletGuide((v) => !v)}
              className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-sage-deep underline underline-offset-4 hover:text-ink"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              {t("Je n'ai pas encore de wallet")}
            </button>
          </div>
        </div>

        {/* Rassurance sécurité & pourquoi pas d'e-mail en entrée */}
        <div className="space-y-1.5 rounded-2xl border border-stone bg-paper p-4 text-xs text-ink/65">
          <p className="font-semibold text-ink">
            {t("Pourquoi pas une inscription par e-mail ?")}
          </p>
          <p>
            {t("La plateforme demande seulement de connecter et, plus tard, de signer. Elle ne demande jamais votre phrase secrète. Un e-mail reste facultatif après connexion (pour recevoir un lien ou un contact école), mais n'ouvre pas la plateforme à lui seul.")}
          </p>
        </div>

        {/* Guide tiré du livre si l'utilisateur n'a pas encore de wallet */}
        {showWalletGuide && (
          <div className="space-y-3 rounded-2xl border border-sage/30 bg-sage/5 p-5 text-sm text-ink/80">
            <p className="font-bold text-ink">
              {t("Créer votre premier wallet Solana en 3 minutes (extrait de")}{" "}
              <em>3W, UN BITCOIN</em>)
            </p>
            <ol className="list-decimal space-y-2 pl-5 text-xs text-ink/70 sm:text-sm">
              <li>
                {t("Installez l'extension ou l'application officielle")}{" "}
                <a
                  href="https://phantom.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sage-deep underline"
                >
                  Phantom
                </a>
                ,{" "}
                <a
                  href="https://solflare.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sage-deep underline"
                >
                  Solflare
                </a>{" "}
                ou{" "}
                <a
                  href="https://backpack.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sage-deep underline"
                >
                  Backpack
                </a>
                .
              </li>
              <li>
                {t("Créez un nouveau wallet et")}{" "}
                <strong>
                  notez votre phrase secrète (12 ou 24 mots) sur papier, hors
                  ligne
                </strong>
                {t(". Ne faites pas de capture d'écran et ne la partagez avec personne (ni avec un formateur, ni avec cette plateforme).")}
              </li>
              <li>
                {t("Pour la démo sur Solana Devnet, activez le mode")}{" "}
                <strong>Testnet / Solana Devnet</strong> dans les paramètres
                {t("développeur du wallet, puis revenez cliquer sur")}{" "}
                <strong>Continuer avec un wallet</strong>.
              </li>
            </ol>
          </div>
        )}
      </div>

      {/* Accès publics sans wallet */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Link
          href="/verifier"
          className="flex items-center justify-between gap-3 rounded-2xl border border-stone bg-white p-4 transition hover:border-sage hover:shadow-[0_4px_16px_rgba(16,26,20,0.06)]"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sage/15">
              <ShieldCheck className="h-5 w-5 text-sage-deep" />
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">
                {t("Vérifier un certificat (/verifier)")}
              </p>
              <p className="text-xs text-ink/60">
                {t("Page publique sans connexion wallet")}
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-ink/50" />
        </Link>

        <Link
          href="/entreprises"
          className="flex items-center justify-between gap-3 rounded-2xl border border-stone bg-white p-4 transition hover:border-amber hover:shadow-[0_4px_16px_rgba(16,26,20,0.06)]"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber/20">
              <Building2 className="h-5 w-5 text-ink/70" />
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">
                {t("Consultation entreprises")}
              </p>
              <p className="text-xs text-ink/60">
                {t("Paiements, trésorerie stablecoins & emprunt DeFi")}
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-ink/50" />
        </Link>
      </div>
    </div>
  );
}
