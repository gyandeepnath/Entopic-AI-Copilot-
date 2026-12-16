# Handing out Entopic — distribution checklist

*Written 2026-12-16 for Entopic v1.12.0, KB v1.19.2.*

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

## Decisions that are yours

These are not engineering choices, so nothing has been decided for you.

1. **Licence.** The repository has no licence file. Without one, the code is
   "all rights reserved": people may use the hosted app, but may not copy,
   change or redistribute the code. If you want others to build on it, or want
   explicit terms of use for clinics, choose a licence (or ask a lawyer to
   write terms) and it can be added.
2. **Public source.** The repository is public, including internal audit and
   review documents in `docs/`. Users only need the link. If you would rather
   the code and documents were private, the app can be hosted from a private
   repository on a paid GitHub plan or another static host. That costs money,
   so it is your call.
3. **Medical device rules.** Software that suggests diagnoses to clinicians
   can count as a medical device. In India that is the CDSCO's Medical
   Devices Rules, 2017; other countries have their own. Entopic is framed as
   advisory throughout, but whether it needs registration before wide
   clinical use is a regulatory question for you and, ideally, a regulatory
   adviser. Teaching use with simulated patients is a different situation
   from use on real patients.
4. **Privacy notice.** `docs/DPDP_PRIVACY_NOTICE.md` is a draft. Before clinics
   store real patient data, the notice that users see should name you (or
   your organisation) as the responsible party and give a contact.
5. **One condition to re-sign.** Blepharochalasis was left out of the
   sign-offs because the content signed on the phone did not match the
   repository; it shows as Provisional until signed again.
6. **Signer name.** Sign-offs read "by Administrator", the admin account's
   fixed name. If your own name and qualification should show instead, that
   can be added; say what it should read.

## Known limits to tell users

- An account kept on a device cannot be reset if its password is forgotten.
- Clearing the browser's data for the site erases everything on that device,
  so backups (Patients → Export) matter.
- Offline from the link needs one visit with internet first.
