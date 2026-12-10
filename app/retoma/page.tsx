import type { Metadata } from "next";
import TradeInForm from "./trade-in-form";
export const metadata: Metadata = { title: "Programa de retoma", description: "Solicita una evaluación preliminar de tu dispositivo." };
export default function TradeInPage(){return <main className="page-main"><div className="page-hero compact"><div className="section-kicker">RAYO STORE / PROGRAMA DE RETOMA</div><h1>Tu próximo equipo<br/><em>empieza aquí.</em></h1><p>Cuéntanos sobre tu dispositivo. El equipo revisará la información y te contactará para una evaluación.</p></div><div className="section-shell trade-in-page"><TradeInForm/></div></main>;}
