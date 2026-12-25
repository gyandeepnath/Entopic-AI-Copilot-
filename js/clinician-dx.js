/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — THE CLINICIAN'S CHOICES                               */
/*                                                                  */
/* WHY THIS EXISTS (founder report, 2026-12-21)                     */
/* The Examination Report and the referral letter printed the       */
/* engine's list whether or not the clinician had chosen anything   */
/* from it. A label saying "advisory" did not help: a condition     */
/* named on a patient's report reads as the clinician's opinion.    */
/*                                                                  */
/* THE RULE                                                         */
/*   V.dxList    what the ENGINE suggested. Stored with the visit   */
/*               for audit and research. Never printed as opinion.   */
/*   V.dx_items  what the CLINICIAN chose or wrote. The only        */
/*               source of a diagnosis on any document.             */
/*                                                                  */
/*   { id, text, role: "dx" | "ddx", eye: "" | OD | OS | OU,        */
/*     src: "engine" | "own", engine: the suggestion's own name,    */
/*     icd: the code the KB maps to it, code: the code the          */
/*     clinician accepted or typed, at, by }                        */
/*                                                                  */
/*   V.dx_removed  choices taken out again, so nothing is lost and  */
/*               a slip can be put back.                            */
/*   V.final_dx  the "dx" items as one line. Search, archive, audit */
/*               and older builds read it, so it is kept in step.    */
/*                                                                  */
/* OLD VISITS. A visit saved before this has final_dx at most. That */
/* text is the clinician's own and is shown as their diagnosis;     */
/* its dxList stays suggestions. When the two fields disagree, an   */
/* older build edited the visit, so final_dx wins.                  */
/*                                                                  */
/* PLAN ITEMS are the lines of V.plan.mgmt, so no field was added.  */
/*                                                                  */
/* Load order: after data-model.js and dom-escape.js, before every  */
/* file that prints a diagnosis.                                    */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

var DX_ROLE_LABEL = { dx: "Diagnosis", ddx: "Differential" };
var DX_EYES = [["", "Eye"], ["OD", "OD (right)"], ["OS", "OS (left)"], ["OU", "OU (both)"]];
var DX_NONE_TEXT = "No diagnosis recorded";
var _dxSeq = 0;

function _dxStr(x) { return String(x === null || x === undefined ? "" : x).trim(); }

/* One stored choice, whatever a backup, a sync or an old build put there. */
function _dxClean(it) {
  if (!it || typeof it !== "object" || Array.isArray(it)) return null;
  var text = _dxStr(it.text);
  if (!text) return null;
  var eye = _dxStr(it.eye).toUpperCase();
  return {
    id: _dxStr(it.id) || "dx_" + text, text: text,
    role: it.role === "ddx" ? "ddx" : "dx",
    eye: /^O[DSU]$/.test(eye) ? eye : "",
    src: it.src === "engine" ? "engine" : "own",
    engine: _dxStr(it.engine), icd: _dxStr(it.icd), code: _dxStr(it.code),
    at: _dxStr(it.at), by: _dxStr(it.by)
  };
}

function dxItemText(it) { return it.text + (it.eye ? " (" + it.eye + ")" : ""); }

function _dxLine(items) {
  return items.filter(function (x) { return x.role === "dx"; }).map(dxItemText).join("; ");
}

/* What the clinician chose at this visit, in order. Read only. Every
   document reads the diagnosis through here and never from dxList. */
function dxChosen(visit) {
  var d = visit || {};
  var items = (Array.isArray(d.dx_items) ? d.dx_items : []).map(_dxClean).filter(Boolean);
  var typed = _dxStr(d.final_dx);
  if (typed !== _dxLine(items)) {
    items = items.filter(function (x) { return x.role === "ddx"; });
    if (typed) items.unshift(_dxClean({ id: "typed", text: typed, role: "dx", src: "own" }));
  }
  return items;
}
function dxDiagnoses(visit) { return dxChosen(visit).filter(function (x) { return x.role === "dx"; }); }
function dxDifferentials(visit) { return dxChosen(visit).filter(function (x) { return x.role === "ddx"; }); }

/* The diagnosis as one line for a list, a chart or an export; "" when none. */
function dxSummary(visit) { return dxDiagnoses(visit).map(dxItemText).join("; "); }

/* The chosen item that stands for one engine suggestion, or null. Typed text
   counts when a part of it BEGINS with the condition ("Retinal Tear OD; dry
   eye"). "No retinal tear" does not: that is not a diagnosis of one. */
function dxChoiceFor(visit, name) {
  var n = _dxStr(name).toLowerCase(), all = dxChosen(visit);
  if (!n) return null;
  for (var i = 0; i < all.length; i++) if (all[i].engine.toLowerCase() === n) return all[i];
  for (var j = 0; j < all.length; j++) {
    if (all[j].text.toLowerCase().split(/[;,\n]/).some(function (p) { return p.trim().indexOf(n) === 0; })) return all[j];
  }
  return null;
}

/* Urgent suggestions the clinician has not put in the report. Shown on the
   screen for as long as that is so. There is no way to dismiss them. */
function dxUrgentLeftOut(visit) {
  var list = (visit && Array.isArray(visit.dxList)) ? visit.dxList : [];
  return list.filter(function (d) {
    return d && d.urgent && d.n && d.cat !== "system" && d.cat !== "error" && !dxChoiceFor(visit, d.n);
  });
}


/* ── Changing the choices ─────────────────────────────────────── */

function _dxCommit(visit, items) {
  visit.dx_items = items;
  visit.final_dx = _dxLine(items.map(_dxClean).filter(Boolean));
}
function _dxStamp(it) {
  it.at = new Date().toISOString();
  it.by = (typeof CU !== "undefined" && CU) ? (CU.name || CU.username || "") : "";
  return it;
}
function _dxIndex(items, id) {
  for (var i = 0; i < items.length; i++) if (items[i].id === id) return i;
  return -1;
}

/* Add a choice, or change its role when it is already there. `suggestion` is
   the dxList entry it came from, if it came from one. */
function dxPut(visit, role, text, suggestion) {
  text = _dxStr(text).replace(/\s+/g, " ");
  if (!visit || !text) return null;
  role = role === "ddx" ? "ddx" : "dx";
  var items = dxChosen(visit), hit = suggestion ? dxChoiceFor(visit, suggestion.n) : null;
  if (!hit) hit = items.filter(function (x) { return x.text.toLowerCase() === text.toLowerCase(); })[0] || null;
  var it;
  if (hit) {
    it = items[_dxIndex(items, hit.id)];
    it.role = role;
  } else {
    it = { id: "dx_" + Date.now().toString(36) + "_" + (++_dxSeq), text: text, role: role, eye: "",
           src: suggestion ? (suggestion.src || "engine") : "own", engine: suggestion ? _dxStr(suggestion.n) : "",
           icd: suggestion ? _dxStr(suggestion.icd) : "", code: "" };
    items.push(it);
  }
  _dxStamp(it);
  _dxCommit(visit, items);
  return it;
}

function dxSet(visit, id, field, value) {
  if (["text", "eye", "role", "code"].indexOf(field) < 0) return false;
  var items = dxChosen(visit), i = _dxIndex(items, id);
  if (i < 0) return false;
  if (field === "text" && !_dxStr(value)) return false;   /* emptied while typing: kept until they leave the box */
  items[i][field] = field === "role" ? (value === "ddx" ? "ddx" : "dx") : String(value);
  _dxStamp(items[i]);
  _dxCommit(visit, items);
  return true;
}

function dxTakeOut(visit, id) {
  var items = dxChosen(visit), i = _dxIndex(items, id);
  if (i < 0) return null;
  var it = items.splice(i, 1)[0];
  if (!Array.isArray(visit.dx_removed)) visit.dx_removed = [];
  it.removed_at = new Date().toISOString();
  visit.dx_removed.push(it);
  _dxCommit(visit, items);
  return it;
}

function dxPutBack(visit, id) {
  var gone = Array.isArray(visit.dx_removed) ? visit.dx_removed : [], i = _dxIndex(gone, id);
  if (i < 0) return false;
  var it = _dxClean(gone.splice(i, 1)[0]), items = dxChosen(visit);
  if (!it) return false;
  if (_dxIndex(items, it.id) >= 0) it.id += "_" + (++_dxSeq);
  items.push(it);
  _dxCommit(visit, items);
  return true;
}


/* ── Plan items: one line of V.plan.mgmt each ─────────────────── */

function planItems(visit) {
  var t = visit && visit.plan ? visit.plan.mgmt : "";
  return _dxStr(t).split(/\r?\n/).map(function (l) {
    return l.replace(/^\s*[•*\-]\s+/, "").trim();
  }).filter(Boolean);
}
function planWrite(visit, items) {
  if (!visit.plan) visit.plan = {};
  visit.plan.mgmt = items.map(function (x) { return _dxStr(x); }).filter(Boolean)
    .map(function (x) { return "• " + x; }).join("\n");
}

/* The Assessment of the SOAP note, as lines. `state` is buildExamState()'s.
   In a clinical note: the clinician's choices, with the recorded findings
   behind each one that came from a suggestion. In a de-identified teaching
   case the engine's list follows, named as the engine's. */
function dxNoteLines(state) {
  var L = [], list = state.assessment || [], mine = state.clinicianDx || [];
  var trail = function (d) {
    if (d.matched && d.matched.length) L.push("       supported by: " + d.matched.join(", "));
    if (d.contradicted && d.contradicted.length) L.push("       against: " + d.contradicted.join(", "));
    if (d.setAside && d.setAside.length) L.push("       not counted against (separate problem): " + d.setAside.join(", "));
    if (d.lessLikelyGiven) L.push("       less likely given: " + d.lessLikelyGiven);
    if (d.lowerGivenNormal) L.push("       lowered by a normal result: " + d.lowerGivenNormal);
    if (d.fromComplaint) L.push("       from the complaint alone; confirm with: " + d.fromComplaint.slice(0, 3).join(", "));
    if (d.missing && d.missing.length) L.push("       not yet confirmed: " + d.missing.join(", "));
  };
  L.push("A — ASSESSMENT");
  if (!mine.length && !state.deidentified) L.push("  " + DX_NONE_TEXT + ".");
  ["dx", "ddx"].forEach(function (role) {
    var some = mine.filter(function (x) { return x.role === role; });
    if (some.length) L.push(role === "dx" ? "  Diagnosis:" : "  Differential diagnosis:");
    some.forEach(function (x, i) {
      L.push("  " + (i + 1) + ". " + dxItemText(x) + (x.code ? " [" + x.code + "]" : ""));
      if (!state.deidentified) list.filter(function (d) { return x.engine && d.n === x.engine; }).slice(0, 1).forEach(trail);
    });
  });
  if (!state.deidentified) return L;

  L.push("", "  Entopic's suggestions (advisory differential):");
  if (!list.length) L.push("  No differential yet — insufficient clinical evidence entered.");
  list.slice(0, 5).forEach(function (d, i) {
    L.push("  " + (i + 1) + ". " + d.n + (d.icd ? " [" + d.icd + (/review/i.test(d.icd_status || "") ? " · provisional" : "") + "]" : "") +
      (d.confidence ? " — " + d.confidence : "") + (d.urgent ? "  [URGENT]" : ""));
    trail(d);
  });
  if (state.nextTests && state.nextTests.length) {
    L.push("", "  Suggested next tests to narrow the differential:");
    state.nextTests.slice(0, 4).forEach(function (nt) { L.push("       • " + (nt.label || nt.test || nt.n || nt)); });
  }
  return L;
}

/* ═══ NOTE FOR THE NEXT CLINICIAN (founder ask, 2026-12-25) ═══════
   Something the next clinician or department should know (the patient was
   uncooperative, answers were unreliable, an interpreter is needed). Written
   on the Plan step; shown at the start of the patient's next visit, printed in
   the referral letter, or both. */
var HANDOVER_FOR = ["Next visit", "The referral", "Both"];
/* Who the note is for (v1.19.83). The next visit shows it until someone marks it dealt with. */
var HANDOVER_TO = ["Any clinician", "Optometry", "Contact lens", "Orthoptics / binocular vision", "Low vision", "Glaucoma",
  "Retina", "Cornea", "Paediatrics", "Neuro-ophthalmology", "Oculoplastics", "Front desk"];
var HANDOVER_CHIPS = ["Uncooperative", "Responses unreliable", "Anxious", "Needs an interpreter",
  "Needs a carer present", "Limited mobility", "Hard of hearing"];
function handoverAddChip(word) {
  if (typeof V === "undefined" || !V || !V.plan) return;
  var t = _dxStr(V.plan.handover);
  if (t.toLowerCase().indexOf(word.toLowerCase()) < 0) V.plan.handover = t ? t + "; " + word : word;
  if (!V.plan.handover_for) V.plan.handover_for = "Next visit";
  if (typeof renderMain === "function") renderMain();
}
function handoverCardHtml() {
  var p = (typeof V !== "undefined" && V && V.plan) ? V.plan : {};
  var forNow = p.handover_for || "";
  return '<div class="dv"><span>Note for the next clinician</span></div>' +
    '<div style="font-size:.56rem;color:var(--sv);margin-bottom:4px">For what the next clinician or department should know, such as cooperation, ' +
      'reliability of answers or help the patient needs. Not part of the diagnosis.</div>' +
    '<div style="margin-bottom:4px">' + HANDOVER_CHIPS.map(function (c) {
      return '<button type="button" class="btn btn-s" style="font-size:.54rem;margin:0 3px 3px 0" onclick="handoverAddChip(\'' + c + '\')">' + escHtml(c) + '</button>';
    }).join("") + '</div>' +
    '<div class="fg"><div class="fi full"><label>Note</label>' +
      '<textarea oninput="V.plan.handover=this.value" placeholder="e.g. Child uncooperative for dilated fundus; repeat with a parent present">' + escHtml(p.handover || "") + '</textarea></div>' +
    '<div class="fi"><label>For</label><select onchange="V.plan.handover_to=this.value">' +
      '<option value="">—</option>' + HANDOVER_TO.map(function (o) {
        return '<option' + ((p.handover_to || "") === o ? ' selected' : '') + '>' + escHtml(o) + '</option>';
      }).join("") + '</select></div>' +
    '<div class="fi"><label>Show it</label><select onchange="V.plan.handover_for=this.value">' +
      '<option value="">—</option>' + HANDOVER_FOR.map(function (o) {
        return '<option' + (forNow === o ? ' selected' : '') + '>' + escHtml(o) + '</option>';
      }).join("") + '</select></div></div>';
}
/* The newest note left for the next visit by an earlier, finished visit,
   with what that visit could not do or did not trust (v1.19.83). It stays
   until a later visit marks it dealt with. */
function handoverFromLastVisit() {
  if (typeof getPatientVisits !== "function" || typeof CP === "undefined" || !CP) return null;
  var vs = getPatientVisits(CP) || [], closed = {};
  vs.forEach(function (v) { var r = v && v.data && v.data.plan && v.data.plan.handover_done_ref; if (r) closed[r] = true; });
  if (typeof V !== "undefined" && V && V.plan && V.plan.handover_done_ref) closed[V.plan.handover_done_ref] = "now";
  for (var i = 0; i < vs.length; i++) {
    var v = vs[i];
    if (!v || v.id === CV || v.status !== "completed" || !v.data || !v.data.plan) continue;
    var p = v.data.plan, t = _dxStr(p.handover);
    if (t && p.handover_for && p.handover_for !== "Next visit" && p.handover_for !== "Both") t = "";
    var nd = (typeof sectionStatusNotDone === "function") ? sectionStatusNotDone(v.data) : [];
    var un = (typeof sectionUnreliableList === "function") ? sectionUnreliableList(v.data) : [];
    if (!t && !nd.length && !un.length) continue;
    return { id: v.id, date: v.date || "", text: t, to: _dxStr(p.handover_to), notDone: nd, unreliable: un,
      by: _dxStr(v.clinician || (v.data && v.data.clinician)), closed: closed[v.id] || false };
  }
  return null;
}
function handoverBannerHtml() {
  var n = handoverFromLastVisit();
  if (!n) return "";
  if (n.closed === true) return "";
  var parts = [];
  if (n.text) parts.push(escHtml(n.text));
  if (n.notDone.length) parts.push("<b>Not done then:</b> " + n.notDone.map(function (x) { return escHtml(x.label + (x.reason ? " (" + x.reason + ")" : "")); }).join("; "));
  if (n.unreliable.length) parts.push("<b>Results not trusted then:</b> " + n.unreliable.map(function (x) { return escHtml(x.label + " (" + x.reason + ")"); }).join("; "));
  var done = n.closed === "now";
  return '<div class="alert-box ' + (done ? 'info' : 'warn') + '" style="font-size:.62rem;line-height:1.5"><b>Note from the last visit' +
    (n.date ? ' (' + escHtml(String(n.date).slice(0, 10)) + ')' : '') + (n.to ? ', for ' + escHtml(n.to) : '') + ':</b> ' + parts.join(". ") +
    (done ? '<div><b>Dealt with:</b> ' + escHtml(_dxStr(V.plan.handover_done)) + ' <button type="button" class="btn btn-s" style="font-size:.54rem" onclick="handoverReopen()">Undo</button></div>'
      : '<div><button type="button" class="btn btn-s" style="font-size:.56rem;margin-top:3px" onclick="handoverClose()">Mark as dealt with</button></div>') + '</div>';
}
function handoverClose() {
  var n = handoverFromLastVisit();
  if (!n || typeof V === "undefined" || !V || !V.plan) return;
  var how = (typeof window !== "undefined" && window.prompt) ? window.prompt("What was done about it? (optional)", "") : "";
  if (how === null) return;
  var day = new Date().toISOString().slice(0, 10);
  V.plan.handover_done_ref = n.id;
  V.plan.handover_done = "Note of " + String(n.date || "").slice(0, 10) + " dealt with on " + day + (_dxStr(how) ? ": " + _dxStr(how) : "");
  if (typeof renderMain === "function") renderMain();
}
function handoverReopen() {
  if (typeof V === "undefined" || !V || !V.plan) return;
  V.plan.handover_done_ref = ""; V.plan.handover_done = "";
  if (typeof renderMain === "function") renderMain();
}
function handoverLetterLine(visit) {
  var p = visit && visit.plan;
  if (!p || !_dxStr(p.handover)) return "";
  if (p.handover_for !== "The referral" && p.handover_for !== "Both") return "";
  return "Please note" + (_dxStr(p.handover_to) ? " (for " + _dxStr(p.handover_to) + ")" : "") + ": " + _dxStr(p.handover) + "\n\n";
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    dxChosen: dxChosen, dxDiagnoses: dxDiagnoses, dxDifferentials: dxDifferentials, dxSummary: dxSummary,
    dxItemText: dxItemText, dxChoiceFor: dxChoiceFor, dxUrgentLeftOut: dxUrgentLeftOut, dxPut: dxPut,
    dxSet: dxSet, dxTakeOut: dxTakeOut, dxPutBack: dxPutBack, planItems: planItems, planWrite: planWrite,
    dxTyped: dxTyped, dxKeepTyped: dxKeepTyped,
    dxNoteLines: dxNoteLines, DX_NONE_TEXT: DX_NONE_TEXT,
    handoverFromLastVisit: handoverFromLastVisit, handoverLetterLine: handoverLetterLine
  };
}


/* ═══════════════════════════════════════════════════════════════ */
/* SCREEN — the Diagnosis, Plan and Coding steps (pages are in      */
/* js/ui-pages-2.js; these are the parts that change the choices)   */
/* ═══════════════════════════════════════════════════════════════ */

function _dxRedraw(step) {
  if (typeof markDone === "function") markDone(step || "diagnosis");
  if (typeof renderSidebar === "function") renderSidebar();
  renderMain();
}
function _dxEngineEntry(name) {
  return (V.dxList || []).filter(function (d) { return d && d.n === name; })[0] || null;
}

function dxChoose(name, role) { dxPut(V, role, name, _dxEngineEntry(name) || { n: name }); _dxRedraw(); }
function dxRemove(id) { dxTakeOut(V, id); _dxRedraw(); }
function dxRestore(id) { dxPutBack(V, id); _dxRedraw(); }
function dxField(id, field, value, redraw) { dxSet(V, id, field, value); if (redraw) _dxRedraw(); }
/* Leaving an emptied box takes the diagnosis out, and it can be put back. */
function dxLeaveText(id, value) { if (!_dxStr(value)) dxRemove(id); }
function dxAddOwn(role) {
  var el = document.getElementById("dxOwn");
  if (!el || !_dxStr(el.value)) { if (el) el.focus(); return; }
  dxPut(V, role, el.value, dxKbMatch(el.value));
  dxTyped("dx", "");
  _dxRedraw();
  el = document.getElementById("dxOwn");
  if (el) el.focus();
}

/* Founder ask 2026-12-25: the conditions Entopic knows, offered as the
   clinician types. A name picked from the list carries its ICD code, as a
   suggestion does; anything else is kept as the clinician's own words. */
function dxKbMatch(text) {
  var t = _dxStr(text).toLowerCase();
  if (!t || typeof KNOWLEDGE_ALL === "undefined" || !KNOWLEDGE_ALL) return null;
  for (var i = 0; i < KNOWLEDGE_ALL.length; i++) {
    var c = KNOWLEDGE_ALL[i];
    if (c && c.name && c.name.toLowerCase() === t) return { n: c.name, icd: c.icd || "", src: "own" };
  }
  return null;
}
/* SEARCH AS YOU TYPE (v1.19.86, founder ask 2026-12-25). Short forms
   (POAG, CSR, BRVO, written in the name or listed below), other names
   (lazy eye, squint, pink eye, stye), the initials of a long name, words in
   any order, and close spellings ("keratoconous", "glacoma"). */
var DX_ALIASES = [
  ["csr cscr csc", /central serous/i], ["crvo", /central retinal vein/i], ["brvo", /branch retinal vein/i],
  ["crao", /central retinal artery occlusion/i], ["brao", /branch retinal artery/i], ["amd armd arm", /age-related macular/i],
  ["dr", /^diabetic retinopathy/i], ["pdr", /proliferative diabetic/i], ["dme dmo csme", /diabetic macular/i], ["rd", /^retinal detachment/i],
  ["pvd", /posterior vitreous/i], ["hzo shingles", /herpes zoster/i], ["ci", /convergence insufficiency/i], ["lazy eye", /amblyopia/i],
  ["squint cross eye crossed eyes", /strabism|\b(eso|exo|hyper|hypo)tropia/i], ["pink eye", /conjunctivitis/i], ["dry eyes kcs sicca", /dry eye|sjogren/i],
  ["stye", /hordeolum/i], ["kc", /^keratoconus/i], ["fecd fuchs", /fuchs/i], ["oht", /ocular hypertension/i], ["pxf pex pxe", /pseudoexfoliation/i],
  ["pds", /pigment dispersion/i], ["aion naion ion", /ischemic optic/i], ["iih pseudotumour pseudotumor", /intracranial hypertension/i],
  ["ted graves", /thyroid eye/i], ["bcc", /basal cell/i], ["mgd", /meibomian|mgd/i], ["rp", /retinitis pigmentosa/i],
  ["erm macular pucker", /epiretinal/i], ["cme cmo", /cystoid macular/i], ["short sight shortsighted nearsighted", /^myopia$/i],
  ["long sight longsighted farsighted", /^hyperopia$/i], ["reading glasses", /^presbyopia$/i], ["aacg acute glaucoma", /acute angle closure/i]
];
function _dxNorm(t) { return String(t || "").toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, " ").trim(); }
function _dxDist(a, b, cap) {
  if (Math.abs(a.length - b.length) > cap) return cap + 1;
  var d = [], i, j;
  for (i = 0; i <= a.length; i++) { d[i] = [i]; }
  for (j = 0; j <= b.length; j++) d[0][j] = j;
  for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) {
    var c = a[i - 1] === b[j - 1] ? 0 : 1;
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
var _DX_INDEX = null;
function _dxIndexKb() {
  if (_DX_INDEX) return _DX_INDEX;
  if (typeof KNOWLEDGE_ALL === "undefined" || !KNOWLEDGE_ALL) return [];
  _DX_INDEX = KNOWLEDGE_ALL.filter(function (c) { return c && c.name; }).map(function (c) {
    var n = _dxNorm(c.name), words = n.split(" "), short = [];
    var par = /\(([A-Za-z0-9][A-Za-z0-9\-\/ ]{0,10})\)/g, m;
    while ((m = par.exec(c.name))) _dxNorm(m[1]).split(" ").forEach(function (x) { if (x.length >= 2) short.push(x); });
    var main = _dxNorm(c.name.replace(/\(.*?\)/g, " ")).split(" ").filter(function (w) { return w.length > 1 && !/^(of|and|the|in|with|after|to|or)$/.test(w); });
    if (main.length >= 2) short.push(main.map(function (w) { return w[0]; }).join(""));
    var also = [];
    DX_ALIASES.forEach(function (a) { if (a[1].test(c.name)) also = also.concat(a[0].match(/lazy eye|pink eye|cross eye|crossed eyes|dry eyes|short sight|long sight|reading glasses|macular pucker|acute glaucoma|[a-z]+/g)); });
    return { c: c, n: n, words: words, short: short, also: also };
  });
  return _DX_INDEX;
}
function _dxCommonRank(name) {
  var l = (typeof KB_COMMON_CONDITIONS !== "undefined" && KB_COMMON_CONDITIONS) ? KB_COMMON_CONDITIONS : [], i = l.indexOf(name);
  return i < 0 ? 9999 : i;
}
function dxKbSearch(text, limit) {
  var q = _dxNorm(text);
  if (q.length < 2) return [];
  var qw = q.split(" "), out = [];
  _dxIndexKb().forEach(function (e) {
    var score = 0, why = "";
    if (e.short.indexOf(q) >= 0) { score = 100; why = "short form"; }
    else if (e.also.indexOf(q) >= 0) { score = 98; why = "also called " + q; }
    else if (e.n.indexOf(q) === 0) score = 90;
    else if (qw.every(function (w) { return e.words.some(function (x) { return x.indexOf(w) === 0; }); })) score = 80;
    else if (e.also.some(function (a) { return a.indexOf(q) === 0 && q.length >= 3; })) { score = 76; why = "also called"; }
    else if (e.n.indexOf(q) >= 0) score = 70;
    else {
      var total = 0, ok = qw.every(function (w) {
        if (w.length < 4) return e.words.some(function (x) { return x.indexOf(w) === 0; });
        var cap = w.length <= 6 ? 1 : 2, best = cap + 1;
        e.words.forEach(function (x) { best = Math.min(best, _dxDist(w, x, cap), x.length > w.length ? _dxDist(w, x.slice(0, w.length), cap) : cap + 1); });
        total += best; return best <= cap;
      });
      if (ok) { score = 60 - 5 * total; why = "close spelling"; }
    }
    if (score) out.push({ n: e.c.name, icd: e.c.icd || "", score: score, why: why, common: _dxCommonRank(e.c.name) });
  });
  /* v1.19.92: among equal matches, conditions common in practice come first, in the order of that list
     ("glaucma" puts primary open-angle glaucoma before ghost cell glaucoma). */
  out.sort(function (a, b) { return b.score - a.score || a.common - b.common || a.n.length - b.n.length || (a.n < b.n ? -1 : 1); });
  return out.slice(0, limit || 8);
}
/* The list under a box, tap to put the name in it. */
function dxSuggestHtml(q, pick) {
  var hits = dxKbSearch(q, 8);
  if (!hits.length) return _dxNorm(q).length >= 2 ? '<div class="dx-sug-none" style="font-size:.54rem;color:var(--sv)">Not in Entopic\'s conditions. Add it in your own words.</div>' : "";
  return hits.map(function (h) {
    return '<button type="button" class="dxc-link" style="display:block;text-align:left" onclick="' + pick + '(\'' + escAttrJs(h.n) + '\')">' + escHtml(h.n) +
      (h.icd ? ' <span style="color:var(--sv)">' + escHtml(h.icd) + '</span>' : '') + (h.why ? ' <span style="color:var(--sv);font-size:.5rem">· ' + escHtml(h.why) + '</span>' : '') + '</button>';
  }).join("");
}
function dxSuggest(q) {
  var el = (typeof document !== "undefined") ? document.getElementById("dxSug") : null;
  if (el) el.innerHTML = dxSuggestHtml(q, "dxPickSuggestion");
}
function dxPickSuggestion(name) {
  var el = (typeof document !== "undefined") ? document.getElementById("dxOwn") : null;
  if (el) { el.value = name; el.focus(); }
  dxTyped("dx", name);
  dxSuggest("");
}
function dxKbListHtml() {
  if (typeof KNOWLEDGE_ALL === "undefined" || !KNOWLEDGE_ALL) return "";
  var names = KNOWLEDGE_ALL.map(function (c) { return c && c.name; }).filter(Boolean).sort();
  return '<datalist id="dxKbList">' + names.map(function (n) { return '<option value="' + escHtml(n) + '">'; }).join("") + '</datalist>';
}

/* Words typed in an add box and not added yet. They stay in the box when the
   page redraws, and leaving the step adds them as Enter would: a diagnosis
   somebody wrote must not go missing because a button was not pressed. */
var _dxTyped = { cv: null, dx: "", plan: "" };
function dxTyped(box, value) {
  var cv = (typeof CV !== "undefined") ? CV : null;
  if (_dxTyped.cv !== cv) _dxTyped = { cv: cv, dx: "", plan: "" };
  if (value !== undefined) _dxTyped[box] = String(value);
  return _dxTyped[box];
}
function dxKeepTyped() {
  var dx = _dxStr(dxTyped("dx")), plan = _dxStr(dxTyped("plan"));
  _dxTyped = { cv: null, dx: "", plan: "" };
  if (dx && !dxChosen(V).some(function (x) { return x.text.toLowerCase() === dx.toLowerCase(); })) dxPut(V, "dx", dx, null);
  if (plan && planItems(V).indexOf(plan) < 0) planWrite(V, planItems(V).concat([plan]));
  return !!(dx || plan);
}

/* Diagnosis / Differential switch and the eye, for one row. */
function _dxRowHtml(it) {
  var id = escAttrJs(it.id);
  return '<div class="dxc-row">' +
    '<div class="dxc-role" role="group" aria-label="Diagnosis or differential">' +
      ["dx", "ddx"].map(function (r) {
        return '<button type="button" class="' + (it.role === r ? "on" : "") + '" aria-pressed="' + (it.role === r) + '" ' +
          'onclick="dxField(\'' + id + '\',\'role\',\'' + r + '\',true)">' + DX_ROLE_LABEL[r] + '</button>';
      }).join("") + '</div>' +
    '<input class="dxc-text" aria-label="Wording on the report" value="' + escHtml(it.text) + '" ' +
      'oninput="dxField(\'' + id + '\',\'text\',this.value)" onchange="dxLeaveText(\'' + id + '\',this.value)">' +
    '<select class="dxc-eye" aria-label="Eye" onchange="dxField(\'' + id + '\',\'eye\',this.value,true)">' +
      optionsHtml(it.eye, DX_EYES) + '</select>' +
    '<button type="button" class="dxc-x" aria-label="Delete ' + escHtml(it.text) + '" title="Delete" onclick="dxRemove(\'' + id + '\')">✕</button>' +
    (it.engine && it.engine.toLowerCase() !== it.text.toLowerCase()
      ? '<div class="dxc-from">Worded by you, from the suggestion “' + escHtml(it.engine) + '”</div>' : '') +
  '</div>';
}

/* What the clinician concluded at the last visit that recorded a diagnosis.
   Offered to choose again, never carried in by itself. */
function dxFromLastVisit() {
  if (typeof getPatientVisits !== "function" || typeof CP === "undefined" || !CP) return null;
  var vs = getPatientVisits(CP) || [];
  for (var i = 0; i < vs.length; i++) {
    if (!vs[i] || vs[i].id === CV || vs[i].status !== "completed") continue;
    var got = dxDiagnoses(vs[i].data);
    if (got.length) return { date: vs[i].date || "", items: got };
  }
  return null;
}
function dxReuse(text, eye) {
  var it = dxPut(V, "dx", text, _dxEngineEntry(text));
  if (it && eye) dxSet(V, it.id, "eye", eye);
  _dxRedraw();
}

/* The box at the top of the Diagnosis step: exactly what will be printed. */
function dxChoiceCard() {
  var items = dxChosen(V);
  var order = dxDiagnoses(V).concat(dxDifferentials(V));
  var h = '<div class="dxc">' +
    '<div class="dxc-t">Diagnosis for the report</div>' +
    '<div class="dxc-s">Only what is in this box goes into the report and the referral letter.</div>' +
    (order.length ? order.map(_dxRowHtml).join("")
      : '<div class="dxc-none">Nothing chosen yet. The report will say “' + DX_NONE_TEXT + '”.</div>');

  h += '<div class="dxc-add"><input id="dxOwn" autocomplete="off" aria-label="Search the conditions Entopic knows, or write a diagnosis in your own words" placeholder="Type a few letters, a short form like POAG, or write your own" ' +
      'value="' + escHtml(dxTyped("dx")) + '" oninput="dxTyped(\'dx\',this.value);dxSuggest(this.value)" ' +
      'onkeydown="if(event.key===\'Enter\')dxAddOwn(\'dx\')">' +
    '<button type="button" class="btn btn-s" onclick="dxAddOwn(\'dx\')">＋ Diagnosis</button>' +
    '<button type="button" class="btn btn-s" onclick="dxAddOwn(\'ddx\')">＋ Differential</button></div>' +
    '<div id="dxSug" class="dx-sug">' + (dxTyped("dx") ? dxSuggestHtml(dxTyped("dx"), "dxPickSuggestion") : "") + '</div>';

  var last = dxFromLastVisit();
  if (last) {
    var again = last.items.filter(function (p) {
      return !items.some(function (x) { return x.text.toLowerCase() === p.text.toLowerCase(); });
    });
    if (again.length) h += '<div class="dxc-from">At the visit on ' + escHtml(dxDate(last.date)) + ': ' + again.map(function (p) {
      return '<button type="button" class="dxc-link" onclick="dxReuse(\'' + escAttrJs(p.text) + '\',\'' + p.eye + '\')">＋ ' + escHtml(dxItemText(p)) + '</button>';
    }).join(" ") + '</div>';
  }
  var gone = (Array.isArray(V.dx_removed) ? V.dx_removed : []).map(_dxClean).filter(Boolean).slice(-3);
  if (gone.length) h += '<div class="dxc-from">Deleted: ' + gone.map(function (g) {
    return escHtml(dxItemText(g)) + ' <button type="button" class="dxc-link" onclick="dxRestore(\'' + escAttrJs(g.id) + '\')">Put back</button>';
  }).join(" · ") + '</div>';
  return h + '</div>';
}

/* The buttons beside one engine suggestion, or what was done with it. */
function dxSuggestionButtons(d) {
  if (!d || !d.n || d.cat === "system" || d.cat === "error") return "";
  var c = dxChoiceFor(V, d.n), n = escAttrJs(d.n);
  if (c) {
    /* "Take out" only for a choice made from this suggestion. Text the
       clinician typed may name several conditions; that is edited above. */
    return '<div class="dxs-act"><span class="dxs-in">✓ In the report as ' + DX_ROLE_LABEL[c.role].toLowerCase() + '</span>' +
      (c.engine === d.n ? '<button type="button" class="dxc-link" onclick="dxRemove(\'' + escAttrJs(c.id) + '\')">Take out</button>' : '') + '</div>';
  }
  return '<div class="dxs-act">' +
    '<button type="button" class="btn btn-s" onclick="dxChoose(\'' + n + '\',\'dx\')">＋ Diagnosis</button>' +
    '<button type="button" class="btn btn-s" onclick="dxChoose(\'' + n + '\',\'ddx\')">＋ Differential</button>' +
    (d.urgent ? '<span class="dxs-out">Urgent, not in the report</span>' : '') + '</div>';
}

/* Screen-only strip on the Report step: what is urgent and is not in it. */
function dxUrgentStrip() {
  var alerts = (V.alerts || []).filter(function (a) { return a && a.l === "urgent" && a.m; });
  var out = dxUrgentLeftOut(V);
  if (!alerts.length && !out.length) return "";
  return '<div class="alert-box urgent no-print" role="alert"><b>Check before you print</b>' +
    alerts.map(function (a) { return '<div>' + escHtml(a.m) + '</div>'; }).join("") +
    (out.length ? '<div>Urgent suggestions that are not in this report: ' +
      escHtml(out.map(function (d) { return d.n; }).join(", ")) + '.</div>' : '') +
    '<button type="button" class="btn btn-s" style="margin-top:6px" onclick="nav(\'diagnosis\')">Review the diagnosis</button></div>';
}

function dxDate(iso) {
  var t = new Date(iso);
  return isNaN(t) ? _dxStr(iso).slice(0, 10) : t.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}


/* ── Plan step ── */

var PLAN_QUICK = ["PF artificial tears", "Warm compress + lid hygiene", "20-20-20 rule", "UV protection",
  "AREDS2 supplementation", "Vision therapy referral", "Ergonomic advice",
  "Anti-allergy drops", "Lubricant gel at night", "Review in 2 weeks"];
var _planGone = null;                    /* the last deleted item, for Undo on this visit only */

function planEdit(i, value) {
  var items = planItems(V);
  if (i < 0 || i >= items.length || !_dxStr(value)) return;
  items[i] = value.replace(/\s*\n\s*/g, " ");
  planWrite(V, items);
}
function planRemove(i) {
  var items = planItems(V);
  if (i < 0 || i >= items.length) return;
  _planGone = { cv: CV, at: i, text: items.splice(i, 1)[0] };
  planWrite(V, items);
  _dxRedraw("plan");
}
function planLeave(i, value) { if (!_dxStr(value)) planRemove(i); }
function planUndo() {
  if (!_planGone || _planGone.cv !== CV) return;
  var items = planItems(V);
  items.splice(Math.min(_planGone.at, items.length), 0, _planGone.text);
  _planGone = null;
  planWrite(V, items);
  _dxRedraw("plan");
}
function planToggle(text) {
  var items = planItems(V), i = items.indexOf(text);
  if (i >= 0) { planRemove(i); return; }
  planWrite(V, items.concat([text]));
  _dxRedraw("plan");
}
function planAddOwn() {
  var el = document.getElementById("planOwn");
  if (!el || !_dxStr(el.value)) { if (el) el.focus(); return; }
  planWrite(V, planItems(V).concat(el.value.split(/\r?\n/)));
  dxTyped("plan", "");
  _dxRedraw("plan");
  el = document.getElementById("planOwn");
  if (el) el.focus();
}

function planItemsCard() {
  var items = planItems(V);
  var h = '<div class="dxc"><div class="dxc-t">Management</div>' +
    '<div class="dxc-s">Each line prints as one item. Tap a common item to add it, and again to take it out.</div>' +
    (items.length ? items.map(function (t, i) {
      return '<div class="dxc-row"><span class="dxc-n">' + (i + 1) + '</span>' +
        '<textarea class="dxc-text" rows="' + Math.max(1, Math.ceil(t.length / 60)) + '" aria-label="Plan item ' + (i + 1) + '" ' +
          'oninput="planEdit(' + i + ',this.value)" onchange="planLeave(' + i + ',this.value)">' + escHtml(t) + '</textarea>' +
        '<button type="button" class="dxc-x" aria-label="Delete plan item ' + (i + 1) + '" title="Delete" onclick="planRemove(' + i + ')">✕</button></div>';
    }).join("") : '<div class="dxc-none">No plan items yet.</div>');
  if (_planGone && _planGone.cv === CV) {
    h += '<div class="dxc-from">Deleted: ' + escHtml(_planGone.text) + ' <button type="button" class="dxc-link" onclick="planUndo()">Put back</button></div>';
  }
  h += '<div class="dxc-add"><input id="planOwn" aria-label="Write a plan item" placeholder="Write your own" ' +
      'value="' + escHtml(dxTyped("plan")) + '" oninput="dxTyped(\'plan\',this.value)" ' +
      'onkeydown="if(event.key===\'Enter\')planAddOwn()">' +
    '<button type="button" class="btn btn-s" onclick="planAddOwn()">＋ Add</button></div>' +
    '<div class="chips" style="margin-top:8px">' + PLAN_QUICK.map(function (r) {
      var on = items.indexOf(r) >= 0;
      return '<span class="chip' + (on ? " sel" : "") + '" role="button" tabindex="0" aria-pressed="' + on + '" ' +
        'onclick="planToggle(\'' + escAttrJs(r) + '\')" onkeydown="if(event.key===\'Enter\')planToggle(\'' + escAttrJs(r) + '\')">' + escHtml(r) + '</span>';
    }).join("") + '</div>';
  return h + '</div>';
}


/* ── Coding step: codes belong to what was chosen ── */

function dxUseCode(id) {
  var it = dxChosen(V).filter(function (x) { return x.id === id; })[0];
  if (it && it.icd) dxField(id, "code", it.icd, true);
}
function dxCodingRows() {
  var items = dxDiagnoses(V).concat(dxDifferentials(V));
  if (!items.length) {
    return '<div class="dxc-none">No diagnosis chosen yet, so there is nothing to code. ' +
      '<button type="button" class="dxc-link" onclick="nav(\'diagnosis\')">Choose a diagnosis</button></div>';
  }
  return items.map(function (it) {
    var id = escAttrJs(it.id);
    return '<div class="dxc-row"><div class="dxc-text dxc-plain">' + escHtml(it.text) +
        '<small>' + DX_ROLE_LABEL[it.role] + '</small></div>' +
      '<select class="dxc-eye" aria-label="Eye" onchange="dxField(\'' + id + '\',\'eye\',this.value,true)">' + optionsHtml(it.eye, DX_EYES) + '</select>' +
      '<input class="dxc-code" aria-label="ICD-10 code for ' + escHtml(it.text) + '" placeholder="Code" value="' + escHtml(it.code) + '" ' +
        'oninput="dxField(\'' + id + '\',\'code\',this.value)">' +
      (it.icd && it.icd !== it.code ? '<button type="button" class="dxc-link" onclick="dxUseCode(\'' + id + '\')">Use ' + escHtml(it.icd) + '</button>' : '') +
    '</div>';
  }).join("") +
  '<div class="dxc-from">Only a code in the box prints on the report. Suggested codes are defaults with no eye or stage, so check them first.</div>';
}
