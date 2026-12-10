"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import type { Product } from "@/lib/catalog-shared";
import { CATEGORIES } from "@/lib/catalog-shared";
import ProductCard from "./product-card";

export default function CatalogExplorer({ products, initialCategory = "all", title = "Explora el catálogo" }: { products: Product[]; initialCategory?: string; title?: string }) {
  const [category, setCategory] = useState(initialCategory);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");
  const [maxPrice, setMaxPrice] = useState("all");

  const filtered = useMemo(() => products.filter((product) => {
    const matchesCategory = category === "all" || product.category === category;
    const text = [product.title, product.brand, product.shortDescription, product.category].join(" ").toLowerCase();
    const matchesQuery = !query.trim() || text.includes(query.trim().toLowerCase());
    const matchesPrice = maxPrice === "all" || product.priceCop <= Number(maxPrice);
    return matchesCategory && matchesQuery && matchesPrice;
  }).sort((a, b) => {
    if (sort === "price-asc") return a.priceCop - b.priceCop;
    if (sort === "price-desc") return b.priceCop - a.priceCop;
    if (sort === "name") return a.title.localeCompare(b.title);
    return Number(b.featured) - Number(a.featured);
  }), [products, category, query, sort, maxPrice]);

  return (
    <section className="catalog-explorer" aria-label={title}>
      <div className="catalog-toolbar">
        <label className="catalog-search"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por nombre, marca o categoría" aria-label="Buscar productos" /></label>
        <label className="catalog-select"><SlidersHorizontal size={16} /><span>Ordenar</span><select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Ordenar productos"><option value="featured">Destacados</option><option value="price-asc">Menor precio</option><option value="price-desc">Mayor precio</option><option value="name">Nombre</option></select></label>
        <select className="catalog-price-select" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} aria-label="Filtrar por precio máximo"><option value="all">Todos los precios</option><option value="500000">Hasta $500.000</option><option value="1500000">Hasta $1.500.000</option><option value="3000000">Hasta $3.000.000</option><option value="6000000">Hasta $6.000.000</option></select>
      </div>
      <div className="filter-tabs" aria-label="Filtrar por categoría">
        <button className={category === "all" ? "filter-tab active" : "filter-tab"} onClick={() => setCategory("all")}>Todas</button>
        {CATEGORIES.map((item) => <button key={item.slug} className={category === item.slug ? "filter-tab active" : "filter-tab"} onClick={() => setCategory(item.slug)}>{item.name}</button>)}
      </div>
      <div className="catalog-results"><span>{filtered.length} productos</span><span>Precios de muestra en COP</span></div>
      {filtered.length ? <div className="product-grid">{filtered.map((product) => <ProductCard product={product} key={product.id} />)}</div> : <div className="empty-results"><Search size={26} /><h3>No encontramos resultados</h3><p>Prueba con otra palabra o elimina algún filtro.</p><button className="button button-primary" onClick={() => { setCategory("all"); setQuery(""); setMaxPrice("all"); }}>Limpiar filtros</button></div>}
      <p className="demo-note">Los productos del catálogo actual son conceptuales. No representan stock ni una oferta disponible para compra.</p>
    </section>
  );
}
