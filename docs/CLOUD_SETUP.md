# Entopic Cloud — setup, verification & runbook

This is the operational companion to `docs/SUPABASE_EXPLORATION.md`. It records
what was **built and wired**, exactly how it was **verified**, and the manual
steps to confirm the live multi-user behaviour on a real network.

**Local-first is intact.** Everything below is optional and additive. Signed
out, offline, or with cloud disabled, Entopic behaves exactly like the
pure-local app. The exam and the diagnostic engine never wait on the network.

---

## What exists

**Supabase project** `entopic` (`wguxwhovwgpbvhbxrfyg`, region ap-south-1, free
tier — $0/month). The anon/publishable key is a public client credential; all
access is enforced by Row-Level Security, never by hiding the key.

**Schema** (`public`): `clinics`, `clinic_members` (roles: admin / optometrist
/ ophthalmologist / technician), `patients`, `visits`, `encounters`
(de-identified registry), `kb_conditions` (+ `kb_versions`) for the growing
knowledge base. RLS enabled on every table; helper functions
(`is_clinic_member`, `is_clinic_admin`) are `SECURITY DEFINER` and revoked from
`anon`.

**Client** (`js/cloud-config.js`, `js/cloud-sync.js`): plain fetch + WebSocket
(no SDK, no CDN — same zero-build style as the app). Provides email/password
auth, clinic create/join, an outbox that pushes patients/visits when online,
a pull + Realtime subscription that merges remote changes last-writer-wins,
and a status surface. Wired into `storage.js` (one guarded line) and the
dashboard (a "Cloud Sync & Multi-User" card).

---

## What is verified, and how

| Guarantee | How it was verified | Result |
|---|---|---|
| **Tenant isolation (read)** | Impersonated two users in two clinics via JWT claims in Postgres; each queried `patients` under RLS | Dr A saw only Clinic A's patient; Dr B only Clinic B's |
| **Tenant isolation (write)** | Dr A attempted `insert` into Clinic B under RLS | **Blocked**; 0 intruder rows |
| **Realtime scoping** | `patients`/`visits` added to `supabase_realtime`; `REPLICA IDENTITY FULL` set so RLS filters change events | Publication confirmed; each clinic receives only its own row changes |
| **LWW merge correctness** | Unit tests (`tests/cloud-sync.test.js`) | Newer wins, older ignored |
| **Open-exam safety** | Unit test: remote change to the visit open in an exam | Never clobbers local edits, even vs a far-future timestamp |
| **No echo loop** | Unit test: enqueue while applying a remote change | Suppressed — remote merges don't re-queue |
| **Offline-first / dormant** | Unit tests + headless-Chromium render | Disabled/signed-out ⇒ nothing queued, app fully functional |
| **App still loads with cloud scripts** | Browser smoke test | No console/page errors |

78/78 automated tests pass.

### Not verifiable from this build environment

The live end-to-end WebSocket/REST round-trip (two real browsers syncing) could
not be exercised here because this sandbox's egress proxy blocks the project
domain. It is covered by the runbook below — run it once on a normal network.

---

## Manual runbook — live two-user dashboard test

Do this once from a machine with normal internet (the end-user's environment):

1. **User A**: open `index.html`, dashboard → **Cloud Sync** card → *Create
   account* (email + password) → *Create clinic* ("Test Clinic"). The status
   dot turns green ("Live sync").
2. **User A**: add a patient, run part of an exam. Within a moment it's backed
   up (the card shows a recent "last …" time).
3. **User B** (second browser / second device / incognito): sign in with the
   **same** account (or a teammate you invite). The patient A created appears
   on B's dashboard **without a refresh** (Realtime). *(Multi-clinician invite
   beyond the clinic creator is the next backend step — see NEEDS_REVIEW.)*
4. **Live update**: with both dashboards open, add another patient on A → it
   pops onto B's list live. Edit on B → reflects on A.
5. **Offline proof**: turn off B's network, keep using B (add data — it works).
   Restore network → B's changes sync up; the card returns to green.
6. **Disaster proof** (local): on A, clear site data → reload. Data restores
   from the IndexedDB mirror; and even a wiped device recovers by signing in
   (cloud pull).

Expected throughout: the exam never stalls waiting on the network; red-flag
alerts and the differential behave identically online or off.

---

## Pushing the full knowledge base to the cloud

The cloud `kb_conditions` table currently holds a small sample. To push the
full local KB (all 130 conditions today; thousands as it grows):

```
node tools/seed-cloud-kb.js               > kb_seed.sql     # conditions only
node tools/seed-cloud-kb.js --version 1.1.0 > kb_seed.sql    # + a published bundle
```

Apply `kb_seed.sql` with the Supabase MCP (`apply_migration`) or `psql`. It is
an idempotent upsert keyed on condition name, so it is safe to re-run whenever
the local KB changes. The generator is unit-testable and never touches the
network itself.

---

## Becoming the Knowledge Base owner/editor (one-time)

The in-app **Knowledge Base Editor** (dashboard → "Edit / Add conditions") lets
you author conditions with no coding — fill fields, get live warnings, save.
Saving to the cloud and publishing to all devices is restricted to an **owner
allowlist** enforced by the database (RLS), so no clinic can edit the shared
diagnostic KB.

To enable your account as the owner/editor, once:

1. Sign in to your Entopic cloud account (dashboard → Cloud Sync).
2. Add your auth user to the editor allowlist (either tell me your sign-in
   email and I'll run it via the Supabase MCP, or run this SQL yourself):

   ```sql
   insert into public.kb_editors (user_id, email)
   select id, email from auth.users where email = 'YOUR_SIGNIN_EMAIL'
   on conflict (user_id) do nothing;
   ```

3. Reopen the dashboard — the "✎ Edit / Add conditions" button appears.

Before that (or fully offline) you can still author on **this device only** by
setting `localStorage.entopic_kb_editor_local = "1"` in the browser console;
those edits stay local until you sign in as owner and publish.

**Publishing:** in the editor, "Publish to all devices" snapshots the whole KB
as a new version; every installation downloads and applies it on next open
(fail-closed validation, never mid-exam, red flags always preserved — see
increment R).

---

## AI sorting of voice notes (organise-voice, v1.14.0)

The Edge Function `organise-voice` is deployed on Entopic's server
(`server/supabase/functions/organise-voice/index.ts`, migration
`db/migrations/009_ai_usage.sql`). It stays off until the owner adds one secret:

1. Get an API key from the Claude Console (platform.claude.com, API keys), on an
   account with credit. Setting a monthly spend limit there is a good idea.
2. Supabase dashboard, project "entopic": Edge Functions, then Secrets, then add
   `ANTHROPIC_API_KEY` with the key as its value. Nothing needs redeploying.

While recording, the app also sends "live" calls every 20 seconds or so,
which use claude-haiku-5-5 ($0.10 / $0.50 per million tokens, about a tenth of
a US cent a call) and are capped separately (`ENTOPIC_AI_LIVE_TOTAL` 2000,
`ENTOPIC_AI_LIVE_DEVICE` 300, `ENTOPIC_AI_LIVE_IP` 600 a day); their tokens are
counted in bucket `live:all`.

Optional secrets change the daily caps: `ENTOPIC_AI_LIMIT_TOTAL` (default 200
calls a day in all), `ENTOPIC_AI_LIMIT_DEVICE` (30), `ENTOPIC_AI_LIMIT_IP` (60).
Daily calls and tokens are counted in `public.ai_usage_daily` (bucket `all`),
which only the function can read or write. Cost is roughly 2 to 3 US cents a
dictation at claude-opus-5-5 prices ($4 / $20 per million tokens in / out).

## Guardrails honoured

- No diagnostic logic runs server-side; scoring stays deterministic on-device.
- PII (`patients`) and the de-identified registry (`encounters`) are separate
  tables with separate policies.
- The engine/KB never become a runtime network dependency.
- Free tier only; no spend was incurred. Creating the project was confirmed at
  $0/month before proceeding.
