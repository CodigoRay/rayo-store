import type { Metadata } from "next";
import { connection } from "next/server";
import { getProducts } from "@/lib/catalog";
import CatalogExplorer from "../components/catalog-explorer";

export const metadata: Metadata = { title: "Catálogo", description: "Explora el catálogo de tecnología de Rayo Store." };

export default async function CatalogPage() {
  await connection();
  const products = await getProducts();
  return <main className="page-main"><div className="page-hero"><div className="section-kicker">RAYO STORE / CATÁLOGO</div><h1>Tecnología para<br /><em>lo que sigue.</em></h1><p>Explora por categoría, encuentra detalles y compara opciones.</p></div><div className="section-shell catalog-page"><CatalogExplorer products={products} /></div></main>;
}
