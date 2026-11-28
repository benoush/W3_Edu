import { redirect } from "next/navigation";

export default async function FormationDefiRedirect({
  searchParams,
}: {
  searchParams: Promise<{ module?: string }>;
}) {
  const params = await searchParams;
  redirect(params.module ? `/lecons/${params.module}` : "/lecons");
}
