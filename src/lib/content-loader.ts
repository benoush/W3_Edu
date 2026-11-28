import fs from "fs/promises";
import path from "path";
import {
  EXAM_PASSING_SCORE,
  EXAM_PREVIEW,
  EXAM_QUESTION_LIMIT,
} from "./exam-settings";

const CONTENT_ROOT = path.join(process.cwd(), "3W-plateforme-equipe");

export interface OrientationOption {
  id: string;
  label: string;
  niveau?: number;
  tag?: string;
  tags?: string[];
  secteurs?: string[];
  secteur?: string;
  cta?: string;
  heures_max?: number;
  filtre_cours?: string[];
}

export interface OrientationQuestion {
  id: string;
  role: string;
  type: "choix_unique" | "choix_multiple" | "texte_libre";
  obligatoire: boolean;
  texte: string;
  aide?: string;
  max_choix?: number;
  min_caracteres?: number;
  max_caracteres?: number;
  exemples?: string[];
  options?: OrientationOption[];
}

export interface JobDefinition {
  id: string;
  nom: string;
  resume: string;
  tags: string[];
  secteurs: string[];
  acces: 1 | 2 | 3;
}

export interface JobFamily {
  id: string;
  nom: string;
  metiers: string[];
}

export interface OrientationQuizData {
  meta: {
    nom: string;
    version: string;
    langue: string;
    duree_estimee_minutes: number;
    tags: string[];
    secteurs: string[];
  };
  questions: OrientationQuestion[];
  scoring: {
    poids: Record<string, number>;
    regles: string[];
    niveau_acces: Record<string, string>;
  };
  mots_cles_competences: Record<string, string[]>;
  metiers: JobDefinition[];
  familles: JobFamily[];
  page_resultat: {
    sections: Array<{
      id: string;
      titre: string;
      contenu?: string;
      etapes?: string[];
    }>;
  };
}

export interface CourseItem {
  id: string;
  titre: string;
  plateforme: string;
  organisme?: string;
  url: string;
  langues: string[];
  sous_titres: boolean;
  heures_estimees: number | null;
  heures_source?: string;
  niveau: number;
  rythme?: string;
  gratuit: boolean | string;
  certificat: boolean | string;
  socle?: boolean;
  hackathon_demo?: boolean;
  affichage?: "resultat" | "approfondissement";
  nature?: "blockchain" | "competence_metier";
  prerequis?: string;
  tags: string[];
  secteurs?: string[];
  metiers: string[];
  pourquoi: string;
}

export interface CourseCatalogueData {
  meta: Record<string, string>;
  strategie_apprentissage: {
    pour_tous_les_profils: boolean;
    phrase_resultat: string;
    etapes: string[];
    bases_a_maitriser: string[];
    reference_interne: string;
    exemple_design: {
      metiers: string[];
      message: string;
    };
  };
  livre_3w_un_bitcoin: {
    id: string;
    titre: string;
    sous_titre: string;
    auteur: string;
    annee: number;
    isbn: string;
    langue: string;
    site: string;
    contact: string;
    role: string;
    public: string;
    acces: {
      mode: string;
      telechargement: boolean;
      impression: boolean;
      lien_fichier_public: boolean;
      raison: string;
    };
    avertissement: string;
    ce_qu_il_apporte: string[];
    chapitres_pour_les_bases: Array<{
      chapitres: string;
      sujet: string;
    }>;
    consigne_devs: string;
  };
  selection: {
    max_cours_par_metier: number;
    etapes: string[];
    priorite_socle: string[];
  };
  cours: CourseItem[];
  aide_ia: {
    quand: string;
    principe: string;
    sujets: string[];
    demande_type: string;
  };
}

export interface BookExamQuestion {
  id: string;
  theme: string;
  texte: string;
  options: Array<{ id: string; label: string }>;
  bonne_reponse: string;
}

export interface BookExamData {
  meta: {
    nom: string;
    langue: string;
    nombre_questions: number;
    type: string;
    reussite: string;
    en_dessous: string;
    paiement: string;
    examen: string;
    ne_delivre_pas: string;
  };
  questions: BookExamQuestion[];
}

export interface DefiModulePlan {
  id: string;
  titre: string;
  fichier: string;
  mots: number;
  prerequis: string;
  note?: string;
  cours: Array<{
    id: string;
    titre: string;
    url: string;
  }>;
  contenu_en?: string;
}

export interface DefiPlanData {
  id: string;
  titre: string;
  version: string;
  langue: string;
  lieu: string;
  reponse_livre: string;
  avertissement: string;
  bouton: {
    label: string;
    regle: string;
  };
  modules_rediges: Array<DefiModulePlan & { contenu: string }>;
  consigne_devs: string;
}

async function readJsonFile<T>(relativePath: string): Promise<T> {
  const fullPath = path.join(CONTENT_ROOT, relativePath);
  const raw = await fs.readFile(fullPath, "utf-8");
  return JSON.parse(raw) as T;
}

export async function loadOrientationQuiz(): Promise<OrientationQuizData> {
  return readJsonFile<OrientationQuizData>("quiz_orientation_web3.json");
}

export async function loadCourseCatalogue(): Promise<CourseCatalogueData> {
  return readJsonFile<CourseCatalogueData>("catalogue_cours.json");
}

export async function loadBookExamFull(): Promise<BookExamData> {
  const data = await readJsonFile<BookExamData>("quiz-certificat-livre.json");
  if (data.questions.length <= EXAM_QUESTION_LIMIT) return data;
  return {
    ...data,
    questions: data.questions.slice(0, EXAM_QUESTION_LIMIT),
    meta: {
      ...data.meta,
      nombre_questions: EXAM_QUESTION_LIMIT,
      reussite: EXAM_PREVIEW
        ? "1 bonne réponse sur 1 (mode aperçu)"
        : `${EXAM_PASSING_SCORE} bonnes réponses sur ${EXAM_QUESTION_LIMIT}`,
    },
  };
}

/**
 * Version publique de l'examen (sans exposer les bonnes réponses au navigateur).
 */
export async function loadBookExamPublic() {
  const data = await loadBookExamFull();
  return {
    meta: data.meta,
    questions: data.questions.map((q) => ({
      id: q.id,
      theme: q.theme,
      texte: q.texte,
      options: q.options,
    })),
  };
}

export async function loadDefiPlan(): Promise<DefiPlanData> {
  const plan = await readJsonFile<
    Omit<DefiPlanData, "modules_rediges"> & {
      modules_rediges: DefiModulePlan[];
    }
  >("plan-formation-defi/plan.json");

  const modulesWithContent = await Promise.all(
    plan.modules_rediges.map(async (mod) => {
      const mdPath = path.join(
        CONTENT_ROOT,
        "plan-formation-defi",
        mod.fichier
      );
      const contenu = await fs.readFile(mdPath, "utf-8");
      const englishPath = mdPath.replace(/\.md$/, "-en.md");
      const contenu_en = await fs.readFile(englishPath, "utf-8");
      return { ...mod, contenu, contenu_en };
    })
  );

  return {
    ...plan,
    modules_rediges: modulesWithContent,
  };
}
