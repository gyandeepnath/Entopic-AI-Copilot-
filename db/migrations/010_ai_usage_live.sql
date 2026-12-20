-- 010: token counts per bucket, so live (claude-haiku-5-5) and final
-- (claude-opus-5-5) calls are counted apart (v1.14.0).
create or replace function public.ai_add_tokens_to(p_bucket text, p_in integer, p_out integer)
returns void language sql security definer set search_path = public as $$
  update ai_usage_daily set input_tokens = input_tokens + greatest(coalesce(p_in, 0), 0),
                            output_tokens = output_tokens + greatest(coalesce(p_out, 0), 0)
  where day = current_date and bucket = p_bucket;
$$;
revoke all on function public.ai_add_tokens_to(text, integer, integer) from public, anon, authenticated;
grant execute on function public.ai_add_tokens_to(text, integer, integer) to service_role;
