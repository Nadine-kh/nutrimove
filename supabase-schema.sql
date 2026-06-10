-- ══════════════════════════════════════════════════════════
-- NutriMove — Supabase Schema (idempotent)
-- Можно запускать повторно — ничего не сломает
-- ══════════════════════════════════════════════════════════

-- ── profiles ──────────────────────────────────────────────
create table if not exists public.profiles (
  id             uuid references auth.users on delete cascade primary key,
  name           text,
  goal           text,
  age            integer,
  gender         text,
  height         numeric,
  weight         numeric,
  activity       numeric,
  diet           text,
  conditions     jsonb  default '[]',
  restrictions   jsonb  default '[]',
  active_program text,
  created_at     timestamptz default timezone('utc', now()),
  updated_at     timestamptz default timezone('utc', now())
);

alter table public.profiles enable row level security;

drop policy if exists "profiles: select own" on public.profiles;
drop policy if exists "profiles: insert own" on public.profiles;
drop policy if exists "profiles: update own" on public.profiles;

create policy "profiles: select own" on public.profiles for select using (auth.uid() = id);
create policy "profiles: insert own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles: update own" on public.profiles for update using (auth.uid() = id);


-- ── bookmarks ─────────────────────────────────────────────
create table if not exists public.bookmarks (
  id         uuid default gen_random_uuid() primary key,
  user_id    uuid references auth.users on delete cascade not null,
  page_id    text not null,
  created_at timestamptz default timezone('utc', now()),
  unique(user_id, page_id)
);

alter table public.bookmarks enable row level security;

drop policy if exists "bookmarks: all own" on public.bookmarks;
create policy "bookmarks: all own" on public.bookmarks for all using (auth.uid() = user_id);


-- ── fitness_progress ──────────────────────────────────────
create table if not exists public.fitness_progress (
  id           uuid default gen_random_uuid() primary key,
  user_id      uuid references auth.users on delete cascade not null,
  program_id   text not null,
  week_idx     integer not null,
  day_idx      integer not null,
  completed_at timestamptz default timezone('utc', now()),
  unique(user_id, program_id, week_idx, day_idx)
);

alter table public.fitness_progress enable row level security;

drop policy if exists "fitness_progress: all own" on public.fitness_progress;
create policy "fitness_progress: all own" on public.fitness_progress for all using (auth.uid() = user_id);
