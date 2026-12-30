import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/admin/action-form";
import { Icon } from "@/components/icons";
import { requireAdmin } from "@/lib/auth";
import { fetchCarta } from "@/lib/content";
import { money } from "@/lib/format";
import { deleteCategory, saveCategory } from "./actions";

export const metadata: Metadata = { title: "Carta" };

export default async function CartaAdmin() {
  const { supabase } = await requireAdmin();
  const { menus, categories, items } = await fetchCarta(supabase);
  return (
    <>
      <h1 className="font-display text-3xl">Carta</h1>
      <p className="mt-1 text-marron">Entrá a un menú para cambiar precios, productos y fotos.</p>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {menus.map((m) => {
          const n = items.filter((i) => i.menu_id === m.id).length;
          return <li key={m.id}><Link href={`/admin/carta/${m.id}`} className="tarjeta flex items-center gap-4 hover:bg-crema">
            <span className="flex-1"><strong className="block text-xl font-semibold">{m.name}</strong><span className="text-marron">{n === 1 ? "1 producto" : `${n} productos`}{m.price_cash != null && `, ${money(m.price_cash)} en efectivo`}{!m.visible && ", oculto"}</span></span><Icon name="flecha" />
          </Link></li>;
        })}
      </ul>
      <h2 className="mt-10 font-display text-2xl">Categorías</h2>
      <p className="text-marron">Son las mismas para todos los menús. En el sitio aparecen solo las que tienen productos, de menor a mayor orden.</p>
      <ul className="mt-4 grid gap-3">
        {categories.map((c) => (
          <li key={c.id} className="tarjeta flex flex-wrap items-end gap-4">
            <ActionForm action={saveCategory.bind(null, c.id)} submit="Guardar" buttonClass="boton-oscuro" className="flex flex-wrap items-end gap-3"><CategoryFields name={c.name} position={c.position} /></ActionForm>
            <ActionForm action={deleteCategory.bind(null, c.id)} submit="Borrar" buttonClass="boton-borde text-red-800" confirm={`¿Borrar la categoría «${c.name}»?`} />
          </li>
        ))}
        <li className="tarjeta"><ActionForm action={saveCategory.bind(null, null)} submit="Agregar categoría" resetOnSuccess className="flex flex-wrap items-end gap-3"><CategoryFields name="" position={(categories.at(-1)?.position ?? 0) + 1} /></ActionForm></li>
      </ul>
    </>
  );
}

const CategoryFields = ({ name, position }: { name: string; position: number }) => (
  <>
    <label className="w-56"><span className="etiqueta">Nombre</span><input name="name" defaultValue={name} required maxLength={100} className="campo" /></label>
    <label className="w-24"><span className="etiqueta">Orden</span><input name="position" type="number" min={0} max={999} defaultValue={position} required className="campo" /></label>
  </>
);
