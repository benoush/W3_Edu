import type {
  CourseCatalogueData,
  CourseItem,
  JobDefinition,
  OrientationQuizData,
} from "./content-loader";

export interface OrientationAnswers {
  q1: string; // famille
  q2: string; // situation
  q3: string; // niveau_web3
  q4: string[]; // gouts (up to 3)
  q5: string; // style_travail
  q6: string; // objectif
  q7: string; // temps_disponible
  q8: string; // langues
  q9: string; // competences_libres
  q10: string; // secteur
}

export interface ScoredJob {
  job: JobDefinition;
  score: number;
  inPrimaryFamily: boolean;
  accessLabel: string;
  recommendedCourses: CourseItem[];
  deepDiveCourses: CourseItem[];
}

export interface OrientationResult {
  familyName: string;
  profileSummary: string;
  detectedTagsFromQ9: string[];
  detectedKeywordsFromQ9: string[];
  topJobs: ScoredJob[];
  surpriseJob: ScoredJob | null;
  socleCourses: CourseItem[];
  cta: {
    code: string;
    objectifId: string;
    objectifLabel: string;
    isEnterprise: boolean;
  };
  showDesignNote: boolean;
  aiPromptSample: string;
  frenchOnly: boolean;
  heuresMax: number;
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function detectQ9Tags(
  text: string,
  keywordsMap: Record<string, string[]>
): { tags: string[]; matchedKeywords: string[] } {
  const norm = normalizeText(text || "");
  if (!norm.trim()) {
    return { tags: [], matchedKeywords: [] };
  }

  const tags: string[] = [];
  const matchedKeywords: string[] = [];

  for (const [tag, keywords] of Object.entries(keywordsMap)) {
    for (const kw of keywords) {
      const normKw = normalizeText(kw);
      if (norm.includes(normKw)) {
        if (!tags.includes(tag)) tags.push(tag);
        if (!matchedKeywords.includes(kw)) matchedKeywords.push(kw);
      }
    }
  }

  return { tags, matchedKeywords };
}

function isCourseCompatibleWithLanguage(
  course: CourseItem,
  filtreCours: string[]
): boolean {
  if (filtreCours.includes("en")) {
    return true;
  }
  if (course.langues.includes("fr")) {
    return true;
  }
  if (
    filtreCours.includes("en_sous_titres_fr") &&
    course.sous_titres === true
  ) {
    return true;
  }
  return false;
}

function sortCoursesForBudget(
  courses: CourseItem[],
  q7Id: string
): CourseItem[] {
  if (q7Id !== "moins_3h") return courses;
  return [...courses].sort((a, b) => {
    const ha = a.heures_estimees ?? 999;
    const hb = b.heures_estimees ?? 999;
    return ha - hb;
  });
}

function selectCoursesForJob(
  jobId: string,
  catalogue: CourseCatalogueData,
  filtreCours: string[],
  q7Id: string,
  heuresMax: number
): { recommended: CourseItem[]; deepDive: CourseItem[] } {
  const eligible = catalogue.cours.filter((course) => {
    // Règle catalogue_cours.json: Ne jamais afficher hackathon_demo=false pendant la démo
    if (course.hackathon_demo === false) return false;
    if (!isCourseCompatibleWithLanguage(course, filtreCours)) return false;
    // Règle spécifique defi_specialization: proposer seulement si Q7 > 3h
    if (course.id === "defi_specialization" && heuresMax <= 3) return false;
    return true;
  });

  const matchingJob = eligible.filter(
    (c) => !c.socle && c.metiers.includes(jobId)
  );

  const shortPool = sortCoursesForBudget(
    matchingJob.filter((c) => c.affichage !== "approfondissement"),
    q7Id
  );
  const deepPool = sortCoursesForBudget(
    matchingJob.filter((c) => c.affichage === "approfondissement"),
    q7Id
  );

  const picked: CourseItem[] = [];
  const metierCourse = shortPool.find((c) => c.nature === "competence_metier");
  const blockchainCourse = shortPool.find(
    (c) => c.nature !== "competence_metier"
  );

  if (metierCourse) picked.push(metierCourse);
  if (blockchainCourse && blockchainCourse.id !== metierCourse?.id) {
    picked.push(blockchainCourse);
  }

  for (const c of shortPool) {
    if (picked.length >= catalogue.selection.max_cours_par_metier) break;
    if (!picked.some((p) => p.id === c.id)) {
      picked.push(c);
    }
  }

  // Ajouter les parcours longs dans « pour aller plus loin »
  const deepDive = deepPool.slice(0, 3);

  return { recommended: picked, deepDive };
}

export function evaluateOrientation(
  answers: OrientationAnswers,
  quiz: OrientationQuizData,
  catalogue: CourseCatalogueData
): OrientationResult {
  const q1Family = quiz.familles.find((f) => f.id === answers.q1);
  const familyJobIds = new Set(q1Family?.metiers ?? []);

  const q3Question = quiz.questions.find((q) => q.id === "q3");
  const q3Option = q3Question?.options?.find((o) => o.id === answers.q3);
  const niveauQ3 = q3Option?.niveau ?? 0;

  const q4Question = quiz.questions.find((q) => q.id === "q4");
  const q4Tags = new Set(
    (answers.q4 ?? [])
      .map((id) => q4Question?.options?.find((o) => o.id === id)?.tag)
      .filter((t): t is string => Boolean(t))
  );

  const q5Question = quiz.questions.find((q) => q.id === "q5");
  const q5Option = q5Question?.options?.find((o) => o.id === answers.q5);
  const q5Tags = new Set(q5Option?.tags ?? []);
  const q5Secteurs = new Set(q5Option?.secteurs ?? []);

  const q6Question = quiz.questions.find((q) => q.id === "q6");
  const q6Option = q6Question?.options?.find((o) => o.id === answers.q6);

  const q7Question = quiz.questions.find((q) => q.id === "q7");
  const q7Option = q7Question?.options?.find((o) => o.id === answers.q7);
  const heuresMax = q7Option?.heures_max ?? 7;

  const q8Question = quiz.questions.find((q) => q.id === "q8");
  const q8Option = q8Question?.options?.find((o) => o.id === answers.q8);
  const filtreCours = q8Option?.filtre_cours ?? ["fr"];

  const q10Question = quiz.questions.find((q) => q.id === "q10");
  const q10Option = q10Question?.options?.find((o) => o.id === answers.q10);
  const q10Secteur = q10Option?.secteur ?? answers.q10;

  const { tags: q9Tags, matchedKeywords: q9Keywords } = detectQ9Tags(
    answers.q9,
    quiz.mots_cles_competences
  );

  // Scoring exact selon quiz_orientation_web3.json
  const scoredAll = quiz.metiers.map((job) => {
    let score = 0;
    const inPrimaryFamily = familyJobIds.has(job.id);

    // +3 si dans famille Q1
    if (inPrimaryFamily) score += 3;

    // +2 par tag du métier dans Q4
    for (const tag of job.tags) {
      if (q4Tags.has(tag)) score += 2;
    }

    // +1 par tag du métier dans Q5
    for (const tag of job.tags) {
      if (q5Tags.has(tag)) score += 1;
    }

    // +2 si secteur correspond à Q10 (+1 si Q5 = terrain et secteur commerce/institutions)
    if (job.secteurs.includes(q10Secteur)) {
      score += 2;
    }
    if (
      answers.q5 === "terrain" &&
      job.secteurs.some((s) => q5Secteurs.has(s))
    ) {
      score += 1;
    }

    // +1 par tag détecté dans Q9 (max +2)
    let q9Bonus = 0;
    for (const tag of job.tags) {
      if (q9Tags.includes(tag) && q9Bonus < 2) {
        q9Bonus += 1;
      }
    }
    score += q9Bonus;

    // +1 si acces <= niveau Q3 + 1
    if (job.acces <= niveauQ3 + 1) {
      score += 1;
    }

    // -1 si acces = 3 et heures_max <= 3
    if (job.acces === 3 && heuresMax <= 3) {
      score -= 1;
    }

    return { job, score, inPrimaryFamily };
  });

  // Tri : score desc, famille Q1 d'abord, puis acces le plus bas
  scoredAll.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.inPrimaryFamily !== b.inPrimaryFamily) {
      return a.inPrimaryFamily ? -1 : 1;
    }
    return a.job.acces - b.job.acces;
  });

  const top3Raw = scoredAll.slice(0, 3);
  const topScore = top3Raw[0]?.score ?? 0;

  // Métier surprise : meilleur métier hors famille Q1 dont score >= 70% du 1er (et pas déjà dans top 3)
  const top3Ids = new Set(top3Raw.map((x) => x.job.id));
  const surpriseRaw =
    scoredAll.find(
      (item) =>
        !item.inPrimaryFamily &&
        !top3Ids.has(item.job.id) &&
        topScore > 0 &&
        item.score >= topScore * 0.7
    ) ?? null;

  const hydrateJob = (item: {
    job: JobDefinition;
    score: number;
    inPrimaryFamily: boolean;
  }): ScoredJob => {
    const { recommended, deepDive } = selectCoursesForJob(
      item.job.id,
      catalogue,
      filtreCours,
      answers.q7,
      heuresMax
    );
    return {
      job: item.job,
      score: item.score,
      inPrimaryFamily: item.inPrimaryFamily,
      accessLabel:
        quiz.scoring.niveau_acces[String(item.job.acces)] ??
        "Formation ciblée",
      recommendedCourses: recommended,
      deepDiveCourses: deepDive,
    };
  };

  const topJobs = top3Raw.map(hydrateJob);
  const surpriseJob = surpriseRaw ? hydrateJob(surpriseRaw) : null;

  // Cours socles compatibles avec Q8 selon priorite_socle
  const socleCourses = sortCoursesForBudget(
    catalogue.selection.priorite_socle
      .map((id) => catalogue.cours.find((c) => c.id === id))
      .filter(
        (c): c is CourseItem =>
          Boolean(c) &&
          c!.hackathon_demo !== false &&
          isCourseCompatibleWithLanguage(c!, filtreCours)
      ),
    answers.q7
  );

  const familyName = q1Family?.nom ?? "Ton domaine";
  const q2Label =
    quiz.questions
      .find((q) => q.id === "q2")
      ?.options?.find((o) => o.id === answers.q2)?.label ?? "";

  const cleanQ9 = (answers.q9 ?? "").trim();
  const profileSummary = cleanQ9
    ? `Profil ${familyName} (${q2Label.toLowerCase()}) avec des atouts concrets identifiés : « ${cleanQ9.slice(0, 140)}${cleanQ9.length > 140 ? "…" : ""} ». Tu n'as pas besoin de changer de métier : commence par les bases blockchain et relie directement tes acquis au Web3.`
    : `Profil ${familyName} (${q2Label.toLowerCase()}). ${catalogue.strategie_apprentissage.phrase_resultat}`;

  const designJobIds = new Set(
    catalogue.strategie_apprentissage.exemple_design.metiers
  );
  const showDesignNote =
    topJobs.some((j) => designJobIds.has(j.job.id)) ||
    (surpriseJob ? designJobIds.has(surpriseJob.job.id) : false);

  const firstJobName = topJobs[0]?.job.nom ?? "ton métier Web3";
  const aiPromptSample = catalogue.aide_ia.demande_type
    .replace("[nom]", firstJobName)
    .replace("[Q9]", cleanQ9 || `mon parcours en ${familyName}`)
    .replace("[sujet]", catalogue.aide_ia.sujets[0]);

  return {
    familyName,
    profileSummary,
    detectedTagsFromQ9: q9Tags,
    detectedKeywordsFromQ9: q9Keywords,
    topJobs,
    surpriseJob,
    socleCourses,
    cta: {
      code: q6Option?.cta ?? "parcours_premium_emploi",
      objectifId: answers.q6,
      objectifLabel: q6Option?.label ?? "Trouver un emploi",
      isEnterprise: answers.q6 === "entreprise",
    },
    showDesignNote,
    aiPromptSample,
    frenchOnly: answers.q8 === "fr",
    heuresMax,
  };
}
