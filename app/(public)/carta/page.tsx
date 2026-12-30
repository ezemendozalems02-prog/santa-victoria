import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageShell } from "@/components/page-shell";
import { Promo } from "@/components/promo";
import { getCarta, getSettings } from "@/lib/content";
import { money } from "@/lib/format";

export const metadata: Metadata = { title: "Carta" };

export default async function CartaPage() {
  const [settings, { menus }] = await Promise.all([getSettings(), getCarta()]);
  return (
    <PageShell settings={settings} title="Nuestra carta" intro="Elegí un menú para ver qué incluye.">
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {menus.map((m) => (
          <li key={m.id}>
            <Link href={`/carta/${m.id}`} className="group relative flex h-52 items-end overflow-hidden rounded-2xl bg-marron text-white">
              {m.image_url && <Image src={m.image_url} alt="" fill sizes="(min-width: 640px) 24rem, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />}
              <span className="absolute inset-0 bg-linear-to-t from-negro via-negro/55 to-transparent" />
              <span className="relative p-5">
                <span className="block font-display text-2xl">{m.name}</span>
                {m.price_cash != null && <span className="block text-crema">{money(m.price_cash)} en efectivo</span>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Promo settings={settings} />
    </PageShell>
  );
}
