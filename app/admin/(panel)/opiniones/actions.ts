"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionResult } from "@/components/admin/action-form";
import { requireAdmin } from "@/lib/auth";

export async function setStatus(id: string, status: "pending" | "reviewed"): Promise<ActionResult | void> {
  const { supabase } = await requireAdmin();
  const input = z.object({ id: z.uuid(), status: z.enum(["pending", "reviewed"]) }).parse({ id, status });
  const { data, error } = await supabase.from("customer_feedback").update({ status: input.status }).eq("id", input.id).select("id");
  if (error || !data.length) return { ok: false, message: "No se pudo guardar el cambio." };
  revalidatePath("/admin", "layout");
}
