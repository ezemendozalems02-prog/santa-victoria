import type { Metadata } from "next";
import Link from "next/link";
import { StatusButton, StatusTag } from "@/components/admin/status-button";
import { Stars } from "@/components/icons";
import { requireAdmin } from "@/lib/auth";
import { FEEDBACK_CATEGORIES, type FeedbackRow } from "@/lib/feedback";
import { dateTime } from "@/lib/format";

export const metadata: Metadata = { title: "Opiniones" };
const PAGE = 20;
const isDay = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

export default async function OpinionesPage({ searchParams }: PageProps<"/admin/opiniones">) {
  const { supabase } = await requireAdmin();
  const params = await searchParams;
  const get = (k: string) => (typeof params[k] === "string" ? params[k] : "");
  const f = { estrellas: get("estrellas"), categoria: get("categoria"), estado: get("estado"), desde: get("desde"), hasta: get("hasta"), comentario: get("comentario") };
  const page = Math.max(1, Math.floor(Number(get("pagina"))) || 1);

  let query = supabase.from("customer_feedback").select("*", { count: "exact" });
  if (/^[1-5]$/.test(f.estrellas)) query = query.eq("rating", Number(f.estrellas));
  if ((FEEDBACK_CATEGORIES as readonly string[]).includes(f.categoria)) query = query.contains("categories", [f.categoria]);
  if (f.estado === "pending" || f.estado === "reviewed") query = query.eq("status", f.estado);
  if (f.comentario) query = query.not("comment", "is", null);
  if (isDay(f.desde)) query = query.gte("created_at", `${f.desde}T00:00:00-03:00`);
  if (isDay(f.hasta)) query = query.lte("created_at", `${f.hasta}T23:59:59.999-03:00`);
  const { data, count, error } = await query.order("created_at", { ascending: false }).range((page - 1) * PAGE, page * PAGE - 1);
  if (error && error.code !== "PGRST103") throw new Error(error.message); // PGRST103: página fuera de rango
  const rows = (data ?? []) as FeedbackRow[];

  const href = (patch: Record<string, string>) => {
    const q = new URLSearchParams(Object.entries({ ...f, ...patch }).filter(([, v]) => v));
    return `/admin/opiniones${q.size ? `?${q}` : ""}`;
  };

  return (
    <>
      <h1 className="font-display text-3xl">Opiniones de clientes</h1>
      <nav aria-label="Estrellas" className="mt-5 flex flex-wrap gap-1.5">
        {["", "1", "2", "3", "4", "5"].map((n) => (
          <Link key={n} href={href({ estrellas: n })} aria-current={f.estrellas === n ? "true" : undefined}
            className="inline-flex min-h-11 items-center rounded-full border border-marron/40 px-4 font-medium hover:bg-crema aria-[current=true]:border-negro aria-[current=true]:bg-negro aria-[current=true]:text-crema">
            {n ? `${n} ${n === "1" ? "estrella" : "estrellas"}` : "Todas"}
          </Link>
        ))}
      </nav>
      <form key={JSON.stringify(f)} className="mt-4 grid grid-cols-2 items-end gap-3 lg:grid-cols-5">
        {f.estrellas && <input type="hidden" name="estrellas" value={f.estrellas} />}
        <label><span className="etiqueta">Desde</span><input type="date" name="desde" defaultValue={f.desde} className="campo" /></label>
        <label><span className="etiqueta">Hasta</span><input type="date" name="hasta" defaultValue={f.hasta} className="campo" /></label>
        <label><span className="etiqueta">Categoría</span><select name="categoria" defaultValue={f.categoria} className="campo"><option value="">Todas</option>{FEEDBACK_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label><span className="etiqueta">Estado</span><select name="estado" defaultValue={f.estado} className="campo"><option value="">Todos</option><option value="pending">Pendientes</option><option value="reviewed">Revisadas</option></select></label>
        <label className="flex min-h-12 items-center gap-2"><input type="checkbox" name="comentario" value="1" defaultChecked={!!f.comentario} className="size-5 accent-teja" /> Solo con comentario</label>
        <div className="col-span-2 flex items-center gap-4 lg:col-span-5"><button className="boton boton-oscuro min-h-12 text-base">Aplicar filtros</button><Link href="/admin/opiniones" className="underline underline-offset-4">Limpiar</Link></div>
      </form>

      <p className="mt-8 font-medium">{count === 1 ? "1 opinión" : `${count ?? 0} opiniones`}</p>
      {!rows.length && <p className="tarjeta mt-3">No hay opiniones con estos filtros.</p>}
      <ul className="mt-3 grid gap-3">
        {rows.map((r) => (
          <li key={r.id} className="tarjeta">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Stars value={r.rating} />
              <strong className="font-semibold">{r.customer_name ?? "Sin nombre"}</strong>
              <time dateTime={r.created_at} className="text-marron">{dateTime(r.created_at)}</time>
              <span className="sm:ml-auto"><StatusTag status={r.status} /></span>
            </div>
            {!!r.categories.length && <p className="mt-2 font-medium text-teja">{r.categories.join(" · ")}</p>}
            <p className={`mt-2 max-w-prose wrap-anywhere whitespace-pre-wrap ${r.comment ? "" : "text-marron"}`}>{r.comment ?? "Dejó solo la puntuación."}</p>
            <div className="mt-4 flex flex-wrap items-center gap-4"><StatusButton id={r.id} status={r.status} /><Link href={`/admin/opiniones/${r.id}`} className="inline-flex min-h-11 items-center underline underline-offset-4">Ver detalle</Link></div>
          </li>
        ))}
      </ul>
      {(count ?? 0) > PAGE && (
        <nav aria-label="Páginas" className="mt-6 flex items-center justify-center gap-4">
          {page > 1 && <Link className="boton boton-borde min-h-12 text-base" href={href({ pagina: String(page - 1) })}>Más nuevas</Link>}
          <span>Página {page} de {Math.ceil((count ?? 0) / PAGE)}</span>
          {page * PAGE < (count ?? 0) && <Link className="boton boton-borde min-h-12 text-base" href={href({ pagina: String(page + 1) })}>Más antiguas</Link>}
        </nav>
      )}
    </>
  );
}
