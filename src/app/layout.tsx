import type { Metadata } from "next";
import "@fontsource/manrope/600.css";
import "@fontsource/manrope/700.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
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
<<<<<<< HEAD
      <body className="antialiased selection:bg-purple-500/30 selection:text-purple-100">
        <AppPreferencesProvider>
          <SolanaWalletProvider>
            <AppShell>{children}</AppShell>
          </SolanaWalletProvider>
        </AppPreferencesProvider>
=======
      <body className="antialiased">
        <SolanaWalletProvider>
          <AppShell>{children}</AppShell>
        </SolanaWalletProvider>
>>>>>>> 115bf99c70f6405efa0da4b7a328a1b877713476
      </body>
    </html>
  );
}
