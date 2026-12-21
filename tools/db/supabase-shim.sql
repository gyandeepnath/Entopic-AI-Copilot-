-- Minimal stand-in for what a fresh Supabase project provides before any
-- Entopic migration runs: the API roles, auth.users, auth.uid() (read from the
-- same setting PostgREST uses), and Supabase's default grants on `public`.
-- Used only by tools/db/verify-migrations.js on a throwaway local database.
-- Roles are cluster-wide, so they may already exist from an earlier run.
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'service_role') then create role service_role nologin bypassrls; end if;
end $$;
create schema auth;
create table auth.users (id uuid primary key, email text);
-- Sign-in identities (011: am_i_founder reads the Google one).
create table auth.identities (id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id), provider text not null, identity_data jsonb not null default '{}');
create function auth.uid() returns uuid language sql stable as
  $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
grant usage on schema public to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
insert into auth.users values
 ('aaaaaaaa-0000-0000-0000-000000000001','alice@clinic-a'),
 ('bbbbbbbb-0000-0000-0000-000000000002','bob@clinic-b'),
 ('cccccccc-0000-0000-0000-000000000003','mallory@nowhere');
-- Storage, as far as 012's policies need it: private buckets and the objects
-- table PostgREST and the Storage API check row-level security on.
create schema storage;
create table storage.buckets (id text primary key, name text not null, public boolean default false,
  file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets(id),
  name text, owner_id text, metadata jsonb, created_at timestamptz default now(), unique (bucket_id, name));
alter table storage.objects enable row level security;
grant usage on schema storage to anon, authenticated, service_role;
grant all on storage.objects, storage.buckets to anon, authenticated, service_role;
