-- SketchMotion 2D Studio — Supabase Database Schema
-- Run this SQL once inside your Supabase Dashboard -> SQL Editor

create extension if not exists pgcrypto;

-- 1. Studio Users table (tracks each signed-in user & their last opened project for exact-state resume)
create table if not exists public.studio_users (
  owner_uid text primary key,
  email text not null,
  display_name text,
  avatar_url text,
  last_project_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Studio Projects table (holds full JSON project state in native jsonb)
create table if not exists public.studio_projects (
  id uuid primary key default gen_random_uuid(),
  owner_uid text not null references public.studio_users(owner_uid) on delete cascade,
  title text not null,
  aspect_ratio text not null default '16:9',
  item_count integer not null default 0,
  duration_sec double precision not null default 12,
  project_json jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Fast index for fetching a user's saved projects sorted by latest edit
create index if not exists idx_studio_projects_owner_updated
  on public.studio_projects (owner_uid, updated_at desc);

-- Auto-update updated_at timestamp on edits
create or replace function public.set_studio_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_studio_users_updated_at on public.studio_users;
create trigger trg_studio_users_updated_at
  before update on public.studio_users
  for each row execute function public.set_studio_updated_at();

drop trigger if exists trg_studio_projects_updated_at on public.studio_projects;
create trigger trg_studio_projects_updated_at
  before update on public.studio_projects
  for each row execute function public.set_studio_updated_at();

-- Enable Row Level Security (blocks direct unauthenticated anon browser access;
-- Express backend uses SUPABASE_SERVICE_ROLE_KEY after verifying each user's auth token)
alter table public.studio_users enable row level security;
alter table public.studio_projects enable row level security;
