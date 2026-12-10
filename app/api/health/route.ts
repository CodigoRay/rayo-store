import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase";
export async function GET() {
  return NextResponse.json({
    status: "ok",
    app: "Rayo Store",
    configured: {
      database: isSupabaseConfigured(),
      mercadoPago: Boolean(process.env.MERCADOPAGO_ACCESS_TOKEN),
      mercadoPagoWebhook: Boolean(process.env.MERCADOPAGO_WEBHOOK_SECRET),
      admin: Boolean(process.env.RAYO_ADMIN_TOKEN && process.env.RAYO_ADMIN_TOKEN.length >= 32),
      publicUrl: Boolean(process.env.RAYO_SITE_URL),
      shipping: Boolean(process.env.RAYO_FLAT_SHIPPING_COP),
    },
  });
}
