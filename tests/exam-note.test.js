/* The whole exam in your own words (founder ask 2026-12-25), reworked in
   v1.19.78 after v1.19.76 wrote false normals and wrong eyes. The rule: no
   wrong eye, no normal beside an abnormal, nothing from the past or the
   family, and nothing dropped silently. */
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs"), path = require("path"), vm = require("vm");
const { createEngine } = require("../tools/lib/load-engine");
const eng = createEngine();
const ctx = eng.context;
["js/clinician-dx.js", "js/section-status.js", "js/exam-note.js"].forEach((f) => vm.runInContext(fs.readFileSync(path.join(__dirname, "..", f), "utf8"), ctx, { filename: f }));
const run = (c) => vm.runInContext(c, ctx);
const parse = (t) => JSON.parse(run("JSON.stringify(examNoteParse(" + JSON.stringify(t) + "))"));
const writes = (t) => Object.fromEntries(parse(t).fills.map((x) => [x.path, x.value]));
const unread = (t) => parse(t).unread.map((u) => u.text).join(" | ");
const NOTE = "VA RE 6/12 LE 6/9. BCVA RE 6/6 LE 6/6. Rx RE -1.50/-0.50x180 LE -1.25 DS. " +
  "IOP 16/18. AC quiet, clear lens OU. Angles open. CDR 0.3/0.3. Fundus normal.";

test("a full normal note goes to its boxes, eye by eye", () => {
  const at = writes(NOTE);
  assert.strictEqual(at["va.od_un"], "6/12"); assert.strictEqual(at["va.os_un"], "6/9");
  assert.strictEqual(at["va.od_bva"], "6/6");
  assert.strictEqual(at["rx.od_sph"], "-1.50"); assert.strictEqual(at["rx.od_cyl"], "-0.50"); assert.strictEqual(at["rx.od_ax"], "180");
  assert.strictEqual(at["rx.os_sph"], "-1.25"); assert.strictEqual(at["rx.os_cyl"], undefined);
  assert.strictEqual(at["iop.od"], "16"); assert.strictEqual(at["iop.os"], "18");
  assert.strictEqual(at["sl.os.ns"], "0"); assert.strictEqual(at["sl.os.cells"], "0"); assert.strictEqual(at["gon.od.s"], "Open");
  assert.strictEqual(at["fun.os.cd_v"], "0.3"); assert.strictEqual(at["fun.od.mac"], "Normal");
  assert.strictEqual(parse(NOTE).unread.length, 0);
});

test("only the clinician's own word is written, never details nobody stated", () => {
  const all = Object.values(writes("Fundus normal OU")).join(" ");
  assert.ok(!/ISNT|Pink|foveal reflex|A\/V|Well-defined/.test(all), all);
});

test("a normal is never written beside an abnormal word, a negation or a poor view", () => {
  for (const t of ["Fundus normal except drusen LE", "Fundus normal, retinal detachment LE", "No clear lens view, dense cataract LE",
    "No fundus normal view possible", "Fundus normal but cup 0.7", "Hazy view of fundus", "Fundus could not be seen"]) {
    const at = writes(t);
    assert.ok(!Object.keys(at).some((k) => /^fun\.os|^fun\.od|^sl\.os\.(ns|c|psc)/.test(k) && /^(normal|0|flat|clear)/i.test(at[k])), t + " wrote " + JSON.stringify(at));
    /* v1.19.91: a poor view is read as a remark for the next clinician (and marks the fundus unreliable) rather than left unread. */
    assert.ok(unread(t).length > 0 || (at["plan.handover"] && at["rel:fundus"]), t + " must be listed as not read, or noted for the next clinician");
  }
});

test("each eye keeps its own words; the abnormal eye is never written as the normal one", () => {
  assert.deepStrictEqual(writes("Clear lens RE, PSC 2 LE"), { "sl.od.ns": "0", "sl.od.c": "0", "sl.od.psc": "0", "sl.os.psc": "2" });
  assert.deepStrictEqual(writes("Lens clear RE, NS 3 LE"), { "sl.od.ns": "0", "sl.od.c": "0", "sl.od.psc": "0", "sl.os.ns": "3" });
  assert.deepStrictEqual(writes("OD clear lens OS NS2"), { "sl.od.ns": "0", "sl.od.c": "0", "sl.od.psc": "0", "sl.os.ns": "2" });
  assert.deepStrictEqual(writes("NS2 RE NS3 LE"), { "sl.od.ns": "2", "sl.os.ns": "3" });
  assert.deepStrictEqual(writes("Cells 2+ RE, AC quiet LE"), { "sl.od.cells": "2+", "sl.os.cells": "0", "sl.os.flare": "0" });
  for (const [t, abnormal] of [["Angles open RE, closed LE", "closed LE"], ["Cornea clear RE, ulcer LE", "ulcer LE"],
    ["Macula normal RE, macular hole LE", "macular hole LE"], ["Fundus normal RE, LE disc pale and swollen", "LE disc pale"],
    ["RE cornea clear LE cornea edematous", "LE cornea edematous"]]) {
    const at = writes(t);
    assert.ok(!Object.keys(at).some((k) => /\.os\.|^\w+\.os_/.test(k)), t + " wrote the left eye: " + JSON.stringify(at));
    assert.ok(unread(t).indexOf(abnormal) >= 0, t + ": the abnormal eye must be listed, got " + unread(t));
  }
});

test("family, past and not-done sentences write nothing and are listed", () => {
  for (const t of ["Mother has open angle glaucoma", "IOP not done, last visit 28/30", "H/o retinal detachment RE",
    "Previous IOP 30 OU", "Unable to do gonioscopy"]) {
    assert.deepStrictEqual(writes(t), {}, t);
    assert.ok(unread(t).length > 0, t);
  }
  /* v1.19.101: "declined" reads like "refused": a note for the next clinician
     and the fundus marked, never a fundus finding. */
  const dec = writes("Fundus not examined, patient declined dilation");
  assert.ok(!Object.keys(dec).some((k) => /^fun\./.test(k)), "no fundus finding");
  assert.ok(dec["rel:fundus"] && dec["plan.handover"]);
  assert.deepStrictEqual(writes("Open angle glaucoma suspect"), {});
});

test("values need an eye, or the right-then-left pair for pressure and cup:disc", () => {
  assert.deepStrictEqual(writes("VA 6/12 6/9"), {});
  assert.match(unread("VA 6/12 6/9"), /VA 6\/12 6\/9/);
  assert.deepStrictEqual(writes("Pressure 21 OD 19 OS"), { "iop.od": "21", "iop.os": "19" });
  assert.deepStrictEqual(writes("IOP 18 RE, 22 LE at 10am"), { "iop.od": "18", "iop.os": "22" });
  assert.deepStrictEqual(writes("IOP 16 mmHg OU"), { "iop.od": "16", "iop.os": "16" });
  assert.deepStrictEqual(writes("VA RE 6/9 LE CF"), { "va.od_un": "6/9", "va.os_un": "CF" });
  assert.strictEqual(parse("VA RE 6/9 LE CF").unread.length, 0);
});

test("nothing is written before the preview is confirmed; empty boxes only; undo empties only its own", () => {
  run("V = blankVisit(); V.iop.od = '30';");
  const pv = JSON.parse(run("JSON.stringify(examNotePreview(V, " + JSON.stringify("Blurred vision. " + NOTE) + "))"));
  assert.strictEqual(run("V.iop.os"), "", "a preview writes nothing");
  assert.strictEqual(pv.kept.length, 1);
  assert.match(pv.unread.map((u) => u.text).join(" "), /Blurred vision/);
  run("examNoteApply(V, " + JSON.stringify("Blurred vision. " + NOTE) + ")");
  assert.strictEqual(run("V.iop.od"), "30"); assert.strictEqual(run("V.iop.os"), "18");
  assert.strictEqual(run("V.cc"), "", "unread words become the complaint only when asked");
  run("V = blankVisit(); examNoteApply(V, " + JSON.stringify("Blurred vision. IOP 16/18") + ", { complaint: true })");
  assert.strictEqual(run("V.cc"), "Blurred vision");
  run("V.iop.os = '20'; examNoteUndo(V);");
  assert.strictEqual(run("V.iop.od"), ""); assert.strictEqual(run("V.iop.os"), "20");
});

test("the engine reads what was written: myopia leads, open angles and a clear lens count", () => {
  run("V = blankVisit(); V.cc = 'Blurred distance vision'; examNoteApply(V, " + JSON.stringify(NOTE) + ");");
  const out = eng.runCase(JSON.parse(run("JSON.stringify(V)")));
  assert.ok(out.dxList.slice(0, 3).some((d) => /Myopi|Astigmat/.test(d.n)), out.dxList.slice(0, 5).map((d) => d.n).join(", "));
  assert.ok(!out.dxList.slice(0, 3).some((d) => /Angle Closure|Cataract/.test(d.n)));
});

/* ── v1.19.80: the notes that v1.19.78 still read wrongly ── */

test("a time, target or stray number never moves a value to the wrong eye", () => {
  assert.deepStrictEqual(writes("IOP at 10 am RE 18 LE 20"), { "iop.od": "18", "iop.os": "20" });
  assert.deepStrictEqual(writes("IOP target 14, RE 22 LE 24"), { "iop.od": "22", "iop.os": "24" });
  assert.deepStrictEqual(writes("IOP 14:30 RE 22 LE 24"), { "iop.od": "22", "iop.os": "24" });
  for (const t of ["IOP at 10 RE 18 LE 20", "IOP RE 18 20 LE 22", "IOP RE LE 20", "VA RE 6/9 6/6 LE 6/6", "Rx RE -2.00 -1.00 LE plano"]) {
    assert.deepStrictEqual(writes(t), {}, t + " has a value it cannot place, so nothing from it is written");
    assert.strictEqual(unread(t), t);
  }
});

test("a refraction is written whole, and a pinhole goes to its own box", () => {
  assert.deepStrictEqual(writes("Rx RE -1.50 / -0.50 x 180, LE -1.25"), { "rx.od_sph": "-1.50", "rx.od_cyl": "-0.50", "rx.od_ax": "180", "rx.os_sph": "-1.25" });
  assert.deepStrictEqual(writes("Rx RE -2.00 -1.00 x 90 LE plano"), { "rx.od_sph": "-2.00", "rx.od_cyl": "-1.00", "rx.od_ax": "90", "rx.os_sph": "plano" });
  assert.deepStrictEqual(writes("VA RE 6/60 PH 6/9 LE 6/6"), { "va.od_un": "6/60", "va.od_ph": "6/9", "va.os_un": "6/6" });
});

test("right and left that are not eyes, and a question mark, write nothing", () => {
  assert.deepStrictEqual(writes("Patient left without fundus normal exam"), {});
  assert.deepStrictEqual(writes("Retina flat? LE"), {});
  assert.deepStrictEqual(writes("Fundus normal. Patient left without dilating"), {}, "an unread sentence about the fundus stops the normal");
});

test("a normal is checked against the whole note, not one sentence", () => {
  assert.deepStrictEqual(writes("Fundus normal. Drusen LE"), { "fun.od.disc": "Normal", "fun.od.mac": "Normal", "fun.od.periph": "Normal" });
  assert.deepStrictEqual(writes("Fundus normal. LE macular hole"), { "fun.od.disc": "Normal", "fun.od.mac": "Normal", "fun.od.periph": "Normal" });
  assert.deepStrictEqual(writes("Fundus normal OU. Retinal detachment LE"), { "fun.od.disc": "Normal", "fun.od.mac": "Normal", "fun.od.periph": "Normal" });
  assert.deepStrictEqual(writes("Cornea clear. Corneal ulcer LE"), { "sl.od.cornea": "Clear" });
  assert.deepStrictEqual(writes("AC quiet. Hypopyon LE"), { "sl.od.cells": "0", "sl.od.flare": "0" });
  assert.deepStrictEqual(writes("Cornea clear, KCS"), {});
  assert.deepStrictEqual(writes("LE: lens clear, PSC 3"), { "sl.os.psc": "3" });
  assert.deepStrictEqual(writes("Lens clear. LE PSC 2"), { "sl.os.psc": "2", "sl.od.ns": "0", "sl.od.c": "0", "sl.od.psc": "0" });
  assert.match(unread("Fundus normal. Drusen LE"), /Drusen LE/);
  assert.match(unread("Fundus normal. Drusen LE"), /Fundus normal/);
});

test("generated notes: every value goes to the right eye or is listed, and no normal stands against a finding", () => {
  const { runGenerated } = require("./exam-note-generated");
  for (const seed of [20261225, 7, 31337]) {
    const fails = runGenerated(6000, seed);
    assert.deepStrictEqual(fails.slice(0, 5).map((f) => f.note + " :: " + f.bad.join("; ")), [], "seed " + seed);
    assert.ok(fails.stat.measWritten / fails.stat.meas > 0.85, "most sound measurements are still written: " + JSON.stringify(fails.stat));
  }
});

/* ── v1.19.81: values in the same note, or already entered, against a normal ── */

test("a large or uneven cup:disc ratio stops a normal disc for that eye", () => {
  assert.deepStrictEqual(writes("Fundus normal. CDR RE 0.3 LE 0.9"), { "fun.od.cd_v": "0.3", "fun.os.cd_v": "0.9", "fun.od.disc": "Normal", "fun.od.mac": "Normal", "fun.od.periph": "Normal" });
  assert.deepStrictEqual(writes("CDR 0.9 LE. Fundus normal OU"), { "fun.os.cd_v": "0.9", "fun.od.disc": "Normal", "fun.od.mac": "Normal", "fun.od.periph": "Normal" });
  assert.match(unread("Fundus normal. CDR RE 0.3 LE 0.9"), /Fundus normal/);
  assert.strictEqual(writes("Fundus normal. CDR 0.2/0.5")["fun.os.disc"], undefined, "a difference of more than 0.2 stops the larger eye");
  assert.strictEqual(writes("Fundus normal. CDR 0.2/0.5")["fun.od.disc"], "Normal");
  assert.strictEqual(writes("Fundus normal. CDR 0.3/0.4")["fun.os.disc"], "Normal");
});

test("a normal is written whole or not at all against what is already entered", () => {
  run("V = blankVisit(); V.fun.os.cd_v = '0.9'; V.sl.os.psc = '2';");
  const pv = JSON.parse(run("JSON.stringify(examNotePreview(V, 'Fundus normal. Lens clear.'))"));
  const will = Object.fromEntries(pv.will.map((f) => [f.path, f.value]));
  assert.strictEqual(will["fun.os.disc"], undefined); assert.strictEqual(will["fun.os.mac"], undefined);
  assert.strictEqual(will["fun.od.disc"], "Normal");
  assert.strictEqual(will["sl.os.ns"], undefined, "no part of a clear lens beside a PSC already entered");
  assert.strictEqual(will["sl.od.ns"], "0");
  assert.ok(pv.unread.some((u) => /left eye/.test(u.why)));
});

test("a disc entered as normal beside a cup:disc of 0.9 does not lower glaucoma", () => {
  const { createUiPresenter } = require(path.join(__dirname, "..", "tools/lib/ui-presentation"));
  const P = createUiPresenter();
  const fired = vm.runInContext("normalResultsFired", P.eng.context);
  const top = (disc) => {
    const b = P.build({ name: "x", req: [], sup: [], con: [], temporal: [] }); b.P.age = "62";
    Object.assign(b.V, { boxes_start_empty: true, completed: ["iop", "fundus"] });
    b.V.iop.od = "24"; b.V.iop.os = "26"; b.V.fun.od.cd_v = "0.3"; b.V.fun.os.cd_v = "0.9";
    b.V.fun.od.disc = disc; b.V.fun.os.disc = disc;
    assert.ok(!fired(b.V).some((x) => x.id === "disc_normal"));
    return Array.from(P.eng.runCase(b.V, b.P).dxList).map((d) => d.n + ":" + d.prob.toFixed(4) + ":" + (d.lowerGivenNormal || ""));
  };
  assert.deepStrictEqual(top("Normal"), top(""));
});

/* v1.19.87: the rest of the exam, and the headed lines. */
test("pupils, movements, cover test, colour and Amsler go to their boxes", () => {
  const at = writes("No RAPD. EOM full. Cover test ortho at distance and near. Ishihara 17/17 OU. Amsler normal");
  assert.strictEqual(at["pupil.rapd"], "None"); assert.strictEqual(at["mot.versions"], "Full");
  assert.strictEqual(at["bv.ct_type_d"], "Orthophoria"); assert.strictEqual(at["bv.ct_type_n"], "Orthophoria");
  assert.strictEqual(at["neuro.cv.status"], "Normal"); assert.strictEqual(at["neuro.amsler"], "Normal");
  assert.strictEqual(writes("RAPD +ve LE")["pupil.rapd"], "OS");
  assert.deepStrictEqual(writes("RAPD +ve"), {}, "an RAPD with no eye is not guessed");
  assert.deepStrictEqual(writes("Ishihara 12/17 OU"), {}, "a partial plate score is not normal");
  assert.deepStrictEqual(writes("Ortho near"), { "bv.ct_type_n": "Orthophoria" });
});
test("tears, fields and OCT are read eye by eye, inside sound ranges", () => {
  const at = writes("TBUT RE 6 s LE 12 s. Schirmer RE 8 LE 15 mm. VF MD RE -6.5 LE -0.8 dB. RNFL RE 72 LE 95. CST RE 265 LE 270");
  assert.strictEqual(at["sl.od.but"], "6"); assert.strictEqual(at["sl.os.schirmer"], "15");
  assert.strictEqual(at["inv.vf_md_od"], "-6.5"); assert.strictEqual(at["inv.oct_rnfl_os"], "95"); assert.strictEqual(at["inv.oct_cst_od"], "265");
  assert.strictEqual(writes("RNFL RE 7 LE 95")["inv.oct_rnfl_od"], undefined, "an impossible RNFL is not written");
});
test("lids and conjunctiva normals give way to a finding in the same eye", () => {
  const at = writes("Lids normal, conj white and quiet OU, cornea clear");
  assert.strictEqual(at["sl.od.lids"], "Normal"); assert.strictEqual(at["sl.os.conj"], "Quiet");
  const p = writes("Lids normal. Ptosis LE");
  assert.strictEqual(p["sl.od.lids"], "Normal"); assert.strictEqual(p["sl.os.lids"], undefined);
});
test("headed lines: diagnosis, plan, follow-up and complaint", () => {
  const at = writes("Dx: POAG RE, dry eye OU. Plan: start latanoprost RE. F/U: 6 weeks");
  assert.strictEqual(at["plan.mgmt"], "start latanoprost RE"); assert.strictEqual(at["plan.followup"], "6 weeks");
  assert.strictEqual(Object.keys(at).filter((k) => /^dx:/.test(k)).length, 2);
  assert.strictEqual(writes("c/o blurred vision for 2 months").cc, "blurred vision for 2 months");
  const h = writes("Dx: macular hole LE. Fundus normal");
  assert.strictEqual(h["fun.os.mac"], undefined, "a diagnosis line speaks against a normal in that eye");
  assert.strictEqual(h["fun.od.mac"], "Normal");
  run("V = blankVisit(); examNoteApply(V, 'Dx: POAG RE')");
  const d = JSON.parse(run("JSON.stringify(dxChosen(V))"));
  assert.strictEqual(d.length, 1); assert.strictEqual(d[0].eye, "OD");
  run("examNoteApply(V, 'Dx: POAG RE')");
  assert.strictEqual(JSON.parse(run("JSON.stringify(dxChosen(V))")).length, 1, "already on the list: not added twice");
});
test("after writing, the tool shows what Entopic now makes of the exam", () => {
  run("V = blankVisit(); P = P || {}; EXAM_NOTE_PREVIEW = { text: 'IOP RE 32 LE 18. CDR RE 0.8 LE 0.4', pv: examNotePreview(V, 'IOP RE 32 LE 18. CDR RE 0.8 LE 0.4') }; examNoteConfirm(false)");
  const r = JSON.parse(run("JSON.stringify(EXAM_NOTE_RESULT)"));
  assert.ok(r.n >= 4); assert.ok(!r.alerts.some((a) => /Malignant|Neovascular/.test(a)), r.alerts.join("; ")); assert.ok(r.top.length >= 1 && /glaucoma/i.test(r.top.join(" ")), r.top.join("; "));
  run("EXAM_NOTE_OPEN = true");
  assert.match(run("examNoteToolHtml()"), /Entopic now lists/);
});
test("the check before writing names each box in clinical words", () => {
  run("V = blankVisit(); EXAM_NOTE_OPEN = true; EXAM_NOTE_RESULT = null; EXAM_NOTE_PREVIEW = { text: 'x', pv: examNotePreview(V, 'VA RE 6/9 LE 6/6. IOP RE 30 LE 28. AC quiet OU, clear lens OU. CDR RE 0.7 LE 0.6') }");
  const h = run("examNoteToolHtml()");
  for (const w of ["Unaided VA: 6/9", "IOP (mmHg): 30", "Cup:disc (vertical): 0.7", "AC cells: 0", "Lens nuclear grade: 0"]) assert.ok(h.includes(w), w);
  assert.doesNotMatch(h, /Pressure · :|· un:/);
});
test("blurred vision with a normal exam written as notes leads to the work-up (live check, v1.19.89)", () => {
  const fs2 = require("fs");
  for (const f of ["js/dom-escape.js", "js/ui-advisory.js"]) vm.runInContext(fs2.readFileSync(path.join(__dirname, "..", f), "utf8"), ctx, { filename: f });
  const note = "C/O blurred vision both eyes for 2 months. VA RE 6/6 LE 6/6. Lids normal, conj white and quiet OU, cornea clear OU, AC deep and quiet OU, clear lens OU. IOP 14/15. Fundus normal OU.";
  run("renderAdvisory = function () {}; P = blankPatient(); P.age = '32'; V = blankVisit(); V.boxes_start_empty = true; EXAM_NOTE_PREVIEW = { text: " + JSON.stringify(note) + ", pv: examNotePreview(V, " + JSON.stringify(note) + ") }; examNoteConfirm(false)");
  assert.match(JSON.parse(run("JSON.stringify(EXAM_NOTE_RESULT)")).blur, /not explained yet/);
  assert.ok(run("!!blurWorkup(V)"));
});
test("an uncooperative patient goes to the note for the next clinician, and the part is marked unreliable", () => {
  const at = writes("Rx RE -2.00/-1.00x180 LE -1.75/-0.75x170. Patient uncooperative for dilated fundus.");
  assert.strictEqual(at["plan.handover"], "Patient uncooperative for dilated fundus");
  assert.strictEqual(at["rel:fundus"], "Poor cooperation"); assert.strictEqual(at["rx.od_sph"], "-2.00");
  assert.strictEqual(writes("Poor fixation on fields. Note for next clinician: repeat fields in 2 weeks")["plan.handover"], "Poor fixation on fields. repeat fields in 2 weeks");
  const v = writes("Fundus normal OU. Small pupils, poor view of periphery LE");
  assert.strictEqual(v["rel:fundus"], "Poor view"); assert.strictEqual(v["fun.os.periph"], undefined);
  /* v1.19.92: with nothing recorded there, the part is "not assessed", with the reason. */
  run("V = blankVisit(); examNoteApply(V, 'Patient uncooperative for dilated fundus')");
  assert.strictEqual(run("V.sectionStatus.fundus.state"), "not_done");
  assert.strictEqual(run("V.sectionStatus.fundus.reason"), "Unable to cooperate");
  assert.strictEqual(run("V.plan.handover"), "Patient uncooperative for dilated fundus");
  assert.strictEqual(run("V.plan.handover_for"), "Next visit");
  run("examNoteUndo(V)");
  assert.strictEqual(run("JSON.stringify(V.sectionStatus)"), "{}");
  run("V = blankVisit(); examNoteApply(V, 'Patient refused gonioscopy')");
  assert.strictEqual(run("V.sectionStatus.gonioscopy.reason"), "Patient declined");
  /* With results already there, they stay and are marked unreliable. */
  run("V = blankVisit(); V.fun.od.cd_v = '0.4'; V.fun.os.cd_v = '0.4'; examNoteApply(V, 'Patient uncooperative for dilated fundus')");
  assert.strictEqual(run("V.sectionReliability.fundus.reason"), "Poor cooperation");
  assert.strictEqual(run("!!(V.sectionStatus && V.sectionStatus.fundus)"), false);
  run("examNoteUndo(V)");
  assert.strictEqual(run("JSON.stringify(V.sectionReliability)"), "{}");
  /* A result in the same note keeps it a reliability remark, not "not assessed". */
  assert.ok(parse("Uncooperative for IOP. IOP 18/20").fills.every((f) => !/^nd:/.test(f.path)));
});

test("a one-eye normal never fills a box kept for both eyes (v1.19.96)", () => {
  assert.strictEqual(writes("No RAPD RE, RAPD LE")["pupil.rapd"], "OS");
  for (const t of ["EOM full. Abduction deficit LE", "Cover test ortho. LE esotropia", "Amsler normal RE, distorted LE", "Ishihara normal RE", "No RAPD OD"]) {
    const at = writes(t);
    /* v1.19.97: the abnormal side may now be written; the normal never is. */
    const NORMAL = { "mot.versions": "Full", "mot.ductions": "Full", "bv.ct_type_d": "Orthophoria", "bv.ct_type_n": "Orthophoria", "neuro.amsler": "Normal", "neuro.cv.status": "Normal", "pupil.rapd": "None" };
    for (const p in NORMAL) assert.notStrictEqual(at[p], NORMAL[p], t + " wrote " + p + "=" + at[p]);
  }
  const ok = writes("No RAPD. EOM full. Ortho. Amsler normal OU. Ishihara 17/17");
  assert.deepStrictEqual([ok["pupil.rapd"], ok["mot.versions"], ok["bv.ct_type_d"], ok["neuro.amsler"], ok["neuro.cv.status"]], ["None", "Full", "Orthophoria", "Normal", "Normal"]);
});

test("RAPD LE, PERRLA and a field defect are read into their boxes (v1.19.96)", () => {
  assert.strictEqual(writes("RAPD LE")["pupil.rapd"], "OS");
  assert.strictEqual(writes("RAPD not checked RE")["pupil.rapd"], undefined);
  const p = writes("Pupils PERRLA, no RAPD");
  assert.deepStrictEqual([p["pupil.od_dir"], p["pupil.os_cons"], p["pupil.rapd"]], ["Brisk", "Brisk", "None"]);
  assert.strictEqual(writes("VF LE arcuate defect")["inv.vf_pattern"], "Arcuate defect (OS)");
  assert.strictEqual(writes("VF OU bitemporal hemianopia")["inv.vf_pattern"], "Bitemporal hemianopia (OU)");
  assert.strictEqual(writes("VF: no defect OU")["inv.vf_pattern"], undefined);
  /* The engine reads the field pattern box. */
  run("V = blankVisit(); V.inv.vf_pattern = 'Arcuate defect (OS)'; runDiagnosticEngine();");
  assert.ok(run("V.engine_tokens.indexOf('field_defect') >= 0"));
});

test("one-eye eye movement, squint and Amsler findings are written to their boxes (v1.19.97)", () => {
  const at = (t) => { const o = {}; parse(t).fills.forEach((f) => { o[f.path] = f.value; }); return o; };
  let a = at("No RAPD RE, RAPD LE. Pupils PERRLA. EOM full. Abduction deficit LE. Cover test ortho. LE esotropia. Amsler normal RE, distorted LE. VF LE arcuate defect.");
  assert.strictEqual(a["pupil.rapd"], "OS");
  assert.strictEqual(a["mot.ductions"], "Limited");
  assert.strictEqual(a["mot.notes"], "Abduction deficit (OS)");
  assert.strictEqual(a["bv.ct_lat"], "Left eye");
  assert.strictEqual(a["bv.ct_d"], "Esotropia");
  assert.ok(!a["bv.ct_type_d"], "no orthophoria and no guessed type");
  assert.strictEqual(a["neuro.amsler"], "Distortion");
  assert.strictEqual(a["neuro.notes"], "Amsler grid: distortion (OS)");
  assert.ok(!("mot.versions" in a));
  a = at("Constant left esotropia 20 PD at distance.");
  assert.deepStrictEqual([a["bv.ct_d"], a["bv.ct_lat"], a["bv.ct_type_d"]], ["20 eso", "Left eye", "Constant tropia"]);
  a = at("Intermittent exotropia RE 25 PD near.");
  assert.deepStrictEqual([a["bv.ct_n"], a["bv.ct_lat"], a["bv.ct_type_n"]], ["25 exo", "Right eye", "Intermittent tropia"]);
  assert.strictEqual(at("Alternating esotropia.")["bv.ct_lat"], "Alternating");
  assert.deepStrictEqual(at("Esotropia."), {}, "a squint needs its eye, unless it alternates");
  assert.deepStrictEqual(at("No abduction deficit."), {});
  assert.deepStrictEqual(at("No esotropia."), {});
  assert.strictEqual(at("Amsler grid scotoma RE.")["neuro.amsler"], "Scotoma");
  assert.deepStrictEqual(at("Central scotoma LE."), {}, "a scotoma with no test named is not put in the Amsler box");
});

test("a finding with no eye named is written without an eye, never as both eyes (v1.19.97)", () => {
  const at = (t) => { const o = {}; parse(t).fills.forEach((f) => { o[f.path] = f.value; }); return o; };
  assert.strictEqual(at("Abduction deficit.")["mot.notes"], "Abduction deficit");
  assert.strictEqual(at("VF arcuate defect.")["inv.vf_pattern"], "Arcuate defect");
  assert.strictEqual(at("Full eye movements OU, abduction deficit.")["mot.notes"], "Abduction deficit");
  assert.strictEqual(at("VF OU bitemporal hemianopia.")["inv.vf_pattern"], "Bitemporal hemianopia (OU)");
});

test("a finding said to be resolved, recovered or old is a past one (v1.19.97)", () => {
  for (const t of ["VF LE arcuate defect resolved.", "Abduction deficit RE recovered.", "Old arcuate defect LE.", "RAPD LE no longer present."]) {
    const r = parse(t);
    assert.strictEqual(r.fills.length, 0, t);
    assert.ok(r.unread.some((u) => /past/.test(u.why)), t);
  }
  const age = parse("55 years old. VA RE 6/6 LE 6/6.");
  assert.ok(age.fills.some((f) => f.path === "va.od_un"), "an age is not a past finding");
});

test("readings beside an unreliable or cooperation remark are still written (v1.19.101)", () => {
  const at = (t) => { const o = {}; parse(t).fills.forEach((f) => { o[f.path] = f.value; }); return o; };
  for (const t of ["IOP 30/28 unreliable, poor cooperation.", "IOP 30/28 (unreliable).", "IOP 30/28, poor cooperation."]) {
    const a = at(t);
    assert.deepStrictEqual([a["iop.od"], a["iop.os"]], ["30", "28"], t);
    assert.ok(a["rel:iop"], t + ": the pressure stays marked unreliable");
    assert.ok(a["plan.handover"], t + ": the remark goes to the next clinician");
  }
  const b = at("CDR 0.7/0.6, IOP 30/28 unreliable.");
  assert.deepStrictEqual([b["fun.od.cd_v"], b["fun.os.cd_v"], b["iop.od"], b["iop.os"]], ["0.7", "0.6", "30", "28"]);
  assert.ok(!b["rel:fundus"], "only the part the remark names is marked");
  assert.ok(!("fun.od.disc" in at("Disc normal, poor view.")), "a normal is never taken from such a sentence");
  assert.strictEqual(parse("Previous IOP 30/28 unreliable.").fills.filter((f) => /^iop\./.test(f.path)).length, 0, "a past reading is still not written");
});

test("hypertropia keeps its size, declined reads like refused, and left/right before a movement names the eye (v1.19.101)", () => {
  const at = (t) => { const o = {}; parse(t).fills.forEach((f) => { o[f.path] = f.value; }); return o; };
  assert.deepStrictEqual([at("Right hypertropia 6 PD.")["bv.ct_d"], at("Right hypertropia 6 PD.")["bv.ct_lat"]], ["Hypertropia 6 PD", "Right eye"]);
  const d = parse("Patient declined gonioscopy.").fills.find((f) => f.path === "rel:gonioscopy");
  assert.ok(d && d.notDone === "Patient declined");
  assert.strictEqual(at("Left abduction deficit.")["mot.notes"], "Abduction deficit (OS)");
  assert.strictEqual(at("Right adduction limited.")["mot.notes"], "Adduction deficit (OD)");
  assert.deepStrictEqual(at("No left abduction deficit."), {});
});
