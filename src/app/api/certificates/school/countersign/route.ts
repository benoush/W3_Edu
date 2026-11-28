import { NextRequest, NextResponse } from "next/server";
import {
  createOrUpdateCertificate,
  getCertificateById,
  hashEmail,
  isValidEmail,
  maskEmail,
  normalizeEmail,
  toPublicCertificate,
} from "@/lib/certificates-store";
import { verifySolanaSignature } from "@/lib/signature-utils";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const certificateId =
      typeof body?.certificateId === "string" ? body.certificateId.trim() : "";
    const learnerWalletAddress =
      typeof body?.learnerWalletAddress === "string"
        ? body.learnerWalletAddress.trim()
        : "";
    const learnerSignature =
      typeof body?.learnerSignature === "string"
        ? body.learnerSignature.trim()
        : "";
    const optionalEmail =
      typeof body?.email === "string" ? body.email.trim() : "";

    const record = await getCertificateById(certificateId);
    if (!record || record.type !== "ecole") {
      return NextResponse.json(
        { error: "Certificat d'école introuvable." },
        { status: 404 }
      );
    }

    if (record.walletAddress !== learnerWalletAddress) {
      return NextResponse.json(
        {
          error:
            "Le wallet connecté ne correspond pas au wallet de l'apprenant désigné par le formateur.",
        },
        { status: 403 }
      );
    }

    if (!record.signedMessage) {
      return NextResponse.json(
        { error: "Résumé de signature manquant sur le certificat." },
        { status: 400 }
      );
    }

    const sigOk = verifySolanaSignature({
      message: record.signedMessage,
      signatureBase58: learnerSignature,
      walletAddress: learnerWalletAddress,
    });

    if (!sigOk) {
      return NextResponse.json(
        {
          error:
            "Signature numérique de l'apprenant invalide. Vérifiez le message signé.",
        },
        { status: 400 }
      );
    }

    if (optionalEmail) {
      if (!isValidEmail(optionalEmail)) {
        return NextResponse.json(
          { error: "L'e-mail facultatif saisi est invalide." },
          { status: 400 }
        );
      }
      const norm = normalizeEmail(optionalEmail);
      record.emailNormalized = norm;
      record.emailHash = hashEmail(norm);
      record.emailMasked = maskEmail(norm);
    }

    record.learnerSignature = learnerSignature;
    record.status = "pending";
    await createOrUpdateCertificate(record);

    return NextResponse.json({
      certificate: toPublicCertificate(record),
    });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Impossible d'enregistrer la contresignature.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
