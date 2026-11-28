import { CertificatesHub } from "@/components/CertificatesHub";
import { loadBookExamPublic } from "@/lib/content-loader";

export default async function CertificatsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; pending?: string }>;
}) {
  const [exam, params] = await Promise.all([loadBookExamPublic(), searchParams]);
  return (
    <CertificatesHub
      exam={exam}
      initialTab={params.tab}
      initialPendingId={params.pending}
    />
  );
}
