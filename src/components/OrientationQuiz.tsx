"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Building2,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  ExternalLink,
  Layers,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Wand2,
} from "lucide-react";
import type {
  CourseCatalogueData,
  OrientationQuizData,
} from "@/lib/content-loader";
import {
  evaluateOrientation,
  type OrientationAnswers,
} from "@/lib/orientation-engine";
import { WalletConnectGate } from "./WalletConnectGate";
import { useAppPreferences } from "./AppPreferences";
import { translate } from "@/lib/i18n";

interface OrientationQuizProps {
  quiz: OrientationQuizData;
  catalogue: CourseCatalogueData;
}

const INITIAL_ANSWERS: OrientationAnswers = {
  q1: "",
  q2: "",
  q3: "",
  q4: [],
  q5: "",
  q6: "",
  q7: "",
  q8: "",
  q9: "",
  q10: "",
};

const TAG_LABELS: Record<string, string> = {
  analyse: "Analyse",
  creation: "Création",
  relationnel: "Relationnel",
  organisation: "Organisation",
  technique: "Technique",
  pedagogie: "Pédagogie",
  securite: "Sécurité & conformité",
};

export function OrientationQuiz({ quiz, catalogue }: OrientationQuizProps) {
  const { language } = useAppPreferences();
  const t = (text: string) => translate(text, language);
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<OrientationAnswers>(INITIAL_ANSWERS);
  const [submitted, setSubmitted] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [selectedAiTopic, setSelectedAiTopic] = useState(
    catalogue.aide_ia.sujets[0] || ""
  );
  const [expandedDeepDive, setExpandedDeepDive] = useState<
    Record<string, boolean>
  >({});

  const currentQuestion = quiz.questions[stepIndex];
  const totalSteps = quiz.questions.length;

  const isCurrentValid = useMemo(() => {
    if (!currentQuestion) return false;
    if (!currentQuestion.obligatoire) return true;
    const val = answers[currentQuestion.id as keyof OrientationAnswers];
    if (Array.isArray(val)) return val.length > 0;
    return typeof val === "string" && val.trim().length > 0;
  }, [answers, currentQuestion]);

  const result = useMemo(() => {
    if (!submitted) return null;
    return evaluateOrientation(answers, quiz, catalogue);
  }, [submitted, answers, quiz, catalogue]);

  const handleSelectSingle = (questionId: string, optionId: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: optionId,
    }));
  };

  const handleToggleMulti = (optionId: string, maxChoices = 3) => {
    setAnswers((prev) => {
      const current = prev.q4;
      if (current.includes(optionId)) {
        return { ...prev, q4: current.filter((id) => id !== optionId) };
      }
      if (current.length >= maxChoices) {
        return prev;
      }
      return { ...prev, q4: [...current, optionId] };
    });
  };

  const handleNext = () => {
    if (!isCurrentValid) return;
    if (stepIndex < totalSteps - 1) {
      setStepIndex((i) => i + 1);
    } else {
      setSubmitted(true);
    }
  };

  const handleReset = () => {
    setAnswers(INITIAL_ANSWERS);
    setStepIndex(0);
    setSubmitted(false);
  };

  const customAiPrompt = useMemo(() => {
    if (!result) return "";
    const firstJob = t(result.topJobs[0]?.job.nom ?? "mon métier Web3");
    const skills =
      answers.q9.trim() ||
      (language === "en"
        ? `my experience in ${t(result.familyName)}`
        : `mon expérience en ${result.familyName}`);
    return t(catalogue.aide_ia.demande_type)
      .replace("[nom]", firstJob)
      .replace("[Q9]", skills)
      .replace("[sujet]", t(selectedAiTopic));
  }, [result, answers.q9, catalogue.aide_ia.demande_type, selectedAiTopic, language]);

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(customAiPrompt);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <WalletConnectGate sectionName="l'orientation métier Web3">
      <div className="space-y-8">
        {/* Bandeau d'introduction */}
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-purple-300 bg-purple-500/10 border border-purple-500/25 px-3 py-1 rounded-full">
              <Compass className="w-3.5 h-3.5" />
              {t(quiz.meta.nom)} • {quiz.meta.duree_estimee_minutes} {t("min")} • 90
              {t("métiers")}
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
              {t("Tu gardes ton métier. Tu le relies au Web3.")}
            </h1>
            <p className="text-sm sm:text-base text-slate-400">
              {t("Réponds à 10 questions pour recevoir 3 métiers Web3 adaptés à ce que tu sais déjà faire, les bases dans")}{" "}
              <em className="text-slate-200">3W, UN BITCOIN</em> {t("et des cours vérifiés.")}{" "}
              <span className="text-slate-300">{t("Ce quiz oriente, il ne délivre pas de certificat.")}</span>
            </p>
          </div>
          {submitted && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {t("Refaire le quiz")}
            </button>
          )}
        </section>

        {/* WIZARD DES 10 QUESTIONS */}
        {!submitted && currentQuestion && (
          <section className="rounded-3xl border border-slate-800 bg-slate-900/75 p-6 sm:p-8 shadow-xl space-y-6">
            {/* Barre de progression */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>
                  {t("Question")}{" "}
                  <strong className="text-white">{stepIndex + 1}</strong>{" "}
                  {t("sur")} {totalSteps}
                </span>
                <span>
                  {Math.round(((stepIndex + 1) / totalSteps) * 100)} %
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-purple-500 to-emerald-400 transition-all duration-300"
                  style={{
                    width: `${((stepIndex + 1) / totalSteps) * 100}%`,
                  }}
                />
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="text-xl sm:text-2xl font-bold text-white">
                {t(currentQuestion.texte)}
              </h2>
              {currentQuestion.aide && (
                <p className="text-xs sm:text-sm text-slate-400">
                  {t(currentQuestion.aide)}
                </p>
              )}
              {currentQuestion.type === "choix_multiple" && (
                <p className="text-xs text-emerald-300 font-medium">
                  {answers.q4.length} / {currentQuestion.max_choix ?? 3} choix
                  {t("choix sélectionné(s)")}
                </p>
              )}
            </div>

            {/* Options choix unique */}
            {currentQuestion.type === "choix_unique" &&
              currentQuestion.options && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentQuestion.options.map((opt) => {
                    const selected =
                      answers[currentQuestion.id as keyof OrientationAnswers] ===
                      opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          handleSelectSingle(currentQuestion.id, opt.id)
                        }
                        className={`text-left rounded-2xl border p-4 transition flex items-start justify-between gap-3 cursor-pointer ${
                          selected
                            ? "border-emerald-400 bg-emerald-500/15 text-white shadow-md shadow-emerald-500/10"
                            : "border-slate-800 bg-slate-950/60 text-slate-200 hover:border-slate-600"
                        }`}
                      >
                        <span className="text-sm font-medium leading-snug">
                          {t(opt.label)}
                        </span>
                        <span
                          className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                            selected
                              ? "border-emerald-400 bg-emerald-400 text-slate-950"
                              : "border-slate-600"
                          }`}
                        >
                          {selected && <Check className="w-3 h-3 stroke-[3]" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

            {/* Options choix multiple (Q4) */}
            {currentQuestion.type === "choix_multiple" &&
              currentQuestion.options && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentQuestion.options.map((opt) => {
                    const selected = answers.q4.includes(opt.id);
                    const disabled =
                      !selected &&
                      answers.q4.length >= (currentQuestion.max_choix ?? 3);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={disabled}
                        onClick={() =>
                          handleToggleMulti(
                            opt.id,
                            currentQuestion.max_choix ?? 3
                          )
                        }
                        className={`text-left rounded-2xl border p-4 transition flex items-center justify-between gap-3 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                          selected
                            ? "border-purple-400 bg-purple-500/15 text-white"
                            : "border-slate-800 bg-slate-950/60 text-slate-200 hover:border-slate-600"
                        }`}
                      >
                        <span className="text-sm font-medium">{t(opt.label)}</span>
                        <span
                          className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                            selected
                              ? "border-purple-400 bg-purple-400 text-slate-950"
                              : "border-slate-600"
                          }`}
                        >
                          {selected && <Check className="w-3 h-3 stroke-[3]" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

            {/* Texte libre (Q9) */}
            {currentQuestion.type === "texte_libre" && (
              <div className="space-y-4">
                <textarea
                  rows={4}
                  maxLength={currentQuestion.max_caracteres ?? 500}
                  value={answers.q9}
                  onChange={(e) =>
                    setAnswers((prev) => ({ ...prev, q9: e.target.value }))
                  }
                  placeholder={t("Ex. rédiger des contrats, gérer des stocks, animer une communauté, analyser des tableaux Excel...")}
                  className="w-full rounded-2xl bg-slate-950 border border-slate-700 p-4 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/60"
                />
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                  <span>
                    {t("Facultatif — sert à personnaliser ton profil et tes métiers.")}
                  </span>
                  <span>
                    {answers.q9.length} / {currentQuestion.max_caracteres ?? 500}
                  </span>
                </div>
                {currentQuestion.exemples && (
                  <div className="space-y-2">
                    <p className="text-xs text-slate-400">
                      {t("Exemples à ajouter en un clic :")}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {currentQuestion.exemples.map((ex) => (
                        <button
                          key={ex}
                          type="button"
                          onClick={() =>
                            setAnswers((prev) => ({
                              ...prev,
                              q9: prev.q9
                                ? `${prev.q9.replace(/,\s*$/, "")}, ${ex}`
                                : ex,
                            }))
                          }
                          className="text-xs px-3 py-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer"
                        >
                          + {t(ex)}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Navigation Précédent / Suivant */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-800">
              <button
                type="button"
                disabled={stepIndex === 0}
                onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-800 disabled:opacity-40 transition cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                {t("Précédent")}
              </button>

              <button
                type="button"
                disabled={!isCurrentValid}
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold text-slate-950 bg-gradient-to-r from-purple-400 to-emerald-300 hover:brightness-105 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
              >
                {stepIndex === totalSteps - 1
                  ? t("Voir mon orientation")
                  : t("Suivant")}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </section>
        )}

        {/* PAGE DE RÉSULTATS (toutes les sections de page_resultat.sections) */}
        {submitted && result && (
          <div className="space-y-8">
            {/* 1. Ton profil */}
            <section className="rounded-3xl border border-purple-500/35 bg-gradient-to-br from-slate-900 via-slate-900/90 to-purple-950/30 p-6 sm:p-8 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-emerald-400" />
                  {t("1. Ton profil")} — {t(result.familyName)}
                </h2>
                <span className="text-xs font-mono px-3 py-1 rounded-full bg-slate-800 text-slate-200 border border-slate-700">
                  {t("Objectif :")} {t(result.cta.objectifLabel)}
                </span>
              </div>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                {language === "en"
                  ? answers.q9.trim()
                    ? `Profile in ${t(result.familyName)} with practical strengths identified: “${answers.q9.trim().slice(0, 140)}${answers.q9.trim().length > 140 ? "…" : ""}”. You do not need to change careers: start with blockchain fundamentals and connect your existing skills to Web3.`
                    : `Profile in ${t(result.familyName)}. ${t(catalogue.strategie_apprentissage.phrase_resultat)}`
                  : result.profileSummary}
              </p>
              {result.detectedTagsFromQ9.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-xs text-slate-400">
                    {t("Compétences détectées :")}
                  </span>
                  {result.detectedTagsFromQ9.map((tagKey) => (
                    <span
                      key={tagKey}
                      className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                    >
                      {t(TAG_LABELS[tagKey] ?? tagKey)}
                    </span>
                  ))}
                </div>
              )}

              {/* CTA Entreprise mis en avant si Q6 = entreprise */}
              {result.cta.isEnterprise && (
                <div className="mt-4 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-white flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-emerald-300" />
                      {t("Consultation entreprise recommandée pour votre objectif")}
                    </p>
                    <p className="text-xs text-slate-300">
                      {t("Paiements internationaux, réserve opérationnelle en stablecoins et emprunt garanti en DeFi face au dossier bancaire.")}
                    </p>
                  </div>
                  <Link
                    href="/entreprises"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 transition shrink-0"
                  >
                    {t("Aider mon entreprise à adopter la blockchain")}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </section>

            {/* 2. Tes 3 métiers recommandés (+ métier surprise) */}
            <section className="space-y-4">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-purple-400" />
                {t("2. Tes 3 métiers recommandés")}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {result.topJobs.map((item, idx) => (
                  <div
                    key={item.job.id}
                    className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-200 border border-purple-500/30">
                          #{idx + 1} • {t("Score")} {item.score}
                        </span>
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                          {t("Niveau")} {item.job.acces}/3
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-white leading-snug">
                        {t(item.job.nom)}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        {t(item.job.resume)}
                      </p>
                    </div>
                    <div className="space-y-2 pt-3 border-t border-slate-800">
                      <p className="text-[11px] text-emerald-300 font-medium">
                        {t(item.accessLabel)}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {item.job.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-[11px] px-2 py-0.5 rounded-md bg-slate-800/90 text-slate-300"
                          >
                            {t(TAG_LABELS[tag] ?? tag)}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {result.surpriseJob && (
                <div className="rounded-2xl border border-amber-500/35 bg-amber-500/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-amber-300 font-bold">
                      {t("Métier surprise (hors famille")} {t(result.familyName)})
                    </span>
                    <h3 className="text-lg font-bold text-white">
                      {t(result.surpriseJob.job.nom)}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-200">
                      {t(result.surpriseJob.job.resume)} —{" "}
                      <span className="text-amber-200">
                        {t(result.surpriseJob.accessLabel)}
                      </span>
                    </p>
                  </div>
                  <span className="text-xs font-mono px-3 py-1 rounded-full bg-amber-500/20 text-amber-200 border border-amber-500/30 shrink-0">
                    Score {result.surpriseJob.score}
                  </span>
                </div>
              )}

              {result.showDesignNote && (
                <div className="rounded-2xl border border-sky-500/35 bg-sky-500/10 p-4 text-xs sm:text-sm text-sky-100">
                  <strong>{t("Note design :")}</strong>{" "}
                  {t(catalogue.strategie_apprentissage.exemple_design.message)}
                </div>
              )}
            </section>

            {/* 3. Ton parcours d'apprentissage */}
            <section className="space-y-5">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-emerald-400" />
                {t("3. Ton parcours d'apprentissage")}
              </h2>

              {/* Étape A : Livre 3W, UN BITCOIN en lecture seule */}
              <div className="rounded-2xl border border-emerald-500/35 bg-slate-900/80 p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
                <div className="space-y-2 max-w-2xl">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-300 font-bold">
                    {t("Étape 1 • Les bases en français (lecture seule)")}
                  </span>
                  <h3 className="text-lg font-bold text-white">
                    {t(catalogue.livre_3w_un_bitcoin.titre)} —{" "}
                    {t(catalogue.livre_3w_un_bitcoin.sous_titre)}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {t(catalogue.livre_3w_un_bitcoin.role)}
                  </p>
                </div>
                <Link
                  href="/livre"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 transition shrink-0"
                >
                  <BookOpen className="w-4 h-4" />
                  Ouvrir le lecteur
                </Link>
              </div>

              {/* Étape B : Cours socles */}
              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-3">
                <h3 className="text-sm font-bold text-white">
                  {t("Cours socles recommandés pour ta langue")} (
                  {result.frenchOnly ? t("Français uniquement") : "FR + EN"})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {result.socleCourses.map((course) => (
                    <a
                      key={course.id}
                      href={course.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-xl border border-slate-800 bg-slate-950/70 hover:border-purple-500/40 p-4 space-y-2 transition block"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-semibold text-white">
                          {t(course.titre)}
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                      </div>
                      <p className="text-[11px] text-purple-300">
                        {course.plateforme}
                        {course.heures_estimees
                          ? ` • ~${course.heures_estimees} h`
                          : ""}
                      </p>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        {t(course.pourquoi)}
                      </p>
                    </a>
                  ))}
                </div>
              </div>

              {/* Étape C : Cours ciblés par métier + Pour aller plus loin */}
              <div className="space-y-4">
                {result.topJobs.map((item) => {
                  const hasCourses =
                    item.recommendedCourses.length > 0 ||
                    item.deepDiveCourses.length > 0;
                  const showDeep = Boolean(expandedDeepDive[item.job.id]);
                  return (
                    <div
                      key={item.job.id}
                      className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm sm:text-base font-bold text-white">
                          {t("Cours ciblés pour :")} {t(item.job.nom)}
                        </h3>
                        {item.deepDiveCourses.length > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedDeepDive((prev) => ({
                                ...prev,
                                [item.job.id]: !prev[item.job.id],
                              }))
                            }
                            className="text-xs font-semibold text-purple-300 hover:text-purple-200 underline cursor-pointer"
                          >
                            {showDeep
                              ? t("Masquer les parcours longs")
                              : `${t("Pour aller plus loin")} (${item.deepDiveCourses.length})`}
                          </button>
                        )}
                      </div>

                      {!hasCourses ? (
                        <p className="text-xs text-slate-400">
                          Aucun cours spécialisé court en français pour ce
                          métier dans le catalogue vérifié. Commence par le
                          livre <em>3W, UN BITCOIN</em>, les cours socles
                          ci-dessus et l&apos;assistant IA ci-dessous.
                        </p>
                      ) : (
                        <>
                          {item.recommendedCourses.length > 0 && (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                              {item.recommendedCourses.map((course) => (
                                <a
                                  key={course.id}
                                  href={course.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="rounded-xl border border-slate-800 bg-slate-950/70 hover:border-emerald-500/40 p-3.5 space-y-1.5 transition block"
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <span className="text-xs sm:text-sm font-semibold text-white">
                                      {t(course.titre)}
                                    </span>
                                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                  </div>
                                  <p className="text-[11px] text-emerald-300">
                                    {course.plateforme}
                                    {course.heures_estimees
                                      ? ` • ~${course.heures_estimees} h`
                                      : ""}
                                    {course.nature === "competence_metier"
                                      ? " • Compétence métier"
                                      : " • Blockchain"}
                                  </p>
                                  <p className="text-xs text-slate-400">
                                    {t(course.pourquoi)}
                                  </p>
                                </a>
                              ))}
                            </div>
                          )}

                          {showDeep && item.deepDiveCourses.length > 0 && (
                            <div className="pt-3 border-t border-slate-800 space-y-2">
                              <p className="text-xs font-semibold text-slate-300">
                                {t("Parcours longs (pour aller plus loin) :")}
                              </p>
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                {item.deepDiveCourses.map((course) => (
                                  <a
                                    key={course.id}
                                    href={course.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="rounded-xl border border-purple-500/25 bg-purple-950/20 hover:border-purple-400/50 p-3.5 space-y-1.5 transition block"
                                  >
                                    <div className="flex items-start justify-between gap-2">
                                      <span className="text-xs sm:text-sm font-semibold text-white">
                                        {t(course.titre)}
                                      </span>
                                      <ExternalLink className="w-3.5 h-3.5 text-purple-300 shrink-0" />
                                    </div>
                                    <p className="text-[11px] text-purple-300">
                                      {course.plateforme}
                                      {course.heures_estimees
                                        ? ` • ~${course.heures_estimees} h`
                                        : ""}
                                    </p>
                                    <p className="text-xs text-slate-400">
                                      {t(course.pourquoi)}
                                    </p>
                                  </a>
                                ))}
                              </div>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Aide IA (catalogue_cours.json -> aide_ia) */}
              <div className="rounded-2xl border border-purple-500/30 bg-slate-900/70 p-5 space-y-4">
                <div className="space-y-1">
                  <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                    <Wand2 className="w-4 h-4 text-purple-400" />
                    S&apos;exercer sur un sujet précis avec une IA
                  </h3>
                  <p className="text-xs text-slate-400">
                    {t(catalogue.aide_ia.principe)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {catalogue.aide_ia.sujets.map((sujet) => (
                    <button
                      key={sujet}
                      type="button"
                      onClick={() => setSelectedAiTopic(sujet)}
                      className={`text-xs px-3 py-1.5 rounded-full border transition cursor-pointer ${
                        selectedAiTopic === sujet
                          ? "bg-purple-500/25 border-purple-400 text-white"
                          : "bg-slate-950 border-slate-700 text-slate-300 hover:border-slate-500"
                      }`}
                    >
                      {t(sujet)}
                    </button>
                  ))}
                </div>
                <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-xs font-mono text-slate-200 leading-relaxed">
                    {customAiPrompt}
                  </p>
                  <button
                    type="button"
                    onClick={copyPrompt}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-purple-500/20 hover:bg-purple-500/30 text-purple-200 border border-purple-500/35 shrink-0 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {copiedPrompt ? t("Copié !") : t("Copier le prompt")}
                  </button>
                </div>
              </div>
            </section>

            {/* 4 & 5. Plan de visibilité + Réputation on-chain + Leçons DeFi */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-4">
                <h2 className="text-lg font-bold text-white">
                  {t("4. Ton plan de visibilité")}
                </h2>
                <ul className="space-y-3">
                  {(
                    quiz.page_resultat.sections.find(
                      (s) => s.id === "visibilite"
                    )?.etapes ?? []
                  ).map((step, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-4">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Award className="w-5 h-5 text-emerald-400" />
                  {t("5. Ton profil de réputation on-chain")}
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {t("Le quiz d'orientation ne délivre")}{" "}
                  <strong>{t("pas de certificat")}</strong>. {t("Le certificat Solana se paie")} <strong>5 $ en SOL</strong> {t("dans deux cas seulement :")}
                  après réussite à l&apos;examen du livre (<strong>28/30</strong>
                  ), ou via une école du numérique (double signature formateur +
                  apprenant).
                </p>
                <div className="flex flex-wrap gap-2.5 pt-1">
                  <Link
                    href="/livre"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 border border-emerald-500/30 transition"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    {t("Lire le livre puis passer l'examen")}
                  </Link>
                  <Link
                    href="/formation-defi"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-purple-500/15 hover:bg-purple-500/25 text-purple-200 border border-purple-500/30 transition"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    {t("5 leçons DeFi")}
                  </Link>
                  <Link
                    href="/verifier"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {t("Page /verifier")}
                  </Link>
                </div>
              </section>
            </div>

            {/* Rappel Consultation Entreprises (toujours accessible) */}
            {!result.cta.isEnterprise && (
              <section className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-bold text-white">
                    {t("Vous représentez une entreprise ?")}
                  </p>
                  <p className="text-xs text-slate-400">
                    {t("Paiements internationaux, réserve opérationnelle en stablecoins ou emprunt garanti en DeFi.")}
                  </p>
                </div>
                <Link
                  href="/entreprises"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 transition shrink-0"
                >
                  {t("Aider mon entreprise à adopter la blockchain")}
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </section>
            )}
          </div>
        )}
      </div>
    </WalletConnectGate>
  );
}
