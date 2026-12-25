/* ═══════════════════════════════════════════════════════════════ */
/* ENGINE — WHAT COUNTS AS EVIDENCE                                 */
/*                                                                  */
/* The rules that decide which recorded tokens can support a        */
/* condition, and how much. Split out of js/engine.js (2026-10-27)   */
/* when the second engine audit added two of them; together they    */
/* are one concern, and the scorer is easier to read without them:  */
/*                                                                  */
/*  - CONTEXT-ONLY tokens (age, background history) sharpen a        */
/*    differential but never create one;                            */
/*  - each finding is counted ONCE, in its strongest class;          */
/*  - a finding most of the knowledge base lists is too common to    */
/*    establish any one condition by itself;                         */
/*  - a finding only a few conditions list is distinctive — enough   */
/*    for a half-matched urgent condition to raise its banner;       */
/*  - which findings a diagnosis should account for;                 */
/*  - when a finding belongs to a second, separate problem and so is */
/*    not evidence against the first.                                */
/*                                                                  */
/* Load order: after knowledge/clinical-thresholds.js (reads         */
/* scoreThreshold) and before js/engine.js, which calls all of it.   */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

/* ═══════════════════════════════════════════════════════════════ */
/* CONTEXT-ONLY TOKENS                                              */
/*                                                                  */
/* These describe WHO the patient is, or their background risk —    */
/* not what is wrong with the eye. They legitimately sharpen a       */
/* differential that real findings have already raised, but a        */
/* condition must NEVER enter the differential on them alone.        */
/* Typing an age, or ticking "diabetic", is not a clinical finding:  */
/* before this rule, entering age 6 and nothing else put             */
/* Retinoblastoma in the differential on `young_age` with its        */
/* required `leukocoria` still missing.                              */
/*                                                                  */
/* Temporal descriptors (acute/chronic/…) are deliberately absent —  */
/* they are handled separately and never count as evidence either.   */
/* ═══════════════════════════════════════════════════════════════ */
var CONTEXT_ONLY_TOKENS = {
  /* demographics */
  young_age: 1, older_age: 1, age_related: 1, age_over_40: 1, age_over_50: 1,
  /* The newer age brackets are demographics too. They were missing here, so
     a condition reclassified from young_age to paediatric_age could be put on
     the list by the child's age alone: Ophthalmia Neonatorum showed for a
     five-year-old with red, itchy eyes and no discharge (found 2026-12-15). */
  paediatric_age: 1, young_adult_age: 1, under_40_age: 1, under_50_age: 1, under_35_age: 1,
  /* background / risk history */
  family_history: 1, family_history_glaucoma: 1, family_history_amd: 1,
  family_history_keratoconus: 1, family_history_myopia: 1, uveitis_history: 1, herpes_history: 1, amblyopia_history: 1,
  diabetes_history: 1, hypertension_history: 1, autoimmune_history: 1,
  thyroid_history: 1, eczema_history: 1, ra_history: 1, sle_history: 1,
  ms_history: 1, migraine_history: 1,
  blepharitis_history: 1, contact_lens_history: 1, trauma_history: 1,
  steroid_history: 1, stress_history: 1,
  recent_viral_history: 1, history_trauma_or_infection: 1,
  /* 2026-12-15 clinic expansion: systemic, medicine and exposure history */
  alcohol_tobacco_history: 1, aminoglycoside_use: 1, amiodarone_use: 1, animal_contact_history: 1,
  anticholinergic_use: 1, anticoagulant_use: 1, anticonvulsant_use: 1, arthritis_history: 1,
  bisphosphonate_use: 1, bone_fragility_history: 1, bowel_inflammation_history: 1, brimonidine_use: 1,
  cancer_therapy_use: 1, cardiovascular_history: 1, desferrioxamine_use: 1, developmental_delay_history: 1,
  ethambutol_use: 1, fingolimod_use: 1, head_injury_history: 1, hearing_loss_history: 1,
  immunosuppression_history: 1, interferon_use: 1, kidney_disease_history: 1, malignancy_history: 1,
  methanol_exposure: 1, neurological_disease_history: 1, nutritional_deficiency_history: 1, pentosan_use: 1,
  phenothiazine_use: 1, polydactyly_history: 1, pregnancy_history: 1, premature_birth_history: 1,
  prostaglandin_drop_use: 1, quinine_use: 1, radiation_history: 1, recent_fever_history: 1,
  recent_major_surgery_history: 1, rifabutin_use: 1, sinus_disease_history: 1, skin_disease_history: 1,
  sti_history: 1, systemic_infection_history: 1, tamoxifen_use: 1, tb_history: 1,
  topical_anaesthetic_abuse: 1, topiramate_use: 1, vegetative_trauma_history: 1, vigabatrin_use: 1, hcq_use: 1
};

/* Own property only — an inherited one answering here would make EVERY token
   context-only at once, draining every condition's evidence (kbMap(), loader.js). */
function isContextOnlyToken(t) {
  return Object.prototype.hasOwnProperty.call(CONTEXT_ONLY_TOKENS, t) && !!CONTEXT_ONLY_TOKENS[t];
}


/* How many clinical facts an encounter holds, for the sparse-evidence rule.
   Demographic and background-risk tokens are not facts about the eye
   (CONTEXT_ONLY_TOKENS). The onset and course descriptors count once
   between them: one "sudden" selection emits sudden_onset, acute and
   acute_bias, which is one thing the patient said, not three. */
var TEMPORAL_DESCRIPTOR_TOKENS = {
  acute: 1, subacute: 1, chronic: 1, sudden_onset: 1, gradual_onset: 1,
  subacute_onset: 1, acute_bias: 1, chronic_bias: 1, progressive: 1,
  intermittent: 1, recurrent: 1, variable: 1, stable: 1, seasonal: 1,
  gradual: 1, constant: 1, episodic: 1
};
/* Decision 26 (2026-12-24): a typed drug adds a RISK token (js/medication-
   checker.js). It is real evidence for the condition that lists it, so it
   still counts there: steroid + glare is two facts for steroid cataract. For
   any other condition it is not a recorded finding: "Oxybutynin" + near blur
   lifted presbyopia from 36% to 73%. */
var MED_RISK_TOKENS = { raised_iop_risk: 1, angle_closure_risk: 1, toxic_optic_risk: 1,
                        ifis_risk: 1, macular_screening_needed: 1 };
function engineConditionListsToken(cond, t) {
  if (!cond) return false;
  var lists = [cond.req, cond.sup, cond.tests].concat(Array.isArray(cond.alt_req) ? cond.alt_req : [], Array.isArray(cond.complaint_req) ? cond.complaint_req : []);
  for (var i = 0; i < lists.length; i++) if (lists[i] && lists[i].indexOf(t) >= 0) return true;
  return false;
}
function engineFactCount(tokens, dropCommon, cond) {
  var n = 0, temporal = false;
  for (var i = 0; i < tokens.length; i++) {
    var t = tokens[i];
    if (isContextOnlyToken(t)) continue;
    if (cond !== undefined && Object.prototype.hasOwnProperty.call(MED_RISK_TOKENS, t) && !engineConditionListsToken(cond, t)) continue;
    if (Object.prototype.hasOwnProperty.call(TEMPORAL_DESCRIPTOR_TOKENS, t)) { temporal = true; continue; }
    if (dropCommon && isNonDiscriminatingToken(t)) continue;
    n++;
  }
  return n + (temporal ? 1 : 0);
}

/* Decision 19 (2026-12-24): a sign most of the KB lists (reduced vision)
   is not weighed as an unexplained finding (enginePresentationFacts), so it
   must not be the second fact that lifts the sparse halving either. When it
   is, and the condition leaves the one specific finding unexplained, the
   encounter is still sparse for that condition: reduced vision + a Worth
   4-dot suppression result had lifted ROP from 30 to 60. A timing word
   ("sudden") is not such a finding, and a condition that explains the
   finding keeps the lift (gradual blur + reduced vision: cataract 76). */
function engineSparseByCommonSign(tokens, xf, cond) {
  if (engineFactCount(tokens, true, cond) >= 2 || !xf || xf.length !== 1 || xf[0]) return false;
  var pf = enginePresentationFacts(tokens)[0] || [];
  return !pf.every(function (t) { return Object.prototype.hasOwnProperty.call(TEMPORAL_DESCRIPTOR_TOKENS, t); });
}

/* Decision 21 (2026-12-24): the pain + photophobia safety check lists
   Microbial Keratitis so an infective cause is never missing. It steps aside
   when a specific infectious keratitis is already listed on its own score
   (it then competes on its own score like any other row),
   so a check-only row never takes the place of, say, Fungal Keratitis after
   an injury (trauma in 77% and fungi on 65% of positive smears at a rural
   Indian centre: Rajagopal 2024, Int Ophthalmol 44(1):205). */
var GATE_STEP_ASIDE = {
  "Microbial Keratitis": ["Fungal Keratitis", "Acanthamoeba Keratitis", "Herpes Simplex Keratitis",
    "Corneal Ulcer", "Contact Lens Related Keratitis", "Pythium Keratitis", "Nocardia Keratitis",
    "Herpes Simplex Stromal Keratitis (Immune / Necrotizing)"]
};
/* Decision 30 (2026-12-24): an age that makes a condition unlikely is set
   aside when the clinician has SEEN that condition's own sign on examination
   (KB field age_unless). A nuclear opacity seen at 25 is nuclear cataract,
   whatever the usual age; only the age contradiction is set aside. */
function engineAgeConSetAside(cond, t, has) {
  if (!cond || !Array.isArray(cond.age_unless) || !/_age$/.test(t) || t === "paediatric_age" || t === "young_age") return false;
  for (var i = 0; i < cond.age_unless.length; i++) if (has(cond.age_unless[i])) return true;
  return false;
}

function engineGateStepAside(results, floor) {
  var listed = Object.create(null);
  for (var i = 0; i < results.length; i++) if (results[i].score >= floor) listed[results[i].name] = true;
  for (var j = 0; j < results.length; j++) {
    var r = results[j], others = GATE_STEP_ASIDE[r.name];
    if (!r._gateReason || !others) continue;
    if (others.some(function (n) { return listed[n]; })) r._gateReason = null;
  }
}

/* A condition's evidence lists with every token in exactly ONE class —
   required, else objective test, else supportive — and no repeats. Cached on
   the condition (keyed to its lists) because scoring runs on every keystroke;
   a KB edit replaces the arrays, which invalidates the cache. */
function engineEvidenceClasses(condition) {
  var req = condition.req || [], sup = condition.sup || [], tests = condition.tests || [];
  var c = condition._evClasses;
  if (c && c.src[0] === req && c.src[1] === sup && c.src[2] === tests) return c;
  var seen = Object.create(null);
  function uniq(list) {
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var t = list[i];
      if (seen[t]) continue;
      seen[t] = true;
      out.push(t);
    }
    return out;
  }
  var r = uniq(req), x = uniq(tests), s = uniq(sup);
  c = { req: r, tests: x, sup: s, src: [req, sup, tests] };
  try {
    Object.defineProperty(condition, "_evClasses", { value: c, configurable: true, writable: true, enumerable: false });
  } catch (e) { /* a frozen condition is simply not cached */ }
  return c;
}

/* ═══════════════════════════════════════════════════════════════ */
/* HOW DISTINCTIVE A FINDING IS — measured from the knowledge base  */
/*                                                                  */
/* df(t) = how many core conditions list t at all (required,        */
/* supportive or test). Nothing clinical is assumed: it is a count  */
/* over the KB the founder signs off, recomputed when the KB grows.  */
/*                                                                  */
/* Two uses (second engine audit, 2026-10-27):                      */
/*  - NON-DISCRIMINATING: a finding listed by more than half of all  */
/*    conditions points to none of them. "Reduced vision" (212 of    */
/*    394) was the sole required finding of Optic Atrophy, Cortical  */
/*    Visual Impairment and Optic Neuritis, so ANY presentation with  */
/*    reduced vision showed all three at 60% with nothing else in     */
/*    support — a 70-year-old with gradual blur got "Optic Atrophy    */
/*    60%". Like age and background history, it now sharpens a       */
/*    differential but cannot create one by itself.                  */
/*  - DISTINCTIVE: a finding listed by only a few conditions. Lets a  */
/*    half-matched urgent condition still raise its banner when what  */
/*    IS present is its hallmark (a high-speed particle injury).      */
/* ═══════════════════════════════════════════════════════════════ */
var _ENGINE_DF = { key: "", df: null, n: 0 };
function engineTokenDf() {
  var all = (typeof KNOWLEDGE_ALL !== "undefined" && KNOWLEDGE_ALL) ? KNOWLEDGE_ALL : [];
  var key = String(all.length);
  if (_ENGINE_DF.df && _ENGINE_DF.key === key) return _ENGINE_DF;
  var df = Object.create(null);
  for (var i = 0; i < all.length; i++) {
    var c = all[i], seen = Object.create(null);
    var lists = [c.req || [], c.sup || [], c.tests || []];
    for (var l = 0; l < lists.length; l++) {
      for (var j = 0; j < lists[l].length; j++) {
        var t = lists[l][j];
        if (seen[t]) continue;
        seen[t] = true;
        df[t] = (df[t] || 0) + 1;
      }
    }
  }
  _ENGINE_DF = { key: key, df: df, n: all.length };
  return _ENGINE_DF;
}

function isNonDiscriminatingToken(t) {
  var d = engineTokenDf();
  if (!d.n) return false;
  return ((d.df[t] || 0) / d.n) > scoreThreshold("nondiscriminating_share", 0.5);
}

/* Derived urgent banner: is this one redundant? A condition with a recorded
   finding AGAINST it adds no second banner when a higher-scoring urgent
   condition already has one in this run (bannersSoFar, highest first). On an
   angle-closure picture (IOP 52, narrow angle) Microbial Keratitis and Corneal
   Ulcer matched their one required finding, severe pain, and each raised its
   own banner beside the real emergency. The patient is already flagged urgent;
   the contradicted condition stays LISTED, marked URGENT, with what is against
   it shown. Without a higher banner it still raises its own. Founder decision
   2026-12-14 (Oct 27 review follow-up). */
function derivedBannerRedundant(r, bannersSoFar) {
  if (!bannersSoFar || !bannersSoFar.length) return false;
  /* An urgent condition that had its banner before an acuity reading keeps it (js/engine-inputs.js). */
  if (typeof READINGS_PROTECT !== "undefined" && READINGS_PROTECT && r && READINGS_PROTECT[r.name]) return false;
  var against = (r && r._evidence && r._evidence.contradicted) || [];
  return against.length > 0 && r.score < bannersSoFar[0].score;
}

function isDistinctiveToken(t) {
  var d = engineTokenDf();
  var n = d.df[t] || 0;
  return n > 0 && n <= scoreThreshold("derived_alert_partial_df_max", 5);
}

/* The FACTS a diagnosis should account for. collectTokens records what was
   actually entered — one tapped finding, measurement or selector is one fact
   however many tokens it emits (IOP 48 gives high_iop AND very_high_iop) — and
   _engineDifferential registers them for the run's token list. Counting tokens
   instead made Acute Angle Closure "fail to explain" high_iop because it lists
   very_high_iop, on its own textbook presentation. A fact counts only if it
   holds a real, discriminating finding some condition in the KB lists;
   background (history, age, medication) records no facts at all. Without
   registered facts (a direct call with an arbitrary token list) each relevant
   token stands for itself. */
var _ENGINE_FACTS = { facts: null, tokens: null };
function engineSetFacts(facts, tokens) {
  _ENGINE_FACTS = { facts: Array.isArray(facts) ? facts : null, tokens: tokens || null };
}

var _ENGINE_PF = { tokens: null, facts: null, key: "", list: [] };
function enginePresentationFacts(tokens) {
  var d = engineTokenDf();
  var facts = (_ENGINE_FACTS.facts && _ENGINE_FACTS.tokens === tokens) ? _ENGINE_FACTS.facts : null;
  if (_ENGINE_PF.tokens === tokens && _ENGINE_PF.facts === facts && _ENGINE_PF.key === d.key) return _ENGINE_PF.list;
  var present = Object.create(null);
  for (var i = 0; i < (tokens || []).length; i++) present[tokens[i]] = true;
  function relevant(t) { return present[t] && (d.df[t] || 0) > 0 && isSubstantiveToken(t); }
  var list = [];
  if (facts) {
    for (var f = 0; f < facts.length; f++) {
      var g = facts[f].filter(relevant);
      if (g.length) list.push(g);
    }
  } else {
    for (var t in present) if (relevant(t)) list.push([t]);
  }
  _ENGINE_PF = { tokens: tokens, facts: facts, key: d.key, list: list };
  return list;
}

/* Which of the presentation's facts a condition accounts for — one boolean per
   fact, true when the condition lists any token of it. Cached per run (the
   token list is a new array every run) because stage 7b asks pairwise. */
var _ENGINE_XF = { tokens: null, facts: null, map: null };
function engineExplainedFacts(condition, tokens) {
  var pf = enginePresentationFacts(tokens);
  if (_ENGINE_XF.tokens !== tokens || _ENGINE_XF.facts !== pf) _ENGINE_XF = { tokens: tokens, facts: pf, map: new Map() };
  var hit = _ENGINE_XF.map.get(condition);
  if (hit) return hit;
  var cls = engineEvidenceClasses(condition), own = Object.create(null);
  cls.req.concat(cls.sup, cls.tests).forEach(function (t) { own[t] = true; });
  hit = pf.map(function (f) { return f.some(function (t) { return own[t]; }); });
  _ENGINE_XF.map.set(condition, hit);
  return hit;
}

/* A match that counts as a real, discriminating clinical finding. */
function isSubstantiveToken(t) {
  return !isContextOnlyToken(t) && !isNonDiscriminatingToken(t);
}

/* ═══════════════════════════════════════════════════════════════ */
/* A SECOND PROBLEM'S FINDINGS ARE NOT EVIDENCE AGAINST THE FIRST    */
/*                                                                  */
/* A contradiction says "if it were THIS, you would not see that".   */
/* True of one problem — but a patient can have two. Allergic        */
/* conjunctivitis lists photophobia against it; uveitis lists         */
/* itching. Present both, fully, and each was cut to 55% by the       */
/* other's findings while a thin entry with no contradictions        */
/* (Traumatic Iritis, required finding "pain") led the list with no   */
/* trauma recorded. Measured over 621 such two-problem presentations  */
/* (second engine audit, 2026-10-27): the contradicted condition was  */
/* shown 157 times, and in 454 of the 464 misses the contradiction    */
/* alone kept it off.                                                 */
/*                                                                  */
/* So a contradicting finding is set aside — not counted, and named   */
/* in the evidence trail — only when ALL of these hold:              */
/*  - another condition that lists it has every required finding     */
/*    present, and                                                   */
/*  - EACH of the two explains at least k recorded findings the other */
/*    does not, the contested finding not counted — two separate      */
/*    pictures, not one picture with a stray finding. "Itchy, red,    */
/*    painful, light-sensitive eye" is one picture: the itch still    */
/*    counts against uveitis.                                        */
/* The condition named is the one that accounts for most of the     */
/* other picture. Never for who the patient is, when it started,     */
/* which eye, or a NORMAL result: no second disease produces those.   */
/* A common finding (reduced vision) CAN be explained by the second   */
/* problem — that is exactly the cataract beside the blepharitis.     */
/* ═══════════════════════════════════════════════════════════════ */
var NON_ATTRIBUTABLE_TOKENS = { bilateral: 1, unilateral: 1 };
function isAttributableToken(t) {
  return !isContextOnlyToken(t) && !/^normal_/.test(t) &&
    !Object.prototype.hasOwnProperty.call(TEMPORAL_DESCRIPTOR_TOKENS, t) &&
    !Object.prototype.hasOwnProperty.call(NON_ATTRIBUTABLE_TOKENS, t);
}

/* results: scored candidates (score, _scoreDetail); condOf(name) → condition.
   Returns { conditionName: { token: nameOfConditionItIsAttributedTo } }. */
function engineAttributeContradictions(results, tokens, condOf) {
  var out = Object.create(null);
  var pf = enginePresentationFacts(tokens);
  var k = scoreThreshold("second_problem_min_findings", 2);
  if (pf.length < 2 * k + 1) return out;
  var present = Object.create(null);
  for (var i = 0; i < tokens.length; i++) present[tokens[i]] = true;

  function lists(c, t) {
    var cls = engineEvidenceClasses(c);
    return cls.req.indexOf(t) >= 0 || cls.sup.indexOf(t) >= 0 || cls.tests.indexOf(t) >= 0;
  }

  /* Conditions able to account for a finding: every required finding present. */
  var anchors = results.filter(function (r) {
    var d = r._scoreDetail;
    return r.score > 0 && d && d.reqMissing === 0 && d.reqMatched > 0 && condOf(r.name);
  }).sort(function (a, b) { return b.score - a.score; });

  for (var ri = 0; ri < results.length; ri++) {
    var r = results[ri];
    if (!r._scoreDetail || !r._scoreDetail.conMatched) continue;
    var cA = condOf(r.name);
    if (!cA || !cA.con) continue;
    for (var ci = 0; ci < cA.con.length; ci++) {
      var t = cA.con[ci];
      if (!present[t] || !isAttributableToken(t)) continue;
      var best = null, bestOnly = 0;
      for (var bi = 0; bi < anchors.length; bi++) {
        var cB = condOf(anchors[bi].name);
        if (cB === cA || !lists(cB, t)) continue;
        var fa = engineExplainedFacts(cA, tokens), fb = engineExplainedFacts(cB, tokens), aOnly = 0, bOnly = 0;
        for (var f = 0; f < pf.length; f++) {
          if (fa[f] && !fb[f]) aOnly++;
          else if (fb[f] && !fa[f] && pf[f].indexOf(t) < 0) bOnly++;
        }
        /* anchors run highest score first, so a tie keeps the better-scored */
        if (aOnly >= k && bOnly >= k && bOnly > bestOnly) { best = cB; bestOnly = bOnly; }
      }
      if (best) (out[r.name] = out[r.name] || Object.create(null))[t] = best.name;
    }
  }
  return out;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    CONTEXT_ONLY_TOKENS: CONTEXT_ONLY_TOKENS, isContextOnlyToken: isContextOnlyToken,
    engineFactCount: engineFactCount, engineSparseByCommonSign: engineSparseByCommonSign, engineGateStepAside: engineGateStepAside, engineAgeConSetAside: engineAgeConSetAside, engineEvidenceClasses: engineEvidenceClasses,
    engineTokenDf: engineTokenDf, isNonDiscriminatingToken: isNonDiscriminatingToken,
    isDistinctiveToken: isDistinctiveToken, isSubstantiveToken: isSubstantiveToken,
    enginePresentationFacts: enginePresentationFacts, engineSetFacts: engineSetFacts,
    isAttributableToken: isAttributableToken, engineExplainedFacts: engineExplainedFacts,
    engineAttributeContradictions: engineAttributeContradictions
  };
}

/* ═══════════════════════════════════════════════════════════════ */
/* SECOND ROUTES OF REQUIRED SIGNS (founder decision 13, 2026-12-24) */
/*                                                                  */
/* A condition may list alt_req: extra sets of required signs, any  */
/* one of which can stand in for its main req list. Best disease,   */
/* for example, is met by its egg-yolk lesion OR by central blur    */
/* with an affected relative. A condition is scored on each route   */
/* and keeps its best score. Under a second route the main required */
/* signs count as supporting signs, so they still add weight.       */
/* Conditions without alt_req are scored exactly as before.         */
/* ═══════════════════════════════════════════════════════════════ */
function conditionReqRoutes(cond) {
  return [cond.req || []].concat(Array.isArray(cond.alt_req) ? cond.alt_req : [], Array.isArray(cond.complaint_req) ? cond.complaint_req : []);
}

/* ═══════════════════════════════════════════════════════════════ */
/* ROUTES FROM THE COMPLAINT ALONE (step 3, v1.19.108)              */
/*                                                                  */
/* complaint_req lists routes made only of what the patient says     */
/* (symptoms, history). Dry eye from burning with grittiness, before */
/* any tear-film test, is one. Such a route puts the condition on    */
/* the list, but it starts lower than the same condition met by its  */
/* own required findings, and the row says which findings would      */
/* confirm it. The founder signs each route like any other content.  */
/* ═══════════════════════════════════════════════════════════════ */
var COMPLAINT_ROUTE_FACTOR = 0.6;
var COMPLAINT_ROUTES_ON = true;

function conditionRouteMet(cond, has) {
  var routes = conditionReqRoutes(cond);
  for (var i = 0; i < routes.length; i++) {
    if (!routes[i].length) continue;
    var all = true;
    for (var j = 0; j < routes[i].length; j++) { if (!has(routes[i][j])) { all = false; break; } }
    if (all) return true;
  }
  return false;
}

function conditionAsRoute(cond, route) {
  var c = Object.assign({}, cond);
  c.req = route.slice();
  c.alt_req = undefined; c.complaint_req = undefined;
  c.sup = (cond.sup || []).filter(function (t) { return route.indexOf(t) < 0; })
    .concat((cond.req || []).filter(function (t) { return route.indexOf(t) < 0; }));
  return c;
}

/* Returns { result, cond }: the best score and the route it came from, so
   the evidence shown is the evidence that route was scored on. */
function scoreConditionRoutes(cond, tokens, tokenSet, setAside) {
  var best = { result: scoreCondition(cond, tokens, tokenSet, setAside), cond: cond };
  var alt = Array.isArray(cond.alt_req) ? cond.alt_req : [];
  for (var i = 0; i < alt.length; i++) {
    if (!alt[i] || !alt[i].length) continue;
    var rc = conditionAsRoute(cond, alt[i]);
    var r = scoreCondition(rc, tokens, tokenSet, setAside);
    if (r.score > best.result.score) best = { result: r, cond: rc };
  }
  /* Required finding met only by gradual blur read from blur and its onset. */
  var wb = typeof WORD_FROM_BLUR !== "undefined" ? WORD_FROM_BLUR : [];
  if (wb.length && best.result.score > 0 && (best.cond.req || []).some(function (t) { return wb.indexOf(t) >= 0; }) &&
      (best.cond.req || []).every(function (t) { return wb.indexOf(t) >= 0 || !isSubstantiveToken(t); })) {
    var w = Object.assign({}, best.result);
    w.score *= COMPLAINT_ROUTE_FACTOR;
    w.fromComplaint = (cond.tests || []).filter(function (t, i, a) { return a.indexOf(t) === i && !tokenSet.has(t); });
    best = { result: w, cond: best.cond };
  }
  var cr = COMPLAINT_ROUTES_ON && Array.isArray(cond.complaint_req) ? cond.complaint_req : [];
  for (var k = 0; k < cr.length; k++) {
    if (!cr[k] || !cr[k].length) continue;
    var cc = conditionAsRoute(cond, cr[k]);
    var q = scoreCondition(cc, tokens, tokenSet, setAside);
    q.score *= COMPLAINT_ROUTE_FACTOR;
    if (q.score > best.result.score) {
      /* What would confirm it: its own required findings and its tests. */
      q.fromComplaint = [].concat(cond.req || [], cond.tests || []).filter(function (t, i, a) { return a.indexOf(t) === i && cr[k].indexOf(t) < 0; });
      best = { result: q, cond: cc };
    }
  }
  return best;
}
