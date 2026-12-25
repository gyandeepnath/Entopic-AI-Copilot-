/* ═══════════════════════════════════════════════════════════════ */
/* SECOND ROUTES OF REQUIRED SIGNS  (founder decision 13, 2026-12-24) */
/*                                                                  */
/* Best disease and choroideremia each get a fundus finding of their */
/* own as the main requirement, and keep the family history route   */
/* beside it (alt_req), so a later-stage patient with an affected   */
/* relative is still found. These tests pin:                        */
/*   1. the two definitions;                                        */
/*   2. each route surfaces the condition, with no family tick for  */
/*      the finding route;                                          */
/*   3. a condition without alt_req scores exactly as before;       */
/*   4. the sign-off fingerprint covers both routes and leaves every */
/*      other condition's fingerprint untouched;                    */
/*   5. the remote bundle check and the authoring compiler accept   */
/*      the field and reject a malformed one;                       */
/*   6. the knowledge editor keeps a two-route condition through    */
/*      open, edit, save and reload.                                */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { createEngine } = require("../tools/lib/load-engine");
const { createUiPresenter } = require("../tools/lib/ui-presentation");

const REPO = path.resolve(__dirname, "..");
const src = (f) => fs.readFileSync(path.join(REPO, f), "utf8");
const BEST = "Best Vitelliform Dystrophy";
const CHM = "Choroideremia";
const plain = (x) => JSON.parse(JSON.stringify(x));

test("decision 13: Best disease and choroideremia definitions", () => {
  const eng = createEngine();
  const get = (n) => eng.context.KNOWLEDGE_ALL.find((c) => c.name === n);
  assert.deepStrictEqual(plain(get(BEST).req), ["juvenile_vitelliform_lesion"]);
  assert.deepStrictEqual(plain(get(BEST).alt_req), [["central_blur", "family_history"]]);
  assert.ok(get(BEST).sup.includes("central_blur"), "blur supports Best");
  assert.deepStrictEqual(plain(get(CHM).req), ["night_blindness", "midperipheral_choroidal_atrophy"]);
  assert.deepStrictEqual(plain(get(CHM).alt_req), [["night_blindness", "family_history"]]);
  const n = eng.context.KNOWLEDGE_ALL.filter((c) => Array.isArray(c.alt_req) && c.alt_req.length).map((c) => c.name).sort();
  assert.deepStrictEqual(plain(n), [BEST, CHM, "Posner-Schlossman Syndrome (Glaucomatocyclitic Crisis)",
    "Toxoplasma Retinochoroiditis", "Behcet Disease (Ocular)", "Diabetic Retinopathy", "Drug-induced Cataract (Steroid)", "Drug-Induced Accommodative Paresis", "Congenital Cataract", "Retinoblastoma", "Retinopathy of Prematurity (Cicatricial)", "Uveitic Glaucoma",
    "Giant Cell Arteritis (Arteritic AION)"].sort(),
    "only these have a second route (Posner-Schlossman: decision 14; toxoplasma and Behcet: decision 16; diabetic retinopathy: decision 20; steroid cataract: decision 22; arteritic AION: fix B)");
});

test("decision 13: each route surfaces its condition first", () => {
  const P = createUiPresenter();
  const rank = (tokens, name) => {
    const b = P.build({ name: "probe", req: tokens, sup: [] }, { supN: 0 });
    assert.deepStrictEqual(b.missing, [], "every probe token has an input");
    return Array.from(P.eng.runCase(b.V, b.P).dxList).findIndex((d) => d.n === name) + 1;
  };
  assert.strictEqual(rank(["juvenile_vitelliform_lesion", "young_age"], BEST), 1, "the lesion alone, no tick, no blur");
  assert.strictEqual(rank(["central_blur", "young_age", "family_history", "reduced_vision"], BEST), 1, "later stage with an affected relative");
  assert.strictEqual(rank(["night_blindness", "midperipheral_choroidal_atrophy", "young_age"], CHM), 1, "the atrophy, no tick");
  assert.strictEqual(rank(["night_blindness", "young_age", "family_history", "peripheral_field_loss"], CHM), 1, "early with an affected relative");
});

test("decision 14: the past uveitis tick keeps Posner-Schlossman and no longer completes a carcinoma", () => {
  const P = createUiPresenter();
  const top = (tokens, flags) => {
    const b = P.build({ name: "probe", req: tokens, sup: [] }, { supN: 0 });
    assert.deepStrictEqual(b.missing, []);
    b.V.hxO = Object.assign({}, b.V.hxO || {}, { flags });
    return Array.from(P.eng.runCase(b.V, b.P).dxList).slice(0, 3).map((d) => d.n);
  };
  assert.ok(top(["high_iop"], ["uveitis"]).includes("Posner-Schlossman Syndrome (Glaucomatocyclitic Crisis)"));
  assert.ok(!top(["painless_lid_nodule"], ["uveitis"]).includes("Sebaceous Gland Carcinoma"));
  assert.ok(!top(["redness"], ["herpes"]).includes("Ligneous Conjunctivitis"));
  assert.ok(top(["painless_lid_nodule", "recurrent_episode"], []).includes("Sebaceous Gland Carcinoma"), "a recorded recurrence still reaches it");
});

test("decision 16: toxoplasma and Behcet keep a route through past uveitis", () => {
  const P = createUiPresenter();
  const rank = (tokens, name) => {
    const b = P.build({ name: "probe", req: tokens, sup: [] }, { supN: 0 });
    assert.deepStrictEqual(b.missing, []);
    b.V.hxO = Object.assign({}, b.V.hxO || {}, { flags: ["uveitis"] });
    return Array.from(P.eng.runCase(b.V, b.P).dxList).findIndex((d) => d.n === name) + 1;
  };
  assert.strictEqual(rank(["floaters", "reduced_vision", "vision_hazy"], "Toxoplasma Retinochoroiditis"), 1);
  const behcet = rank(["hypopyon", "pain", "redness", "photophobia"], "Behcet Disease (Ocular)");
  assert.ok(behcet >= 1 && behcet <= 3, "Behcet in the top three, got " + behcet);
});

test("a condition without alt_req scores exactly as it did before", () => {
  const eng = createEngine();
  const c = eng.context;
  let checked = 0;
  for (const cond of c.KNOWLEDGE_ALL) {
    if (cond.alt_req) continue;
    const tokens = cond.req.concat(cond.sup.slice(0, 2));
    const set = new Set(tokens);
    const a = c.scoreCondition(cond, tokens, set);
    const b = c.scoreConditionRoutes(cond, tokens, set);
    assert.strictEqual(b.cond, cond, cond.name + " is scored as itself");
    assert.strictEqual(b.result.score, a.score, cond.name);
    checked++;
  }
  assert.ok(checked > 800);
});

test("the sign-off fingerprint covers the second route and nothing else changes", () => {
  const eng = createEngine();
  vm.runInContext(src("js/kb-signoffs.js"), eng.context, { filename: "kb-signoffs.js" });
  const c = eng.context;
  const best = c.KNOWLEDGE_ALL.find((x) => x.name === BEST);
  const other = c.KNOWLEDGE_ALL.find((x) => x.name === "Stargardt Disease");
  const base = c.signoffCanonical(best);
  assert.ok(base.includes("alt_req="), "the second route is attested");
  const edited = Object.assign({}, best, { alt_req: [["central_blur", "distortion"]] });
  assert.notStrictEqual(c.signoffCanonical(edited), base, "editing the second route needs a new sign-off");
  const noAlt = Object.assign({}, other);
  const emptyAlt = Object.assign({}, other, { alt_req: [] });
  assert.strictEqual(c.signoffCanonical(emptyAlt), c.signoffCanonical(noAlt));
  assert.ok(!c.signoffCanonical(noAlt).includes("alt_req"), "conditions without one keep their fingerprint");
});

test("the remote bundle check accepts alt_req and rejects a malformed one", () => {
  const eng = createEngine();
  vm.runInContext(src("js/kb-remote.js"), eng.context, { filename: "kb-remote.js" });
  const c = eng.context;
  const bundle = c.kbExportCurrentBundle();
  assert.ok(c.validateKbBundle(plain(bundle)).ok, "the shipped KB, with its two second routes, validates");
  const bad = plain(bundle);
  for (const d of Object.keys(bad)) for (const x of bad[d]) if (x.name === BEST) x.alt_req = ["central_blur"];
  const v = c.validateKbBundle(bad);
  assert.ok(!v.ok && v.errors.some((e) => /alt_req/.test(e)));
});

test("the authoring compiler reads routes written in the editor", () => {
  const A = require("../js/kb-authoring");
  const n = A.kbNormalizeDraft({ name: "x", route: "retina", req: "a", alt_req: "b, c; d" });
  assert.deepStrictEqual(n.alt_req, [["b", "c"], ["d"]]);
  assert.strictEqual(A.kbNormalizeDraft({ name: "x", route: "retina", req: "a", alt_req: "" }).alt_req, undefined);
});

test("the knowledge editor keeps a two-route condition through open, edit, save and reload", () => {
  const eng = createEngine();
  const c = eng.context;
  const store = {};
  c.localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  c.lsSet = (k, v) => { store[k] = String(v); return true; };
  c.escAttrJs = (s) => String(s);
  c.esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  const els = {};
  const unesc = (s) => s.replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&amp;/g, "&");
  c.document = {
    getElementById(id) {
      if (!els[id]) {
        els[id] = { id, value: "", checked: false, textContent: "", className: "", disabled: false,
          set innerHTML(h) {
            const re = /<input id="([^"]+)"([^>]*)>/g;
            let m;
            while ((m = re.exec(h))) {
              const val = /value="([^"]*)"/.exec(m[2]);
              els[m[1]] = Object.assign(els[m[1]] || { id: m[1] }, { value: val ? unesc(val[1]) : "", checked: / checked/.test(m[2]) });
            }
            const sre = /<select id="([^"]+)"[^>]*>([\s\S]*?)<\/select>/g;
            while ((m = sre.exec(h))) {
              const sel = /<option value="([^"]*)" selected>/.exec(m[2]);
              els[m[1]] = Object.assign(els[m[1]] || { id: m[1] }, { value: sel ? unesc(sel[1]) : "" });
            }
          } };
      }
      return els[id];
    }
  };
  for (const f of ["js/kb-authoring.js", "js/kb-remote.js", "js/ui-kb-editor.js"]) vm.runInContext(src(f), c, { filename: f });
  vm.runInContext("KB_EDITOR.editingName = " + JSON.stringify(BEST) + "; KB_EDITOR.isCloudEditor = false;", c);

  /* open */
  const draft = c.kbFindConditionForEdit(BEST);
  assert.deepStrictEqual(plain(draft.alt_req), [["central_blur", "family_history"]]);
  c.renderKbEditor(draft);
  assert.strictEqual(els.kbeAltReq.value, "central_blur, family_history");

  /* edit and save */
  els.kbeAltReq.value = "central_blur, family_history; distortion, family_history";
  assert.deepStrictEqual(plain(c.kbEditorValidate().errors), [], "the edited form has no blocking problem");
  c.kbEditorSave();
  const saved = c.KNOWLEDGE_ALL.find((x) => x.name === BEST);
  assert.deepStrictEqual(plain(saved.alt_req), [["central_blur", "family_history"], ["distortion", "family_history"]]);
  assert.deepStrictEqual(plain(c.kbEditorCloudRow(saved).alt_req), plain(saved.alt_req), "the cloud row carries both routes");
  assert.ok(c.KB_REQ_TOKEN_INDEX.distortion.includes(saved), "the new route is indexed");

  /* reload: a fresh engine replays the saved local edit */
  const eng2 = createEngine();
  const c2 = eng2.context;
  c2.localStorage = c.localStorage;
  c2.lsSet = c.lsSet;
  vm.runInContext(src("js/kb-remote.js"), c2, { filename: "kb-remote.js" });
  c2.kbReplayLocalEdits();
  const reloaded = c2.KNOWLEDGE_ALL.find((x) => x.name === BEST);
  assert.deepStrictEqual(plain(reloaded.alt_req), plain(saved.alt_req));
});

test("fix B: jaw claudication, scalp tenderness and a swollen disc raise arteritic AION before sudden loss", () => {
  const P = createUiPresenter();
  const run = (tokens, age) => {
    const b = P.build({ name: "probe", req: tokens, sup: [] }, { supN: 0 });
    b.P.age = String(age);
    return Array.from(P.eng.runCase(b.V, b.P).dxList).map((x) => x.n);
  };
  const g = run(["disc_edema", "jaw_claudication", "scalp_tenderness"], 58);
  assert.ok(g.indexOf("Giant Cell Arteritis (Arteritic AION)") >= 0 && g.indexOf("Giant Cell Arteritis (Arteritic AION)") <= 1);
  assert.ok(/^Giant Cell Arteritis/.test(g[0]));
  /* A swollen disc with headache does not put arteritis first (it stays 2nd, as before fix B). */
  assert.ok(!/^Giant Cell Arteritis/.test(run(["disc_edema", "headache"], 60)[0]));
  assert.ok(!/^Giant Cell Arteritis/.test(run(["disc_edema", "bilateral_disc_swelling", "headache"], 60)[0]));
});

test("look-alike batch 1 (combined): each kept separating finding moves its own condition", () => {
  const P = createUiPresenter();
  const run = (tokens, age) => {
    const b = P.build({ name: "probe", req: tokens, sup: [] }, { supN: 0 });
    b.P.age = String(age);
    return Array.from(P.eng.runCase(b.V, b.P).dxList).map((x) => x.n);
  };
  assert.strictEqual(run(["painless_lid_nodule", "recurrent_episode", "older_age", "chalazion"], 68)[0], "Sebaceous Gland Carcinoma");
  assert.strictEqual(run(["pain_severe", "contact_lens_use", "stromal_infiltrate", "ring_infiltrate"], 30)[0], "Acanthamoeba Keratitis");
  /* A swollen disc with jaw claudication and scalp tenderness: arteritic AION leads. */
  assert.strictEqual(run(["disc_edema", "jaw_claudication", "scalp_tenderness", "reduced_vision"], 76)[0], "Giant Cell Arteritis (Arteritic AION)");
  assert.strictEqual(run(["jaw_claudication", "scalp_tenderness", "headache"], 74)[0], "Giant Cell Arteritis (Occult / Systemic)");
});
