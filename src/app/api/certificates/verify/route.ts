import { NextRequest, NextResponse } from "next/server";
import {
  getCertificateById,
  listRecentPublicCertificates,
  toPublicCertificate,
} from "@/lib/certificates-store";
import { verifySolanaSignature } from "@/lib/signature-utils";
import { buildStandaloneQrSvg } from "@/lib/qr-svg";
import { listRecentCertificatesFromChain } from "@/lib/certificate-chain";
import {
  CERT_STATUS_ISSUED,
  CERT_STATUS_REVOKED,
  certificatePda,
  devnetConnection,
  fetchCertificateAccount,
  type CertificateAccount,
} from "@/lib/w3-cert";
import { resolveRequestBaseUrl } from "@/lib/app-url";

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id")?.trim();
  const recentOnly = req.nextUrl.searchParams.get("recent") === "true";

  if (recentOnly && !id) {
    const [stored, chained] = await Promise.all([
      listRecentPublicCertificates(6).catch(() => []),
      listRecentCertificatesFromChain(6).catch(() => []),
    ]);
    const byId = new Map<string, (typeof stored)[number]>();
    for (const record of [...chained, ...stored]) {
      byId.set(record.id.toUpperCase(), record);
    }
    return NextResponse.json({
      certificates: [...byId.values()].map(toPublicCertificate),
    });
  }

  if (!id) {
    return NextResponse.json(
      { error: "Veuillez saisir un identifiant de certificat (ex. CERT-2026-XXXXXX)." },
      { status: 400 }
    );
  }

  const record = await getCertificateById(id);
  const onChain = await fetchCertificateAccount(devnetConnection(), id).catch(
    () => null
  );
  const chainPublic =
    onChain &&
    (onChain.status === CERT_STATUS_ISSUED ||
      onChain.status === CERT_STATUS_REVOKED);
  if (
    !chainPublic &&
    (!record || (record.status !== "minted" && record.status !== "revoked"))
  ) {
    return NextResponse.json(
      {
        error:
          "Introuvable",
      },
      { status: 404 }
    );
  }

  const publicCertificate = record
    ? toPublicCertificate(record)
    : certificateFromChain(id, onChain!);
  if (onChain && chainPublic) {
    publicCertificate.learnerName = onChain.learnerName;
    publicCertificate.courseName = onChain.courseName;
    publicCertificate.organizationName = onChain.organizationName;
    publicCertificate.trainerName = onChain.trainerName;
    publicCertificate.walletAddress = onChain.learner;
    publicCertificate.trainerWalletAddress = onChain.trainer;
    publicCertificate.payerWalletAddress = onChain.payer;
    publicCertificate.payerRole =
      onChain.payer === onChain.learner ? "apprenant" : "ecole";
    publicCertificate.assetAddress = certificatePda(id).toBase58();
    publicCertificate.status =
      onChain.status === CERT_STATUS_REVOKED ? "revoked" : "minted";
    if (onChain.kind === "livre") {
      publicCertificate.score = onChain.score;
      publicCertificate.totalQuestions = onChain.total;
    }
    if (!publicCertificate.issuedAt) publicCertificate.issuedAt = onChain.issuedAt;
  }

  const trainerSignatureVerified = Boolean(
    record?.signedMessage &&
      record.trainerSignature &&
      verifySolanaSignature({
        message: record.signedMessage,
        signatureBase58: record.trainerSignature,
        walletAddress: record.trainerWalletAddress,
      })
  );

  const learnerSignatureVerified = Boolean(
    record?.signedMessage &&
      record.learnerSignature &&
      verifySolanaSignature({
        message: record.signedMessage,
        signatureBase58: record.learnerSignature,
        walletAddress: record.walletAddress,
      })
  );

  const baseUrl = resolveRequestBaseUrl(req);
  const verifyUrl = `${baseUrl}/verifier?id=${encodeURIComponent(publicCertificate.id)}`;
  const qrSvg = buildStandaloneQrSvg(verifyUrl, 160);
  const revoked = publicCertificate.status === "revoked";

  return NextResponse.json({
    certificate: publicCertificate,
    verification: {
      valid: !revoked,
      revoked,
      revokedAt: publicCertificate.revokedAt ?? null,
      revokedReason: publicCertificate.revokedReason ?? null,
      trainerSignatureVerified,
      learnerSignatureVerified,
      onChain: Boolean(chainPublic),
      verifyUrl,
      qrSvg,
    },
  });
}

function certificateFromChain(id: string, account: CertificateAccount) {
  const livre = account.kind === "livre";
  return {
    id,
    type: account.kind,
    documentTitle: livre
      ? "Certificat — Examen du livre 3W, UN BITCOIN"
      : "Certificat de fin de formation",
    learnerName: account.learnerName,
    courseName: account.courseName,
    organizationName: account.organizationName,
    trainerName: account.trainerName,
    dateLabel: account.issuedAt.slice(0, 10),
    score: livre ? account.score : undefined,
    totalQuestions: livre ? account.total : undefined,
    walletAddress: account.learner,
    trainerWalletAddress: account.trainer,
    payerRole: account.payer === account.learner ? "apprenant" as const : "ecole" as const,
    payerWalletAddress: account.payer,
    paymentUsd: 5,
    issuedAt: account.issuedAt,
    revokedAt: account.status === CERT_STATUS_REVOKED ? account.issuedAt : undefined,
    revokedReason: undefined as string | undefined,
    status: account.status === CERT_STATUS_REVOKED ? "revoked" as const : "minted" as const,
    assetAddress: certificatePda(id).toBase58(),
    metadataUri: account.metadataUri || undefined,
  };
}
