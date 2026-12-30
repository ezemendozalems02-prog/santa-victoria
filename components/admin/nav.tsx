"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [["/admin", "Resumen"], ["/admin/opiniones", "Opiniones"], ["/admin/estadisticas", "Estadísticas"], ["/admin/carta", "Carta"], ["/admin/qr", "Código QR"], ["/admin/configuracion", "Configuración"]] as const;

export function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="Panel" className="-mx-5 flex gap-1 overflow-x-auto px-5">
      {LINKS.map(([href, label]) => {
        const active = href === "/admin" ? path === href : path.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined}
            className="inline-flex min-h-12 items-center border-b-4 border-transparent px-3 font-medium whitespace-nowrap text-crema/85 hover:text-white aria-[current=page]:border-naranja aria-[current=page]:text-white">{label}</Link>
        );
      })}
    </nav>
  );
}
