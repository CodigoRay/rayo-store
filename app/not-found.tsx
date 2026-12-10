import Link from "next/link";
import { ArrowLeft, Zap } from "lucide-react";
export default function NotFound() {
  return <main className="not-found-page"><Zap size={35}/><span className="section-kicker">ERROR 404 / RAYO STORE</span><h1>Esta página tomó<br/><em>otra ruta.</em></h1><p>El contenido que buscas no está disponible o cambió de dirección.</p><Link href="/" className="button button-primary"><ArrowLeft size={16}/> Volver al inicio</Link></main>;
}
