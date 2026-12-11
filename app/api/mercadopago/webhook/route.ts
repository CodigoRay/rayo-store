import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { isSupabaseConfigured, supabaseRequest } from "@/lib/supabase";

export const runtime = "nodejs";

function safeEqualHex(expected: string, received: string) {
  if (!/^[a-f0-9]+$/i.test(received)) return false;
  const a = Buffer.from(expected, "hex");
  const b = Buffer.from(received, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

function validSignature(signature: string, requestId: string, dataId: string, secret: string) {
  const parts = Object.fromEntries(signature.split(",").map((part) => part.trim().split("=", 2))) as Record<string, string>;
  const timestamp = parts.ts;
  const received = parts.v1;
  if (!timestamp || !received || !requestId || !dataId) return false;
  const manifest = `id:${dataId.toLowerCase()};request-id:${requestId};ts:${timestamp};`;
  const expected = createHmac("sha256", secret).update(manifest).digest("hex");
  return safeEqualHex(expected, received);
}

export async function POST(request: Request) {
  const secret = process.env.MERCADOPAGO_WEBHOOK_SECRET;
  const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (!secret || !accessToken || !isSupabaseConfigured()) {
    return NextResponse.json({ error: "Webhook no configurado." }, { status: 503 });
  }

  const url = new URL(request.url);
  const dataId = url.searchParams.get("data.id") ?? "";
  const type = url.searchParams.get("type") ?? "";
  if (type !== "order" || !dataId) return NextResponse.json({ received: true, ignored: true });
  const signature = request.headers.get("x-signature") ?? "";
  const requestId = request.headers.get("x-request-id") ?? "";
  if (!validSignature(signature, requestId, dataId, secret)) {
    return NextResponse.json({ error: "Firma de webhook inválida." }, { status: 401 });
  }

  try {
    const response = await fetch(`https://api.mercadopago.com/v1/orders/${encodeURIComponent(dataId)}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });
    if (!response.ok) return NextResponse.json({ error: "No se pudo consultar la orden en Mercado Pago." }, { status: 502 });
    const order = await response.json() as {
      id?: string;
      external_reference?: string;
      status?: string;
      status_detail?: string;
      total_amount?: string;
      total_paid_amount?: string;
      currency?: string;
    };
    if (!order.id || order.id !== dataId || !order.external_reference) {
      return NextResponse.json({ error: "La orden recibida no contiene referencias válidas." }, { status: 400 });
    }

    const localOrders = await supabaseRequest<Array<{ id: string; total_cop: number; status: string; mp_order_id: string | null }>>(
      `orders?select=id,total_cop,status,mp_order_id&external_reference=eq.${encodeURIComponent(order.external_reference)}&limit=1`
    );
    const localOrder = localOrders[0];
    if (!localOrder) return NextResponse.json({ error: "No existe un pedido local asociado a esta orden." }, { status: 404 });
    if (localOrder.mp_order_id && localOrder.mp_order_id !== order.id) {
      return NextResponse.json({ error: "La orden de Mercado Pago no coincide con el identificador guardado." }, { status: 409 });
    }

    const providerTotal = Number(order.total_amount);
    const paidTotal = Number(order.total_paid_amount ?? 0);
    if (
      order.currency !== "COP" ||
      !Number.isSafeInteger(providerTotal) ||
      providerTotal !== Number(localOrder.total_cop)
    ) {
      return NextResponse.json({ error: "El total o la moneda de Mercado Pago no coincide con el pedido." }, { status: 409 });
    }

    const paid =
      order.status === "processed" &&
      order.status_detail === "accredited" &&
      Math.round(paidTotal) === Number(localOrder.total_cop);
    const releasedStatuses = ["canceled", "cancelled", "expired", "failed"];
    const settledStatuses = ["refunded", "partially_refunded", "charged_back"];
    const mustRelease = releasedStatuses.includes(order.status ?? "");
    const mustCommit = paid || settledStatuses.includes(order.status ?? "");
    const nextStatus =
      order.status === "processed" && paid
        ? "paid"
        : order.status === "expired"
          ? "expired"
          : order.status === "failed"
            ? "payment_failed"
            : order.status === "canceled" || order.status === "cancelled"
              ? "cancelled"
              : order.status === "refunded"
                ? "refunded"
                : order.status === "partially_refunded"
                  ? "partially_refunded"
                  : order.status === "charged_back"
                    ? "charged_back"
                    : "payment_processing";

    if (mustCommit && localOrder.status !== "paid") {
      const committed = await supabaseRequest<boolean>("rpc/commit_rayo_order_inventory", {
        method: "POST",
        body: JSON.stringify({ p_order_id: localOrder.id }),
      });
      if (!committed) {
        return NextResponse.json({ error: "La reserva de inventario ya no está activa; el pedido necesita conciliación manual." }, { status: 409 });
      }
    } else if (mustRelease && localOrder.status !== "paid") {
      await supabaseRequest<boolean>("rpc/release_rayo_order_inventory", {
        method: "POST",
        body: JSON.stringify({ p_order_id: localOrder.id }),
      });
    }

    await supabaseRequest(`orders?id=eq.${encodeURIComponent(localOrder.id)}`, {
      method: "PATCH",
      body: JSON.stringify({
        mp_order_id: order.id,
        status: nextStatus,
        payment_status_detail: order.status_detail ?? order.status ?? "unknown",
        total_paid_cop: Number.isFinite(paidTotal) ? Math.round(paidTotal) : 0,
        updated_at: new Date().toISOString(),
      }),
      prefer: "return=minimal",
    });
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Mercado Pago webhook error", error);
    return NextResponse.json({ error: "Error procesando notificación." }, { status: 500 });
  }
}
