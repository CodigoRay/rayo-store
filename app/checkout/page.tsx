import type { Metadata } from "next";
import { connection } from "next/server";
import { getProducts } from "@/lib/catalog";
import CheckoutForm from "./checkout-form";

export const metadata: Metadata = { title: "Checkout seguro" };

export default async function CheckoutPage() {
  await connection();
  const rawShipping = process.env.RAYO_FLAT_SHIPPING_COP ?? "";
  const parsedShipping = /^\d+$/.test(rawShipping) ? Number(rawShipping) : Number.NaN;
  const shippingFeeCop = Number.isSafeInteger(parsedShipping) && parsedShipping >= 0 ? parsedShipping : null;
  const pickupAddress = process.env.RAYO_PICKUP_ADDRESS?.trim() ?? "";
  const pickupEnabled = process.env.RAYO_PICKUP_ENABLED === "true" && pickupAddress.length >= 8;

  return (
    <main className="page-main">
      <div className="page-hero compact">
        <div className="section-kicker">RAYO STORE / CHECKOUT</div>
        <h1>Datos de <em>entrega.</em></h1>
        <p>Completa la información para preparar tu pedido.</p>
      </div>
      <div className="section-shell checkout-page">
        <CheckoutForm
          products={await getProducts()}
          shippingFeeCop={shippingFeeCop}
          pickupEnabled={pickupEnabled}
          pickupAddress={pickupEnabled ? pickupAddress : ""}
        />
      </div>
    </main>
  );
}
