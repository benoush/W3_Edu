import { LAMPORTS_PER_SOL, PublicKey } from "@solana/web3.js";
import { getPlatformSignerKeypair } from "./platform-signer";

export const CERTIFICATE_PRICE_USD = 5;
const FALLBACK_SOL_USD = Number(process.env.FALLBACK_SOL_USD_PRICE || 150);

export interface SolPriceQuote {
  amountUsd: number;
  solUsd: number;
  amountSol: number;
  lamports: number;
  treasuryAddress: string;
  source: "coingecko" | "coinbase" | "fallback";
  updatedAt: string;
}

let cachedPrice: {
  solUsd: number;
  source: "coingecko" | "coinbase" | "fallback";
  fetchedAt: number;
} | null = null;

async function fetchLiveSolUsd(): Promise<{
  solUsd: number;
  source: "coingecko" | "coinbase" | "fallback";
}> {
  const now = Date.now();
  if (cachedPrice && now - cachedPrice.fetchedAt < 60_000) {
    return { solUsd: cachedPrice.solUsd, source: cachedPrice.source };
  }

  // 1. CoinGecko public simple price
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(
      "https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd",
      { signal: controller.signal, cache: "no-store" }
    );
    clearTimeout(timer);
    if (res.ok) {
      const json = (await res.json()) as { solana?: { usd?: number } };
      const price = json?.solana?.usd;
      if (typeof price === "number" && price > 1) {
        cachedPrice = { solUsd: price, source: "coingecko", fetchedAt: now };
        return { solUsd: price, source: "coingecko" };
      }
    }
  } catch {
    // Try secondary source
  }

  // 2. Coinbase public spot price
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(
      "https://api.coinbase.com/v2/prices/SOL-USD/spot",
      { signal: controller.signal, cache: "no-store" }
    );
    clearTimeout(timer);
    if (res.ok) {
      const json = (await res.json()) as { data?: { amount?: string } };
      const price = Number(json?.data?.amount);
      if (Number.isFinite(price) && price > 1) {
        cachedPrice = { solUsd: price, source: "coinbase", fetchedAt: now };
        return { solUsd: price, source: "coinbase" };
      }
    }
  } catch {
    // Fallback
  }

  cachedPrice = {
    solUsd: FALLBACK_SOL_USD,
    source: "fallback",
    fetchedAt: now,
  };
  return { solUsd: FALLBACK_SOL_USD, source: "fallback" };
}

export async function getTreasuryAddress(): Promise<string> {
  const envTreasury = process.env.NEXT_PUBLIC_TREASURY_WALLET?.trim();
  if (envTreasury) {
    try {
      new PublicKey(envTreasury);
      return envTreasury;
    } catch {
      // ignore invalid env value
    }
  }
  const platformKeypair = await getPlatformSignerKeypair();
  return platformKeypair.publicKey.toBase58();
}

export async function getCertificateSolQuote(): Promise<SolPriceQuote> {
  const [{ solUsd, source }, treasuryAddress] = await Promise.all([
    fetchLiveSolUsd(),
    getTreasuryAddress(),
  ]);

  const rawSol = CERTIFICATE_PRICE_USD / solUsd;
  const amountSol = Number(rawSol.toFixed(6));
  const lamports = Math.max(10_000, Math.round(amountSol * LAMPORTS_PER_SOL));

  return {
    amountUsd: CERTIFICATE_PRICE_USD,
    solUsd: Number(solUsd.toFixed(2)),
    amountSol,
    lamports,
    treasuryAddress,
    source,
    updatedAt: new Date().toISOString(),
  };
}
