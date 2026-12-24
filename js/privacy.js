/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — PRIVACY NOTICE AND RECORD RETENTION (DPDP)             */
/*                                                                  */
/* DRAFT FOR THE FOUNDER'S AND THE CLINIC'S REVIEW. NOT LEGAL ADVICE.*/
/*                                                                  */
/* Three things India's Digital Personal Data Protection Act, 2023  */
/* and the DPDP Rules, 2025 (G.S.R. 846(E), 13 Nov 2025) expect, and */
/* Entopic did not have (docs/PHASE6_COMPLIANCE_GAP_REPORT.md §1):   */
/*                                                                  */
/*   1. A NOTICE the patient can read: what is collected, why, who  */
/*      it goes to, how long it is kept, their rights and whom to   */
/*      contact (Act s.5, ss.11-14; Rules r.3, r.9, r.14).          */
/*   2. A RETENTION RULE: erase personal data once its purpose is    */
/*      served unless a law requires it to be kept (Act s.8(7)).    */
/*      Clinical records serve future care and the clinic's defence */
/*      of its care, so the rule is "keep N years after the last    */
/*      visit (for a child, N years after they turn 18), then review"*/
/*   3. A BREACH PLAN: docs/DPDP_BREACH_RESPONSE_PLAN.md (Act s.8(6),*/
/*      Rules r.7). Linked from the notice card; no code needed.    */
/*                                                                  */
/* WHAT THE APP ENFORCES, AND WHAT IT DOES NOT                       */
/*   · It works out which real patient records are past the clinic's */
/*     retention period and shows them to an administrator.          */
/*   · It NEVER erases on its own. Erasing a medical record is       */
/*     irreversible and the period is a legal choice, so each        */
/*     erasure is one administrator action with the patient's name   */
/*     typed to confirm. A record can be put on hold instead (a      */
/*     complaint, a claim, a request from the patient), with a       */
/*     reason, and it then stays off the list until released.       */
/*   · Each erasure leaves a disposal record (record number, dates,  */
/*     who, when — no clinical content) and an audit entry.          */
/*   · The period cannot be set below RETENTION_MIN_YEARS here.      */
/*                                                                  */
/* The clinic, not Entopic's developer, is the "Data Fiduciary"     */
/* (Act s.2(i)): it decides why and how patient data is processed.  */
/* So the notice carries the CLINIC's name and contact, entered by  */
/* its administrator, and says so when they are missing.            */
/*                                                                  */
/* Pure core first (Node-testable); DOM rendering guarded at bottom. */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

var PRIVACY_NOTICE_VERSION = "2026-12-22-draft";
var RETENTION_STORE = "retention";
var RETENTION_DEFAULT_YEARS = 3;   /* NEEDS_REVIEW: the clinic's legal choice */
var RETENTION_MIN_YEARS = 3;       /* refuse anything shorter */
var RETENTION_MAX_YEARS = 30;
var ADULT_AGE = 18;                /* DPDP Act s.2(f): a child is under 18 */
var _YEAR_MS = 365.25 * 86400000;


/* ═══════════════════════════════════════════════════════════════ */
/* SETTINGS — the clinic's contact details and retention period     */
/* Kept in the ordinary settings store: business contact details    */
/* are meant to be published (Rules r.9), so they need no vault and */
/* the notice can be shown before anyone signs in.                  */
/* ═══════════════════════════════════════════════════════════════ */

var PRIVACY_CONTACT_FIELDS = ["clinic", "contact_name", "contact_role", "email", "phone", "address"];

function _privSettings() {
  return (typeof loadSettings === "function") ? (loadSettings() || {}) : {};
}

function privacyContact() {
  var s = _privSettings();
  var p = (s && s.privacy && typeof s.privacy === "object") ? s.privacy : {};
  var out = {};
  PRIVACY_CONTACT_FIELDS.forEach(function (k) { out[k] = (typeof p[k] === "string") ? p[k] : ""; });
  if (!out.clinic && typeof CU !== "undefined" && CU && CU.clinic) out.clinic = String(CU.clinic);
  out.updated_at = p.updated_at || "";
  return out;
}

/* Which details a patient needs before the notice is usable (Rules r.9:
   someone who can answer questions; r.14(3): a way to raise a grievance). */
function privacyContactMissing(c) {
  c = c || privacyContact();
  var missing = [];
  if (!String(c.clinic || "").trim()) missing.push("clinic name");
  if (!String(c.contact_name || "").trim()) missing.push("contact person");
  if (!String(c.email || "").trim() && !String(c.phone || "").trim()) missing.push("email or phone");
  return missing;
}

function privacySaveContact(fields) {
  if (typeof loadSettings !== "function" || typeof saveSettings !== "function") return false;
  var s = loadSettings() || {};
  var prev = (s.privacy && typeof s.privacy === "object") ? s.privacy : {};
  var next = {};
  for (var k in prev) if (Object.prototype.hasOwnProperty.call(prev, k)) next[k] = prev[k];
  PRIVACY_CONTACT_FIELDS.forEach(function (k) {
    if (fields && typeof fields[k] === "string") next[k] = fields[k].trim().slice(0, 300);
  });
  next.updated_at = new Date().toISOString();
  s.privacy = next;
  var ok = saveSettings(s) !== false;
  if (ok && typeof logAudit === "function") logAudit("privacy_contact_changed", "Privacy notice contact details updated", { patient_id: null, visit_id: null });
  return ok;
}

function retentionYears() {
  var p = (_privSettings().privacy) || {};
  var y = Number(p.retention_years);
  return (isFinite(y) && y >= RETENTION_MIN_YEARS && y <= RETENTION_MAX_YEARS) ? y : RETENTION_DEFAULT_YEARS;
}

function retentionSetYears(years) {
  var y = Number(years);
  if (!isFinite(y) || Math.floor(y) !== y || y < RETENTION_MIN_YEARS || y > RETENTION_MAX_YEARS) return false;
  if (typeof loadSettings !== "function" || typeof saveSettings !== "function") return false;
  var s = loadSettings() || {};
  var p = (s.privacy && typeof s.privacy === "object") ? s.privacy : {};
  var before = retentionYears();
  p.retention_years = y;
  s.privacy = p;
  var ok = saveSettings(s) !== false;
  if (ok && typeof logAudit === "function") {
    logAudit("retention_period_changed", "Record retention period changed from " + before + " to " + y + " year(s) after the last visit", { patient_id: null, visit_id: null });
  }
  return ok;
}


/* ═══════════════════════════════════════════════════════════════ */
/* RETENTION — which records are due for review                     */
/* ═══════════════════════════════════════════════════════════════ */

function _ms(iso) { var t = Date.parse(iso || ""); return isFinite(t) ? t : 0; }

/* The day a patient turns 18, from their date of birth, or failing that
   from the age recorded when they were registered. 0 when unknown. */
function retentionAdulthoodAt(pt) {
  if (!pt) return 0;
  var dob = _ms(pt.dob);
  if (dob) {
    var d = new Date(dob);
    return Date.UTC(d.getUTCFullYear() + ADULT_AGE, d.getUTCMonth(), d.getUTCDate());
  }
  var age = parseFloat(pt.age);
  var reg = _ms(pt.created);
  if (isFinite(age) && age >= 0 && reg) return reg + (ADULT_AGE - age) * _YEAR_MS;
  return 0;
}

/* When the retention clock for one patient runs out.
   last  = their newest visit (or registration when there is none);
   due   = last + years, but never before (18th birthday + years). */
function retentionDueFor(pt, theirVisits, years) {
  years = years || RETENTION_DEFAULT_YEARS;
  var last = _ms(pt && pt.created), inProgress = false;
  (theirVisits || []).forEach(function (v) {
    if (!v) return;
    var t = _ms(v.date) || _ms(v.updated);
    if (t > last) last = t;
    if (v.status && v.status !== "completed" && !v.archived && !v.__archived) inProgress = true;
  });
  if (!last) return { last: 0, due: 0, minorRule: false, inProgress: inProgress };
  var due = last + years * _YEAR_MS;
  var adult = retentionAdulthoodAt(pt);
  var minorRule = false;
  if (adult && adult + years * _YEAR_MS > due) { due = adult + years * _YEAR_MS; minorRule = true; }
  return { last: last, due: due, minorRule: minorRule, inProgress: inProgress };
}

/* The review list. Pure: everything comes in through `opts`.
     due      past the period, not on hold        → shown to the admin
     held     past the period, on hold            → shown with the reason
     notYet   count still inside the period
     unknown  count with no usable date (kept; listed so it is not lost)
     practice count of practice exams, which are a student's learning
              records and follow the teaching rules, not this one        */
function retentionReview(opts) {
  opts = opts || {};
  var years = opts.years || retentionYears();
  var now = opts.now ? _ms(opts.now) : Date.now();
  var patients = opts.patients || ((typeof loadPatients === "function") ? loadPatients() : []);
  var visits = opts.visits || ((typeof loadVisits === "function") ? loadVisits() : []);
  var led = (opts.holds && opts.disposals) ? null : retentionLoad();
  var holds = opts.holds || led.holds;
  var disposed = Object.create(null);
  (opts.disposals || led.disposals || []).forEach(function (d) { if (d && d.patient_id) disposed[d.patient_id] = d.disposed_at || true; });

  var byPatient = Object.create(null);
  visits.forEach(function (v) {
    if (!v || !v.patient_id) return;
    (byPatient[v.patient_id] = byPatient[v.patient_id] || []).push(v);
  });

  /* returned: records erased earlier that are back on this device, which
     happens when an old backup is restored. Listed so the clinic notices. */
  var out = { years: years, due: [], held: [], notYet: 0, unknown: [], practice: 0, inProgress: 0, returned: [] };
  patients.forEach(function (pt) {
    if (!pt || !pt.id) return;
    if (pt.practice) { out.practice++; return; }
    var theirs = byPatient[pt.id] || [];
    var r = retentionDueFor(pt, theirs, years);
    var row = {
      patient_id: pt.id, mrn: pt.mrn || "",
      name: ((pt.first_name || "") + " " + (pt.last_name || "")).trim(),
      visits: theirs.length,
      last_activity: r.last ? new Date(r.last).toISOString() : "",
      due_at: r.due ? new Date(r.due).toISOString() : "",
      minor_rule: r.minorRule
    };
    if (disposed[pt.id]) row.erased_before = disposed[pt.id] === true ? "" : disposed[pt.id];
    if (disposed[pt.id]) out.returned.push(row);
    if (!r.last) { out.unknown.push(row); return; }
    if (r.inProgress) { out.inProgress++; return; }
    if (r.due > now) { out.notYet++; return; }
    var h = holds && Object.prototype.hasOwnProperty.call(holds, pt.id) ? holds[pt.id] : null;
    if (h) { row.hold = h; out.held.push(row); }
    else out.due.push(row);
  });
  out.due.sort(function (a, b) { return a.due_at < b.due_at ? -1 : (a.due_at > b.due_at ? 1 : 0); });
  return out;
}


/* ── The retention ledger: holds and disposal records ──
   Backed up and mirrored, because a disposal record is the clinic's
   evidence that a record was erased on schedule rather than lost. Not
   vault-encrypted (like consents), so it holds no names or clinical
   content: record ids, record numbers, dates and the stated reason. */

function retentionLoad() {
  var s = (typeof loadStore === "function") ? loadStore(RETENTION_STORE, null) : null;
  var holds = (s && s.holds && typeof s.holds === "object" && !Array.isArray(s.holds)) ? s.holds : {};
  var disposals = (s && Array.isArray(s.disposals)) ? s.disposals : [];
  var clean = Object.create(null);
  for (var k in holds) {
    if (Object.prototype.hasOwnProperty.call(holds, k) && k !== "__proto__" && holds[k] && typeof holds[k] === "object") clean[k] = holds[k];
  }
  return { holds: clean, disposals: disposals };
}

function _retentionSave(led) {
  if (typeof saveStore !== "function") return false;
  var holds = {};
  for (var k in led.holds) if (Object.prototype.hasOwnProperty.call(led.holds, k)) holds[k] = led.holds[k];
  return saveStore(RETENTION_STORE, { holds: holds, disposals: led.disposals }) !== false;
}

function _who() {
  return (typeof CU !== "undefined" && CU) ? (CU.name || CU.username || "") : "";
}

function retentionHold(patientId, reason) {
  reason = String(reason || "").trim().slice(0, 300);
  if (!patientId || !reason) return false;
  var led = retentionLoad();
  led.holds[patientId] = { reason: reason, by: _who(), at: new Date().toISOString() };
  var ok = _retentionSave(led);
  if (ok && typeof logAudit === "function") logAudit("retention_hold", "Record kept past its retention period: " + reason, { patient_id: patientId, visit_id: null });
  return ok;
}

function retentionRelease(patientId) {
  var led = retentionLoad();
  if (!Object.prototype.hasOwnProperty.call(led.holds, patientId)) return false;
  delete led.holds[patientId];
  var ok = _retentionSave(led);
  if (ok && typeof logAudit === "function") logAudit("retention_hold_released", "Retention hold released", { patient_id: patientId, visit_id: null });
  return ok;
}

/* Record that a due record was erased. No name and no clinical content:
   the record number, the dates and who did it are enough to show the
   erasure was on schedule. */
function retentionRecordDisposal(row) {
  var led = retentionLoad();
  led.disposals.push({
    patient_id: row.patient_id, mrn: row.mrn || "",
    last_activity: row.last_activity || "", due_at: row.due_at || "",
    visits: row.visits || 0, retention_years: retentionYears(),
    disposed_at: new Date().toISOString(), disposed_by: _who()
  });
  return _retentionSave(led);
}

/* Erase one record that the review lists as due. Refuses anything that is
   not due, is on hold, or is not confirmed by typing the patient's name. */
function retentionErase(patientId, opts) {
  opts = opts || {};
  if (typeof isAdmin === "function" && !isAdmin()) return { ok: false, reason: "administrator only" };
  var rev = retentionReview(opts);
  var row = null;
  rev.due.forEach(function (r) { if (r.patient_id === patientId) row = r; });
  if (!row) return { ok: false, reason: "not due for erasure (inside the period, on hold, or unknown)" };
  var label = row.name || row.mrn || "this patient";

  var typed = (opts.typed !== undefined) ? opts.typed : ((typeof prompt === "function") ? prompt(
    "ERASE a patient record under the retention schedule\n\n" +
    label + (row.mrn ? "  [" + row.mrn + "]" : "") + "\n" +
    "Last activity: " + row.last_activity.slice(0, 10) + " · " + row.visits + " visit(s)\n\n" +
    "This permanently removes the record from this device and, with cloud sync on, from the clinic's other devices. " +
    "No copy is downloaded. " + ((typeof cloudFilesReady === "function" && cloudFilesReady())
      ? "Their scans on the server go too, and a new backup is made; backup files on the server from before now are then deleted, " +
        "except colleagues' own when you do not administer the clinic there: those are replaced over the next backups. " : "") +
    "Backup and archive files saved on a computer or drive, and automatic copies inside the app, are NOT removed " +
    "by this; destroy them as your retention schedule says.\n\n" +
    "Type the patient's name exactly to confirm:", "") : null);
  if (typed === null || typed === undefined) return { ok: false, reason: "cancelled" };
  if (String(typed).trim().toLowerCase() !== label.toLowerCase()) return { ok: false, reason: "name did not match" };

  if (typeof _deletePatientNow !== "function") return { ok: false, reason: "delete unavailable" };
  var res = _deletePatientNow(patientId, label,
    "Patient record erased under the retention schedule (" + retentionYears() + " years after last activity " +
    row.last_activity.slice(0, 10) + "); no snapshot kept");
  if (!res || !res.ok) return res || { ok: false, reason: "delete failed" };
  retentionRecordDisposal(row);
  if (typeof logAudit === "function") logAudit("record_disposed", "Disposal recorded for MRN " + (row.mrn || "-"), { patient_id: patientId, visit_id: null });
  if (typeof cloudBackupAfterErase === "function") cloudBackupAfterErase();
  return { ok: true, visits_deleted: res.visits_deleted };
}


/* ── Decision 42 (v1.19.65): a duplicate, or a record made by mistake ──
   The one way to delete a record still inside the retention period. An
   administrator names the record by its record number and gives one of two
   reasons. A record that holds a completed visit is refused, with those
   visits named: moving them to the right patient is not built. The
   deletion downloads a copy first (deletePatient), tells the clinic's other
   devices, and is written in the access history and in the disposal records,
   so a copy that comes back from an old backup is listed. */
var RECORD_DELETE_REASONS = { duplicate: "a duplicate of another record", mistake: "registered by mistake" };

function recordDeleteCheck(mrn, reason) {
  if (typeof isAdmin === "function" && !isAdmin()) return { ok: false, reason: "administrator only" };
  if (!Object.prototype.hasOwnProperty.call(RECORD_DELETE_REASONS, reason)) return { ok: false, reason: "choose why: a duplicate, or registered by mistake" };
  var want = String(mrn || "").trim().toLowerCase();
  if (!want) return { ok: false, reason: "type the record number" };
  var hits = (typeof loadPatients === "function" ? loadPatients() : []).filter(function (p) {
    return p && p.id && !p.deleted && String(p.mrn || "").trim().toLowerCase() === want;
  });
  if (!hits.length) return { ok: false, reason: "no record on this device has that record number" };
  if (hits.length > 1) return { ok: false, reason: "more than one record has that record number" };
  var pt = hits[0];
  if (Object.prototype.hasOwnProperty.call(retentionLoad().holds, pt.id)) return { ok: false, reason: "this record is on hold" };
  var done = (typeof loadVisits === "function" ? loadVisits() : []).filter(function (v) {
    return v && v.patient_id === pt.id && v.status === "completed";
  });
  if (done.length) {
    return { ok: false, completed: done.length, reason: "this record holds " + done.length + " completed visit(s), so it is not deleted: " +
      done.map(function (v) { return String(v.date || "").slice(0, 10) + (v.visit_type ? " (" + String(v.visit_type).replace(/_/g, " ") + ")" : ""); }).join(", ") };
  }
  return { ok: true, patient: pt, label: ((pt.first_name || "") + " " + (pt.last_name || "")).trim() || pt.mrn || "this patient" };
}

function recordDeleteMistake(mrn, reason, opts) {
  opts = opts || {};
  var c = recordDeleteCheck(mrn, reason);
  if (!c.ok) return Promise.resolve(c);
  var pt = c.patient, label = c.label;
  var typed = opts.typed !== undefined ? opts.typed : (typeof prompt === "function" ? prompt(
    "DELETE a record that is " + RECORD_DELETE_REASONS[reason] + "\n\n" + label + "  [" + (pt.mrn || "") + "]\n\n" +
    "A copy of this record downloads first. Backup files made earlier still hold it.\n\nType the patient's name exactly to confirm:", "") : null);
  if (typed === null || typed === undefined) return Promise.resolve({ ok: false, reason: "cancelled" });
  if (String(typed).trim().toLowerCase() !== label.toLowerCase()) return Promise.resolve({ ok: false, reason: "name did not match" });
  var visits = (typeof loadVisits === "function" ? loadVisits() : []).filter(function (v) { return v && v.patient_id === pt.id; }).length;
  return Promise.resolve(deletePatient(pt.id, { typed: label, why: "deleted as " + RECORD_DELETE_REASONS[reason] })).then(function (res) {
    if (!res || !res.ok) return res || { ok: false, reason: "not deleted" };
    var led = retentionLoad();
    led.disposals.push({ patient_id: pt.id, mrn: pt.mrn || "", visits: visits, kind: reason,
      disposed_at: new Date().toISOString(), disposed_by: _who() });
    _retentionSave(led);
    return res;
  });
}

function privacyDeleteFromForm() {
  var mrn = _privVal("privDelMrn"), why = _privVal("privDelWhy");
  recordDeleteMistake(mrn, why).then(function (res) {
    if (res && !res.ok && res.reason !== "cancelled" && typeof alert === "function") alert("Nothing was deleted: " + res.reason + ".");
    if (res && res.ok && typeof toast === "function") toast("Record deleted; a copy was downloaded");
    _privRefresh();
  });
}

/* ═══════════════════════════════════════════════════════════════ */
/* THE NOTICE — what the patient reads                              */
/* Built from what this installation actually does, so it never    */
/* promises a cloud copy or an AI service the clinic has not turned */
/* on, and never hides one it has.                                  */
/* ═══════════════════════════════════════════════════════════════ */

function privacyContext() {
  var c = privacyContact();
  var cloud = false, ai = false, builtIn = false;
  try { cloud = (typeof cloudConfigured === "function" && cloudConfigured()) &&
                (typeof phiConsentGiven === "function" && !!phiConsentGiven()); } catch (e) { cloud = false; }
  try { builtIn = cloud && typeof cloudIsBuiltIn === "function" && !!cloudIsBuiltIn(); } catch (e) { builtIn = false; }
  try { ai = (typeof llmAvailable === "function") && !!llmAvailable(); } catch (e) { ai = false; }
  var voiceAI = false;
  try { voiceAI = typeof speechAIEndpoint === "function" && !!speechAIEndpoint(); } catch (e) { voiceAI = false; }
  var voiceCloud = false;
  try { voiceCloud = typeof SREC !== "undefined" && SREC.ready === true && srecConsent() === "on"; } catch (e) { voiceCloud = false; }
  var files = false, shared = false;
  try { files = cloud && typeof syncSwitchOn === "function" && (syncSwitchOn("server_backups") || syncSwitchOn("scan_copies")); } catch (e) { files = false; }
  try { shared = typeof ownerShareAgreement === "function" && !!ownerShareAgreement(); } catch (e) { shared = false; }
  return { contact: c, years: retentionYears(), cloud: cloud, builtIn: builtIn, files: files, shared: shared, ai: ai, voiceAI: voiceAI, voiceCloud: voiceCloud, version: PRIVACY_NOTICE_VERSION };
}

/* Sections as plain data: [{ h, p: [paragraph, …] }]. Each paragraph is
   plain text; the renderers escape it. */
function privacyNoticeSections(ctx) {
  ctx = ctx || {};
  var c = ctx.contact || {};
  var clinic = String(c.clinic || "").trim() || "[clinic name — to be filled in]";
  var years = ctx.years || RETENTION_DEFAULT_YEARS;

  var goes = [
    "Your record is kept on the clinic's own devices, inside the Entopic app. Only clinic staff involved in your care, and students working under their supervision, can open it" +
      (ctx.shared ? ", apart from the shared copy described below" : "") + ". Every time a record is opened or changed, the app notes who did it and when.",
    "We do not sell your information, and we do not use it for advertising.",
    (ctx.shared ? "Apart from that copy, we" : "We") + " share it outside the clinic only to refer you to another eye-care or medical provider, to send a report you ask for, or when a law or a court requires it."
  ];
  if (ctx.cloud && ctx.builtIn) {
    goes.push("This clinic keeps an encrypted copy of records on Entopic's online server, so its devices stay in step and records survive a lost device. The copy is encrypted on our device before it is sent, and the server cannot read it. The server is run by " +
      privacyOperatorLine() + ".");
  } else if (ctx.cloud) {
    goes.push("This clinic keeps an encrypted copy of records on its online storage service (Supabase), so its devices stay in step and records survive a lost device. The copy is encrypted on our device before it is sent, and the service cannot read it.");
  }
  if (ctx.cloud && ctx.files) {
    goes.push("The same encrypted storage also holds the clinic's daily backup files, and scans and photographs added to your record. Only this clinic can open them.");
  }
  if (ctx.shared) {
    goes.push("This clinic has agreed to share a copy of its patients' reports with " + privacyOperatorLine() + ", who runs Entopic and can read them. " +
      "Yours holds your name, record number, date of birth or age, sex and occupation, and what was recorded at each examination, earlier visits included. " +
      "It does not hold your phone number, email or postal address, or your scans and photographs.");
    goes.push("They use it to keep records safe, to check that Entopic works correctly, and to analyse and manage the service. " +
      "They may use it for research only if you separately agree to research, and then without your name. Each time they open this clinic's reports, the clinic can see that they did.");
    goes.push("You can say no to this copy, now or at any time. Tell us, and it is deleted. Your care does not change.");
  }
  if (ctx.ai) {
    goes.push("If your clinician asks the app for an AI-written summary, parts of the examination notes are sent to an AI service (Anthropic). Your name, phone number, email address and postal address are removed before anything is sent. The diagnosis suggestions themselves are worked out inside the app and do not use this service.");
  }
  goes.push((ctx.voiceCloud
      ? "If your clinician dictates notes by voice, the recording of what is said (your voice included) is sent through Entopic's server to Sarvam AI, a speech service in India, which turns it into text. Only the text comes back; Entopic's server keeps neither the recording nor the text. If that service is unavailable, the web browser's own speech service is used instead (in Google Chrome, run by Google)."
      : "If your clinician dictates notes by voice, the web browser's own speech service turns the speech into text. In Google Chrome that service is run by Google.") +
    (ctx.voiceAI ? " While and after the clinician speaks, the text is sent to Entopic's server to be sorted into the sections of your history by an AI service (Anthropic). Your name, phone number, email address and postal address are removed before it is sent. Nothing is kept on the server, and the AI does not make the diagnosis." : ""));

  return [
    { h: "Who is responsible for your information",
      p: [clinic + " decides how your personal information is used. Under India's Digital Personal Data Protection Act, 2023 we are the \"Data Fiduciary\". Entopic is the software we use to record your eye examination."] },
    { h: "What we collect",
      p: ["About you: your name, date of birth or age, sex, phone number, occupation, who referred you, and the record number we give you. Sometimes your email or postal address.",
          "About your health: your symptoms and how long you have had them, your eye and general medical history, medicines, allergies, family history, lifestyle details that affect your eyes (such as screen use or smoking), examination findings and measurements, drawings, photographs and test reports, the conditions your clinician considered, and the advice, prescriptions and referrals you were given."] },
    { h: "Why we use it",
      p: ["To examine, diagnose, treat and advise you, and to refer you when needed.",
          "To compare your eyes over time at later visits.",
          "To meet our legal and professional duties, and to answer any question or complaint about your care.",
          "Only if you separately agree: de-identified research on how common eye conditions are. You may say no, and you may change your mind at any time, as easily as you said yes. Saying no does not affect your care."] },
    { h: "Who sees it and where it goes", p: goes },
    { h: "How long we keep it",
      p: ["We keep your record for at least " + years + " years after your last visit. For a child, we keep it for at least " + years + " years after they turn 18. After that we review it and erase it, unless a law, a complaint or a claim means we must keep it longer.",
          "Backup copies are replaced over time, and the old copies are destroyed on the same schedule."] },
    { h: "How we protect it",
      p: ["Staff sign in with their own accounts, and records can be encrypted on the device. We keep a log of who opened or changed each record."] },
    { h: "Your rights",
      p: ["You can ask us for a summary of the information we hold about you, and to know who we have shared it with.",
          "You can ask us to correct, complete or update it.",
          "You can ask us to erase it. We will, unless the law requires us to keep your clinical record for a time; if so, we will tell you why.",
          "You can withdraw any consent you gave, for example to research, at any time.",
          "You can name another person to use these rights for you if you die or are unable to.",
          "You can complain to us. We will reply within 90 days at the latest. If you are not satisfied, you can complain to the Data Protection Board of India."] },
    { h: "Children and people with a guardian",
      p: ["For a child under 18, a parent or lawful guardian gives us the information and can use these rights on the child's behalf. The same applies to a lawful guardian of a person with a disability."] },
    { h: "If something goes wrong",
      p: ["If your information is ever exposed or lost, we will tell you without delay: what happened, what it may mean for you, what we are doing about it, and what you can do."] },
    { h: "Contact us",
      p: [privacyContactLine(c)] },
    { h: "Language",
      p: ["You can ask for this notice in English or in another Indian language listed in the Eighth Schedule to the Constitution."] }
  ];
}

/* Who runs Entopic and its server (js/cloud-config.js). */
function privacyOperator() {
  var o = (typeof ENTOPIC_OPERATOR !== "undefined" && ENTOPIC_OPERATOR) ? ENTOPIC_OPERATOR : {};
  return { name: String(o.name || ""), email: String(o.email || "") };
}
function privacyOperatorLine() {
  var o = privacyOperator();
  if (!o.name && !o.email) return "the Entopic team";
  return (o.name || "the Entopic team") + (o.email ? " (" + o.email + ")" : "");
}

function privacyContactLine(c) {
  c = c || {};
  var bits = [];
  if (c.contact_name) bits.push(c.contact_name + (c.contact_role ? " (" + c.contact_role + ")" : ""));
  if (c.email) bits.push("email " + c.email);
  if (c.phone) bits.push("phone " + c.phone);
  if (c.address) bits.push(c.address);
  return bits.length
    ? "For questions, requests or complaints about your information: " + bits.join(", ") + "."
    : "[Contact person, email or phone, and address — to be filled in by the clinic.]";
}

/* Staff and students are Data Principals too: their accounts, actions and
   assessment records are personal data. */
function privacyStaffSection() {
  return { h: "If you use Entopic (staff and students)",
    p: ["We keep your name, qualification, role, username and a stored form of your password that cannot be turned back into the password. We record what you open and change in patient records, for security and so the clinic can answer for its records.",
        "For students: practice-case progress, competency sign-offs and class reports are kept for supervision and assessment by your tutor and department.",
        "Problem reports you send go to the Entopic team, with your email only if you type one for a reply. Unless you switch it off under Account, the app also sends the Entopic team anonymous daily counts (how many exams and practice cases, minutes per exam, phone or computer) and short notes when something crashes. These carry no names, no patient records and no results.",
        "Entopic and its server are run by " + privacyOperatorLine() + ". Write there with questions or requests about your account, your classes, anything kept on Entopic's server, or the problem reports and usage counts above. Questions about patient records go to the clinic's contact."] };
}

function _privEsc(s) {
  if (typeof escHtml === "function") return escHtml(s);
  return String(s == null ? "" : s).replace(/[&<>"']/g, function (ch) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[ch];
  });
}

function privacyNoticeHtml(ctx, opts) {
  ctx = ctx || privacyContext();
  opts = opts || {};
  var c = ctx.contact || {};
  var clinic = String(c.clinic || "").trim() || "the clinic";
  var secs = privacyNoticeSections(ctx);
  if (opts.staff) secs.push(privacyStaffSection());
  var h = '<div class="privacy-notice">' +
    '<h2 style="margin:0 0 4px">How ' + _privEsc(clinic) + ' uses your personal information</h2>' +
    '<div style="font-size:.85em;color:#8a5a00;margin-bottom:8px">Draft, version ' + _privEsc(ctx.version || PRIVACY_NOTICE_VERSION) +
      '. The clinic must review it before use; it is not legal advice.</div>';
  secs.forEach(function (s) {
    h += '<h3 style="margin:10px 0 3px;font-size:1em">' + _privEsc(s.h) + '</h3>';
    s.p.forEach(function (para) { h += '<p style="margin:0 0 5px">' + _privEsc(para) + '</p>'; });
  });
  return h + '</div>';
}

/* A whole printable page, with no scripts, for the waiting room or to
   hand to a patient. */
function privacyNoticeDocument(ctx) {
  ctx = ctx || privacyContext();
  return '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">' +
    '<title>Privacy notice</title>' +
    '<style>body{font-family:system-ui,sans-serif;max-width:720px;margin:24px auto;padding:0 16px;line-height:1.45;color:#222}' +
    'h2{font-size:1.3em}@media print{body{margin:0}}</style></head><body>' +
    privacyNoticeHtml(ctx, { staff: false }) + '</body></html>';
}


/* ═══════════════════════════════════════════════════════════════ */
/* PATIENT REGISTRATION — "notice given" stamp                      */
/* ═══════════════════════════════════════════════════════════════ */

function privacyMarkNoticeGiven(pt) {
  if (!pt) return false;
  /* shares: which agreement to share with Entopic's owner the notice spoke of
     (js/cloud-owner.js sends nothing for a patient not told of the present one). */
  var a = (typeof ownerShareAgreement === "function") ? ownerShareAgreement() : null;
  pt.privacy_notice = { version: PRIVACY_NOTICE_VERSION, at: new Date().toISOString(), by: _who(), shares: a ? a.id : "" };
  return true;
}

function privacyNoticeIsCurrent(pt) {
  var a = (typeof ownerShareAgreement === "function") ? ownerShareAgreement() : null;
  return !!(pt && pt.privacy_notice && pt.privacy_notice.version === PRIVACY_NOTICE_VERSION && (!a || pt.privacy_notice.shares === a.id));
}


/* ═══════════════════════════════════════════════════════════════ */
/* DOM — everything below needs a browser                           */
/* ═══════════════════════════════════════════════════════════════ */

function _privModal(title, bodyHtml) {
  if (typeof document === "undefined") return;
  var old = document.getElementById("modalPrivacy");
  if (old && old.parentNode) old.parentNode.removeChild(old);
  var wrap = document.createElement("div");
  wrap.className = "modal-overlay";
  wrap.id = "modalPrivacy";
  wrap.setAttribute("role", "dialog");
  wrap.setAttribute("aria-modal", "true");
  wrap.style.display = "flex";
  wrap.innerHTML = '<div class="modal-box" style="max-width:720px;max-height:85vh;overflow:auto">' +
    '<div class="modal-title">' + _privEsc(title) + '</div>' +
    '<div class="modal-desc" style="font-size:.66rem;line-height:1.45">' + bodyHtml + '</div>' +
    '<div class="btn-g" style="margin-top:10px">' +
      '<button class="btn btn-s" onclick="privacyDownloadNotice()">Download to print</button> ' +
      '<button class="btn btn-p" onclick="privacyCloseModal()">Close</button>' +
    '</div></div>';
  document.body.appendChild(wrap);
}

function privacyCloseModal() {
  var el = (typeof document !== "undefined") ? document.getElementById("modalPrivacy") : null;
  if (el && el.parentNode) el.parentNode.removeChild(el);
}

function privacyShowNotice(staff) {
  var ctx = privacyContext();
  var miss = privacyContactMissing(ctx.contact);
  var warn = miss.length
    ? '<div style="background:#fff4e0;border:1px solid #e0b060;padding:6px;margin-bottom:8px">' +
        'Not ready to give to patients: the administrator has not entered the ' + _privEsc(miss.join(", ")) +
        ' (Admin → Privacy and record retention).</div>'
    : '';
  _privModal("Privacy notice", warn + privacyNoticeHtml(ctx, { staff: !!staff }));
}

function privacyDownloadNotice() {
  if (typeof dlSaveAs === "function") dlSaveAs("entopic-privacy-notice.html", privacyNoticeDocument(), "text/html");
}

/* Account tab — every role. */
function privacyAccountCard() {
  return '<div class="home-settings" style="margin-top:8px">' +
    '<div class="home-settings-title">Privacy notice</div>' +
    '<div class="home-settings-desc">What this clinic records about patients and staff, why, how long it is kept, and how to ask about it. ' +
      'Draft for the clinic\'s review.</div>' +
    '<button class="btn btn-s" onclick="privacyShowNotice(true)" style="font-size:.62rem">Read the privacy notice</button>' +
  '</div>';
}

/* Registration step — beside the research-consent card. */
function privacyRegistrationHtml(pt) {
  if (!pt) return "";
  var given = privacyNoticeIsCurrent(pt);
  return '<div class="card" style="margin-top:8px">' +
    '<div class="card-t">Privacy notice</div>' +
    '<div class="card-s">Tell the patient how their information is used (show, print or hand over the notice).</div>' +
    (given
      ? '<div style="font-size:.62rem;color:#2e7d32">✓ Notice given ' + _privEsc(String(pt.privacy_notice.at || "").slice(0, 10)) +
          (pt.privacy_notice.by ? ' by ' + _privEsc(pt.privacy_notice.by) : '') + '</div>'
      : '<button class="btn btn-s" onclick="privacyMarkGivenCurrent()" style="font-size:.62rem">Mark notice as given</button> ') +
    ' <button class="btn btn-s" onclick="privacyShowNotice(false)" style="font-size:.62rem">Show notice</button>' +
    (typeof ownerSharePatientHtml === "function" ? ownerSharePatientHtml(pt) : "") +
  '</div>';
}

function privacyMarkGivenCurrent() {
  if (typeof P === "undefined" || !P) return;
  privacyMarkNoticeGiven(P);
  if (typeof logAudit === "function") logAudit("privacy_notice_given", "Privacy notice " + PRIVACY_NOTICE_VERSION + " given to patient", {});
  if (typeof doSave === "function") { try { doSave(); } catch (e) { /* the next save carries it */ } }
  if (typeof renderMain === "function") renderMain();
}

/* Admin tab — contact details, retention period, review list. */
function privacyAdminScreen() {
  var c = privacyContact();
  var miss = privacyContactMissing(c);
  var rev;
  try { rev = retentionReview(); } catch (e) { rev = null; }
  function inp(id, label, val, ph) {
    return '<label style="display:block;font-size:.58rem;margin-top:4px">' + _privEsc(label) +
      '<input id="' + id + '" value="' + _privEsc(val) + '" placeholder="' + _privEsc(ph) + '" style="font-size:.6rem;padding:3px 5px;width:100%;max-width:360px;display:block"></label>';
  }
  var h = '<div class="home-settings" style="margin-top:8px">' +
    '<div class="home-settings-title">Privacy and record retention</div>' +
    '<div class="home-settings-desc">India\'s DPDP Act expects patients to be told how their data is used and whom to ask, records to be erased once no longer needed, and data breaches to be reported. ' +
      'The wording, the period and the plan are drafts for you to check with a lawyer. ' +
      'Breach steps: docs/DPDP_BREACH_RESPONSE_PLAN.md.</div>' +
    (miss.length ? '<div style="font-size:.6rem;color:#c0392b;margin:4px 0">The notice still needs: ' + _privEsc(miss.join(", ")) + '.</div>' : '') +
    inp("privClinic", "Clinic name", c.clinic, "Vision Care Clinic") +
    inp("privName", "Person patients can contact about their data", c.contact_name, "Name") +
    inp("privRole", "Their role", c.contact_role, "Grievance officer") +
    inp("privEmail", "Email", c.email, "privacy@clinic.example") +
    inp("privPhone", "Phone", c.phone, "+91 …") +
    inp("privAddr", "Address", c.address, "Clinic address") +
    '<div style="margin-top:6px"><button class="btn btn-p" onclick="privacySaveContactFromForm()" style="font-size:.6rem">Save contact details</button> ' +
    '<button class="btn btn-s" onclick="privacyShowNotice(true)" style="font-size:.6rem">Preview notice</button></div>' +
    '<div style="margin-top:10px;font-size:.62rem"><b>Retention period:</b> keep each record at least ' +
      '<input id="privYears" type="number" min="' + RETENTION_MIN_YEARS + '" max="' + RETENTION_MAX_YEARS + '" value="' + retentionYears() + '" style="width:48px;font-size:.6rem"> years after the last visit ' +
      '(children: that many years after turning 18). ' +
      '<button class="btn btn-s" onclick="privacySaveYearsFromForm()" style="font-size:.6rem">Save</button></div>';
  if (rev) {
    h += '<div style="margin-top:8px;font-size:.62rem"><b>' + rev.due.length + '</b> record(s) past the period and due for review · ' +
      rev.held.length + ' on hold · ' + rev.notYet + ' inside the period' +
      (rev.unknown.length ? ' · ' + rev.unknown.length + ' with no usable date (kept)' : '') + '</div>';
    if (rev.returned.length) h += '<div style="font-size:.6rem;color:#c0392b;margin-top:4px">' + rev.returned.length +
      ' record(s) erased or deleted earlier are back on this device, usually because an older backup was restored or another device sent an edit made before it heard: ' +
      _privEsc(rev.returned.slice(0, 5).map(function (r) { return (r.name || "(no name)") + (r.mrn ? " [" + r.mrn + "]" : ""); }).join(", ")) +
      (rev.returned.length > 5 ? ' and more' : '') + '. Check before keeping them.</div>';
    rev.due.slice(0, 25).forEach(function (r) {
      h += '<div style="font-size:.6rem;margin-top:4px;padding:4px;border:1px solid var(--gr);border-radius:3px">' +
        _privEsc(r.name || "(no name)") + (r.mrn ? ' [' + _privEsc(r.mrn) + ']' : '') +
        ' · last activity ' + _privEsc(r.last_activity.slice(0, 10)) + ' · ' + r.visits + ' visit(s)' +
        (r.minor_rule ? ' · child rule applied' : '') +
        (_privIdOk(r.patient_id)
          ? ' <button class="btn btn-s" onclick="privacyHoldPrompt(\'' + r.patient_id + '\')" style="font-size:.56rem">Keep (hold)</button>' +
            ' <button class="btn btn-s" onclick="privacyErasePrompt(\'' + r.patient_id + '\')" style="font-size:.56rem;color:#c0392b">Erase…</button>'
          : ' <span style="color:var(--sv)">(unusual record id: handle from the patient list)</span>') + '</div>';
    });
    if (rev.due.length > 25) h += '<div style="font-size:.58rem;color:var(--sv)">…and ' + (rev.due.length - 25) + ' more; the oldest are shown first.</div>';
    rev.held.forEach(function (r) {
      h += '<div style="font-size:.58rem;margin-top:3px;color:var(--sv)">On hold: ' + _privEsc(r.name || r.mrn || r.patient_id) +
        ' · ' + _privEsc(r.hold.reason) +
        (_privIdOk(r.patient_id) ? ' <button class="btn btn-s" onclick="privacyReleasePrompt(\'' + r.patient_id + '\')" style="font-size:.54rem">Release</button>' : '') + '</div>';
    });
    h += '<div style="margin-top:10px;font-size:.62rem"><b>Delete a duplicate, or a record made by mistake</b> ' +
      '<span style="color:var(--sv)">(the only deletion inside the period; a record with a completed visit is not deleted)</span>' +
      '<div style="margin-top:4px"><input id="privDelMrn" placeholder="Record number" style="font-size:.6rem;padding:3px 5px;width:140px"> ' +
      '<select id="privDelWhy" style="font-size:.6rem"><option value="">Why?</option><option value="duplicate">A duplicate of another record</option>' +
      '<option value="mistake">Registered by mistake</option></select> ' +
      '<button class="btn btn-s" onclick="privacyDeleteFromForm()" style="font-size:.6rem;color:#c0392b">Delete…</button></div></div>';
    var disp = retentionLoad().disposals.length;
    if (disp) h += '<div style="font-size:.58rem;margin-top:4px;color:var(--sv)">' + disp + ' record(s) erased under this schedule so far (disposal records kept).</div>';
  }
  return h + '</div>';
}

/* Record ids go into an onclick string, so only ids made of safe
   characters get buttons (newRecordId() makes such ids). */
function _privIdOk(id) { return /^[A-Za-z0-9_-]{1,64}$/.test(String(id || "")); }

function _privVal(id) {
  var el = (typeof document !== "undefined") ? document.getElementById(id) : null;
  return el ? String(el.value || "") : "";
}

function _privRefresh() { if (typeof renderHome === "function") renderHome(); }

function privacySaveContactFromForm() {
  var ok = privacySaveContact({
    clinic: _privVal("privClinic"), contact_name: _privVal("privName"), contact_role: _privVal("privRole"),
    email: _privVal("privEmail"), phone: _privVal("privPhone"), address: _privVal("privAddr")
  });
  if (typeof toast === "function") toast(ok ? "Privacy contact saved" : "Could not save");
  _privRefresh();
}

function privacySaveYearsFromForm() {
  var ok = retentionSetYears(parseInt(_privVal("privYears"), 10));
  if (!ok && typeof alert === "function") alert("The period must be a whole number of years from " + RETENTION_MIN_YEARS + " to " + RETENTION_MAX_YEARS + ".");
  _privRefresh();
}

function privacyHoldPrompt(pid) {
  if (!_privIdOk(pid)) return;
  var reason = (typeof prompt === "function") ? prompt("Why must this record be kept past its retention period?\n(for example: complaint open, claim, patient asked, still under care)\n\nKeep it short and leave out clinical details: this note is not encrypted.", "") : null;
  if (reason && String(reason).trim()) retentionHold(pid, reason);
  _privRefresh();
}

function privacyReleasePrompt(pid) {
  if (!_privIdOk(pid)) return;
  if (typeof confirm === "function" && !confirm("Release the hold? The record goes back on the review list.")) return;
  retentionRelease(pid);
  _privRefresh();
}

function privacyErasePrompt(pid) {
  if (!_privIdOk(pid)) return;
  var res = retentionErase(pid);
  if (res && !res.ok && res.reason !== "cancelled" && typeof alert === "function") alert("Nothing was erased: " + res.reason + ".");
  if (res && res.ok && typeof toast === "function") toast("Record erased; disposal recorded");
  _privRefresh();
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    PRIVACY_NOTICE_VERSION: PRIVACY_NOTICE_VERSION, RETENTION_DEFAULT_YEARS: RETENTION_DEFAULT_YEARS,
    RETENTION_MIN_YEARS: RETENTION_MIN_YEARS, RETENTION_MAX_YEARS: RETENTION_MAX_YEARS,
    retentionDueFor: retentionDueFor, retentionReview: retentionReview, retentionAdulthoodAt: retentionAdulthoodAt,
    privacyNoticeSections: privacyNoticeSections, privacyNoticeHtml: privacyNoticeHtml,
    privacyNoticeDocument: privacyNoticeDocument, privacyContactMissing: privacyContactMissing,
    privacyContactLine: privacyContactLine, privacyOperator: privacyOperator, privacyOperatorLine: privacyOperatorLine
  };
}
