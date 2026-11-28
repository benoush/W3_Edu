import { NextRequest, NextResponse } from "next/server";
import {
  createOrUpdateCertificate,
  formatCertificateDateLabel,
  generateCertificateId,
  getCertificateById,
  getExamPassByToken,
  hashEmail,
  isValidEmail,
  isValidSolanaAddress,
  markExamPassUsed,
  maskEmail,
  normalizeEmail,
  saveCertificateStorage,
  toPublicCertificate,
  type CertificateRecord,
} from "@/lib/certificates-store";
import { uploadCertificateToIrys } from "@/lib/irys-uploader";
import { verifySignedExamPass } from "@/lib/exam-pass-token";
import {
  EXAM_PASSING_SCORE,
  EXAM_PREVIEW,
  EXAM_QUESTION_LIMIT,
} from "@/lib/exam-settings";
import { getCertificateSolQuote } from "@/lib/sol-price";
import {
  buildCanonicalCertificateMessage,
  verifySolanaSignature,
} from "@/lib/signature-utils";
import {
  getPlatformSignerKeypair,
  signWithPlatformKey,
} from "@/lib/platform-signer";
import { certificatePda } from "@/lib/w3-cert";
import {
  buildBookIssueTransaction,
  buildSchoolPayTransaction,
} from "@/lib/w3-cert-admin";

function resolveBaseUrl(req: NextRequest): string | undefined {
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  }
  const host = req.headers.get("host");
  if (!host) return undefined;
  const protocol = req.headers.get("x-forwarded-proto") || "http";
  return `${protocol}://${host}`;
}

export async function POST(req: NextRequest) {
  try {
    if (EXAM_PREVIEW) {
      return NextResponse.json(
        {
          error:
            "Mode aperçu : aucune transaction ni aucun certificat n'est émis. Ouvre /apercu-certificat pour voir le rendu.",
        },
        { status: 503 }
      );
    }
    const body = await req.json();
    const type = body?.type === "ecole" ? "ecole" : "livre";
    const baseUrl = resolveBaseUrl(req);
    const quote = await getCertificateSolQuote();

    // --- CAS 1 : EXAMEN DU LIVRE 3W, UN BITCOIN ---
    if (type === "livre") {
      const certificateId =
        typeof body?.certificateId === "string" && body.certificateId.trim()
          ? body.certificateId.trim()
          : generateCertificateId();
      const passToken =
        typeof body?.passToken === "string" ? body.passToken.trim() : "";
      const learnerName =
        typeof body?.learnerName === "string" ? body.learnerName.trim() : "";
      const walletAddress =
        typeof body?.walletAddress === "string"
          ? body.walletAddress.trim()
          : "";
      const learnerSignature =
        typeof body?.learnerSignature === "string"
          ? body.learnerSignature.trim()
          : "";
      const optionalEmail =
        typeof body?.email === "string" ? body.email.trim() : "";

      if (!learnerName || learnerName.length < 2) {
        return NextResponse.json(
          { error: "Veuillez indiquer votre nom complet pour le certificat." },
          { status: 400 }
        );
      }
      if (!isValidSolanaAddress(walletAddress)) {
        return NextResponse.json(
          { error: "Adresse de wallet Solana invalide." },
          { status: 400 }
        );
      }

      const signedPass = passToken ? verifySignedExamPass(passToken) : null;
      const storedPass = passToken
        ? await getExamPassByToken(passToken)
        : null;
      const pass = signedPass
        ? {
            token: passToken,
            walletAddress: signedPass.walletAddress,
            score: signedPass.score,
            totalQuestions: signedPass.totalQuestions,
            passedAt: signedPass.passedAt,
          }
        : storedPass;
      if (
        !pass ||
        pass.walletAddress !== walletAddress ||
        pass.score < EXAM_PASSING_SCORE ||
        pass.totalQuestions !== EXAM_QUESTION_LIMIT
      ) {
        return NextResponse.json(
          {
            error: `Réussite à l'examen requise : au moins ${EXAM_PASSING_SCORE} bonnes réponses sur ${EXAM_QUESTION_LIMIT} sont nécessaires avant d'établir le certificat. Repassez l'examen du livre, puis réessayez.`,
          },
          { status: 403 }
        );
      }

      if (optionalEmail && !isValidEmail(optionalEmail)) {
        return NextResponse.json(
          { error: "L'adresse e-mail facultative saisie est invalide." },
          { status: 400 }
        );
      }

      const platformKeypair = await getPlatformSignerKeypair();
      const trainerWalletAddress = platformKeypair.publicKey.toBase58();
      const examDate = pass.passedAt.slice(0, 10);

      const documentTitle = "Certificat — Examen du livre 3W, UN BITCOIN";
      const courseName = "Lecture et examen de 3W, UN BITCOIN";
      const organizationName = "Plateforme 3W";
      const trainerName = "AGODO Koffi Vergès";

      const canonicalMessage = buildCanonicalCertificateMessage({
        certificateId,
        type: "livre",
        documentTitle,
        learnerName,
        learnerWallet: walletAddress,
        courseName,
        organizationName,
        trainerName,
        trainerWallet: trainerWalletAddress,
        dateLabel: examDate,
        score: pass.score,
        totalQuestions: pass.totalQuestions,
      });

      const learnerSigValid = verifySolanaSignature({
        message: canonicalMessage,
        signatureBase58: learnerSignature,
        walletAddress,
      });

      if (!learnerSigValid) {
        return NextResponse.json(
          {
            error:
              "La signature numérique de l'apprenant est invalide. Signez le résumé du certificat avec votre wallet.",
          },
          { status: 400 }
        );
      }

      const platformSig = await signWithPlatformKey(canonicalMessage);
      const emailNormalized = optionalEmail
        ? normalizeEmail(optionalEmail)
        : undefined;

      const record: CertificateRecord = {
        id: certificateId,
        type: "livre",
        documentTitle,
        learnerName: learnerName.slice(0, 80),
        courseName,
        organizationName,
        trainerName,
        examDate,
        score: pass.score,
        totalQuestions: pass.totalQuestions,
        walletAddress,
        trainerWalletAddress: platformSig.walletAddress,
        payerRole: "apprenant",
        payerWalletAddress: walletAddress,
        signedMessage: canonicalMessage,
        trainerSignature: platformSig.signatureBase58,
        learnerSignature,
        emailNormalized,
        emailHash: emailNormalized ? hashEmail(emailNormalized) : undefined,
        emailMasked: emailNormalized ? maskEmail(emailNormalized) : undefined,
        paymentUsd: quote.amountUsd,
        paymentSol: quote.amountSol,
        paymentLamports: quote.lamports,
        treasuryAddress: quote.treasuryAddress,
        issuedAt: new Date().toISOString(),
        status: "pending",
      };

      await createOrUpdateCertificate(record);
      await markExamPassUsed(pass.token, record.id);

      const uploaded = await uploadCertificateToIrys(record, baseUrl);
      const finalRecord = await saveCertificateStorage({
        id: record.id,
        storage: uploaded.storage,
        imageTxId: uploaded.imageTxId,
        imageUri: uploaded.imageUri,
        metadataTxId: uploaded.metadataTxId,
        metadataUri: uploaded.metadataUri,
      });

      const chainTransaction = await buildBookIssueTransaction({
        learner: walletAddress,
        lamports: quote.lamports,
        score: pass.score,
        total: pass.totalQuestions,
        learnerName: finalRecord.learnerName,
        courseName,
        organizationName,
        trainerName,
        metadataUri: finalRecord.metadataUri || "",
        certificateId: finalRecord.id,
      });

      return NextResponse.json({
        certificate: toPublicCertificate(finalRecord),
        storage: finalRecord.storage,
        metadataUri: finalRecord.metadataUri,
        imageUri: finalRecord.imageUri,
        payment: quote,
        chain: {
          transaction: chainTransaction,
          certificateAddress: certificatePda(finalRecord.id).toBase58(),
        },
      });
    }

    // --- CAS 2 : CERTIFICAT D'ÉCOLE DU NUMÉRIQUE (après double signature) ---
    const certificateId =
      typeof body?.certificateId === "string" ? body.certificateId.trim() : "";
    if (!certificateId) {
      return NextResponse.json(
        { error: "Identifiant du certificat d'école manquant." },
        { status: 400 }
      );
    }

    const existing = await getCertificateById(certificateId);
    if (!existing || existing.type !== "ecole") {
      return NextResponse.json(
        { error: "Certificat d'école introuvable." },
        { status: 404 }
      );
    }
    if (existing.status === "minted") {
      return NextResponse.json(
        { error: "Ce certificat a déjà été émis sur Solana." },
        { status: 409 }
      );
    }
    if (!existing.trainerSignature || !existing.learnerSignature) {
      return NextResponse.json(
        {
          error:
            "Les deux signatures numériques (formateur et apprenant) sont obligatoires avant le paiement et l'émission.",
        },
        { status: 400 }
      );
    }

    // Recalcule et vérifie les deux signatures sur le résumé canonique
    const expectedMessage =
      existing.signedMessage ||
      buildCanonicalCertificateMessage({
        certificateId: existing.id,
        type: "ecole",
        documentTitle: existing.documentTitle,
        learnerName: existing.learnerName,
        learnerWallet: existing.walletAddress,
        courseName: existing.courseName,
        organizationName: existing.organizationName,
        trainerName: existing.trainerName,
        trainerWallet: existing.trainerWalletAddress,
        dateLabel: formatCertificateDateLabel(existing),
      });

    const trainerOk = verifySolanaSignature({
      message: expectedMessage,
      signatureBase58: existing.trainerSignature,
      walletAddress: existing.trainerWalletAddress,
    });
    const learnerOk = verifySolanaSignature({
      message: expectedMessage,
      signatureBase58: existing.learnerSignature,
      walletAddress: existing.walletAddress,
    });

    if (!trainerOk || !learnerOk) {
      return NextResponse.json(
        {
          error:
            "Une des deux signatures numériques (formateur ou apprenant) n'a pas pu être vérifiée.",
        },
        { status: 400 }
      );
    }

    existing.paymentUsd = quote.amountUsd;
    existing.paymentSol = quote.amountSol;
    existing.paymentLamports = quote.lamports;
    existing.treasuryAddress = quote.treasuryAddress;
    existing.status = "pending";
    await createOrUpdateCertificate(existing);

    const uploaded = await uploadCertificateToIrys(existing, baseUrl);
    const finalRecord = await saveCertificateStorage({
      id: existing.id,
      storage: uploaded.storage,
      imageTxId: uploaded.imageTxId,
      imageUri: uploaded.imageUri,
      metadataTxId: uploaded.metadataTxId,
      metadataUri: uploaded.metadataUri,
    });

    const chainTransaction = await buildSchoolPayTransaction({
      payer: finalRecord.payerWalletAddress,
      lamports: quote.lamports,
      certificateId: finalRecord.id,
    });

    return NextResponse.json({
      certificate: toPublicCertificate(finalRecord),
      storage: finalRecord.storage,
      metadataUri: finalRecord.metadataUri,
      imageUri: finalRecord.imageUri,
      payment: quote,
      chain: {
        transaction: chainTransaction,
        certificateAddress: certificatePda(finalRecord.id).toBase58(),
      },
    });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Impossible de préparer le certificat.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
