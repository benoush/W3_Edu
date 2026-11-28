import { NextRequest, NextResponse } from "next/server";
import {
  getCertificateById,
  revokeCertificateRecord,
  toPublicCertificate,
} from "@/lib/certificates-store";
import {
  buildRevocationMessage,
  verifySolanaSignature,
} from "@/lib/signature-utils";
import { revokeCertificateOnChain } from "@/lib/w3-cert-admin";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const walletAddress =
      typeof body?.walletAddress === "string" ? body.walletAddress.trim() : "";
    const signature =
      typeof body?.signature === "string" ? body.signature.trim() : "";
    const reason =
      typeof body?.reason === "string" ? body.reason.trim().slice(0, 160) : "";

    const record = await getCertificateById(id);
    if (!record) {
      return NextResponse.json(
        { error: "Certificat introuvable." },
        { status: 404 }
      );
    }

    // Seul le formateur / émetteur (ou l'apprenant pour son propre certificat livre) peut révoquer
    const authorizedWallets = new Set([record.trainerWalletAddress]);
    if (record.type === "livre") {
      authorizedWallets.add(record.walletAddress);
    }

    if (!authorizedWallets.has(walletAddress)) {
      return NextResponse.json(
        { error: "Seul l'émetteur autorisé peut révoquer ce certificat." },
        { status: 403 }
      );
    }

    const message = buildRevocationMessage(record.id, reason);
    const sigOk = verifySolanaSignature({
      message,
      signatureBase58: signature,
      walletAddress,
    });

    if (!sigOk) {
      return NextResponse.json(
        { error: "Signature de révocation invalide." },
        { status: 400 }
      );
    }

    await revokeCertificateOnChain(record.id);
    const updated = await revokeCertificateRecord({
      id: record.id,
      reason: reason || "Annulé par l'émetteur",
    });

    return NextResponse.json({
      certificate: toPublicCertificate(updated),
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Impossible de révoquer le certificat.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
