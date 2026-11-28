import { NextRequest, NextResponse } from "next/server";
import {
  createOrUpdateCertificate,
  formatCertificateDateLabel,
  generateCertificateId,
  hashEmail,
  isValidEmail,
  isValidSolanaAddress,
  maskEmail,
  normalizeEmail,
  toPublicCertificate,
  type CertificateRecord,
} from "@/lib/certificates-store";
import {
  buildCanonicalCertificateMessage,
  verifySolanaSignature,
} from "@/lib/signature-utils";

const FORBIDDEN_BOOK_REGEX = /3w\s*,?\s*un\s+bitcoin/i;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const certificateId =
      typeof body?.certificateId === "string" && body.certificateId.trim()
        ? body.certificateId.trim()
        : generateCertificateId();
    const organizationName =
      typeof body?.organizationName === "string"
        ? body.organizationName.trim()
        : "";
    const courseName =
      typeof body?.courseName === "string" ? body.courseName.trim() : "";
    const trainingStartDate =
      typeof body?.trainingStartDate === "string"
        ? body.trainingStartDate.trim()
        : "";
    const trainingEndDate =
      typeof body?.trainingEndDate === "string"
        ? body.trainingEndDate.trim()
        : "";
    const trainerName =
      typeof body?.trainerName === "string" ? body.trainerName.trim() : "";
    const trainerWalletAddress =
      typeof body?.trainerWalletAddress === "string"
        ? body.trainerWalletAddress.trim()
        : "";
    const learnerName =
      typeof body?.learnerName === "string" ? body.learnerName.trim() : "";
    const learnerWalletAddress =
      typeof body?.learnerWalletAddress === "string"
        ? body.learnerWalletAddress.trim()
        : "";
    const payerRole = body?.payerRole === "ecole" ? "ecole" : "apprenant";
    const trainerSignature =
      typeof body?.trainerSignature === "string"
        ? body.trainerSignature.trim()
        : "";
    const contactEmail =
      typeof body?.contactEmail === "string" ? body.contactEmail.trim() : "";

    if (!organizationName || !courseName || !trainerName || !learnerName) {
      return NextResponse.json(
        {
          error:
            "Renseignez le nom de l'école, l'intitulé de la formation, le formateur et le nom de l'apprenant.",
        },
        { status: 400 }
      );
    }

    // Règle certificat-solana.md : L'école ne peut pas émettre le certificat du livre à la place de l'examen
    if (FORBIDDEN_BOOK_REGEX.test(courseName)) {
      return NextResponse.json(
        {
          error:
            "Une école ne peut pas émettre le certificat du livre « 3W, UN BITCOIN » à la place de l'examen. Ce sont deux documents différents.",
        },
        { status: 400 }
      );
    }

    if (trainerWalletAddress === learnerWalletAddress) {
      return NextResponse.json(
        { error: "Le formateur et l'apprenant doivent être deux wallets différents." },
        { status: 400 }
      );
    }

    if (
      !isValidSolanaAddress(trainerWalletAddress) ||
      !isValidSolanaAddress(learnerWalletAddress)
    ) {
      return NextResponse.json(
        { error: "Les adresses wallet du formateur et de l'apprenant doivent être des adresses Solana valides." },
        { status: 400 }
      );
    }

    if (contactEmail && !isValidEmail(contactEmail)) {
      return NextResponse.json(
        { error: "L'e-mail de contact facultatif est invalide." },
        { status: 400 }
      );
    }

    const issuedAt = new Date().toISOString();
    const documentTitle = "Certificat de fin de formation";
    const dateLabel = formatCertificateDateLabel({
      type: "ecole",
      trainingStartDate: trainingStartDate || issuedAt.slice(0, 10),
      trainingEndDate: trainingEndDate || undefined,
      issuedAt,
    });

    const canonicalMessage = buildCanonicalCertificateMessage({
      certificateId,
      type: "ecole",
      documentTitle,
      learnerName,
      learnerWallet: learnerWalletAddress,
      courseName,
      organizationName,
      trainerName,
      trainerWallet: trainerWalletAddress,
      dateLabel,
    });

    const sigOk = verifySolanaSignature({
      message: canonicalMessage,
      signatureBase58: trainerSignature,
      walletAddress: trainerWalletAddress,
    });

    if (!sigOk) {
      return NextResponse.json(
        {
          error:
            "Signature numérique du formateur invalide. Signez le résumé du certificat avec votre wallet.",
        },
        { status: 400 }
      );
    }

    const emailNormalized = contactEmail
      ? normalizeEmail(contactEmail)
      : undefined;

    const record: CertificateRecord = {
      id: certificateId,
      type: "ecole",
      documentTitle,
      learnerName: learnerName.slice(0, 80),
      courseName: courseName.slice(0, 100),
      organizationName: organizationName.slice(0, 80),
      trainerName: trainerName.slice(0, 80),
      trainingStartDate: trainingStartDate || issuedAt.slice(0, 10),
      trainingEndDate: trainingEndDate || undefined,
      walletAddress: learnerWalletAddress,
      trainerWalletAddress,
      payerRole,
      payerWalletAddress:
        payerRole === "ecole" ? trainerWalletAddress : learnerWalletAddress,
      signedMessage: canonicalMessage,
      trainerSignature,
      emailNormalized,
      emailHash: emailNormalized ? hashEmail(emailNormalized) : undefined,
      emailMasked: emailNormalized ? maskEmail(emailNormalized) : undefined,
      paymentUsd: 5,
      issuedAt,
      status: "awaiting_learner_signature",
    };

    await createOrUpdateCertificate(record);

    return NextResponse.json({
      certificate: toPublicCertificate(record),
    });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Impossible d'initier le certificat d'école.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
