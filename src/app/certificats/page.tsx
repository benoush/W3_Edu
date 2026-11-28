import { redirect } from "next/navigation";
import { MyCertificates } from "@/components/MyCertificates";

export default async function CertificatsPage({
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

  return <MyCertificates />;
}
