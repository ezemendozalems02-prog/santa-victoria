"use server";
import { randomUUID } from "node:crypto";
import { requireAdmin } from "@/lib/auth";

const TYPES: Record<string, string> = { "image/webp": "webp", "image/png": "png", "image/jpeg": "jpg" };

export async function uploadImage(form: FormData): Promise<{ url?: string; error?: string }> {
  const { supabase } = await requireAdmin();
  const file = form.get("file");
  if (!(file instanceof File) || !TYPES[file.type]) return { error: "Usá una imagen JPG, PNG o WebP." };
  const path = `${randomUUID()}.${TYPES[file.type]}`;
  const { error } = await supabase.storage.from("media").upload(path, file, { contentType: file.type, cacheControl: "31536000" });
  if (error) { console.error("upload", error.message); return { error: "No se pudo subir la foto. Probá de nuevo." }; }
  return { url: supabase.storage.from("media").getPublicUrl(path).data.publicUrl };
}
