import { notFound } from "next/navigation";
import { DefiCourseViewer } from "@/components/DefiCourseViewer";
import { loadCourseCatalogue, loadDefiPlan } from "@/lib/content-loader";

export default async function LeconPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [plan, catalogue] = await Promise.all([
    loadDefiPlan(),
    loadCourseCatalogue(),
  ]);
  if (!plan.modules_rediges.some((module) => module.id === slug)) {
    notFound();
  }
  const coursesById = Object.fromEntries(
    catalogue.cours.map((course) => [course.id, course])
  );
  return (
    <DefiCourseViewer
      plan={plan}
      initialModuleId={slug}
      coursesById={coursesById}
    />
  );
}
