"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { PublicKey } from "@solana/web3.js";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { Loader2 } from "lucide-react";
import {
  buildCountersignIx,
  buildOpenSchoolIx,
  sendCertificateTransaction,
} from "@/lib/w3-cert";
import { shortenAddress } from "@/lib/format";
import {
  buildCanonicalCertificateMessage,
  encodeSignatureBase58,
} from "@/lib/signature-utils";
import type { PublicCertificateDto } from "@/lib/certificate-pdf";
import { Button } from "./ui/Button";
import { Field } from "./ui/Field";
import { LockedCard } from "./ui/LockedCard";
import { Modal } from "./ui/Modal";

function makeClientCertId(): string {
  const year = new Date().getFullYear();
  const bytes = new Uint8Array(3);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
  return `CERT-${year}-${hex}`;
}

export function SchoolDesk({ pendingId }: { pendingId?: string }) {
  const { connected, publicKey, signMessage, sendTransaction } = useWallet();
  const { connection } = useConnection();
  const [schoolName, setSchoolName] = useState("");
  const [course, setCourse] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [trainerName, setTrainerName] = useState("");
  const [expected, setExpected] = useState("1");
  const [payerRole, setPayerRole] = useState<"ecole" | "apprenant">("apprenant");
  const [learnerName, setLearnerName] = useState("");
  const [learnerWallet, setLearnerWallet] = useState("");
  const [rows, setRows] = useState<PublicCertificateDto[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [payTarget, setPayTarget] = useState<PublicCertificateDto | null>(null);

  const refresh = useCallback(async () => {
    if (!publicKey) return;
    const response = await fetch(
      `/api/certificates/school/pending?wallet=${encodeURIComponent(publicKey.toBase58())}`
    );
    const data = await response.json();
    if (response.ok) setRows(data.certificates ?? []);
  }, [publicKey]);

  useEffect(() => {
    refresh().catch(() => {});
  }, [refresh]);

  useEffect(() => {
    if (!pendingId) return;
    fetch(`/api/certificates/school/pending?id=${encodeURIComponent(pendingId)}`)
      .then((response) => response.json())
      .then((data) => {
        if (data.certificate) {
          setRows((current) =>
            current.some((row) => row.id === data.certificate.id)
              ? current
              : [data.certificate, ...current]
          );
        }
      })
      .catch(() => {});
  }, [pendingId]);

  if (!connected || !publicKey) {
    return (
      <LockedCard sentence="Le formateur signe avec son wallet. L'apprenant signe avec le sien." />
    );
  }

  const address = publicKey.toBase58();

  const addLearner = async (event: FormEvent) => {
    event.preventDefault();
    if (!signMessage) {
      setError("Ce wallet ne peut pas signer.");
      return;
    }
    setError(null);
    setBusy("En attente de votre wallet");
    try {
      const certificateId = makeClientCertId();
      const dateLabel =
        end && end !== start ? `Du ${start} au ${end}` : start;
      const message = buildCanonicalCertificateMessage({
        certificateId,
        type: "ecole",
        documentTitle: "Certificat de fin de formation",
        learnerName: learnerName.trim(),
        learnerWallet: learnerWallet.trim(),
        courseName: course.trim(),
        organizationName: schoolName.trim(),
        trainerName: trainerName.trim(),
        trainerWallet: address,
        dateLabel,
      });
      const signatureBytes = await signMessage(new TextEncoder().encode(message));
      const payer =
        payerRole === "ecole" ? address : learnerWallet.trim();
      await sendCertificateTransaction({
        connection,
        feePayer: publicKey,
        sendTransaction,
        instructions: [
          buildOpenSchoolIx({
            trainer: publicKey,
            learner: new PublicKey(learnerWallet.trim()),
            payer: new PublicKey(payer),
            learnerName: learnerName.trim(),
            courseName: course.trim(),
            organizationName: schoolName.trim(),
            trainerName: trainerName.trim(),
            metadataUri: `${window.location.origin}/api/certificates/${certificateId}`,
            certificateId,
          }),
        ],
      });
      const response = await fetch("/api/certificates/school/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          certificateId,
          organizationName: schoolName.trim(),
          courseName: course.trim(),
          trainingStartDate: start,
          trainingEndDate: end,
          trainerName: trainerName.trim(),
          trainerWalletAddress: address,
          learnerName: learnerName.trim(),
          learnerWalletAddress: learnerWallet.trim(),
          payerRole,
          trainerSignature: encodeSignatureBase58(signatureBytes),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Impossible de créer le dossier.");
      setLearnerName("");
      setLearnerWallet("");
      setBusy(null);
      await refresh();
    } catch (err) {
      setBusy(null);
      setError(err instanceof Error ? err.message : "Signature annulée.");
    }
  };

  const countersign = async (cert: PublicCertificateDto) => {
    if (!signMessage || !cert.signedMessage) return;
    setBusy("En attente de votre wallet");
    setError(null);
    try {
      const signatureBytes = await signMessage(
        new TextEncoder().encode(cert.signedMessage)
      );
      await sendCertificateTransaction({
        connection,
        feePayer: publicKey,
        sendTransaction,
        instructions: [
          buildCountersignIx({
            learner: publicKey,
            certificateId: cert.id,
          }),
        ],
      });
      const response = await fetch("/api/certificates/school/countersign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          certificateId: cert.id,
          learnerWalletAddress: address,
          learnerSignature: encodeSignatureBase58(signatureBytes),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Signature refusée.");
      setBusy(null);
      await refresh();
    } catch (err) {
      setBusy(null);
      setError(err instanceof Error ? err.message : "Signature annulée.");
    }
  };

  const pay = async (cert: PublicCertificateDto) => {
    setPayTarget(null);
    setBusy("En attente de votre wallet");
    setError(null);
    try {
      const prepared = await fetch("/api/certificates/prepare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "ecole", certificateId: cert.id }),
      });
      const prepData = await prepared.json();
      if (!prepared.ok) throw new Error(prepData.error || "Préparation impossible.");
      if (!prepData.chain?.transaction || !prepData.chain.certificateAddress) {
        throw new Error("Le programme de certificat n'a pas préparé la transaction.");
      }
      if (prepData.certificate.payerWalletAddress !== address) {
        throw new Error("Ce wallet n'est pas le payeur annoncé.");
      }
      const txSignature = await sendCertificateTransaction({
        connection,
        feePayer: publicKey,
        sendTransaction,
        instructions: [],
        preparedBase64: prepData.chain.transaction,
      });
      const confirmed = await fetch("/api/certificates/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          certificateId: prepData.certificate.id,
          payerWalletAddress: address,
          assetAddress: prepData.chain.certificateAddress,
          txSignature,
        }),
      });
      const confirmData = await confirmed.json();
      if (!confirmed.ok) {
        throw new Error(
          confirmData.error ||
            "Le paiement n'a pas été confirmé. Aucun certificat n'a été établi."
        );
      }
      setBusy(null);
      await refresh();
    } catch (err) {
      setBusy(null);
      const message = err instanceof Error ? err.message : "Paiement refusé.";
      setError(
        message.toLowerCase().includes("reject")
          ? "Le paiement n'a pas été confirmé. Aucun certificat n'a été établi."
          : message
      );
    }
  };

  const payerLabel =
    payerRole === "ecole"
      ? `l'école (${shortenAddress(address)})`
      : "le wallet de l'apprenant";

  return (
    <div className="pb-16">
      <h1>Certifier une formation</h1>
      <p className="mt-4 max-w-[52ch]">
        Chaque certificat coûte 5 $ en SOL. Les deux signatures restent
        obligatoires. L&apos;école ne remplace pas l&apos;examen du livre.
      </p>

      <form className="mt-10 grid max-w-[680px] gap-4" onSubmit={addLearner}>
        <Field id="school" label="Nom de l'école" required value={schoolName} onChange={(event) => setSchoolName(event.target.value)} />
        <Field id="course" label="Intitulé" required value={course} onChange={(event) => setCourse(event.target.value)} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="start" label="Début" type="date" required value={start} onChange={(event) => setStart(event.target.value)} />
          <Field id="end" label="Fin" type="date" required value={end} onChange={(event) => setEnd(event.target.value)} />
        </div>
        <Field id="trainer" label="Nom du formateur" required value={trainerName} onChange={(event) => setTrainerName(event.target.value)} />
        <Field id="count" label="Nombre d'apprenants" type="number" min={1} value={expected} onChange={(event) => setExpected(event.target.value)} />
        <label className="block space-y-2">
          <span>Qui paie les 5 $ en SOL</span>
          <select
            value={payerRole}
            onChange={(event) => setPayerRole(event.target.value as "ecole" | "apprenant")}
            className="h-[52px] w-full rounded-full border border-stone bg-paper px-5"
          >
            <option value="apprenant">L&apos;apprenant</option>
            <option value="ecole">L&apos;école</option>
          </select>
        </label>
        <p className="text-[15px]">
          Avant la transaction, le paiement part de {payerLabel}.
        </p>
        <Field id="learner" label="Nom de l'apprenant" required value={learnerName} onChange={(event) => setLearnerName(event.target.value)} />
        <Field id="wallet" label="Wallet de l'apprenant" required value={learnerWallet} onChange={(event) => setLearnerWallet(event.target.value)} />
        {error && <p className="text-revoked">{error}</p>}
        <Button type="submit" disabled={Boolean(busy)}>
          {busy ? <Loader2 className="allow-motion h-4 w-4 animate-spin" /> : null}
          Ajouter l&apos;apprenant
        </Button>
        <p className="text-[15px]">
          {rows.length} dossier{rows.length > 1 ? "s" : ""} ouvert
          {rows.length > 1 ? "s" : ""} sur {expected || "0"} annoncé
          {Number(expected) > 1 ? "s" : ""}.
        </p>
      </form>

      <div className="mt-14 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left">
          <thead className="border-b border-stone text-[15px]">
            <tr>
              <th className="py-3 pr-4 font-medium">Nom</th>
              <th className="py-3 pr-4 font-medium">Statut</th>
              <th className="py-3 pr-4 font-medium">Paiement</th>
              <th className="py-3 font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={4} className="py-6">
                  Pas encore de certificat. Ajoutez un apprenant pour en préparer un.
                </td>
              </tr>
            )}
            {rows.map((row) => {
              const ready = Boolean(row.trainerSignature && row.learnerSignature);
              const mine = row.walletAddress === address;
              const payer =
                row.payerRole === "ecole"
                  ? `école ${shortenAddress(row.payerWalletAddress)}`
                  : `apprenant ${shortenAddress(row.payerWalletAddress)}`;
              return (
                <tr key={row.id} className="border-b border-stone">
                  <td className="py-4 pr-4">{row.learnerName}</td>
                  <td className="py-4 pr-4">
                    {row.status === "minted"
                      ? "Établi"
                      : ready
                        ? "Prêt"
                        : "En attente"}
                  </td>
                  <td className="py-4 pr-4">5 $ en SOL, payé depuis : {payer}</td>
                  <td className="py-4">
                    {!row.learnerSignature && mine && (
                      <Button variant="secondary" onClick={() => countersign(row)} disabled={Boolean(busy)}>
                        Signer
                      </Button>
                    )}
                    {ready && row.status !== "minted" && row.payerWalletAddress === address && (
                      <Button variant="accent" onClick={() => setPayTarget(row)} disabled={Boolean(busy)}>
                        Établir
                      </Button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Modal
        open={Boolean(payTarget)}
        title="Confirmer le paiement"
        onClose={() => setPayTarget(null)}
      >
        {payTarget && (
          <>
            <p>
              5 $ en SOL, payés depuis{" "}
              {payTarget.payerRole === "ecole" ? "l'école" : "l'apprenant"} (
              {shortenAddress(payTarget.payerWalletAddress)}).
            </p>
            <p className="mt-3 text-[15px]">
              Le wallet envoie le paiement. Sans confirmation, aucun certificat
              n&apos;est établi.
            </p>
            <Button variant="accent" className="mt-6 w-full" onClick={() => pay(payTarget)}>
              Payer et établir
            </Button>
          </>
        )}
      </Modal>
    </div>
  );
}
