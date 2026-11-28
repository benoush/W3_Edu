"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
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
  const { setVisible } = useWalletModal();
  const { role, setRole } = usePlatform();
  const { language } = useAppPreferences();
  const t = (text: string) => translate(text, language);
  const [showWalletGuide, setShowWalletGuide] = useState(false);

  if (connected) {
    return <>{children}</>;
  }

  return (
    <div className="max-w-3xl mx-auto py-4 space-y-6">
      <div className="rounded-3xl border border-slate-800 bg-slate-900/75 p-6 sm:p-10 shadow-2xl space-y-7">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full">
            <Wallet className="w-3.5 h-3.5" />
            {t("Entrée par wallet Solana • Aucune phrase secrète demandée")}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            {t("Entrer sur la plateforme")}
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            {sectionName
              ? `${t("Pour accéder à")} ${t(sectionName)}`
              : t("Pour accéder au quiz d'orientation, au livre en lecture seule, aux leçons DeFi et aux certificats")}
            {t(", connectez un wallet Solana (Phantom, Solflare, Backpack ou autre wallet détecté). C'est votre compte : il servira aussi à signer votre certificat et à régler les 5 $ en SOL uniquement si vous demandez une émission.")}
          </p>
        </div>

        {/* Choix du rôle selon connexion.md */}
        <div className="space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            {t("Choisissez votre rôle")}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRole("apprenant")}
              className={`text-left rounded-2xl border p-4 transition cursor-pointer ${
                role === "apprenant"
                  ? "border-emerald-500/60 bg-emerald-500/10"
                  : "border-slate-800 bg-slate-950/60 hover:border-slate-700"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-semibold text-white text-sm">
                  <User className="w-4 h-4 text-emerald-400" />
                  {t("Apprenant")}
                </span>
                {role === "apprenant" && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                )}
              </div>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                {t("Orientation métier, lecture de")} <em>3W, UN BITCOIN</em>, {t("leçons DeFi, examen (28/30) et signature de vos certificats.")}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setRole("formateur")}
              className={`text-left rounded-2xl border p-4 transition cursor-pointer ${
                role === "formateur"
                  ? "border-purple-500/60 bg-purple-500/10"
                  : "border-slate-800 bg-slate-950/60 hover:border-slate-700"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-semibold text-white text-sm">
                  <Users className="w-4 h-4 text-purple-400" />
                  {t("Formateur d'une école")}
                </span>
                {role === "formateur" && (
                  <CheckCircle2 className="w-4 h-4 text-purple-400" />
                )}
              </div>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                {t("Certifiez vos apprenants en fin de formation (double signature formateur + apprenant, 5 $ en SOL par certificat).")}
              </p>
            </button>
          </div>
        </div>

        {/* Bouton principal : Continuer avec un wallet */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => setVisible(true)}
            className="w-full py-4 px-6 rounded-2xl font-bold text-base text-slate-950 bg-gradient-to-r from-purple-400 via-fuchsia-300 to-emerald-300 hover:brightness-105 active:scale-[0.99] transition shadow-xl shadow-purple-500/20 flex items-center justify-center gap-2.5 cursor-pointer"
          >
            <Wallet className="w-5 h-5" />
            {t("Continuer avec un wallet")}
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-emerald-400" />
              {t("Phantom • Solflare • Backpack • Wallets Solana compatibles")}
            </span>
            <button
              type="button"
              onClick={() => setShowWalletGuide((v) => !v)}
              className="inline-flex items-center gap-1.5 text-purple-300 hover:text-purple-200 underline underline-offset-4 cursor-pointer font-medium"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              {t("Je n'ai pas encore de wallet")}
            </button>
          </div>
        </div>

        {/* Rassurance sécurité & pourquoi pas d'e-mail en entrée */}
        <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4 space-y-1.5 text-xs text-slate-400">
          <p className="text-slate-200 font-semibold">
            {t("Pourquoi pas une inscription par e-mail ?")}
          </p>
          <p>
            {t("La plateforme demande seulement de connecter et, plus tard, de signer. Elle ne demande jamais votre phrase secrète. Un e-mail reste facultatif après connexion (pour recevoir un lien ou un contact école), mais n'ouvre pas la plateforme à lui seul.")}
          </p>
        </div>

        {/* Guide tiré du livre si l'utilisateur n'a pas encore de wallet */}
        {showWalletGuide && (
          <div className="rounded-2xl border border-purple-500/35 bg-purple-500/10 p-5 space-y-3 text-sm text-slate-200">
            <p className="font-bold text-white">
              {t("Créer votre premier wallet Solana en 3 minutes (extrait de")}{" "}
              <em>3W, UN BITCOIN</em>)
            </p>
            <ol className="list-decimal pl-5 space-y-2 text-xs sm:text-sm text-slate-300">
              <li>
                {t("Installez l'extension ou l'application officielle")}{" "}
                <a
                  href="https://phantom.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-300 underline"
                >
                  Phantom
                </a>
                ,{" "}
                <a
                  href="https://solflare.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-300 underline"
                >
                  Solflare
                </a>{" "}
                ou{" "}
                <a
                  href="https://backpack.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-300 underline"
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
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          href="/verifier"
          className="rounded-2xl border border-slate-800 bg-slate-900/50 hover:border-emerald-500/40 p-4 flex items-center justify-between gap-3 transition"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">
                {t("Vérifier un certificat (/verifier)")}
              </p>
              <p className="text-xs text-slate-400">
                {t("Page publique sans connexion wallet")}
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400" />
        </Link>

        <Link
          href="/entreprises"
          className="rounded-2xl border border-slate-800 bg-slate-900/50 hover:border-purple-500/40 p-4 flex items-center justify-between gap-3 transition"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5 text-purple-300" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">
                {t("Consultation entreprises")}
              </p>
              <p className="text-xs text-slate-400">
                {t("Paiements, trésorerie stablecoins & emprunt DeFi")}
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400" />
        </Link>
      </div>
    </div>
  );
}
