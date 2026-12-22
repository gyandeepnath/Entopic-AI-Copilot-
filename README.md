# Entopic

Entopic is an eye exam record for optometrists and ophthalmologists. It covers
the whole exam in 22 steps, shows the conditions that fit the findings and why,
and warns at once about anything urgent. It works offline.

**Use it:** <https://gyandeepnath.github.io/Entopic-AI-Copilot-/>

New here? Read [`START-HERE.md`](START-HERE.md).

> **Advisory only.** Entopic supports a clinician's judgment and never replaces
> it. Every suggestion needs clinical correlation. Urgent alerts always show and
> cannot be switched off.

## Guides

| For | Read |
|---|---|
| Everyone | [`START-HERE.md`](START-HERE.md) |
| Tutors and departments | [`docs/EDUCATION_DEPLOYMENT.md`](docs/EDUCATION_DEPLOYMENT.md) |
| A practice with its own server | [`docs/OWN_SERVER.md`](docs/OWN_SERVER.md) |
| A clinic handling a data breach (India, draft) | [`docs/DPDP_BREACH_RESPONSE_PLAN.md`](docs/DPDP_BREACH_RESPONSE_PLAN.md) |

## Working on the code

Open `index.html`; there is no build step. The checks need Node.js 22 or later:

```bash
npm test
node tools/audit.js
```

Read `CLAUDE.md` first. Only the app and the guides above are published on the
website (`_config.yml`).

## Licence

Copyright (c) 2026 Gyandeep. All rights reserved. You may use the hosted app.
You may not copy, change, publish or sell the code, the knowledge base or the
documents without written permission; see [`LICENSE`](LICENSE).
