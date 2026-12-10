import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { ADMIN_COOKIE_NAME, createAdminSessionValue, hasAdminSecret, isAdminRequest } from "@/lib/admin-auth";

export async function GET() {
  return NextResponse.json({ authenticated: await isAdminRequest() });
}

export async function POST(request: Request) {
  if (!hasAdminSecret()) return NextResponse.json({ error: "Configura RAYO_ADMIN_TOKEN con al menos 32 caracteres en el servidor." }, { status: 503 });
  const body = await request.json().catch(() => ({})) as { token?: unknown };
  const expected = process.env.RAYO_ADMIN_TOKEN ?? "";
  const received = typeof body.token === "string" ? body.token : "";
  const a = Buffer.from(expected);
  const b = Buffer.from(received);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return NextResponse.json({ error: "Credencial administrativa incorrecta." }, { status: 401 });

  const session = createAdminSessionValue();
  const response = NextResponse.json({ authenticated: true });
  response.cookies.set(ADMIN_COOKIE_NAME, session.value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: session.maxAge,
  });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set(ADMIN_COOKIE_NAME, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 0 });
  return response;
}
