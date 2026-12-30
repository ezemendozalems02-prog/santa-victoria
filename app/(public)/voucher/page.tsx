import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Logo } from "@/components/logo";
import { PageShell } from "@/components/page-shell";
import { PrintButton } from "@/components/print-button";
import { getSettings } from "@/lib/content";

export const metadata: Metadata = { title: "Voucher de descuento" };

export default async function VoucherPage() {
  const s = await getSettings();
  if (!s.promo_active) notFound();
  return (
    <PageShell settings={s} title="Tu voucher de descuento">
      <section className="mt-8 mb-6 flex flex-col items-center gap-6 rounded-2xl border-2 border-dashed border-marron bg-white p-6 text-center print:break-inside-avoid sm:flex-row sm:text-left">
        <div className="[print-color-adjust:exact]"><Logo src={s.logo_url} name={s.business_name} size={150} /></div>
        <div>
          <p className="text-4xl font-semibold sm:text-5xl">{s.promo_percent}% de descuento</p>
          <p className="mt-2 text-lg">{s.promo_terms}</p>
          <p className="mt-2 text-marron">{s.address}</p>
        </div>
      </section>
      <PrintButton>Imprimir voucher</PrintButton>
    </PageShell>
  );
}
