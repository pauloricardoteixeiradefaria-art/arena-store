-- =====================================================================
-- ARENA STORE — banco de dados (Supabase)
-- Cole TUDO isto no Supabase: SQL Editor → New query → Run.
-- Pode rodar de novo sem problema (não apaga dados).
-- =====================================================================

create extension if not exists pgcrypto;

-- Quem pode entrar no painel do lojista (e-mails) ----------------------
create table if not exists public.admins (
  email text primary key
);

-- Camisas ---------------------------------------------------------------
create table if not exists public.products (
  id            uuid primary key default gen_random_uuid(),
  slug          text unique not null,
  nome          text not null,
  time          text not null default '',
  cat           text not null default 'futebol' check (cat in ('futebol','basquete')),
  retro         boolean not null default false,
  ano           text not null default '',
  entrega       text not null default 'pronta' check (entrega in ('pronta','encomenda')),
  preco_t       numeric(10,2) not null check (preco_t >= 0),
  preco_j       numeric(10,2) not null check (preco_j >= 0),
  preco_t_de    numeric(10,2),
  preco_j_de    numeric(10,2),
  tam           text[] not null default '{P,M,G,GG}',
  estoque       jsonb  not null default '{}'::jsonb,
  tam_inf       text[] not null default '{}',
  preco_inf     numeric(10,2),
  patches       boolean not null default false,
  destaque      boolean not null default false,
  novo          boolean not null default false,
  mais_vendida  boolean not null default false,
  ativo         boolean not null default true,
  descricao     text not null default '',
  c1            text not null default '#111111',
  c2            text not null default '#ffffff',
  pat           text not null default 'solid',
  num           text not null default '10',
  midia         jsonb  not null default '{}'::jsonb,
  ordem         int    not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists products_ativo_idx on public.products (ativo, ordem);

-- Configurações da loja (uma linha só) ----------------------------------
create table if not exists public.settings (
  id    int primary key default 1 check (id = 1),
  data  jsonb not null default '{}'::jsonb
);
insert into public.settings (id, data) values (1, '{}'::jsonb) on conflict (id) do nothing;

-- Avaliações de clientes reais -----------------------------------------
create table if not exists public.reviews (
  id         uuid primary key default gen_random_uuid(),
  nome       text not null,
  texto      text not null,
  nota       int  not null default 5 check (nota between 1 and 5),
  produto    text,
  foto       text,
  ativo      boolean not null default true,
  created_at timestamptz not null default now()
);

-- Cupons de desconto ----------------------------------------------------
create table if not exists public.coupons (
  codigo   text primary key,
  tipo     text not null default 'percent' check (tipo in ('percent','valor')),
  valor    numeric(10,2) not null check (valor > 0),
  validade date,
  ativo    boolean not null default true
);

-- updated_at automático
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$ begin new.updated_at = now(); return new; end $$;
drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products
for each row execute function public.touch_updated_at();

-- É lojista? (usado pelas regras de segurança)
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins a
                 where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;
grant execute on function public.is_admin() to anon, authenticated;

-- Valida um cupom sem expor a lista de cupons
create or replace function public.validar_cupom(p_codigo text)
returns table (codigo text, tipo text, valor numeric)
language sql stable security definer set search_path = public as $$
  select c.codigo, c.tipo, c.valor from public.coupons c
  where upper(c.codigo) = upper(trim(p_codigo)) and c.ativo
    and (c.validade is null or c.validade >= current_date);
$$;
grant execute on function public.validar_cupom(text) to anon, authenticated;

-- ============================ SEGURANÇA ===============================
-- Clientes só LEEM o que está ativo; só lojistas escrevem.
alter table public.admins   enable row level security;
alter table public.products enable row level security;
alter table public.settings enable row level security;
alter table public.reviews  enable row level security;
alter table public.coupons  enable row level security;

drop policy if exists admins_read on public.admins;
create policy admins_read on public.admins for select using (public.is_admin());

drop policy if exists products_read  on public.products;
drop policy if exists products_write on public.products;
create policy products_read  on public.products for select using (ativo or public.is_admin());
create policy products_write on public.products for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists settings_read  on public.settings;
drop policy if exists settings_write on public.settings;
create policy settings_read  on public.settings for select using (true);
create policy settings_write on public.settings for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists reviews_read  on public.reviews;
drop policy if exists reviews_write on public.reviews;
create policy reviews_read  on public.reviews for select using (ativo or public.is_admin());
create policy reviews_write on public.reviews for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists coupons_admin on public.coupons;
create policy coupons_admin on public.coupons for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ======================= FOTOS E VÍDEOS (Storage) =====================
insert into storage.buckets (id, name, public, file_size_limit)
values ('media', 'media', true, 52428800)
on conflict (id) do update set public = true;

drop policy if exists media_read   on storage.objects;
drop policy if exists media_insert on storage.objects;
drop policy if exists media_update on storage.objects;
drop policy if exists media_delete on storage.objects;
create policy media_read   on storage.objects for select using (bucket_id = 'media');
create policy media_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.is_admin());
create policy media_update on storage.objects for update to authenticated
  using (bucket_id = 'media' and public.is_admin());
create policy media_delete on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.is_admin());

-- =====================================================================
-- ÚLTIMO PASSO: troque pelo e-mail do lojista e rode esta linha.
-- (O mesmo e-mail que você cadastrar em Authentication → Users.)
-- =====================================================================
-- insert into public.admins (email) values ('email-do-lojista@gmail.com');
