import { NextRequest, NextResponse } from "next/server";
import {
  isValidEmail,
  saveEnterpriseConsultation,
} from "@/lib/certificates-store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const companyName =
      typeof body?.companyName === "string" ? body.companyName.trim() : "";
    const activity =
      typeof body?.activity === "string" ? body.activity.trim() : "";
    const whoPays =
      typeof body?.whoPays === "string" ? body.whoPays.trim() : "";
    const needRaw = body?.needType;
    const needType =
      needRaw === "paiement" ||
      needRaw === "reserve" ||
      needRaw === "emprunt" ||
      needRaw === "mixte"
        ? needRaw
        : "paiement";
    const details =
      typeof body?.details === "string" ? body.details.trim().slice(0, 1200) : "";
    const contactEmail =
      typeof body?.contactEmail === "string" ? body.contactEmail.trim() : "";
    const walletAddress =
      typeof body?.walletAddress === "string" ? body.walletAddress.trim() : "";

    if (!companyName || !activity || !whoPays) {
      return NextResponse.json(
        {
          error:
            "Précisez le nom de l'entreprise, ce qu'elle vend et qui paie (avant la séance).",
        },
        { status: 400 }
      );
    }

    if (contactEmail && !isValidEmail(contactEmail)) {
      return NextResponse.json(
        { error: "Adresse e-mail de contact invalide." },
        { status: 400 }
      );
    }

    const saved = await saveEnterpriseConsultation({
      companyName: companyName.slice(0, 100),
      activity: activity.slice(0, 240),
      whoPays: whoPays.slice(0, 240),
      needType,
      details,
      contactEmail: contactEmail || undefined,
      walletAddress: walletAddress || undefined,
    });

    return NextResponse.json({
      consultation: {
        id: saved.id,
        companyName: saved.companyName,
        needType: saved.needType,
        createdAt: saved.createdAt,
      },
    });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Impossible d'enregistrer votre demande de séance.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
