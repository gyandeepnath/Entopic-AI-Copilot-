/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — CLOUD REPLICATION  (split from cloud-sync.js)         */
/*                                                                  */
/* cloud-sync.js had grown two jobs, and the module size cap said   */
/* so. They are genuinely different concerns with different failure */
/* modes, and separating them makes both easier to reason about:    */
/*                                                                  */
/*   cloud-sync.js         session, tokens, HTTP, retry/backoff,    */
/*                         realtime socket, lifecycle, KB push.     */
/*                         "Can we talk to the server?"             */
/*                                                                  */
/*   cloud-replication.js  (this file) the replication protocol —   */
/*                         outbox, delta detection, tombstones,     */
/*                         encryption envelopes, paginated pull,    */
/*                         merge and conflict recording.            */
/*                         "Which version of a record wins?"        */
/*                                                                  */
/* Nothing was rewritten in the move. Every function is byte-for-   */
/* byte what it was, including its comments, so this split changes  */
/* no behaviour and the test suite is the evidence.                 */
/*                                                                  */
/* ── THE RULES THIS FILE ENFORCES ──                              */
/*                                                                  */
/*  • A clinician's unpushed edit is NEVER overwritten by a remote  */
/*    write. When both sides changed it is a conflict, local is     */
/*    kept, and the conflict is recorded — not resolved by silence. */
/*  • PHI leaves the device only as ciphertext, and only when the   */
/*    clinic has consented and a key is present. cloudDrain is the  */
/*    single chokepoint; no other path POSTs patients or visits.    */
/*  • A delete is durable. It survives the tab closing, because it  */
/*    is the one piece of sync state that cannot be recomputed.     */
/*  • A pull is paginated. An unbounded read inherits whatever the  */
/*    server's row cap happens to be, and a clinic that grows past  */
/*    it stops receiving its own records with no error anywhere.    */
/*                                                                  */
/* Load order: after cloud-sync.js (CLOUD, cloudApi, cloudSignedIn) */
/* and after storage.js (loadStore/saveStore for the tombstones).   */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

/* ── push: local → cloud (outbox by dirty-kind, debounced) ── */
/* What is unsent is marked per kind: true = look at every record of it, or the
   ids that changed. The exam saves ONE visit under its own key (visit_<id>,
   js/visit-store.js). That key used to be ignored here, so a finished exam was
   not sent until the app was next started (found by tools/e2e/backups.js). */
function cloudDirtyAdd(kind, what) {
  var cur = CLOUD.dirty[kind];
  if (what === true || cur === true) { CLOUD.dirty[kind] = true; return; }
  var out = cur || Object.create(null);
  Object.keys(what || {}).forEach(function (id) { out[id] = true; });
  CLOUD.dirty[kind] = Object.keys(out).length ? out : false;
}
function cloudEnqueue(key) {
  if (!cloudEnabled() || CLOUD._suppress) return;
  if (key === "patients" || key === "visits") cloudDirtyAdd(key, true);
  else if (typeof VISIT_RECORD_PREFIX === "string" && key !== VISIT_INDEX_KEY &&
           String(key).indexOf(VISIT_RECORD_PREFIX) === 0) {
    var one = Object.create(null);
    one[String(key).slice(VISIT_RECORD_PREFIX.length)] = true;
    cloudDirtyAdd("visits", one);
  } else return;
  if (CLOUD.drainTimer) clearTimeout(CLOUD.drainTimer);
  CLOUD.drainTimer = setTimeout(cloudDrain, 800);
}

/* A local delete must reach peers, or the record resurrects on their next
   pull. The record is already gone locally, so we carry a tombstone and push
   it as a soft-delete row (deleted=true). Storage's deletePatient calls this. */
function cloudEnqueueDelete(kind, id) {
  if (!cloudEnabled() || (kind !== "patients" && kind !== "visits" && kind !== "files") || !id) return;
  CLOUD.tombstones.push({ kind: kind, id: id, at: new Date().toISOString() });
  cloudTombstonesPersist();
  if (CLOUD.drainTimer) clearTimeout(CLOUD.drainTimer);
  CLOUD.drainTimer = setTimeout(cloudDrain, 800);
}

/* ── Durable tombstones (backend audit BE-2) ──

   The queue used to live only on the CLOUD object, i.e. in memory. Close the
   tab, lose power, or crash between deleting a patient and the 800 ms drain,
   and the delete never reaches the server — so the next pull from another
   device brings the patient back, with no error anywhere.

   Every other piece of sync state survives a restart because it is derivable:
   a record is dirty if its `updated` is newer than its `_cloud_updated`, and
   both are on the record. A tombstone has no record left to derive from. It is
   the only sync state that must be written down, and it was the only one that
   was not.

   Kept small deliberately — ids and a timestamp, never content. */
var CLOUD_TOMBSTONE_STORE = "cloud_tombstones";
var CLOUD_TOMBSTONE_MAX = 5000;

function cloudTombstonesPersist() {
  if (typeof saveStore !== "function") return false;
  /* Bounded. A queue this long means sync has been unreachable for a very
     long time; dropping the OLDEST is the least-bad answer, and it is said
     out loud rather than done quietly. */
  if (CLOUD.tombstones.length > CLOUD_TOMBSTONE_MAX) {
    var dropped = CLOUD.tombstones.length - CLOUD_TOMBSTONE_MAX;
    CLOUD.tombstones = CLOUD.tombstones.slice(-CLOUD_TOMBSTONE_MAX);
    if (typeof logAudit === "function") {
      try { logAudit("sync_tombstones_truncated",
        dropped + " pending delete(s) were dropped from the sync queue — it exceeded " +
        CLOUD_TOMBSTONE_MAX + ". Those records may reappear from another device.", {}); } catch (e) {}
    }
  }
  return saveStore(CLOUD_TOMBSTONE_STORE, CLOUD.tombstones) !== false;
}

/* Called at boot, before the first drain, so a delete queued in a previous
   session still reaches the server. */
function cloudTombstonesRestore() {
  if (typeof loadStore !== "function") return;
  var saved = loadStore(CLOUD_TOMBSTONE_STORE, []);
  if (!Array.isArray(saved) || !saved.length) return;
  /* Merge rather than replace: a delete performed THIS session before the
     vault unlocked must not be thrown away by the restore. */
  var seen = Object.create(null);
  CLOUD.tombstones.forEach(function (t) { seen[t.kind + ":" + t.id] = true; });
  saved.forEach(function (t) {
    if (!t || !t.kind || !t.id) return;
    if (seen[t.kind + ":" + t.id]) return;
    seen[t.kind + ":" + t.id] = true;
    CLOUD.tombstones.push(t);
  });
}

/* HARD PHI GATE (C-1 / C-2): a patient or visit record leaves the device only
   when the clinic has consented AND a device encryption key is present, and
   even then only as CIPHERTEXT. If sync is on but PHI is not armed, the dirty
   flags stay set and nothing is pushed — turning consent on and entering the
   passphrase later flushes everything. This is the single chokepoint; there is
   no other path that POSTs patients/visits. */
function cloudDrain() {
  if (!cloudSignedIn()) return; /* dirty flags stay set; retried on next start */
  if (typeof phiArmed !== "function" || !phiArmed()) return; /* PHI not armed → hold */
  cloudDrainTombstones();                 /* a delete goes through whatever the switch says */
  if (!cloudRecordSyncOn()) return;       /* paused from Admin → hold, still dirty */

  if (CLOUD.dirty.patients) {
    cloudDrainKind("patients", loadPatients, savePatients, function (p) {
      return { id: p.id, clinic_id: CLOUD.clinicId,
               updated_at: p.updated || p.created || new Date(0).toISOString(), deleted: !!p.deleted };
    });
  }
  if (CLOUD.dirty.visits) {
    cloudDrainKind("visits", loadVisits, saveVisits, function (v) {
      return { id: v.id, clinic_id: CLOUD.clinicId, patient_id: v.patient_id,
               updated_at: v.updated || v.date || new Date(0).toISOString(), deleted: !!v.deleted };
    });
  }
}

/* The Admin switch for record sync (js/cloud-backup.js; the server refuses
   new rows by itself when it is off, migration 012). */
function cloudRecordSyncOn() {
  return typeof syncSwitchOn !== "function" || syncSwitchOn("record_sync");
}

/* A record is DIRTY (needs pushing) if it has never been pushed, or has been
   edited since its last successful push. This is what makes the push a DELTA
   (DD finding M-3): the old drain re-serialised and re-POSTed EVERY record on
   every save — a multi-MB body per keystroke-save at a few thousand patients.
   Now an untouched record (updated <= last synced stamp) is skipped entirely. */
function cloudOwnStamp(r) { return r.updated || r.date || r.created || ""; }
function cloudIsDirtyRecord(r) {
  /* Another clinic's record, still on this device: never sent to this one. */
  if (r._cloud_clinic && CLOUD.clinicId && r._cloud_clinic !== CLOUD.clinicId) return false;
  /* An archived visit leaves a short stub behind (js/storage-archive.js). It
     used to be sent as if it were the visit, which replaced the complete
     record on the server and on every other device with the stub. */
  if (r.archived === true) return false;
  if (!r._cloud_updated) return true;
  /* `_cloud_local` is this record's OWN stamp when it was last in step with
     the server; `_cloud_updated` is the SERVER's stamp for that version. They
     used to be one field compared across two clocks, so a device whose clock
     ran fast ignored colleagues' edits until its own clock was passed. */
  if (r._cloud_local !== undefined) return cloudEpoch(cloudOwnStamp(r)) !== cloudEpoch(r._cloud_local);
  return cloudEpoch(cloudOwnStamp(r)) > cloudEpoch(r._cloud_updated);
}

/* Re-entrancy guard (DD M-7): a save-triggered drain and a poll-triggered drain
   can fire close together; without this both would encrypt-and-push the same
   dirty set (harmless under upsert, but wasteful and it can double-mark). A
   per-kind in-flight flag serialises them — the second is a no-op and the next
   scheduled drain picks up anything still dirty. This does not eliminate the
   shared-global-state class of risk (that needs a proper state-store refactor,
   tracked separately), but it removes the concrete overlap this layer can hit. */
var _cloudDraining = {};

/* At most this many records, and about this much text, in one request. The
   first sync of an established clinic used to go up as ONE request holding
   every record: over a phone connection, or past the server's size limit, it
   failed whole and was retried whole, so nothing ever arrived. */
var CLOUD_PUSH_ROWS = 50;
var CLOUD_PUSH_CHARS = 1500000;

function cloudDrainKind(kind, load, save, meta) {
  if (_cloudDraining[kind]) return;                /* still marked: the next drain takes it */
  /* The mark is taken off BEFORE the records are read. Clearing it after the
     last request also cleared the mark of a save made while that request was
     in the air, and that save then waited for the next one. */
  var scope = CLOUD.dirty[kind], split = kind === "visits" && cloudVisitsSplit();
  CLOUD.dirty[kind] = false;
  var from = split && scope && scope !== true
    ? Object.keys(scope).map(visitRecordLoad).filter(function (r) { return r && r.id; }) : load();
  /* Copies: with the device lock on, the store hands out the very object the
     open exam goes on changing. */
  var practice = cloudPracticeIds();
  var dirty = from.filter(function (r) { return cloudIsDirtyRecord(r) && !cloudRefusedNow(kind, r) && !cloudIsPractice(kind, r, practice); })
    .map(function (r) { return JSON.parse(JSON.stringify(r)); });
  if (!dirty.length) return;
  _cloudDraining[kind] = true;

  function stop() { cloudDirtyAdd(kind, scope); _cloudDraining[kind] = false; }
  function next() {
    if (!dirty.length) { CLOUD.lastSync = new Date().toISOString(); _cloudDraining[kind] = false; return; }
    var take = dirty.splice(0, CLOUD_PUSH_ROWS);
    cloudEncryptRows(take, meta).then(function (rows) {
      /* Trim to size; what does not fit goes back to the front of the queue. */
      var chars = 0, n = 0;
      while (n < rows.length) {
        chars += String((rows[n].data && rows[n].data.ct) || "").length + 200;
        if (n > 0 && chars > CLOUD_PUSH_CHARS) break;
        n++;
      }
      if (n < rows.length) { dirty = take.slice(n).concat(dirty); take = take.slice(0, n); rows = rows.slice(0, n); }
      cloudPushRows(kind, take, rows, load, save, function (goOn) { if (goOn) next(); else stop(); });
    }).catch(stop);        /* encryption failed → leave dirty, retry later */
  }
  next();
}
/* Decision 40/41 (v1.19.64): practice exams stay on this device. They are
   not people, so they never go to the server, its daily backup or its scans.
   A practice exam already on a server from an earlier version is left there. */
function cloudPracticeIds() {
  var ids = Object.create(null);
  (typeof loadPatients === "function" ? loadPatients() : []).forEach(function (p) { if (p && p.practice && p.id) ids[p.id] = true; });
  return ids;
}
function cloudIsPractice(kind, r, ids) {
  if (!r) return false;
  if (r.practice) return true;
  return kind === "visits" && !!(ids || cloudPracticeIds())[r.patient_id];
}
function cloudVisitsSplit() { return typeof visitStoreSplit === "function" && visitStoreSplit(); }

/* One request. When the server refuses it for what is IN it, the batch is
   halved until the refused record stands alone, so one bad record can no
   longer keep every other record of the clinic from being sent. */
function cloudPushRows(kind, recs, rows, load, save, done) {
  cloudApi("/rest/v1/" + kind + "?on_conflict=id&select=id,updated_at", {
    method: "POST", body: rows, prefer: "resolution=merge-duplicates,return=representation"
  }, function (err, back, status) {
    if (!err) { cloudMarkPushed(kind, recs, back, load, save); done(true); return; }
    var aboutContent = status >= 400 && status < 500 && status !== 401 && status !== 408 && status !== 429;
    if (!aboutContent) { done(false); return; }      /* offline or busy: retried on the next drain */
    if (rows.length > 1) {
      var half = Math.ceil(rows.length / 2);
      cloudPushRows(kind, recs.slice(0, half), rows.slice(0, half), load, save, function (goOn) {
        if (!goOn) { done(false); return; }
        cloudPushRows(kind, recs.slice(half), rows.slice(half), load, save, done);
      });
      return;
    }
    /* Alone and refused. Was it the switch, turned off a moment ago? */
    var after = function () {
      if (!cloudRecordSyncOn()) { done(false); return; }
      CLOUD.refused = CLOUD.refused || {};
      CLOUD.refused[kind + ":" + recs[0].id] = { at: cloudOwnStamp(recs[0]), why: (err && err.message) || "refused" };
      if (typeof logAudit === "function") {
        try { logAudit("sync_record_refused", "The server refused a " + (kind === "patients" ? "patient record" : "visit") +
          "; it stays on this device only (" + ((err && err.message) || "refused") + ")",
          kind === "patients" ? { patient_id: recs[0].id } : { patient_id: recs[0].patient_id, visit_id: recs[0].id }); } catch (e) {}
      }
      done(true);
    };
    if (typeof syncSwitchesRefresh === "function") syncSwitchesRefresh(after, true); else after();
  });
}

/* A record the server refused is not offered again until it is edited. */
function cloudRefusedNow(kind, r) {
  var x = CLOUD.refused && CLOUD.refused[kind + ":" + r.id];
  return !!(x && x.at === cloudOwnStamp(r));
}

/* Mark exactly the records that were pushed. One edited while the request was
   in flight keeps its newer stamp and so stays dirty. */
function cloudMarkPushed(kind, recs, back, load, save) {
  var epoch0 = new Date(0).toISOString(), own = Object.create(null), server = Object.create(null);
  recs.forEach(function (r) { own[r.id] = cloudOwnStamp(r) || epoch0; });
  (Array.isArray(back) ? back : []).forEach(function (r) { if (r && r.id && r.updated_at) server[r.id] = r.updated_at; });
  function stamp(rec) {
    rec._cloud_updated = server[rec.id] || own[rec.id];
    rec._cloud_local = own[rec.id];
    if (CLOUD.clinicId) rec._cloud_clinic = CLOUD.clinicId;
  }
  CLOUD._suppress = true;
  try {
    if (kind === "visits" && cloudVisitsSplit()) {     /* only the ones sent, not the whole clinic */
      Object.keys(own).forEach(function (id) { var v = visitRecordLoad(id); if (v) { stamp(v); visitRecordSave(v); } });
    } else {
      var cur = load();
      cur.forEach(function (r) { if (own[r.id]) stamp(r); });
      save(cur);
    }
  } finally { CLOUD._suppress = false; }
  if (typeof ownerShareSoon === "function") ownerShareSoon();      /* js/cloud-owner.js: decides whether anything may go */
}

/* Push pending deletes as soft-delete rows. Ciphertext is not needed for a
   tombstone (there is nothing to protect), but the row must carry a valid
   clinic_id / patient_id to satisfy the schema and RLS. */
function cloudDrainTombstones() {
  if (!CLOUD.tombstones.length) return;
  /* Scans and photos are files, not rows: js/cloud-backup.js removes them. */
  if (typeof cloudFilesDrainDeletes === "function") cloudFilesDrainDeletes();
  var batch = CLOUD.tombstones.filter(function (t) { return t.kind !== "files"; });
  if (!batch.length) return;
  var stamp = new Date().toISOString();
  var byKind = { patients: [], visits: [] };
  var sentIds = { patients: {}, visits: {} };
  batch.forEach(function (t) {
    if (t.kind === "patients") {
      byKind.patients.push({ id: t.id, clinic_id: CLOUD.clinicId, data: { id: t.id, deleted: true }, updated_at: stamp, deleted: true });
      sentIds.patients[t.id] = true;
    } else {
      byKind.visits.push({ id: t.id, clinic_id: CLOUD.clinicId, patient_id: "", data: { id: t.id, deleted: true }, updated_at: stamp, deleted: true });
      sentIds.visits[t.id] = true;
    }
  });
  ["patients", "visits"].forEach(function (kind) {
    if (!byKind[kind].length) return;
    cloudApi("/rest/v1/" + kind + "?on_conflict=id", {
      method: "POST", body: byKind[kind], prefer: "resolution=merge-duplicates"
    }, function (err) {
      if (err) return;                     /* leave queued; the next drain retries */
      /* Clear exactly what was SENT, not everything of this kind.

         The old line was `filter(t => t.kind !== kind)`, which also discarded
         any delete enqueued while this request was in flight — a delete the
         server never heard about, dropped as though it had succeeded. A
         request takes hundreds of milliseconds and a clinician can delete
         twice in that window. (BE-3) */
      CLOUD.tombstones = CLOUD.tombstones.filter(function (t) {
        return !(t.kind === kind && sentIds[kind][t.id]);
      });
      cloudTombstonesPersist();
    });
  });
}

/* Encrypt each record's payload into a ciphertext envelope, attaching the
   clear sync-metadata built by `meta`. Resolves an array ready to POST. */
function cloudEncryptRows(records, meta) {
  return Promise.all(records.map(function (rec) {
    return phiEncrypt(rec).then(function (envelope) {
      var row = meta(rec);
      row.data = envelope;   /* CIPHERTEXT — the server never sees plaintext PHI */
      return row;
    });
  }));
}

/* ── pull: cloud → local ──────────────────────────────────────────
   Conflict resolution that does NOT silently lose a clinician's edit (H-2):
     • timestamps are compared as EPOCH MS (Date.parse), not as raw strings —
       a lexicographic compare assumed byte-identical ISO formatting and broke
       on millis-vs-no-millis or offset-vs-Z.
     • a local record with UNPUSHED edits (updated > last known cloud stamp) is
       never overwritten by a remote write. When both sides changed it is a
       genuine conflict: local is kept and the conflict is recorded for the UI,
       rather than one side vanishing.
   `rows` here already carry DECRYPTED `data` (see cloudDecryptRows). */
function cloudEpoch(s) { var t = Date.parse(s); return isNaN(t) ? 0 : t; }

function cloudMergeRows(kind, rows) {
  if (!rows || !rows.length) return 0;
  var load = kind === "patients" ? loadPatients : loadVisits;
  var save = kind === "patients" ? savePatients : saveVisits;
  var local = load();
  /* Null-prototype index. Keyed by record id, and asked about ids that are
     usually ABSENT — so on a plain object a record whose id is "__proto__",
     "constructor" or "toString" made the lookup return something that is not
     an index, and the merge crashed on the next line (tools/stress/sync.js,
     AA9). A crash here aborts the whole batch, so ONE hostile id stopped every
     legitimate record in it from syncing. */
  var byId = Object.create(null);
  for (var i = 0; i < local.length; i++) byId[local[i].id] = i;
  var changed = 0;
  for (var r = 0; r < rows.length; r++) {
    var row = rows[r];
    if (!row || !row.id) continue;
    var rec = row.data || null;
    if (rec === null) { CLOUD._pullHeld = true; continue; }   /* undecryptable / empty — never store ciphertext as a record */
    /* Shape check, not a truthiness check: `data` arrives as JSON from another
       device and a string or a number here used to throw on the assignment
       below, aborting the batch (AA12). */
    if (typeof rec !== "object" || Array.isArray(rec)) continue;

    /* IDENTITY MUST AGREE. The envelope id is what the row is addressed to;
       rec.id is what the payload claims to be. When they disagree, the row is
       not merely stale — it is wrong, and applying it writes one patient's
       data into another patient's slot, which is the worst outcome in this
       whole file. Refuse it and surface it rather than guessing which id is
       the real one (AA10). */
    if (rec.id && rec.id !== row.id) { cloudRecordConflict(kind, row.id); continue; }

    rec._cloud_updated = row.updated_at;
    rec._cloud_local = cloudOwnStamp(rec);
    if (CLOUD.clinicId) rec._cloud_clinic = CLOUD.clinicId;
    /* never clobber the visit that is open in this exam right now — and ask
       for it again next time, once it is closed */
    if (kind === "visits" && typeof CV !== "undefined" && CV && rec.id === CV) { CLOUD._pullHeld = true; continue; }

    var idx = byId[row.id];
    if (idx === undefined) {
      if (row.deleted) continue;  /* a tombstone for a record we never had — ignore */
      local.push(rec); changed++; continue;
    }
    var prev = local[idx];
    var remoteMs = cloudEpoch(row.updated_at);
    /* Archived here to free this device's storage: stays archived unless the
       visit was edited elsewhere afterwards. */
    if (prev.archived === true && !row.deleted && remoteMs <= cloudEpoch(prev.archived_at)) continue;
    var baseMs   = cloudEpoch(prev._cloud_updated);           /* last stamp we synced */
    var localMs  = cloudEpoch(prev.updated || prev.date || prev.created);
    var localModified = cloudIsDirtyRecord(prev);             /* unpushed local edits */
    /* Server stamp against server stamp where both are known; a record last
       synced by an older version still compares the way it was stamped. */
    var remoteNewer   = remoteMs > (prev._cloud_local !== undefined ? baseMs : Math.max(baseMs, localModified ? 0 : localMs));

    if (row.deleted) {
      /* honour a remote delete only if we have no unpushed local edits */
      if (!localModified) { local.splice(idx, 1); rebuildIndex(); changed++; }
      else cloudRecordConflict(kind, row.id);
      continue;
    }
    if (remoteNewer && !localModified) { local[idx] = rec; changed++; }
    else if (remoteNewer && localModified && kind === "patients" && cloudMergePatientOrders(prev, rec)) { changed++; }
    else if (remoteNewer && localModified) { cloudRecordConflict(kind, row.id); }
    /* else: local is newer or unchanged — keep it */
  }
  function rebuildIndex() {
    byId = Object.create(null);
    for (var k = 0; k < local.length; k++) byId[local[k].id] = k;
  }
  if (changed > 0) {
    CLOUD._suppress = true;
    try { save(local); } finally { CLOUD._suppress = false; }
  }
  return changed;
}

/* ── Two devices, one patient's orders (decision 37, fix 4) ──────────
   A patient record syncs whole. When this device and another both changed the
   same patient before either synced, the orders are merged order by order, by
   id, so neither device's order, result or review is lost or doubled. If the
   two copies differ only in their orders, that is the whole merge: the result
   is saved and pushed. If anything else differs too, the orders are still
   merged into this device's copy and the conflict is recorded as before.
   Returns true when the merge settled the conflict. */
function cloudOrderStamp(o) { return cloudEpoch(o.updated_at || o.reviewed_at || o.created_at); }
function cloudItemRank(it) { return !it ? -1 : it.status === "completed" ? 2 : it.status === "in_progress" ? 1 : 0; }
function cloudMergeOrder(a, b) {
  var base = cloudOrderStamp(b) > cloudOrderStamp(a) ? b : a, other = base === a ? b : a;
  var m = JSON.parse(JSON.stringify(base));
  var oi = Array.isArray(other.items) ? other.items : [];
  m.items = (Array.isArray(m.items) ? m.items : []).map(function (it, i) {
    var o = oi[i] && it && oi[i].code === it.code && oi[i].eye === it.eye ? oi[i] : null;
    return o && cloudItemRank(o) > cloudItemRank(it) ? JSON.parse(JSON.stringify(o)) : it;
  });
  if (!m.reviewed_at && other.reviewed_at) { m.reviewed_at = other.reviewed_at; m.reviewed_by = other.reviewed_by; m.review_note = other.review_note; m.status = "reviewed"; }
  var started = m.items.some(function (it) { return cloudItemRank(it) > 0; });
  if (m.status === "cancelled" && started) m.status = "ordered";       /* a result outweighs a cancel */
  if (typeof invRecomputeStatus === "function") invRecomputeStatus(m);
  m.updated_at = new Date(Math.max(cloudOrderStamp(a), cloudOrderStamp(b))).toISOString();
  return m;
}
function cloudMergeOrders(mine, theirs) {
  var out = [], at = Object.create(null);
  (Array.isArray(mine) ? mine : []).concat(Array.isArray(theirs) ? theirs : []).forEach(function (o) {
    if (!o || typeof o !== "object") return;
    if (!o.id) { out.push(o); return; }
    if (at[o.id] === undefined) { at[o.id] = out.length; out.push(o); }
    else out[at[o.id]] = cloudMergeOrder(out[at[o.id]], o);
  });
  return out;
}
function cloudMergePatientOrders(prev, rec) {
  var skip = { orders: 1, updated: 1 };
  function rest(p) { var c = {}; Object.keys(p).sort().forEach(function (k) { if (!skip[k] && k.indexOf("_cloud") !== 0) c[k] = p[k]; }); return JSON.stringify(c); }
  if (!Array.isArray(prev.orders) && !Array.isArray(rec.orders)) return false;
  prev.orders = cloudMergeOrders(prev.orders, rec.orders);
  if (rest(prev) !== rest(rec)) return false;
  prev._cloud_updated = rec._cloud_updated; prev._cloud_local = rec._cloud_local;   /* in step with the server's copy, then newer: pushed */
  prev.updated = new Date(Math.max(Date.now(), cloudEpoch(rec.updated) + 1)).toISOString();
  return true;
}

/* Conflicts are surfaced, not swallowed. */
function cloudRecordConflict(kind, id) {
  CLOUD.conflicts = CLOUD.conflicts || [];
  var key = kind + ":" + id;
  if (CLOUD.conflicts.indexOf(key) < 0) CLOUD.conflicts.push(key);
}
function cloudConflicts() { return (CLOUD.conflicts || []).slice(); }

/* Decrypt any ciphertext envelopes before merging. A row we cannot decrypt
   (no key on this device) is dropped from the batch with data=null so it is
   skipped rather than stored as ciphertext. */
function cloudDecryptRows(rows, cb) {
  if (!rows || !rows.length) { cb([]); return; }
  Promise.all(rows.map(function (row) {
    var payload = row.data;
    if (typeof phiIsEnvelope === "function" && phiIsEnvelope(payload)) {
      return phiDecrypt(payload)
        .then(function (obj) { return { id: row.id, data: obj, updated_at: row.updated_at, deleted: row.deleted }; })
        .catch(function () { CLOUD.unreadable = CLOUD.unreadable || {}; CLOUD.unreadable[row.id] = true; return { id: row.id, data: null, updated_at: row.updated_at, deleted: row.deleted }; });
    }
    return Promise.resolve({ id: row.id, data: payload, updated_at: row.updated_at, deleted: row.deleted });
  })).then(cb).catch(function () { cb([]); });
}

/* Sync has merged rows from another device. Announce it; do not decide what
   the screen should do about it.

   This used to call renderHome() by name and look up "pgHome" itself, which
   made the synchronisation layer depend on one specific page of the UI —
   the bottom of the stack reaching up to the top. js/ui-storage-banners.js
   now subscribes and repaints Home only when Home is what is on screen.
   (H-1, kept: the element is `pgHome`; the original code looked for a
   `page-home` that never existed, so changes merged but never repainted.)

   evEmit never throws, so rendering still cannot break sync. */
function cloudRerender() {
  if (typeof evEmit === "function") evEmit("sync:applied", null);
}

/* ── pull, paginated (backend audit BE-5) ──

   The old pull asked for every row with no limit, no ordering and no cursor:

       /rest/v1/visits?select=id,data,updated_at,deleted

   PostgREST caps a response at the project's `db-max-rows` (Supabase ships a
   default). Past that cap the server returns the first page and says nothing
   the client looks at — so a clinic that grows past it stops receiving the
   rest of its own records, forever, silently. There is no error, no banner,
   and no way for the clinician to tell: the dashboard simply shows a subset
   and the two devices quietly diverge. Nothing in the codebase set a limit,
   so the ceiling was whatever the server happened to be configured with.

   Now it pages by keyset on `updated_at`, which is indexed by ordering and is
   the column the merge already reasons about. Keyset rather than offset
   because rows are being written while we read: OFFSET would skip or repeat
   records across pages, and a skipped record is a lost record.

   Two rows can share a millisecond, so a page boundary that landed inside a
   tie would drop the rest of that tie. The cursor therefore uses `gte` and
   the ids already seen are filtered out — one row of overlap per page, which
   is cheap and correct, rather than `gt` which is cheap and wrong. */
var CLOUD_PAGE_SIZE = 500;
var CLOUD_MAX_PAGES = 200;          /* 100k rows; a stop, not a target */

/* ── Where the last complete pull got to ──
   Every start, and every 12 seconds while the live socket was down, used to
   download the WHOLE clinic again: on a free plan with 5 GB a month, one busy
   clinic on a poor connection could use that up in a day. The server's stamp
   of the last row applied is kept per clinic, and the next pull starts two
   minutes before it (rows committed out of order fall inside the overlap).
   It only moves when every row was applied, and a full pull still runs once a
   week and after a new passphrase or a restore. */
var CLOUD_CURSOR_KEY = "entopic_cloud_cursor";
var CLOUD_CURSOR_OVERLAP_MS = 120000;
var CLOUD_FULL_PULL_MS = 7 * 86400000;

function cloudCursorLoad() {
  try {
    var c = JSON.parse(localStorage.getItem(CLOUD_CURSOR_KEY) || "null");
    if (c && typeof c === "object" && c.clinic === CLOUD.clinicId && Date.now() - cloudEpoch(c.full_at) < CLOUD_FULL_PULL_MS) return c;
  } catch (e) { /* unreadable → full pull */ }
  return { clinic: CLOUD.clinicId, full_at: new Date().toISOString(), at: {} };
}
function cloudCursorSave(kind, at) {
  var c = cloudCursorLoad();
  c.at = c.at || {};
  c.at[kind] = at;
  try { localStorage.setItem(CLOUD_CURSOR_KEY, JSON.stringify(c)); } catch (e) { /* the next pull is a full one */ }
}
function cloudCursorReset() { try { localStorage.removeItem(CLOUD_CURSOR_KEY); } catch (e) {} }

function cloudPullKind(kind, done) {
  var acc = [], seen = Object.create(null), pages = 0, whole = true;
  var from = cloudEpoch((cloudCursorLoad().at || {})[kind]);
  var cursor = from ? new Date(from - CLOUD_CURSOR_OVERLAP_MS).toISOString() : "";
  function finish(last) {
    cloudDecryptRows(acc, function (dec) {
      CLOUD._pullHeld = false;
      var n = cloudMergeRows(kind, dec);
      if (whole && last && !CLOUD._pullHeld) cloudCursorSave(kind, last);
      done(n);
    });
  }

  function page() {
    /* H-6: only live rows; a soft-deleted row is handled by its tombstone,
       not resurrected. */
    var q = "/rest/v1/" + kind + "?select=id,data,updated_at,deleted" +
            "&order=updated_at.asc&limit=" + CLOUD_PAGE_SIZE +
            (cursor ? "&updated_at=gte." + encodeURIComponent(cursor) : "");
    cloudApi(q, {}, function (err, rows) {
      if (err) {
        /* Merge what we did get. A partial pull is not a failed pull — every
           row already fetched is a real row, and dropping them would mean an
           unreliable network could keep a device permanently behind. */
        whole = false; CLOUD._pullFailed = true;
        if (acc.length) finish("");
        else done(0);
        return;
      }
      rows = rows || [];
      var fresh = 0, last = cursor;
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        if (!r || !r.id || seen[r.id]) continue;   /* the deliberate one-row overlap */
        seen[r.id] = true;
        acc.push(r);
        fresh++;
        if (r.updated_at) last = r.updated_at;
      }
      pages++;

      var full = rows.length >= CLOUD_PAGE_SIZE;
      /* A full page that advanced nothing means every row in it shares one
         timestamp — the cursor cannot move without skipping them. Stop and
         say so rather than loop forever or silently truncate. */
      if (full && fresh === 0) {
        CLOUD.lastError = "sync paused: more than " + CLOUD_PAGE_SIZE + " " + kind +
          " share one timestamp and cannot be paged through";
        full = false; whole = false;
      }
      if (full && pages >= CLOUD_MAX_PAGES) {
        CLOUD.lastError = "sync stopped after " + (pages * CLOUD_PAGE_SIZE) + " " + kind +
          " — more remain; contact support rather than assuming this device is up to date";
        full = false; whole = false;
      }
      if (full) { cursor = last; page(); return; }
      finish(last);
    });
  }
  page();
}

function cloudPull(cb) {
  if (!cloudSignedIn()) { cb && cb(); return; }
  var pending = 2, changed = 0, clinic = CLOUD.clinicId;
  CLOUD._pullFailed = false;
  function done(n) { changed += n; if (--pending === 0) { if (!CLOUD._pullFailed) CLOUD.pulledFor = clinic; if (changed) cloudRerender(); CLOUD.lastSync = new Date().toISOString(); cb && cb(changed); } }
  cloudPullKind("patients", done);
  cloudPullKind("visits", done);
}
