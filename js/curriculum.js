/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — CURRICULUM (the shape of what a student works through) */
/*                                                                  */
/* WHY THIS EXISTS                                                  */
/* Until 2026-12-15 a student's only choices were "a common case",  */
/* "any condition" or "a red-flag case": a random draw from 818     */
/* conditions. That is fine for one keen student and useless for a  */
/* cohort of 120, because nobody — student or tutor — could say     */
/* where a student had got to, or what came next.                   */
/*                                                                  */
/* This file turns the knowledge base into a syllabus:              */
/*   • one MODULE per knowledge-base area (Refractive, Lens, …);    */
/*   • three STAGES in each: Core (the KB's own common-conditions   */
/*     list), Red flags (conditions the KB marks urgent) and        */
/*     Extended (everything else in that area).                     */
/*                                                                  */
/* NOTHING HERE IS NEW CLINICAL CONTENT. Every grouping is derived  */
/* from fields the knowledge base already holds (domain, urgent,    */
/* KB_COMMON_SET), so the syllabus moves with the KB and can never  */
/* disagree with it. The module ORDER and the "complete" thresholds */
/* are teaching defaults (front of the eye to back, simple to       */
/* complex) — product choices, not clinical facts, and labelled so. */
/*                                                                  */
/* Mastery reuses simMastered() from js/simulation-progress.js —    */
/* repeat success, not one lucky guess — so the syllabus, the       */
/* simulation and the class report all mean the same thing by       */
/* "mastered".                                                      */
/*                                                                  */
/* DOM-free and storage-free: callers pass the KB and the progress  */
/* record in, so it runs unchanged under Node tests.                */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

/* Teaching order: optics and binocular vision first, then the eye front to
   back, neuro last. A product default — a department can ignore it. */
var CURRICULUM_MODULE_ORDER = [
  "Refractive", "Binocular Vision", "Surface & Lids", "Cornea", "Lens",
  "Anterior / Uveitis", "Glaucoma", "Retina", "Neuro-Ophthalmic"
];

var CURRICULUM_STAGES = [
  { id: "core", label: "Core",
    blurb: "The common presentations in this area, from Entopic's common-conditions list." },
  { id: "redflag", label: "Red flags",
    blurb: "Conditions the knowledge base marks urgent: the ones where a miss matters most." },
  { id: "extended", label: "Extended",
    blurb: "Everything else the knowledge base covers in this area." }
];

/* Share of a stage's conditions that must be mastered for the stage to count
   as complete. Teaching defaults, not a certifying standard. Extended has no
   completion line: it is a library to explore, not a hurdle. */
var CURRICULUM_COMPLETE_AT = { core: 0.8, redflag: 0.8, extended: null };

var CURRICULUM_VERIFIED = "VERIFIED_BY_CLINICIAN";

function curriculumSlug(s) {
  return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "other";
}

/* Mastery rule, shared with the simulation. Falls back to the same rule
   inline so this file also works where simulation-progress.js is absent. */
function curriculumIsMastered(rec) {
  if (typeof simMastered === "function") return simMastered(rec);
  return !!(rec && rec.correct >= 2 && rec.correct / Math.max(1, rec.attempts) >= 0.66);
}

/* Build the syllabus.
   kb:        array of conditions (KNOWLEDGE_ALL)
   commonSet: { name: true } (KB_COMMON_SET)
   opts.reviewedOnly: keep only clinician-verified conditions
   Conditions with no required findings are left out: a simulation cannot be
   built from them, so a student could never master them. */
function curriculumBuild(kb, commonSet, opts) {
  opts = opts || {};
  commonSet = commonSet || {};
  var byDomain = Object.create(null);
  var total = 0, reviewed = 0;
  (kb || []).forEach(function (c) {
    if (!c || !c.name || !(c.req || []).length) return;
    var isReviewed = c.review_status === CURRICULUM_VERIFIED;
    if (opts.reviewedOnly && !isReviewed) return;
    var d = c.domain || c._domain || "Other";
    if (!byDomain[d]) byDomain[d] = { core: [], redflag: [], extended: [], total: 0, reviewed: 0 };
    var m = byDomain[d];
    /* Urgent wins over common: a common condition that is also urgent is
       taught as a red flag, because that is the lesson that matters. */
    var stage = c.urgent ? "redflag"
      : (Object.prototype.hasOwnProperty.call(commonSet, c.name) && commonSet[c.name]) ? "core"
      : "extended";
    m[stage].push(c.name);
    m.total++; total++;
    if (isReviewed) { m.reviewed++; reviewed++; }
  });

  var names = Object.keys(byDomain);
  names.sort(function (a, b) {
    var ia = CURRICULUM_MODULE_ORDER.indexOf(a), ib = CURRICULUM_MODULE_ORDER.indexOf(b);
    if (ia < 0) ia = 999;
    if (ib < 0) ib = 999;
    return ia !== ib ? ia - ib : a.localeCompare(b);
  });

  var modules = names.map(function (d, i) {
    var m = byDomain[d];
    ["core", "redflag", "extended"].forEach(function (s) { m[s].sort(); });
    return {
      id: curriculumSlug(d), domain: d, order: i + 1,
      stages: { core: m.core, redflag: m.redflag, extended: m.extended },
      total: m.total, reviewed: m.reviewed
    };
  });
  return { modules: modules, total: total, reviewed: reviewed, reviewedOnly: !!opts.reviewedOnly };
}

function curriculumModule(curr, moduleId) {
  if (!curr) return null;
  for (var i = 0; i < curr.modules.length; i++) if (curr.modules[i].id === moduleId) return curr.modules[i];
  return null;
}

function curriculumStageDef(id) {
  for (var i = 0; i < CURRICULUM_STAGES.length; i++) if (CURRICULUM_STAGES[i].id === id) return CURRICULUM_STAGES[i];
  return null;
}

/* Where a student stands in one stage. `conds` is the progress record's
   conditions map ({ name: { attempts, correct } }). */
function curriculumStageProgress(names, conds, stageId) {
  conds = conds || {};
  var seen = 0, mastered = 0;
  names.forEach(function (n) {
    var r = Object.prototype.hasOwnProperty.call(conds, n) ? conds[n] : null;
    if (r && r.attempts > 0) seen++;
    if (curriculumIsMastered(r)) mastered++;
  });
  var at = Object.prototype.hasOwnProperty.call(CURRICULUM_COMPLETE_AT, stageId) ? CURRICULUM_COMPLETE_AT[stageId] : null;
  var need = (at === null || !names.length) ? null : Math.ceil(at * names.length);
  return {
    total: names.length, seen: seen, mastered: mastered,
    pct: names.length ? Math.round(100 * mastered / names.length) : 0,
    need: need,
    complete: need !== null && mastered >= need
  };
}

/* Full progress picture for one student. `progress` is the simulation
   progress record (simLoadProgress()), or any object with a `conditions` map. */
function curriculumProgress(curr, progress) {
  var conds = (progress && progress.conditions) || {};
  var out = { modules: [], mastered: 0, seen: 0, total: 0, stagesComplete: 0, stagesWithTarget: 0 };
  (curr ? curr.modules : []).forEach(function (m) {
    var mp = { id: m.id, domain: m.domain, stages: {}, mastered: 0, seen: 0, total: m.total };
    CURRICULUM_STAGES.forEach(function (s) {
      var sp = curriculumStageProgress(m.stages[s.id], conds, s.id);
      mp.stages[s.id] = sp;
      mp.mastered += sp.mastered;
      mp.seen += sp.seen;
      if (sp.need !== null) {
        out.stagesWithTarget++;
        if (sp.complete) out.stagesComplete++;
      }
    });
    mp.pct = m.total ? Math.round(100 * mp.mastered / m.total) : 0;
    out.modules.push(mp);
    out.mastered += mp.mastered;
    out.seen += mp.seen;
    out.total += m.total;
  });
  return out;
}

/* The single next thing to work on, with a reason a student can read.
   Order of priority: the earliest unfinished Core stage, then the earliest
   unfinished Red-flag stage, then Extended in the weakest module. A stage the
   student is part-way through is preferred over starting a new one, so the
   advice does not jump around between visits. */
function curriculumNext(curr, prog) {
  if (!curr || !curr.modules.length) return null;
  function pickStage(stageId, why) {
    var started = null, fresh = null;
    for (var i = 0; i < curr.modules.length; i++) {
      var m = curr.modules[i];
      var sp = prog.modules[i].stages[stageId];
      if (!sp.total || sp.complete) continue;
      if (sp.seen > 0 && !started) started = m;
      if (!fresh) fresh = m;
    }
    var m2 = started || fresh;
    return m2 ? { module: m2.id, domain: m2.domain, stage: stageId, reason: why(m2, started === m2) } : null;
  }
  var core = pickStage("core", function (m, cont) {
    return (cont ? "Carry on with " : "Start ") + m.domain + ": its common presentations come first.";
  });
  if (core) return core;
  var red = pickStage("redflag", function (m, cont) {
    return (cont ? "Carry on with " : "Move on to ") + "the " + m.domain + " red flags: the cases where a miss matters most.";
  });
  if (red) return red;
  var weakest = null, wPct = 101;
  for (var i = 0; i < curr.modules.length; i++) {
    var sp = prog.modules[i].stages.extended;
    if (sp.total && sp.mastered < sp.total && sp.pct < wPct) { wPct = sp.pct; weakest = curr.modules[i]; }
  }
  return weakest ? { module: weakest.id, domain: weakest.domain, stage: "extended",
    reason: "Core and red flags are done everywhere. Widen out in " + weakest.domain + "." } : null;
}

/* Which condition to serve next inside a stage: one not yet attempted, then
   one not yet mastered, then any. `rng` is injectable for tests. */
function curriculumPickCondition(curr, moduleId, stageId, progress, rng) {
  var m = curriculumModule(curr, moduleId);
  if (!m || !m.stages[stageId] || !m.stages[stageId].length) return null;
  rng = rng || Math.random;
  var conds = (progress && progress.conditions) || {};
  var names = m.stages[stageId];
  function rec(n) { return Object.prototype.hasOwnProperty.call(conds, n) ? conds[n] : null; }
  var unseen = names.filter(function (n) { var r = rec(n); return !r || !r.attempts; });
  var notYet = names.filter(function (n) { return !curriculumIsMastered(rec(n)); });
  var from = unseen.length ? unseen : (notYet.length ? notYet : names);
  return from[Math.floor(rng() * from.length) % from.length];
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    CURRICULUM_MODULE_ORDER: CURRICULUM_MODULE_ORDER, CURRICULUM_STAGES: CURRICULUM_STAGES,
    CURRICULUM_COMPLETE_AT: CURRICULUM_COMPLETE_AT,
    curriculumBuild: curriculumBuild, curriculumProgress: curriculumProgress,
    curriculumNext: curriculumNext, curriculumPickCondition: curriculumPickCondition,
    curriculumModule: curriculumModule, curriculumStageDef: curriculumStageDef,
    curriculumSlug: curriculumSlug, curriculumIsMastered: curriculumIsMastered
  };
}
