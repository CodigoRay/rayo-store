import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Product } from "@/lib/catalog-shared";
import { formatCop } from "@/lib/format";
import AddToCartButton from "./add-to-cart";

export default function ProductCard({ product }: { product: Product }) {
  const discount = product.compareAtPriceCop && product.compareAtPriceCop > product.priceCop
    ? Math.round((1 - product.priceCop / product.compareAtPriceCop) * 100)
    : null;

  return (
    <article className="product-card">
      <Link href={`/producto/${product.slug}`} className="product-image-link" aria-label={`Ver ${product.title}`}>
        <div className="product-image" style={{ backgroundImage: `url("${product.imageUrl}")` }}>
          {product.featured && <span className="product-badge">SELECCIÓN RAYO</span>}
          {discount && <span className="discount-badge">-{discount}%</span>}
          {product.isDemo && <span className="demo-badge">MUESTRA</span>}
        </div>
      </Link>
      <div className="product-meta"><span>{product.brand}</span><span>{product.stock > 0 ? "DISPONIBLE" : product.isDemo ? "CATÁLOGO DEMO" : "CONSULTAR STOCK"}</span></div>
      <h3><Link href={`/producto/${product.slug}`}>{product.title}</Link></h3>
      <p className="product-description">{product.shortDescription}</p>
      <div className="product-price-row"><div><strong>{formatCop(product.priceCop)}</strong>{product.compareAtPriceCop && <del>{formatCop(product.compareAtPriceCop)}</del>}</div><Link href={`/producto/${product.slug}`} className="add-link">Detalles <ArrowUpRight size={15} /></Link></div>
      <AddToCartButton slug={product.slug} demo={product.isDemo} disabled={!product.isDemo && product.stock <= 0} className="product-add-button" />
    </article>
  );
}
