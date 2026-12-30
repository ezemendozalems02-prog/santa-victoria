import { ActionForm } from "@/components/admin/action-form";
import { Logo } from "@/components/logo";
import { getSettings } from "@/lib/content";
import { supabaseEnv } from "@/lib/env";
import { login } from "./actions";

export default async function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  const { error } = await searchParams;
  if (!supabaseEnv) {
    return (
      <main className="mx-auto max-w-lg px-5 py-16">
        <h1 className="font-display text-3xl">Falta conectar la base de datos</h1>
        <p className="mt-4">El panel necesita un proyecto de Supabase. Seguí los pasos de «Puesta en marcha» en el archivo README.md y completá <code>SUPABASE_URL</code>, <code>SUPABASE_PUBLISHABLE_KEY</code> y <code>SUPABASE_SECRET_KEY</code>.</p>
      </main>
    );
  }
  const settings = await getSettings();
  return (
    <main className="grid min-h-dvh place-items-center bg-naranja px-5 py-10">
      <div className="w-full max-w-sm">
        <div className="flex justify-center"><Logo src={settings.logo_url} name={settings.business_name} size={150} /></div>
        <div className="tarjeta mt-4">
          <h1 className="mb-5 font-display text-2xl">Panel de administración</h1>
          {error === "permiso" && <p className="mb-4 text-red-800">Esta cuenta no tiene permiso para entrar al panel.</p>}
          <ActionForm action={login} submit="Entrar" buttonClass="boton-oscuro w-full" className="grid gap-4">
            <div><label className="etiqueta" htmlFor="email">Correo</label><input id="email" name="email" type="email" required autoComplete="username" className="campo" /></div>
            <div><label className="etiqueta" htmlFor="password">Contraseña</label><input id="password" name="password" type="password" required autoComplete="current-password" className="campo" /></div>
          </ActionForm>
        </div>
      </div>
    </main>
  );
}
