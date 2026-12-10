import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RAYO STORE — Tecnología que impulsa",
  description:
    "Descubre tecnología, dispositivos y accesorios seleccionados en Rayo Store. Una experiencia de compra premium.",
  applicationName: "Rayo Store",
  openGraph: {
    title: "RAYO STORE — Tecnología que impulsa",
    description: "Tecnología seleccionada. Experiencia extraordinaria.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-CO">
      <body>{children}</body>
    </html>
  );
}
