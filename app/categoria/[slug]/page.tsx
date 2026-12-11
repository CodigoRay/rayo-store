import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { CATEGORIES, getProducts } from "@/lib/catalog";
import CatalogExplorer from "@/app/components/catalog-explorer";

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() { return CATEGORIES.map((category) => ({ slug: category.slug })); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = CATEGORIES.find((item) => item.slug === slug);
  return category ? { title: category.name, description: category.description } : { title: "Categoría no encontrada" };
}

export default async function CategoryPage({ params }: Props) {
  await connection();
  const { slug } = await params;
  const category = CATEGORIES.find((item) => item.slug === slug);
  if (!category) notFound();
  const products = (await getProducts()).filter((product) => product.category === slug);
  return <main className="page-main"><div className="page-hero compact"><div className="section-kicker">RAYO STORE / CATEGORÍAS</div><h1>{category.name}<br /><em>para tu mundo.</em></h1><p>{category.description}</p></div><div className="section-shell catalog-page"><CatalogExplorer products={products} initialCategory={slug} /></div></main>;
}
