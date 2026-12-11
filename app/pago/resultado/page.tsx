import Link from "next/link";
import { BadgeCheck, Clock3, RotateCcw, XCircle } from "lucide-react";
import { isSupabaseConfigured, supabaseRequest } from "@/lib/supabase";
import { formatCop } from "@/lib/format";
import ClearCartButton from "./clear-cart-button";

type Props = { searchParams: Promise<{ external_reference?: string }> };
type OrderSummary = { external_reference: string; status: string; total_cop: number; created_at: string };

export const dynamic = "force-dynamic";

export default async function PaymentResultPage({ searchParams }: Props) {
  const { external_reference = "" } = await searchParams;
  let order: OrderSummary | undefined;
  let lookupFailed = false;

  if (/^RAYO-[a-f0-9]{24}$/i.test(external_reference) && isSupabaseConfigured()) {
    try {
      const rows = await supabaseRequest<OrderSummary[]>(
        `orders?select=external_reference,status,total_cop,created_at&external_reference=eq.${encodeURIComponent(external_reference)}&limit=1`
      );
      order = rows[0];
    } catch (error) {
      lookupFailed = true;
      console.error("Payment result lookup failed", error);
    }
  }

  const status = order?.status ?? "unknown";
  const paid = status === "paid";
  const refunded = status === "refunded";
  const partiallyRefunded = status === "partially_refunded";
  const chargedBack = status === "charged_back";
  const failed = ["cancelled", "expired", "payment_failed", "payment_setup_failed"].includes(status);
  const pending = ["pending_payment", "payment_processing", "payment_initializing"].includes(status);
  const title = paid
    ? "Pago confirmado."
    : refunded
      ? "Pedido reembolsado."
      : partiallyRefunded
        ? "Reembolso parcial registrado."
        : chargedBack
          ? "Pedido con contracargo."
          : failed
            ? "El pago no se completó."
            : pending
              ? "Tu pago está en proceso."
              : lookupFailed
                ? "Estamos verificando tu pedido."
                : "No encontramos el pedido.";

  const message = paid
    ? "Mercado Pago confirmó el pago y Rayo Store registró el pedido."
    : refunded
      ? "Mercado Pago notificó que el pago fue reembolsado. Contacta a soporte si necesitas más información."
      : partiallyRefunded
        ? "Mercado Pago notificó un reembolso parcial. Conserva esta referencia para cualquier consulta."
        : chargedBack
          ? "Mercado Pago notificó un contracargo. El equipo debe revisar el caso y su documentación."
          : failed
            ? "No se confirmó un pago para este pedido. Puedes volver al catálogo e intentarlo de nuevo."
            : pending
              ? "La confirmación definitiva depende de la notificación firmada de Mercado Pago. No uses la redirección del navegador como comprobante de pago."
              : "Comprueba que abriste el enlace de retorno del pedido correcto. Si el pedido es reciente, vuelve a consultar más tarde.";

  return (
    <main className="payment-result-page">
      <span className="payment-result-icon">
        {paid ? <BadgeCheck size={32}/> : failed ? <XCircle size={32}/> : refunded || partiallyRefunded || chargedBack ? <RotateCcw size={32}/> : <Clock3 size={32}/>}
      </span>
      <div className="section-kicker">RAYO STORE / ESTADO DE PAGO</div>
      <h1>{title}</h1>
      <p>{message}</p>
      {order && (
        <div className="payment-result-summary">
          <span>Referencia: <code>{order.external_reference}</code></span>
          <strong>Total del pedido: {formatCop(Number(order.total_cop))}</strong>
          <small>Creado: {new Date(order.created_at).toLocaleString("es-CO")}</small>
        </div>
      )}
      {paid && <ClearCartButton/>}
      <Link href="/catalogo" className={paid ? "payment-result-link" : "button button-primary"}>Volver a Rayo Store</Link>
    </main>
  );
}
