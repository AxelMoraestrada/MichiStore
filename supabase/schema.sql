-- ============================================================
-- Mich iStore — base de datos (Supabase)
-- Pega TODO este archivo en Supabase → SQL Editor → Run.
-- ANTES de ejecutarlo, cambia TU_CORREO@gmail.com por el correo
-- con el que vas a entrar al panel de administración.
-- ============================================================

-- 1) Tabla de productos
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

create index if not exists productos_visible_idx on public.productos (visible, stock);

-- 2) ¿Quién es el administrador?
create or replace function public.es_admin()
returns boolean
language sql
stable
as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) = lower('vasqueznunez11@gmail.com')
$$;

-- 3) Seguridad (RLS): el público solo ve lo visible y con stock;
--    solo el administrador puede ver todo, crear, editar y borrar.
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

-- 4) Almacenamiento de fotos (bucket público para lectura)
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
