# Handing out Entopic — distribution checklist

*Written 2026-12-16 for Entopic v1.12.0, updated 2026-12-18 for v1.13.0, KB v1.19.2.*

## The link to share

**https://gyandeepnath.github.io/Entopic-AI-Copilot-/**

New users should read [`START-HERE.md`](../START-HERE.md) (it is short and
written for them). Tutors also need
[`EDUCATION_DEPLOYMENT.md`](EDUCATION_DEPLOYMENT.md).

## Ready

| Area | State |
|---|---|
| Install as an app | Phones and computers, from the link (manifest + icons) |
| Offline from the link | After the first visit (service worker, network first so updates are never hidden) |
| Offline from a folder | Unchanged: open `index.html` |
| Version on screen | Sign-in screen and beside the logo |
| Admin | Only on the founder's device; the published default no longer opens it anywhere |
| Knowledge base | 818 conditions; 817 signed off by the founder with content fingerprints |
| Tests | Full suite and repository audit run on every push |
| First use | Intro, "Look around first" guest session, first steps per role (v1.13.0) |
| Invite links | Colleagues, classes and clinics, each opening Entopic ready for them |
| Updates | Open tabs offered a reload within 30 minutes of a new version |
| Reports and figures | Problem reports, crash notes and anonymous counts reach your server; see docs/PRODUCT_READINESS.md |

## Decisions that are yours

These are not engineering choices, so nothing has been decided for you.

1. **Licence.** Decided 2026-12-16: all rights reserved. The `LICENSE`
   file says people may use the hosted app but may not copy, change,
   redistribute or sell the code or knowledge base without written
   permission. If you later want explicit terms of use for clinics, a lawyer
   can write them on top of this.
2. **Public source.** Decided 2026-12-16: the repository stays public and
   free. Anyone can read the code and the documents in `docs/`, but the
   `LICENSE` bars copying, changing or redistributing them.
3. **Medical device rules.** Software that suggests diagnoses to clinicians
   can count as a medical device. In India that is the CDSCO's Medical
   Devices Rules, 2017; other countries have their own. Entopic is framed as
   advisory throughout, but whether it needs registration before wide
   clinical use is a regulatory question for you and, ideally, a regulatory
   adviser. Teaching use with simulated patients is a different situation
   from use on real patients.
4. **Privacy notice.** `docs/DPDP_PRIVACY_NOTICE.md` is a draft written
   before v1.11.0, when every clinic ran its own server. Since v1.11.0 a fresh
   device signs in to Entopic's own server, which you run, so for accounts,
   classes and anything synced there you are likely the responsible party
   rather than each clinic. Your name and contact (Gyandeep,
   gyandeepnath46@gmail.com) were added on 2026-12-20 and show in the app.
   Still to do before wide use: a lawyer's read of who is responsible for
   what.
5. **One condition to re-sign.** Blepharochalasis was left out of the
   sign-offs because the content signed on the phone did not match the
   repository; it shows as Provisional until signed again.
6. **Signer name.** Sign-offs read "by Administrator", the admin account's
   fixed name. If your own name and qualification should show instead, that
   can be added; say what it should read.

## Known limits to tell users

- An account kept on a device cannot be reset if its password is forgotten.
- Clearing the browser's data for the site erases everything on that device,
  so backups (Patients → Export) matter. A clinic that syncs also has daily
  locked backups on the server, restored from Account → Backups and sharing.
- A clinic that loses its passphrase cannot open its copies on the server, and
  neither can anybody else.
- Offline from the link needs one visit with internet first.
