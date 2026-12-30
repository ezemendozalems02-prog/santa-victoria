import type { Metadata, Viewport } from "next";
import { Jost, Young_Serif } from "next/font/google";
import { siteUrl } from "@/lib/env";
import "./globals.css";

const jost = Jost({ subsets: ["latin"], variable: "--font-jost" });
const young = Young_Serif({ subsets: ["latin"], weight: "400", variable: "--font-young" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl ?? "https://santavictoriadejofre.com"),
  title: { default: "Santa Victoria · Restaurante de campo en Tomás Jofré", template: "%s · Santa Victoria" },
  description: "Menú fijo y libre, pastas caseras y parrilla en Tomás Jofré, Mercedes. Mirá la carta, reservá tu mesa y contanos tu experiencia.",
  openGraph: { locale: "es_AR", type: "website", images: ["/fotos/parrillada.jpg"] },
};
export const viewport: Viewport = { themeColor: "#170d09" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-AR" className={`${jost.variable} ${young.variable}`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
