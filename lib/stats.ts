import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { FeedbackStats } from "@/lib/feedback";
import { today } from "@/lib/format";

type Bucket = "day" | "week" | "month";
export const PERIODS = { "7": "7 días", "30": "30 días", "90": "90 días", todo: "Todo" } as const;
export type Period = keyof typeof PERIODS;
export const parsePeriod = (v: unknown): Period => (typeof v === "string" && Object.hasOwn(PERIODS, v) ? (v as Period) : "todo");

export async function getStats(supabase: SupabaseClient, from: string | null, to: string | null, bucket: Bucket = "day") {
  const { data, error } = await supabase.rpc("feedback_stats", { p_from: from, p_to: to, p_bucket: bucket });
  if (error) throw new Error(error.message);
  return data as FeedbackStats;
}

/** Agrupa por día, semana o mes según cuánto tiempo abarque el período. */
export async function getPeriodStats(supabase: SupabaseClient, period: Period) {
  let days = Number(period);
  if (period === "todo") {
    const { data } = await supabase.from("customer_feedback").select("created_at").order("created_at").limit(1).maybeSingle();
    days = data ? (Date.now() - Date.parse(data.created_at)) / 86_400_000 : 0;
  }
  const bucket: Bucket = days <= 45 ? "day" : days <= 200 ? "week" : "month";
  return { bucket, stats: await getStats(supabase, period === "todo" ? null : today(1 - days), today(), bucket) };
}
