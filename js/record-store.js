/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — PATIENT RECORD STORE (IndexedDB primary)               */
/*                                                                  */
/* localStorage holds roughly 9 MB per site, measured in Chromium:  */
/* about 3,000 patients or 9,000 visits, after which the clinic      */
/* stops saving (ADR-003, scalability review P-1). IndexedDB holds  */
/* hundreds of MB or more. This module moves the PATIENT RECORDS —  */
/* and only them — into IndexedDB, without changing how the rest of */
/* the app reads them.                                               */
/*                                                                  */
/* ── WHY READS STAY SYNCHRONOUS ──                                   */
/* The whole app reads records synchronously (loadPatients() returns */
/* an array, right now, in hundreds of places). IndexedDB is async   */
/* only. So, exactly as the record vault already does: every record  */
/* is read ONCE at start-up into memory, as its raw JSON TEXT, and   */
/* served from there. Writes update memory at once and reach        */
/* IndexedDB a moment later, batched into one transaction.           */
/*                                                                  */
/* What is held in memory is the raw STRING, never a parsed object.  */
/* loadStore() still parses a fresh copy on every read, so the rule  */
/* in storage.js ("reading tells you what is on disk, and no caller  */
/* ever shares another caller's array") is untouched.               */
/*                                                                  */
/* ── WHEN AN INDEXEDDB WRITE FAILS ──                                */
/* The value in memory is put back to the last value IndexedDB       */
/* confirmed, and the ordinary write-failure path runs               */
/* (storage:write-failed -> the red banner). Memory is never left    */
/* claiming something the disk does not hold.                        */
/*                                                                  */
/* ── THE ONE-TIME COPY ──                                            */
/* On the first start with this module: every record key is copied   */
/* BYTE FOR BYTE (ciphertext stays ciphertext, a damaged store stays */
/* damaged and is caught by the usual corruption path), read back    */
/* from IndexedDB and compared character by character. Only then     */
/* does the device switch over. If anything differs, the copy is     */
/* discarded and the device carries on exactly as before.            */
/*                                                                  */
/* The localStorage copies are KEPT for the rest of that session and */
/* removed at the next start, once the device has run on IndexedDB.  */
/* A copy that changed in between (an older tab still open on the    */
/* previous version wrote to it) is adopted if IndexedDB has not     */
/* changed that record, and otherwise left where it is and reported, */
/* never deleted.                                                    */
/*                                                                  */
/* Where IndexedDB does not exist (some private windows, the Node     */
/* test harness) nothing changes: records stay in localStorage.      */
/*                                                                  */
/* Load order: after data-classification.js and events.js, BEFORE    */
/* storage-mirror.js, local-vault.js and storage.js, which all read  */
/* and write records through storeRawGet/Set/Remove/Keys below.     */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

var RECORD_DB_NAME = "entopic_records";
var RECORD_DB_VERSION = 1;
var RECORD_KV = "kv";              /* {k: storeKey, v: raw JSON text} */
var RECORD_META = "meta";          /* {k: "migration", ...}            */
var RECORD_LS_PREFIX = "entopic_"; /* same as STORE_PREFIX in storage.js */

/* Set in localStorage once the records have moved. It is read
   SYNCHRONOUSLY at start-up, before IndexedDB can answer, so that nothing
   reads the old localStorage copies as though they were current. */
var RECORD_HOME_FLAG = "entopic_records_home";

/* Which stores are patient records. Everything else (accounts, settings,
   the audit trail, the knowledge-base overlay, secrets) stays in
   localStorage: small, and some of it is read before IndexedDB can open.

   premigration_* are full copies of patients and visits taken before a store
   migration, so they are as large as the records themselves; leaving them in
   localStorage would put the ceiling straight back. */
var RECORD_STORE_KEYS = ["patients", "visits", "visit_index"];
var RECORD_STORE_PREFIXES = ["visit_", "premigration_"];

/* Is `key` (a bare store key, no "entopic_") a patient record?
   A quarantined copy of a damaged record ("corrupt_<key>_<time>", written by
   storageNoteCorrupt) is one too: it is as large as the record it copies. */
function recordStoreIsRecordKey(key) {
  if (typeof key !== "string" || !key) return false;
  if (key.indexOf("corrupt_") === 0) {
    key = key.slice(8).replace(/_\d+$/, "");
    if (!key) return false;
  }
  if (RECORD_STORE_KEYS.indexOf(key) >= 0) return true;
  for (var i = 0; i < RECORD_STORE_PREFIXES.length; i++) {
    if (key.indexOf(RECORD_STORE_PREFIXES[i]) === 0) return true;
  }
  return false;
}

/* ── state ──────────────────────────────────────────────────────── */
/*   off          no IndexedDB, or the copy did not verify: localStorage
                  is the record store, exactly as before.
     opening      start-up, before IndexedDB has answered. Record reads
                  and writes are REFUSED (like a locked vault), never
                  served from a possibly stale localStorage copy.
     open         records live in IndexedDB, served from memory.
     unavailable  the records have moved, but IndexedDB cannot be opened
                  this session. Refused, loudly, rather than guessed. */
var _rs = {
  state: "closed",
  db: null,
  mem: null,          /* Map storeKey -> raw text: what reads see       */
  committed: null,    /* Map storeKey -> raw text: what IndexedDB holds  */
  dirty: null,        /* Set of storeKeys changed since the last flush   */
  inflight: null,     /* Promise of the transaction being written now    */
  timer: null,
  openPromise: null,
  waiters: [],
  channel: null,
  tabId: "",
  info: { home: "localStorage", migrated: 0, reason: "", leftovers: null }
};

function _rsLsGet(full) { try { return localStorage.getItem(full); } catch (e) { return null; } }

function recordStoreFlagSet() { return _rsLsGet(RECORD_HOME_FLAG) === "indexeddb"; }

function recordStoreSupported() {
  try { return typeof indexedDB !== "undefined" && indexedDB !== null; }
  catch (e) { return false; }
}

/* "open", "off", "opening", "unavailable", or "closed" before start-up. */
function recordStoreState() {
  if (_rs.state === "closed" && recordStoreFlagSet()) return "opening";
  return _rs.state;
}

/* Can records be read and written right now? False only while start-up is
   still running on a device whose records are (being) moved, and when they
   cannot be opened at all. */
function recordStoreReady() {
  var s = recordStoreState();
  return s !== "opening" && s !== "unavailable";
}

/* What start-up found: where records live, how many were copied, and any
   leftover the clean-up kept. Shown by the deployment readiness panel. */
function recordStoreInfo() {
  var i = _rs.info;
  return { state: recordStoreState(), home: i.home, migrated: i.migrated, reason: i.reason,
           leftovers: i.leftovers, records: _rs.mem ? _rs.mem.size : null,
           bytes: _rs.mem ? recordStoreBytes() : null };
}

/* Characters held, for the storage panel. Not a quota: IndexedDB has none
   worth warning about at clinic scale, and a real write failure is reported
   by the write path itself. */
function recordStoreBytes() {
  if (!_rs.mem) return 0;
  var n = 0;
  _rs.mem.forEach(function (v, k) { n += k.length + v.length; });
  return n;
}

/* ── the facade every storage module uses ───────────────────────── */

/* Should reads and writes of this record key be refused right now?
   True while start-up has not finished on a device whose records have moved
   (or are being moved), and when IndexedDB cannot be opened. */
function storeRawBlocked(key) {
  if (!recordStoreIsRecordKey(key)) return false;
  var s = recordStoreState();
  return s === "opening" || s === "unavailable";
}

function _rsOwns(key) {
  return _rs.state === "open" && recordStoreIsRecordKey(key);
}

/* Raw text of a store, or null. Never parses. */
function storeRawGet(key) {
  if (_rsOwns(key)) {
    var v = _rs.mem.get(key);
    return v === undefined ? null : v;
  }
  if (storeRawBlocked(key)) return null;
  return localStorage.getItem(RECORD_LS_PREFIX + key);
}

/* Write raw text. Throws, like localStorage.setItem, when it cannot be
   accepted at all; an IndexedDB failure arrives later through the
   write-failure path (see _rsFlush). */
function storeRawSet(key, text) {
  text = String(text);
  if (_rsOwns(key)) {
    _rs.mem.set(key, text);
    _rsMarkDirty(key);
    return;
  }
  if (storeRawBlocked(key)) {
    var e = new Error("the patient record store is not open yet");
    e.name = "RecordStoreUnavailable";
    throw e;
  }
  localStorage.setItem(RECORD_LS_PREFIX + key, text);
}

function storeRawRemove(key) {
  if (_rsOwns(key)) {
    if (!_rs.mem.has(key)) return;
    _rs.mem.delete(key);
    _rsMarkDirty(key);
    return;
  }
  if (storeRawBlocked(key)) {
    var e = new Error("the patient record store is not open yet");
    e.name = "RecordStoreUnavailable";
    throw e;
  }
  localStorage.removeItem(RECORD_LS_PREFIX + key);
}

/* Every store key on this device, wherever it lives (bare keys, no prefix).
   Old localStorage copies of moved records are NOT listed: they are not the
   records any more, and anything enumerating stores (the vault, migration
   snapshots) must see the current ones exactly once. */
function storeRawKeys() {
  var out = [], seen = Object.create(null);
  var skipRecords = _rs.state === "open" || storeRawBlocked("patients");
  try {
    for (var i = 0; i < localStorage.length; i++) {
      var full = localStorage.key(i);
      if (!full || full.indexOf(RECORD_LS_PREFIX) !== 0) continue;
      var k = full.slice(RECORD_LS_PREFIX.length);
      if (skipRecords && recordStoreIsRecordKey(k)) continue;
      if (!seen[k]) { seen[k] = true; out.push(k); }
    }
  } catch (e) { /* storage unavailable */ }
  if (_rs.state === "open") {
    _rs.mem.forEach(function (v, k) { if (!seen[k]) { seen[k] = true; out.push(k); } });
  }
  return out;
}

/* ── writing to IndexedDB ───────────────────────────────────────── */

function _rsMarkDirty(key) {
  _rs.dirty.add(key);
  if (_rs.timer) return;
  /* One transaction for everything written in this turn of the event loop:
     a whole-collection save (archive, restore, delete) is one commit, not
     thousands. */
  _rs.timer = setTimeout(function () { _rs.timer = null; _rsFlush(); }, 0);
}

/* Write everything pending. Resolves true when every write made before the
   call has reached IndexedDB, false if any was refused. `leaving` is for a
   page being closed: nothing that waits for a promise runs after that, so the
   write starts now, behind the one in flight (IndexedDB runs write
   transactions on one store in the order they were made). */
function storeRawFlush(leaving) {
  if (_rs.state !== "open") return Promise.resolve(true);
  if (_rs.timer) { clearTimeout(_rs.timer); _rs.timer = null; }
  return _rsFlush(leaving === true);
}

function _rsFlush(leaving) {
  if (_rs.state !== "open") return Promise.resolve(true);
  if (_rs.inflight && !(leaving && _rs.dirty.size)) {
    return _rs.inflight.then(function (ok1) {
      return _rsFlush().then(function (ok2) { return ok1 && ok2; });
    });
  }
  if (!_rs.dirty.size) return Promise.resolve(true);

  var batch = [];
  _rs.dirty.forEach(function (k) {
    batch.push({ k: k, v: _rs.mem.has(k) ? _rs.mem.get(k) : null });
  });
  _rs.dirty = new Set();

  var before = _rs.inflight;
  var write = new Promise(function (resolve) {
    var settled = false;
    function done(ok, why) {
      if (settled) return;
      settled = true;
      if (ok) _rsCommitted(batch);
      else _rsRevert(batch, why);
      resolve(ok);
    }
    try {
      var tx = _rs.db.transaction(RECORD_KV, "readwrite");
      var os = tx.objectStore(RECORD_KV);
      batch.forEach(function (b) {
        if (b.v === null) os.delete(b.k); else os.put({ k: b.k, v: b.v });
      });
      /* Commit now, not when this page next gets a turn: a transaction still
         waiting to commit is thrown away with the page, so a visit completed
         an instant before a reload could come back unsaved (2026-12-21). */
      if (typeof tx.commit === "function") tx.commit();
      tx.oncomplete = function () { done(true); };
      tx.onabort = function () { done(false, tx.error); };
      tx.onerror = function () { /* abort follows */ };
    } catch (e) { done(false, e); }
  });
  var all = (before ? Promise.all([before, write]).then(function (r) { return r[0] && r[1]; }) : write)
    .then(function (ok) { if (_rs.inflight === all) _rs.inflight = null; return ok; });
  _rs.inflight = all;
  return all;
}

function _rsCommitted(batch) {
  var keys = [];
  batch.forEach(function (b) {
    if (b.v === null) _rs.committed.delete(b.k); else _rs.committed.set(b.k, b.v);
    keys.push(b.k);
    if (typeof storageNoteWriteOk === "function") storageNoteWriteOk(b.k);
  });
  if (_rs.channel) {
    try { _rs.channel.postMessage({ tab: _rs.tabId, keys: keys }); } catch (e) {}
  }
}

/* Put memory back to what IndexedDB holds, for every key in the failed batch
   that nobody has written again since (a newer write is still pending and
   will be tried on its own). Then report it the ordinary way. */
function _rsRevert(batch, err) {
  var quota = !!(err && (err.name === "QuotaExceededError"));
  batch.forEach(function (b) {
    var cur = _rs.mem.has(b.k) ? _rs.mem.get(b.k) : null;
    if (cur !== b.v) return;
    if (_rs.committed.has(b.k)) _rs.mem.set(b.k, _rs.committed.get(b.k));
    else _rs.mem.delete(b.k);
  });
  console.error("Entopic: " + batch.length + " record write(s) were refused by IndexedDB" +
    (err && err.name ? " (" + err.name + ")" : "") + ". They have NOT been saved.");
  if (typeof storageNoteWriteFailure === "function" && batch.length) {
    storageNoteWriteFailure(batch[0].k, quota ? "quota" : "indexeddb");
  }
}

/* ── another tab changed records ────────────────────────────────── */

/* localStorage is shared live between tabs; an in-memory copy is not. When
   another tab commits records, it names the keys, and this tab reads them
   fresh from IndexedDB. A key this tab is itself still writing is left
   alone: its own write lands after, the same last-writer-wins order two
   tabs had with localStorage. */
function _rsOnPeer(msg) {
  if (_rs.state !== "open" || !msg || msg.tab === _rs.tabId || !Array.isArray(msg.keys)) return;
  var keys = msg.keys.filter(function (k) { return recordStoreIsRecordKey(k); });
  if (!keys.length) return;
  try {
    var tx = _rs.db.transaction(RECORD_KV, "readonly");
    var os = tx.objectStore(RECORD_KV);
    keys.forEach(function (k) {
      var req = os.get(k);
      req.onsuccess = function () {
        if (_rs.dirty.has(k)) return;
        var rec = req.result;
        if (rec && typeof rec.v === "string") { _rs.mem.set(k, rec.v); _rs.committed.set(k, rec.v); }
        else { _rs.mem.delete(k); _rs.committed.delete(k); }
      };
    });
  } catch (e) { /* the next start-up reads everything fresh anyway */ }
}

/* ── opening ────────────────────────────────────────────────────── */

/* A short fingerprint of a stored value, used to tell whether an old
   localStorage copy changed after it was moved. FNV-1a over the text plus
   its length; not a security measure. */
function recordStoreFingerprint(text) {
  var h = 0x811c9dc5;
  text = String(text);
  for (var i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
  }
  return text.length.toString(36) + ":" + h.toString(36);
}

function _rsTx(db, stores, mode, fn) {
  return new Promise(function (resolve, reject) {
    var out;
    var tx;
    try { tx = db.transaction(stores, mode); out = fn(tx); }
    catch (e) { reject(e); return; }
    tx.oncomplete = function () { resolve(out); };
    tx.onabort = function () { reject(tx.error || new Error("IndexedDB transaction aborted")); };
  });
}

function _rsOpenDb() {
  return new Promise(function (resolve, reject) {
    var req;
    try { req = indexedDB.open(RECORD_DB_NAME, RECORD_DB_VERSION); }
    catch (e) { reject(e); return; }
    req.onupgradeneeded = function () {
      var db = req.result;
      if (!db.objectStoreNames.contains(RECORD_KV)) db.createObjectStore(RECORD_KV, { keyPath: "k" });
      if (!db.objectStoreNames.contains(RECORD_META)) db.createObjectStore(RECORD_META, { keyPath: "k" });
    };
    req.onsuccess = function () { resolve(req.result); };
    req.onerror = function () { reject(req.error || new Error("could not open IndexedDB")); };
    req.onblocked = function () { /* an older tab holds a previous version; wait */ };
  });
}

function _rsReadAll(db) {
  return _rsTx(db, [RECORD_KV, RECORD_META], "readonly", function (tx) {
    var res = { kv: null, meta: null };
    var a = tx.objectStore(RECORD_KV).getAll();
    a.onsuccess = function () { res.kv = a.result; };
    var b = tx.objectStore(RECORD_META).get("migration");
    b.onsuccess = function () { res.meta = b.result || null; };
    return res;
  });
}

/* The localStorage copies of record stores: {storeKey: text}. */
function _rsLegacyRecords() {
  var out = {};
  try {
    for (var i = 0; i < localStorage.length; i++) {
      var full = localStorage.key(i);
      if (!full || full.indexOf(RECORD_LS_PREFIX) !== 0) continue;
      var k = full.slice(RECORD_LS_PREFIX.length);
      if (!recordStoreIsRecordKey(k)) continue;
      var v = localStorage.getItem(full);
      if (v !== null) out[k] = v;
    }
  } catch (e) { /* nothing readable to move */ }
  return out;
}

function _rsAudit(action, details) {
  if (typeof logAudit !== "function") return;
  try { logAudit(action, details, {}); } catch (e) {}
}

function _rsActivate(db, rows) {
  _rs.db = db;
  _rs.mem = new Map();
  _rs.committed = new Map();
  _rs.dirty = new Set();
  (rows || []).forEach(function (r) {
    if (r && typeof r.k === "string" && typeof r.v === "string") {
      _rs.mem.set(r.k, r.v);
      _rs.committed.set(r.k, r.v);
    }
  });
  _rs.state = "open";
  _rs.info.home = "indexeddb";
  try { localStorage.setItem(RECORD_HOME_FLAG, "indexeddb"); } catch (e) {}
  try {
    _rs.tabId = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    if (typeof BroadcastChannel === "function") {
      _rs.channel = new BroadcastChannel("entopic_records");
      _rs.channel.onmessage = function (ev) { _rsOnPeer(ev && ev.data); };
    }
  } catch (e) { _rs.channel = null; }
  /* A version change elsewhere (a newer build in another tab) closes this
     connection; reads keep working from memory and the next start reopens. */
  db.onversionchange = function () { try { db.close(); } catch (e) {} };
  if (typeof window !== "undefined" && window.addEventListener) {
    window.addEventListener("pagehide", function () { try { storeRawFlush(true); } catch (e) {} });
    if (typeof document !== "undefined" && document.addEventListener) {
      document.addEventListener("visibilitychange", function () {
        if (document.visibilityState === "hidden") { try { storeRawFlush(true); } catch (e) {} }
      });
    }
  }
}

/* The one-time copy. Byte-exact, verified by reading every value back, and
   undone completely if any value differs. Resolves the rows to start from,
   or null when the device should stay on localStorage. */
function _rsMigrate(db, legacy) {
  var keys = Object.keys(legacy);
  var fp = {};
  var bytes = 0;
  keys.forEach(function (k) { fp[k] = recordStoreFingerprint(legacy[k]); bytes += legacy[k].length; });

  return _rsTx(db, RECORD_KV, "readwrite", function (tx) {
    var os = tx.objectStore(RECORD_KV);
    os.clear();
    keys.forEach(function (k) { os.put({ k: k, v: legacy[k] }); });
  }).then(function () {
    return _rsTx(db, RECORD_KV, "readonly", function (tx) {
      var res = { rows: null };
      var a = tx.objectStore(RECORD_KV).getAll();
      a.onsuccess = function () { res.rows = a.result; };
      return res;
    });
  }).then(function (res) {
    var rows = res.rows || [];
    var back = Object.create(null);
    rows.forEach(function (r) { back[r.k] = r.v; });
    var bad = [];
    keys.forEach(function (k) { if (back[k] !== legacy[k]) bad.push(k); });
    if (rows.length !== keys.length) bad.push("(count " + rows.length + " of " + keys.length + ")");
    if (bad.length) {
      return _rsTx(db, RECORD_KV, "readwrite", function (tx) { tx.objectStore(RECORD_KV).clear(); })
        .then(function () {
          _rs.info.reason = "the copy into IndexedDB did not read back identically (" +
            bad.slice(0, 3).join(", ") + (bad.length > 3 ? ", …" : "") +
            "); records stay in localStorage and nothing was changed";
          return null;
        });
    }
    var meta = { k: "migration", v: 1, at: new Date().toISOString(), count: keys.length,
                 chars: bytes, fp: fp, legacyKept: true };
    return _rsTx(db, RECORD_META, "readwrite", function (tx) { tx.objectStore(RECORD_META).put(meta); })
      .then(function () {
        _rs.info.migrated = keys.length;
        _rs.info.reason = "";
        return { rows: rows, migrated: keys.length, chars: bytes };
      });
  });
}

/* Remove the localStorage copies left by the one-time copy, at a start AFTER
   the one that made it. See the header for the three cases. Never deletes a
   value that exists nowhere else. */
function _rsDropLeftovers(meta) {
  var legacy = _rsLegacyRecords();
  var keys = Object.keys(legacy);
  var migratedFp = (meta && meta.fp) || {};
  var drop = [], adopt = [], conflict = [];

  keys.forEach(function (k) {
    var lsFp = recordStoreFingerprint(legacy[k]);
    if (migratedFp[k] === lsFp) { drop.push(k); return; }
    /* Changed (or created) in localStorage after the move. */
    var cur = _rs.mem.has(k) ? _rs.mem.get(k) : undefined;
    var idbUntouched = (cur === undefined && migratedFp[k] === undefined) ||
                       (cur !== undefined && recordStoreFingerprint(cur) === migratedFp[k]);
    if (cur !== undefined && cur === legacy[k]) { drop.push(k); return; }
    if (idbUntouched) adopt.push(k); else conflict.push(k);
  });

  adopt.forEach(function (k) { storeRawSet(k, legacy[k]); });
  return storeRawFlush().then(function (ok) {
    if (!ok) return { dropped: 0, adopted: 0, conflicts: conflict.length, reason: "write refused" };
    drop.concat(adopt).forEach(function (k) {
      try { localStorage.removeItem(RECORD_LS_PREFIX + k); } catch (e) {}
    });
    var newMeta = Object.assign({}, meta, { legacyKept: conflict.length > 0, conflicts: conflict,
                                            leftoversDroppedAt: new Date().toISOString() });
    return _rsTx(_rs.db, RECORD_META, "readwrite", function (tx) {
      tx.objectStore(RECORD_META).put(newMeta);
    }).then(function () {
      if (adopt.length) {
        _rsAudit("record_store_adopted", adopt.length + " record store(s) written by an older " +
          "version of Entopic after the move were taken into the IndexedDB record store.");
      }
      if (conflict.length) {
        console.warn("Entopic: " + conflict.length + " old record copies changed in two places; " +
          "they were kept in localStorage, not deleted: " + conflict.slice(0, 5).join(", "));
        _rsAudit("record_store_conflict", conflict.length + " old record copies changed after the " +
          "move in both places; kept in localStorage untouched for manual review.");
      }
      return { dropped: drop.length + adopt.length, adopted: adopt.length, conflicts: conflict.length };
    });
  });
}

/* The records moved earlier, but the IndexedDB database is gone (cleared or
   evicted while localStorage survived). Starting empty would show a clinic
   with no patients and let the next save make that permanent. So: restore
   from the IndexedDB safety mirror if it has them; otherwise start empty
   with the patient stores marked DAMAGED, which blocks writes and raises the
   banner until a backup is restored or the loss is accepted on purpose. */
function _rsRecoverMissing(db) {
  return new Promise(function (resolve) {
    if (typeof mirrorReadAll !== "function") { resolve({}); return; }
    mirrorReadAll(function (m) { resolve(m || {}); });
  }).then(function (mirror) {
    var rows = [];
    Object.keys(mirror).forEach(function (k) {
      if (typeof mirrorIsSnapshotKey === "function" && mirrorIsSnapshotKey(k)) return;
      if (!recordStoreIsRecordKey(k)) return;
      var rec = mirror[k];
      if (rec && typeof rec.json === "string") rows.push({ k: k, v: rec.json });
    });
    return _rsTx(db, [RECORD_KV, RECORD_META], "readwrite", function (tx) {
      var os = tx.objectStore(RECORD_KV);
      rows.forEach(function (r) { os.put(r); });
      tx.objectStore(RECORD_META).put({ k: "migration", v: 1, at: new Date().toISOString(),
        count: rows.length, fp: {}, legacyKept: false, recoveredFromMirror: true });
    }).then(function () { return rows; });
  });
}

/* Start-up. Resolves {ok, home, migrated, reason}; never rejects. Safe to
   call more than once (one open per page). */
function recordStoreOpen() {
  if (_rs.openPromise) return _rs.openPromise;
  var flag = recordStoreFlagSet();

  if (!recordStoreSupported()) {
    _rs.state = flag ? "unavailable" : "off";
    _rs.info.home = flag ? "unavailable" : "localStorage";
    _rs.info.reason = flag
      ? "this browser cannot open IndexedDB, where this device's patient records are kept"
      : "IndexedDB is not available; records stay in localStorage";
    if (flag && typeof evEmit === "function") evEmit("records:unavailable", { reason: _rs.info.reason });
    _rs.openPromise = Promise.resolve({ ok: !flag, home: _rs.info.home, migrated: 0, reason: _rs.info.reason })
      .then(_rsRunWaiters);
    return _rs.openPromise;
  }

  _rs.state = "opening";
  _rs.openPromise = _rsOpenDb().then(function (db) {
    return _rsReadAll(db).then(function (cur) {
      if (cur.meta) {
        _rsActivate(db, cur.kv);
        if (!cur.meta.legacyKept) return null;
        return _rsDropLeftovers(cur.meta).then(function (r) { _rs.info.leftovers = r; return null; },
                                               function () { return null; });
      }
      if (flag) {
        /* Moved before, database now missing. */
        return _rsRecoverMissing(db).then(function (rows) {
          _rsActivate(db, rows);
          _rs.info.reason = rows.length
            ? "the record database was missing; " + rows.length + " store(s) were restored from the safety mirror"
            : "the record database was missing and the safety mirror held no records";
          _rsAudit("record_store_recovered", _rs.info.reason);
          if (!rows.length && typeof storageNoteCorrupt === "function") {
            storageNoteCorrupt("patients", null, "this device's patient record database is missing " +
              "(cleared by the browser?). Restore a backup, or accept the loss to start again.");
          }
          return null;
        });
      }
      return _rsMigrate(db, _rsLegacyRecords()).then(function (m) {
        if (!m) {                                 /* did not verify: stay where we are */
          try { db.close(); } catch (e) {}
          _rs.state = "off";
          _rs.info.home = "localStorage";
          console.error("Entopic: " + _rs.info.reason);
          return null;
        }
        _rsActivate(db, m.rows);
        if (m.migrated) {
          _rsAudit("record_store_moved", m.migrated + " patient record store(s) (" +
            Math.round(m.chars / 1024) + " KB) were copied to IndexedDB and verified. The " +
            "previous copies are kept until the next start.");
          console.info("Entopic: moved " + m.migrated + " record store(s) to IndexedDB (verified).");
        }
        return null;
      });
    });
  }).then(function () {
    return { ok: _rs.state === "open" || _rs.state === "off", home: _rs.info.home,
             migrated: _rs.info.migrated, reason: _rs.info.reason };
  }, function (err) {
    _rs.state = flag ? "unavailable" : "off";
    _rs.info.home = flag ? "unavailable" : "localStorage";
    _rs.info.reason = "IndexedDB could not be opened (" + ((err && (err.name || err.message)) || "error") + ")" +
      (flag ? "; this device's patient records cannot be read until it can"
            : "; records stay in localStorage");
    console.error("Entopic: " + _rs.info.reason);
    if (flag && typeof evEmit === "function") evEmit("records:unavailable", { reason: _rs.info.reason });
    return { ok: !flag, home: _rs.info.home, migrated: 0, reason: _rs.info.reason };
  }).then(_rsRunWaiters);
  return _rs.openPromise;
}

/* Run fn once the record store has finished starting (whatever the outcome).
   Does NOT start it: app.js does, once every script has loaded, so that
   nothing the start-up calls (logAudit, storageNoteCorrupt) is missing yet.
   Callbacks run in the order they were registered. */
function recordStoreWhenReady(fn) {
  if (_rs.openPromise && _rs.waiters === null) {
    return _rs.openPromise.then(function (r) { try { fn(r); } catch (e) { console.error(e); } return r; });
  }
  _rs.waiters = _rs.waiters || [];
  _rs.waiters.push(fn);
  return null;
}

function _rsRunWaiters(r) {
  var w = _rs.waiters || [];
  _rs.waiters = null;
  w.forEach(function (fn) { try { fn(r); } catch (e) { console.error(e); } });
  return r;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    RECORD_DB_NAME: RECORD_DB_NAME, RECORD_HOME_FLAG: RECORD_HOME_FLAG,
    recordStoreIsRecordKey: recordStoreIsRecordKey, recordStoreOpen: recordStoreOpen,
    recordStoreState: recordStoreState, recordStoreReady: recordStoreReady,
    recordStoreInfo: recordStoreInfo, recordStoreFingerprint: recordStoreFingerprint,
    recordStoreWhenReady: recordStoreWhenReady,
    storeRawGet: storeRawGet, storeRawSet: storeRawSet, storeRawRemove: storeRawRemove,
    storeRawKeys: storeRawKeys, storeRawFlush: storeRawFlush, storeRawBlocked: storeRawBlocked
  };
}
