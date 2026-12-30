import Link from "next/link";
import type { Settings } from "@/lib/settings";

export function Promo({ settings }: { settings: Settings }) {
  if (!settings.promo_active) return null;
  return (
    <section className="mt-10 flex flex-col gap-5 rounded-2xl bg-negro p-6 text-crema sm:flex-row sm:items-center">
      <p className="text-5xl font-semibold text-naranja">{settings.promo_percent}%</p>
      <div className="flex-1">
        <h2 className="text-xl font-semibold">Descuento con voucher</h2>
        <p>{settings.promo_terms}</p>
      </div>
      <Link href="/voucher" className="boton boton-naranja">Imprimir voucher</Link>
    </section>
  );
}
