import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgeCheck, ShieldCheck, Truck } from "lucide-react";
import { CATEGORIES, getProductBySlug, getProducts } from "@/lib/catalog";
import { formatCop } from "@/lib/format";
import AddToCartButton from "@/app/components/add-to-cart";
import ProductCard from "@/app/components/product-card";

type Props = { params: Promise<{ slug: string }> };
export async function generateStaticParams() { return (await getProducts()).map((product) => ({ slug: product.slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  return product ? { title: product.title, description: product.shortDescription } : { title: "Producto no encontrado" };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const category = CATEGORIES.find((item) => item.slug === product.category);
  const related = (await getProducts()).filter((item) => item.category === product.category && item.slug !== product.slug).slice(0, 3);
  return <main className="page-main"><div className="section-shell product-detail-page">
    <div className="breadcrumbs"><Link href="/">Inicio</Link><span>/</span><Link href={`/categoria/${product.category}`}>{category?.name}</Link><span>/</span><span>{product.title}</span></div>
    <div className="product-detail">
      <div className="product-gallery"><div className="product-main-image" style={{ backgroundImage: `url("${product.imageUrl}")` }} />{product.galleryUrls.length > 1 && <div className="product-thumbnails">{product.galleryUrls.map((image,index) => <div key={image+index} style={{backgroundImage:`url("${image}")`}} />)}</div>}</div>
      <div className="product-info"><div className="section-kicker">{product.brand} / {category?.name}</div><h1>{product.title}</h1><p className="product-lead">{product.shortDescription}</p><div className="detail-price">{formatCop(product.priceCop)}{product.compareAtPriceCop && <del>{formatCop(product.compareAtPriceCop)}</del>}</div>
        {product.isDemo && <div className="demo-alert"><strong>Producto de demostración</strong><span>Nombre, imágenes, precio y especificaciones son ilustrativos. No está disponible para compra.</span></div>}
        {!product.isDemo && product.stock <= 0 && <div className="demo-alert"><strong>Disponibilidad por confirmar</strong><span>Consulta el inventario antes de realizar tu pedido.</span></div>}
        <AddToCartButton slug={product.slug} demo={product.isDemo} disabled={!product.isDemo && product.stock <= 0} className="detail-add-button" />
        <div className="detail-assurances"><div><ShieldCheck size={18}/><span><strong>Compra segura</strong><small>Pago por proveedor externo</small></span></div><div><Truck size={18}/><span><strong>Envíos</strong><small>Según cobertura configurada</small></span></div><div><BadgeCheck size={18}/><span><strong>Información clara</strong><small>Condiciones antes del pago</small></span></div></div>
        <p className="product-description-long">{product.description}</p>
      </div>
    </div>
    <section className="spec-section"><div className="section-kicker">DETALLES DEL PRODUCTO</div><h2>Especificaciones <em>principales.</em></h2><div className="spec-grid">{product.specs.map((spec)=><div key={spec.label}><span>{spec.label}</span><strong>{spec.value}</strong></div>)}</div></section>
    {related.length>0 && <section className="related-section"><div className="section-heading"><div><span className="section-kicker">SIGUE EXPLORANDO</span><h2>También puede <em>interesarte.</em></h2></div><Link className="subtle-link" href="/catalogo">Ver catálogo</Link></div><div className="product-grid">{related.map((item)=><ProductCard key={item.id} product={item}/>)}</div></section>}
    <Link href="/catalogo" className="back-link"><ArrowLeft size={15}/> Volver al catálogo</Link>
  </div></main>;
}
