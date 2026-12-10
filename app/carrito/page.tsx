import type { Metadata } from "next";
import { getProducts } from "@/lib/catalog";
import CartView from "./cart-view";
export const metadata: Metadata = { title: "Tu bolsa" };
export default async function CartPage() { return <main className="page-main"><div className="page-hero compact"><div className="section-kicker">RAYO STORE / TU SELECCIÓN</div><h1>Tu bolsa <em>Rayo.</em></h1><p>Revisa los productos que has seleccionado.</p></div><div className="section-shell cart-page"><CartView products={await getProducts()} /></div></main>; }
