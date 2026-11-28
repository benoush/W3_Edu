export const EXAM_PASS_KEY = "3w_exam_pass";

export interface StoredExamPass {
  wallet: string;
  score: number;
  totalQuestions: number;
  passingScore: number;
  passToken?: string;
  passedAt?: string;
  passed: boolean;
}

export function readExamPass(): StoredExamPass | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(EXAM_PASS_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StoredExamPass;
  } catch {
    return null;
  }
}

export function writeExamPass(pass: StoredExamPass) {
  sessionStorage.setItem(EXAM_PASS_KEY, JSON.stringify(pass));
}
