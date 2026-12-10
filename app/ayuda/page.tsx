import type { Metadata } from "next";
import Link from "next/link";
import { Headphones, PackageCheck, ShieldCheck, Truck } from "lucide-react";
export const metadata: Metadata = { title: "Centro de ayuda", description: "Resuelve dudas sobre compras, entregas, garantía y soporte en Rayo Store." };
const topics = [
  {title:"Pedidos y compras",text:"Consulta el proceso de compra y los estados de pedido.",Icon:PackageCheck,href:"/politicas/terminos"},
  {title:"Envíos y entregas",text:"Conoce cómo se calcula la cobertura y el costo de entrega.",Icon:Truck,href:"/politicas/envios"},
  {title:"Garantía",text:"Información sobre soporte y atención posventa.",Icon:ShieldCheck,href:"/politicas/garantia"},
  {title:"Atención",text:"Contacta al equipo de Rayo Store.",Icon:Headphones,href:"mailto:soporte@rayostore.co"},
];
export default function HelpPage() { return <main className="page-main"><div className="page-hero compact"><div className="section-kicker">RAYO STORE / SOPORTE</div><h1>Estamos aquí<br/><em>para ayudarte.</em></h1><p>Encuentra orientación sobre tu compra y nuestros servicios.</p></div><div className="section-shell help-grid">{topics.map(({title,text,Icon,href})=><Link className="help-card" key={title} href={href}><Icon size={24}/><h2>{title}</h2><p>{text}</p><span>Ver información ↗</span></Link>)}</div><div className="section-shell help-contact"><h2>¿Necesitas ayuda directa?</h2><p>Escríbenos a <a href="mailto:soporte@rayostore.co">soporte@rayostore.co</a>. Este correo debe crearse y verificarse antes del lanzamiento.</p></div></main>; }
