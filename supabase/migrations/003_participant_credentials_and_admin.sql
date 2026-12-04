-- Migration: 003_participant_credentials_and_admin.sql
-- Update primary admin account to juanmadmin / "amo a petreo"
-- and allow Admin to assign role (papas/admin/invitado), username, and password to registered participants.

alter table public.participants
  add column if not exists auth_user_id uuid,
  add column if not exists login_username text;

create unique index if not exists idx_participants_auth_user_id
  on public.participants (auth_user_id)
  where auth_user_id is not null;

-- Replace legacy admin@rayitodesol.app with juanmadmin@rayitodesol.app
do $$
declare
  v_admin_id uuid;
begin
  delete from auth.users where email = 'admin@rayitodesol.app';

  select id into v_admin_id
  from auth.users
  where email = 'juanmadmin@rayitodesol.app';

  if v_admin_id is null then
    v_admin_id := gen_random_uuid();

    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, confirmation_token, recovery_token,
      email_change_token_new, email_change,
      raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, is_sso_user, is_anonymous
    ) values (
      '00000000-0000-0000-0000-000000000000',
      v_admin_id,
      'authenticated',
      'authenticated',
      'juanmadmin@rayitodesol.app',
      extensions.crypt('amo a petreo', extensions.gen_salt('bf')),
      now(), '', '', '', '',
      '{"provider":"email","providers":["email"],"role":"admin"}'::jsonb,
      '{"display_name":"juanmadmin"}'::jsonb,
      now(), now(), false, false
    );

    insert into auth.identities (
      id, user_id, provider_id, provider, identity_data, created_at, updated_at
    ) values (
      gen_random_uuid(),
      v_admin_id,
      v_admin_id::text,
      'email',
      jsonb_build_object(
        'sub', v_admin_id::text,
        'email', 'juanmadmin@rayitodesol.app',
        'email_verified', true,
        'phone_verified', false
      ),
      now(), now()
    );
  else
    update auth.users
    set encrypted_password = extensions.crypt('amo a petreo', extensions.gen_salt('bf')),
        email_confirmed_at = coalesce(email_confirmed_at, now()),
        raw_app_meta_data = '{"provider":"email","providers":["email"],"role":"admin"}'::jsonb,
        raw_user_meta_data = '{"display_name":"juanmadmin"}'::jsonb,
        updated_at = now()
    where id = v_admin_id;
  end if;
end $$;

create or replace function private.normalize_login_slug(p_raw text)
returns text
language sql
immutable
set search_path = ''
as $$
  select regexp_replace(
    translate(
      lower(trim(coalesce(p_raw, ''))),
      'áàäâéèëêíìïîóòöôúùüûñ',
      'aaaaeeeeiiiioooouuuun'
    ),
    '[^a-z0-9]',
    '',
    'g'
  );
$$;

create or replace function public.admin_assign_participant_credentials(
  p_participant_id uuid,
  p_role text,
  p_password text default null,
  p_username text default null
)
returns public.participants
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_caller_role text := coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '');
  v_participant public.participants;
  v_display_username text;
  v_slug text;
  v_email text;
  v_user_id uuid;
  v_conflict_id uuid;
  v_clean_password text := coalesce(p_password, '');
begin
  if v_caller_role <> 'admin' then
    raise exception 'No autorizado.';
  end if;

  if p_role not in ('invitado', 'papas', 'admin') then
    raise exception 'Rol inválido.';
  end if;

  select * into v_participant
  from public.participants
  where id = p_participant_id;

  if not found then
    raise exception 'Participante no encontrado.';
  end if;

  if p_role = 'invitado' then
    if v_participant.auth_user_id is not null and v_participant.auth_user_id <> auth.uid() then
      delete from auth.users where id = v_participant.auth_user_id;
    end if;

    update public.participants
    set role = 'invitado',
        auth_user_id = null,
        login_username = null,
        updated_at = now()
    where id = p_participant_id
    returning * into v_participant;

    return v_participant;
  end if;

  v_display_username := coalesce(nullif(trim(p_username), ''), v_participant.name);
  v_slug := private.normalize_login_slug(v_display_username);

  if char_length(v_slug) < 2 then
    raise exception 'El nombre de usuario debe tener al menos 2 letras o números.';
  end if;

  v_email := v_slug || '@rayitodesol.app';

  if v_email = 'juanmadmin@rayitodesol.app'
     and v_participant.auth_user_id is distinct from auth.uid() then
    raise exception 'Ese usuario está reservado para el administrador principal.';
  end if;

  v_user_id := v_participant.auth_user_id;

  select id into v_conflict_id
  from auth.users
  where email = v_email
    and (v_user_id is null or id <> v_user_id);

  if v_conflict_id is not null then
    raise exception 'Ya existe otro usuario con ese nombre de acceso. Elige uno diferente.';
  end if;

  if v_user_id is not null and exists (select 1 from auth.users where id = v_user_id) then
    if trim(v_clean_password) <> '' then
      if char_length(v_clean_password) < 4 then
        raise exception 'La contraseña debe tener al menos 4 caracteres.';
      end if;

      update auth.users
      set encrypted_password = extensions.crypt(v_clean_password, extensions.gen_salt('bf')),
          email = v_email,
          raw_app_meta_data = jsonb_build_object(
            'provider', 'email',
            'providers', jsonb_build_array('email'),
            'role', p_role
          ),
          raw_user_meta_data = jsonb_build_object(
            'display_name', v_participant.name,
            'participant_id', v_participant.id::text
          ),
          updated_at = now()
      where id = v_user_id;
    else
      update auth.users
      set email = v_email,
          raw_app_meta_data = jsonb_build_object(
            'provider', 'email',
            'providers', jsonb_build_array('email'),
            'role', p_role
          ),
          raw_user_meta_data = jsonb_build_object(
            'display_name', v_participant.name,
            'participant_id', v_participant.id::text
          ),
          updated_at = now()
      where id = v_user_id;
    end if;

    update auth.identities
    set identity_data = jsonb_build_object(
          'sub', v_user_id::text,
          'email', v_email,
          'email_verified', true,
          'phone_verified', false
        ),
        updated_at = now()
    where user_id = v_user_id
      and provider = 'email';
  else
    if char_length(trim(v_clean_password)) < 4 then
      raise exception 'Asigna una contraseña de al menos 4 caracteres.';
    end if;

    v_user_id := gen_random_uuid();

    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, confirmation_token, recovery_token,
      email_change_token_new, email_change,
      raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, is_sso_user, is_anonymous
    ) values (
      '00000000-0000-0000-0000-000000000000',
      v_user_id,
      'authenticated',
      'authenticated',
      v_email,
      extensions.crypt(v_clean_password, extensions.gen_salt('bf')),
      now(), '', '', '', '',
      jsonb_build_object(
        'provider', 'email',
        'providers', jsonb_build_array('email'),
        'role', p_role
      ),
      jsonb_build_object(
        'display_name', v_participant.name,
        'participant_id', v_participant.id::text
      ),
      now(), now(), false, false
    );

    insert into auth.identities (
      id, user_id, provider_id, provider, identity_data, created_at, updated_at
    ) values (
      gen_random_uuid(),
      v_user_id,
      v_user_id::text,
      'email',
      jsonb_build_object(
        'sub', v_user_id::text,
        'email', v_email,
        'email_verified', true,
        'phone_verified', false
      ),
      now(), now()
    );
  end if;

  update public.participants
  set role = p_role,
      auth_user_id = v_user_id,
      login_username = v_display_username,
      updated_at = now()
  where id = p_participant_id
  returning * into v_participant;

  return v_participant;
end;
$$;

create or replace function public.get_my_participant_session()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_p public.participants;
  v_token uuid;
begin
  if v_uid is null then
    return null;
  end if;

  select * into v_p
  from public.participants
  where auth_user_id = v_uid
  limit 1;

  if not found then
    return null;
  end if;

  select token into v_token
  from private.participant_tokens
  where participant_id = v_p.id;

  return jsonb_build_object(
    'id', v_p.id,
    'name', v_p.name,
    'role', v_p.role,
    'vote', v_p.vote,
    'token', v_token
  );
end;
$$;

revoke execute on function public.admin_assign_participant_credentials(uuid, text, text, text) from public, anon;
grant execute on function public.admin_assign_participant_credentials(uuid, text, text, text) to authenticated;

revoke execute on function public.get_my_participant_session() from public, anon;
grant execute on function public.get_my_participant_session() to authenticated;
