import Link from "next/link";
import { Icon } from "@/components/icons";
import { Logo } from "@/components/logo";
import type { Settings } from "@/lib/settings";

export function PageShell({ settings, title, intro, children }: {
  settings: Settings; title: string; intro?: React.ReactNode; children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-hueso">
      <header className="no-imprimir bg-naranja">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-5 py-3">
          <Link href="/" className="-ml-2 inline-flex min-h-12 items-center gap-2 rounded-lg px-2 font-semibold">
            <Icon name="volver" /> Inicio
          </Link>
          <Logo src={settings.logo_url} name={settings.business_name} size={72} />
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 pt-8 pb-16">
        <h1 className="font-display text-4xl leading-tight sm:text-5xl">{title}</h1>
        {intro && <div className="mt-3 max-w-prose text-lg text-marron">{intro}</div>}
        {children}
      </main>
      <Footer />
    </div>
  );
}

export function Footer() {
  return (
    <footer className="no-imprimir bg-negro px-5 py-6 text-center text-sm text-crema/80">
      <strong className="font-semibold text-crema">Opus Connect</strong> · Tecnología que conecta negocios con personas.
    </footer>
  );
}
