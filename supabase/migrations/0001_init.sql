-- SANTA VICTORIA · esquema, permisos y seguridad (RLS)

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- ───────────── Administradores ─────────────
create table public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;
revoke all on public.admin_users from anon, authenticated;

create function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admin_users where user_id = (select auth.uid())) $$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated, service_role;

-- ───────────── Opiniones ─────────────
create table public.customer_feedback (
  id uuid primary key default gen_random_uuid(),
  rating integer not null check (rating between 1 and 5),
  categories text[] not null default '{}' check (cardinality(categories) <= 10),
  comment text check (char_length(comment) between 1 and 1500),
  customer_name text check (char_length(customer_name) between 1 and 80),
  created_at timestamptz not null default now(),
  source text not null default 'web' check (source ~ '^[a-z0-9-]{1,40}$'),
  status text not null default 'pending' check (status in ('pending', 'reviewed'))
);
create index customer_feedback_created_at_idx on public.customer_feedback (created_at desc);
create index customer_feedback_rating_idx on public.customer_feedback (rating, created_at desc);
create index customer_feedback_categories_idx on public.customer_feedback using gin (categories);

alter table public.customer_feedback enable row level security;
-- El público no lee ni escribe la tabla: las altas entran por submit_feedback(),
-- que solo puede ejecutar el servidor. El administrador lee, y solo puede cambiar el estado.
revoke all on public.customer_feedback from anon, authenticated;
grant select, update (status) on public.customer_feedback to authenticated;
grant all on public.customer_feedback to service_role;
create policy "admin lee opiniones" on public.customer_feedback
  for select to authenticated using ((select public.is_admin()));
create policy "admin cambia estado" on public.customer_feedback
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- Anti-spam: huella anónima que rota cada día y se borra a las 24 h. No se guarda la IP.
create table private.feedback_hits (
  client_hash text not null,
  created_at timestamptz not null default now()
);
create index feedback_hits_idx on private.feedback_hits (created_at, client_hash);

create function public.submit_feedback(
  p_id uuid, p_rating integer, p_categories text[], p_comment text,
  p_customer_name text, p_source text, p_client_hash text
) returns text
language plpgsql security definer set search_path = ''
as $$
begin
  -- El mismo id siempre es la misma opinión: reintentos y dobles toques no duplican.
  if exists (select 1 from public.customer_feedback where id = p_id) then
    update public.customer_feedback
       set rating = p_rating, categories = p_categories, comment = p_comment, customer_name = p_customer_name
     where id = p_id
       and comment is null                             -- una vez enviada, queda cerrada
       and created_at > now() - interval '1 day';
    return 'ok';
  end if;

  delete from private.feedback_hits where created_at < now() - interval '1 day';
  -- El límite por conexión es amplio porque todas las mesas comparten el wifi del local.
  if (select count(*) from private.feedback_hits
       where client_hash = p_client_hash and created_at > now() - interval '10 minutes') >= 40
     or (select count(*) from private.feedback_hits
       where created_at > now() - interval '10 minutes') >= 400 then
    return 'rate_limited';
  end if;
  insert into private.feedback_hits (client_hash) values (p_client_hash);

  insert into public.customer_feedback (id, rating, categories, comment, customer_name, source)
  values (p_id, p_rating, p_categories, p_comment, p_customer_name, p_source)
  on conflict (id) do nothing;
  return 'ok';
end $$;
revoke all on function public.submit_feedback from public, anon, authenticated;
grant execute on function public.submit_feedback to service_role;

-- Estadísticas agregadas en la base (respeta RLS: sin ser admin devuelve ceros).
create function public.feedback_stats(p_from date default null, p_to date default null, p_bucket text default 'day')
returns jsonb language sql stable security invoker set search_path = ''
as $$
  with f as (
    select rating, categories, (created_at at time zone 'America/Argentina/Buenos_Aires') as local_at
    from public.customer_feedback
    where (p_from is null or created_at >= p_from::timestamp at time zone 'America/Argentina/Buenos_Aires')
      and (p_to is null or created_at < (p_to + 1)::timestamp at time zone 'America/Argentina/Buenos_Aires')
  ),
  b as (select case when p_bucket in ('day', 'week', 'month') then p_bucket else 'day' end as unit),
  slots as (
    select generate_series(
      date_trunc(b.unit, coalesce(p_from::timestamp, (select min(local_at) from f))),
      date_trunc(b.unit, coalesce(p_to::timestamp, (select max(local_at) from f))),
      ('1 ' || b.unit)::interval) as slot
    from b
  ),
  grouped as (
    select date_trunc(b.unit, f.local_at) as slot, count(*) as n, round(avg(f.rating), 2) as average
    from f, b group by 1
  ),
  cats as (
    select c.name, count(*) filter (where rating <= 3) as negative, count(*) filter (where rating >= 4) as positive
    from f, unnest(f.categories) as c (name) group by c.name
  )
  select jsonb_build_object(
    'total', (select count(*) from f),
    'average', (select round(avg(rating), 2) from f),
    'counts', (select jsonb_agg((select count(*) from f where rating = r) order by r) from generate_series(1, 5) r),
    'series', coalesce((select jsonb_agg(jsonb_build_object(
        'date', to_char(s.slot, 'YYYY-MM-DD'), 'count', coalesce(g.n, 0), 'average', g.average) order by s.slot)
        from slots s left join grouped g using (slot)), '[]'),
    'negative', coalesce((select jsonb_agg(jsonb_build_object('name', name, 'count', negative) order by negative desc, name)
        from cats where negative > 0), '[]'),
    'positive', coalesce((select jsonb_agg(jsonb_build_object('name', name, 'count', positive) order by positive desc, name)
        from cats where positive > 0), '[]')
  )
$$;
revoke all on function public.feedback_stats from public, anon;
grant execute on function public.feedback_stats to authenticated;

-- Reservado para el análisis con inteligencia artificial (futura actualización).
create table public.feedback_insights (
  id uuid primary key default gen_random_uuid(),
  period_from date not null,
  period_to date not null,
  summary text not null,
  details jsonb not null default '{}',
  model text,
  created_at timestamptz not null default now()
);
alter table public.feedback_insights enable row level security;
revoke all on public.feedback_insights from anon, authenticated;
grant select on public.feedback_insights to authenticated;
grant all on public.feedback_insights to service_role;
create policy "admin lee análisis" on public.feedback_insights
  for select to authenticated using ((select public.is_admin()));

-- ───────────── Contenido público editable ─────────────
create table public.site_settings (
  id integer primary key default 1 check (id = 1),
  data jsonb not null default '{}',
  updated_at timestamptz not null default now()
);
insert into public.site_settings (id) values (1);

create table public.menus (
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  name text not null,
  description text not null default '',
  price_cash integer check (price_cash >= 0),
  price_card integer check (price_card >= 0),
  image_url text,
  position integer not null default 0,
  visible boolean not null default true
);
create table public.menu_categories (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  position integer not null default 0
);
create table public.menu_items (
  id uuid primary key default gen_random_uuid(),
  menu_id text not null references public.menus (id) on delete cascade,
  category_id text not null references public.menu_categories (id) on delete restrict,
  name text not null,
  description text not null default '',
  price integer check (price >= 0),
  image_url text,
  position integer not null default 0,
  visible boolean not null default true
);
create index menu_items_menu_idx on public.menu_items (menu_id, category_id, position);

do $$
declare t text;
begin
  foreach t in array array['site_settings', 'menus', 'menu_categories', 'menu_items'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant insert, update, delete on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('create policy "lectura pública" on public.%I for select to anon, authenticated using (true)', t);
    execute format('create policy "admin agrega" on public.%I for insert to authenticated with check ((select public.is_admin()))', t);
    execute format('create policy "admin edita" on public.%I for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))', t);
    execute format('create policy "admin borra" on public.%I for delete to authenticated using ((select public.is_admin()))', t);
  end loop;
end $$;

-- ───────────── Fotos (Storage) ─────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 4194304, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;
create policy "admin sube fotos" on storage.objects
  for insert to authenticated with check (bucket_id = 'media' and (select public.is_admin()));
