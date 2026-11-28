import { OrientationQuiz } from "@/components/OrientationQuiz";
import {
  loadCourseCatalogue,
  loadOrientationQuiz,
} from "@/lib/content-loader";

export default async function HomePage() {
  const [quiz, catalogue] = await Promise.all([
    loadOrientationQuiz(),
    loadCourseCatalogue(),
  ]);

  return <OrientationQuiz quiz={quiz} catalogue={catalogue} />;
}
