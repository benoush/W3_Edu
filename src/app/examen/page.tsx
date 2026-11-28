import { ExamScreen } from "@/components/ExamScreen";
import { loadBookExamPublic } from "@/lib/content-loader";

export default async function ExamenPage() {
  const exam = await loadBookExamPublic();
  return <ExamScreen questions={exam.questions} />;
}
