/* ═══════════════════════════════════════════════════════════════ */
/* CLOUD SYNC — pure-logic unit tests                              */
/* The network paths (auth, REST push/pull, realtime WS) require a   */
/* browser + live Supabase and are covered by the manual runbook     */
/* (docs/CLOUD_SETUP.md) and server-side RLS proof. Here we pin the   */
/* offline-testable logic that governs data correctness:             */
/*   - last-writer-wins merge                                        */
/*   - the open exam visit is never clobbered by a remote change     */
/*   - the outbox only queues clinic data, and never while applying  */
/*     remote changes (no echo loop)                                 */
/*   - status/gating reflect config + session state                 */
/* cloud-sync.js is loaded in a sandbox with minimal browser stubs.  */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const REPO = path.resolve(__dirname, "..");

function makeSandbox(opts) {
  opts = opts || {};
  const store = new Map();
  const patients = opts.patients || [];
  const visits = opts.visits || [];
  const sandbox = {
    console: { log() {}, warn() {}, error() {} },
    setTimeout: (f)=>{ if(typeof f==="function") setImmediate(f); return 0; }, clearTimeout: () => {}, setInterval: () => 0, clearInterval: () => {}, setImmediate: (f)=>setImmediate(f),
    Date, JSON, Set, Math, String, Number, encodeURIComponent, Promise, Array, Object, isNaN, parseInt,
    /* PHI gate stubs: armed + a passthrough "encrypt" so drain proceeds and the
       stamp/metadata under test is still inspectable. Real encryption is
       covered by tests/cloud-phi.test.js. */
    phiArmed: () => true,
    phiEncrypt: (o) => Promise.resolve({ __phi: "entopic-phi-aesgcm256-v1", iv: "00", ct: "stub" }),
    phiIsEnvelope: (x) => !!(x && x.__phi),
    phiDecrypt: (x) => Promise.resolve(x),
    phiConsentGiven: () => true, phiKeyReady: () => true,
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k)
    },
    /* in-memory clinic store the sync layer reads/writes */
    _patients: patients, _visits: visits,
    loadPatients: function () { return sandbox._patients; },
    savePatients: function (a) { sandbox._patients = a; },
    loadVisits: function () { return sandbox._visits; },
    saveVisits: function (a) { sandbox._visits = a; },
    CLOUD_CONFIG: opts.config || { enabled: true, url: "https://x.supabase.co", anonKey: "k" },
    /* fetch stub: presence makes cloudEnabled() true; never actually called
       in these pure-logic tests (no drain/pull is triggered). */
    fetch: function () { return { then: function () { return { catch: function () {} }; } }; },
    document: { getElementById: () => null }
  };
  if ("CV" in opts) sandbox.CV = opts.CV;
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(REPO, "js", "cloud-sync.js"), "utf8"), sandbox, { filename: "cloud-sync.js" });
  /* The replication half was split out of cloud-sync.js; both are needed. */
  vm.runInContext(fs.readFileSync(path.join(REPO, "js", "cloud-replication.js"), "utf8"), sandbox, { filename: "cloud-replication.js" });
  return sandbox;
}

test("cloud-sync loads in a bare environment and defines its API", () => {
  const sb = makeSandbox();
  for (const fn of ["cloudMergeRows", "cloudEnqueue", "cloudStatus", "cloudEnabled", "cloudSignedIn"]) {
    assert.strictEqual(typeof sb[fn], "function", fn + " defined");
  }
});

test("merge adds a new remote patient", () => {
  const sb = makeSandbox();
  const n = sb.cloudMergeRows("patients", [{ id: "p1", data: { id: "p1", first_name: "Asha" }, updated_at: "2026-07-05T10:00:00Z" }]);
  assert.strictEqual(n, 1);
  assert.strictEqual(sb._patients.length, 1);
  assert.strictEqual(sb._patients[0].first_name, "Asha");
});

test("last-writer-wins: newer remote replaces, older is ignored", () => {
  const sb = makeSandbox({ patients: [{ id: "p1", first_name: "Old", _cloud_updated: "2026-07-05T10:00:00Z" }] });
  /* older timestamp → ignored */
  let n = sb.cloudMergeRows("patients", [{ id: "p1", data: { id: "p1", first_name: "Older" }, updated_at: "2026-07-05T09:00:00Z" }]);
  assert.strictEqual(n, 0, "older change ignored");
  assert.strictEqual(sb._patients[0].first_name, "Old");
  /* newer timestamp → applied */
  n = sb.cloudMergeRows("patients", [{ id: "p1", data: { id: "p1", first_name: "Newer" }, updated_at: "2026-07-05T11:00:00Z" }]);
  assert.strictEqual(n, 1, "newer change applied");
  assert.strictEqual(sb._patients[0].first_name, "Newer");
});

test("the visit open in the current exam is never clobbered by a remote change", () => {
  const sb = makeSandbox({ CV: "v1", visits: [{ id: "v1", patient_id: "p1", note: "local-edits" }] });
  const n = sb.cloudMergeRows("visits", [{ id: "v1", data: { id: "v1", patient_id: "p1", note: "remote-overwrite" }, updated_at: "2999-01-01T00:00:00Z" }]);
  assert.strictEqual(n, 0, "open visit protected even against a far-future remote timestamp");
  assert.strictEqual(sb._visits[0].note, "local-edits");
});

test("a different (not-open) visit still merges normally", () => {
  const sb = makeSandbox({ CV: "v1", visits: [{ id: "v1", note: "open" }] });
  const n = sb.cloudMergeRows("visits", [{ id: "v2", data: { id: "v2", note: "from other device" }, updated_at: "2026-07-05T10:00:00Z" }]);
  assert.strictEqual(n, 1);
  assert.ok(sb._visits.some((v) => v.id === "v2"));
});

test("enqueue only flags clinic data, and never while applying remote changes", () => {
  const sb = makeSandbox();
  sb.cloudEnqueue("apikey"); /* not clinic data */
  sb.cloudEnqueue("settings"); /* not synced */
  assert.ok(!sb.CLOUD.dirty.patients && !sb.CLOUD.dirty.visits);
  sb.cloudEnqueue("patients");
  assert.strictEqual(sb.CLOUD.dirty.patients, true);
  /* while suppressed (applying a remote change) enqueue is a no-op → no echo loop */
  sb.CLOUD.dirty.visits = false;
  sb.CLOUD._suppress = true;
  sb.cloudEnqueue("visits");
  assert.ok(!sb.CLOUD.dirty.visits, "suppressed enqueue does not re-queue a remote change");
});

test("disabled config → sync fully dormant", () => {
  const sb = makeSandbox({ config: { enabled: false } });
  assert.strictEqual(sb.cloudEnabled(), false);
  assert.strictEqual(sb.cloudStatus().state, "disabled");
  sb.cloudEnqueue("patients");
  assert.ok(!sb.CLOUD.dirty.patients, "disabled → nothing queued");
});

test("drain pushes each record's OWN stamp — never 'now' for untouched records", async () => {
  /* If drain stamped every record with the current time, any save on one
     device would make ALL its records look "newest" and silently overwrite
     other devices' unpushed edits (LWW data loss). Drain is now async
     (records are encrypted before send), so we await a couple of microtasks
     for the encrypt→POST chain to run. */
  const calls = [];
  const sb = makeSandbox({
    patients: [
      { id: "p1", first_name: "A", updated: "2026-07-01T08:00:00.000Z" },
      { id: "p2", first_name: "B", created: "2026-06-01T08:00:00.000Z" }, /* legacy: no updated */
      { id: "p3", first_name: "C" } /* no stamps at all */
    ],
    visits: [
      { id: "v1", patient_id: "p1", updated: "2026-07-02T09:00:00.000Z" },
      { id: "v2", patient_id: "p1", date: "2026-07-03T10:00:00.000Z" } /* legacy: date only */
    ]
  });
  sb.fetch = function (url, opts) {
    calls.push({ url, body: JSON.parse(opts.body) });
    return Promise.resolve({ ok: true, status: 200, headers: { get: () => "application/json" }, json: () => Promise.resolve([]) });
  };
  sb.CLOUD.session = { access_token: "t", refresh_token: "r", user_id: "u", email: "e" };
  sb.CLOUD.clinicId = "c1";
  sb.CLOUD.dirty = { patients: true, visits: true };
  sb.cloudDrain();
  await new Promise((r) => setImmediate(r));
  await new Promise((r) => setImmediate(r));

  const pats = calls.find((c) => c.url.indexOf("/patients") >= 0).body;
  assert.strictEqual(pats[0].updated_at, "2026-07-01T08:00:00.000Z", "uses record.updated");
  assert.strictEqual(pats[1].updated_at, "2026-06-01T08:00:00.000Z", "falls back to created");
  assert.strictEqual(pats[2].updated_at, new Date(0).toISOString(), "stampless legacy record gets epoch (never claims to be newest)");
  /* and the payload is CIPHERTEXT, never the plaintext patient (C-1) */
  assert.ok(pats[0].data && pats[0].data.__phi, "record data is an encryption envelope, not plaintext");
  assert.strictEqual(pats[0].first_name, undefined, "no plaintext PII field on the pushed row");
  const vis = calls.find((c) => c.url.indexOf("/visits") >= 0).body;
  assert.strictEqual(vis[0].updated_at, "2026-07-02T09:00:00.000Z", "visit uses updated");
  assert.strictEqual(vis[1].updated_at, "2026-07-03T10:00:00.000Z", "visit falls back to date");
});

test("delta push: only records changed since their last push are sent (M-3)", async () => {
  const calls = [];
  const sb = makeSandbox({
    patients: [
      { id: "p1", first_name: "A", updated: "2026-07-01T08:00:00.000Z", _cloud_updated: "2026-07-01T08:00:00.000Z" }, /* synced, clean */
      { id: "p2", first_name: "B", updated: "2026-07-02T09:00:00.000Z", _cloud_updated: "2026-07-01T00:00:00.000Z" }, /* edited since push */
      { id: "p3", first_name: "C", updated: "2026-07-03T10:00:00.000Z" }                                             /* never pushed */
    ]
  });
  sb.fetch = function (url, opts) { calls.push({ url, body: JSON.parse(opts.body) }); return Promise.resolve({ ok: true, status: 200, headers: { get: () => "application/json" }, json: () => Promise.resolve([]) }); };
  sb.CLOUD.session = { access_token: "t", user_id: "u", email: "e" };
  sb.CLOUD.clinicId = "c1";
  sb.CLOUD.dirty = { patients: true, visits: false };
  sb.cloudDrain();
  await new Promise((r) => setImmediate(r));
  await new Promise((r) => setImmediate(r));
  const push = calls.find((c) => c.url.indexOf("/patients") >= 0);
  const ids = push.body.map((r) => r.id).sort();
  assert.deepStrictEqual(ids, ["p2", "p3"], "the clean, already-synced record (p1) is NOT re-sent");
  /* after a successful push the touched records are marked synced */
  await new Promise((r) => setImmediate(r));
  const marked = sb._patients.filter((p) => p._cloud_updated === p.updated).map((p) => p.id).sort();
  assert.ok(marked.includes("p2") && marked.includes("p3"), "pushed records are stamped as synced");
});

test("drain pushes NOTHING when PHI is not armed (consent gate, C-2)", async () => {
  const calls = [];
  const sb = makeSandbox({ patients: [{ id: "p1", first_name: "A", updated: "2026-07-01T08:00:00.000Z" }] });
  sb.phiArmed = () => false;               /* no consent / no key */
  sb.fetch = function (url, opts) { calls.push({ url }); return Promise.resolve({ ok: true, status: 200, headers: { get: () => "" }, json: () => Promise.resolve([]) }); };
  sb.CLOUD.session = { access_token: "t", user_id: "u", email: "e" };
  sb.CLOUD.clinicId = "c1";
  sb.CLOUD.dirty = { patients: true, visits: true };
  sb.cloudDrain();
  await new Promise((r) => setImmediate(r));
  assert.strictEqual(calls.length, 0, "no patient/visit POST while PHI sync is off");
  assert.strictEqual(sb.CLOUD.dirty.patients, true, "dirty flag held so it flushes once armed");
});

test("status reflects signed-out and no-clinic states", () => {
  const sb = makeSandbox();
  assert.strictEqual(sb.cloudStatus().state, "signedout");
  sb.CLOUD.session = { access_token: "t", user_id: "u", email: "d@e.f" };
  assert.strictEqual(sb.cloudStatus().state, "noclinic");
  sb.CLOUD.clinicId = "c1";
  assert.ok(["polling", "live"].indexOf(sb.cloudStatus().state) >= 0);
  assert.ok(sb.cloudSignedIn(), "signed in once session + clinic are set");
});


/* ═══════════════════════════════════════════════════════════════ */
/* RECONNECT BACKOFF  (Phase 7, reliability item 12)                */
/*                                                                  */
/* The socket used to reconnect after a FIXED 8 seconds. Every       */
/* device that was connected when the server bounced therefore came  */
/* back in lockstep, eight seconds later, together — a thundering    */
/* herd arriving exactly when the server is least able to take it,   */
/* and a failed attempt re-synchronised the herd for the next round. */
/*                                                                  */
/* None of this can affect a consultation: the socket is a           */
/* convenience and the exam never needs it. It affects whether the   */
/* server survives its own restart.                                  */
/* ═══════════════════════════════════════════════════════════════ */

test("reconnect delay grows and is capped", () => {
  const sb = makeSandbox();
  sb.cloudWsResetBackoff();
  const seen = [];
  for (let i = 0; i < 12; i++) seen.push(sb.cloudWsNextDelay());
  assert.ok(seen.every((d) => d > 0 && isFinite(d)), "every delay must be a real number: " + seen);
  const cap = sb.CLOUD_WS_BACKOFF_MAX * 1.5;   /* ceiling plus the jitter band */
  assert.ok(Math.max(...seen) <= cap,
    "the backoff must be capped — a device that waits an hour never comes back: " + Math.max(...seen));
  /* Growth: the last few are far above the first, even with jitter. */
  assert.ok(seen[10] > seen[0] * 4,
    "the delay must actually back off, not stay flat: " + seen[0] + " -> " + seen[10]);
});

test("two devices do not reconnect at the same moment", () => {
  /* The whole point. With a fixed delay every client returns together. */
  const a = makeSandbox(), b = makeSandbox();
  a.cloudWsResetBackoff(); b.cloudWsResetBackoff();
  let identical = 0;
  for (let i = 0; i < 40; i++) {
    if (a.cloudWsNextDelay() === b.cloudWsNextDelay()) identical++;
    a.cloudWsResetBackoff(); b.cloudWsResetBackoff();
  }
  assert.ok(identical < 8,
    identical + "/40 reconnects landed on the identical millisecond — the jitter is not working");
});

test("a successful connection resets the backoff", () => {
  const sb = makeSandbox();
  sb.cloudWsResetBackoff();
  for (let i = 0; i < 8; i++) sb.cloudWsNextDelay();     /* long outage */
  const longDelay = sb.cloudWsNextDelay();
  sb.cloudWsResetBackoff();                             /* what onopen does */
  const afterReset = sb.cloudWsNextDelay();
  assert.ok(afterReset < longDelay / 4,
    "after a good connection an ordinary blip must reconnect promptly again, not keep the " +
    "outage's delay (" + afterReset + " vs " + longDelay + ")");
});

test("the fixed 8-second reconnect is gone", () => {
  /* Comments are stripped first. The note above cloudConnectRealtime quotes
     the old `setTimeout(cloudConnectRealtime, 8000)` on purpose — explaining
     why a bug was wrong must not be indistinguishable from committing it. */
  const src = fs.readFileSync(path.join(REPO, "js/cloud-sync.js"), "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:])\/\/.*$/gm, "$1");
  assert.ok(!/setTimeout\(cloudConnectRealtime,\s*\d+\)/.test(src),
    "a constant reconnect delay is back in cloud-sync.js — every client will return in lockstep");
  assert.ok(/cloudWsNextDelay\(\)/.test(src), "onclose must use the jittered delay");
});


/* ═══════════════════════════════════════════════════════════════ */
/* THE BADGE MUST NOT SAY "SYNCED" WHILE RECORDS ARE NOT           */
/*                                                                  */
/* Phase 9's offline-UI audit names this the high-priority clinical */
/* safety question: can a clinician believe their data is safely    */
/* synchronised when it is not?                                     */
/*                                                                  */
/* It could. Measured in a browser: with the socket up and PHI      */
/* armed, the badge read                                            */
/*                                                                  */
/*   "Live sync (encrypted) · last 09:13:38"                        */
/*                                                                  */
/* while one patient and one visit were demonstrably unsent. The    */
/* "last <time>" made it worse by implying both recency AND         */
/* completeness. A clinician closing their laptop on that badge     */
/* would reasonably believe the day's work was off the device.      */
/*                                                                  */
/* A live socket is not an empty outbox. Pushes are debounced, can  */
/* fail against the server, and are skipped entirely while signed   */
/* out or offline — in every case wsOk stays true and the records    */
/* simply wait.                                                     */
/* ═══════════════════════════════════════════════════════════════ */

function syncedSandbox(opts) {
  const sb = makeSandbox(opts);
  sb.CLOUD.session = { access_token: "t", user_id: "u", email: "dr@clinic.test" };
  sb.CLOUD.clinicId = "c1";
  sb.CLOUD.wsOk = true;
  sb.cloudEnabled = () => true;
  sb.phiConsentGiven = () => true;
  sb.phiKeyReady = () => true;
  return sb;
}

const STAMP = "2026-08-08T10:00:00.000Z";

test("a record that has never been pushed is reported as NOT sent", () => {
  const sb = syncedSandbox({
    patients: [{ id: "p1", first_name: "Ann", updated: STAMP }],   /* no _cloud_updated */
    visits: []
  });
  const s = sb.cloudStatus();
  assert.ok(s.pending > 0,
    "the status reported nothing pending while a record had never been pushed");
  assert.ok(/NOT yet sent/i.test(s.label),
    "the label must say plainly that records have not been sent: " + s.label);
  assert.notStrictEqual(s.state, "live",
    "state must not read as a clean 'live' while records are outstanding");
});

test("a fully synced clinic reads as live, with no warning", () => {
  /* The other half. A badge that always warns is a badge nobody reads, and it
     would make the warning above worthless. */
  const sb = syncedSandbox({
    patients: [{ id: "p1", first_name: "Ann", updated: STAMP, _cloud_updated: STAMP }],
    visits: [{ id: "v1", patient_id: "p1", updated: STAMP, _cloud_updated: STAMP, data: {} }]
  });
  const s = sb.cloudStatus();
  assert.strictEqual(s.pending, 0, "a fully synced clinic reported pending records");
  assert.strictEqual(s.state, "live");
  assert.ok(!/NOT yet sent/i.test(s.label), "spurious warning on a synced clinic: " + s.label);
});

test("editing a synced record makes it pending again immediately", () => {
  /* The realistic case: the clinician types, so `updated` moves past
     `_cloud_updated` and the record is outstanding until the next drain. */
  const sb = syncedSandbox({
    patients: [{ id: "p1", first_name: "Ann", updated: STAMP, _cloud_updated: STAMP }],
    visits: [{ id: "v1", patient_id: "p1", updated: STAMP, _cloud_updated: STAMP, data: {} }]
  });
  assert.strictEqual(sb.cloudStatus().pending, 0, "setup: starts clean");

  const vs = sb.loadVisits();
  vs[0].updated = "2026-08-08T11:00:00.000Z";
  sb.saveVisits(vs);

  const s = sb.cloudStatus();
  assert.strictEqual(s.pending, 1, "an edited record was not counted as outstanding");
  assert.strictEqual(s.state, "pending");
});

test("the pending count uses the SAME test the push path uses", () => {
  /* Two different notions of "outstanding" would mean the badge and the outbox
     could disagree about whether patient data is safe. There must be one. */
  const src = fs.readFileSync(path.join(REPO, "js/cloud-sync.js"), "utf8");
  const fn = /function cloudPendingCount\(\)[\s\S]*?\n}/.exec(src);
  assert.ok(fn, "cloudPendingCount not found");
  assert.ok(/cloudIsDirtyRecord/.test(fn[0]),
    "the badge must count with cloudIsDirtyRecord — the same predicate the drain " +
    "uses — or the number shown can disagree with what is actually queued");
});

test("an unreadable store makes the badge cautious, never crashes it", () => {
  const sb = syncedSandbox({ patients: [], visits: [] });
  sb.loadPatients = () => { throw new Error("store damaged"); };
  let s;
  assert.doesNotThrow(() => { s = sb.cloudStatus(); },
    "a damaged store must not break the status badge");
  assert.strictEqual(s.pending, 0, "unknown must not be reported as a positive count");
});

test("starting sync repeatedly keeps ONE live socket, and a replaced socket never reconnects", () => {
  /* Each cloudStart() (boot, network back, unlock, join…) used to open a new
     socket; every superseded one kept a close handler that scheduled its own
     reconnect, so connections multiplied through the day. */
  const sb = makeSandbox();
  const made = [];
  sb.WebSocket = function () { this.readyState = 0; this.sent = []; made.push(this); };
  sb.WebSocket.prototype.send = function (m) { this.sent.push(m); };
  sb.WebSocket.prototype.close = function () { this.readyState = 3; if (this.onclose) this.onclose(); };
  let reconnects = 0;
  sb.setTimeout = () => { reconnects++; return 0; };
  vm.runInContext(`CLOUD.session = { access_token: "t", refresh_token: "r" }; CLOUD.clinicId = "c1";`, sb);

  for (let i = 0; i < 5; i++) vm.runInContext("cloudConnectRealtime()", sb);
  assert.strictEqual(made.length, 1, "five starts while connecting must not open five sockets");

  made[0].readyState = 1;
  vm.runInContext("cloudConnectRealtime()", sb);
  assert.strictEqual(made.length, 1, "an open socket is reused");

  made[0].readyState = 3; made[0].onclose();             /* the network drops */
  assert.strictEqual(reconnects, 1, "one reconnect is scheduled");
  vm.runInContext("cloudConnectRealtime()", sb);          /* and runs */
  assert.strictEqual(made.length, 2);
  made[0].onclose();                                      /* a late close from the dead socket */
  assert.strictEqual(reconnects, 1, "a replaced socket must not schedule another reconnect");

  vm.runInContext("cloudStop()", sb);
  assert.strictEqual(reconnects, 1, "stopping sync must not reconnect");
});

/* v1.14.1: an expired sign-in is renewed with the public key as the bearer
   (as supabase-js does), not with the token that has just run out. */
test("an expired sign-in is renewed once, with the public key, then the call is repeated", async () => {
  const s = makeSandbox();
  const seen = [];
  s.fetch = function (url, o) {
    seen.push({ url, auth: o.headers.Authorization });
    const refresh = /grant_type=refresh_token/.test(url);
    const status = refresh ? 200 : (seen.length === 1 ? 401 : 200);
    const body = refresh ? { access_token: "new-at", refresh_token: "new-rt" } : [{ ok: 1 }];
    return Promise.resolve({ status, ok: status < 300, headers: { get: (h) => (h === "content-type" ? "application/json" : null) }, json: () => Promise.resolve(body) });
  };
  vm.runInContext('CLOUD.session = { access_token: "old-at", refresh_token: "rt", user_id: "u" }; cloudSaveState = function () {};', s);
  const out = await new Promise((r) => vm.runInContext("cloudApi", s)("/rest/v1/clinics", {}, (e, d) => r({ e, d })));
  assert.strictEqual(out.e, null);
  assert.deepStrictEqual(seen.map((x) => x.auth), ["Bearer old-at", "Bearer k", "Bearer new-at"]);
  assert.strictEqual(vm.runInContext("CLOUD.session.refresh_token", s), "new-rt");
});


/* ── Decision 37, fix 4: two devices change one patient's orders offline ── */
function orderOf(id, extra) {
  return Object.assign({ id, created_at: "2026-12-20T09:00:00Z", status: "ordered", reviewed_at: "",
    items: [{ code: "OCT", eye: "OU", status: "ordered", result: {} }] }, extra || {});
}
const synced = (orders) => ({ id: "p1", first_name: "Asha", orders,
  updated: "2026-12-20T09:00:00Z", _cloud_updated: "2026-12-20T09:00:01Z", _cloud_local: "2026-12-20T09:00:00Z" });

test("decision 37: orders raised on two offline devices are both kept, none doubled", () => {
  const sb = makeSandbox({ patients: [synced([orderOf("o1")])] });
  /* this device, offline: raised o2 */
  const mine = sb._patients[0];
  mine.orders.push(orderOf("o2", { updated_at: "2026-12-21T10:00:00Z" })); mine.updated = "2026-12-21T10:00:00Z";
  /* the other device, offline: raised o3, then synced first */
  const theirs = { id: "p1", first_name: "Asha", updated: "2026-12-21T11:00:00Z",
    orders: [orderOf("o1"), orderOf("o3", { updated_at: "2026-12-21T11:00:00Z" })] };
  const n = sb.cloudMergeRows("patients", [{ id: "p1", data: theirs, updated_at: "2026-12-21T11:00:05Z" }]);
  assert.strictEqual(n, 1);
  assert.deepStrictEqual([...sb._patients[0].orders].map((o) => o.id).sort(), ["o1", "o2", "o3"]);
  assert.deepStrictEqual([...sb.cloudConflicts()], [], "orders alone are not a conflict");
  assert.ok(sb.cloudIsDirtyRecord(sb._patients[0]), "the merged record is pushed back");
});

test("decision 37: one order edited on both devices keeps the result and the review", () => {
  const sb = makeSandbox({ patients: [synced([orderOf("o1")])] });
  const mine = sb._patients[0];
  /* this device: the technician recorded the OCT result */
  mine.orders[0] = orderOf("o1", { updated_at: "2026-12-21T10:00:00Z", status: "completed",
    items: [{ code: "OCT", eye: "OU", status: "completed", result: { cmt: 250 }, performed_at: "2026-12-21T10:00:00Z" }] });
  mine.updated = "2026-12-21T10:00:00Z";
  /* the other device: the clinician added a note to the same order, later */
  const theirs = { id: "p1", first_name: "Asha", updated: "2026-12-21T11:00:00Z",
    orders: [orderOf("o1", { updated_at: "2026-12-21T11:00:00Z", note: "please do macula cube" })] };
  sb.cloudMergeRows("patients", [{ id: "p1", data: theirs, updated_at: "2026-12-21T11:00:05Z" }]);
  const o = sb._patients[0].orders;
  assert.strictEqual(o.length, 1);
  assert.strictEqual(o[0].note, "please do macula cube", "the later edit is the base");
  assert.strictEqual(o[0].items[0].status, "completed", "the result recorded offline is not lost");
  assert.strictEqual(o[0].items[0].result.cmt, 250);
});

test("decision 37: other fields changed on both sides stay a conflict, with the orders merged", () => {
  const sb = makeSandbox({ patients: [synced([orderOf("o1")])] });
  const mine = sb._patients[0];
  mine.first_name = "Asha K"; mine.orders.push(orderOf("o2", { updated_at: "2026-12-21T10:00:00Z" })); mine.updated = "2026-12-21T10:00:00Z";
  const theirs = { id: "p1", first_name: "Asha R", updated: "2026-12-21T11:00:00Z", orders: [orderOf("o1"), orderOf("o3")] };
  sb.cloudMergeRows("patients", [{ id: "p1", data: theirs, updated_at: "2026-12-21T11:00:05Z" }]);
  assert.deepStrictEqual([...sb.cloudConflicts()], ["patients:p1"]);
  assert.strictEqual(sb._patients[0].first_name, "Asha K", "local kept, as before");
  assert.deepStrictEqual([...sb._patients[0].orders].map((x) => x.id).sort(), ["o1", "o2", "o3"]);
});

test("decision 37: existing orders with no updated_at carry over unchanged", () => {
  const sb = makeSandbox({ patients: [synced([orderOf("o1"), orderOf("o2")])] });
  const n = sb.cloudMergeRows("patients", [{ id: "p1", data: synced([orderOf("o1"), orderOf("o2")]), updated_at: "2026-12-20T09:00:01Z" }]);
  assert.strictEqual(n, 0);
  assert.deepStrictEqual([...sb._patients[0].orders].map((o) => o.id), ["o1", "o2"]);
});
