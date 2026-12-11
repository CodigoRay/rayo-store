import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight, ArrowUpRight, BadgeCheck, Cable, Headphones, Laptop, ShieldCheck, Smartphone, Tablet, Truck, Watch, Zap } from "lucide-react";
import { getProducts } from "@/lib/catalog";
import ProductCard from "./components/product-card";

const categoryTiles = [
  { slug:"smartphones", title:"Smartphones", text:"Conecta con lo que sigue.", Icon: Smartphone, number:"01" },
  { slug:"computadores", title:"Computadores", text:"Potencia para crear.", Icon: Laptop, number:"02" },
  { slug:"audio", title:"Audio", text:"Escucha cada detalle.", Icon: Headphones, number:"03" },
  { slug:"wearables", title:"Wearables", text:"Muévete a tu ritmo.", Icon: Watch, number:"04" },
  { slug:"tablets", title:"Tablets", text:"Ideas grandes, formato ligero.", Icon: Tablet, number:"05" },
  { slug:"accesorios", title:"Accesorios", text:"Completa tu experiencia.", Icon: Cable, number:"06" },
];

type HomeProps = { searchParams: Promise<{ newsletter?: string }> };

export default async function Home({ searchParams }: HomeProps) {
  await connection();
  const { newsletter } = await searchParams;
  const products = await getProducts();
  const featured = products.filter((product) => product.featured).slice(0, 4);

  return (
    <main>
      <section className="hero" id="inicio">
        <div className="hero-grid" />
        <div className="hero-copy">
          <div className="eyebrow"><span /> NUEVA GENERACIÓN. NUEVA ENERGÍA.</div>
          <h1>La tecnología<br />va a <em>tu ritmo.</em></h1>
          <p className="hero-description">Descubre tecnología que despierta ideas, conecta posibilidades y lleva tu día más lejos.</p>
          <div className="hero-buttons"><Link className="button button-primary" href="/catalogo">Explorar tienda <ArrowUpRight size={17} /></Link><Link className="button button-quiet" href="#colecciones">Ver colecciones <ArrowRight size={16} /></Link></div>
          <div className="hero-proof"><span className="proof-icon"><ShieldCheck size={18} /></span><span><strong>Compra con confianza</strong><small>Información clara en cada paso</small></span></div>
        </div>
        <div className="hero-art" aria-label="Composición conceptual de dispositivos tecnológicos">
          <div className="hero-glow" /><div className="orbit orbit-one" /><div className="orbit orbit-two" />
          <div className="hero-device device-phone"><div className="phone-screen"><div className="phone-island" /><div className="phone-wallpaper"><span>R</span><small>MOVE DIFFERENT</small></div></div></div>
          <div className="hero-device device-watch"><div className="watch-face"><span>09</span><small>42</small><i /></div></div>
          <div className="hero-device device-earbuds"><div className="earbud left" /><div className="earbud right" /></div>
          <div className="floating-tag tag-top"><Zap size={14} /> Selección Rayo</div><div className="floating-tag tag-bottom"><span className="tag-pulse" /> FUTURE READY</div>
          <div className="hero-index">01 <span>/</span> 04</div>
        </div>
        <div className="hero-bottomline"><span>DISEÑADO PARA LO QUE SIGUE</span><span>RAYO STORE · COLOMBIA</span></div>
      </section>

      <section className="trust-strip">
        <div><span className="trust-icon"><Truck size={19} /></span><p><strong>Envíos nacionales</strong><small>Opciones al configurar tu compra</small></p></div>
        <div><span className="trust-icon"><ShieldCheck size={19} /></span><p><strong>Compra protegida</strong><small>Pagos procesados por proveedor</small></p></div>
        <div><span className="trust-icon"><BadgeCheck size={19} /></span><p><strong>Productos seleccionados</strong><small>Detalles claros y transparentes</small></p></div>
        <div><span className="trust-icon"><Headphones size={19} /></span><p><strong>Estamos para ayudarte</strong><small>Atención antes y después</small></p></div>
      </section>

      <section className="category-section section-shell" id="colecciones">
        <div className="section-heading"><div><span className="section-kicker">ENCUENTRA TU PRÓXIMO FAVORITO</span><h2>Explora por <em>categoría.</em></h2></div><p>La tecnología ideal para cada forma de vivir, crear y conectar.</p></div>
        <div className="category-grid">
          {categoryTiles.map(({slug,title,text,Icon,number}) => <Link href={`/categoria/${slug}`} className="category-card" key={slug}><span className="category-number">{number}</span><span className="category-icon"><Icon size={26} strokeWidth={1.5} /></span><span className="category-title">{title}</span><span className="category-detail">{text}</span><span className="category-arrow"><ArrowUpRight size={18} /></span></Link>)}
        </div>
        <div className="category-more"><Link href="/catalogo">Ver todas las categorías <ArrowUpRight size={15} /></Link></div>
      </section>

      <section className="products-section">
        <div className="section-shell">
          <div className="section-heading products-heading"><div><span className="section-kicker">TECNOLOGÍA CON INTENCIÓN</span><h2>Favoritos de <em>Rayo.</em></h2></div><Link className="subtle-link" href="/catalogo">Ver todo el catálogo <ArrowUpRight size={16} /></Link></div>
          {featured.length ? <div className="product-grid">{featured.map((product) => <ProductCard key={product.id} product={product} />)}</div> : <p className="empty-copy">Estamos preparando el catálogo.</p>}
          <p className="demo-note">Catálogo de muestra mientras se cargan los productos comerciales y el inventario real.</p>
        </div>
      </section>

      <section className="editorial-section section-shell">
        <div className="editorial-card"><div className="editorial-copy"><span className="section-kicker">NO ES SOLO UN DISPOSITIVO</span><h2>Es todo lo que<br />puedes hacer con él.</h2><p>Encuentra tecnología que acompaña tus ideas, tu trabajo y tus momentos favoritos.</p><Link href="/catalogo" className="button button-dark">Encuentra tu próximo nivel <ArrowUpRight size={16} /></Link></div><div className="editorial-visual"><div className="editorial-ring ring-a" /><div className="editorial-ring ring-b" /><div className="editorial-orb"><Zap size={68} fill="currentColor" /></div><span className="editorial-caption">POWER YOUR EVERYDAY.</span></div><span className="editorial-index">R / 002</span></div>
      </section>
      <section className="newsletter-section section-shell"><div><span className="section-kicker">EL FUTURO LLEGA A TU INBOX</span><h2>Entérate antes.<br /><em>Elige mejor.</em></h2></div><form className="newsletter-form" id="newsletter" action="/api/newsletter" method="post"><label htmlFor="newsletter-email">Únete a la lista de interés para recibir novedades y lanzamientos de Rayo Store.</label><div className="newsletter-input"><input id="newsletter-email" type="email" name="email" placeholder="Tu correo electrónico" required /><button aria-label="Suscribirme" type="submit"><ArrowUpRight size={20} /></button></div><label className="newsletter-consent"><input type="checkbox" name="consent" value="true" required /> Acepto recibir comunicaciones comerciales y conozco la <Link href="/politicas/privacidad">política de privacidad</Link>.</label>{newsletter === "success" && <p className="newsletter-success" role="status">¡Gracias! Tu correo quedó registrado en la lista de interés de Rayo Store.</p>}</form></section>
    </main>
  );
}
