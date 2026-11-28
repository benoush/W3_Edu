import { ResultScreen } from "@/components/quiz/ResultScreen";
import { loadCourseCatalogue, loadOrientationQuiz } from "@/lib/content-loader";

export default async function ResultatPage() {
  const [quiz, catalogue] = await Promise.all([
    loadOrientationQuiz(),
    loadCourseCatalogue(),
  ]);
  return <ResultScreen quiz={quiz} catalogue={catalogue} />;
}
