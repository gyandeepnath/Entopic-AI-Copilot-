-- 011: Google sign-in and the founder's admin (v1.14.0).
-- Accounts made with "Continue with Google" are ordinary Supabase Auth users;
-- their profile row (002) keeps the role, so a second device needs no setup.
-- The Admin panel opens for a Google sign-in only when the server says the
-- account is the founder's: the list lives in private.founders, which no
-- client can read or change, and am_i_founder() answers for the caller only.
create table if not exists private.founders (
  email text primary key check (email = lower(email)),
  added_at timestamptz not null default now()
);
revoke all on private.founders from public, anon, authenticated;

-- Only a Google identity counts: an email-and-password sign-up with the same
-- address (which needs no proof of owning it while confirmation is off) does not.
create or replace function public.am_i_founder()
returns boolean language sql stable security definer set search_path = private, public, auth as $$
  select exists (
    select 1 from auth.identities i
    join private.founders f on f.email = lower(i.identity_data ->> 'email')
    where i.user_id = auth.uid() and i.provider = 'google'
      and coalesce((i.identity_data ->> 'email_verified')::boolean, false)
  );
$$;
revoke all on function public.am_i_founder() from public, anon;
grant execute on function public.am_i_founder() to authenticated;

-- The operator named in js/cloud-config.js (ENTOPIC_OPERATOR).
insert into private.founders (email) values ('gyandeepnath46@gmail.com') on conflict do nothing;
