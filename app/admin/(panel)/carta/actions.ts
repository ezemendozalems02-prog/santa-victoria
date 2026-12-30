"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionResult } from "@/components/admin/action-form";
import { requireAdmin } from "@/lib/auth";
import { imageValue } from "@/lib/settings";

const price = z.string().transform((v) => v.replace(/[$.\s]/g, "")).pipe(z.string().regex(/^\d{0,9}$/, "El precio tiene que ser un número entero, sin centavos.")).transform((v) => (v ? Number(v) : null));
const position = z.coerce.number({ error: "El orden tiene que ser un número." }).int().min(0).max(999);
const name = z.string().trim().min(1, "Falta el nombre.").max(100, "El nombre es demasiado largo.");
const description = z.string().trim().max(400, "La descripción es demasiado larga.");
const image = z.union([z.literal("").transform(() => null), imageValue]);
const visible = z.literal("on").optional().transform((v) => v === "on");

const menuSchema = z.object({ name, description, price_cash: price, price_card: price, image_url: image, visible });
const itemSchema = z.object({ name, description, price, image_url: image, position, visible, category_id: z.string().min(1) });
const categorySchema = z.object({ name, position });

function finish(error: { message: string; code?: string } | null, message: string): ActionResult {
  if (error) {
    console.error("carta", error.message);
    return { ok: false, message: error.code === "23503" || error.code === "23001" ? "No se puede: todavía tiene productos. Movelos o borralos primero." : "No se pudo guardar. Probá de nuevo." };
  }
  revalidatePath("/", "layout");
  return { ok: true, message };
}
const invalid = (e: z.ZodError): ActionResult => ({ ok: false, message: e.issues[0].message });
const fields = (form: FormData) => Object.fromEntries(form);

export async function saveMenu(id: string, form: FormData) {
  const { supabase } = await requireAdmin();
  const p = menuSchema.safeParse(fields(form));
  return p.success ? finish((await supabase.from("menus").update(p.data).eq("id", id)).error, "Menú guardado.") : invalid(p.error);
}
export async function saveItem(menuId: string, id: string | null, form: FormData) {
  const { supabase } = await requireAdmin();
  const p = itemSchema.safeParse(fields(form));
  if (!p.success) return invalid(p.error);
  const table = supabase.from("menu_items");
  const { error } = id ? await table.update(p.data).eq("id", id) : await table.insert({ ...p.data, menu_id: menuId });
  return finish(error, id ? "Producto guardado." : "Producto agregado.");
}
export async function deleteItem(id: string) {
  const { supabase } = await requireAdmin();
  return finish((await supabase.from("menu_items").delete().eq("id", id)).error, "Producto borrado.");
}
export async function saveCategory(id: string | null, form: FormData) {
  const { supabase } = await requireAdmin();
  const p = categorySchema.safeParse(fields(form));
  if (!p.success) return invalid(p.error);
  const table = supabase.from("menu_categories");
  const { error } = id ? await table.update(p.data).eq("id", id) : await table.insert(p.data);
  return finish(error, id ? "Categoría guardada." : "Categoría agregada.");
}
export async function deleteCategory(id: string) {
  const { supabase } = await requireAdmin();
  return finish((await supabase.from("menu_categories").delete().eq("id", id)).error, "Categoría borrada.");
}
