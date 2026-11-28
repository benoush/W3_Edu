"use client";

import { useState, type FormEvent } from "react";
import {
  ArrowLeftRight,
  ArrowRight,
  CheckCircle2,
  Coins,
  Landmark,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { useWallet } from "@solana/wallet-adapter-react";
import { translate } from "@/lib/i18n";
import { useAppPreferences } from "./AppPreferences";
import { Button } from "./ui/Button";
import { Callout } from "./ui/Callout";
import { Card } from "./ui/Card";
import { Field } from "./ui/Field";

const NEEDS = [
  {
    title: "Paiement et preuve partagée",
    text: "Encaisser ou payer, avec une trace que les deux parties voient.",
    icon: ArrowLeftRight,
    tone: "bg-sage/15 text-sage-deep",
  },
  {
    title: "Réserve de stablecoins",
    text: "Garder de quoi payer les opérations, pas toute la trésorerie.",
    icon: Coins,
    tone: "bg-amber/20 text-ink",
  },
  {
    title: "Emprunt garanti en DeFi",
    text: "Déposer un actif pour recevoir des stablecoins.",
    icon: Landmark,
    tone: "bg-ink/5 text-ink",
  },
];

export function EnterpriseConsultation() {
  const { language } = useAppPreferences();
  const t = (text: string) => translate(text, language);
  const { publicKey } = useWallet();
  const [companyName, setCompanyName] = useState("");
  const [activity, setActivity] = useState("");
  const [whoPays, setWhoPays] = useState("");
  const [needType, setNeedType] = useState("paiement");
  const [details, setDetails] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch("/api/consultations", {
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
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Impossible d'envoyer le brief.");
      setSubmittedId(data.consultation.id);
      setCompanyName("");
      setActivity("");
      setWhoPays("");
      setDetails("");
      setContactEmail("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Impossible d'envoyer le brief.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-12 pb-16">
      <header className="relative overflow-hidden rounded-[2rem] border border-sage/30 bg-gradient-to-br from-sage/20 via-paper to-amber/15 p-6 sm:p-9 lg:p-10">
        <div className="relative grid items-end gap-8 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/70 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-sage-deep">
              Consultation entreprises
            </p>
            <h1 className="mt-5 max-w-[20ch] text-3xl sm:text-4xl">
              Aider votre entreprise à adopter la blockchain
            </h1>
            <p className="mt-4 max-w-[60ch] text-[15px] leading-relaxed text-ink/70 sm:text-base">
              Un échange concret autour de vos paiements, de votre trésorerie
              ou d&apos;un besoin de financement garanti.
            </p>
            <a
              href="#seance"
              className="mt-7 inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 text-[15px] font-medium text-paper shadow-[0_6px_18px_rgba(16,26,20,0.12)] transition hover:bg-sage hover:text-ink"
            >
              Préparer une séance
              <ArrowRight className="h-4 w-4" aria-hidden />
            </a>
          </div>
          <aside className="rounded-2xl border border-white/70 bg-white/75 p-5 shadow-sm backdrop-blur">
            <p className="flex items-center gap-2 text-sm font-semibold text-ink">
              <ShieldCheck className="h-4 w-4 text-sage-deep" aria-hidden />
              Une approche sans promesse irréaliste
            </p>
            <p className="mt-3 text-sm leading-relaxed text-ink/65">
              La séance aide à cadrer un besoin réel. Ce n&apos;est ni un conseil
              en investissement ni une promesse de crédit.
            </p>
          </aside>
        </div>
      </header>

      <section>
        <div className="mb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sage-deep">
            Cas d&apos;usage
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold">
            Trois besoins que nous traitons
          </h2>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {NEEDS.map((need) => (
            <Card
              key={need.title}
              className="border-stone bg-white p-5 transition hover:-translate-y-0.5 hover:border-sage sm:p-6"
            >
              <span className={`grid h-11 w-11 place-items-center rounded-xl ${need.tone}`}>
                <need.icon className="h-5 w-5" aria-hidden />
              </span>
              <h3 className="mt-5 font-display text-xl font-semibold tracking-normal">
                {need.title}
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink/65">
                {need.text}
              </p>
            </Card>
          ))}
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(280px,.7fr)]">
        <div className="rounded-2xl border border-amber/25 bg-amber/10 p-4 sm:p-5">
          <Callout>
            Un emprunt DeFi n&apos;est pas un crédit sans garantie. Si votre dépôt
            baisse trop, il peut être vendu.
          </Callout>
        </div>
        <p className="flex items-center rounded-2xl border border-stone bg-white/75 p-5 text-sm leading-relaxed text-ink/70">
          Ce que nous refusons : choisir un jeton pour gagner, promettre un
          rendement ou lever des fonds auprès du public.
        </p>
      </div>

      <form
        id="seance"
        className="grid scroll-mt-28 gap-6 xl:grid-cols-[minmax(0,1fr)_340px]"
        onSubmit={handleSubmit}
      >
        <div className="rounded-[2rem] border border-stone bg-white p-5 shadow-sm sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sage-deep">
            Première étape
          </p>
          <h2 className="mt-2 font-display text-2xl font-semibold">
            Préparer la séance
          </h2>
          <p className="mt-2 text-sm text-ink/65">
            Quelques éléments suffisent pour comprendre votre contexte.
          </p>
          {submittedId && (
            <p className="mt-5 rounded-xl border border-sage/30 bg-sage/10 p-3 text-sm text-ink">
              Brief enregistré ({submittedId}). Le compte rendu tiendra sur une page.
            </p>
          )}
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <Field
              id="company"
              label="Nom de l'entreprise"
              required
              value={companyName}
              onChange={(event) => setCompanyName(event.target.value)}
            />
            <label className="block space-y-2">
              <span className="text-[15px]">Besoin principal</span>
              <select
                value={needType}
                onChange={(event) => setNeedType(event.target.value)}
                className="h-[52px] w-full rounded-full border border-stone bg-paper px-5"
              >
                <option value="paiement">Paiement et preuve partagée</option>
                <option value="reserve">Réserve de stablecoins</option>
                <option value="emprunt">Emprunt garanti</option>
                <option value="mixte">Plusieurs besoins</option>
              </select>
            </label>
            <Field
              id="activity"
              label="Ce que vend l'entreprise"
              required
              value={activity}
              onChange={(event) => setActivity(event.target.value)}
            />
            <Field
              id="who"
              label="Qui paie"
              required
              value={whoPays}
              onChange={(event) => setWhoPays(event.target.value)}
            />
            <Field
              id="details"
              label="Contexte complémentaire"
              value={details}
              onChange={(event) => setDetails(event.target.value)}
            />
            <Field
              id="mail"
              label="E-mail de contact, facultatif"
              type="email"
              value={contactEmail}
              onChange={(event) => setContactEmail(event.target.value)}
            />
          </div>
        </div>

        <aside className="self-start rounded-[2rem] border border-sage/25 bg-gradient-to-br from-sage/15 to-paper p-5 sm:p-6 xl:sticky xl:top-28">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sage-deep">
            Votre demande
          </p>
          <h3 className="mt-2 font-display text-xl font-semibold">
            Un premier échange cadré
          </h3>
          <ul className="mt-5 space-y-3 text-sm text-ink/70">
            <li className="flex gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sage-deep" aria-hidden />
              Comprendre vos flux et vos contraintes
            </li>
            <li className="flex gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sage-deep" aria-hidden />
              Identifier les risques avant tout essai
            </li>
            <li className="flex gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sage-deep" aria-hidden />
              Recevoir un compte rendu d&apos;une page
            </li>
          </ul>
          <p className="mt-5 border-t border-sage/20 pt-4 text-sm text-ink/70">
            Tarif de la séance : sur devis. Ce n&apos;est pas les 5 $ du certificat.
          </p>
          {error && (
            <p className="mt-4 rounded-xl border border-revoked/20 bg-revoked-soft p-3 text-sm text-revoked" role="alert">
              {error}
            </p>
          )}
          <Button type="submit" className="mt-6 w-full" disabled={submitting}>
            {submitting ? (
              <Loader2 className="allow-motion h-4 w-4 animate-spin" />
            ) : null}
            Envoyer le brief
          </Button>
        </aside>
      </form>
    </div>
  );
}
