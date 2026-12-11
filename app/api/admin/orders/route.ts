import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { supabaseRequest } from "@/lib/supabase";

export async function GET() {
  if (!(await isAdminRequest())) return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  try {
    const orders = await supabaseRequest<Record<string, unknown>[]>("orders?select=id,external_reference,status,buyer_name,buyer_email,buyer_phone,shipping_method,shipping_address,items,subtotal_cop,shipping_cop,total_cop,created_at,payment_status_detail&order=created_at.desc&limit=100");
    return NextResponse.json({ orders });
  } catch (error) {
    console.error("Admin order list error", error);
    return NextResponse.json({ error: "No se pudo consultar los pedidos." }, { status: 503 });
  }
}
