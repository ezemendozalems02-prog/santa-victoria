import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { Logo } from "@/components/logo";
import { Footer } from "@/components/page-shell";
import { getCarta, getSettings } from "@/lib/content";
import { money } from "@/lib/format";

export default async function Home() {
  const [s, carta] = await Promise.all([getSettings(), getCarta()]);
  const cash = carta.menus.find((m) => m.id === "fijo")?.price_cash;
  const handle = "@" + (s.instagram_url.split("/").filter(Boolean).at(-1) ?? "");

  const links = [
    { href: "/carta", icon: "carta", label: "Ver nuestra carta", detail: cash ? `Menú fijo ${money(cash)} en efectivo` : "Fijo y libre, vegetariano y sin TACC" },
    { href: "/reservas", icon: "mesa", label: "Reservar mesa", detail: "12:00, 12:30 y 13:00" },
    { href: "/resena", icon: "estrella", label: "Dejar una reseña", detail: "Contanos cómo la pasaste" },
    ...(s.instagram_url ? [{ href: s.instagram_url, icon: "instagram", label: "Seguinos en Instagram", detail: handle } as const] : []),
    { href: "/cumpleanos", icon: "torta", label: "Promoción de cumpleaños", detail: "Quien cumple años no paga" },
  ] as const;

  return (
    <>
      <main className="bg-negro lg:grid lg:min-h-dvh lg:grid-cols-[minmax(0,1fr)_32rem]">
        <div className="relative h-[36svh] min-h-64 lg:sticky lg:top-0 lg:grid lg:h-dvh lg:grid-cols-2 lg:grid-rows-2 lg:gap-2 lg:p-2">
          <div className="absolute inset-0 lg:relative lg:row-span-2">
            <Image src={s.hero_image_url} alt="Plato de Santa Victoria" fill preload sizes="(min-width: 1024px) 35vw, 100vw" className="object-cover object-[50%_30%]" />
          </div>
          <div className="relative hidden lg:block"><Image src="/fotos/fachada.jpg" alt="Frente del restaurante" fill sizes="35vw" className="object-cover" /></div>
          <div className="relative hidden lg:block"><Image src="/fotos/entradas.jpg" alt="Fiambres, pan y empanadas" fill sizes="35vw" className="object-cover" /></div>
        </div>

        {/* El panel repite la silueta del frente de la casa: cornisa blanca y arco central. */}
        <div className="relative -mt-24 flex flex-col lg:mt-0 lg:justify-end lg:pt-8">
          <div className="animate-aparecer">
            <svg viewBox="0 0 400 112" className="-mb-px block w-full" aria-hidden="true">
              <path d="M0 112V86H58V78C58 64 70 56 92 56H112C122 24 156 4 200 4s78 20 88 52h20c22 0 34 8 34 22v8h58v26Z" className="fill-naranja" />
              <path d="M0 86H58V78C58 64 70 56 92 56H112C122 24 156 4 200 4s78 20 88 52h20c22 0 34 8 34 22v8h58" fill="none" stroke="#fff" strokeWidth="6" />
            </svg>
            <div className="bg-naranja px-5 pb-10 sm:px-10">
              <div className="mx-auto max-w-md">
                <div className="-mt-[21%] flex justify-center lg:-mt-24"><Logo src={s.logo_url} name="" size={148} /></div>
                <div className="mt-2 text-center">
                  <p className="text-lg font-semibold tracking-[0.14em] uppercase">{s.business_name}</p>
                  <p className="text-marron">{s.welcome_tagline}</p>
                  <h1 className="mt-4 font-display text-[2.1rem] leading-[1.1] sm:text-4xl">{s.welcome_title}</h1>
                </div>
                <nav aria-label="Secciones" className="mt-6 grid gap-2.5">
                  {links.map((l) => {
                    const external = l.href.startsWith("http");
                    return (
                      <Link key={l.href} href={l.href} {...(external && { target: "_blank", rel: "noopener" })}
                        className="flex min-h-[4.25rem] items-center gap-4 rounded-xl bg-hueso px-4 py-2.5 transition-[background-color,transform] first:bg-negro first:text-crema hover:bg-white first:hover:bg-marron active:scale-[0.98]">
                        <Icon name={l.icon} className="size-7" />
                        <span className="flex-1 leading-snug">
                          <span className="block text-lg font-semibold">{l.label}</span>
                          <span className="block text-[0.95rem] opacity-80">{l.detail}</span>
                        </span>
                        <Icon name="flecha" className="size-5 opacity-70" />
                      </Link>
                    );
                  })}
                </nav>
                <dl className="mt-8 grid gap-4 border-t-2 border-white/70 pt-6">
                  <div className="flex gap-3"><Icon name="reloj" /><div><dt className="font-semibold">Cuándo abrimos</dt><dd>{s.opening_hours}</dd></div></div>
                  <div className="flex gap-3"><Icon name="mapa" /><div><dt className="font-semibold">Dónde estamos</dt><dd>{s.address}{" "}
                    <a className="font-semibold underline underline-offset-4" target="_blank" rel="noopener" href="https://www.google.com/maps?cid=13584275806167509174">Cómo llegar</a></dd></div></div>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
