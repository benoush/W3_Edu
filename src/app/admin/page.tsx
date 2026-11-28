import { LAMPORTS_PER_SOL } from "@solana/web3.js";
import { isAdmin, adminSecret } from "@/lib/admin-auth";
import { readPlatformSignerPublicKey } from "@/lib/platform-signer";
import { readChainOverview } from "@/lib/w3-cert-admin";
import { AdminLogin, AdminLogout, AdminPriceForm } from "@/components/AdminDesk";

export const dynamic = "force-dynamic";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b border-stone py-3">
      <dt className="text-[15px]">{label}</dt>
      <dd className="mt-1 break-all font-medium">{value}</dd>
    </div>
  );
}

export default async function AdminPage() {
  const [overview, signedIn, authority] = await Promise.all([
    readChainOverview(),
    isAdmin(),
    readPlatformSignerPublicKey(),
  ]);
  const secretReady = Boolean(adminSecret());
  const priceSol =
    overview.config == null
      ? "Pas encore écrit"
      : `${overview.config.lamports / LAMPORTS_PER_SOL} SOL`;

  return (
    <section className="pb-16">
      <h1>Administration</h1>
      <p className="mt-4 max-w-[62ch]">
        Le site est hébergé par Vercel. Le programme Rust tourne sur Solana
        Devnet. Cette page lit le compte du programme.
      </p>

      <dl className="mt-10 max-w-[720px]">
        <Row label="Réseau" value="Devnet" />
        <Row label="Programme" value={overview.programId} />
        <Row
          label="Exécutable"
          value={overview.executable ? "Oui, déployé" : "Introuvable sur Devnet"}
        />
        <Row label="Compte de configuration" value={overview.configAddress} />
        <Row
          label="Autorité du programme"
          value={overview.config?.authority ?? "Créée au premier paiement"}
        />
        <Row
          label="Trésorerie"
          value={overview.config?.treasury ?? "Créée au premier paiement"}
        />
        <Row label="Prix enregistré" value={priceSol} />
        <Row
          label="Score minimum"
          value={
            overview.config
              ? `${overview.config.minScore} / 30`
              : "28 / 30 à la création"
          }
        />
        <Row
          label="Clé de signature du site"
          value={authority ?? "Absente : définir PLATFORM_SIGNER_PRIVATE_KEY"}
        />
      </dl>

      <p className="mt-6">
        <a
          className="underline-offset-4 hover:underline"
          href={`https://explorer.solana.com/address/${overview.programId}?cluster=devnet`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Voir le programme sur l’explorateur
        </a>
      </p>

      <div className="mt-12 max-w-[62ch]">
        <h2>Où vit chaque partie</h2>
        <p className="mt-4">
          Le code source Rust est dans le dépôt Git, dossier{" "}
          <span className="font-medium">programs/w3-cert</span>. Une fois
          compilé, le binaire est sur Solana, à l’adresse du programme. Vercel
          ne le reçoit pas.
        </p>
        <p className="mt-4">
          Vercel exécute l’application Next.js. Les variables{" "}
          <span className="font-medium">NEXT_PUBLIC_</span> sont intégrées au
          build. La clé de signature reste une variable serveur,{" "}
          <span className="font-medium">PLATFORM_SIGNER_PRIVATE_KEY</span>.
        </p>
        <p className="mt-4">
          Le fichier local des certificats ne survit pas sur Vercel. Les
          certificats émis restent lisibles sur Devnet.
        </p>
      </div>

      <div className="mt-12">
        <h2>Session</h2>
        {signedIn ? (
          <div className="mt-4">
            <AdminPriceForm currentLamports={overview.config?.lamports ?? null} />
            <div className="mt-6">
              <AdminLogout />
            </div>
          </div>
        ) : secretReady ? (
          <AdminLogin />
        ) : (
          <p className="mt-4 max-w-[62ch]">
            Définis <span className="font-medium">ADMIN_SECRET</span> pour
            ouvrir l’écriture du prix.
          </p>
        )}
      </div>
    </section>
  );
}
