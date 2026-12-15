-- ═══════════════════════════════════════════════════════════════
-- Entopic — 007: online classes (education backend)
--
-- Runs after 002 (the profiles and join codes). It does not need 003-006:
-- the two pieces of 006 it uses are defined in section 0 exactly as 006
-- defines them, so 006 can be applied before or after it. ADDITIVE and
-- idempotent: creates four new tables and a few
-- functions; touches no existing table, row or policy.
--
-- WHAT IT ADDS
--   A tutor can put a class online. Students join with the class's code from
--   their own phone, their progress reaches the tutor's gradebook without
--   anyone passing files around, and a competency claim can be signed off by
--   the class tutor from another device.
--
--   edu_classes         one row per class a tutor has put online: the class
--                       file (`pack`), its update number and a join code.
--   edu_class_members   who has joined, as student or tutor.
--   edu_progress        each student's latest progress report, one row each.
--   edu_logbook         competency claims a student has sent for sign-off,
--                       and the tutor's decision.
--
-- A SEPARATE TENANT FROM CLINICS, ON PURPOSE
--   Students never become clinic_members. Clinic membership opens a clinic's
--   patient records, and a teaching cohort must never get that by joining a
--   class. Nothing here references patients, visits or encounters, and the
--   logbook carries no visit id or patient reference: a claim points at local
--   records only on the student's own device.
--
-- WHO CAN DO WHAT (enforced here by row-level security, not by the app)
--   owner (the tutor who put the class online)
--     reads and edits the class, sees every member, every report and every
--     claim, removes anyone, makes a member a co-tutor, rotates the code,
--     takes the class offline (deletes it, with everything under it).
--   co-tutor
--     sees members, reports and claims; signs claims; removes students.
--   student
--     joins only through edu_join_class (a code, throttled like clinic codes);
--     reads the class and ITS OWN membership, report and claims; writes only
--     its own report; sends claims only as pending; withdraws a claim only
--     while it is still pending; can never sign anything, its own claim least
--     of all.
--   anyone signed out: nothing.
--
-- SIGN-OFF IS SERVER-ENFORCED
--   Clients have no UPDATE right on edu_logbook. The only way a claim changes
--   is edu_sign_claim(), which checks the caller is a tutor of that class and
--   not the student, accepts only a pending claim, and stamps the signer's
--   account id and the server's clock. A signed record therefore means a
--   tutor's account signed it — which on-device sign-off could never show
--   (ADR-010).
--
-- Free tier: plain tables, no extensions, no new paid resources.
-- ═══════════════════════════════════════════════════════════════

-- ── 0. Pieces shared with 006 ──────────────────────────────────────
-- The live project may have 007 before 006. These two are copied from 006
-- word for word (create or replace / if not exists), so whichever runs
-- second changes nothing. The failed-join log is shared on purpose: ten
-- wrong codes an hour, clinic or class, then the caller waits.
create schema if not exists private;

create or replace function private.new_join_code()
returns text language plpgsql volatile set search_path = pg_catalog as $$
declare
  alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  hex  text := '';
  code text := '';
  b    int;
  i    int;
  u    text;
begin
  while length(hex) < 24 loop
    u := replace(gen_random_uuid()::text, '-', '');
    -- bytes 0-5 and 9-15 of each uuid (12 + 14 hex chars of full entropy)
    hex := hex || substr(u, 1, 12) || substr(u, 19, 14);
  end loop;
  for i in 0..11 loop
    b := ('x' || substr(hex, i * 2 + 1, 2))::bit(8)::int;
    code := code || substr(alphabet, (b % 31) + 1, 1);
  end loop;
  return code;
end;
$$;
revoke all on function private.new_join_code() from public, anon, authenticated;

create table if not exists private.join_attempts (
  user_id uuid not null,
  at      timestamptz not null default now()
);
create index if not exists join_attempts_user_at_idx on private.join_attempts (user_id, at);

-- ── 1. Tables ──────────────────────────────────────────────────────
create table if not exists public.edu_classes (
  id         uuid primary key default gen_random_uuid(),
  owner      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  local_id   text not null check (local_id ~ '^[A-Za-z0-9_-]{1,40}$'),
  name       text not null check (char_length(name) between 1 and 120),
  join_code  text unique,
  pack       jsonb not null default '{}'::jsonb
             check (jsonb_typeof(pack) = 'object' and pg_column_size(pack) <= 524288),
  revision   int not null default 1 check (revision between 1 and 1000000),
  archived   boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner, local_id)
);

create table if not exists public.edu_class_members (
  class_id     uuid not null references public.edu_classes (id) on delete cascade,
  user_id      uuid not null references auth.users (id) on delete cascade,
  role         text not null default 'student' check (role in ('student', 'tutor')),
  display_name text not null check (char_length(display_name) between 1 and 120),
  student_id   text not null default '' check (char_length(student_id) <= 40),
  joined_at    timestamptz not null default now(),
  primary key (class_id, user_id)
);
create index if not exists edu_class_members_user_idx on public.edu_class_members (user_id);

create table if not exists public.edu_progress (
  class_id     uuid not null references public.edu_classes (id) on delete cascade,
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  report       jsonb not null
               check (jsonb_typeof(report) = 'object' and pg_column_size(report) <= 262144),
  generated_at timestamptz not null,
  updated_at   timestamptz not null default now(),
  primary key (class_id, user_id)
);

create table if not exists public.edu_logbook (
  class_id           uuid not null references public.edu_classes (id) on delete cascade,
  student            uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id                 text not null check (id ~ '^[A-Za-z0-9_-]{1,60}$'),
  student_name       text not null default '' check (char_length(student_name) <= 120),
  competency_id      text not null check (char_length(competency_id) between 1 and 80),
  competency_label   text not null default '' check (char_length(competency_label) <= 200),
  level_claimed      text not null check (char_length(level_claimed) between 1 and 40),
  supervision        text not null default '' check (char_length(supervision) <= 40),
  simulated          boolean not null default false,
  reflection         text not null default '' check (char_length(reflection) <= 4000),
  claimed_at         timestamptz not null,
  status             text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  level_agreed       text not null default '' check (char_length(level_agreed) <= 40),
  supervisor_comment text not null default '' check (char_length(supervisor_comment) <= 2000),
  feedback           jsonb check (feedback is null or pg_column_size(feedback) <= 16384),
  signed_by          uuid references auth.users (id) on delete set null,
  signed_by_name     text not null default '' check (char_length(signed_by_name) <= 120),
  signed_at          timestamptz,
  primary key (class_id, student, id)
);
create index if not exists edu_logbook_pending_idx on public.edu_logbook (class_id, status);

alter table public.edu_classes       enable row level security;
alter table public.edu_class_members enable row level security;
alter table public.edu_progress      enable row level security;
alter table public.edu_logbook       enable row level security;


-- ── 2. Membership helpers (SECURITY DEFINER: they read edu_class_members
--      without re-entering its own policies) ─────────────────────────
create or replace function private.edu_is_owner(cid uuid)
returns boolean language sql stable security definer set search_path = public, private as $$
  select exists (select 1 from public.edu_classes c where c.id = cid and c.owner = auth.uid());
$$;

create or replace function private.edu_is_tutor(cid uuid)
returns boolean language sql stable security definer set search_path = public, private as $$
  select private.edu_is_owner(cid) or exists (
    select 1 from public.edu_class_members m
     where m.class_id = cid and m.user_id = auth.uid() and m.role = 'tutor');
$$;

create or replace function private.edu_is_member(cid uuid)
returns boolean language sql stable security definer set search_path = public, private as $$
  select private.edu_is_owner(cid) or exists (
    select 1 from public.edu_class_members m
     where m.class_id = cid and m.user_id = auth.uid());
$$;

revoke all on function private.edu_is_owner(uuid)  from public, anon;
revoke all on function private.edu_is_tutor(uuid)  from public, anon;
revoke all on function private.edu_is_member(uuid) from public, anon;
grant execute on function private.edu_is_owner(uuid)  to authenticated;
grant execute on function private.edu_is_tutor(uuid)  to authenticated;
grant execute on function private.edu_is_member(uuid) to authenticated;


-- ── 3. Policies ────────────────────────────────────────────────────
-- Classes
drop policy if exists edu_classes_select on public.edu_classes;
create policy edu_classes_select on public.edu_classes
  for select to authenticated using (owner = auth.uid() or private.edu_is_member(id));
drop policy if exists edu_classes_insert on public.edu_classes;
create policy edu_classes_insert on public.edu_classes
  for insert to authenticated with check (owner = auth.uid());
drop policy if exists edu_classes_update on public.edu_classes;
create policy edu_classes_update on public.edu_classes
  for update to authenticated using (owner = auth.uid()) with check (owner = auth.uid());
drop policy if exists edu_classes_delete on public.edu_classes;
create policy edu_classes_delete on public.edu_classes
  for delete to authenticated using (owner = auth.uid());

-- Members: you see yourself; tutors see the class list. Nobody inserts
-- directly (edu_join_class does). Only the owner changes a role.
drop policy if exists edu_members_select on public.edu_class_members;
create policy edu_members_select on public.edu_class_members
  for select to authenticated using (user_id = auth.uid() or private.edu_is_tutor(class_id));
drop policy if exists edu_members_update on public.edu_class_members;
create policy edu_members_update on public.edu_class_members
  for update to authenticated using (private.edu_is_owner(class_id))
  with check (private.edu_is_owner(class_id));
drop policy if exists edu_members_delete on public.edu_class_members;
create policy edu_members_delete on public.edu_class_members
  for delete to authenticated using (
    user_id = auth.uid()
    or private.edu_is_owner(class_id)
    or (role = 'student' and private.edu_is_tutor(class_id)));

-- Progress: a member writes only their own row; tutors read the class.
drop policy if exists edu_progress_select on public.edu_progress;
create policy edu_progress_select on public.edu_progress
  for select to authenticated using (user_id = auth.uid() or private.edu_is_tutor(class_id));
drop policy if exists edu_progress_insert on public.edu_progress;
create policy edu_progress_insert on public.edu_progress
  for insert to authenticated with check (user_id = auth.uid() and private.edu_is_member(class_id));
drop policy if exists edu_progress_update on public.edu_progress;
create policy edu_progress_update on public.edu_progress
  for update to authenticated using (user_id = auth.uid())
  with check (user_id = auth.uid() and private.edu_is_member(class_id));
drop policy if exists edu_progress_delete on public.edu_progress;
create policy edu_progress_delete on public.edu_progress
  for delete to authenticated using (user_id = auth.uid() or private.edu_is_tutor(class_id));

-- Logbook: a member sends only an UNSIGNED claim as themself. No update
-- policy at all: the only way a claim changes is edu_sign_claim().
drop policy if exists edu_logbook_select on public.edu_logbook;
create policy edu_logbook_select on public.edu_logbook
  for select to authenticated using (student = auth.uid() or private.edu_is_tutor(class_id));
drop policy if exists edu_logbook_insert on public.edu_logbook;
create policy edu_logbook_insert on public.edu_logbook
  for insert to authenticated with check (
    student = auth.uid() and private.edu_is_member(class_id)
    and status = 'pending' and signed_by is null and signed_at is null
    and level_agreed = '' and supervisor_comment = '' and feedback is null);
drop policy if exists edu_logbook_delete on public.edu_logbook;
create policy edu_logbook_delete on public.edu_logbook
  for delete to authenticated using (student = auth.uid() and status = 'pending');


-- ── 4. Table privileges ────────────────────────────────────────────
-- Supabase grants everything on new public tables to anon and authenticated
-- by default; RLS already stops anon (auth.uid() is null), but say it plainly.
revoke all on public.edu_classes, public.edu_class_members,
              public.edu_progress, public.edu_logbook from anon;

-- Column-level limits on what a signed-in client may write.
revoke insert, update on public.edu_classes from authenticated;
grant  insert (local_id, name, pack, revision) on public.edu_classes to authenticated;
grant  update (local_id, name, pack, revision, archived) on public.edu_classes to authenticated;
grant  select, delete on public.edu_classes to authenticated;

revoke insert, update on public.edu_class_members from authenticated;
grant  update (role) on public.edu_class_members to authenticated;
grant  select, delete on public.edu_class_members to authenticated;

grant  select, insert, update, delete on public.edu_progress to authenticated;

revoke update on public.edu_logbook from authenticated;
grant  select, insert, delete on public.edu_logbook to authenticated;


-- ── 5. Triggers: codes, timestamps, size limits ─────────────────────
-- Every class gets a fresh 12-character code from the same generator as
-- clinic codes (006), whatever the client sent.
create or replace function private.edu_classes_before_insert()
returns trigger language plpgsql security definer set search_path = public, private as $$
begin
  -- (An upsert of an existing class passes through here too, so it only
  -- counts as new when the owner has no class with this local id yet.)
  if (select count(*) from public.edu_classes where owner = new.owner) >= 200
     and not exists (select 1 from public.edu_classes
                      where owner = new.owner and local_id = new.local_id) then
    raise exception 'an account can run at most 200 online classes';
  end if;
  new.join_code := private.new_join_code();
  return new;
end;
$$;
revoke all on function private.edu_classes_before_insert() from public, anon, authenticated;
drop trigger if exists edu_classes_before_insert on public.edu_classes;
create trigger edu_classes_before_insert before insert on public.edu_classes
  for each row execute function private.edu_classes_before_insert();

drop trigger if exists edu_classes_touch on public.edu_classes;
create trigger edu_classes_touch before update on public.edu_classes
  for each row execute function private.touch_updated_at();
drop trigger if exists edu_progress_touch on public.edu_progress;
create trigger edu_progress_touch before update on public.edu_progress
  for each row execute function private.touch_updated_at();

create or replace function private.edu_logbook_before_insert()
returns trigger language plpgsql security definer set search_path = public, private as $$
begin
  if (select count(*) from public.edu_logbook
       where class_id = new.class_id and student = new.student) >= 2000 then
    raise exception 'this logbook already holds 2000 claims for this class';
  end if;
  return new;
end;
$$;
revoke all on function private.edu_logbook_before_insert() from public, anon, authenticated;
drop trigger if exists edu_logbook_before_insert on public.edu_logbook;
create trigger edu_logbook_before_insert before insert on public.edu_logbook
  for each row execute function private.edu_logbook_before_insert();


-- ── 6. Joining a class by code ─────────────────────────────────────
-- Returns the class (id, name, revision, pack) or NULL for a code that
-- matches nothing. Returns rather than raises on a bad code so the failed
-- attempt is recorded; shares the clinic codes' limit of 10 misses an hour.
create or replace function private.edu_join_class(p_code text, p_name text, p_student_id text)
returns jsonb
language plpgsql
security definer
set search_path = public, private
as $$
declare
  v_cls   public.edu_classes%rowtype;
  v_fails int;
  v_code  text := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
  v_name  text := btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g'));
  v_sid   text := btrim(coalesce(p_student_id, ''));
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;
  if char_length(v_name) < 1 or char_length(v_name) > 120 then
    raise exception 'enter your name as your tutor knows it';
  end if;
  if char_length(v_sid) > 40 then
    raise exception 'student id is too long';
  end if;

  select count(*) into v_fails from private.join_attempts
   where user_id = auth.uid() and at > now() - interval '1 hour';
  if v_fails >= 10 then
    raise exception 'too many join attempts — try again in an hour';
  end if;

  select * into v_cls from public.edu_classes
   where join_code = v_code and archived is false;
  if v_cls.id is null then
    insert into private.join_attempts (user_id) values (auth.uid());
    return null;
  end if;
  if v_cls.owner = auth.uid() then
    raise exception 'you run this class, so you cannot also join it as a student';
  end if;
  if (select count(*) from public.edu_class_members where class_id = v_cls.id) >= 2000
     and not exists (select 1 from public.edu_class_members
                      where class_id = v_cls.id and user_id = auth.uid()) then
    raise exception 'this class is full (2000 members)';
  end if;

  -- Rejoining keeps the member's role and updates the name they gave.
  insert into public.edu_class_members (class_id, user_id, role, display_name, student_id)
  values (v_cls.id, auth.uid(), 'student', v_name, v_sid)
  on conflict (class_id, user_id) do update
    set display_name = excluded.display_name, student_id = excluded.student_id;

  return jsonb_build_object('class_id', v_cls.id, 'name', v_cls.name,
                            'revision', v_cls.revision, 'pack', v_cls.pack);
end;
$$;
revoke all on function private.edu_join_class(text, text, text) from public, anon;
grant execute on function private.edu_join_class(text, text, text) to authenticated;

create or replace function public.edu_join_class(p_code text, p_name text, p_student_id text)
returns jsonb language sql security definer set search_path = public, private as
$$ select private.edu_join_class(p_code, p_name, p_student_id); $$;
revoke all on function public.edu_join_class(text, text, text) from public, anon;
grant execute on function public.edu_join_class(text, text, text) to authenticated;


-- ── 7. Signing a claim ─────────────────────────────────────────────
-- The only way a logbook row changes. Returns true when the claim was
-- pending and is now signed; false when there was nothing to sign.
create or replace function private.edu_sign_claim(
  p_class uuid, p_student uuid, p_id text, p_decision text,
  p_level text, p_comment text, p_feedback jsonb, p_signer_name text)
returns boolean
language plpgsql
security definer
set search_path = public, private
as $$
declare
  v_n int;
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;
  if not private.edu_is_tutor(p_class) then
    raise exception 'only a tutor of this class can sign its claims';
  end if;
  if p_student = auth.uid() then
    raise exception 'you cannot sign your own claim';
  end if;
  if p_decision not in ('accepted', 'declined') then
    raise exception 'decision must be accepted or declined';
  end if;
  if p_feedback is not null and (jsonb_typeof(p_feedback) <> 'object' or pg_column_size(p_feedback) > 16384) then
    raise exception 'feedback is not valid';
  end if;

  update public.edu_logbook
     set status = p_decision,
         level_agreed = case when p_decision = 'accepted'
                             then left(coalesce(nullif(btrim(p_level), ''), level_claimed), 40)
                             else '' end,
         supervisor_comment = left(coalesce(p_comment, ''), 2000),
         feedback = p_feedback,
         signed_by = auth.uid(),
         signed_by_name = left(btrim(coalesce(p_signer_name, '')), 120),
         signed_at = now()
   where class_id = p_class and student = p_student and id = p_id and status = 'pending';
  get diagnostics v_n = row_count;
  return v_n = 1;
end;
$$;
revoke all on function private.edu_sign_claim(uuid, uuid, text, text, text, text, jsonb, text) from public, anon;
grant execute on function private.edu_sign_claim(uuid, uuid, text, text, text, text, jsonb, text) to authenticated;

create or replace function public.edu_sign_claim(
  p_class uuid, p_student uuid, p_id text, p_decision text,
  p_level text, p_comment text, p_feedback jsonb, p_signer_name text)
returns boolean language sql security definer set search_path = public, private as
$$ select private.edu_sign_claim(p_class, p_student, p_id, p_decision, p_level, p_comment, p_feedback, p_signer_name); $$;
revoke all on function public.edu_sign_claim(uuid, uuid, text, text, text, text, jsonb, text) from public, anon;
grant execute on function public.edu_sign_claim(uuid, uuid, text, text, text, text, jsonb, text) to authenticated;


-- ── 8. Rotating a class code ───────────────────────────────────────
-- For when a code has spread further than the class (posted publicly, say).
-- Existing members stay; the old code stops working.
create or replace function public.edu_rotate_code(p_class uuid)
returns text language plpgsql security definer set search_path = public, private as $$
declare v_code text;
begin
  if auth.uid() is null or not private.edu_is_owner(p_class) then
    raise exception 'only the class owner can change its code';
  end if;
  v_code := private.new_join_code();
  update public.edu_classes set join_code = v_code where id = p_class;
  return v_code;
end;
$$;
revoke all on function public.edu_rotate_code(uuid) from public, anon;
grant execute on function public.edu_rotate_code(uuid) to authenticated;

-- ── Next: nothing. ──
