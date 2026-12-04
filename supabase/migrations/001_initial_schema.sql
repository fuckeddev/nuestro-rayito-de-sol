-- Migration: 001_initial_schema.sql
-- Nuestro Rayito de Sol — Schema, RLS, RPCs, Realtime, and Storage

-- 1. Private schema for participant mutation tokens (not exposed via PostgREST)
create schema if not exists private;

-- 2. Public tables
create table if not exists public.event_config (
  id int primary key default 1 check (id = 1),
  title text not null default 'Nuestro Rayito de Sol',
  phase text not null default 'waiting' check (phase in ('waiting', 'countdown', 'revealed')),
  countdown_duration_seconds int not null default 10 check (countdown_duration_seconds between 3 and 300),
  countdown_started_at timestamptz,
  countdown_ends_at timestamptz,
  intro_video_url text,
  revealed_gender text check (revealed_gender in ('boy', 'girl')),
  reveal_video_url text,
  updated_at timestamptz not null default now()
);

insert into public.event_config (id) values (1) on conflict (id) do nothing;

create table if not exists public.event_secrets (
  id int primary key default 1 check (id = 1),
  secret_gender text check (secret_gender in ('boy', 'girl')),
  boy_reveal_video_url text,
  girl_reveal_video_url text,
  updated_at timestamptz not null default now()
);

insert into public.event_secrets (id) values (1) on conflict (id) do nothing;

create table if not exists public.participants (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 80),
  vote text check (vote in ('boy', 'girl')),
  role text not null default 'invitado' check (role in ('invitado', 'papas', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_participants_created_at on public.participants (created_at desc);
create index if not exists idx_participants_vote on public.participants (vote);

create table if not exists private.participant_tokens (
  participant_id uuid primary key references public.participants(id) on delete cascade,
  token uuid not null default gen_random_uuid()
);

create table if not exists public.wishes (
  id uuid primary key default gen_random_uuid(),
  participant_id uuid references public.participants(id) on delete set null,
  author_name text not null check (char_length(trim(author_name)) between 1 and 80),
  author_vote text check (author_vote in ('boy', 'girl')),
  message text not null check (char_length(trim(message)) between 1 and 500),
  is_hidden boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_wishes_created_at on public.wishes (created_at desc);
create index if not exists idx_wishes_participant_id on public.wishes (participant_id);

-- 3. Enable RLS on all tables
alter table public.event_config enable row level security;
alter table public.event_secrets enable row level security;
alter table public.participants enable row level security;
alter table public.wishes enable row level security;
alter table private.participant_tokens enable row level security;

-- 4. RLS Policies
-- event_config: public read, admin update
drop policy if exists "event_config_select_public" on public.event_config;
create policy "event_config_select_public" on public.event_config
  for select
  to anon, authenticated
  using (true);

drop policy if exists "event_config_update_admin" on public.event_config;
create policy "event_config_update_admin" on public.event_config
  for update
  to authenticated
  using ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin')
  with check ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

-- event_secrets: strictly admin only (zero access for anon or papas)
drop policy if exists "event_secrets_select_admin" on public.event_secrets;
create policy "event_secrets_select_admin" on public.event_secrets
  for select
  to authenticated
  using ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

drop policy if exists "event_secrets_insert_admin" on public.event_secrets;
create policy "event_secrets_insert_admin" on public.event_secrets
  for insert
  to authenticated
  with check ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

drop policy if exists "event_secrets_update_admin" on public.event_secrets;
create policy "event_secrets_update_admin" on public.event_secrets
  for update
  to authenticated
  using ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin')
  with check ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

-- participants: public read, admin update & delete
drop policy if exists "participants_select_public" on public.participants;
create policy "participants_select_public" on public.participants
  for select
  to anon, authenticated
  using (true);

drop policy if exists "participants_update_admin" on public.participants;
create policy "participants_update_admin" on public.participants
  for update
  to authenticated
  using ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin')
  with check ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

drop policy if exists "participants_delete_admin" on public.participants;
create policy "participants_delete_admin" on public.participants
  for delete
  to authenticated
  using ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

-- wishes: admin sees all, public sees non-hidden, anyone can insert non-hidden valid wish, admin updates/deletes
drop policy if exists "wishes_select_admin" on public.wishes;
create policy "wishes_select_admin" on public.wishes
  for select
  to authenticated
  using ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

drop policy if exists "wishes_select_visible" on public.wishes;
create policy "wishes_select_visible" on public.wishes
  for select
  to anon, authenticated
  using (is_hidden = false);

drop policy if exists "wishes_insert_public" on public.wishes;
create policy "wishes_insert_public" on public.wishes
  for insert
  to anon, authenticated
  with check (
    is_hidden = false
    and char_length(trim(author_name)) between 1 and 80
    and char_length(trim(message)) between 1 and 500
  );

drop policy if exists "wishes_update_admin" on public.wishes;
create policy "wishes_update_admin" on public.wishes
  for update
  to authenticated
  using ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin')
  with check ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

drop policy if exists "wishes_delete_admin" on public.wishes;
create policy "wishes_delete_admin" on public.wishes
  for delete
  to authenticated
  using ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

-- 5. RPC Functions (all with SET search_path = '')
create or replace function public.register_participant(p_name text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text := trim(coalesce(p_name, ''));
  v_id uuid;
  v_token uuid;
begin
  if char_length(v_name) < 1 or char_length(v_name) > 80 then
    raise exception 'El nombre debe tener entre 1 y 80 caracteres.';
  end if;

  insert into public.participants (name, role)
  values (v_name, 'invitado')
  returning id into v_id;

  insert into private.participant_tokens (participant_id)
  values (v_id)
  returning token into v_token;

  return jsonb_build_object(
    'id', v_id,
    'name', v_name,
    'role', 'invitado',
    'vote', null,
    'token', v_token
  );
end;
$$;

create or replace function public.cast_participant_vote(
  p_participant_id uuid,
  p_token uuid,
  p_vote text
)
returns public.participants
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.participants;
begin
  if p_vote not in ('boy', 'girl') then
    raise exception 'Voto inválido. Debe ser boy o girl.';
  end if;

  if not exists (
    select 1
    from private.participant_tokens
    where participant_id = p_participant_id
      and token = p_token
  ) then
    raise exception 'Token de participante inválido.';
  end if;

  update public.participants
  set vote = p_vote,
      updated_at = now()
  where id = p_participant_id
  returning * into v_row;

  if not found then
    raise exception 'Participante no encontrado.';
  end if;

  return v_row;
end;
$$;

create or replace function public.admin_start_countdown(p_duration_seconds int default null)
returns public.event_config
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_role text := coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '');
  v_secret_gender text;
  v_dur int;
  v_config public.event_config;
begin
  if v_role <> 'admin' then
    raise exception 'No autorizado.';
  end if;

  select secret_gender into v_secret_gender
  from public.event_secrets
  where id = 1;

  if v_secret_gender is null then
    raise exception 'Primero debes seleccionar el género secreto antes de iniciar la cuenta regresiva.';
  end if;

  select coalesce(p_duration_seconds, countdown_duration_seconds, 10)
  into v_dur
  from public.event_config
  where id = 1;

  if v_dur < 3 or v_dur > 300 then
    raise exception 'La duración debe estar entre 3 y 300 segundos.';
  end if;

  update public.event_config
  set phase = 'countdown',
      countdown_duration_seconds = v_dur,
      countdown_started_at = now(),
      countdown_ends_at = now() + make_interval(secs => v_dur),
      revealed_gender = null,
      reveal_video_url = null,
      updated_at = now()
  where id = 1
  returning * into v_config;

  return v_config;
end;
$$;

create or replace function public.finalize_reveal_if_ready()
returns public.event_config
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_config public.event_config;
  v_secret public.event_secrets;
  v_video_url text;
begin
  select * into v_config
  from public.event_config
  where id = 1
  for update;

  if v_config.phase = 'countdown'
     and v_config.countdown_ends_at is not null
     and now() >= v_config.countdown_ends_at then
    select * into v_secret
    from public.event_secrets
    where id = 1;

    if v_secret.secret_gender is not null then
      v_video_url := case
        when v_secret.secret_gender = 'boy' then v_secret.boy_reveal_video_url
        else v_secret.girl_reveal_video_url
      end;

      update public.event_config
      set phase = 'revealed',
          revealed_gender = v_secret.secret_gender,
          reveal_video_url = v_video_url,
          updated_at = now()
      where id = 1
      returning * into v_config;
    end if;
  end if;

  return v_config;
end;
$$;

create or replace function public.admin_reveal_now()
returns public.event_config
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_role text := coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '');
  v_secret public.event_secrets;
  v_video_url text;
  v_config public.event_config;
begin
  if v_role <> 'admin' then
    raise exception 'No autorizado.';
  end if;

  select * into v_secret
  from public.event_secrets
  where id = 1;

  if v_secret.secret_gender is null then
    raise exception 'Primero debes seleccionar el género secreto antes de revelar.';
  end if;

  v_video_url := case
    when v_secret.secret_gender = 'boy' then v_secret.boy_reveal_video_url
    else v_secret.girl_reveal_video_url
  end;

  update public.event_config
  set phase = 'revealed',
      revealed_gender = v_secret.secret_gender,
      reveal_video_url = v_video_url,
      countdown_started_at = coalesce(countdown_started_at, now()),
      countdown_ends_at = now(),
      updated_at = now()
  where id = 1
  returning * into v_config;

  return v_config;
end;
$$;

create or replace function public.admin_reset_event()
returns public.event_config
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_role text := coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '');
  v_config public.event_config;
begin
  if v_role <> 'admin' then
    raise exception 'No autorizado.';
  end if;

  update public.event_config
  set phase = 'waiting',
      countdown_started_at = null,
      countdown_ends_at = null,
      revealed_gender = null,
      reveal_video_url = null,
      updated_at = now()
  where id = 1
  returning * into v_config;

  return v_config;
end;
$$;

grant execute on function public.register_participant(text) to anon, authenticated;
grant execute on function public.cast_participant_vote(uuid, uuid, text) to anon, authenticated;
grant execute on function public.finalize_reveal_if_ready() to anon, authenticated;
grant execute on function public.admin_start_countdown(int) to authenticated;
grant execute on function public.admin_reveal_now() to authenticated;
grant execute on function public.admin_reset_event() to authenticated;

-- 6. Realtime Publication
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'event_config'
  ) then
    alter publication supabase_realtime add table public.event_config;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'participants'
  ) then
    alter publication supabase_realtime add table public.participants;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'wishes'
  ) then
    alter publication supabase_realtime add table public.wishes;
  end if;
end $$;

-- 7. Storage Bucket & Policies (event-videos)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'event-videos',
  'event-videos',
  true,
  52428800,
  array['video/mp4', 'video/webm', 'video/quicktime']
)
on conflict (id) do nothing;

drop policy if exists "event_videos_select_public" on storage.objects;
create policy "event_videos_select_public" on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'event-videos');

drop policy if exists "event_videos_insert_admin" on storage.objects;
create policy "event_videos_insert_admin" on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'event-videos'
    and (select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin'
  );

drop policy if exists "event_videos_update_admin" on storage.objects;
create policy "event_videos_update_admin" on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'event-videos'
    and (select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin'
  )
  with check (
    bucket_id = 'event-videos'
    and (select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin'
  );

drop policy if exists "event_videos_delete_admin" on storage.objects;
create policy "event_videos_delete_admin" on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'event-videos'
    and (select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin'
  );
