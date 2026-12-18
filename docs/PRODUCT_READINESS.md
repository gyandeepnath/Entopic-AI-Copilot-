# Product readiness: can people use Entopic with nobody showing them?

*Written 2026-12-18 for Entopic v1.13.0. Each line says what exists, where,
and what only a real trial can tell you.*

## Getting people in

| Area | State in v1.13.0 |
|---|---|
| First look | A device with no accounts opens on a three-line intro (clinicians, students, educators) with **Create my account** and **Look around first** |
| Try without an account | Guest session: never stored as an account; any exam started is a practice record, kept out of clinical figures |
| Sign-up | One form, role first, clinic optional, password rule shown up front (there is no reset) |
| First steps | New accounts see three role-specific first steps on Home for two weeks, or until hidden |
| Install | From the link on phones and computers; works offline after the first visit |
| Updates | Publishing to the link updates every device; open tabs are offered a one-tap reload within 30 minutes |

## Routes to people (distribution)

| Route | How it works |
|---|---|
| Shared link (WhatsApp, colleagues) | Account → **Invite a colleague** sends `…?for=<role>&ref=invite`, which opens with that role chosen |
| Colleges | A tutor's class code screen has **Share invite link** (`…?join=class&code=…`); the student signs up as a student and the join form opens with the code typed in |
| Clinics | The clinic join code message carries `…?join=clinic&code=…`; the Account tab opens with the code typed in |
| Which route works | Each device keeps the first route it arrived by; `private.usage_by_source` shows devices, accounts made and real work done per route |

Not built: a phone app store listing, hospital-wide single sign-on, billing.
Each needs a decision first (cost, accounts, payment provider).

## Support and troubleshooting

| Area | State |
|---|---|
| Problem reports | Account → Report a problem. Sent to Entopic's server (`private.app_reports`, newest clinical concerns first in `private.report_inbox`), with the reporter's email only if they type one. Queued offline. |
| Crash notes | Scrubbed message and code location, at most 3 a day per device |
| Version on screen | Sign-in screen and beside the logo, so a user can say which build they are on |

## Data, monitoring and analysis

| Who | What they get |
|---|---|
| Clinician | Patients tab shows who is due back, unfinished exams and urgent cases; **Practice dashboard**: due back in 2 weeks (from the follow-up written in the plan), unfinished exams, urgent signs in 30 days, referrals in 90 days, visits per week; lists download as a spreadsheet or print to PDF. Per-patient trend charts, printable reports, prescriptions and referral letters already existed. |
| Student / tutor | Practice progress, class gradebook online, logbook sign-off |
| Researcher | De-identified aggregate view and export |
| Founder | `private.usage_summary` (devices per day by role, exams, minutes per exam, practice cases, guests, accounts made) and `private.usage_by_source`, in the Supabase dashboard |
| Saving | Automatic local snapshots, Export backup, optional clinic sync |

Time saved per exam is measured as minutes from starting to completing an
exam (`avg_minutes_per_exam`). It needs a comparison with how long the same
clinicians take without Entopic, which only a trial can give.

## What only a real trial can answer

1. Whether people finish sign-up and come back (accounts made, sessions per device).
2. Whether clinicians complete exams in Entopic or drop them (completed vs started).
3. Minutes per exam, against the same clinicians without Entopic.
4. Which route brings people who keep using it.
5. What confuses people, from problem reports in their own words.

A first trial with 10 to 20 people you know, for two weeks, answers all five
from the dashboard views above.

## How to read the figures

Supabase dashboard → Table editor → schema **private** → `usage_summary`,
`usage_by_source`, `report_inbox`. Nobody can read these through the app.
