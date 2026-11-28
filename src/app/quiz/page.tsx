import { QuizScreen } from "@/components/quiz/QuizScreen";
import { loadOrientationQuiz } from "@/lib/content-loader";

export default async function QuizPage() {
  const quiz = await loadOrientationQuiz();
  return <QuizScreen quiz={quiz} />;
}
