-- Ejecutar en el SQL Editor de Supabase.
create extension if not exists pgcrypto;

create type public.app_role as enum ('customer','staff','admin','owner');
create type public.order_status as enum ('pending','paid','processing','completed','failed','cancelled','refunded');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role public.app_role not null default 'customer',
  created_at timestamptz not null default now()
);

create table public.diamond_packages (
  id uuid primary key default gen_random_uuid(),
  region text not null,
  diamonds integer not null check (diamonds > 0),
  price_credits numeric(18,2) not null check (price_credits >= 0),
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  package_id uuid references public.diamond_packages(id),
  player_uid text not null,
  region text not null,
  amount_credits numeric(18,2) not null check (amount_credits >= 0),
  status public.order_status not null default 'pending',
  provider_reference text,
  created_at timestamptz not null default now()
);

-- Libro contable: los movimientos son inmutables; nunca se modifica el saldo desde el cliente.
create table public.wallet_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  amount numeric(18,2) not null check (amount <> 0),
  currency text not null default 'CREDIT',
  entry_type text not null,
  reference_id uuid,
  description text,
  created_at timestamptz not null default now()
);

create table public.deposit_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  method text not null,
  amount numeric(18,2) not null check (amount > 0),
  currency text not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  external_reference text,
  created_at timestamptz not null default now()
);

create table public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id),
  action text not null,
  target_table text,
  target_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create or replace function public.current_app_role()
returns public.app_role language sql stable security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid()
$$;

alter table public.profiles enable row level security;
alter table public.diamond_packages enable row level security;
alter table public.orders enable row level security;
alter table public.wallet_ledger enable row level security;
alter table public.deposit_requests enable row level security;
alter table public.audit_log enable row level security;

create policy "profile read self or staff" on public.profiles for select
using (id = auth.uid() or public.current_app_role() in ('staff','admin','owner'));
create policy "profile update self limited" on public.profiles for update
using (id = auth.uid()) with check (id = auth.uid() and role = (select p.role from public.profiles p where p.id = auth.uid()));

create policy "active packages public read" on public.diamond_packages for select
using (active = true or public.current_app_role() in ('admin','owner'));
create policy "admin manage packages" on public.diamond_packages for all
using (public.current_app_role() in ('admin','owner'))
with check (public.current_app_role() in ('admin','owner'));

create policy "customer reads own orders" on public.orders for select
using (user_id = auth.uid() or public.current_app_role() in ('staff','admin','owner'));
create policy "customer creates own pending order" on public.orders for insert
with check (user_id = auth.uid() and status = 'pending');
create policy "admin updates orders" on public.orders for update
using (public.current_app_role() in ('admin','owner'))
with check (public.current_app_role() in ('admin','owner'));

create policy "wallet own read" on public.wallet_ledger for select
using (user_id = auth.uid() or public.current_app_role() in ('admin','owner'));
-- No direct insert/update/delete policies for wallet_ledger: only trusted server functions may post entries.

create policy "deposit own read" on public.deposit_requests for select
using (user_id = auth.uid() or public.current_app_role() in ('admin','owner'));
create policy "deposit own request" on public.deposit_requests for insert
with check (user_id = auth.uid() and status = 'pending');
create policy "admin manage deposits" on public.deposit_requests for update
using (public.current_app_role() in ('admin','owner'))
with check (public.current_app_role() in ('admin','owner'));

create policy "audit owner read" on public.audit_log for select
using (public.current_app_role() = 'owner');
-- La creación de perfiles y la asignación del primer owner se realiza desde un proceso administrativo seguro.
