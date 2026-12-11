import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { supabaseRequest } from "@/lib/supabase";

const ALLOWED_STATUSES = ["received", "reviewing", "quoted", "closed"] as const;

export async function GET() {
  if (!(await isAdminRequest())) return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  try {
    const requests = await supabaseRequest<Record<string, unknown>[]>(
      "trade_in_requests?select=id,customer_name,email,phone,city,device_brand,device_model,device_storage,device_condition,notes,status,created_at&order=created_at.desc&limit=100"
    );
    return NextResponse.json({ requests });
  } catch (error) {
    console.error("Admin trade-in list error", error);
    return NextResponse.json({ error: "No se pudieron consultar las solicitudes de retoma." }, { status: 503 });
  }
}

export async function PATCH(request: Request) {
  if (!(await isAdminRequest())) return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  try {
    const body = await request.json() as { id?: unknown; status?: unknown };
    const id = typeof body.id === "string" ? body.id : "";
    const status = typeof body.status === "string" ? body.status : "";
    if (!/^[0-9a-f-]{36}$/i.test(id) || !ALLOWED_STATUSES.includes(status as typeof ALLOWED_STATUSES[number])) {
      return NextResponse.json({ error: "Identificador o estado de retoma no válido." }, { status: 400 });
    }
    await supabaseRequest(`trade_in_requests?id=eq.${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
      prefer: "return=minimal",
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Admin trade-in update error", error);
    return NextResponse.json({ error: "No se pudo actualizar la solicitud de retoma." }, { status: 500 });
  }
}
