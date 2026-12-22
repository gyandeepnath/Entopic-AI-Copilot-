/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — CLINICAL RECORD INTEGRITY                              */
/*                                                                  */
/* Three things a medical record must do that Entopic did not:      */
/*                                                                  */
/*  1. ATTRIBUTION + AMENDMENT TRAIL (clinical review CL-3)         */
/*     Every save records who wrote it and when. A later edit — by  */
/*     a different clinician, or on a different day — is recorded   */
/*     as an AMENDMENT rather than silently replacing the original. */
/*     This is the founder's model: a continuous, attributed        */
/*     narrative rather than a hard sign-and-lock. It is closer to  */
/*     how paper notes actually work, and it is defensible for the  */
/*     same reason: you can always say who wrote what, when.        */
/*                                                                  */
/*     HONEST LIMIT: this gives attribution and chronology, not     */
/*     cryptographic immutability. It shows THAT a record was       */
/*     amended and by whom; it does not prove the earlier text was  */
/*     never altered. Tamper-evidence needs the append-only server  */
/*     audit log (which exists) or per-save hashing (not built).    */
/*                                                                  */
/*  2. DUPLICATE PATIENT DETECTION (CL-4)                           */
/*     Two records for one person is the classic EMR identity       */
/*     failure: half the history sits in each while the clinician   */
/*     believes they have the whole picture. Detection is           */
/*     deterministic and EXPLAINED — it never merges anything, and  */
/*     it always defaults to creating the new record, because a     */
/*     wrongly-merged pair of patients is far worse than a          */
/*     duplicate.                                                   */
/*                                                                  */
/*  3. CONTINUOUS CLINICAL RECORD                                    */
/*     One scrollable chronological compilation of every visit —    */
/*     normal AND abnormal findings — with the timestamp and        */
/*     clinician between consecutive visits.                        */
/*                                                                  */
/* All pure functions; no DOM, no globals. Rendering lives in the   */
/* UI layer so this stays testable and reusable.                    */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

/* ═══════════════════════════════════════════════════════════════ */
/* 1. ATTRIBUTION + AMENDMENT TRAIL                                */
/* ═══════════════════════════════════════════════════════════════ */

function recDayOf(iso) { return String(iso || "").slice(0, 10); }

function recUserLabel(user) {
  if (!user) return "unknown";
  return user.name || user.username || "unknown";
}

/* Stamp a visit on save.

   First save  → author + created entry.
   Same clinician, same day → the note is still being written; refresh the
     timestamp but do NOT spam the trail with an entry per keystroke-save.
   Different clinician OR a later day → an AMENDMENT entry, because that is a
     change to a record someone may already have relied on.

   Returns the visit (mutated) so callers can persist it. Pure apart from that
   mutation — no storage, no DOM. */
/* ── Concurrent-writer protection ─────────────────────────────────
   Two windows on one clinic machine — the front desk and the consulting
   room, or one clinician who opened a second tab — is an everyday
   situation, and it silently destroyed clinical data.

   MEASURED, in one browser profile with two tabs on the same visit:
     tab A records IOP 24/22 and saves
     tab B (holding its own copy) records a fundus finding and saves
     stored result: the fundus finding, IOP blank, no amendment entry.
   Tab A's measurement was gone with nothing recording that it existed.

   doSave() writes `visit.data = V` wholesale, so the last writer wins and
   the loser disappears. Merging two clinical records automatically is not
   something software should do unsupervised, so this does the one thing
   that is unambiguously right: it NEVER destroys the overwritten version.

   `recDetectConflict` compares the stamp the tab last saw against what is
   on disk now. When they differ, the stored version is preserved in full
   under visit.conflicts[] before the new write proceeds, and the clinician
   is told. Nothing is lost, and the record says so. */
function recDetectConflict(storedVisit, seenStamp) {
  if (!storedVisit) return null;
  var current = storedVisit.updated || storedVisit.date || "";
  if (!seenStamp || !current) return null;      /* nothing to compare against */
  if (current === seenStamp) return null;       /* nobody else wrote */
  return {
    seen: seenStamp,
    found: current,
    by: storedVisit.updated_by || "another window"
  };
}

/* Preserve the version that is about to be overwritten. Returns the number of
   conflict snapshots now held. Capped, because an unbounded array of full
   visit snapshots would be its own storage problem — the OLDEST are kept,
   since the earliest divergence is the one hardest to reconstruct. */
var REC_MAX_CONFLICTS = 5;

function recPreserveOverwritten(storedVisit, conflict, nowIso) {
  if (!storedVisit || !conflict) return 0;
  storedVisit.conflicts = storedVisit.conflicts || [];
  if (storedVisit.conflicts.length < REC_MAX_CONFLICTS) {
    storedVisit.conflicts.push({
      at: nowIso || new Date().toISOString(),
      overwritten_stamp: conflict.found,
      overwritten_by: conflict.by,
      note: "Saved from another window; this version was replaced but is kept here.",
      data: JSON.parse(JSON.stringify(storedVisit.data || {}))
    });
  }
  storedVisit.had_conflict = true;
  return storedVisit.conflicts.length;
}

function recStampVisit(visit, user, nowIso) {
  if (!visit) return visit;
  var now = nowIso || new Date().toISOString();
  var who = recUserLabel(user);
  var uid = (user && user.id) || "";

  if (!visit.entries) visit.entries = [];

  if (!visit.authored_by) {
    visit.authored_by = who;
    visit.authored_by_id = uid;
    visit.authored_at = visit.date || now;
    visit.entries.push({ at: visit.authored_at, by: who, by_id: uid, kind: "created" });
    visit.updated = now;
    visit.updated_by = who;
    return visit;
  }

  var sameClinician = (uid && visit.authored_by_id) ? (uid === visit.authored_by_id) : (who === visit.authored_by);
  var sameDay = recDayOf(now) === recDayOf(visit.authored_at);

  if (sameClinician && sameDay) {
    visit.updated = now;
    visit.updated_by = who;
    return visit;                       /* still the original sitting */
  }

  /* A later day, or another clinician: this is an amendment to a record that
     may already have been read, referred from, or relied upon. */
  var last = visit.entries[visit.entries.length - 1];
  var lastWasSameAmendment = last && last.kind === "amended" &&
    last.by === who && recDayOf(last.at) === recDayOf(now);
  if (!lastWasSameAmendment) {
    visit.entries.push({
      at: now, by: who, by_id: uid, kind: "amended",
      note: sameClinician ? "edited on a later day" : "edited by another clinician"
    });
    visit.amended = true;
  }
  visit.updated = now;
  visit.updated_by = who;
  return visit;
}

/* Was this record changed after the day it was written? Surfaced in the UI so
   a reader is never misled about what is contemporaneous. */
function recIsAmended(visit) {
  return !!(visit && visit.entries && visit.entries.some(function (e) { return e.kind === "amended"; }));
}

function recAmendments(visit) {
  if (!visit || !visit.entries) return [];
  return visit.entries.filter(function (e) { return e.kind === "amended"; });
}


/* ═══════════════════════════════════════════════════════════════ */
/* 2. DUPLICATE PATIENT DETECTION                                  */
/* ═══════════════════════════════════════════════════════════════ */

/* Normalise a name for comparison: case, punctuation, extra spaces, and word
   ORDER — "Nair, Meera" and "Meera Nair" are the same human being, and a
   registration desk will enter both. */
function recNormName(first, last) {
  var s = String((first || "") + " " + (last || "")).toLowerCase();
  s = s.replace(/[^a-z\s]/g, " ").replace(/\s+/g, " ").trim();
  if (!s) return "";
  return s.split(" ").sort().join(" ");
}

/* Digits only — "+91 98765 43210" and "9876543210" are one number. Compared on
   the last 10 digits so a country code does not defeat the match. */
function recNormPhone(phone) {
  var d = String(phone || "").replace(/\D/g, "");
  return d.length > 10 ? d.slice(-10) : d;
}

function recNormDob(dob) { return String(dob || "").slice(0, 10); }

/* Compare one candidate against one existing record.
   Returns {level, reasons[]} where level is:
     "certain"  — the same MRN; this IS the record
     "likely"   — name + DOB, or name + phone
     "possible" — phone alone, or name + close age
   Deterministic and fully explained: the clinician is shown WHY, never just a
   score, because they are the one deciding whether it is the same person. */
function recComparePatients(cand, other) {
  var reasons = [];
  if (!cand || !other) return { level: null, reasons: reasons };

  var cMrn = String(cand.mrn || "").trim().toUpperCase();
  var oMrn = String(other.mrn || "").trim().toUpperCase();
  if (cMrn && oMrn && cMrn === oMrn) {
    return { level: "certain", reasons: ["same MRN (" + oMrn + ")"] };
  }

  var cName = recNormName(cand.first_name, cand.last_name);
  var oName = recNormName(other.first_name, other.last_name);
  var nameSame = !!cName && cName === oName;

  var cDob = recNormDob(cand.dob), oDob = recNormDob(other.dob);
  var dobSame = !!cDob && cDob === oDob;

  var cPh = recNormPhone(cand.phone), oPh = recNormPhone(other.phone);
  var phoneSame = cPh.length >= 7 && cPh === oPh;

  var cAge = parseInt(cand.age, 10), oAge = parseInt(other.age, 10);
  var ageClose = !isNaN(cAge) && !isNaN(oAge) && Math.abs(cAge - oAge) <= 1;

  if (nameSame && dobSame) { reasons.push("same name and date of birth"); return { level: "likely", reasons: reasons }; }
  if (nameSame && phoneSame) { reasons.push("same name and phone number"); return { level: "likely", reasons: reasons }; }
  if (phoneSame && !nameSame) { reasons.push("same phone number, different name (family member?)"); return { level: "possible", reasons: reasons }; }
  if (nameSame && ageClose) { reasons.push("same name and a similar age"); return { level: "possible", reasons: reasons }; }
  if (nameSame) { reasons.push("same name"); return { level: "possible", reasons: reasons }; }
  return { level: null, reasons: reasons };
}

/* Find every existing record that might be this same person.
   Practice/teaching records are excluded — matching a real patient against a
   student's practice case would be noise, and worse, confusing. */
function recFindDuplicates(cand, patients) {
  var out = [];
  if (!cand || !patients) return out;
  /* A practice case is a made-up patient: many share the name "Simulated
     Patient", and asking whether one is already registered interrupted
     every practice case after the first (v1.14.0). */
  if (cand.practice) return out;
  var rank = { certain: 0, likely: 1, possible: 2 };
  for (var i = 0; i < patients.length; i++) {
    var o = patients[i];
    if (!o || o.id === cand.id) continue;
    if (o.practice !== cand.practice) continue;        /* never mix real and practice */
    if (o.deleted) continue;
    var r = recComparePatients(cand, o);
    if (!r.level) continue;
    out.push({
      id: o.id, level: r.level, reasons: r.reasons,
      name: ((o.first_name || "") + " " + (o.last_name || "")).trim(),
      mrn: o.mrn || "", dob: o.dob || "", age: o.age || "", phone: o.phone || "",
      created: o.created || ""
    });
  }
  out.sort(function (a, b) { return rank[a.level] - rank[b.level]; });
  return out;
}


/* ═══════════════════════════════════════════════════════════════ */
/* 3. CONTINUOUS CLINICAL RECORD                                   */
/*                                                                  */
/* One chronological narrative for a patient: every visit, with the */
/* findings actually recorded — normal AND abnormal, because "IOP   */
/* 14/15, discs healthy" is a clinical statement, not an absence of */
/* one, and a record that only lists abnormalities cannot show what */
/* was checked and found well.                                      */
/* ═══════════════════════════════════════════════════════════════ */

function recVal(v) {
  if (v === null || v === undefined) return "";
  var s = String(v).trim();
  return s;
}
/* One stage of a refraction as "OD sph / cyl / ax add N  OS …", or "" when
   neither eye has anything recorded at that stage. */
function recRx(rx, prefix) {
  function eye(e) {
    var p = prefix + e + "_";
    var parts = [recVal(rx[p + "sph"]), recVal(rx[p + "cyl"]), recVal(rx[p + "ax"])].filter(Boolean);
    var add = recVal(rx[p + "add"]);
    return parts.join(" / ") + (add ? " add " + add : "");
  }
  var od = eye("od"), os = eye("os");
  if (!od && !os) return "";
  return "OD " + (od || "—") + "  OS " + (os || "—");
}

function recPair(od, os, unit) {
  od = recVal(od); os = recVal(os);
  if (!od && !os) return "";
  return "OD " + (od || "—") + " / OS " + (os || "—") + (unit ? " " + unit : "");
}

/* Compile one visit into labelled sections. Pure: returns data, not HTML. */
function recVisitSections(visit) {
  var d = (visit && visit.data) || {};
  var S = [];
  function add(label, value, flag) {
    if (!value) return;
    S.push({ label: label, value: value, flag: flag || null });
  }

  /* Presenting complaint */
  if (d.cc) add("Complaint", recVal(d.cc));
  if (d.symptoms && d.symptoms.length) {
    add("Symptoms", d.symptoms.map(function (s) { return String(s).replace(/_/g, " "); }).join(", "));
  }
  if (d.temporal && (d.temporal.onset || d.temporal.duration)) {
    add("Onset / duration", [recVal(d.temporal.onset), recVal(d.temporal.duration)].filter(Boolean).join(", "));
  }

  /* Vision + refraction.
     Field names are the SCHEMA's (blankVisit): va.od_un / od_aid / od_bva,
     rx.od_add. This read va.od_aided / od_unaided and rx.add, which do not
     exist — so the continuous record never showed a visual acuity or an
     add, for any patient. Found by checking every field read in the code
     against the schema (full audit, 2026-09-24). */
  if (d.va) {
    add("Visual acuity (unaided)", recPair(d.va.od_un, d.va.os_un));
    add("Visual acuity (habitual correction)", recPair(d.va.od_aid, d.va.os_aid));
    add("Pinhole", recPair(d.va.od_ph, d.va.os_ph));
    add("Best-corrected VA", recPair(d.va.od_bva, d.va.os_bva));
    add("Near VA", recPair(d.va.od_near, d.va.os_near));
  }
  if (d.rx) {
    /* Subjective, and the final prescription where one was issued and
       differs: the final is what the patient was dispensed. A pure astigmat
       (sphere blank) counts as a refraction. */
    var rxSub = recRx(d.rx, "");
    if (rxSub) add("Refraction (subjective)", rxSub);
    var rxFin = recRx(d.rx, "fin_");
    if (rxFin && rxFin !== rxSub) add("Prescription issued", rxFin);
  }

  /* Pressures — flagged, because this is the number that carries risk */
  if (d.iop && (d.iop.od || d.iop.os)) {
    var hi = Math.max(parseFloat(d.iop.od) || 0, parseFloat(d.iop.os) || 0);
    /* The same bands the engine uses (knowledge/clinical-thresholds.js),
       not a second hardcoded copy that could drift from them. */
    var _thr = (typeof clinThreshold === "function") ? clinThreshold : function (id, f) { return f; };
    add("IOP", recPair(d.iop.od, d.iop.os, "mmHg"),
      hi > _thr("iop_very_high", 30) ? "abnormal" : (hi > _thr("iop_high", 21) ? "borderline" : "normal"));
  }

  /* Anterior segment */
  if (d.sl) {
    if (d.sl.findings && d.sl.findings.length) {
      add("Slit lamp findings", d.sl.findings.map(recFindingText).join(", "), "abnormal");
    }
    var vh = recPair(d.sl.od && d.sl.od.vh, d.sl.os && d.sl.os.vh);
    if (vh) add("Van Herick", vh);
    /* sl.od.but is the schema's TBUT field; this read sl.od.tbut (absent). */
    var tb = recPair(d.sl.od && d.sl.od.but, d.sl.os && d.sl.os.but, "s");
    if (tb) add("TBUT", tb);
    var sch = recPair(d.sl.od && d.sl.od.schirmer, d.sl.os && d.sl.os.schirmer, "mm");
    if (sch) add("Schirmer", sch);
  }

  /* Pupils */
  if (d.pupil && d.pupil.rapd && d.pupil.rapd !== "None") {
    add("RAPD", recVal(d.pupil.rapd), "abnormal");
  }

  /* Posterior segment */
  if (d.fun) {
    if (d.fun.findings && d.fun.findings.length) {
      add("Fundus findings", d.fun.findings.map(recFindingText).join(", "), "abnormal");
    }
    /* fun.od.cd_v is the schema's vertical C:D; this read fun.od.cd (absent). */
    var cd = recPair(d.fun.od && d.fun.od.cd_v, d.fun.os && d.fun.os.cd_v);
    if (cd) add("Cup:disc (vertical)", cd);
  }

  /* What the CLINICIAN concluded, and only that (js/clinician-dx.js). A
     completed visit without one says so. */
  var _dx = (typeof dxDiagnoses === "function") ? dxDiagnoses(d).map(dxItemText).join("; ") : recVal(d.final_dx);
  var _ddx = (typeof dxDifferentials === "function") ? dxDifferentials(d).map(dxItemText).join("; ") : "";
  if (_dx) add("Clinician's diagnosis", _dx);
  else if (visit && visit.status === "completed" && visit.data) add("Clinician's diagnosis", "No diagnosis recorded");
  add("Differential diagnosis", _ddx);

  /* What the engine suggested, as it was SHOWN at the time (provenance),
     falling back to the stored list. Never recomputed — a record must show
     what was seen. Flagged "engine", so the screen keeps it closed and
     nobody reads it as the clinician's opinion. */
  var pv = d.engine_provenance;
  if (pv && pv.shown_top && pv.shown_top.length) {
    add("Suggested by Entopic (as shown)", pv.shown_top.slice(0, 3).map(function (x) {
      return x.name + " " + (x.prob != null ? Math.round(x.prob * 100) + "%" : "");
    }).join("; "), "engine");
  } else if (d.dxList && d.dxList.length) {
    add("Suggested by Entopic", d.dxList.slice(0, 3).map(function (x) {
      return x.n + (typeof x.prob === "number" ? " " + Math.round(x.prob * 100) + "%" : "");
    }).join("; "), "engine");
  }
  if (d.alerts && d.alerts.length) {
    var urgent = d.alerts.filter(function (a) { return a.l === "urgent"; });
    if (urgent.length) add("Red flags raised", urgent.map(function (a) { return a.m; }).join(" · "), "urgent");
  }

  /* Management */
  if (d.plan) {
    add("Management", recVal(d.plan.mgmt));
    add("Follow-up", recVal(d.plan.followup));
    if (d.plan.ref_to) add("Referral", recVal(d.plan.ref_to) + (d.plan.ref_urgency ? ", " + recVal(d.plan.ref_urgency) : ""), "referral");
  }

  return S;
}

/* The whole record for one patient, oldest first — the order a clinician
   reads a chart in. */
function recBuildContinuous(patientId, visits) {
  var mine = (visits || []).filter(function (v) { return v && v.patient_id === patientId && !v.deleted; });
  mine.sort(function (a, b) { return String(a.date || "").localeCompare(String(b.date || "")); });
  return mine.map(function (v, i) {
    return {
      id: v.id,
      index: i + 1,
      date: v.date || "",
      type: v.visit_type === "follow_up" ? "Follow-up" : (v.visit_type === "initial" ? "Initial" : "Visit"),
      status: v.status || "",
      author: v.authored_by || v.updated_by || "",
      authored_at: v.authored_at || v.date || "",
      updated: v.updated || "",
      updated_by: v.updated_by || "",
      amended: recIsAmended(v),
      amendments: recAmendments(v),
      kb_version: (v.data && v.data.engine_provenance && v.data.engine_provenance.kb_version) || "",
      sections: recVisitSections(v),
      /* the gap since the previous visit — clinically meaningful context */
      gap_days: i === 0 ? null : recDayGap(mine[i - 1].date, v.date)
    };
  });
}

/* A stored time as the clinic's clock showed it. The stamp is kept in UTC and
   used to be printed so: a 9 AM exam in India read "03:30". */
function recWhen(iso) {
  var d = new Date(iso), two = function (n) { return (n < 10 ? "0" : "") + n; };
  if (!iso || isNaN(d.getTime()) || String(iso).length <= 10) return String(iso || "");
  return d.getFullYear() + "-" + two(d.getMonth() + 1) + "-" + two(d.getDate()) + " " + two(d.getHours()) + ":" + two(d.getMinutes());
}

/* Days on the clinic's calendar, not 24-hour blocks: a visit late yesterday
   used to read "today" the next morning. */
function recDayGap(a, b) {
  var d1 = new Date(a), d2 = new Date(b);
  if (isNaN(d1.getTime()) || isNaN(d2.getTime())) return null;
  return Math.round((d2.setHours(0, 0, 0, 0) - d1.setHours(0, 0, 0, 0)) / 86400000);
}



/* ═══════════════════════════════════════════════════════════════ */
/* 4. FINDING LATERALITY (clinical review CL-2)                    */
/*                                                                  */
/* Ophthalmology is a bilateral speciality: "Hypopyon" without an   */
/* eye is an incomplete record. It weakens the referral letter and  */
/* makes follow-up comparison impossible ("has the OD hypopyon      */
/* resolved?"). 85 of the 202 clickable findings are inherently     */
/* one-eye, and only one label encoded laterality.                  */
/*                                                                  */
/* MIGRATION SAFETY: a finding is now {label, eye}, but a bare      */
/* string is still accepted everywhere and treated as "laterality   */
/* not recorded". Existing records are NEVER rewritten — a record   */
/* must not gain a laterality it never had. Engine behaviour is     */
/* unchanged: the token comes from the LABEL either way, so red     */
/* flags fire exactly as before.                                    */
/* ═══════════════════════════════════════════════════════════════ */

var REC_EYES = ["OD", "OS", "OU"];

/* The finding's label, whichever shape it is stored in. */
function recFindingLabel(f) {
  if (f && typeof f === "object") return String(f.label == null ? "" : f.label);
  return String(f == null ? "" : f);
}

/* The eye, or "" when it was never recorded (legacy or deliberately blank). */
function recFindingEye(f) {
  if (f && typeof f === "object" && f.eye) return String(f.eye);
  return "";
}

/* How a finding should read in a note. */
function recFindingText(f) {
  var lab = recFindingLabel(f), eye = recFindingEye(f);
  if (!lab) return "";
  return eye ? lab + " (" + eye + ")" : lab;
}

/* Cycle a finding through: absent -> OD -> OS -> OU -> absent.

   One tap per state is the fastest thing possible at the chair, and it means
   laterality cannot be forgotten separately from the finding itself — you
   cannot record the finding WITHOUT passing through an eye. Returns a NEW
   array; callers assign it, so this stays pure and testable. */
function recCycleFinding(list, label) {
  var out = (list || []).slice();
  var idx = -1;
  for (var i = 0; i < out.length; i++) {
    if (recFindingLabel(out[i]) === label) { idx = i; break; }
  }
  if (idx < 0) { out.push({ label: label, eye: "OD" }); return out; }

  var cur = recFindingEye(out[idx]);
  var next = REC_EYES[REC_EYES.indexOf(cur) + 1];
  if (cur === "") next = "OD";              /* legacy string -> start the cycle */
  if (!next) { out.splice(idx, 1); return out; }   /* past OU -> clear it */
  out[idx] = { label: label, eye: next };
  return out;
}

/* Which eye is this label currently recorded as? "" = not present at all. */
function recFindingState(list, label) {
  for (var i = 0; i < (list || []).length; i++) {
    if (recFindingLabel(list[i]) === label) return recFindingEye(list[i]) || "?";
  }
  return "";
}

/* A findings list as display strings ("Hypopyon (OD)"), or with labelsOnly
   the bare labels — for grouping and search, where one finding in either eye
   is one thing. Read findings through this, never .join() them: once a
   finding became an object, joining the array printed "[object Object]" into
   the chart, the SOAP note, the casebook and the AI summary (second full
   audit, 2026-10-27). */
function recFindingTexts(list, labelsOnly) {
  if (!Array.isArray(list)) return [];
  return list.map(function (f) { return labelsOnly ? recFindingLabel(f) : recFindingText(f); })
             .filter(Boolean);
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    recStampVisit: recStampVisit, recIsAmended: recIsAmended, recAmendments: recAmendments,
    recNormName: recNormName, recNormPhone: recNormPhone,
    recComparePatients: recComparePatients, recFindDuplicates: recFindDuplicates,
    recVisitSections: recVisitSections, recBuildContinuous: recBuildContinuous, recWhen: recWhen,
    recDayGap: recDayGap,
    recFindingLabel: recFindingLabel, recFindingEye: recFindingEye,
    recFindingText: recFindingText, recCycleFinding: recCycleFinding,
    recFindingState: recFindingState, recFindingTexts: recFindingTexts, REC_EYES: REC_EYES
  };
}


/* ═══════════════════════════════════════════════════════════════ */
/* UI (browser only)                                               */
/* ═══════════════════════════════════════════════════════════════ */
if (typeof document !== "undefined") {

  /* ── Duplicate check at registration ───────────────────────────
     Called once the clinician has entered enough identity to check. Shows
     candidates and lets them OPEN the existing record instead of creating a
     second one. It never merges and never auto-selects: choosing the wrong
     person is far worse than a duplicate, so the human decides. */
  window.recCheckDuplicates = function (draft, onProceed) {
    var pts = (typeof loadPatients === "function") ? loadPatients() : [];
    var dupes = recFindDuplicates(draft, pts);
    if (!dupes.length) { onProceed(); return; }

    var lines = dupes.slice(0, 5).map(function (d, i) {
      return (i + 1) + ". " + d.name + (d.mrn ? "  [" + d.mrn + "]" : "") +
        (d.dob ? "  DOB " + d.dob : (d.age ? "  age " + d.age : "")) +
        "\n     — " + d.reasons.join("; ");
    }).join("\n");

    var certain = dupes[0].level === "certain";
    var msg =
      (certain ? "A record with this MRN ALREADY EXISTS.\n\n"
               : "This may already be a registered patient.\n\n") +
      "Possible match" + (dupes.length > 1 ? "es" : "") + ":\n" + lines + "\n\n" +
      "Press OK to OPEN the first matching record instead of creating a new one.\n" +
      "Press Cancel to create a NEW, separate record.\n\n" +
      "(Nothing is merged either way — two records for one person can be exported and " +
      "reconciled later, but a wrongly merged pair cannot be safely undone.)";

    if (window.confirm(msg)) {
      if (typeof logAudit === "function") {
        logAudit("duplicate_avoided", "Opened existing record instead of creating a duplicate (" +
          dupes[0].reasons.join("; ") + ")", { patient_id: dupes[0].id });
      }
      if (typeof openChart === "function") openChart(dupes[0].id);
      else if (typeof openPatient === "function") openPatient(dupes[0].id);
      return;
    }
    if (typeof logAudit === "function") {
      logAudit("duplicate_overridden", "Created a new record despite a possible match (" +
        dupes[0].reasons.join("; ") + ")", {});
    }
    onProceed();
  };


  /* ── Continuous clinical record ────────────────────────────────
     One scrollable chronological narrative for a patient: every visit, the
     findings recorded (normal AND abnormal), with the timestamp, clinician
     and interval between consecutive visits. This is what a clinician
     continuing a patient actually needs to read. */
  window.recContinuousHtml = function (patientId) {
    var visits = (typeof loadVisits === "function") ? loadVisits() : [];
    var rec = recBuildContinuous(patientId, visits), held = {};
    visits.forEach(function (x) { if (x && x.patient_id === patientId) held[x.id] = x.data; });
    if (!rec.length) return '<div style="padding:12px;font-size:.72rem;color:var(--md)">No visits recorded yet.</div>';

    var flagColour = { urgent: "#c0392b", abnormal: "#b9770e", borderline: "#b9770e",
                       referral: "#2e7d46", normal: "var(--sl)" };
    var h = '<div class="rec-continuous">';
    rec.forEach(function (v) {
      /* Between-visit separator: the interval is clinical context in itself. */
      if (v.gap_days !== null) {
        h += '<div style="text-align:center;font-size:.58rem;color:var(--md);margin:10px 0 6px">' +
             (v.gap_days === 0 ? 'The same day' : v.gap_days + ' day' + (v.gap_days === 1 ? "" : "s") + ' later') + '</div>';
      }
      h += '<div style="border:1px solid var(--fg);border-radius:var(--rl);padding:10px 12px;margin-bottom:8px;background:var(--wh)">';
      h += '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:baseline;border-bottom:1px solid var(--cl);padding-bottom:5px;margin-bottom:6px">' +
           '<b style="font-size:.76rem">' + escHtml(v.type) + ' ' + escHtml(v.index) + '</b>' +
           '<span style="font-family:var(--mono);font-size:.62rem;color:var(--sl)">' +
             escHtml(recWhen(v.date)) + '</span>' +
           (v.author ? '<span style="font-size:.62rem;color:var(--sl)">by <b>' + escHtml(v.author) + '</b></span>' : '') +
           (v.status === "completed" ? '<span style="font-size:.58rem;color:#2e7d46">✓ completed</span>'
                                     : '<span style="font-size:.58rem;color:var(--md)">● in progress</span>') +
           (v.kb_version ? '<span style="font-size:.55rem;color:var(--sv)">KB v' + escHtml(v.kb_version) + '</span>' : '') +
           '</div>';

      /* Amendments are stated plainly — a reader must never mistake a later
         edit for contemporaneous documentation. */
      if (v.amended) {
        h += '<div style="background:#fff4e5;border:1px solid #f0c58a;border-radius:var(--r);padding:5px 7px;font-size:.6rem;color:#8a5200;margin-bottom:6px">' +
             '⚠ This entry was amended after the day it was written:' +
             v.amendments.map(function (a) {
               return '<br>· ' + escHtml(recWhen(a.at)) + ' by <b>' + escHtml(a.by) + '</b>' +
                      (a.note ? ' — ' + escHtml(a.note) : '');
             }).join("") + '</div>';
      }

      var all = (typeof visitFieldsHtml === "function") ? visitFieldsHtml(held[v.id]) : "";
      if (!v.sections.length) {
        h += '<div style="font-size:.66rem;color:var(--md)">' + (all ? 'No main points recorded. The rest is below.' : 'Nothing recorded in this visit.') + '</div>';
      } else {
        v.sections.forEach(function (s) {
          if (s.flag === "engine") {
            h += '<details class="dxc-more"><summary>What Entopic suggested (not the diagnosis)</summary>' +
                 '<div class="dxc-line">' + escHtml(s.value) + '</div></details>';
            return;
          }
          var c = s.flag ? (flagColour[s.flag] || "var(--ink)") : "var(--ink)";
          h += '<div style="display:flex;gap:8px;font-size:.68rem;padding:2px 0;border-top:1px solid var(--cl)">' +
               '<span style="flex:0 0 150px;color:var(--sl)">' + escHtml(s.label) + '</span>' +
               '<span style="flex:1;color:' + c + (s.flag === "urgent" ? ";font-weight:600" : "") + '">' +
                 escHtml(s.value) + '</span></div>';
        });
      }
      /* The rows above are the main points. Every field is one tap away. */
      if (all) { h += '<details class="dxc-more"><summary>Everything recorded at this visit</summary>'; h += all; h += '</details>'; }
      h += '</div>';
    });
    h += '</div>';
    return h;
  };
}
