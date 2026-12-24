/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — BACKUP FILES, SCANS AND THE ADMIN SWITCHES (v1.19.0)  */
/*                                                                  */
/* THE GAPS THIS CLOSES (found 2026-12-21)                          */
/*                                                                  */
/* cloud-replication.js sends patients and visits. Nothing else of  */
/* a clinic's work ever left the device by itself: not the audit    */
/* trail, consents, retention holds, sign-offs, classes or          */
/* settings. Scans and photos were "uploaded" to a storage bucket   */
/* that did not exist, and the failure was never shown. And no      */
/* backup FILE reached the server at all.                           */
/*                                                                  */
/* WHAT IT DOES                                                     */
/*   1. Switches. One row per kind of copying on the server, read   */
/*      by every device and kept for offline use. The server also   */
/*      refuses what is switched off (migration 012), so a device   */
/*      that has not heard yet cannot get round it.                 */
/*   2. Backup files. Once a day, when something changed, the same  */
/*      complete backup the Export button makes is compressed,      */
/*      encrypted with the CLINIC'S passphrase key on this device,  */
/*      uploaded to the clinic's own folder, read back and checked. */
/*   3. Scans and photos, encrypted the same way, one file each,    */
/*      sent when added and re-checked against the server daily.    */
/*   4. Restore, onto this device or a new one, through the same    */
/*      careful import as a backup file from disk.                  */
/*                                                                  */
/* WHO CAN READ THEM: people in the clinic who hold the passphrase. */
/* The server and Entopic's operator hold locked files only. What   */
/* the operator CAN read is a separate thing with its own yes:      */
/* js/cloud-owner.js.                                               */
/*                                                                  */
/* Nothing here is awaited by the exam. Load after storage-backup.js*/
/* and storage-autobackup.js.                                       */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

/* ═══ 1. SWITCHES ═══ */

/* `off` says what happens to what already exists, word for word on screen. */
var SYNC_SWITCHES = [
  { key: "record_sync", label: "Patient records and reports", def: true,
    what: "Every patient and visit, sent as it is saved, locked with the clinic's passphrase.",
    off: "New and changed records stay on the device they were made on. Records already on the server stay there, still locked. Deletions still go through." },
  { key: "server_backups", label: "Backup files on the server", def: true,
    what: "One complete backup a day from each device, locked with the clinic's passphrase.",
    off: "No new backup files. The ones already made stay and can still be restored." },
  { key: "scan_copies", label: "Scans and photos on the server", def: true,
    what: "Attached files, one by one, locked with the clinic's passphrase.",
    off: "New scans stay on the device they were added on. Copies already made stay and still open on the clinic's other devices." },
  { key: "device_backups", label: "Automatic copies on each user's device", def: true,
    what: "The last 7 automatic copies, kept inside the app on each person's own device.",
    off: "No new automatic copies. The ones already on a device stay there and can still be restored." },
  { key: "owner_copies", label: "Readable reports for Entopic's owner", def: false,
    what: "Each patient's organised report, with their name, from clinics that agreed. Only the owner can open them.",
    off: "No new reports reach the owner. The ones already received stay until the clinic withdraws or deletes the patient." }
];
var SYNC_SWITCH_KEY = "entopic_sync_switches";
var SYNC_SWITCH_FRESH_MS = 5 * 60000;            /* signed in */
var SYNC_SWITCH_IDLE_MS = 55 * 60000;            /* signed out: at each hourly look */
var _syncSwitches = null, _syncSwitchBusy = null;

function syncSwitchState() {
  if (_syncSwitches) return _syncSwitches;
  var s = null;
  try { s = JSON.parse(localStorage.getItem(SYNC_SWITCH_KEY) || "null"); } catch (e) { s = null; }
  _syncSwitches = (s && typeof s === "object" && s.on && typeof s.on === "object") ? s : { on: {}, at: 0, changed: {} };
  return _syncSwitches;
}
/* The last known state; the declared default before the first answer. */
function syncSwitchOn(key) {
  var on = syncSwitchState().on;
  if (Object.prototype.hasOwnProperty.call(on, key)) return on[key] === true;
  for (var i = 0; i < SYNC_SWITCHES.length; i++) if (SYNC_SWITCHES[i].key === key) return SYNC_SWITCHES[i].def;
  return false;
}
function _syncSwitchKeep(on, changed, missing) {
  _syncSwitches = { on: on, changed: changed || {}, at: Date.now(), server: CLOUD_CONFIG.url, missing: missing === true };
  try { localStorage.setItem(SYNC_SWITCH_KEY, JSON.stringify(_syncSwitches)); } catch (e) { /* asked again next start */ }
}
/* The server is there but has no switches, backups or scans: migration 012 has
   not been run on it. "Off" then has another reason, and is asked again soon. */
function syncServerMissing() { return syncSwitchState().missing === true; }
function syncOffWhy() { return syncServerMissing() ? "Not set up on the server yet" : "Switched off by Entopic's administrator"; }
/* Ask the server. Quietly keeps the last answer when it cannot be reached. */
function syncSwitchesRefresh(cb, force) {
  cb = cb || function () {};
  if (typeof cloudEnabled !== "function" || !cloudEnabled()) { cb(); return; }
  var s = syncSwitchState(), age = Date.now() - (s.at || 0);
  if (!force && s.server === CLOUD_CONFIG.url && age < (cloudSignedIn() || s.missing ? SYNC_SWITCH_FRESH_MS : SYNC_SWITCH_IDLE_MS)) { cb(); return; }
  if (_syncSwitchBusy) { _syncSwitchBusy.push(cb); return; }
  _syncSwitchBusy = [cb];
  cloudApi("/rest/v1/sync_switches?select=key,enabled,updated_at", { anon: true }, function (err, rows, status) {
    var waiting = _syncSwitchBusy; _syncSwitchBusy = null;
    if (!err && Array.isArray(rows)) {
      var on = {}, changed = {};
      rows.forEach(function (r) { if (r && r.key) { on[r.key] = r.enabled === true; changed[r.key] = r.updated_at || ""; } });
      _syncSwitchKeep(on, changed);
    } else if (status === 404) {
      /* A server without migration 012: records still sync, and there is
         nowhere to put files. */
      _syncSwitchKeep({ record_sync: true, server_backups: false, scan_copies: false, device_backups: true, owner_copies: false }, null, true);
    }
    waiting.forEach(function (f) { try { f(); } catch (e) {} });
  });
}


/* ═══ 2. BYTES TO AND FROM THE SERVER ═══ */

var CLOUD_BACKUP_BUCKET = "clinic-backups", CLOUD_FILE_BUCKET = "clinic-files";
var CLOUD_OBJECT_MAX = 50 * 1024 * 1024;         /* the server's limit per file */

/* One Storage request as the signed-in user; an expired sign-in is renewed
   once. Resolves the Response, or rejects when there is no connection. */
function cloudStorage(method, path, body, type, _again) {
  var headers = { apikey: CLOUD_CONFIG.anonKey, Authorization: "Bearer " + ((CLOUD.session && CLOUD.session.access_token) || "") };
  if (type) headers["Content-Type"] = type;
  return fetch(CLOUD_CONFIG.url + "/storage/v1/" + path, { method: method, headers: headers, body: body }).then(function (r) {
    if (r.ok || _again || (r.status !== 400 && r.status !== 401 && r.status !== 403)) return r;
    return r.clone().text().then(function (t) {
      if (!/jwt|exp|expired/i.test(t) || !CLOUD.session || !CLOUD.session.refresh_token) return r;
      return new Promise(function (resolve, reject) {
        cloudRefreshToken(function (ok) {
          if (!ok) { resolve(r); return; }
          cloudStorage(method, path, body, type, true).then(resolve, reject);
        });
      });
    });
  });
}
/* A file already there under the same name is the same file: ids are never reused. */
function cloudObjectPut(bucket, path, bytes) {
  if (bytes.length > CLOUD_OBJECT_MAX) return Promise.reject(new Error("it is larger than the server's 50 MB limit for one file"));
  return cloudStorage("POST", "object/" + bucket + "/" + path, new Blob([bytes], { type: "application/octet-stream" }), "application/octet-stream")
    .then(function (r) {
      if (r.ok) return true;
      return r.text().then(function (t) {
        if (r.status === 409 || /duplicate|already exists/i.test(t)) return true;
        throw new Error("the server refused the file (" + r.status + ")");
      });
    });
}
function cloudObjectGet(bucket, path) {
  return cloudStorage("GET", "object/authenticated/" + bucket + "/" + path).then(function (r) {
    if (!r.ok) throw new Error(r.status === 404 || r.status === 400 ? "the file is not on the server" : "the server answered " + r.status);
    return r.arrayBuffer();
  });
}
function cloudObjectsRemove(bucket, paths) {
  if (!paths.length) return Promise.resolve(true);
  return cloudStorage("DELETE", "object/" + bucket, JSON.stringify({ prefixes: paths }), "application/json").then(function (r) { return r.ok; });
}
function cloudCall(path, opts) {
  return new Promise(function (resolve, reject) {
    cloudApi(path, opts || {}, function (err, data) { if (err) reject(err); else resolve(data); });
  });
}
function cloudSha256(bytes) {
  return crypto.subtle.digest("SHA-256", bytes).then(function (h) { return phiBytesToHex(new Uint8Array(h)); });
}
function _cbPipe(bytes, stream) {
  return new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer().then(function (b) { return new Uint8Array(b); });
}


/* ═══ 3. BACKUP FILES ═══ */

var CLOUD_BACKUP_GAP_MS = 20 * 3600000;          /* one a day, whenever the day starts */
var CLOUD_BACKUP_REFRESH_MS = 7 * 86400000;      /* unchanged: still one a week */
var CLOUD_BACKUP_KEEP = 5;                       /* newest per device */
var CLOUD_BACKUP_STATE = "entopic_cloud_backup_state";
var CLOUD_BACKUP_OWN = "entopic_cloud_backup_own";   /* "off" = this device opted out */
var _cbRunning = null;

function cloudBackupState() {
  try { return JSON.parse(localStorage.getItem(CLOUD_BACKUP_STATE) || "null") || {}; } catch (e) { return {}; }
}
function _cbStateSet(patch) {
  var s = cloudBackupState();
  for (var k in patch) if (Object.prototype.hasOwnProperty.call(patch, k)) s[k] = patch[k];
  try { localStorage.setItem(CLOUD_BACKUP_STATE, JSON.stringify(s)); } catch (e) {}
  return s;
}
/* When this device's records were last known to be whole in a file on the
   server, or 0. js/storage-autobackup.js counts that as a copy off the device. */
function cloudBackupHeldAt() {
  var s = cloudBackupState();
  if (!CLOUD.clinicId || s.clinic !== CLOUD.clinicId) return 0;
  return Math.max(Date.parse(s.at) || 0, Date.parse(s.same) || 0);
}
function cloudBackupOwnOn() { try { return localStorage.getItem(CLOUD_BACKUP_OWN) !== "off"; } catch (e) { return true; } }
function cloudBackupOwnSet(on) {
  try { if (on) localStorage.removeItem(CLOUD_BACKUP_OWN); else localStorage.setItem(CLOUD_BACKUP_OWN, "off"); } catch (e) {}
  if (typeof logAudit === "function") logAudit("cloud_backup_" + (on ? "on" : "off"), "Backup files on the server turned " + (on ? "on" : "off") + " for this device", {});
}

/* A name for this device in the list of backups. Random, and not the usage
   counter's id: those counts are anonymous and must stay unlinkable. */
function cloudDeviceId() {
  var id = "";
  try { id = localStorage.getItem("entopic_device_id") || ""; } catch (e) {}
  if (!/^[A-Za-z0-9_-]{8,64}$/.test(id)) {
    var b = new Uint8Array(8); crypto.getRandomValues(b);
    id = "d" + phiBytesToHex(b);
    try { localStorage.setItem("entopic_device_id", id); } catch (e) {}
  }
  return id;
}
function cloudDeviceLabel() {
  var ua = (typeof navigator !== "undefined" && navigator.userAgent) || "";
  var os = /android/i.test(ua) ? "Android phone or tablet" : /iphone/i.test(ua) ? "iPhone" : /ipad/i.test(ua) ? "iPad" :
    /windows/i.test(ua) ? "Windows computer" : /mac os/i.test(ua) ? "Mac" : /linux|cros/i.test(ua) ? "Linux computer" : "This device";
  var br = /edg\//i.test(ua) ? "Edge" : /firefox/i.test(ua) ? "Firefox" : /chrome|crios/i.test(ua) ? "Chrome" : /safari/i.test(ua) ? "Safari" : "";
  return os + (br ? ", " + br : "");
}

/* Why a backup cannot be made right now, or "" when it can. */
function cloudBackupBlocked() {
  if (typeof cloudSignedIn !== "function" || !cloudSignedIn()) return "sign in and choose a clinic first";
  if (typeof phiArmed !== "function" || !phiArmed()) return "turn on patient-data sync and set the clinic passphrase first";
  if (!syncSwitchOn("server_backups")) return syncServerMissing() ? "backup files are not set up on the server yet" : "backup files are switched off by Entopic's administrator";
  if (typeof storageCorruptStores === "function" && storageCorruptStores().length) return "part of this device's storage is damaged, and a backup now would hold the damage";
  if (typeof vaultEnabled === "function" && vaultEnabled() && typeof vaultUnlocked === "function" && !vaultUnlocked()) return "the record vault is locked";
  if (typeof recordsNotReadyMessage === "function" && recordsNotReadyMessage()) return "the records are still opening";
  return "";
}

/* Everything the Export button writes, plus which clinic it belongs to and
   which scans go with it. */
function cloudBackupPayload() {
  var p = buildBackupPayload(), practice = cloudPracticeIds();
  if (Array.isArray(p.patients)) p.patients = p.patients.filter(function (r) { return !cloudIsPractice("patients", r, practice); });
  if (Array.isArray(p.visits)) p.visits = p.visits.filter(function (r) { return !cloudIsPractice("visits", r, practice); });
  p.cloud_clinic = CLOUD.clinicId;
  p.scans = cloudFileRecords(p.patients, p.visits).map(function (f) { return { id: f.id, type: f.type || "", size: f.size || 0 }; });
  return p;
}
/* What decides "nothing changed": the content, without the stamps and logs
   that move every time the app is opened. */
function _cbFingerprint(p) {
  var q = {};
  for (var k in p) {
    if (!Object.prototype.hasOwnProperty.call(p, k)) continue;
    if (k === "exported" || k === "performance" || k === "audit" || k === "autobackup" || k === "archive_auto") continue;
    q[k] = p[k];
  }
  return cloudSha256(new TextEncoder().encode(JSON.stringify(q)));
}

/* bytes: [1 = gzip | 0 = plain] then the JSON, sealed with the clinic key. */
function cloudBackupPack(payload) {
  var raw = new TextEncoder().encode(JSON.stringify(payload));
  var zip = typeof CompressionStream !== "undefined"
    ? _cbPipe(raw, new CompressionStream("gzip")).then(function (z) { return { f: 1, b: z }; }, function () { return { f: 0, b: raw }; })
    : Promise.resolve({ f: 0, b: raw });
  return zip.then(function (z) {
    var out = new Uint8Array(1 + z.b.length);
    out[0] = z.f; out.set(z.b, 1);
    return phiEncryptBytes(out);
  });
}
function cloudBackupUnpack(buf) {
  return phiDecryptBytes(buf).then(function (pt) {
    var b = new Uint8Array(pt), body = b.slice(1);
    if (b[0] !== 1) return body;
    if (typeof DecompressionStream === "undefined") throw new Error("This browser cannot unpack the file. Use a current Chrome, Edge, Firefox or Safari.");
    return _cbPipe(body, new DecompressionStream("gzip"));
  }, function () { throw new Error("This backup was locked with a different clinic passphrase, or the file is damaged."); })
    .then(function (json) { return JSON.parse(new TextDecoder().decode(json)); });
}

/* Make one. Resolves { ok, reason?, skipped?, row? }; never throws. */
function cloudBackupNow(opts) {
  opts = opts || {};
  if (_cbRunning) return _cbRunning;
  var why = cloudBackupBlocked();
  if (!why && !opts.manual && !cloudBackupOwnOn()) why = "turned off on this device";
  if (why) return Promise.resolve({ ok: false, reason: why });
  var st = cloudBackupState();
  if (st.clinic !== CLOUD.clinicId) st = _cbStateSet({ clinic: CLOUD.clinicId, at: "", same: "", print: "", checked: "", patients: 0 });
  if (!opts.manual && Date.now() - (Date.parse(st.at) || 0) < CLOUD_BACKUP_GAP_MS) return Promise.resolve({ ok: true, skipped: true });

  var payload, print, bytes, sha, path, clinic = CLOUD.clinicId, now = new Date().toISOString(), counts;
  _cbRunning = Promise.resolve().then(function () {
    payload = cloudBackupPayload();
    counts = { patients: payload.patients.length, visits: payload.visits.length, files: payload.scans.length };
    return _cbFingerprint(payload);
  }).then(function (p) {
    print = p;
    if (!opts.manual && print === st.print && Date.now() - (Date.parse(st.at) || 0) < CLOUD_BACKUP_REFRESH_MS) {
      _cbStateSet({ same: new Date().toISOString() });       /* the last one still holds everything */
      return { ok: true, skipped: true };
    }
    if (!counts.patients && !counts.visits && !opts.manual) return { ok: true, skipped: true };   /* nothing to protect yet */
    return cloudBackupPack(payload).then(function (b) { bytes = b; return cloudSha256(bytes); }).then(function (h) {
      sha = h;
      path = clinic + "/" + cloudDeviceId() + "/" + now.replace(/[:.]/g, "-") + "-" + sha.slice(0, 8) + ".entb";
      return cloudObjectPut(CLOUD_BACKUP_BUCKET, path, bytes);
    }).then(function () {
      /* Read it back and open it: always when asked for by hand, otherwise
         once a week, because downloads are what the free plan has least of. */
      if (!opts.manual && Date.now() - (Date.parse(st.checked) || 0) < CLOUD_BACKUP_REFRESH_MS) return false;
      return cloudObjectGet(CLOUD_BACKUP_BUCKET, path).then(function (back) {
        return cloudSha256(back).then(function (h2) {
          if (h2 !== sha) throw new Error("the copy on the server does not match what was sent");
          return cloudBackupUnpack(back);
        });
      }).then(_cbFingerprint).then(function (p2) {
        if (p2 !== print) throw new Error("the copy on the server opened, but its contents differ");
        return true;
      });
    }).then(function (checked) {
      return cloudCall("/rest/v1/clinic_backups?select=id,created_at", { method: "POST", prefer: "return=representation", body: [{
        clinic_id: clinic, device_id: cloudDeviceId(), device_label: cloudDeviceLabel(), path: path, bytes: bytes.length, sha256: sha,
        patients: counts.patients, visits: counts.visits, files: counts.files,
        app_version: (typeof APP_VERSION !== "undefined") ? APP_VERSION : "", manual: !!opts.manual
      }] }).then(function (rows) {
        var shrunk = counts.patients < (st.patients || 0) / 2;
        _cbStateSet({ at: now, print: print, patients: counts.patients, visits: counts.visits, bytes: bytes.length, error: "",
                      checked: checked ? now : st.checked });
        if (typeof logAudit === "function") logAudit("cloud_backup_made", "Encrypted backup sent to the server: " + counts.patients + " patients, " +
          counts.visits + " visits" + (checked ? ", read back and checked" : ""), {});
        if (typeof evEmit === "function") evEmit("backup:server", null);
        /* A device that suddenly holds far fewer patients must not push the
           fuller backups out of the list. */
        return (shrunk ? Promise.resolve() : cloudBackupPrune()).then(function () { return { ok: true, row: (rows && rows[0]) || null, checked: checked, counts: counts }; });
      });
    }).catch(function (e) {
      if (path) cloudObjectsRemove(CLOUD_BACKUP_BUCKET, [path]).catch(function () {});
      throw e;
    });
  }).catch(function (e) {
    var m = (e && e.message) || "it could not be sent";
    _cbStateSet({ error: m, error_at: now });
    return { ok: false, reason: m };
  }).then(function (r) { _cbRunning = null; return r; });
  return _cbRunning;
}

var CLOUD_BACKUP_COLS = "id,device_id,device_label,path,bytes,sha256,patients,visits,files,app_version,manual,created_at,user_id";
function cloudBackupList() {
  return cloudCall("/rest/v1/clinic_backups?clinic_id=eq." + encodeURIComponent(CLOUD.clinicId) + "&select=" + CLOUD_BACKUP_COLS +
    "&order=created_at.desc&limit=100").then(function (r) { return Array.isArray(r) ? r : []; });
}
function cloudBackupDelete(rows) {
  if (!rows.length) return Promise.resolve(0);
  return cloudObjectsRemove(CLOUD_BACKUP_BUCKET, rows.map(function (r) { return r.path; })).then(function (ok) {
    if (!ok) return 0;
    return cloudCall("/rest/v1/clinic_backups?id=in.(" + rows.map(function (r) { return r.id; }).join(",") + ")", { method: "DELETE" })
      .then(function () { return rows.length; });
  });
}
/* This device's older files beyond the newest five; and, once a patient has
   been ERASED under the retention schedule, every backup made before that,
   because an erased record must not live on in them. */
function cloudBackupPrune() {
  return cloudBackupList().then(function (rows) {
    var mine = rows.filter(function (r) { return r.device_id === cloudDeviceId(); });
    var drop = mine.slice(CLOUD_BACKUP_KEEP);
    var erased = 0;
    if (typeof retentionLoad === "function") retentionLoad().disposals.forEach(function (d) { erased = Math.max(erased, Date.parse(d && d.disposed_at) || 0); });
    rows.forEach(function (r) { if (erased && Date.parse(r.created_at) < erased && drop.indexOf(r) < 0) drop.push(r); });
    return cloudBackupDelete(drop);
  }).catch(function () { return 0; });       /* tried again after the next one */
}

/* A record was erased: back up without it now, so the files that still hold
   it can go (cloudBackupPrune). */
function cloudBackupAfterErase() {
  if (!cloudFilesReady()) return;
  _cbStateSet({ at: "", print: "" });
  setTimeout(function () { cloudBackupNow({ manual: true }); }, 3000);
}

/* Download, check and open one backup. Restoring it is the ordinary import. */
function cloudBackupOpen(row) {
  return cloudObjectGet(CLOUD_BACKUP_BUCKET, row.path).then(function (buf) {
    return cloudSha256(buf).then(function (h) {
      if (row.sha256 && h !== row.sha256) throw new Error("This backup file was altered or damaged on the server.");
      return cloudBackupUnpack(buf);
    });
  });
}
/* Restoring replaces every record on this device. On a shared clinic terminal
   that is the administrator's to do; on a person's own device it is theirs.
   Never for a visitor without an account: the records are not theirs. */
function cloudRestoreAllowed() {
  if (typeof isGuest === "function" && isGuest()) return false;
  return (typeof isAdmin === "function" && isAdmin()) || !(typeof clinicModeOn === "function" && clinicModeOn());
}
/* The server's file holds no practice exams, and a restore replaces what this
   device has, so this device's own practice exams are carried over. */
function cloudKeepPractice(payload) {
  if (!payload || !Array.isArray(payload.patients) || !Array.isArray(payload.visits)) return payload;
  var ids = cloudPracticeIds(), have = Object.create(null);
  payload.patients.forEach(function (r) { if (r && r.id) have[r.id] = true; });
  payload.patients = payload.patients.concat(loadPatients().filter(function (r) { return r && ids[r.id] && !have[r.id]; }));
  var seen = Object.create(null);
  payload.visits.forEach(function (v) { if (v && v.id) seen[v.id] = true; });
  payload.visits = payload.visits.concat(loadVisits().filter(function (v) { return v && cloudIsPractice("visits", v, ids) && !seen[v.id]; }));
  return payload;
}
function cloudBackupRestore(row) {
  return cloudBackupOpen(row).then(function (payload) {
    payload = cloudKeepPractice(payload);
    cloudFilesWanted(true);                    /* bring the scans back too, after the reload */
    _importDecoded(payload);
    return payload;
  });
}


/* ═══ 4. THE RIGHT PASSPHRASE ═══ */

/* A second device given a mistyped passphrase used to accept it, lock its new
   records with a key nobody else had, and skip everyone else's as unreadable,
   without a word. The passphrase is now tried on something the clinic has
   already stored before it is kept. */
function cloudSetPassphrase(pass, clinicId) {
  return phiSetPassphrase(pass, clinicId).then(function () {
    if (!cloudSignedIn()) return true;
    return cloudCall("/rest/v1/patients?clinic_id=eq." + encodeURIComponent(clinicId) + "&deleted=eq.false&select=data&order=updated_at.asc&limit=1")
      .then(function (rows) {
        var env = rows && rows[0] && rows[0].data;
        if (!phiIsEnvelope(env)) {                          /* first device of a new clinic */
          if (String(pass).length >= PHI_PASSPHRASE_MIN_NEW) return true;
          phiClearKey();
          throw new Error("A new clinic's passphrase must be at least " + PHI_PASSPHRASE_MIN_NEW + " characters.");
        }
        return phiDecrypt(env).then(function () { return true; }, function () {
          phiClearKey();
          throw new Error("That is not the passphrase this clinic's records are locked with. Check it with a colleague whose device already syncs.");
        });
      }, function () {
        phiClearKey();
        throw new Error("Could not check the passphrase with the server. Connect to the internet and try again.");
      });
  });
}


/* ═══ 5. SCANS AND PHOTOS ═══ */

/* Every attachment record in these patients and visits: exam attachments,
   patient documents and investigation reports. */
function cloudFileRecords(patients, visits) {
  var out = [], seen = Object.create(null);
  function take(list) {
    (Array.isArray(list) ? list : []).forEach(function (f) {
      if (f && typeof f === "object" && /^[A-Za-z0-9_-]{4,60}$/.test(String(f.id || "")) && !seen[f.id] && (f.store || f.dataUrl)) { seen[f.id] = true; out.push(f); }
    });
  }
  (patients || []).forEach(function (p) {
    if (!p) return;
    take(p.attachments);
    (Array.isArray(p.orders) ? p.orders : []).forEach(function (o) {
      (o && Array.isArray(o.items) ? o.items : []).forEach(function (it) { if (it) take(it.files); });
    });
  });
  (visits || []).forEach(function (v) { if (v && v.data && v.data.inv) take(v.data.inv.attachments); });
  return out;
}
function cloudFilePath(id) { return CLOUD.clinicId + "/" + encodeURIComponent(id); }
function cloudFilesReady() {
  return typeof cloudSignedIn === "function" && cloudSignedIn() && typeof phiArmed === "function" && phiArmed();
}
/* The names already on the server for this clinic. */
function cloudFilesListed() {
  var names = Object.create(null);
  function page(offset) {
    return cloudStorage("POST", "object/list/" + CLOUD_FILE_BUCKET, JSON.stringify({ prefix: CLOUD.clinicId, limit: 1000, offset: offset,
      sortBy: { column: "name", order: "asc" } }), "application/json").then(function (r) {
      if (!r.ok) throw new Error("the list of scans could not be read");
      return r.json();
    }).then(function (rows) {
      (rows || []).forEach(function (o) { if (o && o.name) names[decodeURIComponent(o.name)] = true; });
      return (rows && rows.length === 1000) ? page(offset + 1000) : names;
    });
  }
  return page(0);
}
/* Send what the server lacks; after a restore, fetch what this device lacks. */
function cloudFilesSync() {
  if (!cloudFilesReady()) return Promise.resolve({ sent: 0, fetched: 0, failed: 0 });
  var practice = cloudPracticeIds();
  var res = { sent: 0, fetched: 0, failed: 0 }, recs = cloudFileRecords(
    loadPatients().filter(function (r) { return !cloudIsPractice("patients", r, practice); }),
    loadVisits().filter(function (r) { return !cloudIsPractice("visits", r, practice); }));
  if (!recs.length) return Promise.resolve(res);
  var send = syncSwitchOn("scan_copies"), fetchToo = cloudFilesWanted();
  return cloudFilesListed().then(function (there) {
    return recs.reduce(function (chain, rec) {
      return chain.then(function () {
        if (rec.store === "inline") {
          return (there[rec.id] || !send) ? null : fsCloudUpload(rec).then(function (r) { if (r.ok) res.sent++; else res.failed++; });
        }
        if (there[rec.id] && !fetchToo) return null;
        return fsGet(rec.id).catch(function () { return null; }).then(function (have) {
          if (!there[rec.id]) return (!have || !send) ? null : fsCloudUpload(rec).then(function (r) { if (r.ok) res.sent++; else res.failed++; });
          return have ? null : cloudFileFetch(rec).then(function () { res.fetched++; }, function () { res.failed++; });
        });
      });
    }, Promise.resolve());
  }).then(function () {
    if (fetchToo && !res.failed) cloudFilesWanted(false);
    _cbStateSet({ files_at: new Date().toISOString(), files_failed: res.failed });
    return res;
  });
}
/* One scan from the server into this device's own store. */
function cloudFileFetch(rec) {
  return cloudObjectGet(CLOUD_FILE_BUCKET, cloudFilePath(rec.id)).then(phiDecryptBytes).then(function (buf) {
    var blob = new Blob([buf], { type: rec.type || "application/octet-stream" });
    return fsSealForStore(blob).then(function (stored) { return fsPut(rec.id, stored); }).then(function () { return blob; });
  });
}
/* After a restore this device should hold every scan, not only those opened. */
function cloudFilesWanted(set) {
  try {
    if (set === true) localStorage.setItem("entopic_files_wanted", "1");
    else if (set === false) localStorage.removeItem("entopic_files_wanted");
    return localStorage.getItem("entopic_files_wanted") === "1";
  } catch (e) { return false; }
}
/* Deletions queued by cloudEnqueueDelete("files", id). */
function cloudFilesDrainDeletes() {
  var mine = CLOUD.tombstones.filter(function (t) { return t.kind === "files"; });
  if (!mine.length || !cloudFilesReady()) return;
  cloudObjectsRemove(CLOUD_FILE_BUCKET, mine.map(function (t) { return cloudFilePath(t.id); })).then(function (ok) {
    if (!ok) return;
    CLOUD.tombstones = CLOUD.tombstones.filter(function (t) { return mine.indexOf(t) < 0; });
    cloudTombstonesPersist();
  }, function () { /* offline: still queued */ });
}


/* ═══ 6. WHEN IT RUNS ═══ */

/* A minute after opening, then hourly; each step decides whether it is due. */
function cloudBackupTick() {
  return new Promise(function (resolve) { syncSwitchesRefresh(resolve); }).then(function () {
    if (!cloudFilesReady()) return null;
    var st = cloudBackupState();
    var due = Date.now() - (Date.parse(st.files_at) || 0) > CLOUD_BACKUP_GAP_MS || cloudFilesWanted();
    return (due ? cloudFilesSync().catch(function () {}) : Promise.resolve()).then(function () { return cloudBackupNow(); });
  }).then(function (r) {
    if (typeof ownerShareDrain === "function") ownerShareDrain();
    return r;
  }).catch(function () { return null; });
}
if (typeof window !== "undefined" && typeof document !== "undefined") {
  setTimeout(cloudBackupTick, 45000);
  setInterval(cloudBackupTick, 3600000);
}
