-- NewLook backend schema for Supabase Postgres
-- Safe to run multiple times.

-- Optional cleanup for the accidental sample table:
-- drop table if exists public.notes;

create table if not exists public.nl_users (
  id bigint generated always as identity primary key,
  email text not null unique,
  name text not null,
  password_hash text not null,
  preferred_model text,
  created_at bigint not null,
  inserted_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.nl_simulations (
  user_id bigint not null references public.nl_users(id) on delete cascade,
  id text not null,
  payload jsonb not null,
  inserted_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create table if not exists public.nl_personas (
  user_id bigint not null references public.nl_users(id) on delete cascade,
  id text not null,
  payload jsonb not null,
  inserted_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create table if not exists public.nl_memories (
  user_id bigint not null references public.nl_users(id) on delete cascade,
  id text not null,
  payload jsonb not null,
  inserted_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create index if not exists idx_nl_users_email on public.nl_users(email);
create index if not exists idx_nl_simulations_user on public.nl_simulations(user_id);
create index if not exists idx_nl_personas_user on public.nl_personas(user_id);
create index if not exists idx_nl_memories_user on public.nl_memories(user_id);

create or replace function public.nl_set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_nl_users_updated_at on public.nl_users;
create trigger trg_nl_users_updated_at
before update on public.nl_users
for each row
execute procedure public.nl_set_updated_at();

drop trigger if exists trg_nl_simulations_updated_at on public.nl_simulations;
create trigger trg_nl_simulations_updated_at
before update on public.nl_simulations
for each row
execute procedure public.nl_set_updated_at();

drop trigger if exists trg_nl_personas_updated_at on public.nl_personas;
create trigger trg_nl_personas_updated_at
before update on public.nl_personas
for each row
execute procedure public.nl_set_updated_at();

drop trigger if exists trg_nl_memories_updated_at on public.nl_memories;
create trigger trg_nl_memories_updated_at
before update on public.nl_memories
for each row
execute procedure public.nl_set_updated_at();
