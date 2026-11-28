import { LAMPORTS_PER_SOL } from "@solana/web3.js";
import { adminSecret, isAdmin } from "@/lib/admin-auth";
import { listAllCertificates } from "@/lib/certificates-store";
import { readPlatformSignerPublicKey } from "@/lib/platform-signer";
import { readChainOverview } from "@/lib/w3-cert-admin";
import {
  certificatePda,
  devnetConnection,
  fetchCertificateAccount,
  CERT_STATUS_ISSUED,
  CERT_STATUS_REVOKED,
} from "@/lib/w3-cert";
import {
  AdminCertificateList,
  AdminInitForm,
  AdminLogin,
  AdminLogout,
  AdminPriceForm,
  type AdminCertificateRow,
} from "@/components/AdminDesk";

export const dynamic = "force-dynamic";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b border-stone py-3">
      <dt className="text-[15px]">{label}</dt>
      <dd className="mt-1 break-all font-medium">{value}</dd>
    </div>
  );
}

function formatSol(lamports: number | null): string {
  if (lamports == null) return "Solde indisponible";
  return `${(lamports / LAMPORTS_PER_SOL).toFixed(4)} SOL`;
}

export default async function AdminPage() {
  const connection = devnetConnection();
  const [overview, signedIn, authority, records] = await Promise.all([
    readChainOverview(),
    isAdmin(),
    readPlatformSignerPublicKey(),
    listAllCertificates(),
  ]);
  const secretReady = Boolean(adminSecret());
  const priceSol =
    overview.config == null
      ? "Pas encore écrit"
      : `${overview.config.lamports / LAMPORTS_PER_SOL} SOL`;

  const fallbackUsd = Number(process.env.FALLBACK_SOL_USD_PRICE || 150);
  const suggestedLamports =
    Number.isFinite(fallbackUsd) && fallbackUsd > 1
      ? Math.round((5 / fallbackUsd) * LAMPORTS_PER_SOL)
      : null;

  const certificates: AdminCertificateRow[] = await Promise.all(
    records.map(async (record) => {
      const onChain = await fetchCertificateAccount(connection, record.id).catch(
        () => null
      );
      return {
        id: record.id,
        learnerName: record.learnerName,
        courseName: record.courseName,
        localStatus: record.status,
        onChain:
          onChain?.status === CERT_STATUS_ISSUED
            ? "issued"
            : onChain?.status === CERT_STATUS_REVOKED
              ? "revoked"
              : onChain
                ? "pending"
                : "absent",
        certificateAddress: certificatePda(record.id).toBase58(),
        issuedAt: record.issuedAt,
        score: record.type === "livre" ? (onChain?.score ?? record.score) : undefined,
        total: record.type === "livre" ? (onChain?.total ?? record.totalQuestions) : undefined,
      };
    })
  );

  const environment = [
    { label: "ADMIN_SECRET", ready: secretReady },
    {
      label: "PLATFORM_SIGNER_PRIVATE_KEY",
      ready: Boolean(process.env.PLATFORM_SIGNER_PRIVATE_KEY?.trim()),
    },
    {
      label: "NEXT_PUBLIC_TREASURY_WALLET",
      ready: Boolean(process.env.NEXT_PUBLIC_TREASURY_WALLET?.trim()),
    },
    {
      label: "NEXT_PUBLIC_APP_URL",
      ready: Boolean(process.env.NEXT_PUBLIC_APP_URL?.trim()),
    },
    {
      label: "IRYS_SOLANA_PRIVATE_KEY",
      ready: Boolean(process.env.IRYS_SOLANA_PRIVATE_KEY?.trim()),
    },
  ];

  return (
    <section className="pb-16">
      <h1>Administration</h1>
      <p className="mt-4 max-w-[62ch]">
        Le site est hébergé par Vercel. Le programme Rust tourne sur Solana
        Devnet. Cette page lit le compte du programme et le registre local des
        certificats.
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
          value={overview.config?.authority ?? overview.authorityAddress ?? "Indéfinie"}
        />
        <Row
          label="Solde de l'autorité"
          value={formatSol(overview.authorityLamports)}
        />
        <Row
          label="Trésorerie"
          value={overview.config?.treasury ?? "Créée à la configuration"}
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
        <h2>Variables du déploiement</h2>
        <p className="mt-4">
          Seule la présence est affichée. Aucune valeur secrète n’est révélée.
          Sur Vercel, la clé de signature doit venir d’une variable serveur : le
          fichier local <span className="font-medium">.data/</span> n’y survit pas.
        </p>
        <ul className="mt-4 space-y-2">
          {environment.map((item) => (
            <li key={item.label} className="flex justify-between gap-4">
              <span className="break-all">{item.label}</span>
              <span className={item.ready ? "" : "text-revoked"}>
                {item.ready ? "présente" : "absente"}
              </span>
            </li>
          ))}
        </ul>
      </div>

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
          En local, le registre est dans <span className="font-medium">.data/</span>.
          Sur Vercel, il est dans <span className="font-medium">/tmp/w3-edu-data</span> :
          ce dossier est inscriptible mais éphémère et propre à chaque instance.
          Les certificats émis restent lisibles sur Devnet, mais les passes
          d’examen et les brouillons locaux peuvent disparaître.
        </p>
      </div>

      <div className="mt-12">
        <h2>Session et configuration</h2>
        {signedIn ? (
          <div className="mt-4">
            {overview.config == null ? (
              <AdminInitForm suggestedLamports={suggestedLamports} />
            ) : (
              <AdminPriceForm currentLamports={overview.config.lamports} />
            )}
            <div className="mt-6">
              <AdminLogout />
            </div>
          </div>
        ) : secretReady ? (
          <AdminLogin />
        ) : (
          <p className="mt-4 max-w-[62ch]">
            Définis <span className="font-medium">ADMIN_SECRET</span> pour
            ouvrir l’écriture de la configuration et du prix.
          </p>
        )}
      </div>

      <div className="mt-12 max-w-[720px]">
        <h2>Certificats du registre local</h2>
        <p className="mt-4 max-w-[62ch]">
          Chaque ligne est confrontée au compte on-chain. La révocation écrit
          sur Devnet avec l’autorité du programme, puis met à jour le registre
          local.
        </p>
        <AdminCertificateList certificates={certificates} />
      </div>
    </section>
  );
}
