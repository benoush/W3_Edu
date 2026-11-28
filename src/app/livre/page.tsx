import { BookReader } from "@/components/BookReader";
import { PaidBookReader } from "@/components/PaidBookReader";
import { loadCourseCatalogue } from "@/lib/content-loader";
import { getBookAssetInfo } from "@/lib/book-store";

export const dynamic = "force-dynamic";

export default async function LivrePage() {
  const [catalogue, bookAsset] = await Promise.all([
    loadCourseCatalogue(),
    getBookAssetInfo(),
  ]);

  // Dès que le PDF est importé dans l'administration, le lecteur gratuit prend
  // le relais du rendu de démonstration en blocs de synthèse.
  if (bookAsset) return <PaidBookReader />;

  return <BookReader bookMeta={catalogue.livre_3w_un_bitcoin} />;
}
