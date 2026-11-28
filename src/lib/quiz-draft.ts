import type { OrientationAnswers } from "./orientation-engine";

export const QUIZ_DRAFT_KEY = "3w_orientation_draft";

export const EMPTY_ANSWERS: OrientationAnswers = {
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

export interface QuizDraft {
  stepIndex: number;
  answers: OrientationAnswers;
  submitted: boolean;
}

export function readQuizDraft(): QuizDraft {
  if (typeof window === "undefined") {
    return { stepIndex: 0, answers: EMPTY_ANSWERS, submitted: false };
  }
  try {
    const raw = localStorage.getItem(QUIZ_DRAFT_KEY);
    if (!raw) {
      return { stepIndex: 0, answers: EMPTY_ANSWERS, submitted: false };
    }
    const parsed = JSON.parse(raw) as QuizDraft;
    return {
      stepIndex: parsed.stepIndex ?? 0,
      answers: { ...EMPTY_ANSWERS, ...parsed.answers },
      submitted: Boolean(parsed.submitted),
    };
  } catch {
    return { stepIndex: 0, answers: EMPTY_ANSWERS, submitted: false };
  }
}

export function writeQuizDraft(draft: QuizDraft) {
  localStorage.setItem(QUIZ_DRAFT_KEY, JSON.stringify(draft));
}

export function clearQuizDraft() {
  localStorage.removeItem(QUIZ_DRAFT_KEY);
}
