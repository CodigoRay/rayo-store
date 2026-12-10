import type { Metadata } from "next";
import StoreShell from "./components/store-shell";
import "./globals.css";

const siteUrl = process.env.RAYO_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Rayo Store — Tecnología que impulsa", template: "%s | Rayo Store" },
  description: "Descubre smartphones, computadores, tablets, audio, wearables y accesorios en Rayo Store.",
  applicationName: "Rayo Store",
  alternates: { canonical: "/" },
  openGraph: { title: "Rayo Store — Tecnología que impulsa", description: "Tecnología seleccionada. Experiencia extraordinaria.", type: "website", locale: "es_CO", siteName: "Rayo Store" },
  twitter: { card: "summary_large_image", title: "Rayo Store", description: "Tecnología seleccionada. Experiencia extraordinaria." },
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es-CO"><body><StoreShell>{children}</StoreShell></body></html>;
}
