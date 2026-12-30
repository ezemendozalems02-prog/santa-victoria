"use server";
import { revalidatePath } from "next/cache";
import type { ActionResult } from "@/components/admin/action-form";
import { requireAdmin } from "@/lib/auth";
import { settingsSchema } from "@/lib/settings";

export async function saveSettings(labels: Record<string, string>, form: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = settingsSchema.required().safeParse({ ...Object.fromEntries(form), promo_active: form.has("promo_active") });
  if (!parsed.success) {
    const { path, message } = parsed.error.issues[0];
    return { ok: false, message: `${labels[String(path[0])] ?? path[0]}: ${message}` };
  }
  const { error } = await supabase.from("site_settings").upsert({ id: 1, data: parsed.data, updated_at: new Date().toISOString() });
  if (error) { console.error("settings", error.message); return { ok: false, message: "No se pudo guardar. Probá de nuevo." }; }
  revalidatePath("/", "layout");
  return { ok: true, message: "Cambios guardados. Ya se ven en el sitio." };
}
