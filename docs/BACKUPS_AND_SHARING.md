# Backups, switches and shared reports (v1.19.0)

For the founder and clinic administrators. How it is built is in the headers
of `js/cloud-backup.js`, `js/cloud-owner.js` and migration
`db/migrations/012_backups_and_owner_copies.sql`.

## What is copied, where, and who can open it

| What | When | Where | Who can open it | Admin switch |
|---|---|---|---|---|
| Patient records and reports | As they are saved | Entopic's server | The clinic, with its passphrase | Patient records and reports |
| Backup file: everything the Export button saves | Once a day per device when something changed, or **Back up now** | Entopic's server; the newest 5 per device are kept | The clinic, with its passphrase | Backup files on the server |
| Scans and photos | When added | Entopic's server | The clinic, with its passphrase | Scans and photos on the server |
| Automatic copies | At start, at most every 6 hours; the last 7 are kept | Inside the app on each person's own device | Whoever can use Entopic on that device | Automatic copies on each user's device |
| Readable reports | After an edit, only for clinics that agreed and patients who were told | Entopic's server, sealed to the owner's key | The owner, with the owner passphrase | Readable reports for Entopic's owner |

**The owner holds the first three but cannot open them.** They are locked on
the clinic's device before they are sent. That is the promise the app makes to
clinics and patients, and it stays true.

Nothing goes to the server until a clinic has signed in, turned on patient-data
sync and set its passphrase. A clinic on its own Supabase project keeps its
copies there and shares nothing with the owner.

## The switches (Admin → Backup and sync switches)

Each applies to every device and every clinic on Entopic's server. The server
follows a change at once and refuses what is off, so a device that has not
heard yet cannot get round it; devices online show it within five minutes, or
within the hour when nobody is signed in on them.
Every change is logged. Only the owner's own Google account can flip them;
another administrator sees their state.

Turning a switch off stops new copies. It never deletes the ones already made:
- records, backup files, scans and device copies stay, and can still be opened
  and restored;
- shared reports stay until the clinic withdraws or the patient is deleted.
Deletions always go through, whatever the switches say.

Each person can also stop the daily backup file for their own device, under
Account → Backups and sharing.

## Restoring

Account → Backups and sharing → **Restore a copy…** lists the copies on the
server and on the device. Restoring replaces every record on that device; what
was there is saved to a file first. On a terminal in clinic mode only the
administrator can restore. Scans follow after the restart.

A new device does not need a backup to get the records: signing in and entering
the clinic passphrase brings them by ordinary sync. The backup file adds what
sync does not carry: accounts, settings, consents, holds, the access log,
classes and sign-offs.

**If a clinic loses its passphrase, nobody can open its copies on the server.**

## Readable reports for the owner

Four things must all be true before one report leaves a clinic:
1. The switch is on.
2. The clinic's administrator agreed on screen, by name, after reading what it
   means (Account → Backups and sharing).
3. That patient was given the privacy notice **after** the clinic agreed. The
   notice then says who gets the copy, what is in it and why, and that they may
   say no.
4. The patient did not say no (Registration step).

So records made before the agreement are not swept in: each waits until its
patient has been told, usually at the next visit.

**In it:** name, record number, date of birth or age, sex, occupation, the
organised report of every visit, and the full examination record behind it.
**Not in it:** phone, email, address, who referred them, scans and photographs.

**Seen by the clinic:** how many reports are shared, who agreed and when, and
every time the owner opened them. The server writes that line in the same step
that hands the reports over.

**Undoing it:** the clinic's administrator stops sharing and every copy is
deleted at once. A patient's no, or deleting the patient, deletes that one.

**Research:** "Research file, no names" holds only patients who agreed to
research on their record, reduced to what the research corpus allows: age band,
sex, month, recorded signs and the suggested conditions.

### The owner passphrase

Set once in Admin, after signing in with Google. It locks the only key that
opens the reports and is never sent anywhere. Nobody can recover it. If it is
lost, set a new one; clinics' devices send their reports again.

## Room on the free plan

Supabase's free plan gives 500 MB for records, 1 GB for files and 5 GB of
downloads a month, keeps **no backups of its own**, and pauses a project after a
week with little use. Admin shows how full the first two are. A clinic with
real patients should be on a paid plan.

## How it was proved

`tools/db/backup-restore.js` (every push, on GitHub): a made-up clinic of 120
patients backs up to a server running the real migrations; a device with
nothing restores it; every part of the backup is compared, scans byte by byte;
then the switches, the sharing rules, an erasure and working offline.
`tools/e2e/backups.js` does the same with the buttons, in a real browser.
