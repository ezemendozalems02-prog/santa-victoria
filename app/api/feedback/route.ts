import { createHmac } from "node:crypto";
import { supabaseEnv } from "@/lib/env";
import { feedbackSchema } from "@/lib/feedback";
import { today } from "@/lib/format";
import { secretClient } from "@/lib/supabase/server";

const reply = (status: number, error?: string) => Response.json(error ? { error } : { ok: true }, { status });

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (origin && URL.parse(origin)?.host !== host) return reply(403, "Origen no permitido.");

  const raw = await request.text();
  if (raw.length > 16_000) return reply(413, "El mensaje es demasiado largo.");
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return reply(400, "Datos inválidos.");
  }
  const parsed = feedbackSchema.safeParse(json);
  if (!parsed.success) return reply(400, "Revisá los datos e intentá de nuevo.");
  const f = parsed.data;
  if (f.website) return reply(200); // bot: se descarta sin avisarle

  if (!supabaseEnv) return reply(503, "El registro de opiniones todavía no está configurado.");

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "sin-ip";
  const { data, error } = await secretClient().rpc("submit_feedback", {
    p_id: f.id, p_rating: f.rating, p_categories: f.categories, p_comment: f.comment,
    p_customer_name: f.customer_name, p_source: f.source,
    p_client_hash: createHmac("sha256", supabaseEnv.secretKey).update(`${today()}|${ip}`).digest("hex"),
  });
  if (error) {
    console.error("submit_feedback", error.message);
    return reply(502, "No pudimos guardar tu opinión.");
  }
  if (data === "rate_limited") return reply(429, "Recibimos muchos envíos juntos. Probá en unos minutos.");
  return reply(200);
}
