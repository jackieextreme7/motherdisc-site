-- MOTHERDISC classroom backend schema (v1). Run once in the Supabase SQL editor.
-- Safe to re-run. Only the Worker (secret key) touches these tables; the browser never does.
-- No student names, no Roblox usernames. Roblox user ids exist only inside short-lived join tickets.

create table if not exists sessions (
  id text primary key,
  join_code text not null unique,
  teacher_id uuid not null,
  lesson_id text not null,
  title text not null,
  state text not null default 'open' check (state in ('open','ended')),
  locked boolean not null default false,
  spec jsonb not null,
  alias_n int not null default 0,
  cmd_seq int not null default 0,
  last_heartbeat jsonb,
  last_heartbeat_at timestamptz,
  created_at timestamptz not null default now(),
  ended_at timestamptz
);
create index if not exists sessions_teacher on sessions (teacher_id, created_at desc);

create table if not exists commands (
  session_id text not null references sessions(id) on delete cascade,
  seq int not null,
  type text not null,
  args jsonb not null default '{}',
  issued_at timestamptz not null default now(),
  primary key (session_id, seq)
);

create table if not exists roster (
  id bigserial primary key,
  session_id text not null references sessions(id) on delete cascade,
  alias text not null,
  event text not null,
  at timestamptz not null default now()
);
create index if not exists roster_session on roster (session_id, id);

create table if not exists tickets (
  ticket text primary key,
  session_id text not null references sessions(id) on delete cascade,
  user_id bigint not null,
  alias text not null,
  used boolean not null default false,
  exp timestamptz not null
);

create table if not exists nonces (nonce text primary key, at timestamptz not null default now());
create table if not exists rate_limits (key text primary key, n int not null, window_start timestamptz not null);
create table if not exists idem (key text primary key, status int not null, body jsonb not null, at timestamptz not null default now());

alter table sessions enable row level security;
alter table commands enable row level security;
alter table roster enable row level security;
alter table tickets enable row level security;
alter table nonces enable row level security;
alter table rate_limits enable row level security;
alter table idem enable row level security;
-- no policies on purpose: with RLS on and no policy, the public (anon) key sees nothing.

create or replace function bump_counter(p_sid text, p_col text) returns int
language plpgsql security invoker as $$
declare v int;
begin
  if p_col = 'alias_n' then
    update sessions set alias_n = alias_n + 1 where id = p_sid returning alias_n into v;
  elsif p_col = 'cmd_seq' then
    update sessions set cmd_seq = cmd_seq + 1 where id = p_sid returning cmd_seq into v;
  else
    raise exception 'bad column';
  end if;
  return v;
end $$;

-- returns true if the nonce is new, false if it was already used
create or replace function add_nonce(p_nonce text) returns boolean
language plpgsql as $$
begin
  insert into nonces(nonce) values (p_nonce);
  return true;
exception when unique_violation then
  return false;
end $$;

-- fixed-window counter. returns 0 when allowed, otherwise seconds until the window resets.
-- p_dry = true only checks, without counting.
create or replace function rate_hit(p_key text, p_window int, p_limit int, p_dry boolean default false) returns int
language plpgsql as $$
declare r rate_limits%rowtype; left_s int;
begin
  select * into r from rate_limits where key = p_key for update;
  if not found or r.window_start + make_interval(secs => p_window) <= now() then
    if p_dry then return 0; end if;
    insert into rate_limits(key, n, window_start) values (p_key, 1, now())
      on conflict (key) do update set n = 1, window_start = now();
    return 0;
  end if;
  left_s := greatest(1, ceil(extract(epoch from (r.window_start + make_interval(secs => p_window) - now())))::int);
  if r.n >= p_limit then return left_s; end if;
  if not p_dry then update rate_limits set n = n + 1 where key = p_key; end if;
  return 0;
end $$;

-- one-time ticket redemption; null result = not valid
create or replace function take_ticket(p_ticket text, p_user bigint) returns table(session_id text, alias text)
language sql as $$
  update tickets set used = true
   where ticket = p_ticket and not used and exp > now() and user_id = p_user
  returning tickets.session_id, tickets.alias;
$$;

-- remove expired and old data. Called hourly (see cron.sql) and safe to run by hand.
create or replace function purge_old() returns void
language sql as $$
  delete from nonces where at < now() - interval '15 minutes';
  delete from tickets where exp < now() - interval '10 minutes';
  delete from idem where at < now() - interval '15 minutes';
  delete from rate_limits where window_start < now() - interval '1 day';
  delete from sessions where coalesce(ended_at, created_at) < now() - interval '30 days';
$$;

-- lock the functions and tables away from the public keys (Supabase roles; skipped elsewhere)
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on all tables in schema public from anon, authenticated;
    revoke all on all sequences in schema public from anon, authenticated;
    revoke execute on all functions in schema public from public, anon, authenticated;
    grant all on all tables in schema public to service_role;
    grant all on all sequences in schema public to service_role;
    grant execute on all functions in schema public to service_role;
  end if;
end $$;
