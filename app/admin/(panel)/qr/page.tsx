import type { Metadata } from "next";
import { headers } from "next/headers";
import QRCode from "qrcode";
import { Logo } from "@/components/logo";
import { PrintButton } from "@/components/print-button";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/content";
import { siteUrl } from "@/lib/env";

export const metadata: Metadata = { title: "Código QR" };

export default async function QrPage() {
  await requireAdmin();
  const [s, h] = await Promise.all([getSettings(), headers()]);
  const url = `${siteUrl ?? `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`}/resena?o=mesa`;
  const svg = await QRCode.toString(url, { type: "svg", errorCorrectionLevel: "M", margin: 1, color: { dark: "#170d09", light: "#ffffff" } });
  return (
    <>
      <div className="no-imprimir mb-6 max-w-xl">
        <h1 className="font-display text-3xl">Código QR para las mesas</h1>
        <p className="mt-2">Imprimí esta tarjeta y ponela en cada mesa. Lleva directo a la encuesta, y las opiniones quedan marcadas con ese origen.</p>
        <p className="mt-2 wrap-anywhere text-marron">{url}</p>
      </div>
      <section className="mb-6 flex w-full max-w-xs flex-col items-center rounded-2xl bg-naranja p-6 text-center [print-color-adjust:exact]">
        <Logo src={s.logo_url} name={s.business_name} size={130} />
        <p className="mt-1 font-display text-2xl leading-tight">¿Cómo fue tu experiencia?</p>
        <div className="my-4 w-52 overflow-hidden rounded-xl bg-white p-2" role="img" aria-label="Código QR de la encuesta" dangerouslySetInnerHTML={{ __html: svg }} />
        <p>Escaneá el código con la cámara y contanos.</p>
      </section>
      <PrintButton>Imprimir tarjeta</PrintButton>
    </>
  );
}
