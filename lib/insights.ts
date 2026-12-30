import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

/** Punto de entrada para el análisis con IA (futura actualización).
 *  Un proceso del servidor leerá customer_feedback y guardará su resumen en feedback_insights
 *  con la clave secreta; Estadísticas ya muestra el último que encuentre. */
export type Insight = { summary: string; period_from: string; period_to: string; created_at: string };

export async function getLatestInsight(supabase: SupabaseClient): Promise<Insight | null> {
  const { data } = await supabase.from("feedback_insights").select("summary, period_from, period_to, created_at")
    .order("created_at", { ascending: false }).limit(1).maybeSingle();
  return data;
}
