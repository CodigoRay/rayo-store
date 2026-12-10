import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.RAYO_SITE_URL ?? "http://localhost:3000";
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/checkout", "/carrito", "/pago/"] }],
    sitemap: `${baseUrl.replace(/\/$/, "")}/sitemap.xml`,
  };
}
