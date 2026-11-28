"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "./ui/Button";
import { Field } from "./ui/Field";
import type { BookAssetInfo } from "@/lib/book-store";

export function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <form
      className="mt-8 max-w-[420px] space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();
        setBusy(true);
        setError(null);
        try {
          const response = await fetch("/api/admin/session", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ password }),
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.error || "Accès refusé.");
          setPassword("");
          router.refresh();
        } catch (err) {
          setError(err instanceof Error ? err.message : "Accès refusé.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <Field
        id="admin-password"
        label="Mot de passe admin"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        required
      />
      {error && <p className="text-revoked">{error}</p>}
      <Button type="submit" disabled={busy}>
        Ouvrir
      </Button>
    </form>
  );
}

export function AdminPriceForm({ currentLamports }: { currentLamports: number | null }) {
  const router = useRouter();
  const [lamports, setLamports] = useState(
    currentLamports ? String(currentLamports) : ""
  );
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <form
      className="mt-4 max-w-[420px] space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();
        setBusy(true);
        setError(null);
        setMessage(null);
        try {
          const response = await fetch("/api/admin/price", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ lamports: Number(lamports) }),
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.error || "Prix non écrit.");
          setMessage(
            data.signature === "already"
              ? "Ce prix est déjà celui du programme."
              : "Prix écrit sur Devnet."
          );
          router.refresh();
        } catch (err) {
          setError(err instanceof Error ? err.message : "Prix non écrit.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <Field
        id="price-lamports"
        label="Prix en lamports"
        inputMode="numeric"
        value={lamports}
        onChange={(event) => setLamports(event.target.value)}
        hint="1 SOL = 1 000 000 000 lamports. Le prochain paiement de 5 $ réécrit ce prix."
        required
      />
      {error && <p className="text-revoked">{error}</p>}
      {message && <p>{message}</p>}
      <Button type="submit" disabled={busy}>
        Écrire le prix
      </Button>
    </form>
  );
}

export function AdminInitForm({
  suggestedLamports,
}: {
  suggestedLamports: number | null;
}) {
  const router = useRouter();
  const [lamports, setLamports] = useState(
    suggestedLamports ? String(suggestedLamports) : ""
  );
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <form
      className="mt-4 max-w-[420px] space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();
        setBusy(true);
        setError(null);
        setMessage(null);
        try {
          const response = await fetch("/api/admin/initialize", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ lamports: Number(lamports) }),
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.error || "Configuration non créée.");
          setMessage("Configuration créée sur Devnet.");
          router.refresh();
        } catch (err) {
          setError(err instanceof Error ? err.message : "Configuration non créée.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <Field
        id="init-lamports"
        label="Prix initial en lamports"
        inputMode="numeric"
        value={lamports}
        onChange={(event) => setLamports(event.target.value)}
        hint="1 SOL = 1 000 000 000 lamports. Le premier certificat réécrit ce prix à 5 $."
        required
      />
      {error && <p className="text-revoked">{error}</p>}
      {message && <p>{message}</p>}
      <Button type="submit" disabled={busy}>
        Créer la configuration
      </Button>
    </form>
  );
}

export interface AdminCertificateRow {
  id: string;
  learnerName: string;
  courseName: string;
  localStatus: string;
  onChain: "issued" | "revoked" | "pending" | "absent";
  certificateAddress: string;
  issuedAt: string;
  score?: number;
  total?: number;
}

const STATUS_LABELS: Record<AdminCertificateRow["onChain"], string> = {
  issued: "Émis sur Devnet",
  revoked: "Révoqué sur Devnet",
  pending: "En attente de signature",
  absent: "Absent de la chaîne",
};

export function AdminCertificateList({
  certificates,
  canRevoke = true,
}: {
  certificates: AdminCertificateRow[];
  canRevoke?: boolean;
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [result, setResult] = useState<string | null>(null);

  if (certificates.length === 0) {
    return <p className="mt-4">Aucun certificat dans le registre local.</p>;
  }

  return (
    <div className="mt-4 space-y-5">
      {certificates.map((cert) => (
        <div key={cert.id} className="rounded-2xl border border-stone p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-medium">{cert.id}</p>
            <span className="text-[13px] text-ink/70">
              {STATUS_LABELS[cert.onChain]}
            </span>
          </div>
          <p className="mt-2 text-[15px]">{cert.learnerName}</p>
          <p className="text-[14px] text-ink/70">{cert.courseName}</p>
          {typeof cert.score === "number" && (
            <p className="mt-1 text-[14px]">
              Score : {cert.score}/{cert.total ?? 10}
            </p>
          )}
          <p className="mt-1 break-all text-[13px] text-ink/70">
            Compte : {cert.certificateAddress}
          </p>
          {cert.onChain === "issued" && canRevoke && (
            <form
              className="mt-4 space-y-3"
              onSubmit={async (event) => {
                event.preventDefault();
                setBusyId(cert.id);
                setResult(null);
                try {
                  const response = await fetch("/api/admin/revoke", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      id: cert.id,
                      reason: reasons[cert.id] || "",
                    }),
                  });
                  const data = await response.json();
                  if (!response.ok) throw new Error(data.error || "Révocation impossible.");
                  setResult(`${cert.id} révoqué sur Devnet.`);
                  router.refresh();
                } catch (err) {
                  setResult(err instanceof Error ? err.message : "Révocation impossible.");
                } finally {
                  setBusyId(null);
                }
              }}
            >
              <Field
                id={`revoke-reason-${cert.id}`}
                label="Motif de révocation"
                value={reasons[cert.id] || ""}
                onChange={(event) =>
                  setReasons((current) => ({ ...current, [cert.id]: event.target.value }))
                }
                hint="Le motif est écrit dans le registre local, pas dans le compte on-chain."
              />
              <Button type="submit" variant="secondary" disabled={busyId === cert.id}>
                Révoquer
              </Button>
            </form>
          )}
        </div>
      ))}
      {result && <p>{result}</p>}
    </div>
  );
}

export function AdminLogout() {
  const router = useRouter();
  return (
    <Button
      variant="text"
      onClick={async () => {
        await fetch("/api/admin/session", { method: "DELETE" });
        router.refresh();
      }}
    >
      Fermer la session
    </Button>
  );
}

export function AdminBookUpload({
  info,
  storage,
  canEdit = true,
}: {
  info: BookAssetInfo | null;
  storage: string;
  canEdit?: boolean;
}) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  // KV est cohérent à terme : un import peut mettre jusqu'à 60 s à apparaître
  // selon la région. On revérifie seul plutôt que d'afficher « aucun PDF ».
  useEffect(() => {
    if (info || !storage.includes("durable")) return;
    let attempts = 0;
    setChecking(true);
    const timer = window.setInterval(async () => {
      attempts += 1;
      try {
        const response = await fetch("/api/book/status", { cache: "no-store" });
        const data = (await response.json()) as { hasPdf?: boolean };
        if (data.hasPdf) {
          window.clearInterval(timer);
          router.refresh();
          return;
        }
      } catch {
        // Un essai ultérieur suffit.
      }
      if (attempts >= 9) {
        window.clearInterval(timer);
        setChecking(false);
      }
    }, 8000);
    return () => window.clearInterval(timer);
  }, [info, router, storage]);

  return (
    <div className="mt-4 space-y-5">
      <div className="rounded-2xl border border-stone bg-white p-5">
        <p className="font-medium">Fichier source</p>
        <p className="mt-2 text-[13px] text-ink/55">Stockage : {storage}</p>
        <p className="mt-2 text-[14px] text-ink/65">
          {info
            ? `${info.fileName} · ${(info.size / 1024 / 1024).toFixed(1)} Mo · importé le ${info.uploadedAt.slice(0, 10)}`
            : "Aucun PDF importé. Le lecteur public affiche encore la démonstration."}
        </p>
        {!info && checking && (
          <p className="mt-2 text-[12px] text-ink/50">
            Propagation KV en cours : cette section se vérifie toute seule pendant environ 60 s.
          </p>
        )}
        {info?.pageCount != null && (
          <p className="mt-1 text-[13px] text-ink/55">
            {info.pageCount} page{info.pageCount > 1 ? "s" : ""} détectée
            {info.pageCount > 1 ? "s" : ""}.
          </p>
        )}
      </div>

      {canEdit ? (
        <form
          className="max-w-[520px] space-y-4"
          onSubmit={async (event) => {
            event.preventDefault();
            if (!file) return;
            setBusy(true);
            setError(null);
            setMessage(null);
            try {
              const form = new FormData();
              form.set("pdf", file);
              const response = await fetch("/api/admin/book/upload", {
                method: "POST",
                body: form,
              });
              const data = await response.json();
              if (!response.ok) throw new Error(data.error || "Import impossible.");
              setMessage("PDF importé. Le lecteur gratuit est actif.");
              setFile(null);
              router.refresh();
            } catch (err) {
              setError(err instanceof Error ? err.message : "Import impossible.");
            } finally {
              setBusy(false);
            }
          }}
        >
          <Field
            id="book-pdf"
            label="PDF du livre"
            type="file"
            accept="application/pdf,.pdf"
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
            hint="30 Mo maximum. Fichier privé ; propagation jusqu’à 60 s selon le stockage."
            required
          />
          {error && <p className="text-revoked">{error}</p>}
          {message && <p>{message}</p>}
          <Button type="submit" disabled={busy || !file}>
            {busy ? "Import en cours…" : "Importer le PDF"}
          </Button>
        </form>
      ) : (
        <p className="max-w-[62ch] text-[14px] text-ink/60">
          Ouvre une session pour importer ou remplacer le PDF.
        </p>
      )}

      <p className="max-w-[62ch] text-[13px] leading-relaxed text-ink/55">
        Le PDF est stocké hors du dossier public : Cloudflare KV quand il est
        configuré, sinon R2 ou le dossier local temporaire. Les lecteurs ne
        reçoivent que des pages rendues et filigranées, jamais le fichier source.
        Après un import, la propagation peut prendre jusqu’à 60 secondes ; le
        panneau se vérifie automatiquement pendant ce temps.
      </p>
    </div>
  );
}
