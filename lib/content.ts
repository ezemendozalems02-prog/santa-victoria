import "server-only";
import { cache } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import defaults from "@/data/default-content.json";
import { supabaseEnv } from "@/lib/env";
import { defaultSettings, readSettings, type Settings } from "@/lib/settings";
import { publicClient } from "@/lib/supabase/server";

export type Menu = {
  id: string; name: string; description: string; price_cash: number | null; price_card: number | null;
  image_url: string | null; position: number; visible: boolean;
};
export type Category = { id: string; name: string; position: number };
export type Item = {
  id: string; menu_id: string; category_id: string; name: string; description: string;
  price: number | null; image_url: string | null; position: number; visible: boolean;
};
export type Carta = { menus: Menu[]; categories: Category[]; items: Item[] };

const defaultCarta: Carta = {
  menus: defaults.menus,
  categories: defaults.categories,
  items: defaults.items.map((item, i) => ({ id: String(i), description: "", price: null, image_url: null, visible: true, ...item })),
};

/** Sin Supabase conectado se muestra el contenido inicial. Si la base falla, se lanza el error
 *  para que Next conserve la última versión buena de la página en vez de mostrar precios viejos. */
export const getSettings = cache(async (): Promise<Settings> => {
  if (!supabaseEnv) return defaultSettings;
  const { data, error } = await publicClient().from("site_settings").select("data").eq("id", 1).maybeSingle();
  if (error) throw new Error(`No se pudo leer la configuración: ${error.message}`);
  return readSettings(data?.data);
});

export async function fetchCarta(client: SupabaseClient): Promise<Carta> {
  const [menus, categories, items] = await Promise.all([
    client.from("menus").select("*").order("position"),
    client.from("menu_categories").select("*").order("position"),
    client.from("menu_items").select("*").order("position").order("name"),
  ]);
  const error = menus.error ?? categories.error ?? items.error;
  if (error) throw new Error(`No se pudo leer la carta: ${error.message}`);
  return { menus: menus.data!, categories: categories.data!, items: items.data! };
}

export const getCarta = cache(async (): Promise<Carta> => {
  const carta = supabaseEnv ? await fetchCarta(publicClient()) : defaultCarta;
  return { ...carta, menus: carta.menus.filter((m) => m.visible), items: carta.items.filter((i) => i.visible) };
});
