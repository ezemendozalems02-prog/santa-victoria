import type { Metadata } from "next";
import { ActionForm } from "@/components/admin/action-form";
import { ImageField } from "@/components/admin/image-field";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/content";
import type { Settings } from "@/lib/settings";
import { saveSettings } from "./actions";

export const metadata: Metadata = { title: "Configuración" };

type Field = [key: keyof Settings, label: string, kind?: "area" | "url" | "image" | "check", help?: string];
const GROUPS: [string, Field[]][] = [
  ["Datos del comercio", [
    ["business_name", "Nombre del establecimiento"],
    ["whatsapp", "Número de WhatsApp", undefined, "Con código de país, por ejemplo +5492324522091."],
    ["google_review_url", "Enlace de Google Reviews", "url", "Se muestra a todos los clientes, sin importar la puntuación."],
    ["instagram_url", "Enlace de Instagram", "url"], ["address", "Dirección"], ["opening_hours", "Días y horarios", "area"],
    ["logo_url", "Logotipo", "image"], ["hero_image_url", "Foto principal", "image"]]],
  ["Mensajes de bienvenida", [["welcome_title", "Título principal"], ["welcome_tagline", "Texto debajo del nombre"]]],
  ["Descuento con voucher", [["promo_active", "Mostrar la promoción en el sitio", "check"], ["promo_percent", "Porcentaje de descuento"], ["promo_terms", "Condiciones", "area"]]],
  ["Encuesta: primera pantalla", [["feedback_title", "Título"], ["feedback_text", "Texto", "area"]]],
  ["Encuesta: 1, 2 o 3 estrellas", [["low_title", "Título"], ["low_text", "Texto", "area"]]],
  ["Encuesta: 4 o 5 estrellas", [["high_title", "Título"], ["high_text", "Texto", "area"]]],
  ["Encuesta: agradecimiento final", [["thanks_title", "Título"], ["thanks_text", "Texto", "area"]]],
];
const LABELS = Object.fromEntries(GROUPS.flatMap(([g, fields]) => fields.map(([k, l]) => [k, `${g}, ${l.toLowerCase()}`])));

export default async function ConfiguracionPage() {
  await requireAdmin();
  const s = await getSettings();
  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-3xl">Configuración</h1>
      <ActionForm action={saveSettings.bind(null, LABELS)} submit="Guardar cambios" className="mt-5 grid gap-5">
        {GROUPS.map(([group, fields]) => (
          <fieldset key={group} className="tarjeta grid gap-4">
            <legend className="float-left font-display text-xl">{group}</legend>
            {fields.map(([key, label, kind, help]) => {
              const value = s[key];
              if (kind === "image") return <ImageField key={key} name={key} label={label} value={String(value)} />;
              if (kind === "check") return <label key={key} className="flex min-h-11 items-center gap-2"><input type="checkbox" name={key} defaultChecked={!!value} className="size-5 accent-teja" />{label}</label>;
              return (
                <label key={key}><span className="etiqueta">{label}</span>
                  {kind === "area" ? <textarea name={key} rows={3} defaultValue={String(value)} className="campo" />
                    : <input name={key} type={kind === "url" ? "url" : "text"} defaultValue={key === "whatsapp" ? `+${value}` : String(value)} className="campo" />}
                  {help && <span className="mt-1 block text-[0.95rem] text-marron">{help}</span>}
                </label>
              );
            })}
          </fieldset>
        ))}
      </ActionForm>
    </div>
  );
}
