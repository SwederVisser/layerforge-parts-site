create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.quote_requests (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references auth.users(id) on delete cascade,
  part text not null,
  material text not null check (material in ('PETG', 'PLA', 'ASA', 'TPU')),
  notes text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.order_drafts (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references auth.users(id) on delete cascade,
  items jsonb not null,
  subtotal numeric(10, 2) not null,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.quote_requests enable row level security;
alter table public.order_drafts enable row level security;

drop policy if exists "profiles are readable by owner" on public.profiles;
create policy "profiles are readable by owner"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "profiles are insertable by owner" on public.profiles;
create policy "profiles are insertable by owner"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "profiles are updateable by owner" on public.profiles;
create policy "profiles are updateable by owner"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "quotes are readable by owner" on public.quote_requests;
create policy "quotes are readable by owner"
  on public.quote_requests for select
  using (auth.uid() = account_id);

drop policy if exists "quotes are insertable by owner" on public.quote_requests;
create policy "quotes are insertable by owner"
  on public.quote_requests for insert
  with check (auth.uid() = account_id);

drop policy if exists "orders are readable by owner" on public.order_drafts;
create policy "orders are readable by owner"
  on public.order_drafts for select
  using (auth.uid() = account_id);

drop policy if exists "orders are insertable by owner" on public.order_drafts;
create policy "orders are insertable by owner"
  on public.order_drafts for insert
  with check (auth.uid() = account_id);
