import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/admin/action-form";
import { ImageField } from "@/components/admin/image-field";
import { Icon } from "@/components/icons";
import { requireAdmin } from "@/lib/auth";
import { fetchCarta, type Category, type Item } from "@/lib/content";
import { money } from "@/lib/format";
import { deleteItem, saveItem, saveMenu } from "../actions";

const plain = (n: number | null) => (n == null ? "" : n.toLocaleString("es-AR"));

export default async function MenuAdmin({ params }: PageProps<"/admin/carta/[menu]">) {
  const { supabase } = await requireAdmin();
  const { menu: id } = await params;
  const { menus, categories, items } = await fetchCarta(supabase);
  const menu = menus.find((m) => m.id === id);
  if (!menu) notFound();
  const own = items.filter((i) => i.menu_id === id);

  return (
    <div className="max-w-3xl">
      <Link href="/admin/carta" className="inline-flex min-h-11 items-center gap-2 font-medium"><Icon name="volver" className="size-5" /> Carta</Link>
      <h1 className="mt-2 font-display text-3xl">{menu.name}</h1>
      <ActionForm action={saveMenu.bind(null, id)} submit="Guardar menú" className="tarjeta mt-5 grid gap-4">
        <label><span className="etiqueta">Nombre</span><input name="name" defaultValue={menu.name} required maxLength={100} className="campo" /></label>
        <label><span className="etiqueta">Descripción</span><textarea name="description" rows={2} maxLength={400} defaultValue={menu.description} className="campo" /></label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label><span className="etiqueta">Precio en efectivo</span><input name="price_cash" inputMode="numeric" defaultValue={plain(menu.price_cash)} placeholder="Sin precio" className="campo" /></label>
          <label><span className="etiqueta">Precio con tarjeta o Mercado Pago</span><input name="price_card" inputMode="numeric" defaultValue={plain(menu.price_card)} placeholder="Sin precio" className="campo" /></label>
        </div>
        <ImageField name="image_url" label="Foto de portada" value={menu.image_url} removable />
        <Visible checked={menu.visible} />
      </ActionForm>

      <h2 className="mt-10 font-display text-2xl">Productos</h2>
      <details className="tarjeta mt-4" open={!own.length}>
        <summary className="text-lg font-semibold">Agregar un producto</summary>
        <ActionForm action={saveItem.bind(null, id, null)} submit="Agregar" resetOnSuccess className="mt-4 grid gap-4"><ItemFields categories={categories} /></ActionForm>
      </details>
      {categories.map((c) => {
        const list = own.filter((i) => i.category_id === c.id);
        return !!list.length && (
          <section key={c.id} className="mt-7">
            <h3 className="text-lg font-semibold text-teja">{c.name}</h3>
            <ul className="mt-2 grid gap-2">
              {list.map((i) => (
                <li key={i.id} className="tarjeta">
                  <details>
                    <summary><strong className="font-semibold">{i.name}</strong>{i.price != null && ` · ${money(i.price)}`}{!i.visible && " · oculto"}</summary>
                    <ActionForm action={saveItem.bind(null, id, i.id)} submit="Guardar producto" className="mt-4 grid gap-4"><ItemFields item={i} categories={categories} /></ActionForm>
                    <ActionForm action={deleteItem.bind(null, i.id)} submit="Borrar producto" buttonClass="boton-borde text-red-800" className="mt-3" confirm={`¿Borrar «${i.name}» de este menú?`} />
                  </details>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

const Visible = ({ checked }: { checked: boolean }) => (
  <label className="flex min-h-11 items-center gap-2"><input type="checkbox" name="visible" defaultChecked={checked} className="size-5 accent-teja" /> Mostrar en el sitio</label>
);

function ItemFields({ item, categories }: { item?: Item; categories: Category[] }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <label><span className="etiqueta">Nombre</span><input name="name" defaultValue={item?.name} required maxLength={100} className="campo" /></label>
        <label><span className="etiqueta">Categoría</span><select name="category_id" defaultValue={item?.category_id} required className="campo">{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label><span className="etiqueta">Precio (opcional)</span><input name="price" inputMode="numeric" defaultValue={plain(item?.price ?? null)} placeholder="Incluido en el menú" className="campo" /></label>
        <label><span className="etiqueta">Orden</span><input name="position" type="number" min={0} max={999} defaultValue={item?.position ?? 10} required className="campo" /></label>
      </div>
      <label><span className="etiqueta">Descripción (opcional)</span><textarea name="description" rows={2} maxLength={400} defaultValue={item?.description} className="campo" /></label>
      <ImageField name="image_url" label="Foto (opcional)" value={item?.image_url ?? null} removable />
      <Visible checked={item?.visible ?? true} />
    </>
  );
}
