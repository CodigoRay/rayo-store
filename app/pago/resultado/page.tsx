import Link from "next/link";
import { BadgeCheck, Clock3 } from "lucide-react";
type Props={searchParams:Promise<{status?:string;external_reference?:string}>};
export default async function PaymentResultPage({searchParams}:Props) {
 const {status="pending",external_reference=""}=await searchParams;
 const title=status==="failure"?"No se completó el pago":status==="success"?"Estamos verificando tu pago":"Tu pago está en proceso";
 return <main className="payment-result-page"><span className="payment-result-icon">{status==="success"?<BadgeCheck size={32}/>:<Clock3 size={32}/>}</span><div className="section-kicker">RAYO STORE / ESTADO DE PAGO</div><h1>{title}</h1><p>El estado definitivo del pedido se confirmará cuando recibamos y validemos la notificación de Mercado Pago. No tomamos la redirección del navegador como prueba de pago.</p>{external_reference&&<code>Referencia: {external_reference}</code>}<Link href="/catalogo" className="button button-primary">Volver a Rayo Store</Link></main>;
}
