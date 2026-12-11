import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { isSupabaseConfigured, supabaseRequest } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type LocalOrder = {
  id: string;
  external_reference: string;
  mp_order_id: string | null;
  total_cop: number;
  status: string;
};

function validCronRequest(request: Request) {
  const secret = process.env.RAYO_CRON_SECRET;
  const received = request.headers.get("authorization") ?? "";
  if (!secret || secret.length < 32 || !received.startsWith("Bearer ")) return false;
  const token = received.slice(7);
  const a = Buffer.from(secret);
  const b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function GET(request: Request) {
  if (!validCronRequest(request)) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }
  const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (!accessToken || !isSupabaseConfigured()) {
    return NextResponse.json({ error: "El reconciliador no está configurado." }, { status: 503 });
  }

  const cutoff = new Date(Date.now() - 45 * 60 * 1000).toISOString();
  try {
    const orders = await supabaseRequest<LocalOrder[]>(
      `orders?select=id,external_reference,mp_order_id,total_cop,status&inventory_state=eq.reserved&status=in.(payment_initializing,pending_payment,payment_processing)&created_at=lt.${encodeURIComponent(cutoff)}&order=created_at.asc&limit=100`
    );

    const summary = { checked: orders.length, paid: 0, released: 0, unchanged: 0, errors: 0 };
    for (const local of orders) {
      try {
        if (!local.mp_order_id) {
          await supabaseRequest("rpc/release_rayo_order_inventory", {
            method: "POST",
            body: JSON.stringify({ p_order_id: local.id }),
          });
          await supabaseRequest(`orders?id=eq.${encodeURIComponent(local.id)}`, {
            method: "PATCH",
            body: JSON.stringify({ status: "payment_setup_failed", updated_at: new Date().toISOString() }),
            prefer: "return=minimal",
          });
          summary.released += 1;
          continue;
        }

        const response = await fetch(`https://api.mercadopago.com/v1/orders/${encodeURIComponent(local.mp_order_id)}`, {
          headers: { Authorization: `Bearer ${accessToken}` },
          cache: "no-store",
        });
        if (!response.ok) throw new Error(`Mercado Pago respondió HTTP ${response.status}`);
        const provider = await response.json() as {
          id?: string;
          external_reference?: string;
          status?: string;
          status_detail?: string;
          total_amount?: string;
          total_paid_amount?: string;
          currency?: string;
        };

        const providerTotal = Number(provider.total_amount);
        if (
          provider.id !== local.mp_order_id ||
          provider.external_reference !== local.external_reference ||
          provider.currency !== "COP" ||
          !Number.isSafeInteger(providerTotal) ||
          providerTotal !== Number(local.total_cop)
        ) {
          throw new Error("La orden del proveedor no coincide con la referencia, moneda o total local.");
        }

        const paidTotal = Number(provider.total_paid_amount ?? 0);
        const isPaid = provider.status === "processed" &&
          provider.status_detail === "accredited" &&
          Math.round(paidTotal) === Number(local.total_cop);

        const releases = ["canceled", "cancelled", "expired", "failed"];
        const commits = ["refunded", "partially_refunded", "charged_back"];
        const shouldRelease = releases.includes(provider.status ?? "");
        const shouldCommit = isPaid || commits.includes(provider.status ?? "");

        let nextStatus = "payment_processing";
        if (isPaid) nextStatus = "paid";
        else if (provider.status === "expired") nextStatus = "expired";
        else if (provider.status === "failed") nextStatus = "payment_failed";
        else if (provider.status === "canceled" || provider.status === "cancelled") nextStatus = "cancelled";
        else if (provider.status === "refunded") nextStatus = "refunded";
        else if (provider.status === "partially_refunded") nextStatus = "partially_refunded";
        else if (provider.status === "charged_back") nextStatus = "charged_back";

        if (shouldCommit) {
          const ok = await supabaseRequest<boolean>("rpc/commit_rayo_order_inventory", {
            method: "POST",
            body: JSON.stringify({ p_order_id: local.id }),
          });
          if (!ok) throw new Error("No se pudo comprometer la reserva de inventario.");
        } else if (shouldRelease) {
          await supabaseRequest("rpc/release_rayo_order_inventory", {
            method: "POST",
            body: JSON.stringify({ p_order_id: local.id }),
          });
        } else {
          summary.unchanged += 1;
          continue;
        }

        await supabaseRequest(`orders?id=eq.${encodeURIComponent(local.id)}`, {
          method: "PATCH",
          body: JSON.stringify({
            status: nextStatus,
            payment_status_detail: provider.status_detail ?? provider.status ?? "unknown",
            total_paid_cop: Number.isFinite(paidTotal) ? Math.round(paidTotal) : 0,
            updated_at: new Date().toISOString(),
          }),
          prefer: "return=minimal",
        });

        if (isPaid) summary.paid += 1;
        else if (shouldRelease) summary.released += 1;
        else summary.unchanged += 1;
      } catch (error) {
        summary.errors += 1;
        console.error("Order reconciliation failed", local.external_reference, error);
      }
    }

    return NextResponse.json({ ok: true, ...summary });
  } catch (error) {
    console.error("Rayo Store order reconciliation failed", error);
    return NextResponse.json({ error: "No se pudieron reconciliar los pedidos." }, { status: 500 });
  }
}
