import Link from "next/link";
import { Bars, Panel, TimeChart } from "@/components/admin/charts";
import { PeriodPicker } from "@/components/admin/period";
import { Stars } from "@/components/icons";
import { requireAdmin } from "@/lib/auth";
import { decimal } from "@/lib/format";
import { getPeriodStats, parsePeriod } from "@/lib/stats";

export default async function Dashboard({ searchParams }: PageProps<"/admin">) {
  const { supabase } = await requireAdmin();
  const period = parsePeriod((await searchParams).periodo);
  const [{ stats, bucket }, pending] = await Promise.all([
    getPeriodStats(supabase, period),
    supabase.from("customer_feedback").select("id", { count: "exact", head: true }).eq("status", "pending").not("comment", "is", null),
  ]);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl">Resumen</h1>
        <PeriodPicker value={period} base="/admin" />
      </div>
      {!!pending.count && (
        <Link href="/admin/opiniones?estado=pending&comentario=1" className="mt-5 block rounded-xl bg-crema px-5 py-3 font-medium underline-offset-4 hover:underline">
          {pending.count === 1 ? "Hay 1 comentario pendiente de revisar." : `Hay ${pending.count} comentarios pendientes de revisar.`} Verlos
        </Link>
      )}
      <dl className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-5">
        <div className="rounded-2xl bg-naranja p-5 lg:col-span-3"><dt className="font-medium">{period === "todo" ? "Promedio general" : "Promedio del período"}</dt><dd className="text-5xl font-semibold">{stats.average == null ? "Sin datos" : decimal(stats.average)}{stats.average != null && <span className="ml-2 text-lg font-normal">de 5</span>}</dd></div>
        <div className="rounded-2xl bg-negro p-5 text-crema lg:col-span-2"><dt className="font-medium">Opiniones recibidas</dt><dd className="text-5xl font-semibold">{stats.total}</dd></div>
        <div className="col-span-2 grid grid-cols-5 divide-x divide-marron/15 rounded-2xl bg-white lg:col-span-5">
          {stats.counts.map((n, i) => (
            <Link key={i} href={`/admin/opiniones?estrellas=${i + 1}`} className="px-1 py-4 text-center hover:bg-crema sm:px-4">
              <dt><span className="sm:hidden" aria-hidden="true">{i + 1} ★</span><span className="hidden sm:inline"><Stars value={i + 1} className="size-4" /></span></dt>
              <dd className="text-3xl font-semibold">{n}</dd>
            </Link>
          ))}
        </div>
      </dl>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel title="Distribución de puntuaciones"><Bars empty="Todavía no hay opiniones en este período." rows={[5, 4, 3, 2, 1].map((n) => ({ name: n === 1 ? "1 estrella" : `${n} estrellas`, count: stats.counts[n - 1] }))} /></Panel>
        <Panel title="Aspectos con más inconvenientes" note="Categorías elegidas en opiniones de 1 a 3 estrellas."><Bars rows={stats.negative} empty="Nadie marcó inconvenientes en este período." /></Panel>
        <Panel title="Evolución de la satisfacción" note="Promedio de estrellas."><TimeChart series={stats.series} bucket={bucket} kind="average" /></Panel>
        <Panel title="Respuestas por período" note="Cantidad de opiniones."><TimeChart series={stats.series} bucket={bucket} kind="count" /></Panel>
      </div>
    </>
  );
}
