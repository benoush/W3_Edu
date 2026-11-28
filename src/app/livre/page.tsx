import { BookReader } from "@/components/BookReader";
import { loadCourseCatalogue } from "@/lib/content-loader";

export default async function LivrePage() {
  const catalogue = await loadCourseCatalogue();
  return <BookReader bookMeta={catalogue.livre_3w_un_bitcoin} />;
}
