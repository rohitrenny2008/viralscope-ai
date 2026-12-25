-- Starting ownership policies for ViralScope AI.
-- Replace table/column names if the application schema differs.
-- Profiles: users may read/update only their own row.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  is_admin boolean not null default false,
  display_name text,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using ((select auth.uid()) = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using ((select auth.uid()) = id)
  with check (
    (select auth.uid()) = id
    and is_admin = (select p.is_admin from public.profiles p where p.id = (select auth.uid()))
  );

create table if not exists public.creator_metrics (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  platform text not null,
  niche text,
  metrics jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
alter table public.creator_metrics enable row level security;

drop policy if exists "creator_metrics_owner" on public.creator_metrics;
create policy "creator_metrics_owner" on public.creator_metrics
  for all using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create table if not exists public.content_analyses (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  source_text text,
  analysis jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
alter table public.content_analyses enable row level security;

drop policy if exists "content_analyses_owner" on public.content_analyses;
create policy "content_analyses_owner" on public.content_analyses
  for all using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Optional public catalog table. No writes are granted to anon/authenticated users.
create table if not exists public.trend_catalog (
  id bigint generated always as identity primary key,
  topic text not null,
  source text,
  data jsonb not null default '{}'::jsonb,
  verified_at timestamptz
);
alter table public.trend_catalog enable row level security;
drop policy if exists "trend_catalog_read" on public.trend_catalog;
create policy "trend_catalog_read" on public.trend_catalog
  for select to anon, authenticated using (true);
