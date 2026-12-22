# Personal data breach response plan (India) — DRAFT

> **Draft for the founder's and a lawyer's review. Not legal advice.**
> This is the *who to tell, by when, and what to say* part. For help with
> containing and investigating an incident in Entopic itself, write to the
> privacy contact shown at the foot of Entopic's first page.

## 1. What counts

A **personal data breach** is any unauthorised processing, or accidental
disclosure, acquisition, sharing, use, alteration, destruction or loss of
access to personal data that compromises its confidentiality, integrity or
availability (the definition of "personal data breach" in section 2 of the DPDP Act). Typical Entopic cases: a clinic device with
the record vault off is lost or stolen; a plaintext backup or archive file
goes to the wrong person; a staff account is used by someone else; the
clinic's Supabase credentials leak.

When in doubt, treat it as a breach and start the clock. The duties below
run from when the clinic **becomes aware** of the breach.

## 2. Who does what (fill in)

| Role | Name | Phone | Deputy |
|---|---|---|---|
| Incident lead (decides and signs off notices) | | | |
| Technical lead (contains, gathers the facts) | | | |
| Person who writes to patients | | | |
| Lawyer | | | |

The incident lead keeps the incident log (section 6) from the first minute.

## 3. Deadlines

| Who to tell | When | What | Source |
|---|---|---|---|
| **Each affected patient** (and staff member) | **Without delay** | Section 4 below | Act s.8(6); Rules r.7(1) |
| **Data Protection Board of India** — first intimation | **Without delay** | A description of the breach: nature, extent, timing, location, likely impact | Rules r.7(2)(a) |
| **Data Protection Board** — full report | **Within 72 hours** of becoming aware (or longer if the Board allows on a written request) | Updated facts; the broad facts behind the breach; what was done to reduce risk; any findings about who caused it; what was done to stop it recurring; a report on the notices sent to affected people | Rules r.7(2)(b) |
| **CERT-In** (possibly) | **Within 6 hours** of noticing | The CERT-In incident form; "data breach" and "data leak" are reportable types | CERT-In Directions of 28 April 2022, direction (ii) and Annexure I items xi, xii. Email incident@cert-in.org.in, phone 1800-11-4949, fax 1800-11-6969 |

**Whether CERT-In applies to a clinic is a question for the lawyer.** The
direction covers "service providers, intermediaries, data centres, body
corporate and Government organisations"; a clinic run as a company is a body
corporate, a sole practitioner may not be. If in doubt, reporting costs
little.

The Board's own reporting route (portal or address) is not stated in the
Rules text read for this draft; confirm it with the lawyer and write it
here: ______________________.

**When these apply.** Rule 7 comes into force 18 months after the Rules were
published on 13 November 2025 (r.1(4)), so about **May 2027**. The CERT-In
directions apply now. Section 8(6) of the Act is in force only once
notified; follow it now anyway.

**Penalties.** Up to ₹200 crore for failing to notify the Board or affected
people of a breach, and up to ₹250 crore for failing to take reasonable
security safeguards to prevent one (Act, Schedule).

## 4. What to tell each affected person (Rules r.7(1))

In clear and plain language, by the patient's registered phone or email
(or a letter), with:

(a) what happened: the nature, extent, and when and where it occurred;
(b) the consequences likely to affect them;
(c) what the clinic is doing and will do to reduce the risk;
(d) safety measures they can take themselves;
(e) the contact of a person who can answer their questions.

### Template — patient message

> Dear [name],
>
> On [date] we found that [plain description, e.g. "a laptop holding eye
> examination records for patients seen between X and Y was stolen from the
> clinic"]. Your record was among them. It included [list: name, phone,
> date of birth, examination findings…]. [It was / was not] protected by
> encryption: [one honest sentence].
>
> This may mean [likely consequence, e.g. "someone could see your contact
> details and eye health information"]. We have [steps taken] and we are
> [steps planned].
>
> You may wish to [e.g. "be careful with calls or messages that mention your
> eye care and ask for money or details"].
>
> If you have questions, please contact [name, role] at [phone / email].
>
> [Clinic name]

### Template — first intimation to the Board (r.7(2)(a))

> Data Fiduciary: [clinic legal name, address]. Contact: [name, phone, email].
> Became aware: [date, time]. Breach: [nature]. Extent: [number of people,
> kinds of data]. Timing and location: [when it happened, where].
> Likely impact: [plain statement]. A detailed report will follow within 72
> hours.

## 5. Steps

1. **Contain** — playbook section 3.1.
2. **Start the log** and note the time the clinic became aware.
3. **Within 6 hours:** decide (with the lawyer if reachable) whether to report
   to CERT-In; if yes, report.
4. **Same day:** first intimation to the Board.
5. **Scope** — playbook section 3.2: whose records, which fields, was the
   vault on, was it locked. The audit log (`data_exported`,
   `patient_deleted`, sign-ins) is the main source.
6. **Tell affected people** as soon as you know who they are. Do not wait
   for the 72-hour report.
7. **Within 72 hours:** the Board's full report.
8. **Afterwards:** fix the cause, record what changed, run the drill in
   playbook section 9.

## 6. Incident log

| Time | What happened or was decided | By whom |
|---|---|---|
| | Became aware | |
| | Contained | |
| | CERT-In: reported / not reported, because… | |
| | Board first intimation sent | |
| | Patients told (how many, how) | |
| | Board 72-hour report sent | |

Keep the log, and copies of every notice, for at least the period the
clinic's retention schedule sets for audit records, and never less than one
year (Rules r.6(1)(e)).

## Sources (official texts, read 2026-12-15)

- Digital Personal Data Protection Act, 2023: s.2 (definitions), s.8(5), s.8(6),
  Schedule.
- Digital Personal Data Protection Rules, 2025 (G.S.R. 846(E)): r.1(4),
  r.6, r.7.
- CERT-In Directions under s.70B(6) of the IT Act, 28 April 2022.
