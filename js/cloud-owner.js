/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — READABLE REPORTS FOR ENTOPIC'S OWNER                  */
/*                                                                  */
/* The founder asked (2026-12-21) to receive each patient's whole   */
/* organised report, with the patient's name. These are other       */
/* clinics' patients, so the founder's wish is not enough, and none */
/* of the conditions below is only a screen: migration 012 refuses  */
/* a copy on the server when any of the first three is missing.     */
/*                                                                  */
/*   1. The Admin switch for readable reports is on.                */
/*   2. This clinic's administrator agreed on screen, by name. The  */
/*      agreement is on record and can be withdrawn; withdrawing    */
/*      deletes every copy in the same step.                        */
/*   3. The clinic is on Entopic's own server. A practice on its    */
/*      own project sends nothing here.                             */
/*   4. THIS patient was given the privacy notice while the         */
/*      agreement stood, and did not say no. A record made earlier  */
/*      waits until its patient has been told. A "no" deletes the   */
/*      copy. (Checked on the device: the server cannot read it.)   */
/*                                                                  */
/* WHAT IS SENT: name, record number, age and sex; the organised    */
/* report of every visit; and the full exam record behind it. NOT   */
/* phone, email, postal address, scans, photos or earlier versions. */
/*                                                                  */
/* WHO CAN READ IT: each report is sealed on the clinic's device    */
/* with a fresh key, and that key with the owner's public key. The  */
/* private half is locked with the owner's passphrase and opens     */
/* only in the owner's browser. Entopic's server, its host and a    */
/* copied database hold nothing readable. Every time the owner      */
/* opens a clinic's reports the server writes it down in the same   */
/* step, and the clinic sees that list.                             */
/*                                                                  */
/* KNOWN LIMIT: the device takes the owner's public key from the    */
/* server, so somebody who controlled the server could offer their  */
/* own. Only the owner's verified Google sign-in may set it.        */
/*                                                                  */
/* Load after cloud-backup.js, clinical-record.js and               */
/* research-corpus.js; screens are in ui-backups.js.                */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

/* The wording a clinic agrees to (js/ui-backups.js, ownerShareTerms). */
var OWNER_SHARE_VERSION = "2026-12-21-draft";
var OWNER_SHARE_KEY = "entopic_owner_share";
var OWNER_SHARE_FRESH_MS = 10 * 60000;
var OWNER_SHARE_BATCH = 40;                    /* reports per run */
var OWNER_SHARE_SETTLE_MS = 10 * 60000;
var OWNER_SEALED_MAX = 1900000;                /* characters; the server takes 2 MB */
var _osState = null, _osBusy = null, _osTimer = null, _osDue = 0, _osAsked = "";


/* ═══ 1. WHAT THIS DEVICE KNOWS ═══ */

/* { clinic, at, agreement, copies, opened, sent: {patient id: mark}, remove: {patient id: 1} }
   Record ids and dates only; no name and nothing clinical. */
function ownerShareState() {
  if (_osState) return _osState;
  var s = null;
  try { s = JSON.parse(localStorage.getItem(OWNER_SHARE_KEY) || "null"); } catch (e) { s = null; }
  _osState = (s && typeof s === "object") ? s : { clinic: "", at: 0, agreement: null, copies: 0, opened: [] };
  _osState.sent = Object.assign(Object.create(null), _osState.sent);
  _osState.remove = Object.assign(Object.create(null), _osState.remove);
  return _osState;
}
function _osSave() { try { localStorage.setItem(OWNER_SHARE_KEY, JSON.stringify(ownerShareState())); } catch (e) { /* asked again next time */ } }
function _osReset(clinic) {
  _osState = { clinic: clinic || "", at: 0, agreement: null, copies: 0, opened: [], sent: Object.create(null), remove: Object.create(null) };
  _osAsked = "";
  _osSave();
}

/* Does this clinic share? From the last answer, so the notice stays right
   offline and when nobody is signed in to the server. */
function ownerShareAgreement() {
  var s = ownerShareState();
  if (!s.agreement || typeof cloudIsBuiltIn !== "function" || !cloudIsBuiltIn()) return null;
  if (typeof CLOUD !== "undefined" && CLOUD.clinicId && s.clinic !== CLOUD.clinicId) return null;
  return s.agreement;
}
function ownerShareRefresh(force) {
  if (!cloudSignedIn() || !cloudIsBuiltIn()) return Promise.resolve(ownerShareState());
  var s = ownerShareState();
  if (s.clinic !== CLOUD.clinicId) { _osReset(CLOUD.clinicId); s = ownerShareState(); }
  if (!force && Date.now() - (s.at || 0) < OWNER_SHARE_FRESH_MS) return Promise.resolve(s);
  return cloudCall("/rest/v1/rpc/owner_share_status", { method: "POST", body: { p_clinic: CLOUD.clinicId } }).then(function (r) {
    r = r || {};
    var was = s.agreement && s.agreement.id;
    s.agreement = r.agreement || null;
    s.copies = Number(r.copies) || 0;
    s.opened = Array.isArray(r.opened) ? r.opened : [];
    s.at = Date.now();
    if (was !== (s.agreement && s.agreement.id)) { s.sent = Object.create(null); _osAsked = ""; }
    _osSave();
    return s;
  }, function () { return s; });               /* offline: the last answer stands */
}


/* ═══ 2. THE CLINIC'S YES, AND ITS WITHDRAWAL ═══ */

function ownerShareAgree(name) {
  return cloudCall("/rest/v1/rpc/owner_share_agree", { method: "POST",
    body: { p_clinic: CLOUD.clinicId, p_notice_version: OWNER_SHARE_VERSION, p_name: String(name || "").trim() } }).then(function () {
    if (typeof logAudit === "function") logAudit("owner_sharing_agreed", "This clinic agreed to share readable reports with Entopic's owner (wording " + OWNER_SHARE_VERSION + ")", {});
    return ownerShareRefresh(true);
  });
}
/* Resolves how many copies the server deleted. */
function ownerShareWithdraw() {
  return cloudCall("/rest/v1/rpc/owner_share_withdraw", { method: "POST", body: { p_clinic: CLOUD.clinicId } }).then(function (n) {
    if (typeof logAudit === "function") logAudit("owner_sharing_withdrawn", "Sharing with Entopic's owner stopped; " + (Number(n) || 0) + " report(s) deleted from the server", {});
    return ownerShareRefresh(true).then(function () { return Number(n) || 0; });
  });
}


/* ═══ 3. EACH PATIENT ═══ */

/* What the notice stamp says about sharing (js/privacy.js adds it). */
function ownerShareTold(pt) {
  var a = ownerShareAgreement();
  return !!(a && pt && pt.privacy_notice && pt.privacy_notice.shares === a.id);
}
function ownerShareMaySend(pt) {
  return !!(pt && pt.id && !pt.practice && !pt.deleted && !pt.owner_share_no && ownerShareTold(pt) &&
    (!pt._cloud_clinic || pt._cloud_clinic === CLOUD.clinicId));
}
/* The patient's own answer, kept on their record so every device has it. */
function ownerShareSetPatient(pt, yes) {
  if (!pt || !pt.id) return;
  if (yes) pt.owner_share_no = null;        /* not deleted: doSave copies values, not absences */
  else pt.owner_share_no = { at: new Date().toISOString(), by: (typeof CU !== "undefined" && CU) ? (CU.name || CU.username || "") : "" };
  if (typeof logAudit === "function") logAudit("owner_sharing_patient_" + (yes ? "yes" : "no"),
    yes ? "Patient no longer objects to sharing with Entopic's owner" : "Patient said no to sharing with Entopic's owner; any copy is deleted", { patient_id: pt.id });
  var s = ownerShareState();
  if (yes) delete s.remove[pt.id]; else s.remove[pt.id] = 1;
  delete s.sent[pt.id];
  _osSave();
  ownerShareSoon(500);
}


/* ═══ 4. ONE REPORT ═══ */

/* The patient's research answer. It is kept on their record as well as in the
   device's consent ledger (ownerNoteResearch), because the ledger does not
   travel between devices and a withdrawal made on one must hold on all. */
function _osResearch(pt) {
  if (pt.research_consent) return pt.research_consent.state === "granted" ? "granted" : "no";
  return (typeof consentAllows === "function" && consentAllows(pt.id, "research_secondary")) ? "granted" : "no";
}
function ownerNoteResearch(pid, state, at) {
  var list = loadPatients(), hit = false;
  list.forEach(function (p) { if (p && p.id === pid) { p.research_consent = { state: state, at: at }; p.updated = new Date().toISOString(); hit = true; } });
  if (hit) savePatients(list);
  if (typeof P !== "undefined" && P && P.id === pid) P.research_consent = { state: state, at: at };
  return hit;
}

var OWNER_LEFT_OUT = { phone: 1, email: 1, address: 1, referred_by: 1, attachments: 1, orders: 1, privacy_notice: 1 };

function ownerReportBuild(pt, visits) {
  var who = {};
  for (var k in pt) {
    if (Object.prototype.hasOwnProperty.call(pt, k) && !OWNER_LEFT_OUT[k] && k.slice(0, 7) !== "_cloud_") who[k] = pt[k];
  }
  var full = visits.map(function (v) {
    var o = {};
    for (var f in v) if (Object.prototype.hasOwnProperty.call(v, f) && f !== "conflicts" && f.slice(0, 7) !== "_cloud_") o[f] = v[f];
    return o;
  });
  /* A picture inside the record stays with the clinic, as the notice says. */
  full = JSON.parse(JSON.stringify(full, function (key, val) {
    if (key === "attachments") return undefined;
    return (typeof val === "string" && val.length > 200 && val.slice(0, 5) === "data:") ? "[picture kept by the clinic]" : val;
  }));
  return { v: 1, made: new Date().toISOString(),
    app_version: (typeof APP_VERSION !== "undefined") ? APP_VERSION : "", kb_version: (typeof KB_VERSION !== "undefined") ? KB_VERSION : "",
    patient: who, research: _osResearch(pt), report: recBuildContinuous(pt.id, visits), visits: full };
}

/* sealed = { k: the report's own key under the owner's public key,
              iv, ct: gzip(JSON) under that key }. The clinic and patient ids are
   bound in, so one patient's sealed report cannot be passed off as another's. */
function _osAad(clinic, pid) { return new TextEncoder().encode("entopic-owner-report|" + clinic + "|" + pid); }
var _OS_RSA = { name: "RSA-OAEP", hash: "SHA-256" };

function ownerSeal(report, jwk, clinic, pid) {
  var raw = crypto.getRandomValues(new Uint8Array(32)), iv = crypto.getRandomValues(new Uint8Array(12));
  return Promise.all([
    crypto.subtle.importKey("jwk", jwk, _OS_RSA, false, ["encrypt"]).then(function (pub) { return crypto.subtle.encrypt({ name: "RSA-OAEP" }, pub, raw); }),
    crypto.subtle.importKey("raw", raw, { name: "AES-GCM" }, false, ["encrypt"]),
    _osZip(new TextEncoder().encode(JSON.stringify(report)))
  ]).then(function (x) {
    return crypto.subtle.encrypt({ name: "AES-GCM", iv: iv, additionalData: _osAad(clinic, pid) }, x[1], x[2]).then(function (ct) {
      return { v: 1, k: phiB64FromBytes(new Uint8Array(x[0])), iv: phiBytesToHex(iv), ct: phiB64FromBytes(new Uint8Array(ct)) };
    });
  });
}
function ownerUnseal(sealed, priv, clinic, pid) {
  return crypto.subtle.decrypt({ name: "RSA-OAEP" }, priv, phiBytesFromB64(sealed.k)).then(function (raw) {
    return crypto.subtle.importKey("raw", raw, { name: "AES-GCM" }, false, ["decrypt"]);
  }).then(function (key) {
    return crypto.subtle.decrypt({ name: "AES-GCM", iv: phiHexToBytes(sealed.iv), additionalData: _osAad(clinic, pid) }, key, phiBytesFromB64(sealed.ct));
  }).then(function (pt) { return _osUnzip(new Uint8Array(pt)); })
    .then(function (json) { return JSON.parse(new TextDecoder().decode(json)); });
}
/* First byte: 1 = gzip, 0 = plain, as in a backup file. */
function _osZip(raw) {
  if (typeof CompressionStream === "undefined") { var p = new Uint8Array(raw.length + 1); p.set(raw, 1); return Promise.resolve(p); }
  return _cbPipe(raw, new CompressionStream("gzip")).then(function (z) { var o = new Uint8Array(z.length + 1); o[0] = 1; o.set(z, 1); return o; });
}
function _osUnzip(b) { return b[0] === 1 ? _cbPipe(b.slice(1), new DecompressionStream("gzip")) : Promise.resolve(b.slice(1)); }

/* Small enough for the server. A record that is not loses its drawings first,
   then the detail behind the report, and says so. */
function ownerSealFit(report, jwk, clinic, pid) {
  return ownerSeal(report, jwk, clinic, pid).then(function (s) {
    if (s.ct.length <= OWNER_SEALED_MAX) return s;
    if (!report.trimmed) {
      report.trimmed = "drawings";
      report.visits = JSON.parse(JSON.stringify(report.visits, function (k, v) { return k === "drawings" ? undefined : v; }));
    } else if (report.trimmed === "drawings") { report.trimmed = "details"; report.visits = []; }
    else throw new Error("this record is too large to send");
    return ownerSealFit(report, jwk, clinic, pid);
  });
}


/* ═══ 5. SENDING ═══ */

function ownerShareSoon(ms) {
  if (typeof setTimeout !== "function") return;
  var when = Date.now() + (ms || 60000);
  if (_osTimer && _osDue <= when) return;
  if (_osTimer) clearTimeout(_osTimer);
  _osDue = when;
  _osTimer = setTimeout(function () { _osTimer = null; ownerShareDrain(); }, ms || 60000);
}
/* The last edit among a patient's record and visits. */
function _osRecordAt(pt, visits) {
  var t = cloudEpoch(cloudOwnStamp(pt));
  visits.forEach(function (v) { t = Math.max(t, cloudEpoch(cloudOwnStamp(v))); });
  return t;
}

/* Everything due, oldest promise first: the noes, then the reports.
   Resolves { sent, removed, left, stopped? }; never throws. */
function ownerShareDrain() {
  if (_osBusy) return _osBusy;
  if (typeof cloudFilesReady !== "function" || !cloudFilesReady() || !cloudIsBuiltIn()) return Promise.resolve({ sent: 0, removed: 0, left: 0, stopped: "not connected" });
  /* Not before this device has heard from the others today: a patient may have
     said no on one of them. */
  if (CLOUD.pulledFor !== CLOUD.clinicId) return Promise.resolve({ sent: 0, removed: 0, left: 0, stopped: "waiting for the first sync" });
  var res = { sent: 0, removed: 0, left: 0 }, clinic = CLOUD.clinicId, s, key;
  _osBusy = ownerShareRefresh().then(function (st) {
    s = st;
    return _osSendNoes(s, res);
  }).then(function () {
    if (!s.agreement) { res.stopped = "no agreement"; return null; }
    if (!syncSwitchOn("owner_copies")) { res.stopped = "switched off"; return null; }
    var byPt = Object.create(null), due = [];
    loadVisits().forEach(function (v) { if (v && v.patient_id && !v.deleted) (byPt[v.patient_id] = byPt[v.patient_id] || []).push(v); });
    var all = loadPatients().filter(function (pt) { return ownerShareMaySend(pt); });
    if (!all.length) return null;
    return cloudCall("/rest/v1/rpc/owner_public_key", { method: "POST", body: {} }).then(function (k) {
      if (!k || !k.jwk) { res.stopped = "no owner key"; return null; }
      key = k;
      all.forEach(function (pt) {
        var vs = byPt[pt.id] || [], at = _osRecordAt(pt, vs);
        var mark = at + "|" + key.id + "|" + _osResearch(pt);
        if (!vs.length || s.sent[pt.id] === mark) return;
        /* An exam still being written goes once it has been left alone a while. */
        if (at <= Date.now() && Date.now() - at < OWNER_SHARE_SETTLE_MS) { ownerShareSoon(OWNER_SHARE_SETTLE_MS); return; }
        due.push({ pt: pt, visits: vs, at: at, mark: mark });
      });
      if (!due.length) return null;
      return _osAlreadyThere(s, due, key).then(function (left) { return _osSendAll(left, key, clinic, s, res); });
    });
  }).then(function () { _osSave(); return res; }, function (e) { _osSave(); res.stopped = (e && e.message) || "not sent"; return res; })
    .then(function (r) { _osBusy = null; if ((r.sent || r.removed) && typeof evEmit === "function") evEmit("owner:shared", r); return r; });
  return _osBusy;
}
/* A patient who said no here, or whose "no" came from another device after
   this one had sent the report. */
function _osSendNoes(s, res) {
  loadPatients().forEach(function (pt) { if (pt && pt.owner_share_no && s.sent[pt.id]) s.remove[pt.id] = 1; });
  return Object.keys(s.remove).reduce(function (chain, pid) {
    return chain.then(function () {
      return cloudCall("/rest/v1/rpc/owner_copy_remove", { method: "POST", body: { p_clinic: CLOUD.clinicId, p_patient: pid } }).then(function (n) {
        delete s.remove[pid]; delete s.sent[pid]; res.removed += Number(n) || 0;
      }, function () { /* kept; the next run tries again */ });
    });
  }, Promise.resolve());
}
/* A clinic's second device asks once what is already there. */
function _osAlreadyThere(s, due, key) {
  var ask = s.clinic + "|" + key.id;
  if (_osAsked === ask) return Promise.resolve(due);
  return cloudCall("/rest/v1/rpc/owner_share_sent", { method: "POST", body: { p_clinic: s.clinic } }).then(function (m) {
    _osAsked = ask;
    return due.filter(function (d) {
      var row = m && Object.prototype.hasOwnProperty.call(m, d.pt.id) ? m[d.pt.id] : null;
      if (!row || row[1] !== key.id || cloudEpoch(row[0]) !== d.at || _osResearch(d.pt) === "granted") return true;
      s.sent[d.pt.id] = d.mark;
      return false;
    });
  });
}
function _osSendAll(due, key, clinic, s, res) {
  res.left = Math.max(0, due.length - OWNER_SHARE_BATCH);
  return due.slice(0, OWNER_SHARE_BATCH).reduce(function (chain, d) {
    return chain.then(function () {
      if (res.stopped) { res.left++; return null; }
      return ownerSealFit(ownerReportBuild(d.pt, d.visits), key.jwk, clinic, d.pt.id).then(function (sealed) {
        return cloudCall("/rest/v1/rpc/owner_copy_put", { method: "POST", body: { p_clinic: clinic, p_patient: d.pt.id, p_key_id: key.id,
          p_sealed: sealed, p_visits: d.visits.length, p_record_at: new Date(d.at || 0).toISOString() } });
      }).then(function (answer) {
        if (answer === "ok" || answer === "newer" || answer === "deleted") { s.sent[d.pt.id] = d.mark; if (answer === "ok") { res.sent++; s.at = 0; } return; }
        /* The switch, the agreement or the key changed since this run began. */
        res.stopped = String(answer); res.left++; s.at = 0;
        if (answer === "off") syncSwitchesRefresh(null, true);
      });
    });
  }, Promise.resolve()).then(function () { if (res.left && !res.stopped) ownerShareSoon(5000); });
}


/* ═══ 6. THE OWNER'S SIDE ═══ */

/* Reports open only in memory, for this sign-in, and for a quarter of an
   hour after the last use. */
var OWNER_OPEN_MS = 15 * 60000;
var _ownerKeys = null, _ownerTimer = null;

/* The server decides (am_i_founder); this only decides what to show. */
function ownerSignedIn() {
  return typeof isAdmin === "function" && isAdmin() && typeof CU !== "undefined" && !!(CU && CU.google) &&
    typeof CLOUD !== "undefined" && !!(CLOUD.session && CLOUD.session.access_token) && cloudIsBuiltIn();
}
function ownerRpc(name, body) { return cloudCall("/rest/v1/rpc/" + name, { method: "POST", body: body || {} }); }
function ownerSwitchSet(key, on) {
  return ownerRpc("set_sync_switch", { p_key: key, p_on: !!on }).then(function () {
    if (typeof logAudit === "function") logAudit("sync_switch_" + (on ? "on" : "off"), "Switch \"" + key + "\" turned " + (on ? "on" : "off") + " for every device", {});
    return new Promise(function (resolve) { syncSwitchesRefresh(resolve, true); });
  });
}

/* A new key pair. The private half leaves this browser only locked. */
function ownerKeyCreate(pass) {
  if (String(pass || "").length < 12) return Promise.reject(new Error("Use at least 12 characters."));
  return crypto.subtle.generateKey({ name: "RSA-OAEP", modulusLength: 3072, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["encrypt", "decrypt"])
    .then(function (pair) {
      return Promise.all([crypto.subtle.exportKey("jwk", pair.publicKey), crypto.subtle.exportKey("jwk", pair.privateKey)]).then(function (j) {
        return backupEncrypt(j[1], pass).then(function (wrapped) {
          wrapped.note = "The owner's private key for Entopic reports, locked with the owner passphrase.";
          return ownerRpc("owner_save_key", { p_public: { kty: j[0].kty, n: j[0].n, e: j[0].e, alg: j[0].alg, ext: true, key_ops: ["encrypt"] }, p_wrapped: wrapped });
        }).then(function (id) {
          _ownerKeys = _ownerKeys || {};
          _ownerKeys[id] = pair.privateKey;
          ownerStayOpen();
          return id;
        });
      });
    });
}
/* Open every key this passphrase opens; an older key keeps its older reports readable. */
function ownerUnlock(pass) {
  return ownerRpc("owner_wrapped_keys").then(function (rows) {
    if (!rows || !rows.length) throw new Error("No owner passphrase has been set yet.");
    return Promise.all(rows.map(function (r) {
      return backupDecrypt(r.wrapped, pass).then(function (jwk) {
        return crypto.subtle.importKey("jwk", jwk, _OS_RSA, false, ["decrypt"]).then(function (k) { return { id: r.id, k: k }; });
      }).catch(function () { return null; });
    })).then(function (got) {
      got = got.filter(Boolean);
      if (!got.length) throw new Error("That passphrase did not open the reports.");
      _ownerKeys = {};
      got.forEach(function (g) { _ownerKeys[g.id] = g.k; });
      ownerStayOpen();
      return got.length;
    });
  });
}
function ownerUnlocked() { return !!_ownerKeys; }
function ownerLock() { _ownerKeys = null; if (_ownerTimer) { clearTimeout(_ownerTimer); _ownerTimer = null; } if (typeof evEmit === "function") evEmit("owner:locked", null); }
function ownerStayOpen() { if (_ownerTimer) clearTimeout(_ownerTimer); _ownerTimer = setTimeout(ownerLock, OWNER_OPEN_MS); }

/* Every report one clinic shares. The server logs each page it hands over. */
function ownerOpenClinic(clinicId) {
  if (!_ownerKeys) return Promise.reject(new Error("Enter your owner passphrase first."));
  ownerStayOpen();
  var out = [], unread = 0;
  function page(after) {
    return ownerRpc("owner_open_clinic", { p_clinic: clinicId, p_after: after }).then(function (rows) {
      rows = Array.isArray(rows) ? rows : [];
      return Promise.all(rows.map(function (r) {
        var k = _ownerKeys && _ownerKeys[r.key_id];
        if (!k) { unread++; return null; }
        return ownerUnseal(r.sealed, k, clinicId, r.patient_id).then(function (rep) { rep.patient_id = r.patient_id; rep.received = r.updated_at; out.push(rep); },
          function () { unread++; });
      })).then(function () { return rows.length === 50 ? page(rows[49].patient_id) : { reports: out, unread: unread }; });
    });
  }
  return page("");
}

/* For research: only patients whose record says they agreed to it, and only
   what the research corpus may hold (js/research-corpus.js): age band, month,
   recorded signs, the differential. No name, date, record number or free text. */
function ownerResearchRows(reports) {
  var salt = phiBytesToHex(crypto.getRandomValues(new Uint8Array(16))), rows = [];
  reports.forEach(function (r) {
    if (r.research !== "granted" || !r.patient) return;
    var pt = { id: r.patient_id, age: r.patient.age, sex: r.patient.sex };
    (r.visits || []).forEach(function (v) {
      if (!v || !v.data) return;
      var d = Object.assign({}, v.data, { id: v.id });
      var row = corpusBuildRecord(d, pt, { salt: salt, visitDate: v.date });
      if (row) rows.push(row);
    });
  });
  return rows;
}
