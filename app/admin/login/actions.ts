"use server";
import { redirect } from "next/navigation";
import type { ActionResult } from "@/components/admin/action-form";
import { sessionClient } from "@/lib/supabase/server";

export async function login(form: FormData): Promise<ActionResult> {
  const supabase = await sessionClient();
  const { error } = await supabase.auth.signInWithPassword({ email: String(form.get("email")), password: String(form.get("password")) });
  if (error) {
    return { ok: false, message: error.status === 429 ? "Demasiados intentos. Esperá unos minutos." : error.status === 400 ? "El correo o la contraseña no coinciden." : "No pudimos conectar con el servidor. Probá de nuevo." };
  }
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) {
    await supabase.auth.signOut();
    return { ok: false, message: "Esta cuenta no tiene permiso para entrar al panel." };
  }
  redirect("/admin");
}

export async function logout() {
  await (await sessionClient()).auth.signOut();
  redirect("/admin/login");
}
