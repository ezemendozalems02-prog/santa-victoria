// Genera supabase/seed.sql a partir de data/default-content.json.
import { readFileSync, writeFileSync } from "node:fs";
const c = JSON.parse(readFileSync("data/default-content.json", "utf8"));
const q = (v) => (v == null ? "null" : typeof v === "string" ? `'${v.replaceAll("'", "''")}'` : String(v));
const rows = (list, cols) => list.map((r) => `  (${cols.map((k) => q(r[k])).join(", ")})`).join(",\n");
const cat = ["id", "name", "position"];
const menu = ["id", "name", "description", "price_cash", "price_card", "image_url", "position", "visible"];
const item = ["menu_id", "category_id", "name", "description", "image_url", "position"];
writeFileSync("supabase/seed.sql", `-- Contenido inicial de la carta. Ejecutar UNA vez, después de la migración.
-- Si la carta ya tiene productos, no toca nada.
insert into public.menu_categories (${cat.join(", ")}) values
${rows(c.categories, cat)}
on conflict (id) do nothing;

insert into public.menus (${menu.join(", ")}) values
${rows(c.menus, menu)}
on conflict (id) do nothing;

insert into public.menu_items (${item.join(", ")})
select v.menu_id, v.category_id, v.name, coalesce(v.description, ''), v.image_url, v.position
from (values
${rows(c.items, item)}
) as v (${item.join(", ")})
where not exists (select 1 from public.menu_items);
`);
