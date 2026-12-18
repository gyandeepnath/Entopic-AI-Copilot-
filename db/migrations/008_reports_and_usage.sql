-- ═══════════════════════════════════════════════════════════════
-- Entopic — problem reports and anonymous usage counts (v1.13.0)
--
-- WHY: before this, "Report a problem" stayed on the reporter's own device,
-- so the people who run Entopic never saw it, and nobody could tell how many
-- people used the app or which parts. Both are needed to support users who
-- were never shown the app in person.
--
-- WHAT:
--   private.app_reports  problem reports and crash notes (no patient data:
--                        the app scrubs free text before sending)
--   private.app_usage    one row per install per day: version, role,
--                        platform and a few counts (no names, no records)
--   private.usage_summary / private.report_inbox  views for the dashboard
--   public.submit_report(jsonb), public.record_usage(jsonb)
--                        the only way in; callable without signing in,
--                        length-checked, rate-limited, idempotent
--
-- Both tables are in the `private` schema, which the REST API does not
-- expose: nobody can read them through the app. The founder reads them in
-- the Supabase dashboard (Table editor, schema "private").
-- Free tier; no new paid resources. Additive; touches no existing table.
-- ═══════════════════════════════════════════════════════════════

create table if not exists private.app_reports (
  id           bigint generated always as identity primary key,
  received_at  timestamptz not null default now(),
  report_id    text not null unique,
  install_id   text not null,
  category     text not null,
  severity     text not null,
  subject      text not null default '',
  body         text not null,
  context      text not null default '',
  role         text not null default '',
  app_version  text not null default '',
  kb_version   text not null default '',
  browser      text not null default '',
  reply_email  text,
  status       text not null default 'new',
  note         text
);
create index if not exists app_reports_install_day_idx on private.app_reports (install_id, received_at);

create table if not exists private.app_usage (
  install_id   text not null,
  day          date not null default current_date,
  app_version  text not null default '',
  kb_version   text not null default '',
  role         text not null default '',
  platform     text not null default '',
  installed    boolean not null default false,
  counts       jsonb not null default '{}'::jsonb,
  updated_at   timestamptz not null default now(),
  primary key (install_id, day)
);

alter table private.app_reports enable row level security;
alter table private.app_usage enable row level security;
revoke all on private.app_reports, private.app_usage from public, anon, authenticated;

create or replace function private.clip(p text, n int)
returns text language sql immutable set search_path = public, private as $$
  select left(coalesce(p, ''), n)
$$;

create or replace function public.submit_report(p jsonb)
returns text
language plpgsql
security definer
set search_path = public, private
as $$
declare
  v_install text := private.clip(p->>'install_id', 64);
  v_cat     text := private.clip(p->>'category', 20);
  v_sev     text := private.clip(p->>'severity', 10);
  v_body    text := private.clip(p->>'body', 2000);
  v_email   text := nullif(private.clip(p->>'reply_email', 254), '');
  v_n       int;
begin
  if length(v_install) < 8 or length(private.clip(p->>'report_id', 64)) < 4 then
    return 'invalid';
  end if;
  if v_cat not in ('clinical','kb_correction','bug','usability','feature','other','crash') then
    return 'invalid';
  end if;
  if v_sev not in ('blocking','major','minor') then v_sev := 'minor'; end if;
  if length(trim(v_body)) < 3 then return 'invalid'; end if;
  if v_email is not null and v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then v_email := null; end if;

  select count(*) into v_n from private.app_reports
   where install_id = v_install and received_at > now() - interval '1 day';
  if v_n >= 30 then return 'limit'; end if;
  select count(*) into v_n from private.app_reports where received_at > now() - interval '1 day';
  if v_n >= 3000 then return 'limit'; end if;

  insert into private.app_reports (report_id, install_id, category, severity, subject, body,
                                   context, role, app_version, kb_version, browser, reply_email)
  values (private.clip(p->>'report_id', 64), v_install, v_cat, v_sev,
          private.clip(p->>'subject', 120), v_body, private.clip(p->>'context', 60),
          private.clip(p->>'role', 20), private.clip(p->>'app_version', 20),
          private.clip(p->>'kb_version', 20), private.clip(p->>'browser', 160), v_email)
  on conflict (report_id) do nothing;
  return 'ok';
end;
$$;

create or replace function public.record_usage(p jsonb)
returns text
language plpgsql
security definer
set search_path = public, private
as $$
declare
  v_install text := private.clip(p->>'install_id', 64);
  v_counts  jsonb := '{}'::jsonb;
  v_key     text;
  v_n       int;
begin
  if length(v_install) < 8 then return 'invalid'; end if;
  -- Only known counters, as small whole numbers.
  foreach v_key in array array['sessions','exams_started','exams_completed','exam_minutes','practice_cases',
                               'reports','guest_sessions','accounts_created','classes_joined'] loop
    if jsonb_typeof(p->'counts'->v_key) = 'number' then
      v_counts := v_counts || jsonb_build_object(v_key,
        least(greatest((p->'counts'->>v_key)::numeric, 0), 10000)::int);
    end if;
  end loop;

  select count(*) into v_n from private.app_usage where day = current_date;
  if v_n >= 50000 then return 'limit'; end if;

  insert into private.app_usage (install_id, day, app_version, kb_version, role, platform, installed, counts, updated_at)
  values (v_install, current_date, private.clip(p->>'app_version', 20), private.clip(p->>'kb_version', 20),
          private.clip(p->>'role', 20), private.clip(p->>'platform', 20),
          coalesce((p->>'installed')::boolean, false), v_counts, now())
  on conflict (install_id, day) do update
     set app_version = excluded.app_version, kb_version = excluded.kb_version,
         role = excluded.role, platform = excluded.platform, installed = excluded.installed,
         counts = excluded.counts, updated_at = now();
  return 'ok';
exception when others then
  return 'invalid';
end;
$$;

revoke all on function public.submit_report(jsonb) from public;
revoke all on function public.record_usage(jsonb) from public;
grant execute on function public.submit_report(jsonb) to anon, authenticated;
grant execute on function public.record_usage(jsonb) to anon, authenticated;
revoke all on function private.clip(text, int) from public, anon, authenticated;

-- Dashboard views (private schema: dashboard only).
create or replace view private.usage_summary with (security_invoker = true) as
select day,
       count(*)                                   as active_devices,
       count(*) filter (where role = 'clinician') as clinicians,
       count(*) filter (where role = 'student')   as students,
       count(*) filter (where role = 'faculty')   as educators,
       count(*) filter (where role = 'guest')     as guests,
       count(*) filter (where installed)          as installed_as_app,
       sum(coalesce((counts->>'exams_completed')::int, 0)) as exams_completed,
       round(sum(coalesce((counts->>'exam_minutes')::int, 0))::numeric
             / nullif(sum(coalesce((counts->>'exams_completed')::int, 0)), 0), 1) as avg_minutes_per_exam,
       sum(coalesce((counts->>'practice_cases')::int, 0))  as practice_cases,
       sum(coalesce((counts->>'guest_sessions')::int, 0))  as guest_sessions,
       sum(coalesce((counts->>'accounts_created')::int, 0)) as accounts_created
  from private.app_usage
 group by day
 order by day desc;

create or replace view private.report_inbox with (security_invoker = true) as
select received_at, status,
       case category when 'clinical' then 0 when 'crash' then 1 when 'bug' then 2
                     when 'kb_correction' then 3 else 4 end as priority,
       category, severity, subject, body, context, role, app_version, browser, reply_email, report_id
  from private.app_reports
 order by status = 'new' desc, priority, received_at desc;
revoke all on private.usage_summary, private.report_inbox from public, anon, authenticated;

-- ── Applied as follow-ups on 2026-12-18 (migrations usage_exam_minutes and
-- usage_source): record_usage also accepts `exam_minutes`, and keeps the
-- route a device first arrived by (`source`: direct, shared_link,
-- class_invite, clinic_invite). usage_summary gained guests and
-- avg_minutes_per_exam (shown above), and usage_by_source shows which
-- route brings people who go on to make an account and do real work.
alter table private.app_usage add column if not exists source text not null default '';

create or replace view private.usage_by_source with (security_invoker = true) as
select source,
       count(distinct install_id) as devices,
       count(distinct install_id) filter (where coalesce((counts->>'accounts_created')::int, 0) > 0) as made_an_account,
       count(distinct install_id) filter (where coalesce((counts->>'exams_completed')::int, 0)
                                             + coalesce((counts->>'practice_cases')::int, 0) > 0) as did_real_work,
       min(day) as first_seen, max(day) as last_seen
  from private.app_usage
 group by source
 order by devices desc;
revoke all on private.usage_by_source from public, anon, authenticated;
-- (record_usage in its final form validates `source` against those four
-- values and stores it; see the live function.)
