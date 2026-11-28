import { DefiCourseViewer } from "@/components/DefiCourseViewer";
import { loadDefiPlan } from "@/lib/content-loader";

export default async function FormationDefiPage({
  searchParams,
}: {
  searchParams: Promise<{ module?: string }>;
}) {
  const [plan, params] = await Promise.all([loadDefiPlan(), searchParams]);
  return <DefiCourseViewer plan={plan} initialModuleId={params.module} />;
}
