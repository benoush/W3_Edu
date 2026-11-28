import { redirect } from "next/navigation";

export default async function CertificatsRedirect({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; pending?: string }>;
}) {
  const params = await searchParams;
  if (params.tab === "ecole" || params.pending) {
    const query = params.pending
      ? `?pending=${encodeURIComponent(params.pending)}`
      : "";
    redirect(`/ecole${query}`);
  }
  redirect("/examen");
}
