import type { Metadata } from "next";
import AdminPanel from "./admin-panel";
export const metadata: Metadata = { title: "Administración" };
export default function AdminPage() { return <main className="page-main"><div className="page-hero compact"><div className="section-kicker">RAYO STORE / ADMIN</div><h1>Centro de <em>control.</em></h1><p>Administra catálogo y revisa el estado de los pedidos.</p></div><div className="section-shell admin-page"><AdminPanel /></div></main>; }
