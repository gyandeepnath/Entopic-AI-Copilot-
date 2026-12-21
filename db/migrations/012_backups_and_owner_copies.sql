-- ═══════════════════════════════════════════════════════════════
-- Entopic — 012: backup files, scans, admin switches, owner copies (v1.19.0)
--
-- Run after 011. Idempotent. Additive: no existing row, column or policy is
-- changed or removed. Patients and visits gain RESTRICTIVE policies that only
-- matter while the "record_sync" switch is off.
--
-- WHY. The founder asked (2026-12-21) that the whole organised report of each
-- patient and the backup files reach the owner, stay backed up with each
-- user, and can be switched on and off from the Admin side.
--
-- WHAT.
--   sync_switches       one row per kind of copying, on or off for EVERY
--                       device. Anyone may read them; only the founder's own
--                       verified Google sign-in may change them (011).
--   clinic_backups      the list of a clinic's encrypted backup files. The
--                       files are in the private Storage bucket
--                       clinic-backups, scans and photos in clinic-files,
--                       both under a folder named after the clinic.
--   owner_agreements    a clinic administrator's recorded yes to sharing
--                       readable reports with the owner, and its withdrawal.
--   private.owner_copies   those reports, sealed on the clinic's device to
--                       the owner's public key. The database holds no key.
--   private.owner_access_log   one row each time the owner opens them,
--                       written by the same function that hands them over, so
--                       a read without a log entry is not possible. The clinic
--                       reads its own entries.
--
-- GUARANTEES ENFORCED HERE, not on a screen:
--   · a clinic that has not agreed cannot have an owner copy stored;
--   · withdrawing deletes that clinic's owner copies in the same step;
--   · deleting a patient deletes the owner's copy of that patient;
--   · a switch that is off refuses new copies from every device.
-- ═══════════════════════════════════════════════════════════════

-- ── 1. Switches ────────────────────────────────────────────────────
create table if not exists public.sync_switches (
  key        text primary key
             check (key in ('record_sync','server_backups','scan_copies','device_backups','owner_copies')),
  enabled    boolean not null,
  updated_at timestamptz not null default now()
);
insert into public.sync_switches (key, enabled) values
  ('record_sync', true), ('server_backups', true), ('scan_copies', true),
  ('device_backups', true), ('owner_copies', false)
on conflict (key) do nothing;

create table if not exists public.sync_switch_log (
  id      bigint generated always as identity primary key,
  key     text not null,
  enabled boolean not null,
  at      timestamptz not null default now()
);

alter table public.sync_switches   enable row level security;
alter table public.sync_switch_log enable row level security;
drop policy if exists sync_switches_read on public.sync_switches;
create policy sync_switches_read on public.sync_switches for select using (true);
drop policy if exists sync_switch_log_read on public.sync_switch_log;
create policy sync_switch_log_read on public.sync_switch_log for select using (true);
revoke all on public.sync_switches, public.sync_switch_log from anon, authenticated;
grant select on public.sync_switches, public.sync_switch_log to anon, authenticated;

-- Logged by trigger, so a change made in the Supabase dashboard is recorded too.
create or replace function private.sync_switch_changed()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.enabled is distinct from old.enabled then
    new.updated_at := now();
    insert into public.sync_switch_log (key, enabled) values (new.key, new.enabled);
  end if;
  return new;
end;
$$;
revoke all on function private.sync_switch_changed() from public, anon, authenticated;
drop trigger if exists sync_switches_log on public.sync_switches;
create trigger sync_switches_log before update on public.sync_switches
  for each row execute function private.sync_switch_changed();

create or replace function private.sync_on(p_key text)
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select enabled from public.sync_switches where key = p_key), false);
$$;
revoke all on function private.sync_on(text) from public, anon;
grant execute on function private.sync_on(text) to authenticated;


-- ── 2. Record sync can be paused (deletes always go through) ───────
drop policy if exists patients_sync_switch_ins on public.patients;
create policy patients_sync_switch_ins on public.patients as restrictive
  for insert to authenticated with check (deleted or (select private.sync_on('record_sync')));
drop policy if exists patients_sync_switch_upd on public.patients;
create policy patients_sync_switch_upd on public.patients as restrictive
  for update to authenticated using (true) with check (deleted or (select private.sync_on('record_sync')));
drop policy if exists visits_sync_switch_ins on public.visits;
create policy visits_sync_switch_ins on public.visits as restrictive
  for insert to authenticated with check (deleted or (select private.sync_on('record_sync')));
drop policy if exists visits_sync_switch_upd on public.visits;
create policy visits_sync_switch_upd on public.visits as restrictive
  for update to authenticated using (true) with check (deleted or (select private.sync_on('record_sync')));


-- ── 3. Backup files and scans ──────────────────────────────────────
create table if not exists public.clinic_backups (
  id           uuid primary key default gen_random_uuid(),
  clinic_id    uuid not null references public.clinics (id) on delete cascade,
  user_id      uuid default auth.uid() references auth.users (id) on delete set null,
  device_id    text not null check (device_id ~ '^[A-Za-z0-9_-]{4,64}$'),
  device_label text not null default '' check (char_length(device_label) <= 80),
  path         text not null unique check (char_length(path) <= 200),
  bytes        bigint not null check (bytes > 0),
  sha256       text not null check (sha256 ~ '^[0-9a-f]{64}$'),
  patients     int not null default 0 check (patients >= 0),
  visits       int not null default 0 check (visits >= 0),
  files        int not null default 0 check (files >= 0),
  app_version  text not null default '' check (char_length(app_version) <= 20),
  manual       boolean not null default false,
  created_at   timestamptz not null default now()
);
create index if not exists clinic_backups_clinic_idx on public.clinic_backups (clinic_id, created_at desc);
alter table public.clinic_backups enable row level security;

-- Who made it and when come from the server, never from the device.
revoke all on public.clinic_backups from anon, authenticated;
grant select, delete on public.clinic_backups to authenticated;
grant insert (clinic_id, device_id, device_label, path, bytes, sha256, patients, visits, files, app_version, manual)
  on public.clinic_backups to authenticated;

drop policy if exists clinic_backups_select on public.clinic_backups;
create policy clinic_backups_select on public.clinic_backups
  for select to authenticated using (private.is_clinic_member(clinic_id));
drop policy if exists clinic_backups_insert on public.clinic_backups;
create policy clinic_backups_insert on public.clinic_backups
  for insert to authenticated with check (
    private.is_clinic_member(clinic_id) and user_id = auth.uid()
    and path like clinic_id::text || '/%'
    and (select private.sync_on('server_backups')));
-- Your own, or any of the clinic's when you administer it.
drop policy if exists clinic_backups_delete on public.clinic_backups;
create policy clinic_backups_delete on public.clinic_backups
  for delete to authenticated using (
    private.is_clinic_member(clinic_id)
    and (user_id = auth.uid() or private.is_clinic_admin(clinic_id)));

-- The clinic a Storage path belongs to: its first folder, or null.
create or replace function private.path_clinic(p_name text)
returns uuid language plpgsql immutable set search_path = pg_catalog as $$
begin
  return split_part(p_name, '/', 1)::uuid;
exception when others then
  return null;
end;
$$;
revoke all on function private.path_clinic(text) from public, anon;
grant execute on function private.path_clinic(text) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('clinic-backups', 'clinic-backups', false, 52428800, array['application/octet-stream']),
  ('clinic-files',   'clinic-files',   false, 52428800, array['application/octet-stream'])
on conflict (id) do nothing;

drop policy if exists entopic_clinic_objects_select on storage.objects;
create policy entopic_clinic_objects_select on storage.objects
  for select to authenticated using (
    bucket_id in ('clinic-backups','clinic-files')
    and private.is_clinic_member(private.path_clinic(name)));
drop policy if exists entopic_clinic_objects_insert on storage.objects;
create policy entopic_clinic_objects_insert on storage.objects
  for insert to authenticated with check (
    private.is_clinic_member(private.path_clinic(name))
    and ((bucket_id = 'clinic-backups' and (select private.sync_on('server_backups')))
      or (bucket_id = 'clinic-files'   and (select private.sync_on('scan_copies')))));
-- Scans: any member (deleting a patient must take their scans with them).
-- Backup files: the person who made them, or the clinic's administrator.
drop policy if exists entopic_clinic_objects_delete on storage.objects;
create policy entopic_clinic_objects_delete on storage.objects
  for delete to authenticated using (
    private.is_clinic_member(private.path_clinic(name))
    and (bucket_id = 'clinic-files'
      or (bucket_id = 'clinic-backups'
          and (owner_id = auth.uid()::text or private.is_clinic_admin(private.path_clinic(name))))));


-- ── 4. The owner's key (public half readable, private half wrapped) ─
create table if not exists private.owner_keys (
  id          int generated always as identity primary key,
  public_jwk  jsonb not null,
  wrapped_key jsonb not null,
  created_at  timestamptz not null default now()
);
alter table private.owner_keys enable row level security;
revoke all on private.owner_keys from public, anon, authenticated;

create or replace function public.owner_public_key()
returns jsonb language sql stable security definer set search_path = private, public as $$
  select jsonb_build_object('id', id, 'jwk', public_jwk) from private.owner_keys order by id desc limit 1;
$$;

-- A new key only applies to copies made after it; older copies still name theirs.
create or replace function public.owner_save_key(p_public jsonb, p_wrapped jsonb)
returns int language plpgsql volatile security definer set search_path = private, public as $$
declare v_id int;
begin
  if not public.am_i_founder() then raise exception 'only the owner can do this'; end if;
  if p_public->>'kty' is distinct from 'RSA' or p_public ? 'd' or length(coalesce(p_public->>'n','')) < 400 then
    raise exception 'not a public key';
  end if;
  if p_wrapped->>'ct' is null or pg_column_size(p_wrapped) > 16384 then raise exception 'not a wrapped key'; end if;
  insert into private.owner_keys (public_jwk, wrapped_key) values (p_public, p_wrapped) returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.owner_wrapped_keys()
returns jsonb language plpgsql stable security definer set search_path = private, public as $$
begin
  if not public.am_i_founder() then raise exception 'only the owner can do this'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', id, 'wrapped', wrapped_key) order by id)
                     from private.owner_keys), '[]'::jsonb);
end;
$$;


-- ── 5. Flipping a switch ───────────────────────────────────────────
create or replace function public.set_sync_switch(p_key text, p_on boolean)
returns boolean language plpgsql volatile security definer set search_path = public, private as $$
begin
  if not public.am_i_founder() then raise exception 'only the owner can change this'; end if;
  if p_on is null then raise exception 'on or off?'; end if;
  if p_key = 'owner_copies' and p_on and not exists (select 1 from private.owner_keys) then
    raise exception 'set your owner passphrase first';
  end if;
  update public.sync_switches set enabled = p_on where key = p_key;
  if not found then raise exception 'unknown switch'; end if;
  return p_on;
end;
$$;


-- ── 6. A clinic's agreement to share readable reports ──────────────
create table if not exists public.owner_agreements (
  id             uuid primary key default gen_random_uuid(),
  clinic_id      uuid not null references public.clinics (id) on delete cascade,
  notice_version text not null check (char_length(notice_version) between 1 and 40),
  agreed_by      uuid references auth.users (id) on delete set null,
  agreed_name    text not null check (char_length(agreed_name) between 2 and 120),
  agreed_at      timestamptz not null default now(),
  withdrawn_by   uuid references auth.users (id) on delete set null,
  withdrawn_at   timestamptz
);
create unique index if not exists owner_agreements_one_active
  on public.owner_agreements (clinic_id) where withdrawn_at is null;
alter table public.owner_agreements enable row level security;
revoke all on public.owner_agreements from anon, authenticated;
grant select on public.owner_agreements to authenticated;
drop policy if exists owner_agreements_select on public.owner_agreements;
create policy owner_agreements_select on public.owner_agreements
  for select to authenticated using (private.is_clinic_member(clinic_id));

create table if not exists private.owner_copies (
  clinic_id    uuid not null references public.clinics (id) on delete cascade,
  patient_id   text not null check (char_length(patient_id) between 1 and 80),
  agreement_id uuid not null references public.owner_agreements (id) on delete cascade,
  key_id       int not null references private.owner_keys (id),
  sealed       jsonb not null check (sealed ? 'ct' and sealed ? 'k' and pg_column_size(sealed) <= 2097152),
  visits       int not null default 0,
  record_at    timestamptz not null default now(),   -- last edit of the record it was made from
  updated_at   timestamptz not null default now(),
  primary key (clinic_id, patient_id)
);
create table if not exists private.owner_access_log (
  id         bigint generated always as identity primary key,
  clinic_id  uuid not null references public.clinics (id) on delete cascade,
  at         timestamptz not null default now(),
  action     text not null,
  patient_id text,
  records    int not null default 1
);
create index if not exists owner_access_log_clinic_idx on private.owner_access_log (clinic_id, at desc);
alter table private.owner_copies     enable row level security;
alter table private.owner_access_log enable row level security;
revoke all on private.owner_copies, private.owner_access_log from public, anon, authenticated;

create or replace function public.owner_share_agree(p_clinic uuid, p_notice_version text, p_name text)
returns uuid language plpgsql volatile security definer set search_path = public, private as $$
declare v_id uuid;
begin
  if not private.is_clinic_admin(p_clinic) then
    raise exception 'only this clinic''s administrator can agree to this';
  end if;
  select id into v_id from public.owner_agreements where clinic_id = p_clinic and withdrawn_at is null;
  if v_id is not null then return v_id; end if;
  insert into public.owner_agreements (clinic_id, notice_version, agreed_by, agreed_name)
  values (p_clinic, p_notice_version, auth.uid(), trim(p_name)) returning id into v_id;
  insert into public.audit_log (clinic_id, action, detail)
  values (p_clinic, 'owner_sharing_agreed', 'Sharing readable reports with Entopic''s operator: agreed (notice ' || p_notice_version || ')');
  return v_id;
end;
$$;

-- Withdrawing ends the agreement AND deletes the copies, together. Any member
-- may see it; only the administrator may do it. Returns how many were deleted.
create or replace function public.owner_share_withdraw(p_clinic uuid)
returns int language plpgsql volatile security definer set search_path = public, private as $$
declare v_n int;
begin
  if not private.is_clinic_admin(p_clinic) then
    raise exception 'only this clinic''s administrator can withdraw this';
  end if;
  update public.owner_agreements set withdrawn_at = now(), withdrawn_by = auth.uid()
   where clinic_id = p_clinic and withdrawn_at is null;
  with gone as (delete from private.owner_copies where clinic_id = p_clinic returning 1)
    select count(*) into v_n from gone;
  insert into public.audit_log (clinic_id, action, detail)
  values (p_clinic, 'owner_sharing_withdrawn', 'Sharing with Entopic''s operator withdrawn; ' || v_n || ' report(s) deleted from the server');
  return v_n;
end;
$$;

-- One sealed report. Refused without the switch, the agreement and the
-- current key, so an out-of-date device cannot send one. A device holding an
-- older version of the record is told 'newer' and changes nothing.
create or replace function public.owner_copy_put(p_clinic uuid, p_patient text, p_key_id int, p_sealed jsonb, p_visits int, p_record_at timestamptz)
returns text language plpgsql volatile security definer set search_path = public, private as $$
declare v_agreement uuid; v_at timestamptz := least(coalesce(p_record_at, now()), now());
begin
  if not private.is_clinic_member(p_clinic) then raise exception 'not a member of that clinic'; end if;
  if not private.sync_on('owner_copies') then return 'off'; end if;
  select id into v_agreement from public.owner_agreements where clinic_id = p_clinic and withdrawn_at is null;
  if v_agreement is null then return 'no_agreement'; end if;
  if p_key_id is distinct from (select max(id) from private.owner_keys) then return 'old_key'; end if;
  if exists (select 1 from public.patients where id = p_patient and clinic_id = p_clinic and deleted) then return 'deleted'; end if;
  insert into private.owner_copies as o (clinic_id, patient_id, agreement_id, key_id, sealed, visits, record_at)
  values (p_clinic, p_patient, v_agreement, p_key_id, p_sealed, greatest(coalesce(p_visits, 0), 0), v_at)
  on conflict (clinic_id, patient_id) do update
     set agreement_id = excluded.agreement_id, key_id = excluded.key_id, sealed = excluded.sealed,
         visits = excluded.visits, record_at = excluded.record_at, updated_at = now()
   where o.record_at <= excluded.record_at or o.key_id <> excluded.key_id;
  if not found then return 'newer'; end if;
  return 'ok';
end;
$$;

-- A patient who says no, or is erased. Works whatever the switch says.
create or replace function public.owner_copy_remove(p_clinic uuid, p_patient text)
returns int language plpgsql volatile security definer set search_path = public, private as $$
declare v_n int;
begin
  if not private.is_clinic_member(p_clinic) then raise exception 'not a member of that clinic'; end if;
  with gone as (delete from private.owner_copies where clinic_id = p_clinic and patient_id = p_patient returning 1)
    select count(*) into v_n from gone;
  return v_n;
end;
$$;

create or replace function private.owner_copy_follow_delete()
returns trigger language plpgsql security definer set search_path = private, public as $$
begin
  if new.deleted then delete from private.owner_copies where clinic_id = new.clinic_id and patient_id = new.id; end if;
  return new;
end;
$$;
revoke all on function private.owner_copy_follow_delete() from public, anon, authenticated;
drop trigger if exists patients_owner_copy_delete on public.patients;
create trigger patients_owner_copy_delete after insert or update of deleted on public.patients
  for each row execute function private.owner_copy_follow_delete();

-- What the clinic sees: how many reports are shared, and every opening.
create or replace function public.owner_share_status(p_clinic uuid)
returns jsonb language plpgsql stable security definer set search_path = public, private as $$
begin
  if not private.is_clinic_member(p_clinic) then raise exception 'not a member of that clinic'; end if;
  return jsonb_build_object(
    'agreement', (select to_jsonb(a) - 'agreed_by' - 'withdrawn_by' - 'clinic_id' from public.owner_agreements a
                   where a.clinic_id = p_clinic and a.withdrawn_at is null),
    'copies', (select count(*) from private.owner_copies where clinic_id = p_clinic),
    'opened', coalesce((select jsonb_agg(jsonb_build_object('at', at, 'action', action, 'patient_id', patient_id, 'records', records))
                          from (select * from private.owner_access_log where clinic_id = p_clinic
                                 order by at desc, id desc limit 50) l), '[]'::jsonb));
end;
$$;

-- Which reports are already there, so a clinic's second device does not send
-- them all again: { patient id: [last edit, key] }. No content.
create or replace function public.owner_share_sent(p_clinic uuid)
returns jsonb language plpgsql stable security definer set search_path = public, private as $$
begin
  if not private.is_clinic_member(p_clinic) then raise exception 'not a member of that clinic'; end if;
  return coalesce((select jsonb_object_agg(patient_id, jsonb_build_array(record_at, key_id))
                     from private.owner_copies where clinic_id = p_clinic), '{}'::jsonb);
end;
$$;


-- ── 7. What the owner can do ───────────────────────────────────────
-- Clinics that share, with counts and dates only. Nothing readable.
create or replace function public.owner_clinics()
returns jsonb language plpgsql stable security definer set search_path = public, private as $$
begin
  if not public.am_i_founder() then raise exception 'only the owner can do this'; end if;
  return coalesce((select jsonb_agg(x order by x->>'name') from (
    select jsonb_build_object('id', c.id, 'name', c.name, 'agreed_at', a.agreed_at, 'agreed_name', a.agreed_name,
             'reports', (select count(*) from private.owner_copies o where o.clinic_id = c.id),
             'latest',  (select max(updated_at) from private.owner_copies o where o.clinic_id = c.id)) x
      from public.owner_agreements a join public.clinics c on c.id = a.clinic_id
     where a.withdrawn_at is null) s), '[]'::jsonb);
end;
$$;

-- The sealed reports of one clinic, 50 at a time, and the log entry with them.
create or replace function public.owner_open_clinic(p_clinic uuid, p_after text default '')
returns jsonb language plpgsql volatile security definer set search_path = public, private as $$
declare v_rows jsonb; v_n int;
begin
  if not public.am_i_founder() then raise exception 'only the owner can do this'; end if;
  if not exists (select 1 from public.owner_agreements where clinic_id = p_clinic and withdrawn_at is null) then
    raise exception 'this clinic is not sharing reports';
  end if;
  select coalesce(jsonb_agg(jsonb_build_object('patient_id', patient_id, 'key_id', key_id, 'sealed', sealed,
                                               'visits', visits, 'updated_at', updated_at) order by patient_id), '[]'::jsonb), count(*)
    into v_rows, v_n
    from (select * from private.owner_copies where clinic_id = p_clinic and patient_id > coalesce(p_after, '')
           order by patient_id limit 50) o;
  insert into private.owner_access_log (clinic_id, action, records) values (p_clinic, 'opened', v_n);
  return v_rows;
end;
$$;

-- Room left on the plan, for the Admin panel.
create or replace function public.owner_server_usage()
returns jsonb language plpgsql stable security definer set search_path = public, private, storage as $$
begin
  if not public.am_i_founder() then raise exception 'only the owner can do this'; end if;
  return jsonb_build_object(
    'database_bytes', pg_database_size(current_database()),
    'clinics', (select count(*) from public.clinics),
    'backups', (select count(*) from public.clinic_backups),
    'latest_backup', (select max(created_at) from public.clinic_backups),
    'file_bytes', (select coalesce(sum((metadata->>'size')::bigint), 0) from storage.objects
                    where bucket_id in ('clinic-backups','clinic-files')));
end;
$$;

do $$
declare f text;
begin
  foreach f in array array[
    'public.owner_public_key()', 'public.owner_save_key(jsonb,jsonb)', 'public.owner_wrapped_keys()',
    'public.set_sync_switch(text,boolean)', 'public.owner_share_agree(uuid,text,text)',
    'public.owner_share_withdraw(uuid)', 'public.owner_copy_put(uuid,text,int,jsonb,int,timestamptz)',
    'public.owner_copy_remove(uuid,text)', 'public.owner_share_status(uuid)', 'public.owner_share_sent(uuid)',
    'public.owner_clinics()', 'public.owner_open_clinic(uuid,text)', 'public.owner_server_usage()'] loop
    execute 'revoke all on function ' || f || ' from public, anon';
    execute 'grant execute on function ' || f || ' to authenticated';
  end loop;
end $$;
