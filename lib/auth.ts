import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { supabaseEnv } from "@/lib/env";
import { sessionClient } from "@/lib/supabase/server";

/** Toda página y acción del panel pasa por acá antes de tocar datos. */
export const requireAdmin = cache(async () => {
  if (!supabaseEnv) redirect("/admin/login");
  const supabase = await sessionClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/admin/login");
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) redirect("/admin/login?error=permiso");
  return { supabase, email: data.user.email ?? "" };
});
