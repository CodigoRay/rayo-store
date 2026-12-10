"use client";

import { useMemo, useState } from "react";
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, BadgeCheck, Headphones,
  Laptop, Menu, Minus, Plus, Search, ShieldCheck, ShoppingBag,
  Smartphone, Sparkles, Truck, Watch, X, Zap
} from "lucide-react";

type Category = "Todo" | "Smartphones" | "Computadores" | "Audio" | "Wearables";
type Product = {
  id: number;
  name: string;
  category: Exclude<Category, "Todo">;
  description: string;
  price: number;
  oldPrice?: number;
  badge?: string;
  image: string;
};

const products: Product[] = [
  { id: 1, name: "Nova X Pro", category: "Smartphones", description: "Potencia, cámara y diseño en equilibrio.", price: 3899000, oldPrice: 4299000, badge: "MÁS ELEGIDO", image: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=1000&q=85" },
  { id: 2, name: "PulseBook 14", category: "Computadores", description: "Rendimiento ligero para ir más lejos.", price: 6299000, badge: "NUEVO", image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1000&q=85" },
  { id: 3, name: "AirWave Pro", category: "Audio", description: "Tu mundo. Tu sonido. Sin distracciones.", price: 849000, oldPrice: 999000, image: "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=1000&q=85" },
  { id: 4, name: "Pulse Watch S", category: "Wearables", description: "Toda tu actividad en una sola mirada.", price: 1199000, image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=85" },
  { id: 5, name: "Vision Phone", category: "Smartphones", description: "Una pantalla que lo cambia todo.", price: 2499000, oldPrice: 2799000, image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1000&q=85" },
  { id: 6, name: "Studio Headphones", category: "Audio", description: "Sonido envolvente para cada momento.", price: 699000, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=85" }
];

const categories = [
  { name: "Smartphones" as const, detail: "Encuentra tu próximo móvil", Icon: Smartphone },
  { name: "Computadores" as const, detail: "Potencia para tus ideas", Icon: Laptop },
  { name: "Audio" as const, detail: "Escucha cada detalle", Icon: Headphones },
  { name: "Wearables" as const, detail: "Conectado a tu ritmo", Icon: Watch }
];

const money = (value: number) => new Intl.NumberFormat("es-CO", {
  style: "currency", currency: "COP", maximumFractionDigits: 0
}).format(value);

export default function Storefront() {
  const [activeCategory, setActiveCategory] = useState<Category>("Todo");
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cart, setCart] = useState<Record<number, number>>({});
  const [notice, setNotice] = useState("");

  const visibleProducts = useMemo(() => {
    const term = query.trim().toLowerCase();
    return products.filter((product) => {
      const inCategory = activeCategory === "Todo" || product.category === activeCategory;
      const inSearch = !term || [product.name, product.category, product.description].join(" ").toLowerCase().includes(term);
      return inCategory && inSearch;
    });
  }, [activeCategory, query]);

  const cartItems = products.filter((product) => (cart[product.id] ?? 0) > 0);
  const cartCount = Object.values(cart).reduce((sum, qty) => sum + qty, 0);
  const cartTotal = cartItems.reduce((sum, product) => sum + product.price * cart[product.id], 0);

  function showNotice(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2800);
  }

  function addToCart(product: Product) {
    setCart((current) => ({ ...current, [product.id]: (current[product.id] ?? 0) + 1 }));
    showNotice(product.name + " se agregó a tu bolsa");
  }

  function updateQuantity(id: number, delta: number) {
    setCart((current) => {
      const next = { ...current };
      const quantity = (next[id] ?? 0) + delta;
      if (quantity <= 0) delete next[id];
      else next[id] = quantity;
      return next;
    });
  }

  function chooseCategory(category: Category) {
    setActiveCategory(category);
    setMobileMenuOpen(false);
    document.getElementById("productos")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <main>
      <div className="announcement">
        <span className="announcement-dot" />
        <p>TECNOLOGÍA QUE TE MUEVE. EXPERIENCIAS QUE TE IMPULSAN.</p>
        <a href="#productos">Descubre Rayo <ArrowUpRight size={12} /></a>
      </div>

      <header className="site-header">
        <a href="#inicio" className="brand" aria-label="Rayo Store, inicio">
          <span className="brand-mark"><Zap size={20} fill="currentColor" /></span>
          <span>RAYO<span className="brand-light">STORE</span><i>.</i></span>
        </a>
        <nav className={"main-nav" + (mobileMenuOpen ? " is-open" : "")} aria-label="Navegación principal">
          <button onClick={() => chooseCategory("Todo")} className="nav-link">Inicio</button>
          <button onClick={() => chooseCategory("Smartphones")} className="nav-link">Smartphones</button>
          <button onClick={() => chooseCategory("Computadores")} className="nav-link">Computadores</button>
          <button onClick={() => chooseCategory("Audio")} className="nav-link">Audio</button>
          <button onClick={() => chooseCategory("Wearables")} className="nav-link">Wearables</button>
          <a href="#beneficios" className="nav-link">¿Por qué Rayo?</a>
        </nav>
        <div className="header-actions">
          <button className="icon-button" aria-label="Buscar productos" onClick={() => setSearchOpen((open) => !open)}><Search size={19} /></button>
          <button className="bag-button" onClick={() => setCartOpen(true)} aria-label={"Abrir bolsa, " + cartCount + " productos"}>
            <ShoppingBag size={18} /><span>Bolsa</span><b>{cartCount}</b>
          </button>
          <button className="icon-button mobile-menu-trigger" aria-label="Abrir menú" onClick={() => setMobileMenuOpen((open) => !open)}>
            {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </header>

      {searchOpen && (
        <div className="search-panel">
          <div className="search-panel-inner">
            <Search size={20} />
            <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="¿Qué tecnología estás buscando?" aria-label="Buscar en Rayo Store" />
            {query && <button className="text-action" onClick={() => setQuery("")}>Limpiar</button>}
            <button className="icon-button" aria-label="Cerrar búsqueda" onClick={() => setSearchOpen(false)}><X size={20} /></button>
          </div>
        </div>
      )}

      <section className="hero" id="inicio">
        <div className="hero-grid" />
        <div className="hero-copy">
          <div className="eyebrow"><span /> NUEVA GENERACIÓN. NUEVA ENERGÍA.</div>
          <h1>La tecnología<br />va a <em>tu ritmo.</em></h1>
          <p className="hero-description">Descubre dispositivos que despiertan ideas, conectan posibilidades y llevan tu día más lejos.</p>
          <div className="hero-buttons">
            <button className="button button-primary" onClick={() => chooseCategory("Todo")}>Explorar tienda <ArrowUpRight size={17} /></button>
            <a className="button button-quiet" href="#colecciones">Ver colecciones <ArrowDownRight size={17} /></a>
          </div>
          <div className="hero-proof">
            <div className="proof-icon"><ShieldCheck size={18} /></div>
            <div><strong>Compra con confianza</strong><span>Atención cercana en cada paso</span></div>
          </div>
        </div>
        <div className="hero-art" aria-label="Composición visual de tecnología premium">
          <div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="hero-glow" />
          <div className="hero-device device-phone">
            <div className="phone-screen"><div className="phone-island" /><div className="phone-wallpaper"><span>R</span><small>MOVE DIFFERENT</small></div></div>
          </div>
          <div className="hero-device device-watch"><div className="watch-face"><span>09</span><small>42</small><i /></div></div>
          <div className="hero-device device-earbuds"><div className="earbud left" /><div className="earbud right" /></div>
          <div className="floating-tag tag-top"><Sparkles size={14} /> Selección premium</div>
          <div className="floating-tag tag-bottom"><span className="tag-pulse" /> NEXT LEVEL TECH</div>
          <div className="hero-index">01 <span>/</span> 04</div>
        </div>
        <div className="hero-bottomline"><span>DISEÑADO PARA LO QUE SIGUE</span><span>COLOMBIA</span></div>
      </section>

      <section className="trust-strip" id="beneficios">
        <div><span className="trust-icon"><Truck size={19} /></span><p><strong>Envíos a Colombia</strong><small>Opciones según tu ubicación</small></p></div>
        <div><span className="trust-icon"><ShieldCheck size={19} /></span><p><strong>Compra segura</strong><small>Protección en tu proceso de compra</small></p></div>
        <div><span className="trust-icon"><BadgeCheck size={19} /></span><p><strong>Productos seleccionados</strong><small>Calidad en cada detalle</small></p></div>
        <div><span className="trust-icon"><Headphones size={19} /></span><p><strong>Estamos para ayudarte</strong><small>Asesoría antes y después</small></p></div>
      </section>

      <section className="category-section section-shell" id="colecciones">
        <div className="section-heading">
          <div><span className="section-kicker">ENCUENTRA TU PRÓXIMO FAVORITO</span><h2>Explora por <em>categoría.</em></h2></div>
          <p>La tecnología ideal para cada forma de vivir, crear y conectar.</p>
        </div>
        <div className="category-grid">
          {categories.map(({ name, detail, Icon }, index) => (
            <button className={"category-card category-" + (index + 1)} key={name} onClick={() => chooseCategory(name)}>
              <span className="category-number">0{index + 1}</span>
              <span className="category-icon"><Icon size={25} strokeWidth={1.5} /></span>
              <span className="category-title">{name}</span>
              <span className="category-detail">{detail}</span>
              <span className="category-arrow"><ArrowUpRight size={17} /></span>
            </button>
          ))}
        </div>
      </section>

      <section className="products-section" id="productos">
        <div className="section-shell">
          <div className="section-heading products-heading">
            <div><span className="section-kicker">TECNOLOGÍA CON INTENCIÓN</span><h2>Favoritos de <em>Rayo.</em></h2></div>
            <button className="subtle-link" onClick={() => { setActiveCategory("Todo"); setQuery(""); }}>Ver todo el catálogo <ArrowUpRight size={16} /></button>
          </div>
          <div className="filter-row">
            <div className="filter-tabs" role="group" aria-label="Filtrar productos por categoría">
              {(["Todo", "Smartphones", "Computadores", "Audio", "Wearables"] as Category[]).map((category) => (
                <button key={category} className={activeCategory === category ? "filter-tab active" : "filter-tab"} onClick={() => setActiveCategory(category)}>{category}</button>
              ))}
            </div>
            <span className="result-count">{visibleProducts.length} PRODUCTOS</span>
          </div>
          {visibleProducts.length > 0 ? (
            <div className="product-grid">
              {visibleProducts.map((product) => (
                <article className="product-card" key={product.id}>
                  <div className={"product-image product-" + product.id} style={{ backgroundImage: "url(" + product.image + ")" }}>
                    {product.badge && <span className="product-badge">{product.badge}</span>}
                    <button className="quick-add" onClick={() => addToCart(product)} aria-label={"Agregar " + product.name + " a la bolsa"}><Plus size={19} /></button>
                  </div>
                  <div className="product-meta"><span>{product.category}</span><span className="product-stock"><i /> CATÁLOGO DEMO</span></div>
                  <h3>{product.name}</h3>
                  <p className="product-description">{product.description}</p>
                  <div className="product-price-row">
                    <div><strong>{money(product.price)}</strong>{product.oldPrice && <del>{money(product.oldPrice)}</del>}</div>
                    <button onClick={() => addToCart(product)} className="add-link">Agregar <ArrowUpRight size={15} /></button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-results"><Search size={25} /><h3>No encontramos resultados</h3><p>Prueba con otro término o cambia la categoría.</p><button className="button button-primary" onClick={() => { setQuery(""); setActiveCategory("Todo"); }}>Ver todos los productos</button></div>
          )}
          <p className="demo-note">Catálogo visual de demostración. Productos, precios, inventario y condiciones comerciales deben validarse antes de activar ventas.</p>
        </div>
      </section>

      <section className="editorial-section section-shell">
        <div className="editorial-card">
          <div className="editorial-copy">
            <span className="section-kicker">NO ES SOLO UN DISPOSITIVO</span>
            <h2>Es todo lo que<br />puedes hacer con él.</h2>
            <p>Encuentra tecnología que acompaña tus ideas, tu trabajo y tus momentos favoritos.</p>
            <button className="button button-dark" onClick={() => chooseCategory("Todo")}>Encuentra tu próximo nivel <ArrowUpRight size={16} /></button>
          </div>
          <div className="editorial-visual">
            <div className="editorial-ring ring-a" /><div className="editorial-ring ring-b" />
            <div className="editorial-orb"><Zap size={68} fill="currentColor" strokeWidth={1.2} /></div>
            <span className="editorial-caption">POWER YOUR EVERYDAY.</span>
          </div>
          <span className="editorial-index">R / 002</span>
        </div>
      </section>

      <section className="newsletter-section section-shell">
        <div><span className="section-kicker">EL FUTURO LLEGA A TU INBOX</span><h2>Entérate antes.<br /><em>Elige mejor.</em></h2></div>
        <form className="newsletter-form" onSubmit={(event) => { event.preventDefault(); showNotice("El newsletter estará disponible al conectar el servicio."); }}>
          <label htmlFor="newsletter-email">Recibe novedades, lanzamientos y ofertas seleccionadas.</label>
          <div className="newsletter-input"><input id="newsletter-email" type="email" placeholder="Tu correo electrónico" required /><button type="submit" aria-label="Suscribirme"><ArrowUpRight size={20} /></button></div>
          <small>Formulario de demostración. No se almacenan datos todavía.</small>
        </form>
      </section>

      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-brand-block"><a href="#inicio" className="brand brand-footer"><span className="brand-mark"><Zap size={20} fill="currentColor" /></span><span>RAYO<span className="brand-light">STORE</span><i>.</i></span></a><p>Tecnología que impulsa.<br />Experiencias que conectan.</p></div>
          <div className="footer-column"><strong>EXPLORA</strong><a href="#productos">Productos</a><a href="#colecciones">Categorías</a><a href="#beneficios">Beneficios</a></div>
          <div className="footer-column"><strong>AYUDA</strong><a href="mailto:hola@rayostore.co">Contáctanos</a><a href="#beneficios">Envíos y entregas</a><a href="#beneficios">Garantía y soporte</a></div>
          <div className="footer-column"><strong>RAYO STORE</strong><a href="#inicio">Nuestra esencia</a><a href="#productos">Novedades</a><a href="#colecciones">Encuentra tu categoría</a></div>
        </div>
        <div className="footer-bottom"><span>© 2026 RAYO STORE. TODOS LOS DERECHOS RESERVADOS.</span><span>HECHO PARA IR MÁS LEJOS <Zap size={12} fill="currentColor" /></span></div>
      </footer>

      {notice && <div className="toast" role="status"><BadgeCheck size={17} />{notice}</div>}

      {cartOpen && (
        <div className="drawer-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setCartOpen(false); }}>
          <aside className="cart-drawer" aria-label="Bolsa de compras">
            <div className="drawer-header"><div><span className="section-kicker">TU SELECCIÓN</span><h2>Tu bolsa <em>Rayo.</em></h2></div><button className="icon-button" aria-label="Cerrar bolsa" onClick={() => setCartOpen(false)}><X size={22} /></button></div>
            {cartItems.length === 0 ? (
              <div className="empty-cart"><div className="empty-bag"><ShoppingBag size={28} /></div><h3>Tu bolsa está esperando.</h3><p>Agrega productos para empezar tu próxima experiencia.</p><button className="button button-primary" onClick={() => setCartOpen(false)}>Explorar productos <ArrowRight size={16} /></button></div>
            ) : (
              <>
                <div className="cart-items">{cartItems.map((product) => (
                  <div className="cart-item" key={product.id}>
                    <div className="cart-thumb" style={{ backgroundImage: "url(" + product.image + ")" }} />
                    <div className="cart-item-info"><strong>{product.name}</strong><span>{money(product.price)}</span><div className="quantity-control"><button aria-label="Restar cantidad" onClick={() => updateQuantity(product.id, -1)}><Minus size={12} /></button><span>{cart[product.id]}</span><button aria-label="Sumar cantidad" onClick={() => updateQuantity(product.id, 1)}><Plus size={12} /></button></div></div>
                    <button className="remove-item" aria-label={"Quitar " + product.name} onClick={() => updateQuantity(product.id, -cart[product.id])}><X size={16} /></button>
                  </div>
                ))}</div>
                <div className="cart-summary"><div><span>Subtotal</span><strong>{money(cartTotal)}</strong></div><small>Envíos e impuestos se calculan al configurar el checkout.</small><button className="button button-primary checkout-button" onClick={() => showNotice("El checkout se habilitará al conectar la pasarela de pagos.")}>Continuar al checkout <ArrowUpRight size={16} /></button><p>Bolsa de demostración. No se procesa ningún pago.</p></div>
              </>
            )}
          </aside>
        </div>
      )}
    </main>
  );
}
