import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";
import { getSettings } from "@/lib/content";
import { whatsapp } from "@/lib/format";

export const metadata: Metadata = { title: "Promoción de cumpleaños" };

const CONDITIONS = [
  "Requisito: presentar el DNI de quien festeja.",
  "Sujeto a disponibilidad.",
  "No acumulable con otras promociones.",
  "Válida entre 10 días antes y 10 días después del cumpleaños.",
  "Se considera una persona que cumple años por grupo.",
];

export default async function CumpleanosPage() {
  const settings = await getSettings();
  return (
    <PageShell settings={settings} title="Tu cumpleaños se festeja en el campo" intro="Juntá a los tuyos: la casa invita a quien cumple años.">
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <section className="rounded-2xl bg-naranja p-6">
          <h2 className="font-semibold">Mesas de 8 a 15 personas</h2>
          <p className="mt-2 font-display text-3xl leading-tight">La persona que cumple años no abona.</p>
        </section>
        <section className="rounded-2xl bg-negro p-6 text-crema">
          <h2 className="font-semibold text-naranja">Mesas de más de 15 personas</h2>
          <p className="mt-2 font-display text-3xl leading-tight">La persona que cumple años no abona y recibe un brindis con champagne.</p>
        </section>
      </div>
      <h2 className="mt-10 font-display text-2xl">Condiciones</h2>
      <ul className="mt-3 list-disc space-y-1.5 pl-5 marker:text-teja">{CONDITIONS.map((c) => <li key={c}>{c}</li>)}</ul>
      <a className="boton boton-naranja mt-8 w-full sm:w-auto" target="_blank" rel="noopener"
        href={whatsapp(settings.whatsapp, "Hola, quisiera consultar por la promoción de cumpleaños en Santa Victoria.")}>Consultar por WhatsApp</a>
    </PageShell>
  );
}
