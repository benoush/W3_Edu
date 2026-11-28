import type { Metadata } from "next";
import "./globals.css";
import { SolanaWalletProvider } from "@/components/SolanaWalletProvider";
import { AppShell } from "@/components/AppShell";
import { AppPreferencesProvider } from "@/components/AppPreferences";

export const metadata: Metadata = {
  title: "3W Plateforme Édu — Orientation Web3, 3W UN BITCOIN & Certificats Solana",
  description:
    "Plateforme francophone d'orientation Web3 (90 métiers), lecteur du livre 3W UN BITCOIN, leçons DeFi, consultation entreprises et certificats vérifiables sur Solana.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className="antialiased selection:bg-purple-500/30 selection:text-purple-100">
        <AppPreferencesProvider>
          <SolanaWalletProvider>
            <AppShell>{children}</AppShell>
          </SolanaWalletProvider>
        </AppPreferencesProvider>
      </body>
    </html>
  );
}
