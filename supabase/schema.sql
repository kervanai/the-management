-- The Management: oyuncu istatistikleri, geri bildirim ve yonetim paneli
-- Supabase > SQL Editor'de bir kere calistir.

create table if not exists public.events (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  uid uuid not null,
  kind text not null check (kind in ('install','session','game_start','year','game_over','purchase','energy_out','ad_reward')),
  cc text check (cc is null or char_length(cc) = 2),
  plat text check (plat in ('ios','android','web')),
  ver text check (char_length(ver) <= 16),
  lang text check (char_length(lang) <= 5),
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 2048)
);
create index if not exists events_kind_at on public.events (kind, at);
create index if not exists events_at on public.events (at);
create index if not exists events_uid on public.events (uid);

create table if not exists public.feedback (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  uid uuid,
  kind text not null check (kind in ('bug','idea')),
  msg text not null check (char_length(msg) between 3 and 2000),
  email text check (email is null or char_length(email) <= 120),
  cc text check (cc is null or char_length(cc) = 2),
  plat text check (plat in ('ios','android','web')),
  ver text check (char_length(ver) <= 16),
  lang text check (char_length(lang) <= 5),
  state jsonb check (state is null or pg_column_size(state) < 4096),
  status text not null default 'new' check (status in ('new','seen','planned','done','wontfix')),
  note text check (note is null or char_length(note) <= 2000)
);
create index if not exists feedback_at on public.feedback (at desc);

create table if not exists public.admins (
  user_id uuid primary key references auth.users on delete cascade
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

alter table public.events enable row level security;
alter table public.feedback enable row level security;
alter table public.admins enable row level security;

drop policy if exists ev_ins on public.events;
drop policy if exists ev_sel on public.events;
drop policy if exists fb_ins on public.feedback;
drop policy if exists fb_sel on public.feedback;
drop policy if exists fb_upd on public.feedback;
drop policy if exists fb_del on public.feedback;
drop policy if exists ad_me on public.admins;

-- oyun sadece ekleyebilir, okuyamaz
create policy ev_ins on public.events for insert to anon, authenticated with check (true);
create policy ev_sel on public.events for select to authenticated using (public.is_admin());
create policy fb_ins on public.feedback for insert to anon, authenticated with check (status = 'new' and note is null);
create policy fb_sel on public.feedback for select to authenticated using (public.is_admin());
create policy fb_upd on public.feedback for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy fb_del on public.feedback for delete to authenticated using (public.is_admin());
create policy ad_me on public.admins for select to authenticated using (user_id = auth.uid());

revoke all on public.events, public.feedback, public.admins from anon, authenticated;
grant insert on public.events, public.feedback to anon, authenticated;
grant select on public.events to authenticated;
grant select, update, delete on public.feedback to authenticated;
grant select on public.admins to authenticated;

create or replace function public.admin_stats(n_days int default 30) returns json
language plpgsql stable security definer set search_path = public as $$
declare
  since timestamptz := now() - make_interval(days => greatest(1, least(n_days, 3650)));
  r json;
begin
  if not public.is_admin() then raise exception 'yetki yok'; end if;
  select json_build_object(
    'players_all', (select count(distinct uid) from events),
    'installs', (select count(*) from events where kind = 'install' and at >= since),
    'active', (select count(distinct uid) from events where at >= since),
    'dau', (select count(distinct uid) from events where at >= now() - interval '1 day'),
    'games', (select count(*) from events where kind = 'game_start' and at >= since),
    'overs', (select count(*) from events where kind = 'game_over' and at >= since),
    'purchases', (select count(*) from events where kind = 'purchase' and at >= since),
    'energy_out', (select count(*) from events where kind = 'energy_out' and at >= since),
    'ad_rewards', (select count(*) from events where kind = 'ad_reward' and at >= since),
    'fb_new', (select count(*) from feedback where status = 'new'),
    'by_cc', (select coalesce(json_agg(x order by x.players desc), '[]') from (
        select coalesce(cc, '??') cc, count(distinct uid) players,
               count(*) filter (where kind = 'game_start') games,
               count(*) filter (where kind = 'install') installs
        from events where at >= since group by 1) x),
    'cc_diff', (select coalesce(json_agg(x), '[]') from (
        select coalesce(cc, '??') cc, coalesce(data->>'diff', '?') diff, count(distinct uid) players, count(*) games
        from events where kind = 'game_start' and at >= since group by 1, 2) x),
    'modes', (select coalesce(json_agg(x order by x.games desc), '[]') from (
        select coalesce(data->>'mode', '?') mode, coalesce(data->>'cx', '?') cx, coalesce(data->>'diff', '?') diff, count(*) games
        from events where kind = 'game_start' and at >= since group by 1, 2, 3) x),
    'nations', (select coalesce(json_agg(x order by x.games desc), '[]') from (
        select data->>'nat' nat, data->>'iso' iso, count(*) games, count(distinct uid) players
        from events where kind = 'game_start' and at >= since group by 1, 2 order by 3 desc limit 25) x),
    'ends', (select coalesce(json_agg(x order by x.n desc), '[]') from (
        select data->>'why' why, coalesce((data->>'win')::boolean, false) win, count(*) n,
               round(avg((data->>'months')::numeric), 1) months
        from events where kind = 'game_over' and at >= since group by 1, 2 order by 3 desc limit 30) x),
    'years', (select coalesce(json_agg(x order by x.y), '[]') from (
        select (data->>'y')::int y, count(distinct uid) players
        from events where kind = 'year' and at >= since group by 1) x),
    'plat', (select coalesce(json_agg(x order by x.players desc), '[]') from (
        select coalesce(plat, '?') plat, coalesce(ver, '?') ver, count(distinct uid) players
        from events where at >= since group by 1, 2) x),
    'langs', (select coalesce(json_agg(x order by x.players desc), '[]') from (
        select coalesce(lang, '?') lang, count(distinct uid) players
        from events where at >= since group by 1) x),
    'daily', (select coalesce(json_agg(x order by x.d), '[]') from (
        select (at at time zone 'Europe/Istanbul')::date d, count(distinct uid) users,
               count(*) filter (where kind = 'install') installs,
               count(*) filter (where kind = 'game_start') games
        from events where at >= since group by 1) x)
  ) into r;
  return r;
end $$;

revoke execute on function public.admin_stats(int) from public, anon;
grant execute on function public.admin_stats(int) to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- yonetici ekleme: Authentication > Users > Add user ile hesabi ac, sonra
-- insert into public.admins select id from auth.users where email = 'senin@epostan.com';

-- 2 yildan eski olaylari her pazar sil (gizlilik politikasinda yaziyor)
create extension if not exists pg_cron;
select cron.unschedule('tm-cleanup') where exists (select 1 from cron.job where jobname = 'tm-cleanup');
select cron.schedule('tm-cleanup', '0 4 * * 0', $$delete from public.events where at < now() - interval '2 years'$$);
