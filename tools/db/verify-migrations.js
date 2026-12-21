/* ═══════════════════════════════════════════════════════════════ */
/* VERIFY THE DATABASE MIGRATIONS ON A REAL POSTGRESQL              */
/*                                                                  */
/*   node tools/db/verify-migrations.js                             */
/*                                                                  */
/* tests/db-grants.test.js checks the SQL TEXT, which is all CI can */
/* do. This applies db/migrations/*.sql to a throwaway database on  */
/* a local PostgreSQL (16 — what Supabase runs), with Supabase's    */
/* roles stood in by tools/db/supabase-shim.sql, then acts as an    */
/* anonymous visitor, a member of each clinic, and an outsider, and */
/* checks what each can and cannot do.                              */
/*                                                                  */
/* Needs `psql` and a server it can reach: set PGHOST/PGPORT/PGUSER */
/* as usual. Creates and drops a database named entopic_verify.     */
/* Prints "held / BROKE" like the stress harnesses. Exits 2 if no   */
/* PostgreSQL is reachable (not a failure of the migrations).       */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..", "..");
const DB = "entopic_verify";
const A = "11111111-0000-0000-0000-00000000000a", B = "22222222-0000-0000-0000-00000000000b";
const ALICE = "aaaaaaaa-0000-0000-0000-000000000001";
const BOB = "bbbbbbbb-0000-0000-0000-000000000002";
const MAL = "cccccccc-0000-0000-0000-000000000003";

function psql(db, sql, file) {
  const args = ["-X", "-q", "-tA", "-v", "ON_ERROR_STOP=1", "-d", db];
  if (file) args.push("-f", file); else args.push("-c", sql);
  try {
    return { ok: true, out: execFileSync("psql", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim() };
  } catch (e) {
    return { ok: false, out: String((e.stderr || e.message || "")).trim() };
  }
}
const as = (who, sql) => psql(DB, who
  ? `set role authenticated; set request.jwt.claim.sub='${who}'; ${sql}`
  : `set role anon; ${sql}`);

let held = 0;
const broke = [];
function check(name, cond, detail) {
  if (cond) { held++; console.log("  held    " + name); }
  else { broke.push(name); console.log("  BROKE   " + name + (detail ? "\n            " + String(detail).slice(0, 300) : "")); }
}

if (!psql("postgres", "select 1").ok) {
  console.log("No reachable PostgreSQL (set PGHOST/PGPORT/PGUSER). Nothing was checked.");
  process.exit(2);
}
psql("postgres", `drop database if exists ${DB}`);
psql("postgres", `create database ${DB}`);
const shim = psql(DB, null, path.join(__dirname, "supabase-shim.sql"));
if (!shim.ok) { console.log("shim failed: " + shim.out); process.exit(1); }

const files = fs.readdirSync(path.join(ROOT, "db", "migrations")).filter((f) => f.endsWith(".sql")).sort();
for (const f of files) {
  const r = psql(DB, null, path.join(ROOT, "db", "migrations", f));
  check("applies cleanly: " + f, r.ok, r.out);
}
const again = files.every((f) => psql(DB, null, path.join(ROOT, "db", "migrations", f)).ok);
check("every migration can be re-run (idempotent)", again);

psql(DB, `insert into public.clinics (id, name) values ('${A}','Clinic A'), ('${B}','Clinic B');
  insert into public.clinic_members (clinic_id, user_id, role) values ('${A}','${ALICE}','admin'), ('${B}','${BOB}','admin');
  insert into public.patients (id, clinic_id, data) values ('pA1','${A}','{}'), ('pB1','${B}','{}');
  insert into public.visits (id, clinic_id, patient_id, data) values ('vA1','${A}','gone-A','{}'), ('vB1','${B}','gone-B','{}');`);

console.log("\nTenant isolation");
check("Alice sees only Clinic A's patients", as(ALICE, "select string_agg(id, ',') from public.patients").out === "pA1");
check("Bob cannot write into Clinic A", !as(BOB, `insert into public.patients (id, clinic_id, data) values ('x','${A}','{}')`).ok);
check("an outsider sees no patients", as(MAL, "select count(*) from public.patients").out === "0");
check("anon cannot read patients", !as(null, "select 1 from public.patients limit 1").ok || as(null, "select count(*) from public.patients").out === "0");

console.log("\nViews");
check("anon cannot read orphan_visits", !as(null, "select 1 from public.orphan_visits").ok);
check("Bob's orphan_visits shows only Clinic B", as(BOB, "select string_agg(id, ',') from public.orphan_visits").out === "vB1");

console.log("\nJoin codes");
const codes = psql(DB, "select string_agg(length(coalesce(join_code,''))::text, ',') from public.clinics").out;
check("every clinic has a 12-character code", codes.split(",").every((n) => n === "12"), codes);
const fresh = psql(DB, "insert into public.clinics (name) values ('New') returning join_code").out;
check("a clinic created later gets one too", /^[A-HJKMNP-Z2-9]{12}$/.test(fresh), fresh);
let lastErr = "";
for (let i = 0; i < 11; i++) lastErr = as(MAL, `select public.join_clinic_by_code('WRONGCODE${i}')`).out;
check("the 11th wrong guess in an hour is refused", /too many join attempts/.test(lastErr), lastErr);
const codeA = psql(DB, `select join_code from public.clinics where id='${A}'`).out;
check("…even with the right code", /too many join attempts/.test(as(MAL, `select public.join_clinic_by_code('${codeA}')`).out));
const pretty = codeA.toLowerCase().replace(/(....)(....)(....)/, "$1-$2-$3");
check("a member can join with the code, typed with dashes and in lower case",
  as(BOB, `select public.join_clinic_by_code('${pretty}')`).out === A);
check("anon cannot call the join RPC", !as(null, "select public.join_clinic_by_code('X')").ok);

console.log("\nAudit trail");
as(BOB, `insert into public.audit_log (clinic_id, user_id, action) values ('${B}', null, 'forged')`);
check("a row sent as user_id NULL is stamped with the caller",
  psql(DB, "select user_id from public.audit_log where action='forged'").out === BOB);
check("audit rows cannot be deleted", as(ALICE, "delete from public.audit_log returning 1").out === "");
check("only an admin reads the audit trail", as(MAL, "select count(*) from public.audit_log").out === "0");

console.log("\nEntitlement tier");
check("a new profile cannot claim a paid tier",
  !as(MAL, `insert into public.profiles (user_id, app_role, tier) values ('${MAL}','clinician','institutional')`).ok);
as(MAL, `insert into public.profiles (user_id, app_role) values ('${MAL}','student')`);
check("an existing profile cannot be raised", !as(MAL, `update public.profiles set tier='institutional' where user_id='${MAL}'`).ok);
check("the app's own profile upsert still works",
  as(MAL, `insert into public.profiles (user_id, app_role) values ('${MAL}','faculty')
           on conflict (user_id) do update set user_id = excluded.user_id, app_role = excluded.app_role
           returning app_role || '/' || tier`).out === "faculty/free");

/* ── Online classes (007) ─────────────────────────────────────────
   Alice tutors, Bob is her student, Mallory is a stranger (and has already
   used up her wrong guesses above), Dave becomes a co-tutor. */
const DAVE = "dddddddd-0000-0000-0000-000000000004";
psql(DB, `insert into auth.users values ('${DAVE}', 'dave@school') on conflict do nothing`);
console.log("\nOnline classes: publishing");
const PACK = `'{"format":"entopic-class","class":{"id":"clT1","name":"Optom Y2"}}'`;
const pub = as(ALICE, `insert into public.edu_classes (local_id, name, pack, revision)
  values ('clT1', 'Optom Y2', ${PACK}, 1) returning id || '|' || join_code`);
const [CLS, CODE] = pub.out.split("|");
check("a tutor puts a class online and gets a 12-character code", pub.ok && /^[A-HJKMNP-Z2-9]{12}$/.test(CODE || ""), pub.out);
check("the code cannot be chosen by the client",
  !as(ALICE, `insert into public.edu_classes (local_id, name, join_code) values ('clX','x','AAAAAAAAAAAA')`).ok);
const up = as(ALICE, `insert into public.edu_classes (local_id, name, pack, revision)
  values ('clT1', 'Optom Y2 (renamed)', ${PACK}, 2)
  on conflict (owner, local_id) do update set name = excluded.name, pack = excluded.pack, revision = excluded.revision
  returning id || '|' || join_code || '|' || revision`);
check("re-publishing updates the same class and keeps its code", up.out === CLS + "|" + CODE + "|2", up.out);
check("a class cannot be published in someone else's name",
  !as(MAL, `insert into public.edu_classes (owner, local_id, name) values ('${ALICE}', 'clZ', 'x')`).ok);
check("a stranger cannot see the class", as(MAL, "select count(*) from public.edu_classes").out === "0");
check("anon cannot read classes", !as(null, "select 1 from public.edu_classes").ok);
check("a stranger cannot edit the class",
  as(MAL, `update public.edu_classes set name='hijacked' where id='${CLS}' returning 1`).out === "");

console.log("\nOnline classes: joining");
const bobClinics = psql(DB, `select count(*) from public.clinic_members where user_id='${BOB}'`).out;
check("a wrong code joins nothing", as(BOB, `select public.edu_join_class('NOPE', 'Bob', 'S1') is null`).out === "t");
const prettyCls = CODE.toLowerCase().replace(/(....)(....)(....)/, "$1-$2-$3");
const joined = as(BOB, `select (public.edu_join_class('${prettyCls}', '  Bob   Student ', 'S1'))->>'class_id'`);
check("a student joins with the code, typed any way", joined.out === CLS, joined.out);
check("…and is a student, with a tidied name",
  as(BOB, `select role || '/' || display_name from public.edu_class_members where class_id='${CLS}'`).out === "student/Bob Student");
check("the join hands the student the class file",
  as(BOB, `select (public.edu_join_class('${CODE}', 'Bob Student', 'S1'))->'pack'->'class'->>'id'`).out === "clT1");
check("a student reads the class, so later updates reach them",
  as(BOB, `select revision from public.edu_classes where id='${CLS}'`).out === "2");
check("a student cannot insert a membership directly (only by code)",
  !as(MAL, `insert into public.edu_class_members (class_id, user_id, display_name) values ('${CLS}','${MAL}','M')`).ok);
check("a student cannot make themselves a tutor",
  as(BOB, `update public.edu_class_members set role='tutor' where user_id='${BOB}' returning 1`).out === "");
check("the owner cannot join their own class as a student",
  /you run this class/.test(as(ALICE, `select public.edu_join_class('${CODE}', 'Alice', '')`).out));
check("anon cannot call the class join RPC", !as(null, `select public.edu_join_class('${CODE}', 'x', '')`).ok);
check("joining a class grants no clinic access",
  psql(DB, `select count(*) from public.clinic_members where user_id='${BOB}'`).out === bobClinics);

console.log("\nOnline classes: progress");
const REP = `'{"format":"entopic-class-report","class_id":"clT1"}'`;
check("a student sends their own progress",
  as(BOB, `insert into public.edu_progress (class_id, report, generated_at) values ('${CLS}', ${REP}, now())
           on conflict (class_id, user_id) do update set report = excluded.report, generated_at = excluded.generated_at
           returning 1`).out === "1");
check("…and can send it again (one row, updated)",
  as(BOB, `insert into public.edu_progress (class_id, report, generated_at) values ('${CLS}', ${REP}, now())
           on conflict (class_id, user_id) do update set report = excluded.report, generated_at = excluded.generated_at
           returning 1`).out === "1" && psql(DB, `select count(*) from public.edu_progress`).out === "1");
check("a student cannot send progress as someone else",
  !as(BOB, `insert into public.edu_progress (class_id, user_id, report, generated_at) values ('${CLS}','${MAL}',${REP},now())`).ok);
check("a stranger cannot send progress to a class they are not in",
  !as(MAL, `insert into public.edu_progress (class_id, report, generated_at) values ('${CLS}', ${REP}, now())`).ok);
check("the tutor sees the class's progress", as(ALICE, `select count(*) from public.edu_progress where class_id='${CLS}'`).out === "1");
check("a stranger sees no progress", as(MAL, "select count(*) from public.edu_progress").out === "0");
check("an oversized report is refused",
  !as(BOB, `update public.edu_progress set report = jsonb_build_object('x', repeat('a', 300000)) where user_id='${BOB}'`).ok);

console.log("\nOnline classes: logbook sign-off");
const CLAIM = (who, id, extra) => as(who, `insert into public.edu_logbook
  (class_id, id, student_name, competency_id, level_claimed, claimed_at${extra ? ", " + extra[0] : ""})
  values ('${CLS}', '${id}', 'Bob', 'c.refraction', 'shows_how', now()${extra ? ", " + extra[1] : ""})`);
check("a student sends a claim for sign-off", CLAIM(BOB, "k1").ok);
check("a student cannot send a claim already marked accepted", !CLAIM(BOB, "k2", ["status", "'accepted'"]).ok);
check("a student cannot send a claim with a signer filled in", !CLAIM(BOB, "k3", ["signed_by", `'${ALICE}'`]).ok);
check("a stranger cannot send claims to the class", !CLAIM(MAL, "k4").ok);
check("a student cannot edit a claim (no update right at all)",
  !as(BOB, `update public.edu_logbook set status='accepted' where id='k1'`).ok);
check("a student cannot sign their own claim through the RPC",
  /only a tutor/.test(as(BOB, `select public.edu_sign_claim('${CLS}','${BOB}','k1','accepted','','','{}'::jsonb,'Bob')`).out));
check("a stranger cannot sign the claim",
  /only a tutor/.test(as(MAL, `select public.edu_sign_claim('${CLS}','${BOB}','k1','accepted','','','{}'::jsonb,'M')`).out));
check("the tutor sees the pending claim", as(ALICE, `select count(*) from public.edu_logbook where status='pending'`).out === "1");
const signed = as(ALICE, `select public.edu_sign_claim('${CLS}','${BOB}','k1','accepted','does','Good','{"ratings":{}}'::jsonb,'Dr Alice')`);
check("the tutor signs it", signed.out === "t", signed.out);
check("…stamped with the tutor's account and the server's clock",
  psql(DB, `select (signed_by = '${ALICE}') and signed_at is not null and level_agreed = 'does' and status = 'accepted' from public.edu_logbook where id='k1'`).out === "t");
check("a signed claim cannot be signed again",
  as(ALICE, `select public.edu_sign_claim('${CLS}','${BOB}','k1','declined','','','{}'::jsonb,'Dr Alice')`).out === "f");
check("a signed claim cannot be withdrawn by the student",
  as(BOB, `delete from public.edu_logbook where id='k1' returning 1`).out === "");
check("the student sees the decision", as(BOB, `select status || '/' || signed_by_name from public.edu_logbook where id='k1'`).out === "accepted/Dr Alice");
CLAIM(BOB, "k5");
check("a pending claim can be withdrawn by its student", as(BOB, `delete from public.edu_logbook where id='k5' returning 1`).out === "1");

console.log("\nOnline classes: co-tutors and leaving");
check("a stranger who has used up their guesses cannot join even with the right code",
  /too many join attempts/.test(as(MAL, `select public.edu_join_class('${CODE}', 'Mallory', '')`).out));
as(DAVE, `select public.edu_join_class('${CODE}', 'Dave', '')`);
check("a co-tutor can only be made by the owner",
  as(BOB, `update public.edu_class_members set role='tutor' where user_id='${DAVE}' returning 1`).out === "" &&
  as(ALICE, `update public.edu_class_members set role='tutor' where user_id='${DAVE}' returning 1`).out === "1");
check("a co-tutor sees the class list and progress",
  as(DAVE, `select count(*) from public.edu_progress where class_id='${CLS}'`).out === "1" &&
  as(DAVE, `select count(*) from public.edu_class_members where class_id='${CLS}'`).out === "2");
check("a co-tutor cannot rename the class",
  as(DAVE, `update public.edu_classes set name='x' where id='${CLS}' returning 1`).out === "");
check("the owner may not change anything else about a membership",
  !as(ALICE, `update public.edu_class_members set display_name='renamed' where user_id='${BOB}'`).ok);
check("a student sees only their own membership",
  as(BOB, `select count(*) from public.edu_class_members where class_id='${CLS}'`).out === "1");
check("a student can leave",
  as(BOB, `delete from public.edu_class_members where user_id='${BOB}' and class_id='${CLS}' returning 1`).out === "1");
check("after leaving, they can no longer send progress",
  !as(BOB, `insert into public.edu_progress (class_id, report, generated_at) values ('${CLS}', ${REP}, now())
            on conflict (class_id, user_id) do update set report = excluded.report`).ok);
const rotated = as(ALICE, `select public.edu_rotate_code('${CLS}')`).out;
check("the owner can change the code, and the old one stops working",
  /^[A-HJKMNP-Z2-9]{12}$/.test(rotated) && rotated !== CODE &&
  as(BOB, `select public.edu_join_class('${CODE}', 'Bob', '') is null`).out === "t");
check("only the owner can change the code", /only the class owner/.test(as(MAL, `select public.edu_rotate_code('${CLS}')`).out));
check("taking the class offline removes everything under it",
  as(ALICE, `delete from public.edu_classes where id='${CLS}' returning 1`).out === "1" &&
  psql(DB, `select (select count(*) from public.edu_logbook) + (select count(*) from public.edu_progress) + (select count(*) from public.edu_class_members)`).out === "0");

console.log("\nGoogle sign-in: who is the founder (011)");
psql(DB, `insert into private.founders (email) values ('mallory@nowhere') on conflict do nothing;
  insert into auth.identities (user_id, provider, identity_data) values
   ('${MAL}', 'email', '{"email":"mallory@nowhere","email_verified":true}'),
   ('${BOB}', 'google', '{"email":"MALLORY@nowhere","email_verified":false}'),
   ('${ALICE}', 'google', '{"email":"alice@clinic-a","email_verified":true}')`);
check("a password account with the founder's address is not the founder", as(MAL, "select public.am_i_founder()").out === "f");
check("an unverified Google address is not the founder", as(BOB, "select public.am_i_founder()").out === "f");
check("a verified Google account not on the list is not the founder", as(ALICE, "select public.am_i_founder()").out === "f");
psql(DB, `insert into auth.identities (user_id, provider, identity_data) values ('${MAL}', 'google', '{"email":"Mallory@Nowhere","email_verified":true}')`);
check("the listed address through a verified Google sign-in is the founder", as(MAL, "select public.am_i_founder()").out === "t");
check("anon cannot ask", !as(null, "select public.am_i_founder()").ok);
check("no signed-in user can read the founders list", !as(ALICE, "select 1 from private.founders").ok);

console.log("\nBackups, switches and owner copies (012)");
/* Fresh clinics, so nothing above colours the result. Alice administers K,
   Bob is an ordinary member of K, Dave is a stranger to it, Mallory is (from
   the block above) the founder. */
const K = "33333333-0000-0000-0000-00000000000c";
psql(DB, `insert into public.clinics (id, name) values ('${K}', 'Clinic K');
  insert into public.clinic_members (clinic_id, user_id, role) values ('${K}','${ALICE}','admin'), ('${K}','${BOB}','optometrist')`);
const SHA = "a".repeat(64);
const BK = (who, clinic, name, extra) => as(who, `insert into public.clinic_backups (clinic_id, device_id, path, bytes, sha256${extra ? ", " + extra[0] : ""})
  values ('${clinic}', 'dev-1234', '${clinic}/dev-1234/${name}', 10, '${SHA}'${extra ? ", " + extra[1] : ""}) returning user_id`);
const OBJ = (who, bucket, name) => as(who, `insert into storage.objects (bucket_id, name, owner_id) values ('${bucket}', '${name}', '${who}') returning 1`);
const SW = (key) => psql(DB, `select enabled from public.sync_switches where key='${key}'`).out;

check("anyone can read the switches", as(null, "select count(*) from public.sync_switches").out === "5" && as(BOB, "select count(*) from public.sync_switches").out === "5");
check("owner copies start switched off", SW("owner_copies") === "f");
check("no client can change a switch directly", !as(MAL, "update public.sync_switches set enabled=false").ok && !as(null, "update public.sync_switches set enabled=false").ok);
check("a clinic administrator cannot change a switch", /only the owner/.test(as(ALICE, "select public.set_sync_switch('server_backups', false)").out));
check("anon cannot call the switch function", !as(null, "select public.set_sync_switch('server_backups', false)").ok);

check("a member registers a backup, stamped as theirs", BK(BOB, K, "1.entb").out === BOB);
check("nobody can register a backup as someone else", !BK(BOB, K, "2.entb", ["user_id", `'${ALICE}'`]).ok);
check("nobody can set a backup's date", !BK(BOB, K, "2.entb", ["created_at", "'2020-01-01'"]).ok);
check("a stranger cannot register a backup in the clinic", !BK(DAVE, K, "3.entb").ok);
check("a backup cannot point into another clinic's folder",
  !as(BOB, `insert into public.clinic_backups (clinic_id, device_id, path, bytes, sha256) values ('${K}','dev-1234','${A}/x',1,'${SHA}')`).ok);
check("the clinic sees its backups, a stranger none", as(ALICE, `select count(*) from public.clinic_backups where clinic_id='${K}'`).out === "1" && as(DAVE, "select count(*) from public.clinic_backups").out === "0");
check("anon cannot read the backup list", !as(null, "select 1 from public.clinic_backups").ok);
check("a member stores a backup file and a scan", OBJ(BOB, "clinic-backups", K + "/dev-1234/1.entb").out === "1" && OBJ(BOB, "clinic-files", K + "/f1").out === "1");
check("a stranger cannot store into the clinic's folder", !OBJ(DAVE, "clinic-files", K + "/f2").ok);
check("a path that names no clinic is refused, not an error for others", !OBJ(BOB, "clinic-files", "enc-f1").ok);
check("a stranger sees none of the files", as(DAVE, "select count(*) from storage.objects").out === "0");
check("anon sees none of the files", as(null, "select count(*) from storage.objects").out === "0");
OBJ(ALICE, "clinic-backups", K + "/dev-9999/a.entb");
check("a member cannot delete a colleague's backup file, the administrator can",
  as(BOB, `delete from storage.objects where name='${K}/dev-9999/a.entb' returning 1`).out === "" &&
  as(ALICE, `delete from storage.objects where name='${K}/dev-1234/1.entb' returning 1`).out === "1");

const FND = (sql) => as(MAL, sql);
check("the owner's own switch works, and is logged", FND("select public.set_sync_switch('server_backups', false)").out === "f" &&
  as(null, "select key || '/' || enabled from public.sync_switch_log order by id desc limit 1").out === "server_backups/false");
check("with backup files off, no device can add one", !BK(BOB, K, "4.entb").ok && !OBJ(BOB, "clinic-backups", K + "/dev-1234/4.entb").ok);
check("…and the ones already made can still be read", as(BOB, `select count(*) from public.clinic_backups where clinic_id='${K}'`).out === "1");
FND("select public.set_sync_switch('server_backups', true)");
check("switched on again, they work again", BK(BOB, K, "5.entb").ok);
FND("select public.set_sync_switch('scan_copies', false)");
check("with scans off, no scan is stored", !OBJ(BOB, "clinic-files", K + "/f3").ok);
FND("select public.set_sync_switch('scan_copies', true)");
const UPS = (who, id, del) => as(who, `insert into public.patients (id, clinic_id, data, deleted) values ('${id}','${K}','{}',${!!del})
  on conflict (id) do update set data=excluded.data, deleted=excluded.deleted returning 1`);
check("with record sync on, a record is stored", UPS(BOB, "pK1").out === "1");
FND("select public.set_sync_switch('record_sync', false)");
check("with record sync off, new and changed records are refused", !UPS(BOB, "pK2").ok && !UPS(BOB, "pK1").ok);
check("…but a deletion still goes through", UPS(BOB, "pK1", true).out === "1");
FND("select public.set_sync_switch('record_sync', true)");
check("switching on needs the owner passphrase first", /owner passphrase/.test(FND("select public.set_sync_switch('owner_copies', true)").out));

const PUBK = `'${JSON.stringify({ kty: "RSA", n: "x".repeat(512), e: "AQAB" })}'::jsonb`, WRAP = `'{"ct":"c","iv":"i"}'::jsonb`;
check("only the owner can set the owner's key", !as(ALICE, `select public.owner_save_key(${PUBK}, ${WRAP})`).ok);
check("a private key is refused as the public half", !FND(`select public.owner_save_key('{"kty":"RSA","n":"${"x".repeat(512)}","d":"s"}'::jsonb, ${WRAP})`).ok);
const KID = FND(`select public.owner_save_key(${PUBK}, ${WRAP})`).out;
check("the owner sets a key", /^\d+$/.test(KID), KID);
check("members get only the public half", /"kty"/.test(as(BOB, "select public.owner_public_key()").out) && !/wrapped/.test(as(BOB, "select public.owner_public_key()").out) && !as(BOB, "select public.owner_wrapped_keys()").ok);
FND("select public.set_sync_switch('owner_copies', true)");
const PUT = (who, pid, kid, at) => as(who, `select public.owner_copy_put('${K}', '${pid}', ${kid || KID}, '{"ct":"x","k":"y"}'::jsonb, 2, '${at || "2026-12-20T10:00:00Z"}')`);
UPS(BOB, "pK5"); UPS(BOB, "pK6");
check("before the clinic agrees, no report is stored", PUT(BOB, "pK5").out === "no_agreement" && psql(DB, "select count(*) from private.owner_copies").out === "0");
check("the owner cannot open a clinic that has not agreed", /not sharing/.test(FND(`select public.owner_open_clinic('${K}')`).out));
check("an ordinary member cannot agree for the clinic", !as(BOB, `select public.owner_share_agree('${K}', 'v1', 'Bob')`).ok);
check("the owner cannot agree for the clinic", !FND(`select public.owner_share_agree('${K}', 'v1', 'Mallory')`).ok);
check("nobody can write an agreement directly", !as(ALICE, `insert into public.owner_agreements (clinic_id, notice_version, agreed_name) values ('${K}','v1','A')`).ok);
check("the clinic's administrator agrees", as(ALICE, `select public.owner_share_agree('${K}', 'v1', 'Dr Alice') is not null`).out === "t");
check("…once, however often it is pressed", as(ALICE, `select count(*) from (select public.owner_share_agree('${K}', 'v1', 'Dr Alice')) x`).ok && psql(DB, `select count(*) from public.owner_agreements where clinic_id='${K}'`).out === "1");
check("now a member's device sends reports", PUT(BOB, "pK5").out === "ok" && PUT(BOB, "pK6").out === "ok");
check("a stranger cannot send one", !PUT(DAVE, "pK7").ok);
check("a report sealed to an old key is refused", PUT(BOB, "pK5", Number(KID) + 7).out === "old_key");
check("an older version of a record never replaces a newer one", PUT(BOB, "pK5", 0, "2026-12-19T10:00:00Z").out === "newer" && PUT(BOB, "pK5", 0, "2026-12-20T11:00:00Z").out === "ok");
check("a device clock that runs fast cannot block later versions", PUT(BOB, "pK6", 0, "2031-01-01T00:00:00Z").out === "ok" &&
  psql(DB, "select record_at <= now() from private.owner_copies where patient_id = 'pK6'").out === "t");
check("a member's other device can ask what is there, with no content; a stranger cannot",
  /"pK5"/.test(as(ALICE, `select public.owner_share_sent('${K}')`).out) && !/sealed|"ct"/.test(as(ALICE, `select public.owner_share_sent('${K}')`).out) && !as(DAVE, `select public.owner_share_sent('${K}')`).ok);
check("a deleted patient's report is refused", PUT(BOB, "pK1").out === "deleted");
check("no member or stranger can read the reports table", !as(ALICE, "select 1 from private.owner_copies").ok && !as(DAVE, "select 1 from private.owner_copies").ok);
check("the list of clinics carries no log entry and no report", /"reports": 2/.test(FND("select public.owner_clinics()").out) && !/sealed/.test(FND("select public.owner_clinics()").out) && psql(DB, "select count(*) from private.owner_access_log").out === "0");
check("only the owner lists or opens", !as(ALICE, "select public.owner_clinics()").ok && !as(ALICE, `select public.owner_open_clinic('${K}')`).ok);
check("the owner opens the clinic's reports", FND(`select jsonb_array_length(public.owner_open_clinic('${K}'))`).out === "2");
check("…and that opening is in the clinic's own view", /"action": "opened"/.test(as(BOB, `select public.owner_share_status('${K}')`).out));
check("the owner cannot remove the entry", !FND("delete from private.owner_access_log").ok);
check("another clinic cannot see this clinic's sharing", !as(DAVE, `select public.owner_share_status('${K}')`).ok);
UPS(BOB, "pK5", true);
check("deleting a patient deletes the owner's copy too", psql(DB, "select string_agg(patient_id, ',') from private.owner_copies").out === "pK6");
FND("select public.set_sync_switch('owner_copies', false)");
check("switched off, no new report is stored and the made ones stay", PUT(BOB, "pK6").out === "off" && psql(DB, "select count(*) from private.owner_copies").out === "1");
check("a patient who says no can be removed while it is off", as(BOB, `select public.owner_copy_remove('${K}', 'pK6')`).out === "1");
FND("select public.set_sync_switch('owner_copies', true)"); PUT(BOB, "pK6");
check("an ordinary member cannot withdraw", !as(BOB, `select public.owner_share_withdraw('${K}')`).ok);
check("the administrator withdraws, and the copies go", as(ALICE, `select public.owner_share_withdraw('${K}')`).out === "1" && psql(DB, "select count(*) from private.owner_copies").out === "0");
check("after that the owner cannot open the clinic", !FND(`select public.owner_open_clinic('${K}')`).ok);
check("the withdrawal is kept on record", as(ALICE, `select count(*) from public.owner_agreements where clinic_id='${K}' and withdrawn_at is not null`).out === "1");
check("the usage figures are the owner's only", /database_bytes/.test(FND("select public.owner_server_usage()").out) && !as(ALICE, "select public.owner_server_usage()").ok);

psql("postgres", `drop database if exists ${DB}`);
console.log("\n" + "═".repeat(66));
console.log("db-migrations — held: " + held + "    BROKE: " + broke.length);
console.log("═".repeat(66));
process.exit(broke.length ? 1 : 0);
