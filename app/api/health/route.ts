import { NextResponse } from "next/server";
import { isSupabaseConfigured, supabaseRequest } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  let database: "connected" | "missing" | "unreachable" = "missing";
  if (isSupabaseConfigured()) {
    try {
      await supabaseRequest<Array<{ id: string }>>("products?select=id&limit=1");
      database = "connected";
    } catch (error) {
      database = "unreachable";
      console.error("Rayo Store health database check failed", error);
    }
  }

  const configured = {
    database,
    mercadoPago: Boolean(process.env.MERCADOPAGO_ACCESS_TOKEN),
    mercadoPagoWebhook: Boolean(process.env.MERCADOPAGO_WEBHOOK_SECRET),
    admin: Boolean(process.env.RAYO_ADMIN_TOKEN && process.env.RAYO_ADMIN_TOKEN.length >= 32),
    publicUrl: Boolean(process.env.RAYO_SITE_URL?.startsWith("https://")),
    shipping: Boolean(process.env.RAYO_FLAT_SHIPPING_COP && /^\d+$/.test(process.env.RAYO_FLAT_SHIPPING_COP)),
    orderReconciliation: Boolean(process.env.RAYO_CRON_SECRET && process.env.RAYO_CRON_SECRET.length >= 32),
    pickup: Boolean(process.env.RAYO_PICKUP_ENABLED === "true" && (process.env.RAYO_PICKUP_ADDRESS?.trim().length ?? 0) >= 8),
  };
  const ready = configured.database === "connected";
  return NextResponse.json({
    status: ready ? "ok" : "degraded",
    app: "Rayo Store",
    configured,
  }, { status: ready ? 200 : 503 });
}
