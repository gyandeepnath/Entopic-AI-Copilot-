-- ═══════════════════════════════════════════════════════════════════
-- 013 — second route of required signs on kb_conditions
--        (founder decision 13, 2026-12-24)
--
-- A condition may list alt_req: extra sets of required signs, any one of
-- which can stand in for its main req list (Best disease: the egg-yolk
-- lesion OR central blur with an affected relative).
--
-- Additive only. The new column has a safe default, so:
--   • no existing row is rewritten (PostgreSQL 11+ stores the default
--     as metadata), and no policy, grant, trigger or sign-off changes;
--   • an older app that inserts without alt_req gets '[]';
--   • an older app that upserts with merge-duplicates updates only the
--     columns it sends, so it leaves alt_req as it is;
--   • a reader that selects named columns, or *, keeps working.
-- ═══════════════════════════════════════════════════════════════════
alter table public.kb_conditions
  add column if not exists alt_req jsonb not null default '[]'::jsonb;

comment on column public.kb_conditions.alt_req is
  'Extra routes of required signs: a list of token lists, any one of which can stand in for req (founder decision 13).';
