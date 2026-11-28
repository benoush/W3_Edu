import { redirect } from "next/navigation";
import { loadDefiPlan } from "@/lib/content-loader";

export default async function LeconsIndexPage() {
  const plan = await loadDefiPlan();
  const first = plan.modules_rediges[0]?.id;
  redirect(first ? `/lecons/${first}` : "/");
}
