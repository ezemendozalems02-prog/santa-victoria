"use client";
import { useEffect, useRef, useState } from "react";
import type { FeedbackStats } from "@/lib/feedback";
import { decimal } from "@/lib/format";

/* Una sola serie por gráfico, un solo tono (teja: contraste suficiente sobre blanco). */

export function Panel({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return <section className="tarjeta min-w-0"><h2 className="text-lg font-semibold">{title}</h2>{note && <p className="text-marron">{note}</p>}<div className="mt-4">{children}</div></section>;
}

export function Bars({ rows, empty }: { rows: { name: string; count: number }[]; empty: string }) {
  const max = Math.max(...rows.map((r) => r.count), 0);
  if (!max) return <p className="py-6 text-marron">{empty}</p>;
  return (
    <ul className="grid gap-2.5">
      {rows.map((r) => (
        <li key={r.name} className="grid grid-cols-[8.5rem_1fr] items-center gap-3 sm:grid-cols-[11rem_1fr]">
          <span className="text-[0.95rem] leading-tight">{r.name}</span>
          <span className="flex items-center gap-2 border-l border-marron/30">
            <span className="h-5 rounded-r bg-teja" style={{ width: `calc((100% - 3rem) * ${r.count / max})` }} />
            <span className="font-medium tabular-nums">{r.count}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

const day = (iso: string, bucket: string) =>
  new Date(iso + "T00:00:00Z").toLocaleDateString("es-AR", bucket === "month" ? { timeZone: "UTC", month: "short", year: "numeric" } : { timeZone: "UTC", day: "numeric", month: "short" });

export function TimeChart({ series, bucket, kind }: { series: FeedbackStats["series"]; bucket: string; kind: "average" | "count" }) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(520);
  const [active, setActive] = useState<number | null>(null);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    if (box.current) ro.observe(box.current);
    return () => ro.disconnect();
  }, []);
  if (!series.some((p) => p.count)) return <p className="py-6 text-marron">Todavía no hay opiniones en este período.</p>;

  const H = 210, left = 30, right = 12, top = 12, bottom = 28;
  const step0 = Math.max(1, Math.ceil(Math.max(...series.map((p) => p.count)) / 4));
  const [min, max, tick] = kind === "average" ? [1, 5, 1] : [0, step0 * 4, step0];
  const slot = (width - left - right) / series.length;
  const x = (i: number) => left + slot * (i + 0.5);
  const y = (v: number) => top + (H - top - bottom) * (1 - (v - min) / (max - min));
  const ticks = Array.from({ length: Math.round((max - min) / tick) + 1 }, (_, i) => min + i * tick);
  const every = Math.ceil(series.length / Math.max(2, Math.floor(width / 85)));
  // Los días sin opiniones no tienen promedio: la línea une los días que sí tienen dato.
  const points = series.flatMap((p, i) => (p.average == null ? [] : [{ i, v: p.average }]));
  const text = (p: FeedbackStats["series"][number]) => `${p.average == null ? "Sin opiniones" : `${decimal(p.average)} de promedio, ${p.count} ${p.count === 1 ? "opinión" : "opiniones"}`}`;
  const when = (iso: string) => (bucket === "week" ? "Semana del " : "") + day(iso, bucket);
  const barW = Math.min(24, Math.max(2, slot - 2));
  const hover = active != null ? series[active] : null;

  return (
    <div ref={box} className="relative">
      <svg width={width} height={H} role="img" tabIndex={0} className="block max-w-full touch-pan-y"
        aria-label={kind === "average" ? "Promedio de estrellas por fecha" : "Cantidad de respuestas por fecha"}
        onPointerMove={(e) => { const px = e.clientX - e.currentTarget.getBoundingClientRect().left; setActive(Math.min(series.length - 1, Math.max(0, Math.floor((px - left) / slot)))); }}
        onPointerLeave={() => setActive(null)} onBlur={() => setActive(null)}
        onKeyDown={(e) => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { e.preventDefault(); setActive((a) => Math.min(series.length - 1, Math.max(0, (a ?? (d > 0 ? -1 : series.length)) + d))); } }}>
        {ticks.map((t) => <g key={t}><line x1={left} x2={width - right} y1={y(t)} y2={y(t)} className="stroke-marron/15" /><text x={left - 8} y={y(t) + 4} textAnchor="end" className="fill-marron text-xs tabular-nums">{t}</text></g>)}
        {series.map((p, i) => i % every === 0 && <text key={p.date} x={x(i)} y={H - 8} textAnchor={i === 0 && slot < 40 ? "start" : "middle"} className="fill-marron text-xs">{day(p.date, bucket)}</text>)}
        {kind === "count"
          ? series.map((p, i) => { const h = y(0) - y(p.count), r = Math.min(4, h, barW / 2); return p.count > 0 && <path key={p.date} className={active === i ? "fill-negro" : "fill-teja"} d={`M${x(i) - barW / 2} ${y(0)}v${-(h - r)}q0 ${-r} ${r} ${-r}h${barW - 2 * r}q${r} 0 ${r} ${r}v${h - r}Z`} />; })
          : <>
              {active != null && <line x1={x(active)} x2={x(active)} y1={top} y2={y(min)} className="stroke-marron/50" />}
              <polyline points={points.map((p) => `${x(p.i)},${y(p.v)}`).join(" ")} fill="none" strokeWidth="2" strokeLinejoin="round" className="stroke-teja" />
              {points.map((p) => (points.length <= 12 || p.i === active) && <circle key={p.i} cx={x(p.i)} cy={y(p.v)} r={p.i === active ? 5.5 : 4} strokeWidth="2" className="fill-teja stroke-white" />)}
            </>}
      </svg>
      {hover && active != null && (
        <div role="status" className="pointer-events-none absolute top-0 z-10 w-44 rounded-lg bg-negro px-3 py-2 text-sm text-crema" style={{ left: Math.min(width - 176, Math.max(0, x(active) + (x(active) > width / 2 ? -188 : 12))) }}>
          <strong className="block">{when(hover.date)}</strong>{text(hover)}
        </div>
      )}
      <details className="mt-2 text-[0.95rem]">
        <summary className="inline-flex min-h-11 items-center text-marron underline underline-offset-4">Ver como tabla</summary>
        <div className="max-h-64 overflow-auto"><table className="w-full text-left tabular-nums">
          <thead><tr><th className="py-1">Fecha</th><th>Opiniones</th><th>Promedio</th></tr></thead>
          <tbody>{series.filter((p) => p.count).map((p) => <tr key={p.date} className="border-t border-marron/15"><td className="py-1">{when(p.date)}</td><td>{p.count}</td><td>{p.average == null ? "" : decimal(p.average)}</td></tr>)}</tbody>
        </table></div>
      </details>
    </div>
  );
}
