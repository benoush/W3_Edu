"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";

export function AdminLoginScreen({
  secretConfigured,
}: {
  secretConfigured: boolean;
}) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-5 py-12">
      <div className="w-full max-w-[440px] rounded-[2rem] border border-stone bg-white p-7 shadow-[0_18px_48px_rgba(16,26,20,0.06)] sm:p-9">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-sage/15 text-sage-deep">
          <LockKeyhole className="h-5 w-5" />
        </span>
        <h1 className="mt-6 font-display text-3xl font-semibold">
          Accès administration
        </h1>
        <p className="mt-3 text-[14px] leading-relaxed text-ink/60">
          Saisissez le mot de passe serveur pour ouvrir le panneau de pilotage.
          Aucune autre information n’est affichée avant connexion.
        </p>

        {secretConfigured ? (
          <form
            className="mt-8 space-y-5"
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
              id="admin-login-secret"
              label="Mot de passe admin"
              type="password"
              autoComplete="current-password"
              autoFocus
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            {error && <p className="text-[14px] text-revoked">{error}</p>}
            <Button type="submit" className="w-full" disabled={busy}>
              {busy ? "Connexion…" : "Se connecter"}
            </Button>
          </form>
        ) : (
          <p className="mt-8 rounded-2xl border border-amber/40 bg-amber-soft p-4 text-[14px]">
            ADMIN_SECRET n’est pas défini sur le serveur. Définissez la variable
            puis redéployez pour ouvrir l’administration.
          </p>
        )}

        <p className="mt-7 text-[12px] leading-relaxed text-ink/45">
          Session signée valable 12 heures. Le secret reste côté serveur et
          n’est jamais renvoyé au navigateur.
        </p>
      </div>
    </div>
  );
}
