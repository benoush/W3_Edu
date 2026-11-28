"use client";

import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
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
  },
  {
    title: "Réserve de stablecoins",
    text: "Garder de quoi payer les opérations, pas toute la trésorerie.",
  },
  {
    title: "Emprunt garanti en DeFi",
    text: "Déposer un actif pour recevoir des stablecoins.",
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
    <div className="pb-16">
      <h1 className="max-w-[18ch]">
        Aider votre entreprise à adopter la blockchain
      </h1>
      <p className="mt-6 max-w-[46ch]">Trois besoins que nous traitons.</p>

      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {NEEDS.map((need) => (
          <Card key={need.title}>
            <h2 className="font-display text-xl font-semibold tracking-normal">
              {need.title}
            </h2>
            <p className="mt-3 text-[15px]">{need.text}</p>
          </Card>
        ))}
      </div>

      <div className="mt-8">
        <Callout>
          Un emprunt DeFi n&apos;est pas un crédit sans garantie. Si votre dépôt
          baisse trop, il peut être vendu.
        </Callout>
      </div>

      <p className="mt-8 max-w-[62ch]">
        Ce que nous refusons : choisir un jeton pour gagner, promettre un
        rendement, lever des fonds auprès du public.
      </p>

      <div className="mt-10 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
        <a
          href="#seance"
          className="inline-flex h-12 items-center rounded-full border border-sage bg-sage px-6 text-[15px] font-medium text-ink"
        >
          Réserver une séance
        </a>
        <p className="text-[15px]">
          Tarif de la séance : sur devis. Ce n&apos;est pas les 5 $ du certificat.
        </p>
      </div>

      <form id="seance" className="mt-14 max-w-[680px] space-y-4" onSubmit={handleSubmit}>
        <h2 className="font-display text-2xl font-semibold">Préparer la séance</h2>
        {submittedId && (
          <p>Brief enregistré ({submittedId}). Le compte rendu tiendra sur une page.</p>
        )}
        <Field id="company" label="Nom de l'entreprise" required value={companyName} onChange={(event) => setCompanyName(event.target.value)} />
        <label className="block space-y-2">
          <span>Besoin principal</span>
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
        <Field id="activity" label="Ce que vend l'entreprise" required value={activity} onChange={(event) => setActivity(event.target.value)} />
        <Field id="who" label="Qui paie" required value={whoPays} onChange={(event) => setWhoPays(event.target.value)} />
        <Field id="details" label="Contexte" value={details} onChange={(event) => setDetails(event.target.value)} />
        <Field id="mail" label="E-mail de contact, facultatif" type="email" value={contactEmail} onChange={(event) => setContactEmail(event.target.value)} />
        {error && <p className="text-revoked">{error}</p>}
        <Button type="submit" disabled={submitting}>
          {submitting ? <Loader2 className="allow-motion h-4 w-4 animate-spin" /> : null}
          Envoyer le brief
        </Button>
      </form>
    </div>
  );
}
