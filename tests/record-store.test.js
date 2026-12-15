/* ═══════════════════════════════════════════════════════════════ */
/* PATIENT RECORDS IN INDEXEDDB  (js/record-store.js)               */
/*                                                                  */
/* This moves every patient record on every device that opens the   */
/* new version. The tests are about the ways such a move loses       */
/* records, not about speed:                                        */
/*                                                                  */
/*   1. The copy changes a record (or drops one) and nobody checks.  */
/*   2. The copy half-succeeds and the device can read neither copy. */
/*   3. The old copy is deleted before the new one is proven.        */
/*   4. A write "succeeds" in memory but never reaches the disk.     */
/*   5. Start-up reads an empty list before the records have opened, */
/*      and a save writes that empty list over the clinic.           */
/*   6. An older tab, still open during the update, keeps writing    */
/*      to the old place and its work is thrown away.                */
/*                                                                  */
/* Each test boots the real modules in a fresh sandbox, as a page    */
/* load would, over a localStorage and an IndexedDB that survive     */
/* between "page loads" (tests/support/fake-indexeddb.js).           */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { webcrypto } = require("node:crypto");
const { createFakeIndexedDB } = require("./support/fake-indexeddb.js");

const ROOT = path.resolve(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");

/* One device: its localStorage and its IndexedDB, which outlive any page. */
function device(seed, opts) {
  opts = opts || {};
  const ls = Object.create(null);
  if (seed) for (const k of Object.keys(seed)) ls[k] = typeof seed[k] === "string" ? seed[k] : JSON.stringify(seed[k]);
  return { ls, idb: opts.noIdb ? undefined : createFakeIndexedDB(), budget: opts.budget || Infinity };
}

/* One page load on that device. Scripts in index.html order. */
function page(dev, opts) {
  opts = opts || {};
  const ls = dev.ls;
  const used = () => Object.keys(ls).reduce((n, k) => n + k.length + ls[k].length, 0);
  let keyCache = null;                     /* key(i) is called in a loop */
  const keys = () => keyCache || (keyCache = Object.keys(ls));
  const events = [], audits = [];
  const ctx = {
    console: { log() {}, warn() {}, info() {}, error() {} },
    localStorage: {
      get length() { return keys().length; },
      key: (i) => keys()[i] ?? null,
      getItem: (k) => (Object.prototype.hasOwnProperty.call(ls, k) ? ls[k] : null),
      setItem: (k, v) => {
        v = String(v);
        if (used() - (ls[k] ? ls[k].length + k.length : 0) + k.length + v.length > dev.budget) {
          const e = new Error("quota"); e.name = "QuotaExceededError"; throw e;
        }
        if (!(k in ls)) keyCache = null;
        ls[k] = v;
      },
      removeItem: (k) => { keyCache = null; delete ls[k]; }
    },
    indexedDB: dev.idb,
    crypto: webcrypto, TextEncoder, TextDecoder, Buffer,
    JSON, Math, Date, String, Number, Array, Object, RegExp, Promise, Error, Map, Set,
    Uint8Array, parseInt, parseFloat, isNaN, isFinite, Boolean,
    setTimeout, clearTimeout, structuredClone,
    btoa: (s) => Buffer.from(s, "binary").toString("base64"),
    atob: (s) => Buffer.from(s, "base64").toString("binary"),
    module: { exports: {} },
    evEmit: (n, p) => events.push([n, p]),
    _events: events, _audits: audits
  };
  if (opts.broadcast) ctx.BroadcastChannel = BroadcastChannel;
  if (opts.mirror) ctx.mirrorReadAll = (cb) => setImmediate(() => cb(opts.mirror));
  ctx.window = ctx;
  vm.createContext(ctx);
  const files = ["js/browser-io.js", "js/data-classification.js", "js/record-store.js",
                 "js/storage.js", "js/visit-store.js", "js/storage-migrations.js"]
    .concat(opts.vault ? ["js/storage-backup.js", "js/local-vault.js", "js/vault-secrets.js",
                          "js/backup-crypto.js"] : []);
  for (const f of files) vm.runInContext(read(f), ctx, { filename: f });
  vm.runInContext("logAudit = function (a, d) { _audits.push({ a: a, d: d }); };", ctx);
  ctx.run = (src) => vm.runInContext(src, ctx);
  ctx.close = () => vm.runInContext("_rs.channel && _rs.channel.close()", ctx);
  return ctx;
}

async function boot(dev, opts) {
  const ctx = page(dev, opts);
  ctx.opened = await ctx.recordStoreOpen();
  return ctx;
}

/* What IndexedDB actually holds, read straight from the fake, not through the
   code under test. */
function idbRecords(dev) {
  const db = dev.idb._control.databases.get("entopic_records");
  if (!db) return {};
  const out = {};
  for (const [k, row] of db.stores.get("kv").data) out[k] = row.v;
  return out;
}

const PATIENTS = [
  { id: "p1", first_name: "Meera", last_name: "Nair", dob: "1978-04-02", mrn: "MRN-4471" },
  { id: "p2", first_name: "Arun", last_name: "Das", dob: "1990-11-19", mrn: "MRN-9002" }
];

function existingClinic() {
  return {
    entopic_patients: PATIENTS,
    entopic_visit_index: [{ id: "v1", patient_id: "p1", date: "2026-11-02" }],
    entopic_visit_v1: { id: "v1", patient_id: "p1", data: { iop: { od: "18", os: "17" }, final_dx: "Ocular hypertension" } },
    /* Not parseable: a damaged store must move as the same damaged bytes,
       to be caught by the usual corruption path, never "repaired" on the way. */
    entopic_visit_v2: '{"id":"v2","patient_id":"p2","data":{"iop":',
    entopic_premigration_visits_v3: [{ id: "old" }],
    /* Not patient records: stay in localStorage. */
    entopic_users: [{ username: "admin" }],
    entopic_settings: { clinic: "Nair Eye Care" },
    unrelated_key: "left alone"
  };
}

const RECORD_KEYS = ["patients", "visit_index", "visit_v1", "visit_v2", "premigration_visits_v3"];

/* ── 1 · no IndexedDB: nothing changes ───────────────────────────── */

test("without IndexedDB, records stay in localStorage and work exactly as before", async () => {
  const dev = device(existingClinic(), { noIdb: true });
  const ctx = await boot(dev);
  assert.strictEqual(ctx.recordStoreState(), "off");
  assert.strictEqual(ctx.recordStoreReady(), true);
  assert.strictEqual(dev.ls.entopic_records_home, undefined, "no flag: nothing moved");
  assert.strictEqual(ctx.loadPatients().length, 2);
  assert.strictEqual(ctx.savePatients(PATIENTS.slice(0, 1)), true);
  assert.strictEqual(JSON.parse(dev.ls.entopic_patients).length, 1, "written to localStorage as before");
});

/* ── 2 · the one-time copy ───────────────────────────────────────── */

test("the first start copies every patient record byte for byte, and nothing else", async () => {
  const seed = existingClinic();
  const dev = device(seed);
  const before = Object.assign({}, dev.ls);
  const ctx = await boot(dev);

  assert.strictEqual(ctx.recordStoreState(), "open");
  assert.strictEqual(dev.ls.entopic_records_home, "indexeddb");
  const idb = idbRecords(dev);
  assert.deepStrictEqual(Object.keys(idb).sort(), RECORD_KEYS.slice().sort(),
    "exactly the record stores moved: no account, setting or foreign key");
  for (const k of RECORD_KEYS) {
    assert.strictEqual(idb[k], before["entopic_" + k], k + " is identical, character for character");
  }
  assert.ok(ctx._audits.some((a) => a.a === "record_store_moved"), "the move is in the audit trail");
  assert.strictEqual(ctx.opened.migrated, RECORD_KEYS.length);
});

test("the old copies are KEPT for the rest of the first session", async () => {
  const dev = device(existingClinic());
  const before = Object.assign({}, dev.ls);
  await boot(dev);
  for (const k of RECORD_KEYS) {
    assert.strictEqual(dev.ls["entopic_" + k], before["entopic_" + k], k + " still in localStorage");
  }
  assert.strictEqual(dev.ls.entopic_users, before.entopic_users);
  assert.strictEqual(dev.ls.unrelated_key, "left alone");
});

test("after the move the app reads the same records it read before", async () => {
  const dev = device(existingClinic());
  const ctx = await boot(dev);
  assert.deepStrictEqual(JSON.parse(JSON.stringify(ctx.loadPatients())), PATIENTS);
  assert.strictEqual(ctx.loadStore("visit_v1", null).data.final_dx, "Ocular hypertension");
  /* The damaged store is reported as damaged, exactly as it was in localStorage. */
  assert.strictEqual(ctx.loadStore("visit_v2", "FALLBACK"), "FALLBACK");
  assert.strictEqual(ctx.storageIsCorrupt("visit_v2"), true);
});

test("a copy that does not read back identically is thrown away and the device stays as it was", async () => {
  const dev = device(existingClinic());
  const before = Object.assign({}, dev.ls);
  /* The database hands back something other than what was written. */
  dev.idb._control.tamperRead = (store, row) => (row.k === "visit_v1" ? Object.assign(row, { v: row.v.replace("18", "81") }) : row);
  const ctx = await boot(dev);

  assert.strictEqual(ctx.recordStoreState(), "off", "did not switch over");
  assert.strictEqual(dev.ls.entopic_records_home, undefined, "no flag set");
  assert.deepStrictEqual(idbRecords(dev), {}, "the bad copy was cleared");
  assert.deepStrictEqual(Object.assign({}, dev.ls), before, "localStorage untouched");
  assert.match(ctx.recordStoreInfo().reason, /did not read back identically/);
  /* The clinic keeps working on localStorage. */
  assert.strictEqual(ctx.savePatients(PATIENTS), true);
  assert.ok(dev.ls.entopic_patients.includes("Meera"));
});

test("a copy whose transaction fails part-way leaves nothing behind", async () => {
  const dev = device(existingClinic());
  const before = Object.assign({}, dev.ls);
  let n = 0;
  dev.idb._control.failTx = () => (++n === 1 ? "QuotaExceededError" : null);
  const ctx = await boot(dev);
  assert.strictEqual(ctx.recordStoreState(), "off");
  assert.deepStrictEqual(idbRecords(dev), {});
  assert.deepStrictEqual(Object.assign({}, dev.ls), before);
  assert.strictEqual(ctx.loadPatients().length, 2);
});

test("a new device with no records starts on IndexedDB straight away", async () => {
  const dev = device({ entopic_users: [{ username: "admin" }] });
  const ctx = await boot(dev);
  assert.strictEqual(ctx.recordStoreState(), "open");
  assert.strictEqual(ctx.savePatients(PATIENTS), true);
  assert.strictEqual(await ctx.storeRawFlush(), true);
  assert.ok(idbRecords(dev).patients.includes("Meera"));
  assert.strictEqual(dev.ls.entopic_patients, undefined, "never written to localStorage");
});

/* ── 3 · reading and writing after the move ──────────────────────── */

test("every read is a fresh copy, so no caller shares another caller's array", async () => {
  const ctx = await boot(device(existingClinic()));
  const a = ctx.loadPatients(), b = ctx.loadPatients();
  assert.notStrictEqual(a, b);
  a[0].first_name = "CHANGED";
  assert.strictEqual(ctx.loadPatients()[0].first_name, "Meera");
});

test("a save is visible at once and reaches IndexedDB, not localStorage", async () => {
  const dev = device(existingClinic());
  const ctx = await boot(dev);
  const oldLs = dev.ls.entopic_patients;
  const next = PATIENTS.concat([{ id: "p3", first_name: "Kavya", last_name: "Iyer" }]);
  assert.strictEqual(ctx.savePatients(next), true);
  assert.strictEqual(ctx.loadPatients().length, 3, "readable immediately");
  assert.strictEqual(await ctx.storeRawFlush(), true);
  assert.strictEqual(JSON.parse(idbRecords(dev).patients).length, 3, "on disk in IndexedDB");
  assert.strictEqual(dev.ls.entopic_patients, oldLs, "the old copy was not written to");
});

test("many saves in one moment are written in one transaction", async () => {
  const dev = device(existingClinic());
  const ctx = await boot(dev);
  const before = dev.idb._control.txCount;
  for (let i = 0; i < 200; i++) ctx.saveStore("visit_x" + i, { id: "x" + i, patient_id: "p1" });
  await ctx.storeRawFlush();
  assert.strictEqual(dev.idb._control.txCount - before, 1);
  assert.strictEqual(Object.keys(idbRecords(dev)).filter((k) => k.startsWith("visit_x")).length, 200);
});

test("A WRITE INDEXEDDB REFUSES IS UNDONE IN MEMORY AND RAISES THE RED BANNER", async () => {
  /* Memory must never claim what the disk does not hold: the clinician
     would see the record, close the browser, and lose it. */
  const dev = device(existingClinic());
  const ctx = await boot(dev);
  dev.idb._control.failTx = () => "QuotaExceededError";
  ctx.savePatients(PATIENTS.slice(0, 1));
  assert.strictEqual(ctx.loadPatients().length, 1, "optimistic until the disk answers");
  assert.strictEqual(await ctx.storeRawFlush(), false);
  assert.strictEqual(ctx.loadPatients().length, 2, "back to what is actually stored");
  const failed = ctx._events.filter((e) => e[0] === "storage:write-failed");
  assert.strictEqual(failed.length, 1);
  assert.strictEqual(failed[0][1].reason, "quota");
  assert.ok(ctx.storageWriteFailure(), "the failure state stays set");

  /* Once the disk accepts writes again, the state clears. */
  dev.idb._control.failTx = null;
  ctx.savePatients(PATIENTS.slice(0, 1));
  assert.strictEqual(await ctx.storeRawFlush(), true);
  assert.strictEqual(ctx.storageWriteFailure(), null);
  assert.strictEqual(JSON.parse(idbRecords(dev).patients).length, 1);
});

test("a failed write does not undo a newer write made while it was in flight", async () => {
  const dev = device(existingClinic());
  const ctx = await boot(dev);
  let n = 0;
  dev.idb._control.failTx = () => (++n === 1 ? "UnknownError" : null);
  ctx.saveStore("visit_v1", { id: "v1", note: "first" });
  const first = ctx.storeRawFlush();          /* in flight, will fail */
  ctx.saveStore("visit_v1", { id: "v1", note: "second" });
  await first;
  assert.strictEqual(ctx.loadStore("visit_v1", null).note, "second");
  assert.strictEqual(await ctx.storeRawFlush(), true);
  assert.strictEqual(JSON.parse(idbRecords(dev).visit_v1).note, "second");
});

test("deleting a record removes it from IndexedDB", async () => {
  const dev = device(existingClinic());
  const ctx = await boot(dev);
  ctx.removeStore("visit_v1");
  assert.strictEqual(ctx.loadStore("visit_v1", null), null);
  await ctx.storeRawFlush();
  assert.strictEqual(idbRecords(dev).visit_v1, undefined);
});

test("stores are listed once each, never the stale localStorage copies as well", async () => {
  const dev = device(existingClinic());
  const ctx = await boot(dev);
  const keys = ctx.storeRawKeys();
  for (const k of RECORD_KEYS) assert.strictEqual(keys.filter((x) => x === k).length, 1, k);
  assert.ok(keys.includes("users") && keys.includes("settings"));
});

/* ── 4 · the next start ──────────────────────────────────────────── */

test("the next start removes the old copies, once the device has run on IndexedDB", async () => {
  const dev = device(existingClinic());
  const ctx1 = await boot(dev);
  ctx1.savePatients(PATIENTS.concat([{ id: "p3", first_name: "Kavya" }]));
  await ctx1.storeRawFlush();

  const ctx2 = await boot(dev);
  for (const k of RECORD_KEYS) assert.strictEqual(dev.ls["entopic_" + k], undefined, k + " removed from localStorage");
  assert.ok(dev.ls.entopic_users, "accounts stay");
  assert.strictEqual(ctx2.loadPatients().length, 3, "the newer record is the one kept");
  assert.strictEqual(ctx2.recordStoreInfo().leftovers.dropped, RECORD_KEYS.length);
});

test("work an older tab saved to the old place after the move is taken in, not lost", async () => {
  /* During an update, a tab still running the previous version keeps writing
     to localStorage. */
  const dev = device(existingClinic());
  await boot(dev);
  const newer = PATIENTS.concat([{ id: "p9", first_name: "Saved", last_name: "ByOldTab" }]);
  dev.ls.entopic_patients = JSON.stringify(newer);

  const ctx2 = await boot(dev);
  assert.strictEqual(ctx2.loadPatients().length, 3, "the old tab's patient is there");
  assert.strictEqual(dev.ls.entopic_patients, undefined);
  assert.ok(ctx2._audits.some((a) => a.a === "record_store_adopted"));
});

test("when both places changed, the old copy is KEPT and reported, never deleted", async () => {
  const dev = device(existingClinic());
  const ctx1 = await boot(dev);
  ctx1.savePatients(PATIENTS.concat([{ id: "pN", first_name: "New" }]));
  await ctx1.storeRawFlush();
  const oldTab = JSON.stringify(PATIENTS.concat([{ id: "pO", first_name: "Old" }]));
  dev.ls.entopic_patients = oldTab;

  const ctx2 = await boot(dev);
  assert.strictEqual(ctx2.loadPatients()[2].first_name, "New", "this version's record is current");
  assert.strictEqual(dev.ls.entopic_patients, oldTab, "the other one is left exactly where it was");
  assert.ok(ctx2._audits.some((a) => a.a === "record_store_conflict"));
  /* ...and on every start after that, still kept. */
  await boot(dev);
  assert.strictEqual(dev.ls.entopic_patients, oldTab);
});

/* ── 5 · start-up must not read or write early ───────────────────── */

test("WHILE THE RECORDS ARE OPENING, READS SAY 'NOTHING YET' AND SAVES ARE REFUSED", async () => {
  /* The danger: a screen reads [] before IndexedDB answers and a save writes
     [] over the clinic. */
  const dev = device(existingClinic());
  await boot(dev);                       /* moved */
  const ctx = page(dev);                 /* next page load, not opened yet */
  assert.strictEqual(ctx.recordStoreState(), "opening");
  assert.strictEqual(ctx.recordStoreReady(), false);
  assert.strictEqual(ctx.loadStore("patients", "NOT-YET"), "NOT-YET");
  assert.strictEqual(ctx.savePatients([]), false, "an empty list cannot be saved over the records");
  assert.ok(ctx._events.some((e) => e[0] === "storage:write-failed" && e[1].reason === "records-unavailable"));

  await ctx.recordStoreOpen();
  assert.strictEqual(ctx.loadPatients().length, 2, "the real records, untouched");
});

test("code waiting for the records runs after they open, in order", async () => {
  const dev = device(existingClinic());
  const ctx = page(dev);
  const seen = [];
  ctx.recordStoreWhenReady(() => seen.push("a:" + ctx.loadPatients().length));
  ctx.recordStoreWhenReady(() => seen.push("b"));
  assert.deepStrictEqual(seen, [], "registering does not start anything");
  await ctx.recordStoreOpen();
  assert.deepStrictEqual(seen, ["a:2", "b"]);
});

test("records that moved but cannot be opened are refused loudly, not shown as empty", async () => {
  const dev = device(existingClinic());
  await boot(dev);
  dev.idb._control.failOpen = "UnknownError";
  const ctx = await boot(dev);
  assert.strictEqual(ctx.recordStoreState(), "unavailable");
  assert.strictEqual(ctx.recordStoreReady(), false);
  assert.ok(ctx._events.some((e) => e[0] === "records:unavailable"));
  assert.strictEqual(ctx.loadStore("patients", "NONE"), "NONE");
  assert.strictEqual(ctx.savePatients([]), false);
  assert.ok(idbRecords(dev).patients.includes("Meera"), "the records are still there");
});

test("if IndexedDB cannot open on a device that never moved, it simply stays on localStorage", async () => {
  const dev = device(existingClinic());
  dev.idb._control.failOpen = "UnknownError";
  const ctx = await boot(dev);
  assert.strictEqual(ctx.recordStoreState(), "off");
  assert.strictEqual(ctx.loadPatients().length, 2);
  assert.strictEqual(ctx.savePatients(PATIENTS), true);
});

test("a record database the browser deleted is restored from the safety mirror", async () => {
  const dev = device(existingClinic());
  await boot(dev);
  await boot(dev);                                   /* old copies gone */
  dev.idb._control.databases.delete("entopic_records");
  const mirror = { patients: { json: JSON.stringify(PATIENTS) },
                   visit_v1: { json: JSON.stringify({ id: "v1" }) },
                   users: { json: "[]" } };
  const ctx = await boot(dev, { mirror });
  assert.strictEqual(ctx.recordStoreState(), "open");
  assert.strictEqual(ctx.loadPatients().length, 2);
  assert.deepStrictEqual(Object.keys(idbRecords(dev)).sort(), ["patients", "visit_v1"]);
  assert.ok(ctx._audits.some((a) => a.a === "record_store_recovered"));
});

test("a deleted record database with no mirror is reported as damage, and saving is blocked", async () => {
  const dev = device(existingClinic());
  await boot(dev);
  await boot(dev);
  dev.idb._control.databases.delete("entopic_records");
  const ctx = await boot(dev);
  assert.strictEqual(ctx.storageIsCorrupt("patients"), true);
  assert.strictEqual(ctx.savePatients([]), false, "an empty clinic cannot be saved as if it were real");
});

/* ── 6 · encryption over the new store ───────────────────────────── */

test("turning encryption on encrypts the records in IndexedDB, and off decrypts them", async () => {
  const PASS = "correct horse battery staple";
  const dev = device(existingClinic());
  await boot(dev, { vault: true });
  const ctx = await boot(dev, { vault: true });      /* plaintext leftovers gone */
  await ctx.vaultEnable(PASS);
  await ctx.vaultFlush();

  const idb = idbRecords(dev);
  assert.ok(!/Meera|MRN-4471|1978-04-02/.test(idb.patients), "no identifiers in IndexedDB");
  assert.strictEqual(ctx.vaultIsEnvelope(JSON.parse(idb.patients)), true);
  assert.ok(!/Ocular hypertension/.test(idb.visit_v1), "per-visit records encrypted too");
  const everywhere = Object.values(dev.ls).join("\n");
  assert.ok(!/Meera|Ocular hypertension/.test(everywhere), "and nothing readable left in localStorage");
  assert.strictEqual(ctx.loadPatients()[0].first_name, "Meera", "still readable to the clinician");

  /* A fresh page load: locked until unlocked, then the same records. */
  const ctx2 = await boot(dev, { vault: true });
  assert.strictEqual(ctx2.loadPatients().length, 0, "locked: nothing shown");
  await ctx2.vaultUnlock(PASS);
  assert.strictEqual(ctx2.loadPatients().length, 2);

  await ctx2.vaultDisable(PASS);
  await ctx2.storeRawFlush();
  assert.ok(idbRecords(dev).patients.includes("Meera"), "decrypted back in place");
});

test("an already-encrypted device moves its ciphertext unchanged", async () => {
  const PASS = "correct horse battery staple";
  const dev = device(existingClinic(), { noIdb: true });
  const old = await boot(dev, { vault: true });
  await old.vaultEnable(PASS);
  await old.vaultFlush();
  const cipher = dev.ls.entopic_patients;

  dev.idb = createFakeIndexedDB();                  /* the browser now offers IndexedDB */
  const ctx = await boot(dev, { vault: true });
  assert.strictEqual(idbRecords(dev).patients, cipher, "same ciphertext, byte for byte");
  await ctx.vaultUnlock(PASS);
  assert.strictEqual(ctx.loadPatients()[1].first_name, "Arun");
});

/* ── 7 · other tabs ──────────────────────────────────────────────── */

test("a save in one tab reaches another open tab", async () => {
  const dev = device(existingClinic());
  await boot(dev);
  const a = await boot(dev, { broadcast: true });
  const b = await boot(dev, { broadcast: true });
  try {
    a.savePatients(PATIENTS.concat([{ id: "p3", first_name: "FromTabA" }]));
    await a.storeRawFlush();
    for (let i = 0; i < 50 && b.loadPatients().length !== 3; i++) await new Promise((r) => setTimeout(r, 5));
    assert.strictEqual(b.loadPatients().length, 3);
  } finally { a.close(); b.close(); }
});

/* ── 8 · the reason for all of this: size ────────────────────────── */

test("A CLINIC FAR PAST THE OLD CEILING SAVES, MOVES AND READS BACK COMPLETE", async () => {
  /* localStorage held about 9 MB (~3,000 patients / 9,000 visits). Give this
     device a 5 MB localStorage and write 10,000 patients and 30,000 visits. */
  const N_P = 10000, N_V = 30000;
  const patients = [];
  for (let i = 0; i < N_P; i++) {
    patients.push({ id: "p" + i, first_name: "First" + i, last_name: "Last" + i,
                    dob: "1980-01-01", mrn: "MRN-" + i, phone: "98" + String(i).padStart(8, "0") });
  }
  const index = [];
  const dev = device({ entopic_users: [{ username: "admin" }] }, { budget: 5 * 1024 * 1024 });
  const ctx = await boot(dev);
  assert.strictEqual(ctx.savePatients(patients), true);
  for (let v = 0; v < N_V; v++) {
    const rec = { id: "v" + v, patient_id: "p" + (v % N_P), date: "2026-01-01",
                  data: { iop: { od: "16", os: "17" }, va: { od: "6/6", os: "6/9" },
                          final_dx: "Refractive error", notes: "Routine review. Anterior segment quiet, fundus healthy, no change from last visit; continue current spectacles and review in twelve months." } };
    index.push({ id: rec.id, patient_id: rec.patient_id, date: rec.date });
    assert.notStrictEqual(ctx.saveStore("visit_v" + v, rec), false);
  }
  ctx.saveStore("visit_index", index);
  assert.strictEqual(await ctx.storeRawFlush(), true, "every write reached the disk");

  const chars = Object.values(idbRecords(dev)).reduce((n, s) => n + s.length, 0);
  assert.ok(chars > 9 * 1024 * 1024, "well past the old ceiling (" + Math.round(chars / 1048576) + " M characters)");
  assert.strictEqual(ctx.storageWriteFailure(), null);

  /* Next page load reads all of it back. */
  const t0 = Date.now();
  const ctx2 = await boot(dev);
  const openMs = Date.now() - t0;
  assert.strictEqual(ctx2.loadPatients().length, N_P);
  assert.strictEqual(ctx2.loadStore("visit_index", []).length, N_V);
  assert.strictEqual(ctx2.loadStore("visit_v29999", null).patient_id, "p" + (29999 % N_P));
  assert.ok(openMs < 20000, "opened in " + openMs + " ms");
});

test("the same clinic on a device that already HAD it in localStorage moves intact", async () => {
  /* As big as localStorage could hold: just under the ceiling. */
  const seed = { entopic_users: [{ username: "admin" }] };
  const patients = [];
  for (let i = 0; i < 3000; i++) patients.push({ id: "p" + i, first_name: "F" + i, last_name: "L" + i, mrn: "M" + i });
  seed.entopic_patients = patients;
  const index = [];
  for (let v = 0; v < 9000; v++) {
    seed["entopic_visit_v" + v] = { id: "v" + v, patient_id: "p" + (v % 3000), data: { iop: { od: "15" }, final_dx: "Myopia" } };
    index.push({ id: "v" + v, patient_id: "p" + (v % 3000) });
  }
  seed.entopic_visit_index = index;
  const dev = device(seed);
  const before = Object.assign({}, dev.ls);
  const ctx = await boot(dev);
  assert.strictEqual(ctx.recordStoreState(), "open");
  const idb = idbRecords(dev);
  assert.strictEqual(Object.keys(idb).length, 9002);
  for (const full of Object.keys(before)) {
    if (full === "entopic_users") continue;
    assert.strictEqual(idb[full.slice(8)], before[full], full);
  }
  assert.strictEqual(ctx.loadPatients().length, 3000);
});
