import type { Metadata } from "next";
import { Bars, Panel, TimeChart } from "@/components/admin/charts";
import { requireAdmin } from "@/lib/auth";
import { dateTime, decimal, today } from "@/lib/format";
import { getLatestInsight } from "@/lib/insights";
import { getStats } from "@/lib/stats";

export const metadata: Metadata = { title: "Estadísticas" };

export default async function EstadisticasPage() {
  const { supabase } = await requireAdmin();
  const [all, month, before, insight] = await Promise.all([
    getStats(supabase, null, null, "month"), getStats(supabase, today(-29), today(), "day"),
    getStats(supabase, today(-59), today(-30), "day"), getLatestInsight(supabase),
  ]);
  const share = (from: number, to: number) => (all.total ? Math.round((all.counts.slice(from - 1, to).reduce((a, b) => a + b, 0) / all.total) * 100) : 0);
  const diff = month.average != null && before.average != null ? month.average - before.average : null;
  const trend = month.average == null ? "No hubo opiniones en los últimos 30 días."
    : diff == null ? `Promedio de ${decimal(month.average)} en ${month.total} opiniones. Todavía no hay un mes anterior para comparar.`
    : Math.abs(diff) < 0.05 ? `Se mantuvo estable en ${decimal(month.average)} estrellas.`
    : `${diff > 0 ? "Subió" : "Bajó"} de ${decimal(before.average!)} a ${decimal(month.average)} estrellas respecto de los 30 días anteriores.`;
  const answer = (list: { name: string; count: number }[], empty: string) => {
    const top = list.filter((c) => c.count === list[0]?.count);
    return top.length ? `${top.map((c) => c.name).join(", ")} (${top[0].count} ${top[0].count === 1 ? "mención" : "menciones"}${top.length > 1 ? " cada una" : ""}).` : empty;
  };

  return (
    <>
      <h1 className="font-display text-3xl">Estadísticas</h1>
      <section className="mt-5 rounded-2xl bg-negro p-6 text-crema">
        <h2 className="text-lg font-semibold text-naranja">Resumen de satisfacción</h2>
        <p className="mt-2 text-xl">{all.total ? `De ${all.total} opiniones, el ${share(4, 5)}% fue de 4 o 5 estrellas y el ${share(1, 3)}% de 1 a 3. El promedio histórico es ${decimal(all.average!)}.` : "Cuando lleguen las primeras opiniones, vas a ver el resumen acá."}</p>
      </section>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel title="¿Qué aspecto recibe más comentarios positivos?" note={answer(all.positive, "Todavía nadie eligió un aspecto en opiniones de 4 o 5 estrellas.")}>{!!all.positive.length && <Bars rows={all.positive} empty="" />}</Panel>
        <Panel title="¿Qué inconveniente aparece con mayor frecuencia?" note={answer(all.negative, "Todavía nadie marcó inconvenientes.")}>{!!all.negative.length && <Bars rows={all.negative} empty="" />}</Panel>
        <Panel title="¿Cómo evolucionó la satisfacción en el último mes?" note={trend}><TimeChart series={month.series} bucket="day" kind="average" /></Panel>
        <Panel title="Análisis con inteligencia artificial">{insight
          ? <><p className="whitespace-pre-wrap">{insight.summary}</p><p className="mt-3 text-marron">Generado el {dateTime(insight.created_at)}</p></>
          : <p className="text-marron">Disponible en una próxima actualización. Las opiniones que recibas desde hoy ya van a servir para el análisis.</p>}</Panel>
      </div>
    </>
  );
}
