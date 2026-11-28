import { CertificateVerifier } from "@/components/CertificateVerifier";

export default async function VerifierPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const params = await searchParams;
  return <CertificateVerifier initialId={params.id} />;
}
