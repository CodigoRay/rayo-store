import type { Metadata } from "next";
import { getProducts } from "@/lib/catalog";
import CatalogExplorer from "@/app/components/catalog-explorer";
export const metadata: Metadata = { title: "Buscar productos" };
type Props = { searchParams: Promise<{ q?: string }> };
export default async function SearchPage({ searchParams }: Props) {
  const { q = "" } = await searchParams;
  const products = await getProducts();
  const term = q.toLowerCase().trim();
  const results = products.filter((product) => [product.title,product.brand,product.shortDescription,product.category].join(" ").toLowerCase().includes(term));
  return <main className="page-main"><div className="page-hero compact"><div className="section-kicker">RAYO STORE / BÚSQUEDA</div><h1>Resultados para<br/><em>“{q || "todo"}”.</em></h1><p>{results.length} resultados encontrados.</p></div><div className="section-shell catalog-page"><CatalogExplorer products={results}/></div></main>;
}
