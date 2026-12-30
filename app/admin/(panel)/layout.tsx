import Link from "next/link";
import { logout } from "@/app/admin/login/actions";
import { AdminNav } from "@/components/admin/nav";
import { Logo } from "@/components/logo";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/content";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const s = await getSettings();
  return (
    <>
      <header className="no-imprimir bg-negro px-5 text-crema">
        <div className="mx-auto max-w-6xl">
          <div className="flex items-center gap-3 pt-3 pb-1">
            <Logo src={s.logo_url} name="" size={48} />
            <p className="flex-1 font-display text-xl">{s.business_name}</p>
            <Link href="/" className="hidden min-h-11 items-center px-2 underline underline-offset-4 sm:inline-flex">Ver el sitio</Link>
            <form action={logout}><button className="min-h-11 px-2 underline underline-offset-4">Salir</button></form>
          </div>
          <AdminNav />
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-8">{children}</main>
    </>
  );
}
