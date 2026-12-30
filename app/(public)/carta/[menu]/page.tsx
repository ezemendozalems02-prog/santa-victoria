import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icons";
import { PageShell } from "@/components/page-shell";
import { Promo } from "@/components/promo";
import { getCarta, getSettings } from "@/lib/content";
import { money, whatsapp } from "@/lib/format";

type Props = { params: Promise<{ menu: string }> };

export async function generateStaticParams() {
  return (await getCarta()).menus.map((m) => ({ menu: m.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { menu } = await params;
  return { title: (await getCarta()).menus.find((m) => m.id === menu)?.name };
}

export default async function MenuPage({ params }: Props) {
  const { menu: id } = await params;
  const [settings, { menus, categories, items }] = await Promise.all([getSettings(), getCarta()]);
  const menu = menus.find((m) => m.id === id);
  if (!menu) notFound();
  const sections = categories
    .map((c) => ({ ...c, items: items.filter((i) => i.menu_id === id && i.category_id === c.id) }))
    .filter((c) => c.items.length);

  return (
    <PageShell settings={settings} title={menu.name} intro={menu.description}>
      <nav aria-label="Menús" className="-mx-5 mt-6 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
        {menus.map((m) => (
          <Link key={m.id} href={`/carta/${m.id}`} aria-current={m.id === id ? "page" : undefined}
            className="inline-flex min-h-11 items-center rounded-full border border-marron/40 px-4 font-medium whitespace-nowrap hover:bg-crema aria-[current=page]:border-negro aria-[current=page]:bg-negro aria-[current=page]:text-crema">
            {m.name}
          </Link>
        ))}
      </nav>

      {(menu.price_cash != null || menu.price_card != null) && (
        <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-negro/20">
          {menu.price_cash != null && <div className="flex flex-col bg-naranja p-5"><dt>Efectivo</dt><dd className="text-3xl font-semibold sm:text-4xl">{money(menu.price_cash)}</dd></div>}
          {menu.price_card != null && <div className="flex flex-col bg-crema p-5"><dt>Tarjetas y Mercado Pago</dt><dd className="mt-auto text-3xl font-semibold sm:text-4xl">{money(menu.price_card)}</dd></div>}
        </dl>
      )}

      {sections.map((c, n) => (
        <details key={`${id}-${c.id}`} open={n === 0} className="group mt-3 first-of-type:mt-8">
          <summary className="flex min-h-14 list-none items-center justify-between gap-4 border-b-2 border-naranja py-2 [&::-webkit-details-marker]:hidden">
            <h2 className="font-display text-2xl">{c.name}</h2>
            <Icon name="flecha" className="size-5 rotate-90 transition-transform group-open:-rotate-90" />
          </summary>
          <ul>
            {c.items.map((i) => (
              <li key={i.id} className="flex items-center gap-4 border-b border-marron/15 py-3.5">
                {i.image_url && <Image src={i.image_url} alt="" width={160} height={160} className="size-20 rounded-xl object-cover" />}
                <div className="flex-1">
                  <h3 className="text-lg font-semibold">{i.name}</h3>
                  {i.description && <p className="text-marron">{i.description}</p>}
                </div>
                {i.price != null && <p className="text-lg font-semibold">{money(i.price)}</p>}
              </li>
            ))}
          </ul>
        </details>
      ))}

      {!sections.length && (
        <div className="mt-8 rounded-2xl bg-crema p-6">
          <p className="text-lg">Todavía no publicamos el detalle de este menú. Escribinos y te contamos qué hay.</p>
          <a className="boton boton-oscuro mt-4" target="_blank" rel="noopener"
            href={whatsapp(settings.whatsapp, `Hola, quisiera consultar por: ${menu.name}.`)}>Consultar por WhatsApp</a>
        </div>
      )}
      {id === "fijo" && <Promo settings={settings} />}
    </PageShell>
  );
}
