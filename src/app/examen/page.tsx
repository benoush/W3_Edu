import { ExamScreen } from "@/components/ExamScreen";
import { loadBookExamPublic } from "@/lib/content-loader";
import { EXAM_PASSING_SCORE, EXAM_PREVIEW } from "@/lib/exam-settings";

export default async function ExamenPage() {
  const exam = await loadBookExamPublic();
  return (
    <ExamScreen
      questions={exam.questions}
      passingScore={EXAM_PASSING_SCORE}
      preview={EXAM_PREVIEW}
    />
  );
}
