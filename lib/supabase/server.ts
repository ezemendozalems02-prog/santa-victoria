import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { supabaseEnv } from "@/lib/env";

function env() {
  if (!supabaseEnv) throw new Error("Falta configurar Supabase (ver .env.example).");
  return supabaseEnv;
}

/** Lectura pública, sin sesión. Sirve para páginas estáticas. */
export function publicClient() {
  return createClient(env().url, env().publishableKey, { auth: { persistSession: false } });
}

/** Clave secreta. Solo se usa para registrar opiniones. */
export function secretClient() {
  return createClient(env().url, env().secretKey, { auth: { persistSession: false } });
}

/** Actúa como el administrador que inició sesión: las políticas RLS deciden qué puede hacer. */
export async function sessionClient() {
  const store = await cookies();
  return createServerClient(env().url, env().publishableKey, {
    cookieOptions: { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" },
    cookies: {
      getAll: () => store.getAll(),
      setAll(list) {
        try {
          for (const { name, value, options } of list) store.set(name, value, options);
        } catch {
          // En Server Components no se pueden escribir cookies; las renueva proxy.ts.
        }
      },
    },
  });
}
