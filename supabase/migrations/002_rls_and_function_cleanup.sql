-- Migration: 002_rls_and_function_cleanup.sql
-- Clean up RLS initplan expressions, merge permissive SELECT policies on wishes,
-- add explicit deny policy on private.participant_tokens, and revoke PUBLIC/anon execute on admin RPCs.

-- 1. event_config
drop policy if exists "event_config_update_admin" on public.event_config;
create policy "event_config_update_admin" on public.event_config
  for update
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- 2. event_secrets
drop policy if exists "event_secrets_select_admin" on public.event_secrets;
create policy "event_secrets_select_admin" on public.event_secrets
  for select
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "event_secrets_insert_admin" on public.event_secrets;
create policy "event_secrets_insert_admin" on public.event_secrets
  for insert
  to authenticated
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "event_secrets_update_admin" on public.event_secrets;
create policy "event_secrets_update_admin" on public.event_secrets
  for update
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- 3. participants
drop policy if exists "participants_update_admin" on public.participants;
create policy "participants_update_admin" on public.participants
  for update
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "participants_delete_admin" on public.participants;
create policy "participants_delete_admin" on public.participants
  for delete
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- 4. wishes (single SELECT policy per role)
drop policy if exists "wishes_select_admin" on public.wishes;
drop policy if exists "wishes_select_visible" on public.wishes;

create policy "wishes_select_anon" on public.wishes
  for select
  to anon
  using (is_hidden = false);

create policy "wishes_select_authenticated" on public.wishes
  for select
  to authenticated
  using (
    is_hidden = false
    or (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  );

drop policy if exists "wishes_update_admin" on public.wishes;
create policy "wishes_update_admin" on public.wishes
  for update
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "wishes_delete_admin" on public.wishes;
create policy "wishes_delete_admin" on public.wishes
  for delete
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- 5. storage.objects
drop policy if exists "event_videos_insert_admin" on storage.objects;
create policy "event_videos_insert_admin" on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'event-videos'
    and (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  );

drop policy if exists "event_videos_update_admin" on storage.objects;
create policy "event_videos_update_admin" on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'event-videos'
    and (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  )
  with check (
    bucket_id = 'event-videos'
    and (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  );

drop policy if exists "event_videos_delete_admin" on storage.objects;
create policy "event_videos_delete_admin" on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'event-videos'
    and (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  );

-- 6. Explicit deny-all policy on private.participant_tokens
drop policy if exists "participant_tokens_deny_all" on private.participant_tokens;
create policy "participant_tokens_deny_all" on private.participant_tokens
  for all
  to anon, authenticated
  using (false)
  with check (false);

-- 7. Revoke PUBLIC and anon execute on admin-only SECURITY DEFINER RPCs
revoke execute on function public.admin_start_countdown(int) from public, anon;
revoke execute on function public.admin_reveal_now() from public, anon;
revoke execute on function public.admin_reset_event() from public, anon;
grant execute on function public.admin_start_countdown(int) to authenticated;
grant execute on function public.admin_reveal_now() to authenticated;
grant execute on function public.admin_reset_event() to authenticated;
