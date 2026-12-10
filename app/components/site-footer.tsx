import Link from "next/link";
import { Zap } from "lucide-react";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand-block"><Link href="/" className="brand brand-footer"><span className="brand-mark"><Zap size={20} fill="currentColor" /></span><span>RAYO<span className="brand-light">STORE</span><i>.</i></span></Link><p>Tecnología que impulsa.<br />Experiencias que conectan.</p></div>
        <div className="footer-column"><strong>EXPLORA</strong><Link href="/catalogo">Todos los productos</Link><Link href="/categoria/smartphones">Smartphones</Link><Link href="/categoria/computadores">Computadores</Link><Link href="/categoria/audio">Audio</Link><Link href="/categoria/tablets">Tablets</Link><Link href="/categoria/accesorios">Accesorios</Link></div>
        <div className="footer-column"><strong>AYUDA</strong><Link href="/ayuda">Centro de ayuda</Link><Link href="/politicas/envios">Envíos y entregas</Link><Link href="/politicas/garantia">Garantía y soporte</Link><Link href="/politicas/devoluciones">Cambios y devoluciones</Link><Link href="/financiacion">Financiación</Link><Link href="/retoma">Plan de retoma</Link><Link href="/tiendas">Tiendas</Link></div>
        <div className="footer-column"><strong>RAYO STORE</strong><Link href="/politicas/privacidad">Privacidad</Link><Link href="/politicas/terminos">Términos y condiciones</Link><Link href="/admin">Administración</Link></div>
      </div>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} RAYO STORE. TODOS LOS DERECHOS RESERVADOS.</span><span>HECHO PARA IR MÁS LEJOS <Zap size={12} fill="currentColor" /></span></div>
    </footer>
  );
}
