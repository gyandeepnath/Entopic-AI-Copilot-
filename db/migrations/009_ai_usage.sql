-- 009: daily caps and token counts for the AI voice organiser (v1.14.0).
-- Only the organise-voice Edge Function (service role) touches these; the
-- public app key can neither read nor write them.
create table if not exists public.ai_usage_daily (
  day date not null default current_date,
  bucket text not null,
  calls integer not null default 0,
  input_tokens bigint not null default 0,
  output_tokens bigint not null default 0,
  primary key (day, bucket)
);
alter table public.ai_usage_daily enable row level security;
revoke all on public.ai_usage_daily from anon, authenticated;

-- Takes one call from every bucket, or none if any bucket is full.
create or replace function public.ai_take_quota(p_buckets text[], p_limits integer[])
returns boolean language plpgsql security definer set search_path = public as $$
declare i integer; c integer;
begin
  if p_buckets is null or p_limits is null or array_length(p_buckets, 1) is distinct from array_length(p_limits, 1) then
    return false;
  end if;
  for i in 1 .. array_length(p_buckets, 1) loop
    insert into ai_usage_daily (day, bucket) values (current_date, p_buckets[i]) on conflict do nothing;
    select calls into c from ai_usage_daily where day = current_date and bucket = p_buckets[i] for update;
    if c >= p_limits[i] then return false; end if;
  end loop;
  update ai_usage_daily set calls = calls + 1 where day = current_date and bucket = any (p_buckets);
  return true;
end $$;

create or replace function public.ai_add_tokens(p_in integer, p_out integer)
returns void language sql security definer set search_path = public as $$
  update ai_usage_daily set input_tokens = input_tokens + greatest(coalesce(p_in, 0), 0),
                            output_tokens = output_tokens + greatest(coalesce(p_out, 0), 0)
  where day = current_date and bucket = 'all';
$$;

-- Old device and address rows are not needed after a month.
create or replace function public.ai_usage_prune()
returns void language sql security definer set search_path = public as $$
  delete from ai_usage_daily where day < current_date - 31 and bucket <> 'all';
$$;

revoke all on function public.ai_take_quota(text[], integer[]) from public, anon, authenticated;
revoke all on function public.ai_add_tokens(integer, integer) from public, anon, authenticated;
revoke all on function public.ai_usage_prune() from public, anon, authenticated;
grant execute on function public.ai_take_quota(text[], integer[]) to service_role;
grant execute on function public.ai_add_tokens(integer, integer) to service_role;
grant execute on function public.ai_usage_prune() to service_role;
