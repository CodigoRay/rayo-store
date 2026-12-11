import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { CATEGORIES, getProducts } from "@/lib/catalog";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const baseUrl = (process.env.RAYO_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const products = (await getProducts()).filter((product) => !product.isDemo && product.stock >= 0);
  const staticPaths = ["", "/catalogo", "/ayuda", "/financiacion", "/retoma", "/tiendas", "/politicas/terminos", "/politicas/privacidad", "/politicas/envios", "/politicas/garantia", "/politicas/devoluciones"];
  return [
    ...staticPaths.map((path) => ({ url: `${baseUrl}${path}`, changeFrequency: path === "" ? "daily" as const : "weekly" as const, priority: path === "" ? 1 : 0.6 })),
    ...CATEGORIES.map((category) => ({ url: `${baseUrl}/categoria/${category.slug}`, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...products.map((product) => ({ url: `${baseUrl}/producto/${product.slug}`, changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
}
