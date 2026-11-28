import { NextRequest, NextResponse } from "next/server";
import { Connection, clusterApiUrl } from "@solana/web3.js";
import {
  confirmCertificateRecord,
  getCertificateById,
  isValidSolanaAddress,
  toPublicCertificate,
} from "@/lib/certificates-store";
import {
  CERT_STATUS_ISSUED,
  certificatePda,
  fetchCertificateAccount,
} from "@/lib/w3-cert";

const RPC_URL =
  process.env.NEXT_PUBLIC_SOLANA_RPC_URL || clusterApiUrl("devnet");

async function verifyTransactionOnDevnet(params: {
  connection: Connection;
  signature: string;
  expectedPayer: string;
  expectedAsset: string;
  expectedTreasury?: string;
  expectedMinLamports?: number;
}): Promise<{ ok: boolean; reason?: string }> {
  const {
    connection,
    signature,
    expectedPayer,
    expectedAsset,
    expectedTreasury,
    expectedMinLamports,
  } = params;

  for (let attempt = 0; attempt < 4; attempt++) {
    const tx = await connection.getTransaction(signature, {
      commitment: "confirmed",
      maxSupportedTransactionVersion: 0,
    });

    if (tx) {
      if (tx.meta?.err) {
        return { ok: false, reason: "La transaction a échoué sur Solana Devnet." };
      }

      const accountKeys = tx.transaction.message
        .getAccountKeys()
        .staticAccountKeys.map((k) => k.toBase58());

      if (!accountKeys.includes(expectedPayer)) {
        return { ok: false, reason: "Le wallet payeur ne figure pas dans la transaction." };
      }
      if (!accountKeys.includes(expectedAsset)) {
        return { ok: false, reason: "Le compte certificat ne figure pas dans la transaction." };
      }

      // Vérifie le paiement effectif de 5 $ en SOL vers la trésorerie
      if (expectedTreasury && expectedMinLamports && expectedMinLamports > 0) {
        const treasuryIdx = accountKeys.indexOf(expectedTreasury);
        if (treasuryIdx < 0) {
          return {
            ok: false,
            reason: "Le paiement de 5 $ en SOL vers la trésorerie est absent de la transaction.",
          };
        }
        const pre = tx.meta?.preBalances?.[treasuryIdx] ?? 0;
        const post = tx.meta?.postBalances?.[treasuryIdx] ?? 0;
        const received = post - pre;
        // Tolérance de 5% pour arrondis lamports
        if (received < Math.floor(expectedMinLamports * 0.95)) {
          return {
            ok: false,
            reason:
              "Le montant SOL reçu par la trésorerie est inférieur aux 5 $ requis.",
          };
        }
      }

      return { ok: true };
    }

    await new Promise((resolve) => setTimeout(resolve, 1200));
  }

  return {
    ok: false,
    reason:
      "Transaction introuvable sur Solana Devnet. Réessayez dans quelques secondes.",
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const certificateId =
      typeof body?.certificateId === "string" ? body.certificateId.trim() : "";
    const payerWalletAddress =
      typeof body?.payerWalletAddress === "string"
        ? body.payerWalletAddress.trim()
        : typeof body?.walletAddress === "string"
          ? body.walletAddress.trim()
          : "";
    const assetAddress =
      typeof body?.assetAddress === "string" ? body.assetAddress.trim() : "";
    const txSignature =
      typeof body?.txSignature === "string" ? body.txSignature.trim() : "";

    if (!certificateId || !txSignature) {
      return NextResponse.json(
        { error: "Paramètres de confirmation manquants." },
        { status: 400 }
      );
    }
    if (
      !isValidSolanaAddress(payerWalletAddress) ||
      !isValidSolanaAddress(assetAddress)
    ) {
      return NextResponse.json(
        { error: "Adresse Solana invalide." },
        { status: 400 }
      );
    }

    const existing = await getCertificateById(certificateId);
    if (!existing) {
      return NextResponse.json(
        { error: "Certificat introuvable." },
        { status: 404 }
      );
    }

    const connection = new Connection(RPC_URL, "confirmed");
    const check = await verifyTransactionOnDevnet({
      connection,
      signature: txSignature,
      expectedPayer: payerWalletAddress,
      expectedAsset: assetAddress,
      expectedTreasury: existing.treasuryAddress,
      expectedMinLamports: existing.paymentLamports,
    });

    if (!check.ok) {
      return NextResponse.json(
        { error: check.reason || "Transaction invalide sur Solana Devnet." },
        { status: 422 }
      );
    }

    const expectedCertificate = certificatePda(certificateId).toBase58();
    if (assetAddress !== expectedCertificate) {
      return NextResponse.json(
        { error: "L'adresse du certificat ne correspond pas au programme." },
        { status: 422 }
      );
    }
    const onChain = await fetchCertificateAccount(connection, certificateId);
    if (!onChain || onChain.status !== CERT_STATUS_ISSUED) {
      return NextResponse.json(
        { error: "Le programme n'a pas marqué ce certificat comme émis." },
        { status: 422 }
      );
    }
    if (onChain.payer !== payerWalletAddress) {
      return NextResponse.json(
        { error: "Le wallet payeur ne correspond pas au compte certificat." },
        { status: 422 }
      );
    }

    const record = await confirmCertificateRecord({
      id: certificateId,
      payerWalletAddress,
      assetAddress,
      txSignature,
    });

    return NextResponse.json({
      certificate: toPublicCertificate(record),
    });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Impossible de confirmer le certificat.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
