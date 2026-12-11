import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getProducts } from "@/lib/catalog";
import { asTrimmedString, isValidEmail } from "@/lib/format";
import { isSupabaseConfigured, supabaseRequest } from "@/lib/supabase";

export const runtime = "nodejs";

type CheckoutItem = { sku?: unknown; quantity?: unknown };
type Body = {
  items?: CheckoutItem[];
  customer?: { name?: unknown; email?: unknown; phone?: unknown };
  shipping?: { method?: unknown; city?: unknown; address?: unknown };
};

export async function POST(request: Request) {
  let reservedOrderId: string | null = null;
  try {
    if (!isSupabaseConfigured()) return NextResponse.json({ error: "El almacenamiento de pedidos aún no está configurado. Falta conectar Supabase." }, { status: 503 });
    const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
    const siteUrl = process.env.RAYO_SITE_URL;
    if (!accessToken || !siteUrl || !siteUrl.startsWith("https://")) {
      return NextResponse.json({ error: "El checkout está preparado, pero faltan las credenciales de Mercado Pago o la URL HTTPS pública." }, { status: 503 });
    }

    const idempotencyKey = request.headers.get("Idempotency-Key") ?? "";
    if (!/^[a-zA-Z0-9-]{16,128}$/.test(idempotencyKey)) return NextResponse.json({ error: "La clave de idempotencia no es válida. Recarga el checkout e inténtalo de nuevo." }, { status: 400 });

    const body = await request.json() as Body;
    if (!Array.isArray(body.items) || body.items.length < 1 || body.items.length > 30) {
      return NextResponse.json({ error: "El pedido debe contener entre 1 y 30 productos." }, { status: 400 });
    }

    const customer = {
      name: asTrimmedString(body.customer?.name, 100),
      email: asTrimmedString(body.customer?.email, 128).toLowerCase(),
      phone: asTrimmedString(body.customer?.phone, 24),
    };
    if (customer.name.length < 3 || !isValidEmail(customer.email) || customer.phone.length < 7) {
      return NextResponse.json({ error: "Revisa tu nombre, correo y teléfono." }, { status: 400 });
    }

    const shippingMethod = body.shipping?.method === "pickup" ? "pickup" : "delivery";
    let shippingCop = 0;
    if (shippingMethod === "pickup") {
      const pickupAddress = process.env.RAYO_PICKUP_ADDRESS?.trim() ?? "";
      if (process.env.RAYO_PICKUP_ENABLED !== "true" || pickupAddress.length < 8) return NextResponse.json({ error: "La recogida no está habilitada con una dirección real. Selecciona envío nacional." }, { status: 400 });
    } else {
      const configuredShipping = process.env.RAYO_FLAT_SHIPPING_COP;
      if (!configuredShipping || !/^\d+$/.test(configuredShipping)) {
        return NextResponse.json({ error: "El envío nacional aún no tiene tarifa configurada. Contacta a Rayo Store para completar tu compra." }, { status: 503 });
      }
      shippingCop = Number(configuredShipping);
      if (!Number.isSafeInteger(shippingCop) || shippingCop < 0) return NextResponse.json({ error: "La tarifa de envío configurada no es válida." }, { status: 500 });
    }

    const city = asTrimmedString(body.shipping?.city, 100);
    const address = asTrimmedString(body.shipping?.address, 220);
    if (shippingMethod === "delivery" && (city.length < 2 || address.length < 8)) {
      return NextResponse.json({ error: "Indica una ciudad y una dirección completa para el envío." }, { status: 400 });
    }

    const catalog = await getProducts();
    const normalizedItems: Array<{ sku: string; title: string; quantity: number; unit_price: number; slug: string; image_url: string }> = [];
    for (const item of body.items) {
      const sku = asTrimmedString(item.sku, 64);
      const quantity = Number(item.quantity);
      if (!sku || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
        return NextResponse.json({ error: "Uno de los productos o cantidades del pedido no es válido." }, { status: 400 });
      }
      const product = catalog.find((entry) => entry.sku === sku);
      if (!product || product.isDemo) return NextResponse.json({ error: "Tu pedido incluye un producto de demostración o que ya no existe en el catálogo." }, { status: 409 });
      if (product.stock < quantity) return NextResponse.json({ error: `No hay unidades suficientes de ${product.title}.` }, { status: 409 });
      const duplicate = normalizedItems.find((entry) => entry.sku === sku);
      if (duplicate) {
        if (product.stock < duplicate.quantity + quantity) {
          return NextResponse.json({ error: `No hay unidades suficientes de ${product.title} para esa cantidad.` }, { status: 409 });
        }
        duplicate.quantity += quantity;
      } else {
        normalizedItems.push({ sku, title: product.title, quantity, unit_price: product.priceCop, slug: product.slug, image_url: product.imageUrl });
      }
    }

    const subtotalCop = normalizedItems.reduce((sum, item) => sum + item.unit_price * item.quantity, 0);
    const totalCop = subtotalCop + shippingCop;
    if (!Number.isSafeInteger(totalCop) || totalCop <= 0) return NextResponse.json({ error: "El total del pedido no es válido." }, { status: 400 });

    const existing = await supabaseRequest<Array<{ id: string; checkout_url: string | null; external_reference: string; status: string }>>(
      `orders?select=id,checkout_url,external_reference,status&idempotency_key=eq.${encodeURIComponent(idempotencyKey)}&limit=1`
    );
    if (existing[0]?.checkout_url) return NextResponse.json({ checkoutUrl: existing[0].checkout_url, externalReference: existing[0].external_reference });
    if (existing[0]) return NextResponse.json({ error: "Este intento de pago ya fue registrado y se está procesando. No repitas el pedido." }, { status: 409 });

    const externalReference = `RAYO-${randomUUID().replace(/-/g, "").slice(0, 24)}`;
    const orderItems = normalizedItems.map(({ sku, title, quantity, unit_price, slug }) => ({
      sku,
      title,
      quantity,
      unit_price_cop: unit_price,
      slug,
    }));
    let order: { id: string };
    try {
      order = await supabaseRequest<{ id: string }>("rpc/create_rayo_order_with_inventory", {
        method: "POST",
        body: JSON.stringify({
          p_order: {
            external_reference: externalReference,
            idempotency_key: idempotencyKey,
            buyer_name: customer.name,
            buyer_email: customer.email,
            buyer_phone: customer.phone,
            shipping_method: shippingMethod,
            shipping_address: shippingMethod === "pickup" ? { pickup_location: process.env.RAYO_PICKUP_ADDRESS?.trim() } : { city, address },
            subtotal_cop: subtotalCop,
            shipping_cop: shippingCop,
            total_cop: totalCop,
            items: orderItems,
          },
          p_items: normalizedItems.map(({ sku, quantity, unit_price }) => ({
            sku,
            quantity,
            unit_price_cop: unit_price,
          })),
        }),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      if (message.includes("PRODUCT_PRICE_CHANGED")) {
        return NextResponse.json({ error: "El precio de uno de los productos cambió mientras preparábamos el pedido. Actualiza el catálogo e inténtalo de nuevo." }, { status: 409 });
      }
      if (message.includes("STOCK_UNAVAILABLE")) {
        return NextResponse.json({ error: "Uno de los productos acaba de quedarse sin unidades suficientes. Actualiza la bolsa e inténtalo de nuevo." }, { status: 409 });
      }
      if (message.includes("duplicate key") || message.includes("unique constraint")) {
        return NextResponse.json({ error: "Este intento de pedido ya se registró. Revisa tu bolsa antes de volver a intentarlo." }, { status: 409 });
      }
      throw error;
    }
    if (!order?.id) throw new Error("Supabase no devolvió el identificador del pedido reservado.");
    reservedOrderId = order.id;

    const origin = siteUrl.replace(/\/$/, "");
    const mpResponse = await fetch("https://api.mercadopago.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        "X-Idempotency-Key": idempotencyKey,
      },
      body: JSON.stringify({
        type: "online",
        processing_mode: "manual",
        capture_mode: "automatic_async",
        total_amount: String(totalCop),
        external_reference: externalReference,
        description: `Pedido Rayo Store ${externalReference}`,
        payer: {
          email: customer.email,
          first_name: customer.name.split(/\s+/)[0] ?? customer.name,
          last_name: customer.name.split(/\s+/).slice(1).join(" ") || undefined,
        },
        expiration_time: "PT30M",
        items: [
          ...normalizedItems.map((item) => ({
            title: item.title,
            description: `Producto ${item.sku} de Rayo Store`,
            quantity: item.quantity,
            unit_price: String(item.unit_price),
            external_code: item.sku,
          })),
          ...(shippingCop > 0 ? [{
            title: "Envío nacional",
            description: "Costo de entrega del pedido Rayo Store",
            quantity: 1,
            unit_price: String(shippingCop),
            external_code: "RAYO-SHIPPING",
          }] : []),
        ],
        config: {
          online: {
            success_url: `${origin}/pago/resultado?status=success&external_reference=${externalReference}`,
            pending_url: `${origin}/pago/resultado?status=pending&external_reference=${externalReference}`,
            failure_url: `${origin}/pago/resultado?status=failure&external_reference=${externalReference}`,
            auto_return: "approved",
          },
        },
      }),
      cache: "no-store",
    });

    const mpPayload = await mpResponse.json().catch(() => ({})) as { id?: string; checkout_url?: string; message?: string };
    if (!mpResponse.ok || !mpPayload.id || !mpPayload.checkout_url) {
      await supabaseRequest("rpc/release_rayo_order_inventory", {
        method: "POST",
        body: JSON.stringify({ p_order_id: order.id }),
      }).catch((releaseError) => console.error("Could not release failed checkout inventory", releaseError));
      reservedOrderId = null;
      await supabaseRequest(`orders?id=eq.${encodeURIComponent(order.id)}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "payment_setup_failed" }),
        prefer: "return=minimal",
      }).catch((updateError) => console.error("Could not mark failed checkout", updateError));
      console.error("Mercado Pago order creation failed", mpResponse.status, mpPayload.message ?? "No provider message");
      return NextResponse.json({ error: "Mercado Pago no pudo crear el enlace de pago. No se ha cobrado nada; inténtalo de nuevo o contacta a soporte." }, { status: 502 });
    }

    await supabaseRequest(`orders?id=eq.${encodeURIComponent(order.id)}`, {
      method: "PATCH",
      body: JSON.stringify({ mp_order_id: mpPayload.id, checkout_url: mpPayload.checkout_url, status: "pending_payment" }),
      prefer: "return=minimal",
    });
    reservedOrderId = null;

    return NextResponse.json({ checkoutUrl: mpPayload.checkout_url, externalReference });
  } catch (error) {
    if (reservedOrderId) {
      await supabaseRequest("rpc/release_rayo_order_inventory", {
        method: "POST",
        body: JSON.stringify({ p_order_id: reservedOrderId }),
      }).catch((releaseError) => console.error("Could not release inventory after checkout exception", releaseError));
      await supabaseRequest(`orders?id=eq.${encodeURIComponent(reservedOrderId)}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "payment_setup_failed", updated_at: new Date().toISOString() }),
        prefer: "return=minimal",
      }).catch((updateError) => console.error("Could not mark checkout exception", updateError));
    }
    console.error("Checkout error", error);
    return NextResponse.json({ error: "No fue posible preparar el checkout. No se completó el pago; inténtalo de nuevo o contacta a soporte." }, { status: 500 });
  }
}
