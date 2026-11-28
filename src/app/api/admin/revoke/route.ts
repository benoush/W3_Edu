import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import {
  getCertificateById,
  revokeCertificateRecord,
  toPublicCertificate,
} from "@/lib/certificates-store";
import { revokeCertificateOnChain } from "@/lib/w3-cert-admin";

export async function POST(req: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Session admin requise." }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));
  const id = typeof body?.id === "string" ? body.id.trim() : "";
  const reason =
    typeof body?.reason === "string" ? body.reason.trim().slice(0, 160) : "";

  if (!id) {
    return NextResponse.json({ error: "Identifiant manquant." }, { status: 400 });
  }

  try {
    const record = await getCertificateById(id);
    if (!record) {
      return NextResponse.json(
        { error: "Certificat introuvable dans le registre local." },
        { status: 404 }
      );
    }
    if (record.status === "revoked") {
      return NextResponse.json(
        { error: "Ce certificat est déjà révoqué." },
        { status: 409 }
      );
    }
    const signature = await revokeCertificateOnChain(record.id);
    if (!signature) {
      return NextResponse.json(
        { error: "Compte certificat introuvable sur Devnet." },
        { status: 404 }
      );
    }
    const updated = await revokeCertificateRecord({
      id: record.id,
      reason: reason || "Révoqué par l'administration 3W",
    });
    return NextResponse.json({
      signature,
      certificate: toPublicCertificate(updated),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Révocation impossible.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
