import { NextRequest, NextResponse } from "next/server";
import { loadBookExamFull } from "@/lib/content-loader";
import {
  createExamPass,
  isValidSolanaAddress,
} from "@/lib/certificates-store";
import { EXAM_PASSING_SCORE } from "@/lib/exam-settings";
import { createSignedExamPass } from "@/lib/exam-pass-token";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const walletAddress =
      typeof body?.walletAddress === "string" ? body.walletAddress.trim() : "";
    const answers =
      body?.answers && typeof body.answers === "object"
        ? (body.answers as Record<string, string>)
        : null;

    if (!isValidSolanaAddress(walletAddress)) {
      return NextResponse.json(
        { error: "Connectez un wallet Solana valide avant de soumettre l'examen." },
        { status: 400 }
      );
    }

    if (!answers) {
      return NextResponse.json(
        { error: "Réponses d'examen manquantes." },
        { status: 400 }
      );
    }

    const exam = await loadBookExamFull();
    const totalQuestions = exam.questions.length;

    let score = 0;
    const themeStats: Record<string, { correct: number; total: number }> = {};

    for (const q of exam.questions) {
      if (!themeStats[q.theme]) {
        themeStats[q.theme] = { correct: 0, total: 0 };
      }
      themeStats[q.theme].total += 1;
      if (answers[q.id] === q.bonne_reponse) {
        score += 1;
        themeStats[q.theme].correct += 1;
      }
    }

    const passed = score >= EXAM_PASSING_SCORE;
    let passToken: string | undefined;
    let passedAt: string | undefined;

    if (passed) {
      const passRecord = await createExamPass({
        walletAddress,
        score,
        totalQuestions,
      });
      passedAt = passRecord.passedAt;
      passToken =
        createSignedExamPass({
          walletAddress,
          score,
          totalQuestions,
          passedAt: passRecord.passedAt,
        }) ?? passRecord.token;
    }

    return NextResponse.json({
      score,
      totalQuestions,
      passingScore: EXAM_PASSING_SCORE,
      passed,
      passToken,
      passedAt,
      themeBreakdown: Object.entries(themeStats).map(([theme, stats]) => ({
        theme,
        ...stats,
      })),
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erreur lors de la correction.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
