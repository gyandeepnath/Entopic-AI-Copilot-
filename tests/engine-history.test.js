/* ═══════════════════════════════════════════════════════════════ */
/* FAMILY HISTORY REACHES THE ENGINE  (Phase 8, §24)               */
/*                                                                  */
/* FOUND BY MUTATION TESTING.                                        */
/* Disabling the family-history block entirely —                     */
/*                                                                  */
/*   if (V.hxF) {  →  if (false && V.hxF) {                          */
/*                                                                  */
/* left the full 1,142-test suite passing. Nothing anywhere         */
/* asserted that a recorded family history changes what the engine  */
/* does. A device could ignore every family history a clinician     */
/* entered — of glaucoma, of retinal detachment, of diabetes — and  */
/* the build would stay green.                                      */
/*                                                                  */
/* The clinical effect is real but not dramatic (family history is  */
/* supportive evidence, not a red flag), which is exactly why it    */
/* went untested: the top diagnosis rarely changes, only the        */
/* weighting and the lower-ranked order. But "recorded and ignored" */
/* is a distinct failure from "recorded and weighted lightly", and  */
/* only the first is a bug.                                         */
/*                                                                  */
/* These tests assert BEHAVIOUR — the tokens the engine derives and */
/* the differential it produces — not the source text of the block. */
/* The token names are read from js/engine.js's own mapping; the    */
/* clinical WEIGHT of family history remains the founder's call and */
/* is not asserted here.                                            */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const { createEngine } = require("../tools/lib/load-engine");

const eng = createEngine();
const tokensFor = (visitOverrides) =>
  Array.from(eng.runCase(visitOverrides, { age: "55" }).tokens);


/* ═══ 1. EACH FAMILY-HISTORY FLAG PRODUCES ITS TOKEN ═══ */

const FH_TOKENS = [
  ["glaucoma",    { glaucoma: true },    ["family_history_glaucoma"]],
  ["AMD",         { amd: true },         ["family_history_amd"]],
  ["retinal detachment", { rd: true },   ["risk_detachment"]],
  ["keratoconus", { keratoconus: true }, ["family_history_keratoconus"]],
  ["high myopia", { myopia_high: true }, ["family_history_myopia"]],
  ["other inherited eye disease", { inherited: true }, ["family_history"]]
];

for (const [name, hxF, expected] of FH_TOKENS) {
  test("family history of " + name + " reaches the token set", () => {
    const toks = tokensFor({ hxF });
    for (const t of expected) {
      assert.ok(toks.indexOf(t) >= 0,
        "family history of " + name + " should produce the token '" + t +
        "', but the engine ignored it. Tokens: " + JSON.stringify(toks));
    }
  });
}

/* A FAMILY history of diabetes used to emit diabetes_history — the PATIENT's
   own-diabetes token, which Diabetic Macular Edema, PDR and Diabetic
   Papillopathy REQUIRE. The row above asserted that mapping; it was the bug.
   A patient with distortion and a diabetic parent was shown Diabetic Macular
   Edema. The flag stays on the record; it is not evidence of the patient's
   own disease, and it must not satisfy the hereditary conditions that
   require `family_history` either. */
test("a FAMILY history of diabetes is not the patient's diabetes", () => {
  const out = eng.runCase({ symptoms: ["distortion"], hxF: { dm: true } }, { age: "55" });
  assert.strictEqual(out.tokens.indexOf("diabetes_history"), -1,
    "family history of diabetes produced the patient's own diabetes token");
  assert.strictEqual(out.tokens.indexOf("family_history"), -1,
    "family history of diabetes would satisfy 11 hereditary dystrophies that require family_history");
  assert.ok(!out.dxList.some((d) => /diabet/i.test(d.n)),
    "a diabetic condition was listed for a patient who is not diabetic: " +
    out.dxList.map((d) => d.n).join(", "));
  /* and the patient's OWN diabetes still counts */
  const own = eng.runCase({ symptoms: ["distortion"], hxM: { dm: true } }, { age: "55" });
  assert.ok(own.tokens.indexOf("diabetes_history") >= 0, "the patient's own diabetes must still reach the engine");
});

test("no family-history token appears when no family history is recorded", () => {
  const toks = tokensFor({ hxF: {} });
  for (const t of ["family_history", "risk_detachment", "diabetes_history"]) {
    assert.strictEqual(toks.indexOf(t), -1,
      "the engine invented a family-history token ('" + t + "') from an empty history");
  }
});


/* ═══ 2. IT ACTUALLY CHANGES THE DIFFERENTIAL ═══
   A token that is derived but never used is no better than one that is
   ignored. This is the behavioural half: the same glaucoma-suspect case, with
   and without a family history of glaucoma, must not score identically. */

test("a recorded family history of glaucoma changes the glaucoma differential", () => {
  const CASE = { iop: { od: "26" }, fun: { od: { cd_v: "0.7" } }, inv: { vf_md_od: "-4.5" } };
  const withFH = eng.runCase(Object.assign({ hxF: { glaucoma: true } }, CASE), { age: "58" });
  const without = eng.runCase(Object.assign({ hxF: {} }, CASE), { age: "58" });

  const sig = (out) => Array.from(out.dxList, (d) => d.n + "@" + d.prob.toFixed(4)).join(" | ");
  assert.notStrictEqual(sig(withFH), sig(without),
    "the differential was byte-identical with and without a family history of glaucoma — " +
    "the recorded history is being ignored");

  /* And in the clinically expected direction: the glaucoma leader is not
     scored LOWER when a family history of glaucoma is present. */
  const poagWith = withFH.dxList.find((d) => /open angle glaucoma \(poag\)/i.test(d.n));
  const poagWithout = without.dxList.find((d) => /open angle glaucoma \(poag\)/i.test(d.n));
  assert.ok(poagWith && poagWithout, "setup: POAG should be in both differentials");
  assert.ok(poagWith.prob >= poagWithout.prob,
    "a family history of glaucoma lowered the glaucoma score (" +
    poagWithout.prob.toFixed(4) + " -> " + poagWith.prob.toFixed(4) + ")");
});

test("a family history of retinal detachment is not silently dropped", () => {
  /* rd is the one family-history flag that adds a SECOND, distinct token
     (risk_detachment), so it is the clearest test that the block runs to
     completion rather than short-circuiting after the first flag. */
  const toks = tokensFor({ hxF: { rd: true } });
  assert.ok(toks.indexOf("risk_detachment") >= 0,
    "family history of retinal detachment did not add risk_detachment: " + JSON.stringify(toks));
});


/* Founder decision 10 (2026-12-24): each tick is evidence for its own disease
   only. A parent with AMD no longer meets a corneal dystrophy's requirement or
   supports POAG; only "Other inherited eye disease" reads as the generic flag. */
test("decision 10: a disease-specific family tick does not emit the generic hereditary token", () => {
  for (const k of ["glaucoma", "amd", "rd", "keratoconus", "myopia_high"]) {
    const toks = tokensFor({ hxF: { [k]: true } });
    assert.strictEqual(toks.indexOf("family_history"), -1, k + " must not satisfy the inherited conditions");
  }
});

test("decision 10: each specific token is used only by its own disease's conditions", () => {
  const K = require("vm").runInContext("KNOWLEDGE_ALL", eng.context);
  const users = (t) => K.filter((c) => [].concat(c.req || [], c.sup || [], c.con || []).indexOf(t) >= 0).map((c) => String(c.name)).sort().slice();
  const plain = (t) => JSON.parse(JSON.stringify(users(t)));
  assert.deepStrictEqual(plain("family_history_glaucoma"), ["Glaucoma Suspect / Ocular Hypertension", "Juvenile Open Angle Glaucoma",
    "Normal Tension Glaucoma (NTG)", "Primary Angle Closure (PAC)", "Primary Angle Closure Glaucoma (PACG)",
    "Primary Angle Closure Suspect (PACS)", "Primary Open Angle Glaucoma (POAG)"]);
  assert.deepStrictEqual(plain("family_history_myopia"), ["High (Pathological) Myopia", "Myopia", "Myopic Macular Degeneration", "Progressive Childhood Myopia"]);
  assert.deepStrictEqual(plain("family_history_amd"), ["Age-related Macular Degeneration (Dry)", "Age-related Macular Degeneration (Wet)"]);
  assert.deepStrictEqual(plain("family_history_keratoconus"), ["Keratoconus"]);
});

test("decision 10: a visit saved before the change keeps every tick, with no inherited tick added", () => {
  const old = { glaucoma: true, amd: true, rd: false, strabismus: false, dm: false, keratoconus: false, myopia_high: true, details: "" };
  const toks = tokensFor({ hxF: old });
  for (const t of ["family_history_glaucoma", "family_history_amd", "family_history_myopia"]) assert.ok(toks.indexOf(t) >= 0, t);
  assert.strictEqual(toks.indexOf("family_history"), -1, "an old record has no inherited tick and must not gain one");
});

/* Founder decision 11 (2026-12-24): for the six corneal dystrophies and Kjer DOA
   a family history supports the diagnosis instead of being required, so each can
   be suggested when nobody in the family is known to be affected. LHON, Best
   disease, choroideremia and FEVR still require it: without a tighter definition,
   dropping it put them on 9 to 14 other conditions' lists. */
test("decision 11: family history supports, not requires, the seven chosen conditions", () => {
  const K = require("vm").runInContext("KNOWLEDGE_ALL", eng.context);
  const get = (n) => K.find((c) => c.name === n);
  for (const n of ["Lattice Corneal Dystrophy", "Granular Corneal Dystrophy", "Posterior Polymorphous Corneal Dystrophy",
    "Meesmann Corneal Dystrophy", "Macular Corneal Dystrophy", "Gelatinous Drop-like Corneal Dystrophy", "Dominant Optic Atrophy (Kjer)"]) {
    assert.strictEqual(get(n).req.indexOf("family_history"), -1, n + " no longer requires it");
    assert.ok(get(n).sup.indexOf("family_history") >= 0, n + " still counts it as support");
  }
  /* Decision 13: Best disease and choroideremia keep family history as a
     second route of required signs, beside a fundus finding of their own. */
  for (const n of ["Best Vitelliform Dystrophy", "Choroideremia"]) {
    assert.ok((get(n).alt_req || []).some((r) => r.indexOf("family_history") >= 0), n + " keeps the family history route");
  }
});

/* Founder decision 12 (2026-12-24): LHON and FEVR get tighter definitions of their
   own signs, so family history can support rather than gate them. Best disease and
   choroideremia got a fundus finding of their own in decision 13 (kb-alt-req.test.js). */
test("decision 12: LHON and FEVR are defined by their own signs, family history supports", () => {
  const K = require("vm").runInContext("KNOWLEDGE_ALL", eng.context);
  const get = (n) => K.find((c) => c.name === n);
  const want = {
    "Leber Hereditary Optic Neuropathy": ["central_scotoma", "color_vision_loss"],
    "Familial Exudative Vitreoretinopathy (FEVR)": ["peripheral_degeneration", "peripheral_avascular_retina"],
  };
  for (const n of Object.keys(want)) {
    assert.strictEqual(JSON.stringify(Array.from(get(n).req)), JSON.stringify(want[n]), n + " required signs");
    assert.ok(get(n).sup.indexOf("family_history") >= 0, n + " counts family history as support");
  }
});

/* Founder decision 14 (2026-12-24): the past uveitis and past herpes ticks
   are history, not a recurrence. They used to add recurrent_episode, which 8
   conditions require, so a painless lid lump with past uveitis put Sebaceous
   Gland Carcinoma first. Each now adds its own context-only token; a true
   recurrence is recorded as onset "Recurrent". Posner-Schlossman keeps a
   second route through past uveitis. */
test("decision 14: past uveitis and past herpes add their own signs, not a recurrence", () => {
  const withFlag = (f) => tokensFor({ hxO: { flags: [f] } });
  assert.ok(withFlag("uveitis").includes("uveitis_history"));
  assert.ok(withFlag("herpes").includes("herpes_history"));
  assert.ok(!withFlag("uveitis").includes("recurrent_episode"));
  assert.ok(!withFlag("herpes").includes("recurrent_episode"));
  const K = require("vm").runInContext("KNOWLEDGE_ALL", eng.context);
  const get = (n) => K.find((c) => c.name === n);
  assert.ok(get("Anterior Uveitis (Chronic / Recurrent)").sup.includes("uveitis_history"));
  assert.ok(get("Herpes Simplex Keratitis").sup.includes("herpes_history"));
  assert.strictEqual(JSON.stringify(get("Posner-Schlossman Syndrome (Glaucomatocyclitic Crisis)").alt_req), JSON.stringify([["high_iop", "uveitis_history"]]));
});

/* Founder decision 15 (2026-12-24): the past amblyopia tick is history, not
   a suppression test result. It used to add "suppression" as a substantive
   sign, which read as if suppression had been tested and lifted unrelated
   conditions (retinopathy of prematurity 30% -> 60% for a child with reduced
   vision). It now adds context-only amblyopia_history, supporting the same 15
   amblyopia and squint conditions. */
test("decision 15: past amblyopia adds its own history sign, not suppression", () => {
  const t = tokensFor({ hxO: { flags: ["amblyopia"] } });
  assert.ok(t.includes("amblyopia_history"));
  assert.ok(!t.includes("suppression"));
  const K = require("vm").runInContext("KNOWLEDGE_ALL", eng.context);
  const users = K.filter((c) => (c.sup || []).includes("amblyopia_history")).map((c) => c.name);
  assert.strictEqual(users.length, 15);
  assert.ok(users.includes("Anisometropic Amblyopia"));
  assert.ok(require("vm").runInContext("isContextOnlyToken('amblyopia_history')", eng.context));
});

/* Founder decision 17 (2026-12-24): a dendritic ulcer is not by itself a
   recurrence (a first HSV episode is not one), so the exam finding no longer
   adds recurrent_episode. It put Ligneous Conjunctivitis 2nd beside every
   dendrite. A recurrence is recorded as onset "Recurrent". */
test("decision 17: the dendritic ulcer finding does not add a recurrence", () => {
  const map = require("vm").runInContext("FINDING_TOKEN_MAP", eng.context);
  const toks = Array.from(map["Dendritic ulcer"]);
  assert.ok(toks.includes("dendritic_ulcer"));
  assert.ok(!toks.includes("recurrent_episode"));
});

/* Founder decision 18 (2026-12-24): Ligneous Conjunctivitis requires its
   hallmark membrane with a recurrence ("Membrane + recurrence"); a red eye
   supports it. Required [redness, recurrent_episode] alone put it beside a
   recurrent dendrite and on three other conditions' lists. */
test("decision 18: ligneous conjunctivitis requires the membrane and a recurrence", () => {
  const K = require("vm").runInContext("KNOWLEDGE_ALL", eng.context);
  const c = K.find((x) => x.name === "Ligneous Conjunctivitis");
  assert.strictEqual(JSON.stringify(c.req), JSON.stringify(["pseudomembrane", "recurrent_episode"]));
  assert.ok(c.sup.includes("redness"));
  assert.ok(!c.alt_req, "no first-visit route (founder's choice)");
});

/* Founder decision 19 (2026-12-24, "Fix the scoring first"): a Worth 4-dot or
   Bagolini suppression result adds the suppression sign. First the sparse
   score was fixed: reduced vision (a sign most of the KB lists, which the
   unexplained-findings weight leaves out) no longer lifts the sparse halving
   for a condition that leaves the one specific finding unexplained. Without
   it, reduced vision + suppression lifted ROP from 30 to 60. A first fix that
   simply stopped counting reduced vision halved everyday pictures (cataract
   76 -> 38); engine-sparse-pictures.test.js now guards those. */
test("decision 19: suppression results add the suppression sign", () => {
  const has = (bv) => tokensFor({ bv }).includes("suppression");
  assert.ok(has({ w4d: "Suppression L (3 green)" }));
  assert.ok(has({ w4n: "Suppression R (2 red)" }));
  assert.ok(has({ w4d: "Alternating" }));
  assert.ok(has({ bagolini: "Gap in one line (suppression)" }));
  assert.ok(!has({ w4d: "Fusion (4 dots)", w4n: "Diplopia (5 dots)", bagolini: "Full cross (fusion)" }));
});

test("decision 19: reduced vision does not lift the halving for an unexplained finding", () => {
  const vm = require("vm");
  const sparse = (tokens, xf) => vm.runInContext("engineSparseByCommonSign(" + JSON.stringify(tokens) + ", " + JSON.stringify(xf) + ")", eng.context);
  assert.ok(vm.runInContext("isNonDiscriminatingToken('reduced_vision')", eng.context));
  assert.strictEqual(sparse(["reduced_vision", "suppression"], [false]), true, "unexplained specific finding");
  assert.strictEqual(sparse(["reduced_vision", "suppression"], [true]), false, "the condition explains it");
  assert.strictEqual(sparse(["reduced_vision", "sudden_onset"], [false]), false, "a timing word is not such a finding");
  assert.strictEqual(sparse(["suppression", "anisometropia"], [false, true]), false, "two specific findings");
});

test("decision 19: an ordinary cataract picture keeps its confidence", () => {
  const out = eng.runCase({ symptoms: ["gradual_blur", "reduced_vision", "older_age"] });
  assert.strictEqual(out.dxList[0].n, "Nuclear Sclerotic Cataract");
  assert.ok(out.dxList[0].prob >= 0.75);
});

test("decision 19: suppression does not lift ROP on reduced vision alone", () => {
  const { createUiPresenter } = require("../tools/lib/ui-presentation");
  const P = createUiPresenter();
  const run = (bv) => {
    const b = P.build({ name: "x", req: ["reduced_vision", "young_age"], sup: [] }, { supN: 0 });
    b.V.bv = Object.assign({}, b.V.bv || {}, bv);
    return Array.from(P.eng.runCase(b.V, b.P).dxList);
  };
  const rop = (dx) => (dx.find((x) => /^Retinopathy of Prematurity/.test(x.n)) || { prob: 0 }).prob;
  const without = rop(run({}));
  const withSupp = rop(run({ w4n: "Suppression L (3 green)" }));
  assert.ok(withSupp <= without + 1e-9, "ROP " + without + " -> " + withSupp);
  assert.ok(withSupp < 0.4);
});

/* Founder decision 20 (2026-12-24, "Record the sign only"): the fundus finding
   "Microaneurysms" no longer asserts a diagnosis of diabetes. Retinopathy
   signs are found in about 9% of adults without diabetes (Bao 2020, Curr Eye
   Res 45(2):173-176, doi 10.1080/02713683.2019.1659977). Without diabetes
   recorded, Diabetic Retinopathy needs microaneurysms with dot-blot
   haemorrhages or hard exudates, and a warning asks for a glucose and blood
   pressure check. */
test("decision 20: the microaneurysm finding records the sign, not diabetes", () => {
  const map = require("vm").runInContext("FINDING_TOKEN_MAP", eng.context);
  const toks = Array.from(map["Microaneurysms"]);
  assert.ok(toks.includes("microaneurysms"));
  assert.ok(!toks.includes("diabetes_history"));
});

test("decision 20: microaneurysms without diabetes ask for a glucose and blood pressure check", () => {
  const run = (extra) => eng.runCase(Object.assign({ fun: { findings: ["Microaneurysms"] } }, extra || {}), { age: "55" });
  const warned = (o) => (o.alerts || []).some((a) => /Microaneurysms with no diabetes recorded/.test(a.m) && /HbA1c/.test(a.m));
  assert.ok(warned(run()));
  assert.ok(!warned(run({ hxM: { dm: true } })), "no check once diabetes is recorded");
  assert.ok(!Array.from(run().dxList).some((d) => d.n === "Diabetic Retinopathy"), "one sign alone does not make the diagnosis");
});

test("decision 20: diabetic retinopathy without known diabetes needs a second retinal sign", () => {
  const top = (findings, hx) => eng.runCase(Object.assign({ fun: { findings } }, hx || {}), { age: "55" }).dxList[0];
  assert.strictEqual(top(["Microaneurysms", "Dot-blot hemorrhages"]).n, "Diabetic Retinopathy");
  assert.strictEqual(top(["Microaneurysms", "Hard exudates"]).n, "Diabetic Retinopathy");
  const known = top(["Microaneurysms"], { hxM: { dm: true } });
  assert.strictEqual(known.n, "Diabetic Retinopathy");
  assert.ok(known.prob >= 0.7);
});

/* Founder decision 21 (2026-12-24, "Name it, keep urgent rows"): the pain +
   photophobia safety check lists Microbial Keratitis (infectious keratitis is
   the fifth leading cause of blindness: Cabrera-Aguas 2022, Clin Exp
   Ophthalmol 50(5):543-562). It steps aside when a specific infectious
   keratitis is already listed, so Fungal Keratitis keeps its place after an
   injury. And a row the check adds no longer takes the place of an urgent
   entry below the top 3: in the live build that dropped 7 urgent warnings. */
test("decision 21: pain and photophobia list microbial keratitis", () => {
  const o = eng.runCase({ symptoms: ["pain", "photophobia", "redness"] }, { age: "30" });
  const mk = Array.from(o.dxList).find((d) => d.n === "Microbial Keratitis");
  assert.ok(mk, "listed by the safety check");
  assert.ok(mk.gatedBecause);
});

test("decision 21: microbial keratitis steps aside for a specific infectious keratitis", () => {
  const vm = require("vm");
  const rows = [
    { name: "Microbial Keratitis", score: 0.66, _gateReason: "check" },
    { name: "Fungal Keratitis", score: 0.69, _gateReason: null }
  ];
  vm.runInContext("engineGateStepAside(" + JSON.stringify(rows) + ", 0.15)", eng.context);
  const stepped = vm.runInContext("(function(r){ engineGateStepAside(r, 0.15); return r[0]._gateReason; })(" + JSON.stringify(rows) + ")", eng.context);
  assert.strictEqual(stepped, null);
  const alone = vm.runInContext("(function(r){ engineGateStepAside(r, 0.15); return r[0]._gateReason; })(" + JSON.stringify(rows.slice(0, 1)) + ")", eng.context);
  assert.strictEqual(alone, "check");
});

test("decision 21: after an injury fungal keratitis keeps its place and warning", () => {
  const { createUiPresenter } = require("../tools/lib/ui-presentation");
  const P = createUiPresenter();
  const c = P.ALL.find((x) => x.name === "Open Globe Injury");
  const b = P.build(c);
  const o = P.eng.runCase(b.V, b.P);
  assert.ok(Array.from(o.dxList).some((d) => d.n === "Fungal Keratitis"));
  assert.ok((o.alerts || []).some((a) => /^Fungal Keratitis — urgent/.test(a.m)));
  const inj = eng.runCase({ symptoms: ["pain_severe", "pain", "photophobia", "redness", "trauma_history"] }, { age: "35" });
  assert.strictEqual(inj.dxList[0].n, "Fungal Keratitis");
});

test("decision 21: a row the safety check adds does not push an urgent warning off the list", () => {
  const { createUiPresenter } = require("../tools/lib/ui-presentation");
  const P = createUiPresenter();
  const c = P.ALL.find((x) => x.name === "Behcet Disease (Ocular)");
  const b = P.build(c);
  const o = P.eng.runCase(b.V, b.P);
  assert.ok((o.alerts || []).some((a) => /^Endophthalmitis — urgent/.test(a.m)));
});

/* Founder decision 22 (2026-12-24, "Sign or symptom"): a steroid alone no
   longer lists Drug-induced Cataract (Steroid). It needs a posterior
   subcapsular opacity, or glare, near blur or gradual blur. "Prednisolone
   5mg" with a red eye had put it 1st at 68%. Steroid cataract is a clinical
   diagnosis resting on the lens examination as well as the drug history
   (Kacmar 2019, Cesk Slov Oftalmol 74(6):226-232). */
test("decision 22: steroid cataract needs a lens sign or a visual symptom", () => {
  const run = (symptoms, slFind) => Array.from(eng.runCase({ symptoms, hxM: { medications: "Prednisolone 5mg" }, sl: { findings: slFind || [] } }, { age: "50" }).dxList);
  const sc = (dx) => dx.find((d) => d.n === "Drug-induced Cataract (Steroid)");
  assert.ok(!sc(run([])), "the drug alone lists nothing");
  assert.ok(!sc(run(["redness"])), "not on a red eye");
  for (const s of [["glare"], ["near_blur"]]) assert.ok(sc(run(s)) && sc(run(s)).prob >= 0.6, s[0]);
  assert.ok(sc(run([], ["PSC opacity"])).prob >= 0.75);
});

/* Founder decision 23 (2026-12-24, "Any steroid route"): a corticosteroid by
   any route raises a quiet next-step prompt to measure eye pressure and check
   the lens, until both are recorded (Roberti 2020, Surv Ophthalmol
   65(4):458-472). The wider list (inhaled, skin, eye drops, Indian brands)
   feeds only this prompt, never the differential. */
test("decision 23: a steroid by any route asks for eye pressure and the lens", () => {
  const prompt = (meds, completed) => (eng.runCase({ symptoms: [], hxM: { medications: meds }, completed: completed || [] }, { age: "50" }).nudges || [])
    .map((n) => n.m).find((m) => /^Corticosteroid use recorded/.test(m)) || null;
  for (const m of ["Prednisolone 5mg", "Budecort 200 inhaler", "Lotepred eye drops", "clobetasol cream", "Stopped Omnacortil last year"]) {
    assert.ok(/measure eye pressure/.test(prompt(m) || ""), m);
  }
  assert.ok(/check the lens/.test(prompt("Prednisolone 5mg", ["iop"])) && !/measure eye pressure/.test(prompt("Prednisolone 5mg", ["iop"])));
  assert.strictEqual(prompt("Prednisolone 5mg", ["iop", "slit_lamp"]), null);
  for (const m of ["No steroids", "Allergic to hydrocortisone", "Metformin 500mg"]) assert.strictEqual(prompt(m), null, m);
});

test("decision 23: the wider steroid list does not reach the differential", () => {
  const dx = Array.from(eng.runCase({ symptoms: ["redness"], hxM: { medications: "Budecort 200 inhaler" } }, { age: "45" }).dxList);
  assert.ok(!dx.some((d) => /Steroid/.test(d.n)));
});

/* Founder decision 25 (2026-12-24, "Count typed medicines"): a drug typed in
   the medication list raises the same exposure token as its tick box under
   "Medicines & Exposures". Ethambutol and amiodarone optic neuropathy require
   that token, so a typed drug never reached them. Indian TB combinations that
   contain ethambutol (AKT-3, AKT-4, Forecox, Combunex; HRZE, HRE) count; one
   without it (rifampicin + isoniazid) does not. A relative's medicine does not. */
test("decision 25: typed medicines raise their exposure tokens", () => {
  const toks = (m) => Array.from(eng.runCase({ symptoms: [], hxM: { medications: m } }, { age: "45" }).tokens);
  for (const m of ["Ethambutol 800mg", "AKT-4 kit", "AKT 3", "Forecox", "Combunex 800", "HRZE", "HRE", "Stopped ethambutol 2 months ago"]) {
    assert.ok(toks(m).includes("ethambutol_use"), m);
  }
  for (const m of ["R-Cinex (rifampicin + isoniazid)", "HR", "No ethambutol", "Allergic to ethambutol", "Mother on ethambutol"]) {
    assert.ok(!toks(m).includes("ethambutol_use"), m);
  }
  assert.ok(toks("Amiodarone 200mg").includes("amiodarone_use"));
  assert.ok(!toks("Father takes amiodarone").includes("amiodarone_use"));
  assert.ok(toks("Xarelto 20mg").includes("anticoagulant_use"));
});

test("decision 25: a typed drug reaches its own optic neuropathy", () => {
  const top = (m, s) => eng.runCase({ symptoms: s, hxM: { medications: m } }, { age: "60" }).dxList[0].n;
  assert.strictEqual(top("Ethambutol 800mg", ["color_vision_loss", "reduced_vision"]), "Ethambutol Optic Neuropathy");
  assert.strictEqual(top("Amiodarone 200mg", ["disc_edema", "reduced_vision"]), "Amiodarone Optic Neuropathy");
});

/* Founder decision 26 (2026-12-24, "Only where it belongs"): a typed drug's
   RISK token is a fact only for a condition that lists it. "Oxybutynin" with
   near blur lifted presbyopia's sparse halving (36% -> 73%); a steroid with
   glare still counts as two facts for steroid cataract. */
test("decision 26: a drug's risk counts only for conditions that list it", () => {
  const prob = (m, s, name) => {
    const d = eng.runCase({ symptoms: s, hxM: { medications: m } }, { age: "60" }).dxList.find((x) => x.n === name);
    return d ? Math.round(d.prob * 100) : 0;
  };
  assert.strictEqual(prob("Oxybutynin 5mg", ["near_blur"], "Presbyopia"), prob("", ["near_blur"], "Presbyopia"));
  assert.ok(prob("Prednisolone 5mg", ["glare"], "Drug-induced Cataract (Steroid)") > prob("", ["glare"], "Cortical Cataract"));
  assert.ok(prob("Ethambutol 800mg", ["color_vision_loss"], "Ethambutol Optic Neuropathy") >= 60);
});

/* Founder decision 27 (2026-12-24, "Drug or wide pupil"): near blur with a
   recorded anticholinergic reaches drug-induced accommodative paresis without
   bilateral mydriasis. Systemic antimuscarinics lower accommodation with only
   a small pupil change (Erginturk Acar et al., Cutan Ocul Toxicol
   2016;35(3):181-4, doi:10.3109/15569527.2015.1072547). */
test("decision 27: an anticholinergic with near blur reaches accommodative paresis", () => {
  const list = (m, a) => eng.runCase({ symptoms: ["near_blur"], hxM: { medications: m } }, { age: a }).dxList.map((d) => d.n);
  assert.strictEqual(list("Oxybutynin 5mg", "25")[0], "Drug-Induced Accommodative Paresis");
  assert.ok(list("Oxybutynin 5mg", "50").indexOf("Drug-Induced Accommodative Paresis") >= 0);
  assert.ok(list("", "25").indexOf("Drug-Induced Accommodative Paresis") < 0);
});

/* Founder decision 28 (2026-12-24, "Under 35"): presbyopia is marked down
   below 35 (under_35_age), so near blur at 25 leads with hyperopia and
   accommodative insufficiency. 35 not 40: in 800 Indian presbyopes, 35.75%
   were presbyopic at or before 38 (Jain 1982, Am J Optom Physiol Opt
   59(12):1002-4, doi:10.1097/00006324-198212000-00012). */
test("decision 28: presbyopia is lowered under 35, not from 35 on", () => {
  const rank = (a, s) => eng.runCase({ symptoms: s }, a ? { age: a } : {}).dxList.map((d) => d.n).indexOf("Presbyopia");
  const classic = ["near_blur", "holding_far", "difficulty_reading", "worse_evening"];
  assert.ok(rank("25", ["near_blur"]) > 0);
  assert.strictEqual(rank("35", classic), 0);
  assert.strictEqual(rank("38", classic), 0);
  assert.strictEqual(rank("", ["near_blur", "difficulty_reading"]), 0);
});

/* Founder decision 29 (2026-12-24, "Lower all five"): an age-bound condition
   is marked down at an unlikely age, never removed. Shipped for dry AMD (under
   50), giant cell arteritis without vision loss (under 50) and primary
   congenital glaucoma (18 and over). Wet AMD is left alone so its urgent
   warning stays. Nuclear and cortical cataract were held back: a lens opacity
   seen on examination at 25 fell below high myopia. */
test("decision 29: age-bound conditions are lowered, GCA stays urgent", () => {
  const run = (s, a) => eng.runCase({ symptoms: s }, a ? { age: a } : {});
  const gca = ["jaw_claudication", "scalp_tenderness", "headache"];
  for (const a of ["45", "55", ""]) {
    const o = run(gca, a);
    assert.ok(o.dxList.some((d) => d.n === "Giant Cell Arteritis (Occult / Systemic)" && d.urgent), "GCA listed and urgent at age " + (a || "none"));
  }
  assert.ok(run(gca, "45").dxList.find((d) => d.n.startsWith("Giant Cell Arteritis (Occult")).prob <
            run(gca, "55").dxList.find((d) => d.n.startsWith("Giant Cell Arteritis (Occult")).prob);
  const amd = (a) => run(["central_blur", "difficulty_reading", "reduced_contrast"], a).dxList.findIndex((d) => d.n === "Age-related Macular Degeneration (Dry)");
  assert.ok(amd("30") === -1 || amd("30") > amd("70"));
  const tokens = (a) => Array.from(run(["near_blur"], a).tokens);
  assert.ok(tokens("49").includes("under_50_age") && !tokens("50").includes("under_50_age") && !tokens("").includes("under_50_age"));
});

/* Founder decision 30 (2026-12-24, "Lower unless seen"): nuclear and cortical
   cataract are marked down under 40 on symptoms alone, but a lens opacity
   recorded on examination sets the age aside (KB field age_unless). */
test("decision 30: age-related cataract drops under 40 unless the opacity is seen", () => {
  const top = (s, a) => eng.runCase({ symptoms: s }, { age: a }).dxList.map((d) => d.n);
  assert.notStrictEqual(top(["gradual_blur", "glare"], "25")[0], "Nuclear Sclerotic Cataract");
  assert.strictEqual(top(["nuclear_sclerosis_grade_2", "gradual_blur", "high_myopia"], "25")[0], "Nuclear Sclerotic Cataract");
  assert.strictEqual(top(["cortical_opacity", "glare"], "25")[0], "Cortical Cataract");
  assert.strictEqual(top(["gradual_blur", "glare"], "60")[0].endsWith("Cataract"), true);
});

/* Founder decision 31 (2026-12-24, "Reach it, mark urgent"): congenital
   cataract is reached from a lens opacity seen in a child or a dull or absent
   red reflex, not only from leukocoria, and is urgent. Trauma or steroid use
   recorded puts traumatic or steroid cataract first. Sources: Bowman & Foster,
   Community Eye Health 2019;32(107):54; Medsinge & Nischal, Clin Ophthalmol
   2015;9:77-90, doi:10.2147/OPTH.S59009; Mohammadpour et al., J Curr
   Ophthalmol 2019;31(2):118-26, doi:10.1016/j.joco.2018.11.005. */
test("decision 31: a child's seen opacity or abnormal red reflex reaches congenital cataract", () => {
  const run = (V, a) => eng.runCase(V, { age: a });
  const top = (V, a) => run(V, a).dxList.map((d) => d.n);
  assert.strictEqual(top({ symptoms: ["nuclear_sclerosis_grade_2", "gradual_blur"] }, "3")[0], "Congenital Cataract");
  assert.strictEqual(top({ symptoms: ["nuclear_sclerosis_grade_2", "gradual_blur"] }, "25")[0], "Nuclear Sclerotic Cataract");
  const dull = run({ symptoms: [], paed: { red_reflex_od: "Dull", red_reflex_os: "Normal / symmetrical" } }, "3");
  assert.ok(dull.dxList.some((d) => d.n === "Retinoblastoma" && d.urgent));
  assert.ok(dull.dxList.some((d) => d.n === "Congenital Cataract"));
  assert.ok(dull.alerts.some((a) => a.l === "urgent" && /red reflex/i.test(a.m)));
  assert.strictEqual(top({ symptoms: ["cortical_opacity", "glare", "trauma_history"] }, "8")[0], "Traumatic Cataract");
  assert.strictEqual(top({ symptoms: ["white_cataract", "trauma_history"] }, "8")[0], "Traumatic Cataract");
});

/* Founder decision 32 (2026-12-24, "Fix both"): retinopathy of prematurity
   (cicatricial) needs a premature birth recorded, or its own retinal signs in a
   child (tractional detachment, avascular peripheral retina); myopia no
   longer counts "reduced vision" against itself. Sources: Agarwal et al.,
   PLoS One 2020;15(10):e0240750, doi:10.1371/journal.pone.0240750; ICROP3,
   Ophthalmology 2021;128(10):e51-e68, doi:10.1016/j.ophtha.2021.05.031. */
test("decision 32: a child's blur is not led by retinopathy of prematurity without its history or signs", () => {
  const top = (s, a) => eng.runCase({ symptoms: s }, { age: a }).dxList.map((d) => d.n);
  const rop = "Retinopathy of Prematurity (Cicatricial)";
  assert.ok(top(["gradual_blur", "reduced_vision"], "8").indexOf(rop) < 0);
  assert.strictEqual(top(["gradual_blur", "reduced_vision", "distance_blur"], "8")[0], "Myopia");
  assert.ok(top(["gradual_blur", "reduced_vision", "distance_blur", "premature_birth_history"], "8").indexOf(rop) >= 0);
  assert.ok(top(["tractional_detachment", "reduced_vision"], "8").indexOf(rop) >= 0);
  const active = eng.runCase({ symptoms: ["rop_ridge"] }, { age: "0" }).dxList.find((d) => d.n === "Active Retinopathy of Prematurity");
  assert.ok(active && active.urgent);
});
