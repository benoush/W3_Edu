import { LAMPORTS_PER_SOL } from "@solana/web3.js";
import { adminSecret, isAdmin } from "@/lib/admin-auth";
import { getBookAssetInfo } from "@/lib/book-store";
import { listAllCertificates } from "@/lib/certificates-store";
import { ADMIN_PANELS, isAdminPanelId } from "@/lib/admin-panels";
import { readPlatformSignerPublicKey } from "@/lib/platform-signer";
import { readChainOverview } from "@/lib/w3-cert-admin";
import {
  certificatePda,
  devnetConnection,
  fetchCertificateAccount,
  CERT_STATUS_ISSUED,
  CERT_STATUS_REVOKED,
} from "@/lib/w3-cert";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import {
  AdminBookUpload,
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
    <div className="border-b border-stone py-3 last:border-b-0">
      <dt className="text-[15px]">{label}</dt>
      <dd className="mt-1 break-all font-medium">{value}</dd>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-stone bg-white p-5">
      <p className="text-[12px] tracking-[0.08em] text-ink/50 uppercase">{label}</p>
      <p className="mt-2 break-all font-display text-lg font-semibold">{value}</p>
    </div>
  );
}

function Help({ children }: { children: React.ReactNode }) {
  return (
    <p className="max-w-[72ch] text-[14px] leading-relaxed text-ink/60">
      {children}
    </p>
  );
}

function readOnlyNotice() {
  return (
    <div className="space-y-4">
      <Help>
        Les lectures sont publiques : l’état de la chaîne et le registre des
        certificats sont visibles sans session. Toute écriture — prix,
        révocation, import du PDF — exige le mot de passe serveur et un cookie
        signé valable 12 heures.
      </Help>
    </div>
  );
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ panel?: string }>;
}) {
  const [{ panel }, overview, signedIn, authority, records] = await Promise.all([
    searchParams,
    readChainOverview(),
    isAdmin(),
    readPlatformSignerPublicKey(),
    listAllCertificates(),
  ]);
  const current = isAdminPanelId(panel) ? panel : "overview";
  const meta = ADMIN_PANELS.find((item) => item.id === current)!;
  const connection = devnetConnection();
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

  const bookAsset = await getBookAssetInfo();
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
        score:
          record.type === "livre" ? (onChain?.score ?? record.score) : undefined,
        total:
          record.type === "livre"
            ? (onChain?.total ?? record.totalQuestions)
            : undefined,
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

  function panelContent(): React.ReactNode {
    switch (current) {
      case "overview":
        return (
          <div className="space-y-8">
            <Help>
              Le site est hébergé par Vercel, le programme Rust tourne sur
              Solana Devnet. Les chiffres ci-dessous sont lus directement sur la
              chaîne et dans le registre local.
            </Help>
            <div className="grid gap-4 sm:grid-cols-2">
              <Stat label="Réseau" value="Devnet" />
              <Stat label="Programme" value={overview.programId} />
              <Stat label="Compte de configuration" value={overview.configAddress} />
              <Stat
                label="Exécutable"
                value={overview.executable ? "Oui, déployé" : "Introuvable"}
              />
              <Stat label="Prix du certificat" value={priceSol} />
              <Stat
                label="Score minimum"
                value={
                  overview.config
                    ? `${overview.config.minScore} / 10`
                    : "9 / 10 à la création"
                }
              />
            </div>
            <p>
              <a
                className="underline-offset-4 hover:underline"
                href={`https://explorer.solana.com/address/${overview.programId}?cluster=devnet`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Voir le programme sur l’explorateur ↗
              </a>
            </p>
          </div>
        );

      case "config":
        return (
          <div className="space-y-8">
            <dl className="max-w-[760px]">
              <Row label="Réseau" value="Devnet" />
              <Row label="Programme" value={overview.programId} />
              <Row
                label="Exécutable"
                value={overview.executable ? "Oui, déployé" : "Introuvable sur Devnet"}
              />
              <Row label="Compte de configuration" value={overview.configAddress} />
              <Row
                label="Autorité du programme"
                value={
                  overview.config?.authority ??
                  overview.authorityAddress ??
                  "Indéfinie"
                }
              />
              <Row
                label="Solde de l’autorité"
                value={
                  overview.authorityLamports == null
                    ? "Solde indisponible"
                    : `${(overview.authorityLamports / LAMPORTS_PER_SOL).toFixed(4)} SOL`
                }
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
                    ? `${overview.config.minScore} / 10`
                    : "9 / 10 à la création"
                }
              />
              <Row
                label="Clé de signature du site"
                value={authority ?? "Absente : définir PLATFORM_SIGNER_PRIVATE_KEY"}
              />
            </dl>

            {signedIn ? (
              <div>
                <h2>Variables du déploiement</h2>
                <Help>
                  Seule la présence est affichée, jamais la valeur. Sur Vercel,
                  la clé de signature doit venir d’une variable serveur : le
                  fichier local <span className="font-medium">.data/</span> n’y
                  survit pas.
                </Help>
                <ul className="mt-4 max-w-[620px] space-y-2">
                  {environment.map((item) => (
                    <li key={item.label} className="flex justify-between gap-4">
                      <span className="break-all">{item.label}</span>
                      <span className={item.ready ? "text-sage-deep" : "text-revoked"}>
                        {item.ready ? "présente" : "absente"}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <Help>
                Ouvre une session pour vérifier la présence des variables serveur.
              </Help>
            )}

            <div>
              <h2>Où vit chaque partie</h2>
              <div className="mt-3 space-y-3">
                <Help>
                  Le code Rust est dans{" "}
                  <span className="font-medium">programs/w3-cert</span>. Une fois
                  compilé, le binaire est sur Devnet, à l’adresse du programme.
                  Vercel ne le reçoit pas.
                </Help>
                <Help>
                  Vercel exécute Next.js. Les variables{" "}
                  <span className="font-medium">NEXT_PUBLIC_</span> sont intégrées
                  au build ; la clé de signature reste serveur,{" "}
                  <span className="font-medium">PLATFORM_SIGNER_PRIVATE_KEY</span>.
                </Help>
                <Help>
                  Le registre est dans <span className="font-medium">.data/</span>{" "}
                  en local et dans <span className="font-medium">/tmp/w3-edu-data</span>{" "}
                  sur Vercel : inscriptible mais éphémère. Les certificats restent
                  lisibles sur Devnet ; les brouillons peuvent disparaître.
                </Help>
              </div>
            </div>
          </div>
        );

      case "price":
        return signedIn ? (
          <div className="space-y-4">
            <Help>
              Le prix du certificat est stocké dans le compte de configuration
              on-chain. Il est actuellement de {priceSol}. Le prochain paiement de
              5 $ réécrit ce prix depuis le signataire de la plateforme.
            </Help>
            {overview.config == null ? (
              <AdminInitForm suggestedLamports={suggestedLamports} />
            ) : (
              <AdminPriceForm currentLamports={overview.config.lamports} />
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {readOnlyNotice()}
            <AdminLogin />
          </div>
        );

      case "certificates":
        return (
          <div className="space-y-4">
            <Help>
              Chaque ligne du registre local est confrontée au compte on-chain.
              La révocation écrit sur Devnet avec l’autorité du programme, puis
              met à jour le registre. {certificates.length} certificat
              {certificates.length > 1 ? "s" : ""} enregistré
              {certificates.length > 1 ? "s" : ""}.
            </Help>
            <AdminCertificateList certificates={certificates} canRevoke={signedIn} />
            {!signedIn && (
              <Help>Ouvre une session pour révoquer un certificat.</Help>
            )}
          </div>
        );

      case "book":
        return (
          <div className="space-y-6">
            <Help>
              Le livre est un parcours payant distinct du certificat : 5 dollars
              en SOL sur Devnet, vérifiés on-chain avant ouverture du lecteur. Le
              PDF importé reste hors du dossier public ; les lecteurs ne reçoivent
              que des pages rendues et filigranées.
            </Help>
            <AdminBookUpload info={bookAsset} canEdit={signedIn} />
          </div>
        );

      case "session":
        return (
          <div className="space-y-5">
            <Help>
              L’accès repose sur un mot de passe serveur unique,{" "}
              <span className="font-medium">ADMIN_SECRET</span>. Il n’y a pas de
              comptes individuels ni de connexion par wallet. Après validation,
              un cookie <span className="font-medium">httpOnly</span> signé est
              posé pour 12 heures ; toutes les écritures l’exigent.
            </Help>
            {secretReady ? (
              signedIn ? (
                <div className="space-y-3">
                  <p className="text-sage-deep">Session ouverte.</p>
                  <AdminLogout />
                </div>
              ) : (
                <AdminLogin />
              )
            ) : (
              <p className="max-w-[72ch] text-revoked">
                ADMIN_SECRET est absent : le mode lecture seule reste disponible,
                aucune écriture n’est possible.
              </p>
            )}
          </div>
        );
    }
  }

  return (
    <div className="min-h-screen bg-paper lg:pl-72">
      <AdminSidebar current={current} signedIn={signedIn} />
      <div className="mx-auto max-w-[1120px] px-5 py-10 sm:px-8 lg:px-10">
        <header>
          <p className="text-[12px] font-semibold tracking-[0.12em] text-ink/50 uppercase">
            Administration · Devnet
          </p>
          <h1 className="mt-3 font-display text-3xl font-semibold sm:text-4xl">
            {meta.label}
          </h1>
          <p className="mt-2 text-ink/60">{meta.description}</p>
        </header>
        <div className="mt-8 rounded-[2rem] border border-stone bg-paper p-6 shadow-[0_18px_48px_rgba(16,26,20,0.05)] sm:p-8">
          {panelContent()}
        </div>
      </div>
    </div>
  );
}
