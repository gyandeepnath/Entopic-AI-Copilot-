# Using your own server with Entopic

Most people never need this. Entopic already has its own server for signing in
and keeping devices in step, and it works with no server at all. A practice
that wants to hold its own copies can connect its own Supabase project instead.

## What you need

- A Supabase account in the practice's name, at supabase.com.
- The person who administers Entopic on the practice's devices.
- About ten minutes.

A free project is fine for trying it. It pauses after about a week with little
use and keeps no backups of its own, so use a paid plan for real patients.

## Connect it

1. Create a project in a region near you. Note its **Project URL** and its
   **anon public** key (Project Settings → API).
2. Open the project's SQL editor and run every file in `db/migrations/`, in
   order, from `001` to `012`.
3. On the first device, use **Admin sign-in** and find the server settings. If
   the device is using Entopic's server, press **Disconnect**. Then paste the
   URL and the key and press **Connect**.
4. Create an account and a clinic, then try it with a made-up patient: add one
   on the first device, sign in on a second, and check that it appears.
5. Share the clinic's **join code** with colleagues.

## Good to know

- Nothing is sent until someone signs in, agrees to sync patient data and
  enters the clinic passphrase. Records are locked on the device first.
- If the clinic passphrase is lost, nobody can open the copies on the server.
- On your own project, nothing is shared with the people who run Entopic.
