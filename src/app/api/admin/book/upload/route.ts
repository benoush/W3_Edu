import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { saveBookPdf } from "@/lib/book-store";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Accès réservé à l’administration." }, { status: 401 });
  }

  try {
    const form = await req.formData();
    const file = form.get("pdf");
    if (!file || typeof file === "string" || typeof file.arrayBuffer !== "function") {
      return NextResponse.json({ error: "Aucun PDF envoyé." }, { status: 400 });
    }
    const info = await saveBookPdf(file);
    return NextResponse.json({ book: info });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Envoi impossible." },
      { status: 400 }
    );
  }
}
