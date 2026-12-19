-- ============================================================
-- Mich iStore — base de datos completa (Supabase)
-- Tienda + panel + Costos y ventas + Clientes (fotos) + Egresos.
-- Se puede ejecutar varias veces sin romper nada.
-- ============================================================

-- 1) Productos (tienda)
create table if not exists public.productos (
  id              uuid primary key default gen_random_uuid(),
  modelo          text not null,
  gen             int,
  capacidad       text not null,
  color           text,
  hex             text not null default '#9CA3AF',
  estado          text not null check (estado in ('nuevo', 'seminuevo')),
  bateria         int  check (bateria between 1 and 100),
  stock           int  not null default 1 check (stock >= 0),
  precio          numeric(10,2) not null check (precio >= 0),
  precio_anterior numeric(10,2) check (precio_anterior >= 0),
  visible         boolean not null default true,
  destacado       boolean not null default false,
  fotos           text[]  not null default '{}',
  creado          timestamptz not null default now()
);

alter table public.productos
  add column if not exists incluye text[] not null default '{}';

create index if not exists productos_visible_idx on public.productos (visible, stock);

-- 2) ¿Quién es el administrador?
create or replace function public.es_admin()
returns boolean
language sql
stable
as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) = lower('vasqueznunez11@gmail.com')
$$;

-- 3) Seguridad de productos: el público solo ve lo visible y con stock;
--    solo el administrador ve todo, crea, edita y borra.
alter table public.productos enable row level security;

drop policy if exists "Público ve productos visibles" on public.productos;
create policy "Público ve productos visibles"
  on public.productos for select
  to anon, authenticated
  using (visible = true and stock > 0);

drop policy if exists "Admin ve todo" on public.productos;
create policy "Admin ve todo"
  on public.productos for select
  to authenticated
  using (public.es_admin());

drop policy if exists "Admin crea" on public.productos;
create policy "Admin crea"
  on public.productos for insert
  to authenticated
  with check (public.es_admin());

drop policy if exists "Admin edita" on public.productos;
create policy "Admin edita"
  on public.productos for update
  to authenticated
  using (public.es_admin())
  with check (public.es_admin());

drop policy if exists "Admin borra" on public.productos;
create policy "Admin borra"
  on public.productos for delete
  to authenticated
  using (public.es_admin());

-- 4) Fotos (bucket público para lectura)
insert into storage.buckets (id, name, public)
values ('productos', 'productos', true)
on conflict (id) do nothing;

drop policy if exists "Fotos: lectura pública" on storage.objects;
create policy "Fotos: lectura pública"
  on storage.objects for select
  using (bucket_id = 'productos');

drop policy if exists "Fotos: admin sube" on storage.objects;
create policy "Fotos: admin sube"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'productos' and public.es_admin());

drop policy if exists "Fotos: admin edita" on storage.objects;
create policy "Fotos: admin edita"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'productos' and public.es_admin());

drop policy if exists "Fotos: admin borra" on storage.objects;
create policy "Fotos: admin borra"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'productos' and public.es_admin());

-- ============================================================
-- 5) Costos y ventas (tu Excel de importación)
--    Datos privados: solo el administrador los ve.
-- ============================================================
create table if not exists public.costos (
  id           uuid primary key default gen_random_uuid(),
  modelo       text not null default '',
  usd          numeric(10,2) not null default 0 check (usd >= 0),
  tipo_cambio  numeric(8,4)  not null default 3.5 check (tipo_cambio > 0),
  impuestos    numeric(10,2) not null default 0 check (impuestos >= 0),
  modificacion numeric(10,2) not null default 0 check (modificacion >= 0),
  precio_venta numeric(10,2) check (precio_venta >= 0),
  fecha_venta  date,
  creado       timestamptz not null default now()
);

create index if not exists costos_fecha_idx on public.costos (fecha_venta);

-- 6) Ajustes (tipo de cambio por defecto)
create table if not exists public.ajustes (
  clave       text primary key,
  valor       jsonb not null,
  actualizado timestamptz not null default now()
);

insert into public.ajustes (clave, valor)
values ('tipo_cambio', '3.5')
on conflict (clave) do nothing;

-- 7) Seguridad de costos y ajustes (solo administrador)
alter table public.costos  enable row level security;
alter table public.ajustes enable row level security;

drop policy if exists "Admin ve costos" on public.costos;
create policy "Admin ve costos" on public.costos
  for select to authenticated using (public.es_admin());

drop policy if exists "Admin crea costos" on public.costos;
create policy "Admin crea costos" on public.costos
  for insert to authenticated with check (public.es_admin());

drop policy if exists "Admin edita costos" on public.costos;
create policy "Admin edita costos" on public.costos
  for update to authenticated using (public.es_admin()) with check (public.es_admin());

drop policy if exists "Admin borra costos" on public.costos;
create policy "Admin borra costos" on public.costos
  for delete to authenticated using (public.es_admin());

drop policy if exists "Admin ve ajustes" on public.ajustes;
create policy "Admin ve ajustes" on public.ajustes
  for select to authenticated using (public.es_admin());

drop policy if exists "Admin crea ajustes" on public.ajustes;
create policy "Admin crea ajustes" on public.ajustes
  for insert to authenticated with check (public.es_admin());

drop policy if exists "Admin edita ajustes" on public.ajustes;
create policy "Admin edita ajustes" on public.ajustes
  for update to authenticated using (public.es_admin()) with check (public.es_admin());

-- ============================================================
-- 8) Clientes: fotos de referencia que se muestran en la tienda
--    El público solo ve las fotos marcadas como visibles;
--    solo el administrador ve todas, crea, edita y borra.
-- ============================================================
create table if not exists public.testimonios (
  id      uuid primary key default gen_random_uuid(),
  foto    text not null,
  titulo  text,
  visible boolean not null default true,
  creado  timestamptz not null default now()
);

alter table public.testimonios enable row level security;

drop policy if exists "Público ve fotos visibles" on public.testimonios;
create policy "Público ve fotos visibles"
  on public.testimonios for select
  to anon, authenticated
  using (visible = true);

drop policy if exists "Admin ve todas las fotos" on public.testimonios;
create policy "Admin ve todas las fotos"
  on public.testimonios for select
  to authenticated
  using (public.es_admin());

drop policy if exists "Admin crea fotos" on public.testimonios;
create policy "Admin crea fotos"
  on public.testimonios for insert
  to authenticated
  with check (public.es_admin());

drop policy if exists "Admin edita fotos" on public.testimonios;
create policy "Admin edita fotos"
  on public.testimonios for update
  to authenticated
  using (public.es_admin())
  with check (public.es_admin());

drop policy if exists "Admin borra fotos" on public.testimonios;
create policy "Admin borra fotos"
  on public.testimonios for delete
  to authenticated
  using (public.es_admin());

grant select on public.testimonios to anon, authenticated;
grant insert, update, delete on public.testimonios to authenticated;

-- ============================================================
-- 9) NUEVO — Egresos: gastos extras del negocio (por mes)
--    Datos privados: solo el administrador los ve.
--    Es independiente: no se vincula con costos ni con la ganancia.
-- ============================================================
create table if not exists public.egresos (
  id       uuid primary key default gen_random_uuid(),
  concepto text not null check (length(trim(concepto)) > 0),
  monto    numeric(10,2) not null check (monto > 0),
  fecha    date not null default current_date,
  creado   timestamptz not null default now()
);

create index if not exists egresos_fecha_idx on public.egresos (fecha);

alter table public.egresos enable row level security;

drop policy if exists "Admin ve egresos" on public.egresos;
create policy "Admin ve egresos" on public.egresos
  for select to authenticated using (public.es_admin());

drop policy if exists "Admin crea egresos" on public.egresos;
create policy "Admin crea egresos" on public.egresos
  for insert to authenticated with check (public.es_admin());

drop policy if exists "Admin edita egresos" on public.egresos;
create policy "Admin edita egresos" on public.egresos
  for update to authenticated using (public.es_admin()) with check (public.es_admin());

drop policy if exists "Admin borra egresos" on public.egresos;
create policy "Admin borra egresos" on public.egresos
  for delete to authenticated using (public.es_admin());

grant select, insert, update, delete on public.egresos to authenticated;