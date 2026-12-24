/* ═══════════════════════════════════════════════════════════════ */
/* UI PRESENTATION — a condition entered the way a clinician would   */
/*                                                                  */
/* Turns a condition's req + sup tokens into what the app actually   */
/* lets someone record: symptom chips, slit-lamp and fundus findings,*/
/* the patient's age, history ticks, measurements (IOP, refraction,  */
/* cover test, visual field, pupils...) and the onset selector. Then */
/* runs the REAL engine on that visit. A token the app cannot record */
/* is reported as missing rather than injected, so this is a test of */
/* reachability through the inputs, not of the scorer alone.        */
/*                                                                  */
/* Each finding is picked to avoid ones that also record the         */
/* condition's own contraindications, preferring a finding whose     */
/* first meaning is the token. Test-only; nothing in the app uses it.*/
/* ═══════════════════════════════════════════════════════════════ */
"use strict";
const vm = require("vm");
const { createEngine } = require("./load-engine");

function createUiPresenter(eng) {
eng = eng || createEngine();
const C = eng.context;
const ALL = Array.from(C.KNOWLEDGE_ALL);
const FTM = C.FINDING_TOKEN_MAP, AL = C.TOKEN_ALIASES || {};
const canon = (t) => (t && AL[t]) ? AL[t] : t;

/* ── what the UI can produce ── */
const chip = {};               /* token -> chip key */
for (const g in C.SYM_CATS) for (const k in C.SYM_CATS[g]) if (!chip[canon(k)]) chip[canon(k)] = k;
const findAll = {};            /* token -> all labels that produce it */
for (const [list, obj] of [["sl", C.SL_FINDINGS], ["fun", C.FUN_FINDINGS]])
  for (const k in obj) for (const lab of (obj[k] || [])) {
    const ts = (FTM[lab] || []).map(canon);
    ts.forEach((t, j) => (findAll[t] = findAll[t] || []).push({ list, label: lab, n: ts.length, primary: j === 0, ts }));
  }
/* best label for t in condition c: avoid labels that emit c's contraindications */
function pickFinding(t, c) {
  const con = new Set((c.con || []).map(canon));
  const own = new Set([...(c.req || []), ...(c.sup || [])].map(canon));
  const cands = (findAll[t] || []).slice().sort((a, b) =>
    (a.ts.filter((x) => con.has(x)).length - b.ts.filter((x) => con.has(x)).length) ||
    ((b.primary ? 1 : 0) - (a.primary ? 1 : 0)) ||
    (a.ts.filter((x) => !own.has(x)).length - b.ts.filter((x) => !own.has(x)).length));
  return cands[0] || null;
}
const find = {};               /* token -> {list,label,n,primary} : prefer a label whose FIRST token is t */
for (const [list, obj] of [["sl", C.SL_FINDINGS], ["fun", C.FUN_FINDINGS]])
  for (const k in obj) for (const lab of (obj[k] || [])) {
    const ts = (FTM[lab] || []).map(canon);
    ts.forEach((t, j) => {
      const cand = { list, label: lab, n: ts.length, primary: j === 0 };
      const cur = find[t];
      if (!cur || (cand.primary && !cur.primary) || (cand.primary === cur.primary && cand.n < cur.n)) find[t] = cand;
    });
  }
const ONSET = { acute: 1, gradual: 1, progressive: 1, recurrent: 1, intermittent: 1, seasonal: 1, chronic: 1 };
const HXM = { diabetes_history: "dm", hypertension_history: "htn", autoimmune_history: "autoimmune", thyroid_history: "thyroid",
  asthma_atopy: "asthma", eczema_history: "eczema", ra_history: "ra", sle_history: "sle", ms_history: "ms", migraine_history: "migraine" };
const HXO = { contact_lens_use: "cl_soft", contact_lens_history: "cl_soft", trauma_history: "trauma", post_surgery: "surgery",
  blepharitis_history: "blepharitis", uveitis_history: "uveitis", herpes_history: "herpes", amblyopia_history: "amblyopia" };
const AGE = ["paediatric_age", "young_age", "young_adult_age", "under_40_age", "age_over_40", "age_over_50", "older_age", "age_related"];

function recipe(t, V, st) {
  if (HXM[t]) { V.hxM[HXM[t]] = true; return "history"; }
  if (HXO[t]) { V.hxO.flags.push(HXO[t]); return "history"; }
  switch (t) {
    case "family_history": V.hxF.inherited = true; return "history";
    case "family_history_glaucoma": V.hxF.glaucoma = true; return "history";
    case "family_history_amd": V.hxF.amd = true; return "history";
    case "family_history_keratoconus": V.hxF.keratoconus = true; return "history";
    case "family_history_myopia": V.hxF.myopia_high = true; return "history";
    case "risk_detachment": V.hxF.rd = true; return "history";
    case "high_iop": st.iop = Math.max(st.iop || 0, 28); return "measure";
    case "very_high_iop": st.iop = 40; return "measure";
    case "normal_iop": if (!st.iop) st.iop = 16; return "measure";
    case "thin_cornea": V.iop.od_cct = "490"; V.iop.os_cct = "495"; return "measure";
    case "narrow_angle": case "shallow_ac": V.sl.od.vh = "1"; V.sl.os.vh = "1"; return "measure";
    case "angle_closure_risk": V.gon.od.s = "0"; return "measure";
    case "RAPD_positive": V.pupil.rapd = "OD"; return "measure";
    case "anisocoria": V.pupil.od_l = "5"; V.pupil.os_l = "3"; return "measure";
    case "proptosis": V.orbit.exoph_od = "24"; V.orbit.exoph_os = "18"; return "measure";
    case "lid_retraction": V.orbit.lid_retraction = true; return "measure";
    case "myopia": st.sph = -4; return "measure";
    case "hyperopia": st.sph = 3; return "measure";
    case "astigmatism": st.cyl = -2; return "measure";
    case "unequal_refractive_error": st.aniso = true; return "measure";
    case "add_required": V.rx.od_add = "2.00"; V.rx.os_add = "2.00"; st.rx = true; return "measure";
    case "improves_with_correction": V.va.od_un = "6/24"; V.va.od_bva = "6/6"; return "measure";
    case "NPC_receded": V.bv.npc_b = "12"; return "measure";
    case "exo_near": V.bv.ct_n = "12 exo"; return "measure";
    case "eso_near": V.bv.ct_n = "12 eso"; return "measure";
    case "exo_distance": V.bv.ct_d = "12 exo"; return "measure";
    case "eso_distance": V.bv.ct_d = "12 eso"; return "measure";
    case "high_ACA_ratio": V.bv.aca = "9"; return "measure";
    case "reduced_PFV": V.bv.bo_n_bk = "8"; return "measure";
    case "reduced_vergence_ranges": V.bv.bi_d_bk = "4"; return "measure";
    case "restricted_motility": V.mot.ductions = "Restricted"; return "measure";
    case "limited_abduction": V.mot.notes = (V.mot.notes || "") + " limited abduction."; return "measure";
    case "adduction_deficit": V.mot.notes = (V.mot.notes || "") + " limited adduction."; return "measure";
    case "eye_down_out": V.mot.notes = (V.mot.notes || "") + " eye down and out."; return "measure";
    case "nystagmus_other_eye": V.mot.nystagmus = "Jerk"; return "measure";
    case "increased_cd": V.fun.od.cd_v = "0.8"; V.fun.os.cd_v = "0.8"; return "measure";
    case "cd_asymmetry": V.fun.od.cd_v = "0.8"; V.fun.os.cd_v = "0.4"; return "measure";
    case "field_defect": V.inv.vf_md_od = "-4.5"; return "measure";
    case "visual_field_defect": V.inv.vf_md_od = "-9"; return "measure";
    case "RNFL_thinning": V.inv.oct_rnfl_od = "65"; return "measure";
    case "color_vision_loss": V.neuro.cv = { status: "Defective", nature: "Acquired" }; return "measure";
    case "central_scotoma": V.neuro.amsler = "Scotoma"; return "measure";
    case "leukocoria": V.paed.red_reflex_od = "White (leukocoria)"; return "measure";
    case "manifest_squint": V.paed.squint_present = "Yes"; return "measure";
    case "recurrent_episode": st.onset = st.onset || "recurrent"; return "onset";
    case "toxic_optic_risk": V.hxM.medications += " ethambutol"; return "medication";
    case "raised_iop_risk": case "steroid_history": V.hxM.medications += " prednisolone"; return "medication";
    case "sudden_onset": st.onset = st.onset || "acute"; return "onset";
    case "gradual_onset": st.onset = st.onset || "gradual"; return "onset";
    case "stable": V.temporal.course = "stable"; return "onset";
    case "variable": V.temporal.course = "variable"; return "onset";
  }
  if (ONSET[t]) { st.onset = st.onset || t; return "onset"; }
  return null;
}

function pickAge(c) {
  const has = (l, t) => (c[l] || []).indexOf(t) >= 0;
  const con = new Set(c.con || []);
  const want = (l) => {
    if (has(l, "paediatric_age") || has(l, "young_age")) return 8;
    if (has(l, "young_adult_age")) return 28;
    if (has(l, "under_40_age")) return 30;
    if (has(l, "age_over_50")) return 66;
    if (has(l, "older_age")) return 68;
    if (has(l, "age_over_40") || has(l, "age_related")) return 55;
    return null;
  };
  let a = want("req"); if (a === null) a = want("sup");
  if (a !== null) return a;
  const tokensAt = (y) => [y < 18 && "paediatric_age", y < 18 && "young_age", y >= 18 && y < 40 && "young_adult_age", y < 40 && "under_40_age",
    y >= 40 && "age_over_40", y >= 40 && "age_related", y >= 50 && "age_over_50", y >= 60 && "older_age"].filter(Boolean);
  for (const y of [45, 30, 10, 70]) if (!tokensAt(y).some((t) => con.has(t))) return y;
  return 45;
}

function build(c, { supN } = {}) {
  const V = C.blankVisit ? C.blankVisit() : vm.runInContext("blankVisit()", C);
  const st = {}; const via = {}; const missing = [];
  const toks = [...(c.req || []), ...((c.sup || []).slice(0, supN === undefined ? 99 : supN))];
  for (const raw of toks) {
    const t = canon(raw);
    if (AGE.indexOf(t) >= 0) { via[raw] = "age"; continue; }
    if (HXM[t] || HXO[t]) { via[raw] = recipe(t, V, st); continue; }
    if (chip[t]) { if (V.symptoms.indexOf(chip[t]) < 0) V.symptoms.push(chip[t]); via[raw] = "chip"; continue; }
    const pf = pickFinding(t, c);
    if (pf && pf.primary) { const f = pf; const arr = f.list === "sl" ? V.sl.findings : V.fun.findings;
      if (!arr.some((x) => x.label === f.label)) arr.push({ label: f.label, eye: "OD" }); via[raw] = f.primary ? "finding" : "proxy:" + f.label; continue; }
    const r = recipe(t, V, st);
    if (r) { via[raw] = r; continue; }
    if (pf) { const f = pf; const arr = f.list === "sl" ? V.sl.findings : V.fun.findings;
      if (!arr.some((x) => x.label === f.label)) arr.push({ label: f.label, eye: "OD" }); via[raw] = "proxy:" + f.label; continue; }
    via[raw] = "none"; missing.push(raw);
  }
  if (st.iop) { V.iop.od = String(st.iop); V.iop.os = "15"; }
  if (st.sph !== undefined || st.cyl !== undefined || st.aniso || st.rx) {
    const s = st.sph || 0;
    V.rx.od_sph = String(s.toFixed ? s.toFixed(2) : s); V.rx.od_cyl = st.cyl ? String(st.cyl) : "0";
    V.rx.os_sph = String(st.aniso ? (s - 3).toFixed(2) : s.toFixed(2)); V.rx.os_cyl = st.cyl ? String(st.cyl) : "0";
  }
  const course = (c.temporal || [])[0];
  if (!st.onset && course && ONSET[course]) st.onset = course;
  if (st.onset) V.temporal.onset = st.onset;
  if (course === "chronic" && !V.temporal.duration) V.temporal.duration = "months";
  if (course === "acute" && !V.temporal.duration) V.temporal.duration = "days";
  const P = { age: String(pickAge(c)) };
  return { V, P, via, missing };
}

function run(c, opts) {
  const b = build(c, opts);
  const out = eng.runCase(b.V, b.P);
  const dx = Array.from(out.dxList);
  const i = dx.findIndex((d) => d.n === c.name);
  return { rank: i < 0 ? null : i + 1, top: dx.slice(0, 3).map((d) => d.n), via: b.via, missing: b.missing,
    alerts: Array.from(out.alerts).map((a) => a.l) };
}

return { build, run, ALL, canon, eng };
}

module.exports = { createUiPresenter };
