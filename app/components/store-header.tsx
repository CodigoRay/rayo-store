"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, Search, ShoppingBag, X, Zap } from "lucide-react";
import { CATEGORIES } from "@/lib/catalog-shared";
import { useCart } from "./cart-provider";

export default function StoreHeader() {
  const router = useRouter();
  const { count } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);

  function submitSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = search.trim();
    if (query) router.push(`/buscar?q=${encodeURIComponent(query)}`);
  }

  return (
    <>
      <div className="announcement"><span className="announcement-dot" /> TECNOLOGÍA QUE TE MUEVE. EXPERIENCIAS QUE TE IMPULSAN. <span className="announcement-country">COLOMBIA</span></div>
      <header className="site-header">
        <Link href="/" className="brand" aria-label="Rayo Store, inicio">
          <span className="brand-mark"><Zap size={20} fill="currentColor" /></span>
          <span>RAYO<span className="brand-light">STORE</span><i>.</i></span>
        </Link>
        <nav className={menuOpen ? "main-nav is-open" : "main-nav"} aria-label="Navegación principal">
          <Link href="/catalogo" className="nav-link" onClick={() => setMenuOpen(false)}>Tienda</Link>
          {CATEGORIES.map((category) => <Link key={category.slug} href={`/categoria/${category.slug}`} className="nav-link" onClick={() => setMenuOpen(false)}>{category.name}</Link>)}
          <Link href="/ayuda" className="nav-link" onClick={() => setMenuOpen(false)}>Ayuda</Link>
        </nav>
        <div className="header-actions">
          <button className="icon-button" aria-label="Abrir búsqueda" onClick={() => setSearchOpen((value) => !value)}><Search size={19} /></button>
          <Link className="bag-button" href="/carrito" aria-label={`Carrito con ${count} productos`}><ShoppingBag size={18} /><span>Bolsa</span><b>{count}</b></Link>
          <button className="icon-button mobile-menu-trigger" aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"} onClick={() => setMenuOpen((value) => !value)}>{menuOpen ? <X size={21} /> : <Menu size={21} />}</button>
        </div>
      </header>
      {searchOpen && (
        <form className="search-panel" onSubmit={submitSearch}>
          <div className="search-panel-inner"><Search size={20} /><input autoFocus value={search} onChange={(event) => setSearch(event.target.value)} placeholder="¿Qué tecnología estás buscando?" aria-label="Buscar productos" /><button className="text-action" type="submit">Buscar</button><button className="icon-button" type="button" aria-label="Cerrar búsqueda" onClick={() => setSearchOpen(false)}><X size={19} /></button></div>
        </form>
      )}
    </>
  );
}
