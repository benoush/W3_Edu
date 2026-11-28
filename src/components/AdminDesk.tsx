"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "./ui/Button";
import { Field } from "./ui/Field";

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
