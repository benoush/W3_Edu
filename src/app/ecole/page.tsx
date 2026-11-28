import { SchoolDesk } from "@/components/SchoolDesk";

export default async function EcolePage({
  searchParams,
}: {
  searchParams: Promise<{ pending?: string }>;
}) {
  const params = await searchParams;
  return <SchoolDesk pendingId={params.pending} />;
}
