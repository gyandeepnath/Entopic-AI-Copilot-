/* ═══════════════════════════════════════════════════════════════ */
/* THE BACKUP, PROVED BY RESTORING IT                               */
/*                                                                  */
/*   node tools/db/backup-restore.js     (needs a local PostgreSQL) */
/*                                                                  */
/* A backup nobody has restored does not count. Device A holds a    */
/* made-up clinic; it backs up to a server running the real         */
/* migrations; device B starts with NOTHING, signs in, restores,    */
/* and everything it then holds is compared with A, field by field, */
/* scans byte by byte. Then the Admin switches, the reports shared  */
/* with Entopic's owner, and working offline.                       */
/*                                                                  */
/* Prints "held / BROKE". Exits 2 when no PostgreSQL is reachable.  */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const emu = require("./server-emulator");
const { Device } = require("../lib/node-device");
const ALICE = "aaaaaaaa-0000-0000-0000-000000000001", BOB = "bbbbbbbb-0000-0000-0000-000000000002", OWNER = "cccccccc-0000-0000-0000-000000000003";
const PASS = "made-up clinic passphrase", OWNER_PASS = "made-up owner passphrase";

if (!emu.reachable()) { console.log("No reachable PostgreSQL (set PGHOST/PGPORT/PGUSER). Nothing was checked."); process.exit(2); }
let held = 0; const broke = [];
function check(name, ok, detail) {
  if (ok) { held++; console.log("  held    " + name); }
  else { broke.push(name); console.log("  BROKE   " + name + (detail !== undefined ? "\n            " + String(detail).slice(0, 600) : "")); }
}
const same = (a, b) => JSON.stringify(sort(a)) === JSON.stringify(sort(b));
function sort(v) {
  if (Array.isArray(v)) return v.map(sort);
  if (v && typeof v === "object") return Object.keys(v).sort().reduce((o, k) => { o[k] = sort(v[k]); return o; }, {});
  return v;
}
function firstDifference(a, b, at) {
  at = at || "";
  if (JSON.stringify(sort(a)) === JSON.stringify(sort(b))) return "";
  if (a && b && typeof a === "object" && typeof b === "object") {
    for (const k of new Set(Object.keys(a).concat(Object.keys(b)))) { const d = firstDifference(a[k], b[k], at + "." + k); if (d) return d; }
  }
  return at + ": " + JSON.stringify(a) + " / " + JSON.stringify(b);
}

/* ── a made-up clinic, in the shapes the app stores ── */
const FIRST = ["Meera", "Ārjun", "José", "অনিতা", "Zoë", "O'Neil \"Bo\"", "राहुल", "Li"], LAST = ["Nair-Test", "Bora-Test", "Das-Test", "Kalita-Test"];
function fill(n) {
  /* Runs inside the device. */
  const patients = [], visits = [], day = 86400000, now = Date.now();
  for (let i = 0; i < n; i++) {
    const created = new Date(now - (400 - i) * day).toISOString();
    const p = blankPatient("pt" + i, "MRN-T" + (1000 + i));
    Object.assign(p, { first_name: FIRST[i % FIRST.length], last_name: LAST[i % LAST.length] + i, dob: "19" + (50 + i % 45) + "-03-0" + (1 + i % 9), age: String(30 + i % 50),
      sex: i % 2 ? "Female" : "Male", phone: "+91 90000 " + (10000 + i), address: "House " + i + ", Test Road", occupation: "Teacher", created: created, updated: created });
    if (i === 3) p.practice = true;
    patients.push(p);
    for (let k = 0; k < 1 + i % 3; k++) {
      const V = blankVisit(), date = new Date(now - (300 - i - k * 40) * day).toISOString();
      V.cc = "Gritty eyes, worse at night — visit " + k; V.symptoms = ["dryness", "burning"];
      V.iop = Object.assign(V.iop, { od: String(12 + i % 14), os: String(13 + k) });
      V.sl.findings = [{ label: "Punctate epithelial erosions", eye: "OD" }, "Meibomian gland dysfunction"];
      V.final_dx = i % 4 ? "Dry eye disease" : ""; V.dxList = [{ n: "Dry eye disease", prob: 0.71, icd: "H04.12" }];
      V.plan.mgmt = "Warm compresses\nLubricants 4×/day"; V.plan.followup = "4 weeks";
      if (i % 9 === 0) V.sl.drawings = [{ eye: "OD", strokes: [[1, 2, 3], [4, 5, 6]] }];
      visits.push({ id: "vs" + i + "_" + k, patient_id: "pt" + i, date: date, visit_type: k ? "follow_up" : "initial", status: "completed", data: V,
        authored_by: "Dr Test", authored_at: date, updated: date, updated_by: "Dr Test", entries: [{ at: date, by: "Dr Test", kind: "created" }] });
    }
  }
  return { patients, visits };
}

(async () => {
  const server = emu.start("entopic_backup_proof");
  const fetch = server.fetchFor(), log = server.log;
  const sql = (s) => { const r = server.sql(s); if (!r.ok) throw new Error(r.out); return r.out; };
  /* The owner: the account 011 lists, signed in with Google. */
  sql(`insert into auth.identities (user_id, provider, identity_data) select '${OWNER}', 'google', jsonb_build_object('email', email, 'email_verified', true) from private.founders;`);
  const signIn = (d, who) => { d.run(`CLOUD.session = { access_token: "user:${who}", refresh_token: "r", user_id: "${who}" }; cloudSaveState();`); };
  const call = (d, js) => d.run("(async function () { " + js + " })()");
  const P2 = (f) => "new Promise(function (ok, no) { " + f + " })";

  console.log("\nDevice A: a made-up clinic, backed up");
  const A = await new Device({ fetch }).boot();
  A.c.FIRST = FIRST; A.c.LAST = LAST;
  A.run("var _f = (" + fill.toString() + ")(120); savePatients(_f.patients); saveVisits(_f.visits); saveUsers([{ id: 'u1', username: 'dr.test', name: 'Dr Test', role: 'clinician', pass: 'pbkdf2$x' }]);" +
    "saveSettings({ privacy: { clinic: 'Test Clinic', contact_name: 'Dr Test', email: 'test@example.test', retention_years: 5 } });" +
    "consentSet('pt1', 'research_secondary', 'granted', 'Dr Test'); consentSet('pt2', 'research_secondary', 'refused', 'Dr Test'); retentionHold('pt5', 'complaint open'); archiveSetYears(4);");
  /* Scans: on an exam, on the patient, on an investigation order. */
  const scan = async (name, size) => { A.c._b = new Blob([Buffer.alloc(size, name)], { type: "application/pdf" }); A.c._b.name = name + ".pdf"; return call(A, "return fsIngest(_b, { skipSniff: true, compress: false });"); };
  A.c._s = [await scan("oct-meera-test", 40000), await scan("referral-test", 900), await scan("field-test", 12000)];
  A.run("var vs = loadVisits(), ps = loadPatients(); vs[0].data.inv.attachments = [_s[0]]; ps[0].attachments = [_s[1]]; ps[1].orders = [{ id: 'ord1', items: [{ id: 'it1', name: 'Visual field', files: [_s[2]] }] }]; saveVisits(vs); savePatients(ps);");

  signIn(A, ALICE);
  await call(A, `return ${P2("cloudCreateClinic('Test Clinic', function (e, id) { e ? no(e) : ok(id); });")};`);
  await call(A, "return " + P2("cloudResolveClinic(ok);") + ";");
  const K = A.run("CLOUD.clinicId");
  check("the clinic exists on the server", /^[0-9a-f-]{36}$/.test(K), K);
  await A.quiet(log);
  check("before consent, no record and no scan has left the device", sql("select (select count(*) from public.patients) + (select count(*) from public.visits) + (select count(*) from storage.objects)") === "0");
  let r = await call(A, "return cloudBackupNow({ manual: true });");
  check("…and no backup either, with the reason said", !r.ok && /turn on patient-data sync/.test(r.reason), r.reason);

  A.run("phiSetConsent(true)");
  await call(A, `return cloudSetPassphrase(${JSON.stringify(PASS)}, CLOUD.clinicId);`);
  A.run("cloudStart()");
  await A.quiet(log, 300);
  /* Decision 41 (v1.19.64): the practice exam (pt3) stays on device A. */
  const nP = A.run("loadPatients().filter(function (p) { return !p.practice; }).length"), nV = A.run("loadVisits().filter(function (v) { return v.patient_id !== 'pt3'; }).length");
  check("the practice exam and its visit stay on the device", A.run("loadPatients().length") === nP + 1 && sql("select count(*) from public.patients where id = 'pt3'") === "0" && sql("select count(*) from public.visits where patient_id = 'pt3'") === "0");
  check(`records made before signing in are sent: ${nP} patients, ${nV} visits`, sql("select (select count(*) from public.patients) || '/' || (select count(*) from public.visits)") === nP + "/" + nV);
  check("…in small batches", Math.max.apply(null, log.filter((l) => l.method === "POST" && /patients|visits/.test(l.path)).map((l) => l.sent)) < 1700000);
  check("nothing is left waiting", A.run("cloudPendingCount().total") === 0, A.run("JSON.stringify(cloudPendingCount())"));

  r = await call(A, "return cloudBackupNow({ manual: true });");
  check("a backup is made and read back", r.ok && r.checked === true, r.reason);
  const f = await call(A, "return cloudFilesSync();");
  check("all three scans are sent", f.sent === 3 && f.failed === 0, JSON.stringify(f));
  check("asked again, nothing changed, nothing is sent", (await call(A, "return cloudFilesSync();")).sent === 0);
  check("the automatic daily one is not due again", (await call(A, "return cloudBackupNow();")).skipped === true);

  /* What the server's owner, its host or a thief would see. */
  const everything = Buffer.concat([Buffer.from(sql("select coalesce(string_agg(t::text, ' '), '') from public.patients t") + sql("select coalesce(string_agg(t::text, ' '), '') from public.visits t") +
    sql("select coalesce(string_agg(t::text, ' '), '') from public.clinic_backups t") + sql("select coalesce(string_agg(name, ' '), '') from storage.objects"))].concat(Array.from(server.bytes.values()))).toString("latin1");
  const readable = ["Nair-Test", "Bora-Test", "MRN-T10", "90000 1", "Test Road", "Gritty", "Dry eye", "oct-meera", "referral-test", "Dr Test"].filter((w) => everything.indexOf(w) >= 0);
  check("nothing on the server can be read: no name, number, complaint, diagnosis or file name", readable.length === 0, readable.join(", "));

  console.log("\nDevice B: clean, then restored");
  const code = sql(`select join_code from public.clinics where id = '${K}'`);
  const B = await new Device({ fetch, ua: "Mozilla/5.0 (Linux; Android 15) Chrome/140 Mobile" }).boot();
  check("device B starts with nothing", B.run("loadPatients().length + loadVisits().length") === 0);
  signIn(B, BOB);
  await call(B, `return ${P2(`cloudJoinClinic('${code}', function (e) { e ? no(e) : ok(); });`)};`);
  B.run("phiSetConsent(true)");
  let wrong = ""; await call(B, "return cloudSetPassphrase('not the right one', CLOUD.clinicId);").catch((e) => { wrong = e.message; });
  check("a wrong passphrase is refused and not kept", /not the passphrase/.test(wrong) && !B.run("phiKeyReady()"), wrong);
  await call(B, `return cloudSetPassphrase(${JSON.stringify(PASS)}, CLOUD.clinicId);`);
  const list = await call(B, "return cloudBackupList();");
  check("the backup is in B's list, with its counts", list.length === 1 && list[0].patients === nP && list[0].visits === nV && list[0].files === 3, JSON.stringify(list[0]));
  B.c._row = list[0];
  await call(B, "return cloudBackupRestore(_row);");
  await new Promise((x) => setTimeout(x, 400));
  check("the restore finished and said so", B.reloaded && !B.said.some((s) => /NOT restored|could not/i.test(s)), B.said.slice(-2).join(" | "));
  await B.boot();                                      /* the reload the restore asks for */
  const pA = JSON.parse(A.run("JSON.stringify((function (p) { p.patients = p.patients.filter(function (r) { return !r.practice; }); p.visits = p.visits.filter(function (v) { return v.patient_id !== 'pt3'; }); return p; })(buildBackupPayload()))")), pB = JSON.parse(B.run("JSON.stringify(buildBackupPayload())"));
  const LOGS = ["exported", "performance", "audit", "autobackup", "archive_auto", "migrations"];
  const parts = Array.from(new Set(Object.keys(pA).concat(Object.keys(pB)))).filter((k) => !LOGS.includes(k));
  const none = (v) => (v == null || (typeof v === "object" && Object.values(v).every((x) => typeof x === "object" && none(x) === null)) ? null : v);   /* never written and written empty are the same thing */
  parts.forEach((k) => check("identical after the restore: " + k + (Array.isArray(pA[k]) ? " (" + pA[k].length + ")" : ""), same(none(pA[k]), none(pB[k])), firstDifference(pA[k], pB[k])));
  const have = new Set(pB.audit.map((e) => e.id || JSON.stringify(e))), lost = pA.audit.filter((e) => e.action !== "cloud_backup_made" && !have.has(e.id || JSON.stringify(e)));
  check("the access history came too (" + pA.audit.length + " entries)", lost.length === 0, JSON.stringify(lost[0]));
  B.run("phiSetConsent(true)");
  const g = await call(B, "return cloudFilesSync();");
  check("the scans are fetched after the restore", g.fetched === 3 && g.failed === 0, JSON.stringify(g));
  const bytesOf = (d, i) => { d.c._r = pA._ids[i]; return call(d, "var b = await fsGet(_r); return b ? Array.from(new Uint8Array(await b.arrayBuffer())) : null;"); };
  pA._ids = A.run("cloudFileRecords(loadPatients(), loadVisits()).map(function (f) { return f.id; })");
  for (let i = 0; i < pA._ids.length; i++) check("scan " + (i + 1) + " is the same, byte for byte", same(await bytesOf(A, i), await bytesOf(B, i)) && (await bytesOf(B, i)).length > 800);
  B.run("cloudStart()"); await B.quiet(log, 200);
  check("restoring did not send old versions back over the clinic", sql("select (select count(*) from public.patients) || '/' || (select count(*) from public.visits)") === nP + "/" + nV && B.run("cloudConflicts().length") === 0);

  console.log("\nDevice C: clean, no restore, records only sync");
  const C = await new Device({ fetch }).boot();
  signIn(C, BOB); await call(C, "return " + P2("cloudResolveClinic(ok);") + ";");
  C.run("phiSetConsent(true)"); await call(C, `return cloudSetPassphrase(${JSON.stringify(PASS)}, CLOUD.clinicId);`);
  C.run("cloudStart()"); await C.quiet(log, 300);
  const strip = (l) => l.map((x) => { const o = {}; Object.keys(x).forEach((k) => { if (!/^_cloud_/.test(k)) o[k] = x[k]; }); return o; }).sort((a, b) => (a.id < b.id ? -1 : 1));
  const cP = JSON.parse(C.run("JSON.stringify(loadPatients())")), cV = JSON.parse(C.run("JSON.stringify(loadVisits())"));
  check("every patient arrives whole", same(strip(cP), strip(pA.patients)), firstDifference(strip(cP), strip(pA.patients)));
  check("every visit arrives whole", same(strip(cV), strip(pA.visits)), firstDifference(strip(cV), strip(pA.visits)));
  C.c._att = pA.patients[0].attachments[0];
  check("a scan opens on C, fetched when asked for", !!(await call(C, "return fsResolveUrl(_att);").catch(() => "")) || C.run("typeof URL.createObjectURL") !== "function");
  sql("set session_replication_role = replica; update public.patients set updated_at = updated_at - interval '1 hour'; update public.visits set updated_at = updated_at - interval '1 hour';");
  const before = log.length; await call(C, "return " + P2("cloudPull(ok);") + ";");
  check("the next sync downloads only what changed, not the clinic again", log.slice(before).filter((l) => /patients|visits/.test(l.path)).reduce((n, l) => n + l.got, 0) < 100, JSON.stringify(log.slice(before)));

  console.log("\nAdmin switches, from the owner's own sign-in");
  const O = await new Device({ fetch }).boot();
  signIn(O, OWNER); O.run("CU = { username: 'entopic-admin', google: true };");
  check("the owner's device recognises the owner's sign-in", O.run("ownerSignedIn()") === true);
  const flip = (k, on) => call(O, `return ownerSwitchSet('${k}', ${on});`);
  const refresh = (d) => call(d, "return " + P2("syncSwitchesRefresh(ok, true);") + ";");
  let refused = ""; await call(A, "return ownerSwitchSet('server_backups', false);").catch((e) => { refused = e.message; });
  check("a clinic's own administrator cannot flip them", /only the owner/.test(refused) && sql("select enabled from public.sync_switches where key = 'server_backups'") === "t", refused);
  await flip("server_backups", false);
  r = await call(A, "return cloudBackupNow({ manual: true });");
  check("off: a device that has not heard yet is refused by the server", !r.ok && sql("select count(*) from public.clinic_backups") === "1", JSON.stringify(r));
  await refresh(A);
  r = await call(A, "return cloudBackupNow({ manual: true });");
  check("off: a device that has heard says why", /switched off by Entopic's administrator/.test(r.reason), r.reason);
  check("off: the backup already made still opens", (await call(B, "_row = (await cloudBackupList())[0]; return (await cloudBackupOpen(_row)).patients.length;")) === nP);
  await flip("server_backups", true); await refresh(A);
  A.run("var ps = loadPatients(); ps[7].occupation = 'Weaver'; ps[7].updated = new Date().toISOString(); savePatients(ps);");
  r = await call(A, "return cloudBackupNow({ manual: true });");
  check("on again: a new backup is made", r.ok && sql("select count(*) from public.clinic_backups") === "2", r.reason);

  await A.quiet(log, 100);
  await flip("record_sync", false); await refresh(A);
  A.run("var ps = loadPatients(); ps[8].occupation = 'Farmer'; ps[8].updated = new Date().toISOString(); savePatients(ps); _deletePatientNow('pt9', 'x');");
  await A.quiet(log, 150);
  check("record sync off: the edit waits on the device and is counted", A.run("cloudPendingCount().total") === 1 && /switched off/.test(A.run("cloudStatus().label")), A.run("cloudStatus().label"));
  check("…while a deletion still goes through", sql("select deleted from public.patients where id = 'pt9'") === "t");
  await flip("record_sync", true); await refresh(A); A.run("cloudDrain()"); await A.quiet(log, 150);
  check("on again: the waiting edit is sent", A.run("cloudPendingCount().total") === 0);

  await flip("scan_copies", false); await refresh(A);
  A.c._s4 = await scan("late-test", 700);
  A.run("var ps = loadPatients(); ps[2].attachments = [_s4]; savePatients(ps);");
  await call(A, "return cloudFilesSync();");
  check("scans off: a new scan stays on its device", sql("select count(*) from storage.objects where bucket_id = 'clinic-files'") === "3");
  await flip("scan_copies", true); await refresh(A);
  check("on again: it is sent", (await call(A, "return cloudFilesSync();")).sent === 1);
  await flip("device_backups", false); await refresh(A);
  const snapBefore = A.run("autobackupSnapshots().length");
  await call(A, "return autobackupSnapshot();");
  check("device copies off: no automatic copy, though a safety copy before a restore is still made", A.run("autobackupSnapshots().length") === snapBefore && (await call(A, "return autobackupSnapshot({ force: true });")).ok);
  await flip("device_backups", true); await refresh(A);
  check("an automatic copy on the device opens and holds everything", (await call(A, "return (await autobackupRead(autobackupSnapshots()[0].id)).patients.length;")) === A.run("loadPatients().length"));
  check("every flip is on record", sql("select count(*) from public.sync_switch_log") === "8");

  console.log("\nReadable reports for the owner");
  const drain = (d) => call(d, "OWNER_SHARE_SETTLE_MS = -1; ownerShareState().at = 0; return ownerShareDrain();");
  await call(O, `return ownerKeyCreate(${JSON.stringify(OWNER_PASS)});`);
  await flip("owner_copies", true); await refresh(A);
  r = await drain(A);
  check("no agreement: nothing is sent", r.stopped === "no agreement" && sql("select count(*) from private.owner_copies") === "0", JSON.stringify(r));
  let no = ""; await call(B, "return ownerShareAgree('Bob');").catch((e) => { no = e.message; });
  check("an ordinary member cannot agree for the clinic", /administrator/.test(no), no);
  A.run("var ps = loadPatients(); privacyMarkNoticeGiven(ps[0]); ps[0].updated = new Date().toISOString(); savePatients(ps);");       /* told BEFORE the agreement */
  check("the notice says nothing of sharing while nothing is shared", !/who runs Entopic and can read/.test(JSON.stringify(A.run("privacyNoticeSections(privacyContext())"))));
  await call(A, "return ownerShareAgree('Dr Alice Test');");
  check("once agreed, the patient notice says who can read what, and that they may say no", /who runs Entopic and can read/.test(JSON.stringify(A.run("privacyNoticeSections(privacyContext())"))) && /You can say no/.test(JSON.stringify(A.run("privacyNoticeSections(privacyContext())"))));
  r = await drain(A);
  check("records from before are not swept in: nobody has been told yet", r.sent === 0 && sql("select count(*) from private.owner_copies") === "0", JSON.stringify(r));
  check("…and a notice given before the agreement no longer counts as given", A.run("privacyNoticeIsCurrent(loadPatients()[0])") === false);
  A.run("var ps = loadPatients(); [0, 1, 2, 3, 4].forEach(function (i) { privacyMarkNoticeGiven(ps[i]); ps[i].updated = new Date().toISOString(); }); ownerShareSetPatient(ps[4], false); savePatients(ps);");
  await A.quiet(log, 150);
  r = await drain(A);
  const inCopies = () => sql("select coalesce(string_agg(patient_id, ',' order by patient_id), '') from private.owner_copies");
  check("told patients are sent; the practice case and the one who said no are not", inCopies() === "pt0,pt1,pt2", inCopies() + " " + JSON.stringify(r));
  check("the server cannot read a report", !/Nair-Test|MRN-T|Gritty|Meera/.test(sql("select string_agg(sealed::text, ' ') from private.owner_copies")));
  r = await drain(A); const putsBefore = log.filter((l) => /owner_copy_put/.test(l.path)).length;
  check("unchanged, nothing is sent again", r.sent === 0);
  B.run("ownerShareSoon = function () {};"); await call(B, "return " + P2("cloudPull(ok);") + ";"); await refresh(B); r = await drain(B);
  check("the clinic's second device does not send them again", r.sent <= 1 && log.filter((l) => /owner_copy_put/.test(l.path)).length - putsBefore <= 1, JSON.stringify(r));

  O.run("ownerLock()");
  let locked = ""; await call(O, `return ownerOpenClinic('${K}');`).catch((e) => { locked = e.message; });
  check("the owner needs the owner passphrase", /passphrase/.test(locked));
  await call(O, "return ownerUnlock('wrong one entirely');").then(() => { locked = "opened"; }, (e) => { locked = e.message; });
  check("a wrong one opens nothing", /did not open/.test(locked), locked);
  await call(O, `return ownerUnlock(${JSON.stringify(OWNER_PASS)});`);
  let got = await call(O, `return ownerOpenClinic('${K}');`); got = JSON.parse(JSON.stringify(got));
  const one = got.reports.find((x) => x.patient_id === "pt1"), mine = JSON.parse(A.run("JSON.stringify({ p: loadPatients()[1], r: recBuildContinuous('pt1', loadVisits()), v: loadVisits().filter(function (v) { return v.patient_id === 'pt1'; }) })"));
  check("the owner reads the whole organised report, with the name", got.reports.length === 3 && one.patient.first_name === mine.p.first_name && one.patient.last_name === mine.p.last_name && one.patient.mrn === mine.p.mrn && same(one.report, mine.r), firstDifference(one && one.report, mine.r));
  check("…with the full record behind it", one.visits.length === mine.v.length && same(one.visits[0].data.iop, mine.v[0].data.iop) && same(one.visits[0].data.plan, mine.v[0].data.plan));
  check("no phone, address, scan or order is in it", !/90000 1|Test Road|attachments|ord1/.test(JSON.stringify(got.reports)), (/90000 1|Test Road|attachments|ord1/.exec(JSON.stringify(got.reports)) || [])[0]);
  const st = await call(B, "return ownerShareRefresh(true);");
  check("the opening is in the clinic's own list, on every member's device", st.opened.length === 1 && st.opened[0].records === 3, JSON.stringify(st.opened));
  O.c._g = got.reports; const research = JSON.parse(O.run("JSON.stringify(ownerResearchRows(_g))"));
  check("the research file holds only the patient who agreed to research, without a name", research.length === mine.v.length && !/Nair|Bora|Das-|Kalita|MRN|pt1|19\d\d-/.test(JSON.stringify(research)), JSON.stringify(research[0]));
  check("another clinic's member, and the owner through the clinic's own tables, see no records", server.as(OWNER, "select count(*) from public.patients;").out === "0");

  A.run("ownerNoteResearch('pt1', 'withdrawn', new Date().toISOString());");
  await A.quiet(log, 100); await drain(A);
  got = JSON.parse(JSON.stringify(await call(O, `return ownerOpenClinic('${K}');`)));
  check("a withdrawn research consent reaches the owner's copy", got.reports.find((x) => x.patient_id === "pt1").research === "no");
  A.run("var ps = loadPatients(); ownerShareSetPatient(ps[2], false); ps[2].updated = new Date().toISOString(); savePatients(ps);");
  await A.quiet(log, 100); await drain(A);
  check("a patient who says no later: their copy is deleted", inCopies() === "pt0,pt1", inCopies());
  A.run("_deletePatientNow('pt0', 'x')"); await A.quiet(log, 150);
  check("a deleted patient's copy goes too", inCopies() === "pt1", inCopies());
  const n = await call(A, "return ownerShareWithdraw();");
  check("the clinic withdraws: every copy is deleted at once", n === 1 && inCopies() === "");
  A.run("var ps = loadPatients(); ps[1].updated = new Date().toISOString(); savePatients(ps);"); await A.quiet(log, 100); r = await drain(A);
  check("…and nothing more is sent", inCopies() === "" && r.stopped === "no agreement", JSON.stringify(r));

  console.log("\nOffline");
  server.state.down = true;
  const t0 = Date.now();
  A.run("var ps = loadPatients(); ps[0].occupation = 'Offline edit'; ps[0].updated = new Date().toISOString(); savePatients(ps);");
  check("a save does not wait for the server", Date.now() - t0 < 200 && A.run("loadPatients()[0].occupation") === "Offline edit", Date.now() - t0 + " ms");
  r = await call(A, "return cloudBackupNow({ manual: true });");
  check("a backup says it could not be sent, and nothing breaks", !r.ok && !!r.reason, JSON.stringify(r));
  check("the switches keep their last state", A.run("syncSwitchOn('server_backups')") === true && A.run("syncSwitchOn('owner_copies')") === true);
  server.state.down = false;
  A.run("cloudDrain()"); await A.quiet(log, 200);
  check("back online, the edit goes", A.run("cloudPendingCount().total") === 0);

  console.log("\nDeleting a duplicate or a record made by mistake (decision 42)");
  const mk = (id, mrn, status) => `var ps = loadPatients(); var p = blankPatient("${id}", "${mrn}"); p.first_name = "Dup"; p.last_name = "${id}"; p.created = p.updated = new Date().toISOString(); ps.push(p); savePatients(ps);` +
    `var vs = loadVisits(); vs.push({ id: "${id}_v", patient_id: "${id}", date: new Date().toISOString(), status: "${status}", data: blankVisit(), updated: new Date().toISOString() }); saveVisits(vs);`;
  A.run(mk("dup1", "MRN-DUP1", "in_progress") + mk("dup2", "MRN-DUP2", "completed") + mk("dup3", "MRN-DUP3", "in_progress"));
  A.run("cloudDrain()"); await A.quiet(log, 200);
  await call(C, "return " + P2("cloudPull(ok);") + ";"); await C.quiet(log, 100);
  check("the three test records reach device C", C.run("loadPatients().filter(function (p) { return /^dup/.test(p.id); }).length") === 3);
  const withDup = A.run("loadPatients().filter(function (p) { return !p.practice; }).length");
  r = await call(A, "return cloudBackupNow({ manual: true });");
  check("a backup holding the duplicate is made first", r.ok, r.reason);
  A.run("_cu = CU; CU = { username: 'clinic-admin', name: 'Dr Admin', admin: true };");
  r = await call(A, "return recordDeleteMistake('MRN-DUP2', 'duplicate', { typed: 'Dup dup2' });");
  check("a record with a completed visit is not deleted, and the visit is named", !r.ok && /1 completed visit/.test(r.reason) && A.run("loadPatients().some(function (p) { return p.id === 'dup2'; })"), r.reason);
  r = await call(A, "return recordDeleteMistake('MRN-DUP1', 'nonsense', { typed: 'Dup dup1' });");
  check("only the two reasons are taken", !r.ok && /choose why/.test(r.reason));
  r = await call(A, "return recordDeleteMistake('MRN-DUP1', 'duplicate', { typed: 'Dup dup1' });");
  check("a duplicate with no completed visit is deleted, with its visit", r && r.ok && r.visits_deleted === 1 && !A.run("loadPatients().some(function (p) { return p.id === 'dup1'; })"), JSON.stringify(r));
  const entry = JSON.parse(A.run("JSON.stringify(loadAudit().filter(function (e) { return e.action === 'patient_deleted'; }).pop())"));
  check("the history says who, when and why, with no clinical detail", entry.user === "clinic-admin" && !!entry.ts && /deleted as a duplicate of another record/.test(entry.details || entry.detail || entry.text || JSON.stringify(entry)) && !/Gritty|Dry eye|iop/i.test(JSON.stringify(entry)), JSON.stringify(entry));
  A.run("cloudDrain()"); await A.quiet(log, 200);
  const tomb = sql("select deleted::text || ' ' || data::text from public.patients where id = 'dup1'"), vtomb = sql("select deleted::text from public.visits where id = 'dup1_v'");
  check("the server's active copy is gone: a tombstone with nothing readable", /^true \{"id": "dup1", "deleted": true\}$/.test(tomb) && vtomb === "true", tomb + " / visit " + vtomb);
  await call(C, "return " + P2("cloudPull(ok);") + ";"); await C.quiet(log, 100);
  check("device C, with no edits of its own, drops it at the next sync", !C.run("loadPatients().some(function (p) { return p.id === 'dup1'; })") && !C.run("loadVisits().some(function (v) { return v.id === 'dup1_v'; })"));
  const older = (await call(B, "return cloudBackupList();")).find((x) => x.patients === withDup);
  B.c._row = older; await call(B, "return cloudBackupRestore(_row);"); await new Promise((x) => setTimeout(x, 400)); await B.boot();
  check("restoring a backup made before the deletion brings it back on that device", B.run("loadPatients().some(function (p) { return p.id === 'dup1'; })"));
  B.run("phiSetConsent(true)"); await call(B, `return cloudSetPassphrase(${JSON.stringify(PASS)}, CLOUD.clinicId);`);
  B.run("cloudStart()"); await B.quiet(log, 300);
  check("…and the next sync removes it again, without sending it back", !B.run("loadPatients().some(function (p) { return p.id === 'dup1'; })") && sql("select deleted::text from public.patients where id = 'dup1'") === "true");
  /* A device that edited the record before it heard of the deletion. */
  C.run("CLOUD._suppress = true; var ps = loadPatients(); ps.forEach(function (p) { if (p.id === 'dup3') { p.occupation = 'Edited on C'; p.updated = new Date().toISOString(); } }); savePatients(ps); CLOUD._suppress = false; CLOUD.dirty.patients = false;");
  r = await call(A, "return recordDeleteMistake('MRN-DUP3', 'mistake', { typed: 'Dup dup3' });");
  A.run("cloudDrain()"); await A.quiet(log, 200);
  await call(C, "return " + P2("cloudPull(ok);") + ";");
  check("a device with its own unsent edit keeps it and records a conflict", C.run("cloudConflicts().length") > 0 && C.run("loadPatients().some(function (p) { return p.id === 'dup3'; })"));
  C.run("CLOUD.dirty.patients = true; cloudDrain()"); await C.quiet(log, 200);
  await call(A, "return " + P2("cloudPull(ok);") + ";"); await A.quiet(log, 100);
  const back = A.run("JSON.stringify(retentionReview().returned.map(function (x) { return x.patient_id; }))");
  check("if that edit is then sent, the record comes back, and the deleting device lists it as back", /dup3/.test(back), back + " server deleted=" + sql("select deleted from public.patients where id = 'dup3'"));
  A.run("CU = _cu;");

  console.log("\nErasure");
  A.run("retentionRecordDisposal({ patient_id: 'pt9', mrn: 'MRN-T1009' }); _cbStateSet({ at: '', print: '' });");
  await new Promise((x) => setTimeout(x, 50));
  r = await call(A, "return cloudBackupNow({ manual: true });");
  check("after an erasure a new backup is made and the older ones, which still held the patient, are deleted", r.ok && sql("select count(*) from public.clinic_backups") === "1" &&
    sql("select count(*) from storage.objects where bucket_id = 'clinic-backups'") === "1", sql("select count(*) from public.clinic_backups"));
  for (let i = 0; i < 7; i++) { A.run("var ps = loadPatients(); ps[0].occupation = 'Round " + i + "'; ps[0].updated = new Date().toISOString(); savePatients(ps);"); await call(A, "return cloudBackupNow({ manual: true });"); }
  check("the newest five per device are kept", sql("select count(*) from public.clinic_backups") === "5", sql("select count(*) from public.clinic_backups"));

  server.stop();
  console.log("\n" + "═".repeat(66) + "\nbackup-restore — held: " + held + "    BROKE: " + broke.length + "\n" + "═".repeat(66));
  process.exit(broke.length ? 1 : 0);
})().catch((e) => { console.log("STOPPED: " + (e && e.stack || e)); process.exit(1); });
