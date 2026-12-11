import { NextResponse } from "next/server";
import { asTrimmedString, isValidEmail } from "@/lib/format";
import { isSupabaseConfigured, supabaseRequest } from "@/lib/supabase";

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get("content-type") ?? "";
    let email = "";
    let consent = false;
    if (contentType.includes("application/json")) {
      const body = await request.json() as { email?: unknown; consent?: unknown };
      email = asTrimmedString(body.email, 160).toLowerCase();
      consent = body.consent === true;
    } else {
      const form = await request.formData();
      email = asTrimmedString(form.get("email"), 160).toLowerCase();
      consent = form.get("consent") === "true";
    }
    if (!isValidEmail(email)) return NextResponse.json({ error: "Ingresa un correo electrónico válido." }, { status: 400 });
    if (!consent) return NextResponse.json({ error: "Debes autorizar expresamente el envío de comunicaciones comerciales." }, { status: 400 });
    if (!isSupabaseConfigured()) return NextResponse.json({ error: "El registro de suscriptores aún no está configurado." }, { status: 503 });
    await supabaseRequest("newsletter_subscribers", {
      method: "POST",
      body: JSON.stringify({ email, consent: true }),
      prefer: "resolution=ignore-duplicates,return=minimal",
    });
    if (contentType.includes("application/json")) return NextResponse.json({ ok: true });
    return NextResponse.redirect(new URL("/?newsletter=success", request.url), 303);
  } catch (error) {
    console.error("Newsletter subscription error", error);
    return NextResponse.json({ error: "No fue posible registrar tu correo." }, { status: 500 });
  }
}
