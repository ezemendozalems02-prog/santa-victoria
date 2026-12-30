import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { StatusButton, StatusTag } from "@/components/admin/status-button";
import { Icon, Stars } from "@/components/icons";
import { requireAdmin } from "@/lib/auth";
import type { FeedbackRow } from "@/lib/feedback";
import { dateTime } from "@/lib/format";

export const metadata: Metadata = { title: "Detalle de la opinión" };
const SOURCES: Record<string, string> = { web: "Página web", mesa: "Código QR de la mesa" };

export default async function OpinionPage({ params }: PageProps<"/admin/opiniones/[id]">) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const { data, error } = await supabase.from("customer_feedback").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) notFound();
  const r = data as FeedbackRow;
  const rows: [string, React.ReactNode][] = [
    ["Puntuación", <Stars key="s" value={r.rating} />], ["Nombre", r.customer_name ?? "No lo indicó"], ["Fecha y hora", dateTime(r.created_at)],
    ["Aspectos", r.categories.join(", ") || "No eligió ninguno"], ["Origen", SOURCES[r.source] ?? r.source], ["Estado", <StatusTag key="t" status={r.status} />],
  ];
  return (
    <div className="max-w-2xl">
      <Link href="/admin/opiniones" className="inline-flex min-h-11 items-center gap-2 font-medium"><Icon name="volver" className="size-5" /> Todas las opiniones</Link>
      <h1 className="mt-2 font-display text-3xl">Detalle de la opinión</h1>
      <div className="tarjeta mt-5">
        <p className="text-xl wrap-anywhere whitespace-pre-wrap">{r.comment ?? "Dejó solo la puntuación, sin comentario."}</p>
        <dl className="mt-6 grid gap-3 border-t border-marron/20 pt-5">{rows.map(([k, v]) => <div key={k} className="grid grid-cols-[8rem_1fr] gap-3"><dt className="text-marron">{k}</dt><dd>{v}</dd></div>)}</dl>
        <div className="mt-6"><StatusButton id={r.id} status={r.status} /></div>
      </div>
    </div>
  );
}
