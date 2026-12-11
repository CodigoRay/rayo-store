"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { LockKeyhole, ShieldCheck } from "lucide-react";
import type { Product } from "@/lib/catalog-shared";
import { formatCop } from "@/lib/format";
import { useCart } from "@/app/components/cart-provider";

export default function CheckoutForm({ products, shippingFeeCop, pickupEnabled, pickupAddress }: { products: Product[]; shippingFeeCop: number | null; pickupEnabled: boolean; pickupAddress: string }) {
  const { lines, ready } = useCart();
  const [name,setName]=useState("");
  const [email,setEmail]=useState("");
  const [phone,setPhone]=useState("");
  const [city,setCity]=useState("");
  const [address,setAddress]=useState("");
  const [shipping,setShipping]=useState("delivery");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [accepted,setAccepted]=useState(false);
  const items=useMemo(()=>lines.map((line)=>({line,product:products.find((product)=>product.slug===line.slug)})).filter((item):item is {line:typeof lines[number];product:Product}=>Boolean(item.product)),[lines,products]);
  const subtotal=items.reduce((sum,item)=>sum+item.product.priceCop*item.line.quantity,0);
  const hasDemo=items.some((item)=>item.product.isDemo);
  const hasUnavailable=items.some((item)=>!item.product.isDemo && item.product.stock<item.line.quantity);
  const shippingConfigured = shipping === "pickup" ? pickupEnabled : shippingFeeCop !== null;
  const shippingAmount = shipping === "pickup" ? 0 : shippingFeeCop ?? 0;
  const estimatedTotal = subtotal + shippingAmount;

  async function submit(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!accepted) { setError("Debes aceptar las políticas para continuar."); return; }
    if (hasDemo) { setError("Tu bolsa contiene productos de demostración. Reemplázalos por productos reales desde el catálogo cuando esté conectado el inventario."); return; }
    if (hasUnavailable) { setError("Uno o más productos no tienen unidades disponibles."); return; }
    if (!shippingConfigured) { setError("La modalidad de entrega todavía no está habilitada o no tiene una tarifa configurada."); return; }
    setBusy(true);
    try {
      const response=await fetch("/api/checkout",{method:"POST",headers:{"Content-Type":"application/json","Idempotency-Key":crypto.randomUUID()},body:JSON.stringify({items:items.map(({line,product})=>({sku:product.sku,quantity:line.quantity})),customer:{name,email,phone},shipping:{method:shipping,city,address}})});
      const payload=await response.json();
      if(!response.ok) throw new Error(payload.error || "No fue posible iniciar el pago.");
      if(typeof payload.checkoutUrl!=="string" || !payload.checkoutUrl.startsWith("https://")) throw new Error("El proveedor no devolvió una dirección segura de pago.");
      window.location.assign(payload.checkoutUrl);
    } catch (reason) {
      setError(reason instanceof Error?reason.message:"Ocurrió un error inesperado.");
      setBusy(false);
    }
  }

  if(!ready) return <div className="checkout-notice">Preparando checkout…</div>;
  if(!items.length) return <div className="empty-cart-page"><h2>No hay productos en tu bolsa.</h2><p>Agrega productos antes de continuar.</p><Link href="/catalogo" className="button button-primary">Ir al catálogo</Link></div>;

  return <div className="checkout-layout"><form className="checkout-form" onSubmit={submit}>
    <section className="checkout-section"><div className="checkout-section-title"><span>01</span><div><h2>Información de contacto</h2><p>Usaremos estos datos para gestionar tu pedido.</p></div></div><label>Nombre completo<input required minLength={3} maxLength={100} autoComplete="name" value={name} onChange={(event)=>setName(event.target.value)} /></label><div className="form-two"><label>Correo electrónico<input required type="email" autoComplete="email" value={email} onChange={(event)=>setEmail(event.target.value)} /></label><label>Teléfono<input required type="tel" minLength={7} maxLength={20} autoComplete="tel" value={phone} onChange={(event)=>setPhone(event.target.value)} /></label></div></section>
    <section className="checkout-section"><div className="checkout-section-title"><span>02</span><div><h2>Entrega</h2><p>{shippingFeeCop === null ? "El envío nacional no está disponible; puedes usar recogida solo si aparece como opción." : `Tarifa nacional: ${formatCop(shippingFeeCop)}.`}</p></div></div><label>Modalidad<select value={shipping} onChange={(event)=>setShipping(event.target.value)}><option value="delivery">Envío nacional</option>{pickupEnabled && <option value="pickup">Recogida coordinada</option>}</select></label>{shipping === "delivery" && <><label>Ciudad / departamento<input required maxLength={100} value={city} onChange={(event)=>setCity(event.target.value)} placeholder="Ej. Santa Marta, Magdalena" /></label><label>Dirección de entrega<input required maxLength={200} value={address} onChange={(event)=>setAddress(event.target.value)} placeholder="Calle, número, barrio y referencias" /></label></>}</section>
    <section className="checkout-section"><div className="checkout-section-title"><span>03</span><div><h2>Pago seguro</h2><p>El pago se procesa en el entorno de Mercado Pago.</p></div></div><div className="payment-provider"><span className="payment-mark">MP</span><span><strong>Mercado Pago Checkout Pro</strong><small>No ingreses datos de tarjeta en Rayo Store.</small></span><LockKeyhole size={18}/></div></section>
    <label className="consent-check"><input type="checkbox" checked={accepted} onChange={(event)=>setAccepted(event.target.checked)} />Acepto los <Link href="/politicas/terminos" target="_blank">términos y condiciones</Link> y la <Link href="/politicas/privacidad" target="_blank">política de privacidad</Link>.</label>
    {hasDemo && <div className="demo-alert"><strong>Checkout de demostración</strong><span>Los artículos actuales son conceptuales. Todavía no se pueden pagar.</span></div>}
    {hasUnavailable && <div className="demo-alert"><strong>Inventario no disponible</strong><span>Revisa las cantidades antes de continuar.</span></div>}
    {!shippingConfigured && <div className="demo-alert"><strong>Entrega no configurada</strong><span>Rayo Store debe definir una tarifa de envío o habilitar un punto real de recogida antes de recibir pagos.</span></div>}
    {error && <p className="form-error" role="alert">{error}</p>}
    <button className="button button-primary checkout-submit" disabled={busy||hasDemo||hasUnavailable||!shippingConfigured||!accepted}>{busy?"Conectando con Mercado Pago…":hasDemo?"Pago deshabilitado para muestras":!shippingConfigured?"Entrega no disponible":"Continuar a pago seguro"}</button>
    <p className="secure-note"><ShieldCheck size={15}/> La confirmación del pedido depende de la notificación verificada del proveedor de pago.</p>
  </form><aside className="checkout-summary"><div className="section-kicker">TU PEDIDO</div>{items.map(({line,product})=><div className="checkout-item" key={product.slug}><div className="checkout-item-image" style={{backgroundImage:`url("${product.imageUrl}")`}}/><div><strong>{product.title}</strong><small>Cantidad: {line.quantity}</small></div><span>{formatCop(product.priceCop*line.quantity)}</span></div>)}<div className="summary-total"><span>Subtotal</span><strong>{formatCop(subtotal)}</strong></div><div className="summary-total"><span>{shipping === "pickup" ? "Recogida" : "Envío"}</span><span>{shipping === "pickup" ? "Sin costo" : shippingFeeCop === null ? "No configurado" : formatCop(shippingFeeCop)}</span></div><div className="summary-total"><span>Total estimado</span><strong>{formatCop(estimatedTotal)}</strong></div><p>{shipping === "pickup" ? `Recoge tu pedido en: ${pickupAddress}` : "El envío se calcula con la tarifa configurada para esta tienda."}</p></aside></div>;
}
