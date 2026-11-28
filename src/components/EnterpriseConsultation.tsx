"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useWallet } from "@solana/wallet-adapter-react";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Landmark,
  Loader2,
  Send,
  ShieldAlert,
  Wallet,
} from "lucide-react";

const TREASURY_SIX_POINTS = [
  {
    titre: "Combien",
    detail:
      "Une somme dont l'entreprise peut se passer le temps d'un transfert, pas toute la trésorerie.",
  },
  {
    titre: "Quel jeton, sur quel réseau",
    detail:
      "Le même nom peut cacher une copie. Le réseau fait partie du paiement.",
  },
  {
    titre: "Qui tient les clés",
    detail:
      "Deux responsables au minimum pour déplacer la réserve. Une seule phrase secrète dans un téléphone n'est pas une trésorerie.",
  },
  {
    titre: "Qui a le droit de payer",
    detail: "Un plafond par paiement, et un nom pour chaque sortie.",
  },
  {
    titre: "Comment ça revient en francs",
    detail:
      "La plateforme de change et le mobile money, avec leurs frais et leurs règles.",
  },
  {
    titre: "Comment c'est écrit dans les comptes",
    detail:
      "Le comptable doit pouvoir suivre les entrées et les sorties, sans parier sur un jeton.",
  },
];

const STEPS = [
  "L'entreprise écrit, avant la séance, ce qu'elle vend, qui paie, et si le besoin est un paiement, une réserve ou un emprunt.",
  "La séance part des leçons : stablecoin comme moyen de payer, trésorerie avec des règles de signature, emprunt seulement avec une garantie qu'on peut perdre.",
  "Le compte rendu tient sur une page : ce qu'on peut essayer en petit, ce qui reste à la banque, et le premier geste. Pas une refonte.",
  "Pas de jeton créé au nom de l'entreprise. Pas de certificat d'expert. Le certificat de la plateforme est uniquement celui du livre ou celui d'une école.",
];

export function EnterpriseConsultation() {
  const { publicKey } = useWallet();
  const [companyName, setCompanyName] = useState("");
  const [activity, setActivity] = useState("");
  const [whoPays, setWhoPays] = useState("");
  const [needType, setNeedType] = useState<
    "paiement" | "reserve" | "emprunt" | "mixte"
  >("paiement");
  const [details, setDetails] = useState("");
  const [contactEmail, setContactEmail] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/consultations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName,
          activity,
          whoPays,
          needType,
          details,
          contactEmail,
          walletAddress: publicKey?.toBase58(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Erreur lors de l'envoi.");
      }
      setSubmittedId(data.consultation.id);
      setCompanyName("");
      setActivity("");
      setWhoPays("");
      setDetails("");
      setContactEmail("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inconnue.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* En-tête */}
      <section className="rounded-3xl border border-slate-800 bg-slate-900/75 p-6 sm:p-8 space-y-4">
        <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full">
          <Building2 className="w-3.5 h-3.5" />
          Consultation entreprises • Page dédiée
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
          Aider votre entreprise à adopter la blockchain — sans promesse
          irréaliste
        </h1>
        <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
          Une séance concrète pour étudier vos paiements transfrontaliers, la
          tenue d&apos;une réserve opérationnelle en stablecoins ou
          l&apos;emprunt garanti par des crypto-actifs face à un dossier
          bancaire.
        </p>
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs sm:text-sm text-amber-100 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
          <p>
            <strong>Cadre strict :</strong> ce n&apos;est pas un conseil en
            investissement, pas une promesse de crédit sans risque, et pas une
            autorisation de contourner la loi du pays. Le tarif de la séance est
            indépendant des 5 $ en SOL (qui paient uniquement l&apos;émission
            d&apos;un certificat).
          </p>
        </div>
      </section>

      {/* Deux besoins concrets */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Besoin 1 : Trésorerie opérationnelle */}
        <section className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
              <Wallet className="w-4 h-4 text-emerald-300" />
            </div>
            <h2 className="text-lg font-bold text-white">
              1. Garder de la crypto dans la trésorerie, pour les opérations
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Quand un client étranger paie ou qu&apos;un fournisseur est dehors,
            le virement prend plusieurs jours et le mobile money s&apos;arrête à
            la frontière. Une réserve de stablecoins, séparée de l&apos;argent
            du quotidien en francs, sert à encaisser et payer — pas à chercher
            un rendement.
          </p>
          <div className="space-y-2.5">
            {TREASURY_SIX_POINTS.map((pt, i) => (
              <div
                key={i}
                className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs text-slate-300"
              >
                <strong className="text-white">{pt.titre} :</strong> {pt.detail}
              </div>
            ))}
          </div>
          <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/25 rounded-xl p-3">
            <strong>Ce que la séance refuse :</strong> placer la trésorerie pour
            un pourcentage promis, ou mélanger l&apos;argent des opérations et
            un pari.
          </p>
        </section>

        {/* Besoin 2 : Emprunt garanti en DeFi */}
        <section className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center">
                <Landmark className="w-4 h-4 text-purple-300" />
              </div>
              <h2 className="text-lg font-bold text-white">
                2. Emprunter sans le dossier de la banque
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Une entreprise qui détient déjà des crypto-actifs peut les déposer
              en garantie sur une application de finance décentralisée pour
              recevoir des stablecoins, sans comité de crédit.
            </p>
            <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 space-y-2 text-xs text-rose-100">
              <p className="font-bold flex items-center gap-1.5 text-rose-200">
                <ShieldAlert className="w-4 h-4" />
                Ce n&apos;est pas un crédit sans garantie
              </p>
              <p className="leading-relaxed">
                Si la valeur du dépôt baisse trop, le programme vend
                automatiquement la garantie (liquidation) pour se rembourser —
                même si votre activité réelle tourne bien.
              </p>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              La séance vérifie si vous avez réellement de quoi déposer, si vous
              pouvez supporter une vente automatique, et si le stablecoin
              emprunté couvre un besoin réel (fournisseur, stock, délai client)
              — jamais pour spéculer sur un autre jeton.
            </p>
            <p className="text-xs text-slate-400 leading-relaxed">
              Le papier ne disparaît pas : il faut fixer qui signe, comment le
              comptable enregistre dépôt et emprunt, et ce que le droit local
              autorise. S&apos;il faut un juriste ou un comptable, le compte
              rendu le dit clairement.
            </p>
          </div>

          <div className="pt-3 border-t border-slate-800 space-y-3">
            <p className="text-xs text-slate-400">
              On refuse toujours : quel jeton acheter pour gagner, quel
              rendement viser, comment lever de l&apos;argent auprès du public.
            </p>
            <Link
              href="/formation-defi?module=risques_defi"
              className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-300 hover:underline"
            >
              Lire la leçon chiffrée « Les risques de la finance décentralisée »
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>
      </div>

      {/* Déroulé + Formulaire de préparation avant séance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
          <h2 className="text-lg font-bold text-white">Déroulé en 4 étapes</h2>
          <ol className="space-y-3">
            {STEPS.map((st, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 text-xs sm:text-sm text-slate-300"
              >
                <span className="w-6 h-6 rounded-full bg-purple-500/20 text-purple-200 border border-purple-500/35 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span>{st}</span>
              </li>
            ))}
          </ol>
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 text-xs text-slate-400">
            <strong className="text-slate-200">Tarif de la séance :</strong>{" "}
            communiqué lors de la prise de contact selon la taille du dossier
            (indépendant des 5 $ en SOL du certificat).
          </div>
        </section>

        <section className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/75 p-6 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-white">
              Préparer votre séance entreprise
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Étape 1 du déroulé : décrivez votre activité, qui paie et le
              besoin principal.
            </p>
          </div>

          {submittedId && (
            <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-4 text-sm text-emerald-200 flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">
                  Brief pré-séance enregistré ({submittedId}) !
                </p>
                <p className="text-xs text-emerald-100/80 mt-0.5">
                  Votre dossier est prêt pour préparer le compte rendu
                  d&apos;une page (ce qu&apos;on teste en petit, ce qui reste à
                  la banque, et le premier geste).
                </p>
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-3.5 text-xs text-rose-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">
                  Nom de l&apos;entreprise *
                </label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Ex. Coopérative Cacao Sud"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/60"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">
                  Besoin principal *
                </label>
                <select
                  value={needType}
                  onChange={(e) =>
                    setNeedType(
                      e.target.value as
                        | "paiement"
                        | "reserve"
                        | "emprunt"
                        | "mixte"
                    )
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500/60"
                >
                  <option value="paiement">
                    Encaisser / payer un client ou fournisseur étranger
                  </option>
                  <option value="reserve">
                    Garder une réserve opérationnelle en stablecoins
                  </option>
                  <option value="emprunt">
                    Étudier un emprunt garanti en DeFi (vs banque)
                  </option>
                  <option value="mixte">
                    Plusieurs besoins (paiement + preuve / réserve)
                  </option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">
                Ce que vend votre entreprise *
              </label>
              <input
                type="text"
                required
                value={activity}
                onChange={(e) => setActivity(e.target.value)}
                placeholder="Ex. Export de lots agricoles, prestation numérique, négoce import-export..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/60"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">
                Qui paie (clients locaux / étrangers, fournisseurs, devises) *
              </label>
              <input
                type="text"
                required
                value={whoPays}
                onChange={(e) => setWhoPays(e.target.value)}
                placeholder="Ex. Acheteurs en Europe en EUR/USD, paiements locaux en FCFA / mobile money"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/60"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">
                Contexte complémentaire (preuve sur lot/facture, contraintes
                comptables ou juridiques)
              </label>
              <textarea
                rows={3}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Décrivez brièvement vos délais bancaires, vos volumes mensuels ou vos questions."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/60"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">
                E-mail de contact (facultatif)
              </label>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="direction@entreprise.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/60"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-5 rounded-xl font-bold text-sm text-slate-950 bg-gradient-to-r from-purple-400 to-emerald-300 hover:brightness-105 disabled:opacity-50 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              Envoyer le brief pré-séance
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
