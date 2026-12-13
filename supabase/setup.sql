-- Guess the Verse: optional accounts (name + password) on Supabase.
-- Paste this whole file into Supabase Dashboard -> SQL Editor -> New query -> Run.
-- Safe to run again later (it only creates what is missing / replaces the functions).
--
-- How it works: the website never touches the tables directly. Row Level Security is ON and there are no
-- policies, so the public "anon" key can read and write NOTHING in the tables. The only way in is the five
-- gtv_* functions below, which check the password (stored as a salted bcrypt hash, never in plain text).
-- You, the owner, see everything in Dashboard -> Table Editor -> players.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.players (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,                    -- the name the player typed
  name_key     text not null unique,             -- lower-case, trimmed: makes names unique ("Ali" = "ali")
  pass_hash    text not null,                    -- bcrypt hash of sha256(password). The password itself is never stored.
  -- handy columns for browsing in the Table Editor (kept up to date on every sync)
  level        int  not null default 1,
  xp           int  not null default 0,
  coins        int  not null default 0,
  day_streak   int  not null default 0,
  best_streak  int  not null default 0,
  answered     int  not null default 0,
  accuracy     int  not null default 0,          -- percent
  learned      int  not null default 0,          -- verses marked known in Learn Mode
  memorised    int  not null default 0,          -- verses held in Memorisation boxes 3+
  data         jsonb not null default '{}'::jsonb,  -- the full progress (achievements, mistakes, Learn/Memorisation, shop ...)
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  last_login   timestamptz
);

create table if not exists public.player_sessions (
  token_hash text primary key,                   -- sha256 of the random token kept in the player's browser
  player_id  uuid not null references public.players(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.players         enable row level security;
alter table public.player_sessions enable row level security;
revoke all on public.players         from anon, authenticated;
revoke all on public.player_sessions from anon, authenticated;

-- internal helpers ---------------------------------------------------------------------------------------
create or replace function public._gtv_prehash(p_pass text) returns text
language sql immutable set search_path = public, extensions as
$$ select encode(digest(coalesce(p_pass, ''), 'sha256'), 'hex') $$;   -- sha256 first, so there is no 72-byte bcrypt limit: any length works

create or replace function public._gtv_new_session(p_player uuid) returns text
language plpgsql security definer set search_path = public, extensions as
$$
declare t text := encode(gen_random_bytes(32), 'hex');
begin
  insert into public.player_sessions(token_hash, player_id) values (encode(digest(t, 'sha256'), 'hex'), p_player);
  return t;
end $$;

create or replace function public._gtv_player_of(p_token text) returns uuid
language plpgsql security definer set search_path = public, extensions as
$$
declare pid uuid;
begin
  select player_id into pid from public.player_sessions where token_hash = encode(digest(coalesce(p_token, ''), 'sha256'), 'hex');
  if pid is null then raise exception 'bad_session'; end if;
  return pid;
end $$;

-- public API ---------------------------------------------------------------------------------------------
create or replace function public.gtv_signup(p_name text, p_pass text) returns json
language plpgsql security definer set search_path = public, extensions as
$$
declare n text := btrim(coalesce(p_name, '')); pid uuid;
begin
  if n = '' then raise exception 'empty_name'; end if;
  if exists (select 1 from public.players where name_key = lower(n)) then raise exception 'name_taken'; end if;
  insert into public.players(name, name_key, pass_hash, last_login)
    values (n, lower(n), crypt(_gtv_prehash(p_pass), gen_salt('bf', 10)), now()) returning id into pid;
  return json_build_object('token', _gtv_new_session(pid), 'name', n, 'data', '{}'::jsonb);
exception when unique_violation then raise exception 'name_taken';
end $$;

create or replace function public.gtv_login(p_name text, p_pass text) returns json
language plpgsql security definer set search_path = public, extensions as
$$
declare r public.players;
begin
  select * into r from public.players where name_key = lower(btrim(coalesce(p_name, '')));
  -- same error for "no such name" and "wrong password"
  if not found or r.pass_hash <> crypt(_gtv_prehash(p_pass), r.pass_hash) then raise exception 'bad_login'; end if;
  update public.players set last_login = now() where id = r.id;
  return json_build_object('token', _gtv_new_session(r.id), 'name', r.name, 'data', r.data);
end $$;

create or replace function public.gtv_load(p_token text) returns json
language plpgsql security definer set search_path = public, extensions as
$$
declare r public.players;
begin
  select * into r from public.players where id = _gtv_player_of(p_token);
  return json_build_object('name', r.name, 'data', r.data);
end $$;

create or replace function public.gtv_save(p_token text, p_data jsonb, p_summary jsonb) returns void
language plpgsql security definer set search_path = public, extensions as
$$
declare pid uuid := _gtv_player_of(p_token);
begin
  if p_data is null or jsonb_typeof(p_data) <> 'object' or length(p_data::text) > 3000000 then raise exception 'too_big'; end if;
  update public.players set
    data        = p_data,
    level       = coalesce((p_summary->>'level')::int, level),
    xp          = coalesce((p_summary->>'xp')::int, xp),
    coins       = coalesce((p_summary->>'coins')::int, coins),
    day_streak  = coalesce((p_summary->>'day_streak')::int, day_streak),
    best_streak = coalesce((p_summary->>'best_streak')::int, best_streak),
    answered    = coalesce((p_summary->>'answered')::int, answered),
    accuracy    = coalesce((p_summary->>'accuracy')::int, accuracy),
    learned     = coalesce((p_summary->>'learned')::int, learned),
    memorised   = coalesce((p_summary->>'memorised')::int, memorised),
    updated_at  = now()
  where id = pid;
end $$;

create or replace function public.gtv_logout(p_token text) returns void
language sql security definer set search_path = public, extensions as
$$ delete from public.player_sessions where token_hash = encode(digest(coalesce(p_token, ''), 'sha256'), 'hex') $$;

-- the helpers stay private; only the five gtv_* functions are callable from the website
revoke all on function public._gtv_prehash(text), public._gtv_new_session(uuid), public._gtv_player_of(text) from public, anon, authenticated;
grant execute on function public.gtv_signup(text, text), public.gtv_login(text, text), public.gtv_load(text),
  public.gtv_save(text, jsonb, jsonb), public.gtv_logout(text) to anon, authenticated;
