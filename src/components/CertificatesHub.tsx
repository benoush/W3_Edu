"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { PublicKey } from "@solana/web3.js";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import {
  AlertCircle,
  Award,
  BookOpen,
  CheckCircle2,
  Coins,
  Copy,
  Download,
  ExternalLink,
  FileSignature,
  GraduationCap,
  Loader2,
  Lock,
  RotateCcw,
  School,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { mintCertificateWithWeb3Js } from "@/lib/mint-certificate";
import {
  buildCanonicalCertificateMessage,
  buildRevocationMessage,
  encodeSignatureBase58,
} from "@/lib/signature-utils";
import {
  openPrintableCertificatePdf,
  type PublicCertificateDto,
} from "@/lib/certificate-pdf";
import { usePlatform } from "./SolanaWalletProvider";
import { WalletConnectGate } from "./WalletConnectGate";
import { useAppPreferences } from "./AppPreferences";
import { translate } from "@/lib/i18n";

interface PublicExamQuestion {
  id: string;
  theme: string;
  texte: string;
  options: Array<{ id: string; label: string }>;
}

interface BookExamPublicData {
  meta: {
    nom: string;
    nombre_questions: number;
    reussite: string;
    paiement: string;
    examen: string;
    ne_delivre_pas: string;
  };
  questions: PublicExamQuestion[];
}

interface SolPriceQuote {
  amountUsd: number;
  solUsd: number;
  amountSol: number;
  lamports: number;
  treasuryAddress: string;
  platformSignerAddress: string;
  source: string;
}

interface CertificatesHubProps {
  exam: BookExamPublicData;
  initialTab?: string;
  initialPendingId?: string;
}

function shorten(val: string | undefined, head = 6, tail = 6): string {
  if (!val) return "—";
  if (val.length <= head + tail + 3) return val;
  return `${val.slice(0, head)}...${val.slice(-tail)}`;
}

function makeClientCertId(): string {
  const year = new Date().getFullYear();
  const bytes = new Uint8Array(3);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
  return `CERT-${year}-${hex}`;
}

export function CertificatesHub({
  exam,
  initialTab,
  initialPendingId,
}: CertificatesHubProps) {
  const { language } = useAppPreferences();
  const t = (text: string) => translate(text, language);
  const { connection } = useConnection();
  const { publicKey, connected, sendTransaction, signMessage } = useWallet();
  const { role, isBookCompleted } = usePlatform();

  const [activeTab, setActiveTab] = useState<"livre" | "ecole" | "mes">(
    initialTab === "ecole" || role === "formateur"
      ? "ecole"
      : initialTab === "mes"
        ? "mes"
        : "livre"
  );

  // Devis live 5 $ en SOL
  const [solQuote, setSolQuote] = useState<SolPriceQuote | null>(null);

  // --- CAS 1 : EXAMEN DU LIVRE (10 questions) ---
  const [examAnswers, setExamAnswers] = useState<Record<string, string>>({});
  const [grading, setGrading] = useState(false);
  const [examResult, setExamResult] = useState<{
    score: number;
    totalQuestions: number;
    passingScore: number;
    passed: boolean;
    passToken?: string;
    passedAt?: string;
    themeBreakdown: Array<{ theme: string; correct: number; total: number }>;
  } | null>(null);
  const [bookLearnerName, setBookLearnerName] = useState("");
  const [bookEmail, setBookEmail] = useState("");

  // --- CAS 2 : ÉCOLE DU NUMÉRIQUE (double signature) ---
  const [schoolName, setSchoolName] = useState("");
  const [schoolCourse, setSchoolCourse] = useState("");
  const [schoolStart, setSchoolStart] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [schoolEnd, setSchoolEnd] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [trainerName, setTrainerName] = useState("");
  const [schoolLearnerName, setSchoolLearnerName] = useState("");
  const [schoolLearnerWallet, setSchoolLearnerWallet] = useState("");
  const [schoolPayerRole, setSchoolPayerRole] = useState<"ecole" | "apprenant">(
    "apprenant"
  );
  const [schoolContactEmail, setSchoolContactEmail] = useState("");
  const [pendingSchoolList, setPendingSchoolList] = useState<
    PublicCertificateDto[]
  >([]);
  const [lookupPendingId, setLookupPendingId] = useState(
    initialPendingId || ""
  );
  const [lookedUpPending, setLookedUpPending] =
    useState<PublicCertificateDto | null>(null);

  // --- ÉTAT GLOBAL ÉMISSION / CERTIFICATS ---
  const [busyMessage, setBusyMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [freshCert, setFreshCert] = useState<PublicCertificateDto | null>(null);
  const [myCertificates, setMyCertificates] = useState<PublicCertificateDto[]>(
    []
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchQuote = useCallback(async () => {
    try {
      const res = await fetch("/api/sol-price");
      if (res.ok) {
        setSolQuote(await res.json());
      }
    } catch {
      // ignore
    }
  }, []);

  const fetchMyCertificates = useCallback(async () => {
    if (!publicKey) return;
    try {
      const [mintedRes, pendingRes] = await Promise.all([
        fetch(
          `/api/certificates?wallet=${encodeURIComponent(publicKey.toBase58())}`
        ),
        fetch(
          `/api/certificates/school/pending?wallet=${encodeURIComponent(publicKey.toBase58())}`
        ),
      ]);
      if (mintedRes.ok) {
        const d = await mintedRes.json();
        setMyCertificates(d.certificates ?? []);
      }
      if (pendingRes.ok) {
        const p = await pendingRes.json();
        setPendingSchoolList(p.certificates ?? []);
      }
    } catch {
      // ignore
    }
  }, [publicKey]);

  const fetchPendingById = useCallback(async (id: string) => {
    const clean = id.trim();
    if (!clean) return;
    try {
      const res = await fetch(
        `/api/certificates/school/pending?id=${encodeURIComponent(clean)}`
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Certificat d'école introuvable.");
        setLookedUpPending(null);
      } else {
        setError(null);
        setLookedUpPending(data.certificate);
      }
    } catch {
      setError("Impossible de charger ce certificat d'école.");
    }
  }, []);

  useEffect(() => {
    fetchQuote();
  }, [fetchQuote]);

  useEffect(() => {
    if (connected && publicKey) {
      fetchMyCertificates();
    }
  }, [connected, publicKey, fetchMyCertificates]);

  useEffect(() => {
    if (initialPendingId) {
      setActiveTab("ecole");
      fetchPendingById(initialPendingId);
    }
  }, [initialPendingId, fetchPendingById]);

  const copyText = async (val: string, key: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedId(key);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore
    }
  };

  // --- SOUMISSION EXAMEN DU LIVRE (10 questions) ---
  const answeredCount = Object.keys(examAnswers).length;

  const handleGradeExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!publicKey) return;
    if (answeredCount < exam.questions.length) {
      setError(
        t(`Répondez aux ${exam.questions.length} questions avant de valider (${answeredCount}/${exam.questions.length} répondues).`)
      );
      return;
    }
    setGrading(true);
    setError(null);
    try {
      const res = await fetch("/api/exam/grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          walletAddress: publicKey.toBase58(),
          answers: examAnswers,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(t(data.error || "Erreur lors de la correction."));
      }
      setExamResult(data);
    } catch (err) {
      setError(t(err instanceof Error ? err.message : "Erreur de correction."));
    } finally {
      setGrading(false);
    }
  };

  // --- ÉMISSION CERTIFICAT LIVRE (signature + paiement 5 $ en SOL + mint Soulbound) ---
  const handleIssueBookCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!publicKey || !examResult?.passed || !examResult.passToken) return;
    if (!signMessage) {
      setError(
        "Votre wallet ne prend pas en charge la signature de message (signMessage). Utilisez Phantom, Solflare ou Backpack."
      );
      return;
    }
    if (!bookLearnerName.trim()) {
      setError("Indiquez votre nom complet tel qu'il doit figurer sur le certificat.");
      return;
    }

    setError(null);
    setFreshCert(null);

    try {
      // Récupère un devis frais + l'adresse du signataire plateforme
      setBusyMessage("Récupération du cours SOL/USD (5 $ en SOL)...");
      const quoteRes = await fetch("/api/sol-price");
      const quote = (await quoteRes.json()) as SolPriceQuote;
      setSolQuote(quote);

      const certificateId = makeClientCertId();
      const examDate = (examResult.passedAt ?? new Date().toISOString()).slice(
        0,
        10
      );
      const canonicalMessage = buildCanonicalCertificateMessage({
        certificateId,
        type: "livre",
        documentTitle: "Certificat — Examen du livre 3W, UN BITCOIN",
        learnerName: bookLearnerName.trim(),
        learnerWallet: publicKey.toBase58(),
        courseName: "Lecture et examen de 3W, UN BITCOIN",
        organizationName: "Plateforme 3W",
        trainerName: "AGODO Koffi Vergès",
        trainerWallet: quote.platformSignerAddress,
        dateLabel: examDate,
        score: examResult.score,
        totalQuestions: examResult.totalQuestions,
      });

      // 1. Signature Ed25519 par l'apprenant
      setBusyMessage(
        "Étape 1/4 : Signez le résumé du certificat dans votre wallet..."
      );
      const sigBytes = await signMessage(
        new TextEncoder().encode(canonicalMessage)
      );
      const learnerSignature = encodeSignatureBase58(sigBytes);

      // 2. Préparation côté serveur + signature auteur + upload SVG/QR & JSON sur Irys
      setBusyMessage(
        "Étape 2/4 : Vérification du score, signature plateforme et upload Irys/Arweave..."
      );
      const prepRes = await fetch("/api/certificates/prepare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "livre",
          certificateId,
          passToken: examResult.passToken,
          learnerName: bookLearnerName.trim(),
          walletAddress: publicKey.toBase58(),
          learnerSignature,
          email: bookEmail.trim() || undefined,
        }),
      });
      const prepData = await prepRes.json();
      if (!prepRes.ok) {
        throw new Error(prepData.error || "Impossible de préparer le certificat.");
      }

      // 3. Transaction Solana atomique : Paiement 5 $ en SOL + Mint Metaplex Core Soulbound
      setBusyMessage(
        `Étape 3/4 : Validation du paiement (${prepData.payment.amountSol} SOL ≈ 5 $) et émission NFT dans votre wallet...`
      );
      const { assetAddress, signature } = await mintCertificateWithWeb3Js({
        connection,
        payerPublicKey: publicKey,
        ownerPublicKey: publicKey,
        sendTransaction,
        certificateId: prepData.certificate.id,
        certificateType: "livre",
        learnerName: prepData.certificate.learnerName,
        courseName: prepData.certificate.courseName,
        organizationName: prepData.certificate.organizationName,
        trainerName: prepData.certificate.trainerName,
        score: prepData.certificate.score,
        issuedAt: prepData.certificate.issuedAt,
        metadataUri: prepData.metadataUri,
        trainerSignature: prepData.certificate.trainerSignature,
        learnerSignature: prepData.certificate.learnerSignature,
        paymentLamports: prepData.payment.lamports,
        treasuryPublicKey: new PublicKey(prepData.payment.treasuryAddress),
        onStatusChange: (stage) => {
          if (stage === "confirming") {
            setBusyMessage("Étape 3/4 : Confirmation sur Solana Devnet...");
          }
        },
      });

      // 4. Confirmation serveur on-chain
      setBusyMessage(
        "Étape 4/4 : Vérification du paiement 5 $ en SOL et inscription au registre /verifier..."
      );
      const confirmRes = await fetch("/api/certificates/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          certificateId: prepData.certificate.id,
          payerWalletAddress: publicKey.toBase58(),
          assetAddress,
          txSignature: signature,
        }),
      });
      const confirmData = await confirmRes.json();
      if (!confirmRes.ok) {
        throw new Error(
          confirmData.error || "Confirmation serveur impossible."
        );
      }

      setFreshCert(confirmData.certificate);
      setBusyMessage(null);
      await fetchMyCertificates();
    } catch (err) {
      setBusyMessage(null);
      const msg = err instanceof Error ? err.message : "Erreur lors de l'émission.";
      setError(
        msg.toLowerCase().includes("user rejected")
          ? "Signature ou transaction annulée dans le wallet."
          : msg
      );
    }
  };

  // --- CAS 2A : FORMATEUR INITIE & SIGNE UN CERTIFICAT D'ÉCOLE ---
  const handleInitiateSchoolCert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!publicKey) return;
    if (!signMessage) {
      setError("Votre wallet doit supporter la signature de message (signMessage).");
      return;
    }

    setError(null);
    setBusyMessage("Signature du résumé par le formateur dans votre wallet...");
    try {
      const certificateId = makeClientCertId();
      const dateLabel =
        schoolEnd && schoolEnd !== schoolStart
          ? `Du ${schoolStart} au ${schoolEnd}`
          : schoolStart;

      const canonicalMessage = buildCanonicalCertificateMessage({
        certificateId,
        type: "ecole",
        documentTitle: "Certificat de fin de formation",
        learnerName: schoolLearnerName.trim(),
        learnerWallet: schoolLearnerWallet.trim(),
        courseName: schoolCourse.trim(),
        organizationName: schoolName.trim(),
        trainerName: trainerName.trim(),
        trainerWallet: publicKey.toBase58(),
        dateLabel,
      });

      const sigBytes = await signMessage(
        new TextEncoder().encode(canonicalMessage)
      );
      const trainerSignature = encodeSignatureBase58(sigBytes);

      setBusyMessage("Enregistrement du certificat signé par le formateur...");
      const res = await fetch("/api/certificates/school/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          certificateId,
          organizationName: schoolName.trim(),
          courseName: schoolCourse.trim(),
          trainingStartDate: schoolStart,
          trainingEndDate: schoolEnd,
          trainerName: trainerName.trim(),
          trainerWalletAddress: publicKey.toBase58(),
          learnerName: schoolLearnerName.trim(),
          learnerWalletAddress: schoolLearnerWallet.trim(),
          payerRole: schoolPayerRole,
          trainerSignature,
          contactEmail: schoolContactEmail.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Impossible d'initier le certificat.");
      }

      setLookedUpPending(data.certificate);
      setLookupPendingId(data.certificate.id);
      setSchoolLearnerName("");
      setSchoolLearnerWallet("");
      setBusyMessage(null);
      await fetchMyCertificates();
    } catch (err) {
      setBusyMessage(null);
      const msg = err instanceof Error ? err.message : "Erreur inconnue.";
      setError(
        msg.toLowerCase().includes("user rejected")
          ? "Signature formateur annulée dans le wallet."
          : msg
      );
    }
  };

  // --- CAS 2B : APPRENANT CONTRESIGNE ---
  const handleLearnerCountersign = async (cert: PublicCertificateDto) => {
    if (!publicKey || !signMessage || !cert.signedMessage) return;
    setError(null);
    setBusyMessage("Signature du résumé par l'apprenant dans votre wallet...");
    try {
      const sigBytes = await signMessage(
        new TextEncoder().encode(cert.signedMessage)
      );
      const learnerSignature = encodeSignatureBase58(sigBytes);

      const res = await fetch("/api/certificates/school/countersign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          certificateId: cert.id,
          learnerWalletAddress: publicKey.toBase58(),
          learnerSignature,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Contresignature refusée.");
      }

      setLookedUpPending(data.certificate);
      setBusyMessage(null);
      await fetchMyCertificates();
    } catch (err) {
      setBusyMessage(null);
      const msg = err instanceof Error ? err.message : "Erreur de contresignature.";
      setError(
        msg.toLowerCase().includes("user rejected")
          ? "Signature apprenant annulée."
          : msg
      );
    }
  };

  // --- CAS 2C : PAIEMENT 5 $ EN SOL + ÉMISSION NFT D'ÉCOLE ---
  const handlePayAndMintSchoolCert = async (cert: PublicCertificateDto) => {
    if (!publicKey) return;
    setError(null);
    setFreshCert(null);

    try {
      setBusyMessage(
        "Étape 1/3 : Vérification des deux signatures et upload SVG/QR & JSON sur Irys..."
      );
      const prepRes = await fetch("/api/certificates/prepare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "ecole",
          certificateId: cert.id,
        }),
      });
      const prepData = await prepRes.json();
      if (!prepRes.ok) {
        throw new Error(prepData.error || "Préparation impossible.");
      }

      setBusyMessage(
        `Étape 2/3 : Paiement (${prepData.payment.amountSol} SOL ≈ 5 $) et mint Soulbound vers le wallet apprenant...`
      );
      const { assetAddress, signature } = await mintCertificateWithWeb3Js({
        connection,
        payerPublicKey: publicKey,
        ownerPublicKey: new PublicKey(prepData.certificate.walletAddress),
        sendTransaction,
        certificateId: prepData.certificate.id,
        certificateType: "ecole",
        learnerName: prepData.certificate.learnerName,
        courseName: prepData.certificate.courseName,
        organizationName: prepData.certificate.organizationName,
        trainerName: prepData.certificate.trainerName,
        issuedAt: prepData.certificate.issuedAt,
        metadataUri: prepData.metadataUri,
        trainerSignature: prepData.certificate.trainerSignature,
        learnerSignature: prepData.certificate.learnerSignature,
        paymentLamports: prepData.payment.lamports,
        treasuryPublicKey: new PublicKey(prepData.payment.treasuryAddress),
        onStatusChange: (stage) => {
          if (stage === "confirming") {
            setBusyMessage("Étape 2/3 : Confirmation sur Solana Devnet...");
          }
        },
      });

      setBusyMessage("Étape 3/3 : Vérification on-chain et enregistrement...");
      const confirmRes = await fetch("/api/certificates/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          certificateId: prepData.certificate.id,
          payerWalletAddress: publicKey.toBase58(),
          assetAddress,
          txSignature: signature,
        }),
      });
      const confirmData = await confirmRes.json();
      if (!confirmRes.ok) {
        throw new Error(confirmData.error || "Confirmation serveur échouée.");
      }

      setFreshCert(confirmData.certificate);
      setLookedUpPending(null);
      setBusyMessage(null);
      await fetchMyCertificates();
    } catch (err) {
      setBusyMessage(null);
      const msg = err instanceof Error ? err.message : "Erreur d'émission.";
      setError(
        msg.toLowerCase().includes("user rejected")
          ? "Transaction annulée dans le wallet."
          : msg
      );
    }
  };

  // --- RÉVOCATION PAR L'ÉMETTEUR ---
  const handleRevoke = async (cert: PublicCertificateDto) => {
    if (!publicKey || !signMessage) return;
    const reason = window.prompt(
      `Motif de révocation du certificat ${cert.id} :`,
      "Annulé par l'organisme formateur"
    );
    if (reason === null) return;

    setError(null);
    setBusyMessage("Signature de la révocation dans votre wallet...");
    try {
      const msg = buildRevocationMessage(cert.id, reason);
      const sigBytes = await signMessage(new TextEncoder().encode(msg));
      const signature = encodeSignatureBase58(sigBytes);

      const res = await fetch(
        `/api/certificates/${encodeURIComponent(cert.id)}/revoke`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            walletAddress: publicKey.toBase58(),
            signature,
            reason,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Révocation impossible.");
      }
      setBusyMessage(null);
      await fetchMyCertificates();
    } catch (err) {
      setBusyMessage(null);
      setError(err instanceof Error ? err.message : "Erreur de révocation.");
    }
  };

  // Merge pending list + lookedUpPending sans doublon
  const combinedPending = React.useMemo(() => {
    const map = new Map<string, PublicCertificateDto>();
    for (const c of pendingSchoolList) map.set(c.id, c);
    if (
      lookedUpPending &&
      lookedUpPending.status !== "minted" &&
      lookedUpPending.status !== "revoked"
    ) {
      map.set(lookedUpPending.id, lookedUpPending);
    }
    return Array.from(map.values());
  }, [pendingSchoolList, lookedUpPending]);

  const currentOrigin =
    typeof window !== "undefined"
      ? window.location.origin
      : "http://localhost:3000";

  return (
    <WalletConnectGate sectionName="l'émission de certificats Solana">
      <div className="space-y-8">
        {/* En-tête + Devis live 5 $ en SOL */}
        <section className="rounded-3xl border border-slate-800 bg-slate-900/75 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full">
              <Award className="w-3.5 h-3.5" />
              {t("Certificats sur Solana • Metaplex Core Soulbound + Irys/Arweave")}
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
              {t("Établir un certificat vérifiable (5 $ en SOL)")}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {t("Le quiz d'orientation ne délivre pas de certificat. Deux émissions seulement : examen du livre (9/10 minimum) ou école du numérique (double signature formateur + apprenant). Ce n'est pas un diplôme d'État : la preuve publique reste la page")}{" "}
              <Link href="/verifier" className="text-emerald-300 underline">
                /verifier
              </Link>
              .
            </p>
          </div>

          <div className="rounded-2xl border border-purple-500/30 bg-slate-950/80 p-4 min-w-[240px] space-y-1.5 shrink-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
              <Coins className="w-3.5 h-3.5" />
              {t("Tarif émission (cours live)")}
            </p>
            <p className="text-xl font-extrabold text-white font-mono">
              5,00 $ ≈{" "}
              {solQuote ? `${solQuote.amountSol.toFixed(4)} SOL` : "..."}
            </p>
            <p className="text-[11px] text-slate-400">
              {solQuote
                ? `1 SOL = ${solQuote.solUsd} $ (${solQuote.source}) • Devnet`
                : t("Calcul en cours...")}
            </p>
          </div>
        </section>

        {/* Onglets : Cas 1 Livre | Cas 2 École | Mes certificats */}
        <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
          <button
            type="button"
            onClick={() => {
              setActiveTab("livre");
              setError(null);
            }}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
              activeTab === "livre"
                ? "bg-emerald-500/20 text-emerald-200 border border-emerald-500/40"
                : "bg-slate-900/70 text-slate-300 border border-slate-800 hover:border-slate-700"
            }`}
          >
            <BookOpen className="w-4 h-4" />
            {t("Cas 1 : Examen du livre (10 questions)")}
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("ecole");
              setError(null);
            }}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
              activeTab === "ecole"
                ? "bg-purple-500/20 text-purple-200 border border-purple-500/40"
                : "bg-slate-900/70 text-slate-300 border border-slate-800 hover:border-slate-700"
            }`}
          >
            <School className="w-4 h-4" />
            {t("Cas 2 : École du numérique (double signature)")}
            {combinedPending.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-amber-500/25 text-amber-200">
                {combinedPending.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("mes");
              setError(null);
            }}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
              activeTab === "mes"
                ? "bg-sky-500/20 text-sky-200 border border-sky-500/40"
                : "bg-slate-900/70 text-slate-300 border border-slate-800 hover:border-slate-700"
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            {t("Mes certificats")} ({myCertificates.length})
          </button>
        </div>

        {/* Statuts globaux (en cours / erreur / succès frais) */}
        {busyMessage && (
          <div className="rounded-2xl border border-purple-500/35 bg-purple-500/10 p-4 flex items-center gap-3 text-sm text-purple-100">
            <Loader2 className="w-5 h-5 text-purple-300 animate-spin shrink-0" />
            <span>{t(busyMessage)}</span>
          </div>
        )}

        {error && (
          <div className="rounded-2xl border border-rose-500/35 bg-rose-500/10 p-4 flex items-start gap-2.5 text-sm text-rose-200">
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <span>{t(error)}</span>
          </div>
        )}

        {freshCert && (
          <section className="rounded-3xl border border-emerald-500/40 bg-slate-900/85 p-6 space-y-5 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-emerald-300 font-bold">
                <CheckCircle2 className="w-5 h-5" />
                {t("Certificat émis et vérifiable sur Solana Devnet !")}
              </div>
              <span className="font-mono text-xs px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-200 border border-emerald-500/30">
                {freshCert.id}
              </span>
            </div>

            <div className="rounded-2xl overflow-hidden border border-slate-700 bg-slate-950">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/api/certificates/${encodeURIComponent(freshCert.id)}/image`}
                alt={`${t("Certificat")} ${freshCert.id}`}
                className="w-full h-auto block"
              />
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() =>
                  openPrintableCertificatePdf(
                    freshCert,
                    `${currentOrigin}/verifier?id=${encodeURIComponent(freshCert.id)}`
                  )
                }
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 transition cursor-pointer"
              >
                <Download className="w-4 h-4" />
                {t("Télécharger PDF (CV / LinkedIn)")}
              </button>

              <Link
                href={`/verifier?id=${encodeURIComponent(freshCert.id)}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-purple-500/20 hover:bg-purple-500/30 text-purple-200 border border-purple-500/35 transition"
              >
                <ShieldCheck className="w-4 h-4" />
                {t("Ouvrir la page /verifier")}
              </Link>

              {freshCert.txSignature && (
                <a
                  href={`https://explorer.solana.com/tx/${freshCert.txSignature}?cluster=devnet`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
                >
                  {t("Solana Explorer (Tx)")}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}

              {freshCert.assetAddress && (
                <a
                  href={`https://core.metaplex.com/explorer/${freshCert.assetAddress}?env=devnet`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
                >
                  Metaplex Core
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </section>
        )}

        {/* ================= TAB 1 : EXAMEN DU LIVRE ================= */}
        {activeTab === "livre" && (
          <section className="space-y-6">
            {!isBookCompleted ? (
              <div className="rounded-3xl border border-amber-500/35 bg-amber-500/10 p-6 sm:p-8 space-y-4">
                <div className="flex items-start gap-3">
                  <Lock className="w-6 h-6 text-amber-300 shrink-0 mt-0.5" />
                  <div className="space-y-2">
                    <h2 className="text-xl font-bold text-white">
                          {t("L'examen du livre s'ouvre après la lecture de")}{" "}
                          <em>3W, UN BITCOIN</em>
                    </h2>
                    <p className="text-sm text-amber-100/90 leading-relaxed">
                      {t("Conformément aux règles de la plateforme, l'examen de 10 questions n'est proposé qu'après avoir parcouru les 7 blocs du livre en lecture seule (jamais après le quiz d'orientation).")}
                    </p>
                  </div>
                </div>
                <Link
                  href="/livre"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold text-slate-950 bg-amber-300 hover:bg-amber-200 transition"
                >
                  <BookOpen className="w-4 h-4" />
                  {t("Lire 3W, UN BITCOIN (lecture seule)")}
                </Link>
              </div>
            ) : !examResult ? (
              <form onSubmit={handleGradeExam} className="space-y-5">
                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-white">
                      {t(exam.meta.nom)}
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {exam.meta.nombre_questions} {t("questions à choix unique")} •
                      {t("Réussite :")} <strong>{t(exam.meta.reussite)}</strong> • {t("Examen gratuit et recommençable.")}
                    </p>
                  </div>
                  <span className="font-mono text-xs px-3 py-1 rounded-full bg-purple-500/20 text-purple-200 border border-purple-500/30">
                    {answeredCount} / {exam.questions.length} {t("répondues")}
                  </span>
                </div>

                <div className="space-y-4">
                  {exam.questions.map((q, idx) => (
                    <div
                      key={q.id}
                      className="rounded-2xl border border-slate-800 bg-slate-900/65 p-5 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm sm:text-base font-semibold text-white">
                          <span className="text-purple-300 font-mono mr-2">
                            {idx + 1}.
                          </span>
                          {t(q.texte)}
                        </p>
                        <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-slate-800 text-slate-400 shrink-0">
                          {t(q.theme)}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {q.options.map((opt) => {
                          const picked = examAnswers[q.id] === opt.id;
                          return (
                            <label
                              key={opt.id}
                              className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs sm:text-sm cursor-pointer transition ${
                                picked
                                  ? "border-emerald-400 bg-emerald-500/15 text-white"
                                  : "border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-600"
                              }`}
                            >
                              <input
                                type="radio"
                                name={q.id}
                                value={opt.id}
                                checked={picked}
                                onChange={() =>
                                  setExamAnswers((prev) => ({
                                    ...prev,
                                    [q.id]: opt.id,
                                  }))
                                }
                                className="mt-1 accent-emerald-400"
                              />
                              <span>{t(opt.label)}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="sticky bottom-4 z-10 rounded-2xl border border-slate-700 bg-slate-950/90 backdrop-blur-md p-4 flex flex-wrap items-center justify-between gap-3 shadow-2xl">
                  <p className="text-xs text-slate-300">
                    {t("Progression :")} <strong>{answeredCount}</strong> /{" "}
                    {exam.questions.length} {t("questions — Aucun paiement requis pour soumettre l'examen.")}
                  </p>
                  <button
                    type="submit"
                    disabled={grading}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-slate-950 bg-gradient-to-r from-purple-400 to-emerald-300 hover:brightness-105 disabled:opacity-50 transition cursor-pointer"
                  >
                    {grading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4" />
                    )}
                    {t("Corriger mes réponses")}
                  </button>
                </div>
              </form>
            ) : (
              /* Résultat de l'examen */
              <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1">
                    {examResult.passed ? (
                      <div className="inline-flex items-center gap-2 text-emerald-300 font-bold text-sm">
                        <CheckCircle2 className="w-5 h-5" />
                        {t("Examen réussi ! Seuil atteint")} ({examResult.passingScore}
                        /{examResult.totalQuestions} {t("minimum")})
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-2 text-rose-300 font-bold text-sm">
                        <XCircle className="w-5 h-5" />
                        {t("Échec — Il faut au moins")} {examResult.passingScore}{" "}
                        {t("bonnes réponses sur")} {examResult.totalQuestions}
                      </div>
                    )}
                    <h2 className="text-3xl font-extrabold text-white font-mono">
                      {t("Score :")} {examResult.score} / {examResult.totalQuestions}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setExamResult(null);
                      setExamAnswers({});
                      setError(null);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    {t("Recommencer l'examen")}
                  </button>
                </div>

                {/* Détail par thème */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {examResult.themeBreakdown.map((item) => (
                    <div
                      key={item.theme}
                      className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs flex items-center justify-between"
                    >
                      <span className="text-slate-400 capitalize">
                        {item.theme.replace("_", " ")}
                      </span>
                      <span
                        className={`font-mono font-bold ${
                          item.correct === item.total
                            ? "text-emerald-300"
                            : "text-amber-300"
                        }`}
                      >
                        {item.correct}/{item.total}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Le bouton Établir le certificat N'APPARAÎT QU'À PARTIR DE 9/10 */}
                {!examResult.passed ? (
                  <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <p className="text-xs sm:text-sm text-slate-300">
                      {t("Vous pouvez relire librement")} <em>3W, UN BITCOIN</em> {t("et retenter l'examen autant de fois que nécessaire sans aucun frais.")}
                    </p>
                    <Link
                      href="/livre"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-purple-500/20 hover:bg-purple-500/30 text-purple-200 border border-purple-500/35 shrink-0"
                    >
                      <BookOpen className="w-4 h-4" />
                      {t("Relire le livre")}
                    </Link>
                  </div>
                ) : (
                  <form
                    onSubmit={handleIssueBookCertificate}
                    className="rounded-2xl border border-emerald-500/35 bg-emerald-500/5 p-6 space-y-4"
                  >
                    <div className="space-y-1">
                      <h3 className="text-lg font-bold text-white">
                        {t("Établir le certificat — Lecture et examen de 3W, UN BITCOIN")}
                      </h3>
                      <p className="text-xs text-slate-300">
                        {t("Organisme :")} <strong>Plateforme 3W</strong> • {t("Formateur / Auteur :")} <strong>AGODO Koffi Vergès</strong> • {t("Prix :")}{" "}
                        <strong>
                          5 $ en SOL (
                          {solQuote
                            ? `≈ ${solQuote.amountSol.toFixed(4)} SOL`
                            : "..."}
                          )
                        </strong>
                        . {t("Votre wallet signera le résumé, puis enverra le paiement et l'émission en une transaction.")}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-200">
                          {t("Nom complet de l'apprenant *")}
                        </label>
                        <input
                          type="text"
                          required
                          value={bookLearnerName}
                          onChange={(e) => setBookLearnerName(e.target.value)}
                          placeholder="Ex. Aminata Diallo"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-200">
                          {t("E-mail (facultatif — jamais affiché en entier)")}
                        </label>
                        <input
                          type="email"
                          value={bookEmail}
                          onChange={(e) => setBookEmail(e.target.value)}
                          placeholder="Optionnel"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={Boolean(busyMessage)}
                      className="w-full py-3.5 px-5 rounded-xl font-bold text-sm text-slate-950 bg-gradient-to-r from-purple-400 via-fuchsia-300 to-emerald-300 hover:brightness-105 disabled:opacity-50 transition flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <FileSignature className="w-4 h-4" />
                      {t("Établir le certificat (Signer + Payer 5 $ en SOL)")}
                    </button>
                  </form>
                )}
              </div>
            )}
          </section>
        )}

        {/* ================= TAB 2 : ÉCOLE DU NUMÉRIQUE ================= */}
        {activeTab === "ecole" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Colonne gauche : Formulaire Formateur */}
            <section className="lg:col-span-6 rounded-3xl border border-slate-800 bg-slate-900/75 p-6 space-y-5">
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <School className="w-5 h-5 text-purple-400" />
                  {t("1. Formateur d'école : créer & signer")}
                </h2>
                <p className="text-xs text-slate-400">
                  Votre wallet connecté ({shorten(publicKey?.toBase58())})
                  {t("signera en tant que formateur. L'apprenant devra ensuite contresigner avec son propre wallet avant le paiement des 5 $ en SOL et l'émission.")}
                </p>
              </div>

              <form onSubmit={handleInitiateSchoolCert} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">
                      {t("Nom de l'école / organisme *")}
                    </label>
                    <input
                      type="text"
                      required
                      value={schoolName}
                      onChange={(e) => setSchoolName(e.target.value)}
                      placeholder="Ex. École du Numérique de Dakar"
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">
                      {t("Nom du formateur *")}
                    </label>
                    <input
                      type="text"
                      required
                      value={trainerName}
                      onChange={(e) => setTrainerName(e.target.value)}
                      placeholder="Ex. Kouassi Yao"
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">
                    {t("Intitulé de la formation *")}
                  </label>
                  <input
                    type="text"
                    required
                    value={schoolCourse}
                    onChange={(e) => setSchoolCourse(e.target.value)}
                    placeholder="Ex. Bootcamp Développeur Full-Stack & Web3"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                  <p className="text-[11px] text-slate-500">
                    {t("Une école ne peut pas émettre le certificat du livre « 3W, UN BITCOIN » à la place de l'examen.")}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">
                      {t("Date de début *")}
                    </label>
                    <input
                      type="date"
                      required
                      value={schoolStart}
                      onChange={(e) => setSchoolStart(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">
                      {t("Date de fin *")}
                    </label>
                    <input
                      type="date"
                      required
                      value={schoolEnd}
                      onChange={(e) => setSchoolEnd(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">
                      {t("Nom de l'apprenant *")}
                    </label>
                    <input
                      type="text"
                      required
                      value={schoolLearnerName}
                      onChange={(e) => setSchoolLearnerName(e.target.value)}
                      placeholder="Ex. Fatou Ndiaye"
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">
                      {t("Qui paie les 5 $ en SOL ? *")}
                    </label>
                    <select
                      value={schoolPayerRole}
                      onChange={(e) =>
                        setSchoolPayerRole(
                          e.target.value as "ecole" | "apprenant"
                        )
                      }
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    >
                      <option value="apprenant">
                        {t("Wallet de l'apprenant (5 $ en SOL)")}
                      </option>
                      <option value="ecole">
                        {t("Wallet de l'école / formateur (5 $ en SOL)")}
                      </option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">
                    {t("Adresse wallet Solana de l'apprenant *")}
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={schoolLearnerWallet}
                      onChange={(e) => setSchoolLearnerWallet(e.target.value)}
                      placeholder="Adresse publique Solana (Base58)"
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-mono text-white"
                    />
                    {publicKey && (
                      <button
                        type="button"
                        onClick={() =>
                          setSchoolLearnerWallet(publicKey.toBase58())
                        }
                        title={t("Utiliser mon wallet actuel (mode démo rapide)")}
                        className="px-2.5 py-2 rounded-xl text-[11px] font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 shrink-0 cursor-pointer"
                      >
                        {t("Mon wallet")}
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">
                    {t("E-mail de contact de l'école (facultatif)")}
                  </label>
                  <input
                    type="email"
                    value={schoolContactEmail}
                    onChange={(e) => setSchoolContactEmail(e.target.value)}
                    placeholder="contact@ecole.org"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={Boolean(busyMessage)}
                  className="w-full py-3 px-4 rounded-xl font-bold text-sm text-slate-950 bg-gradient-to-r from-purple-400 to-emerald-300 hover:brightness-105 disabled:opacity-50 transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <FileSignature className="w-4 h-4" />
                  {t("Signer en tant que formateur & créer le dossier")}
                </button>
              </form>
            </section>

            {/* Colonne droite : Contresignature apprenant + Paiement 5 $ en SOL */}
            <section className="lg:col-span-6 rounded-3xl border border-slate-800 bg-slate-900/75 p-6 space-y-5">
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  {t("2. Contresignature apprenant & émission (5 $ en SOL)")}
                </h2>
                <p className="text-xs text-slate-400">
                  {t("Collez l'identifiant d'un dossier transmis par votre école, ou sélectionnez un certificat en attente lié à votre wallet.")}
                </p>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={lookupPendingId}
                  onChange={(e) => setLookupPendingId(e.target.value)}
                  placeholder="Ex. CERT-2026-A1B2C3"
                  className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-mono text-white"
                />
                <button
                  type="button"
                  onClick={() => fetchPendingById(lookupPendingId)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 cursor-pointer"
                >
                  {t("Charger")}
                </button>
              </div>

              {combinedPending.length === 0 ? (
                <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-6 text-center text-xs text-slate-400">
                  {t("Aucun certificat d'école en attente pour ce wallet. Créez un dossier à gauche ou collez un identifiant")}{" "}
                  <code>CERT-...</code> ci-dessus.
                </div>
              ) : (
                <div className="space-y-4">
                  {combinedPending.map((cert) => {
                    const myAddr = publicKey?.toBase58();
                    const isLearner = myAddr === cert.walletAddress;
                    const isPayer = myAddr === cert.payerWalletAddress;
                    const hasBothSignatures = Boolean(
                      cert.trainerSignature && cert.learnerSignature
                    );
                    const shareLink = `${currentOrigin}/certificats?tab=ecole&pending=${encodeURIComponent(cert.id)}`;

                    return (
                      <div
                        key={cert.id}
                        className="rounded-2xl border border-slate-800 bg-slate-950/75 p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-mono text-xs font-bold text-purple-300">
                              {cert.id}
                            </span>
                            <h3 className="text-sm font-bold text-white">
                              {cert.courseName}
                            </h3>
                            <p className="text-xs text-slate-400">
                              {cert.organizationName} • {cert.dateLabel}
                            </p>
                          </div>
                          <span
                            className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
                              hasBothSignatures
                                ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/35"
                                : "bg-amber-500/15 text-amber-200 border-amber-500/35"
                            }`}
                          >
                            {hasBothSignatures
                              ? t("2/2 signatures prêtes")
                              : t("1/2 Attente apprenant")}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                          <div className="rounded-xl bg-slate-900 p-2.5 border border-slate-800">
                            <p className="text-slate-400">
                              {t("Formateur :")}{" "}
                              <strong className="text-white">
                                {cert.trainerName}
                              </strong>
                            </p>
                            <p className="font-mono text-emerald-300 mt-0.5">
                              ✓ {t("Signé")} ({shorten(cert.trainerSignature, 6, 4)})
                            </p>
                          </div>
                          <div className="rounded-xl bg-slate-900 p-2.5 border border-slate-800">
                            <p className="text-slate-400">
                              {t("Apprenant :")}{" "}
                              <strong className="text-white">
                                {cert.learnerName}
                              </strong>
                            </p>
                            {cert.learnerSignature ? (
                              <p className="font-mono text-emerald-300 mt-0.5">
                                ✓ {t("Signé")} ({shorten(cert.learnerSignature, 6, 4)})
                              </p>
                            ) : (
                              <p className="text-amber-300 mt-0.5">
                                {t("En attente de signature")} (
                                {shorten(cert.walletAddress, 4, 4)})
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5 text-[11px] text-slate-300 flex flex-wrap items-center justify-between gap-2">
                          <span>
                            {t("Paiement (5 $ en SOL) à la charge de :")}{" "}
                            <strong className="text-white">
                              {cert.payerRole === "ecole"
                                ? t("L'école (wallet formateur)")
                                : t("L'apprenant (wallet apprenant)")}
                            </strong>
                          </span>
                          <button
                            type="button"
                            onClick={() => copyText(shareLink, cert.id)}
                            className="inline-flex items-center gap-1 text-purple-300 hover:text-purple-200 underline cursor-pointer"
                          >
                            <Copy className="w-3 h-3" />
                            {copiedId === cert.id
                              ? t("Lien copié !")
                              : t("Copier lien apprenant")}
                          </button>
                        </div>

                        {/* Actions contextuelles */}
                        <div className="flex flex-wrap gap-2 pt-1">
                          {!cert.learnerSignature && isLearner && (
                            <button
                              type="button"
                              disabled={Boolean(busyMessage)}
                              onClick={() => handleLearnerCountersign(cert)}
                              className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 transition cursor-pointer"
                            >
                              {t("Signer en tant qu'apprenant")}
                            </button>
                          )}

                          {!cert.learnerSignature && !isLearner && (
                            <p className="text-[11px] text-amber-200">
                              {t("Partagez le lien ci-dessus à l'apprenant pour qu'il connecte son wallet")} (
                              {shorten(cert.walletAddress)}) {t("et signe le résumé.")}
                            </p>
                          )}

                          {hasBothSignatures && isPayer && (
                            <button
                              type="button"
                              disabled={Boolean(busyMessage)}
                              onClick={() => handlePayAndMintSchoolCert(cert)}
                              className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-slate-950 bg-gradient-to-r from-purple-400 to-emerald-300 hover:brightness-105 transition cursor-pointer"
                            >
                              {t("Payer 5 $ en SOL")} (
                              {solQuote
                                ? `≈ ${solQuote.amountSol.toFixed(4)} SOL`
                                : "..."}
                              ) {t("& émettre le certificat")}
                            </button>
                          )}

                          {hasBothSignatures && !isPayer && (
                            <p className="text-[11px] text-emerald-200">
                              {t("Les deux signatures sont validées ! En attente du paiement de 5 $ en SOL par")}{" "}
                              {cert.payerRole === "ecole"
                                ? t("le wallet de l'école")
                                : t("le wallet de l'apprenant")}
                              .
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}

        {/* ================= TAB 3 : MES CERTIFICATS ================= */}
        {activeTab === "mes" && (
          <section className="space-y-4">
            {myCertificates.length === 0 ? (
              <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-8 text-center text-sm text-slate-400">
                {t("Aucun certificat émis associé à votre wallet pour le moment.")}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {myCertificates.map((cert) => {
                  const canRevoke =
                    cert.status === "minted" &&
                    (publicKey?.toBase58() === cert.trainerWalletAddress ||
                      (cert.type === "livre" &&
                        publicKey?.toBase58() === cert.walletAddress));

                  return (
                    <div
                      key={cert.id}
                      className={`rounded-2xl border p-5 space-y-4 ${
                        cert.status === "revoked"
                          ? "border-rose-500/40 bg-rose-950/15"
                          : "border-slate-800 bg-slate-900/75"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-purple-300">
                              {cert.id}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                cert.status === "revoked"
                                  ? "bg-rose-500/20 text-rose-200"
                                  : "bg-emerald-500/15 text-emerald-300"
                              }`}
                            >
                              {cert.status === "revoked"
                                ? `${t("RÉVOQUÉ")} (${(cert.revokedAt || "").slice(0, 10)})`
                                : t("VALIDE")}
                            </span>
                          </div>
                          <h3 className="text-base font-bold text-white mt-1">
                            {cert.courseName}
                          </h3>
                          <p className="text-xs text-slate-400">
                            {cert.learnerName} • {cert.organizationName} •{" "}
                            {cert.dateLabel}
                            {cert.type === "livre" &&
                            typeof cert.score === "number"
                              ? ` • Score ${cert.score}/${cert.totalQuestions ?? 10}`
                              : ""}
                          </p>
                        </div>
                      </div>

                      <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={`/api/certificates/${encodeURIComponent(cert.id)}/image`}
                          alt={cert.id}
                          className="w-full h-auto block"
                        />
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            openPrintableCertificatePdf(
                              cert,
                              `${currentOrigin}/verifier?id=${encodeURIComponent(cert.id)}`
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 transition cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          PDF
                        </button>

                        <Link
                          href={`/verifier?id=${encodeURIComponent(cert.id)}`}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 transition"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          {t("Vérifier")}
                        </Link>

                        {cert.txSignature && (
                          <a
                            href={`https://explorer.solana.com/tx/${cert.txSignature}?cluster=devnet`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
                          >
                            Tx
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}

                        {canRevoke && (
                          <button
                            type="button"
                            onClick={() => handleRevoke(cert)}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 border border-rose-500/35 transition cursor-pointer ml-auto"
                          >
                            <ShieldAlert className="w-3.5 h-3.5" />
                            {t("Révoquer")}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </div>
    </WalletConnectGate>
  );
}
