/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — ENGINE INPUTS                                          */
/*                                                                  */
/* One job: turn what a clinician RECORDED into values the engine    */
/* can compare — without ever turning "not recorded" into a result,  */
/* or a result into "not recorded".                                  */
/*                                                                  */
/* Split out of js/engine.js (which reads every one of these). Each  */
/* helper here exists because the inline version it replaced made   */
/* a real, reproduced error — the comment on each says which.       */
/*                                                                  */
/* Pure functions; no DOM, no storage, no network. Loads before     */
/* engine.js and after data-model.js (it builds its templates from   */
/* blankVisit() / blankPatient() on first use).                      */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

/* ── SHAPE-SAFE READ VIEW ────────────────────────────────────────
   The engine reads ~150 visit fields and trusted every one to have the
   shape blankVisit() gives it. Saved visits do not always: records from
   older builds lack sub-objects added since, imported and synced records
   come from other versions, and the simulator writes numbers where the UI
   writes strings. Feeding the real engine one wrong-typed field at a time
   (every path in blankVisit() × number/null/{}/[]/true) made it THROW on
   130 of 3,668 runs — and a throw before STAGE 10 means no red-flag alerts
   were computed at all. A missing `symptoms` array was worse: the engine
   returned early and silently, so IOP 45 + RAPD produced no alert.

   So the engine never reads the live visit directly. It reads a view built
   against the blankVisit() template:
     - a missing or wrong-typed sub-object becomes the template's (empty)
       sub-object, so `V.sl.od.vh` can never dereference undefined;
     - a string field holding a finite number becomes that number's string
       (the simulator's TBUT 0 is still a TBUT of 0); any other wrong type
       falls back to the template default, which is always token-neutral;
     - arrays stay arrays; keys the template does not know pass through.
   The view is a copy. The engine's OUTPUTS are still written to the real
   visit by _runDiagnosticEngine — nothing here changes what is saved. */
function _engineIsObj(x) { return !!x && typeof x === "object" && !Array.isArray(x); }

function engineShape(v, tpl) {
  if (_engineIsObj(tpl)) {
    var src = _engineIsObj(v) ? v : {};
    var out = {};
    for (var k in src) {
      if (!Object.prototype.hasOwnProperty.call(src, k) || k === "__proto__") continue;
      out[k] = src[k];
    }
    for (var t in tpl) {
      if (!Object.prototype.hasOwnProperty.call(tpl, t)) continue;
      out[t] = engineShape(src[t], tpl[t]);
    }
    return out;
  }
  if (Array.isArray(tpl)) return Array.isArray(v) ? v.slice() : [];
  if (typeof tpl === "string") {
    if (typeof v === "string") return v;
    if (typeof v === "number" && isFinite(v)) return String(v);
    return tpl;
  }
  if (typeof tpl === "boolean") return (v === undefined || v === null) ? tpl : !!v;
  if (typeof tpl === "number") {
    if (typeof v === "number" || typeof v === "string") return v;
    return tpl;
  }
  return v;   /* null-valued template field: type unknown, pass through */
}

var _ENGINE_VISIT_TPL = null, _ENGINE_PATIENT_TPL = null;
function engineVisitView(visit) {
  var src = (visit !== undefined) ? visit : ((typeof V !== "undefined") ? V : null);
  if (!_ENGINE_VISIT_TPL && typeof blankVisit === "function") {
    _ENGINE_VISIT_TPL = blankVisit();
    _ENGINE_VISIT_TPL.boxes_start_empty = false;   /* a saved visit that does not say so began filled */
  }
  return _ENGINE_VISIT_TPL ? engineShape(src, _ENGINE_VISIT_TPL) : (_engineIsObj(src) ? src : {});
}
function enginePatientView(patient) {
  var src = (patient !== undefined) ? patient : ((typeof P !== "undefined") ? P : null);
  if (!_ENGINE_PATIENT_TPL && typeof blankPatient === "function") _ENGINE_PATIENT_TPL = blankPatient("", "");
  return _ENGINE_PATIENT_TPL ? engineShape(src, _ENGINE_PATIENT_TPL) : (_engineIsObj(src) ? src : {});
}

/* Has a diabetic patient's retina been looked at properly at this visit?

   Any entry on the Fundus step used to be enough, so an undilated look
   silenced the reminder that asks for dilation. The founder decided
   (2026-12-22) that it stays until one of these is recorded:
     1. a fundus examination with Dilated set to Yes, or
     2. a retinal photograph of BOTH eyes, marked done on this visit's order.
   No OCT counts (founder, 2026-12-22): it can miss disease outside the
   macula. Orders live on the patient, so they are read only for the open
   visit. */
var ENGINE_RETINA_IMAGES = ["FUNDUS_PHOTO", "WIDEFIELD"];
function engineRetinaSeen(v, isOpenVisit) {
  /* Recorded = a box holds something other than what this visit started with
     (nothing, or in older visits the normal word). The step list's marks are
     for display and are never read here. */
  var f = v.fun, blank = _ENGINE_VISIT_TPL ? _ENGINE_VISIT_TPL.fun : f;
  var looked = v.completed.indexOf("fundus") >= 0 || f.findings.length > 0 || f.drawings.length > 0 ||
    ["od", "os"].some(function (e) {
      return Object.keys(blank[e]).some(function (k) {
        var t = String(f[e][k]).trim();
        return !!t && t !== visitStartWord(v, "fun." + e + "." + k);
      });
    });
  if (f.dilated && looked) return true;

  var od = false, os = false;
  var p = (isOpenVisit && typeof P !== "undefined") ? P : null, id = (typeof CV !== "undefined") ? CV : null;
  (id && p && Array.isArray(p.orders) ? p.orders : []).forEach(function (o) {
    if (!o || o.visit_id !== id || o.status === "cancelled" || !Array.isArray(o.items)) return;
    o.items.forEach(function (it) {
      if (!it || it.status !== "completed" || ENGINE_RETINA_IMAGES.indexOf(it.code) < 0) return;
      if (it.eye !== "OS") od = true;
      if (it.eye !== "OD") os = true;
    });
  });
  return od && os;
}

/* A MEASURED number, or null when nothing was recorded.

   The engine used to read measurements as `parseFloat(x) || 999`, which
   turns a recorded 0 into "not measured". For these tests 0 is not a blank:
   it is the most abnormal result the test can give — a tear film that
   breaks up immediately, a Schirmer strip that stays dry, no accommodation
   at all, a flipper lens that cannot be cleared. Every one of them was
   silently dropped while milder results of the same test were flagged.
   Blank / unparseable → null (not measured); any finite number → itself. */
function engineMeasured(v) {
  if (v === null || v === undefined) return null;
  if (typeof v === "number") return isFinite(v) ? v : null;
  var s = String(v).trim();
  if (!s) return null;
  var n = parseFloat(s);
  return isFinite(n) ? n : null;
}

/* Van Herick grade 0–4, or null when not recorded.

   The dropdown's options had no value attribute, so the browser stored the
   LABEL ("0 (Closed)", "2 (Narrow)") and the engine read it with
   `parseInt(x) || 99`. parseInt("0 (Closed)") is 0, and 0 || 99 is 99: a
   CLOSED angle was read as wide open — no narrow-angle token and no
   "gonioscopy before dilation" warning — while grades 1 and 2 warned
   correctly. Accepts the bare grade and every legacy label. */
function vanHerickGrade(v) {
  if (v === null || v === undefined) return null;
  var m = /^\s*([0-4])(?![0-9.])/.exec(String(v));
  return m ? parseInt(m[1], 10) : null;
}

/* Age in whole years, or null when not recorded. "0" is an infant, not a
   blank — the old `parseInt(age) || 0` + `age > 0` gate gave a child under
   one no paediatric token at all. */
function engineAgeYears(p) {
  var a = (p && typeof p === "object") ? p.age : undefined;
  var n = engineMeasured(a);
  return (n === null || n < 0) ? null : Math.floor(n);
}

/* Visual acuity as logMAR, or null when the entry is not a letter acuity.
   A Snellen fraction in any unit is exact arithmetic — logMAR = log10 of
   the denominator over the numerator ("6/12" → 0.30, "20/40" → 0.30).
   A trailing letter count ("6/9-2") is ignored: the LINE is compared. A
   bare number is read only on a logMAR chart — "0.5" is 6/12 in decimal
   notation and 6/18 in logMAR, so on any other chart it is not guessed. */
function vaLogMAR(s, chart) {
  if (s === null || s === undefined) return null;
  var t = String(s).trim();
  var m = /^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/.exec(t);
  if (m) {
    var num = parseFloat(m[1]), den = parseFloat(m[2]);
    return (num > 0 && den > 0) ? Math.log(den / num) / Math.LN10 : null;
  }
  if (/logmar|etdrs/i.test(String(chart || "")) && /^[-+]?(\d+\.?\d*|\.\d+)$/.test(t)) {
    return parseFloat(t);
  }
  return null;
}

/* A horizontal cover-test deviation, or null.

   The field's placeholder says "e.g. 6 exo" and the parser accepted exactly
   that — "8Δ exo", "8^ exophoria", "8 XP" and "10 XT" (the notations most
   clinicians write) all produced nothing. Accepted now, amount either side:
     8 exo · 8exo · 8Δ exo · 8^ exo · 8 pd exo · 8 XP · 10 XT · 10 X(T)
     6 eso · 6 EP · 6 ET · 6 E(T) · exo 8 · XP 8Δ
   X/E abbreviations are the standard exo/eso notation: the letter names the
   direction, P/T/(T) whether it is latent, manifest or intermittent — the
   tokens here are about direction and size only, as before. */
var _CT_DIR = "(exo\\w*|eso\\w*|x\\s?\\(t\\)|xt|xp|e\\s?\\(t\\)|et|ep)";
var _CT_AMT = "(\\d+(?:\\.\\d+)?)\\s*(?:\u0394|\\^|p\\.?d\\.?|pds|prism\\s*d\\w*)?";
var _CT_AMT_FIRST = new RegExp(_CT_AMT + "\\s*" + _CT_DIR + "(?![a-z])", "i");
var _CT_DIR_FIRST = new RegExp("(?:^|[^a-z])" + _CT_DIR + "(?![a-z])\\s*" + _CT_AMT, "i");
function coverTestDeviation(s) {
  if (s === null || s === undefined) return null;
  var t = String(s).toLowerCase();
  var amt, dir;
  var m = _CT_AMT_FIRST.exec(t);
  if (m) { amt = m[1]; dir = m[2]; }
  else if ((m = _CT_DIR_FIRST.exec(t))) { dir = m[1]; amt = m[2]; }
  else return null;
  var n = parseFloat(amt);
  if (!isFinite(n)) return null;
  return { dir: (dir.charAt(0) === "x" || dir.indexOf("exo") === 0) ? "exo" : "eso", amount: n };
}

/* Is an RAPD recorded? The test was `rapd !== "None"`, so an EMPTY value
   (older and imported records) raised "RAPD detected ()" as an urgent red
   flag. Blank or an explicit negative is no; anything else — the
   dropdown's OD/OS, or free text from another system — is yes. A red flag
   errs toward firing, so an unrecognised entry counts as present. */
function rapdPresent(v) {
  var t = String(v === null || v === undefined ? "" : v).trim().toLowerCase();
  if (!t) return false;
  return !/^(none|nil|no|absent|neg|negative|-ve|not\s+(present|seen|detected))\b/.test(t);
}

/* Order of the non-letter acuities, worst first. Pure ordering — no logMAR
   value is assigned to them (the conventions for that differ). */
var VA_LOW_ORDER = [/^n\.?(p\.?l|l\.?p)/i, /^(p\.?l|l\.?p)/i, /^h\.?m/i, /^c\.?f/i];
function _vaRank(s, chart) {
  if (vaLogMAR(s, chart) !== null) return VA_LOW_ORDER.length;
  var t = String(s === null || s === undefined ? "" : s).trim();
  for (var i = 0; i < VA_LOW_ORDER.length; i++) if (VA_LOW_ORDER[i].test(t)) return i;
  return -1;   /* unrecognised */
}
/* Is acuity `a` strictly better than acuity `b`? False whenever either
   cannot be placed — never a guess. */
function vaBetter(a, b, chart) {
  var ra = _vaRank(a, chart), rb = _vaRank(b, chart);
  if (ra < 0 || rb < 0) return false;
  if (ra !== rb) return ra > rb;
  if (ra < VA_LOW_ORDER.length) return false;          /* same low-vision category */
  return vaLogMAR(a, chart) < vaLogMAR(b, chart) - 1e-9;
}


/* ── STAGE 2: CHIEF-COMPLAINT FREE TEXT → TOKENS ───────────────── */

/* Remove negated phrases before token extraction, so "denies pain" or
   "no flashes" do not emit pain/flashes tokens.
   Strategy: split into clauses at punctuation and contrast conjunctions;
   inside each clause, drop everything from a negation marker to the end
   of the clause. Deliberately conservative — only the negated clause tail
   is dropped, so "no flashes, floaters since Monday" still emits floaters
   (over-alerting is safer than under-alerting for red flags). */
function stripNegatedPhrases(text) {
  var clauses = String(text).split(/[,;.!?]|\bbut\b|\bexcept\b|\bhowever\b/i);
  /* A hedge is not a denial. "Not sure if it's flashes or floaters", "no idea
     why I see flashes and floaters" and "not only floaters" dropped the very
     symptoms they mention, and with them the flashes + floaters red flag
     (measured, second full audit 2026-10-27). Doubt keeps the mention. */
  var NEG = /\b(no|not|denies|denied|denying|deny|without|never|nil)\b(?!\s+(?:quite\s+)?(?:sure|certain|only|just|idea)\b)/i;
  var kept = [];
  for (var i = 0; i < clauses.length; i++) {
    var clause = clauses[i];
    var m = clause.match(NEG);
    if (m) {
      /* keep any text before the negation marker, drop the rest */
      kept.push(clause.slice(0, m.index));
    } else {
      kept.push(clause);
    }
  }
  return kept.join(", ");
}

function parseComplaintText(text) {
  var t = [];

  /* Negation handling: strip "no X" / "denies X" phrases up front */
  text = stripNegatedPhrases(text);

  /* WHEN it started is not WHAT it is. "red eye since this morning" dates
     the onset; it is not morning blur, and "since last night" is not
     "worse in the evening". Onset phrases are removed ONLY for the
     time-of-day patterns below — everything else reads the full text. */
  var timeText = text.replace(/\b(?:since|from|started|began|begun|this|last|yesterday|tonight|overnight)\s+(?:this\s+|last\s+|the\s+)?(?:morning|evening|night)s?\b/gi, " ");

  /* Every pattern is anchored at the START of a word (\b). The parser used
     to match substrings, and measured against 38 ordinary complaints it
     produced 21 false tokens: "routine eye tesTING" → burning (sting),
     "eyelid twITCHing" → itching, "KEYBOARD" → distance blur (board),
     "THOUSANDs" → grittiness (sand), "retinal TEAR" → watering,
     "near-sighted" → NEAR blur, "doesn't MATTER" → purulent discharge,
     "welder's FLASH burn" → photopsia. The exclusions below are the
     specific readings those phrases showed to be wrong. */

  /* Vision */
  if (/\bblur|\bfuzzy|\bhaz[ey]/i.test(text))                                 t.push("blur");
  if (/\bdistance\b|\bfar away\b|\b(?:black|white)?board\b|\bdriving\b/i.test(text)) t.push("distance_blur");
  if (/\bnear\b(?![-\s]?sight)|\breading\b|(?<!(?:can'?t|cannot|can not|unable to|not able to|won'?t|doesn'?t|does not|don'?t|not)\s+(?:fully\s+)?)\bclose\b(?!\s+(?:(?:my|his|her|their|both|one|the)\s+)?(?:(?:right|left|other|affected|bad)\s+)?(?:eyes?|eyelids?|lids?|them)\b)|\b(?:smart|cell|i)?phones?\b|\bbooks?\b/i.test(text)) t.push("near_blur");
  if (/\bdouble\b(?![-\s]?check)|\btwo of\b/i.test(text))                    t.push("diplopia");
  if (/\bstrain|\bfatigue|\btired\s+eyes?\b|\beyes?\s+(?:feel\s+|are\s+|get\s+|getting\s+)?tired\b/i.test(text)) t.push("asthenopia");
  if (/\bfluctuat|\bcomes and goes\b|\bvariable\b/i.test(text))              t.push("fluctuating_blur");
  /* Reduced vision in plain words (v1.14.1): "reduced vision" and "can't see
     properly" emitted nothing, so a typed complaint lost its main symptom. */
  if (/\b(?:reduced|decreased|diminished|poor|low|weak|dim|dimness of|loss of|diminution of|diminishion of|decrease in|reduction (?:in|of)|drop in|fall in)\s+(?:vision|sight|eyesight|eye\s?sight)\b|\b(?:cannot|can ?not|unable to|not able to) see (?:well|clearly|properly)\b|(?<!(?:side|peripheral)\s)\b(?:vision|sight|eyesight)\s+(?:is\s+|has\s+(?:been\s+)?|got\s+|getting\s+|keeps\s+)?(?:\w+ly\s+)?(?:reduced|reducing|decreased|decreasing|diminished|diminishing|poor|low|weak|dim|dimming|gone down|going down|getting worse|worsening|deteriorating|dropping|less)\b|\bnot seeing (?:well|clearly|properly)\b|\bcan'?t see (?:well|clearly|properly)\b/i.test(text)) t.push("reduced_vision");

  /* Pain */
  /* (?!less) keeps "painless" from emitting pain; a HEADache is not eye pain */
  if (/\bpain(?!less)|\bsore\b|(?<!head)ache\b|\baching\b|\bhurt/i.test(text)) t.push("pain");
  if (/\bburn|\bsting/i.test(text))                                            t.push("burning");
  if (/\bdry\b|\bdryness\b|\bdried\b/i.test(text))                             t.push("dryness");
  if (/\bitch/i.test(text))                                                    t.push("itching_dominant");
  /* \bred\b avoids matching "reduced" */
  /* A red patch or blood spot on the white of the eye is its own complaint
     (a subconjunctival haemorrhage), not a red eye (step 3, v1.19.108). */
  var RED_PATCH = /\b(?:red|blood(?:y)?)\s+(?:patch|spot|blotch|clot|stain)(?:es|s)?\b(?![^.,;]{0,15}\b(?:eye)?lids?\b)|\bblood\s+(?:in|on)\s+(?:the\s+)?white\b|\bsubconj/gi;
  if (RED_PATCH.test(text)) t.push("red_patch");
  if (/\bred\b|\bredness\b|\bbloodshot\b|\bpink\b/i.test(text.replace(RED_PATCH, " ")))               t.push("redness");
  if (/\bgrit|\bsand(?:y|like)?\b|\bsand-like\b|\bscratchy\b|\bscratchiness\b|\bfeels?\s+scratch/i.test(text)) t.push("grittiness");
  if (/\bforeign body\b|\bsomething in\b/i.test(text))                         t.push("foreign_body_sensation");

  /* Light */
  if (/\blight sensitiv|\bphotophob|\bbright lights?\b/i.test(text))           t.push("photophobia");

  /* Retinal — a welder's / arc flash, a flash burn and a hot flash are not
     photopsia, and "flashes + floaters" raises an urgent banner. */
  if (/(?<!(?:welder'?s?|welding|arc|camera|hot)[\s-])\bflash(?:es|ing|y)?\b(?![\s-]*burns?\b)/i.test(text)) t.push("flashes");
  if (/\bfloater|\bspots\b|\bcobweb|\bthreads?\b/i.test(text))                 t.push("floaters");
  if (/\bshadows?\b(?!\s+image)|\bcurtain|\bveil\b/i.test(text))               t.push("field_loss");
  if (/\bmissing\b.*\bvision|\bpart\b.*\bgone\b/i.test(text))                   t.push("field_loss");

  /* Neuro */
  if (/\bcolou?r.*\bchange|\bfaded\b|\bdull colou?r/i.test(text))              t.push("color_vision_loss");
  if (/\bpain.*\bmov|\bhurts?.*\blook|\bmov\w*.*\bpain/i.test(text))           t.push("pain_eye_movement");

  /* Distortion */
  if (/\bdistort|\bwavy\b|\bbent lines?\b|\bmetamorphop/i.test(text))          t.push("distortion");
  if (/\bghost|\bshadow image/i.test(text))                                   t.push("ghosting");

  /* Temporal */
  if (/\bsudden/i.test(text))                                                  t.push("sudden_onset");
  if (/\bgradual|\bslowly\b/i.test(text))                                      t.push("gradual_onset");
  if (/\bmornings?\b/i.test(timeText))                                         t.push("morning_blur");
  if (/\bevenings?\b|\bend of (?:the )?day\b|\bnights?\b(?!\s*(?:blind|vision))/i.test(timeText)) t.push("worse_evening");
  if (/\bworse\b.*\bscreens?\b|\bcomputers?\b|\blaptops?\b|\b(?:smart|cell|i)?phones?\b/i.test(text)) t.push("screen_use_exacerbation");

  /* Additional */
  if (/\bglare|\bdazzl/i.test(text))                                           t.push("glare");
  if (/\bhal(?:o|oe)s?\b|\brings?\b.*\blights?\b/i.test(text))                 t.push("halos");
  /* Nausea and vomiting go with an acute angle closure (v1.14.1). */
  if (/\bvomit|\bnause|\bthrowing up\b|\bthrew up\b/i.test(text))            t.push("vomiting");
  if (/\bheadaches?\b|\bhead\b.*\bpain/i.test(text))                           t.push("headache");
  /* a retinal TEAR is a break, not tears */
  if (/\bwater(?:y|ing|s)?\b|(?<!retinal\s)(?<!retina\s)\btear(?:s|ing|y)?\b(?!\s+(?:in|of)\s+(?:the\s+)?retina)|\blacrim/i.test(text)) t.push("watering");
  /* "matter" / "mattering" is how many patients say discharge — but not in
     "doesn't matter", "no matter", "what's the matter" or "a matter of". */
  /* Stringy or mucoid discharge is the allergic kind, not pus (v1.14.1):
     "stringy discharge" used to emit purulent_discharge. A discharge word is
     read as pus only when nothing calls it stringy or mucoid, or when pus,
     yellow or green is said as well. */
  var stringy = /\bstring(?:y|s)?\b|\bropy\b|\bmucoid\b|\bmucous\b|\bmucus\b/i.test(text);
  if (stringy) t.push("stringy_mucus");
  if (/\bpus\b|\bgunk|\bmattering\b|(?<!(?:no|doesn't|does not|don't|do not|what's|what is|the|a)\s)\bmatter\b(?!\s+(?:of|to|what|which|how|much)\b)/i.test(text) ||
      (/\bdischarg/i.test(text) && (!stringy || /\b(?:yellow|green|thick)\w*\s+(?:\w+\s+)?discharg/i.test(text)))) t.push("purulent_discharge");
  if (/\bcrust|\bstuck\b.*\bmorning|\bstuck\s+(?:shut|together)|\bglued\b/i.test(text)) t.push("lid_crusting");
  /* A drooping face is a facial palsy, not a drooping lid; "can't close my
     eye" is the eye not closing, not near work (step 3, v1.19.108). */
  var faceDroop = /\b(?:face|facial|mouth|cheek)\b[^.,;]{0,20}\bdroop|\bdroop\w*\s+(?:of\s+)?(?:the\s+|my\s+)?(?:face|mouth|cheek)|\bfacial\s+(?:palsy|paralysis|weakness)|\bbell'?s\s+palsy|\b(?:face|one side of (?:the |my )?face)\s+(?:is\s+|feels\s+)?(?:weak|paraly)/i.test(text);
  if (faceDroop) t.push("facial_weakness");
  if (/\bptosis/i.test(text) || (/\bdroop/i.test(text) && (!faceDroop || /\b(?:eye)?lids?\b/i.test(text)))) t.push("ptosis");
  if (/\b(?:can'?t|cannot|can not|unable to|not able to|won'?t|doesn'?t|does not|don'?t|not)\s+(?:fully\s+|completely\s+)?close\b[^.,;]{0,25}\b(?:eyes?|eyelids?|lids?)\b|\b(?:eyes?|eyelids?|lids?)\s+(?:won'?t|doesn'?t|does not|do not|don'?t|not)\s+(?:fully\s+|completely\s+)?close\b|\blagophthalm/i.test(text)) t.push("lagophthalmos");
  /* Brief loss of sight: "vision blacks out", "goes dark for a few seconds". */
  if (/\b(?:vision|sight|eyes?|everything)\s+(?:goes|went|going|turns|turned|gets|got|keeps going)\s+(?:dark|black|grey|gray|blank)\b|\b(?:vision|sight|eyes?)\b[^.,;]{0,15}\b(?:black|grey|gray)(?:s|ing|ed)?\s+out\b|\b(?:black|grey|gray)(?:s|ing|ed)?\s+out\b[^.,;]{0,15}\b(?:vision|sight)\b|\b(?:temporary|transient|brief)\s+(?:loss|blackout|dimming)\s+of\s+(?:vision|sight)\b|\bamaurosis/i.test(text)) t.push("transient_vision_loss");
  /* A one-sided rash on the forehead, scalp or nose (shingles). */
  if (/\bshingles\b|\bzoster\b|\b(?:rash|blisters?|vesicles?|eruption)\b[^.,;]{0,30}\b(?:forehead|scalp|nose|temple|eyebrow|brow)\b|\b(?:forehead|scalp|temple)\b[^.,;]{0,20}\b(?:rash|blisters?|vesicles?)\b/i.test(text)) t.push("dermatomal_rash");
  if (/\b(?:severe|terrible|intense|excruciating|unbearable|very bad|extreme)\s+(?:eye\s+)?pain\b|\bpain\b[^.,;]{0,12}\b(?:is\s+)?(?:severe|unbearable|excruciating)\b/i.test(text)) t.push("pain_severe");
  /* Side vision, an injury, a chemical, closing one eye (step 3). */
  if (/\b(?:side|peripheral)\s+vision\b|\bbump(?:s|ing)?\s+into\b/i.test(text))   t.push("peripheral_field_loss");
  if (/\binjur|\btrauma\b|\b(?:hit|struck|poked|punched)\b[^.,;]{0,25}\beye|\beye\b[^.,;]{0,25}\b(?:hit|struck|poked|punched)\b|\b(?:ball|stick|stone|cracker|firework)\b[^.,;]{0,20}\b(?:in|into|on|hit)\b[^.,;]{0,10}\beye/i.test(text))
    t.push(/\b(?:years?|long)\s+ago\b|\bold\s+injur|\bas a child\b|\bchildhood\b/i.test(text) ? "trauma_history" : "recent_eye_trauma");
  if (/\bchemicals?\b|\bacid\b|\balkali|\bbleach\b|\bcement\b|\bchuna\b|\blime\b(?!\s+juice)/i.test(text))   t.push("chemical_splash");
  if (/\b(?:clos|shut)\w*\s+one\s+eye\b/i.test(text))                              t.push("closing_one_eye");
  /* "My glasses / power / number keeps changing": vision getting worse. */
  if (/\b(?:glasses|specs|spectacles|power|prescription|number)\b[^.,;]{0,20}\bkeeps?\s+(?:on\s+)?chang|\bfrequent(?:ly)?\s+chang\w*\s+(?:of\s+)?(?:my\s+)?(?:glasses|specs|power|prescription|number)|\b(?:glasses|specs|power|prescription|number)\b[^.,;]{0,15}\bchang\w*\s+(?:often|frequently|every)/i.test(text)) t.push("progressive_blur");
  if (/\bnight\b.*\bvision|\bdark\b.*\bsee|\bnight[\s-]?blind/i.test(text))    t.push("night_blindness");

  return t;
}


/* ═══════════════════════════════════════════════════════════════ */
/* WORDS THAT NAME A KB FINDING (step 3, v1.19.108)                 */
/*                                                                  */
/* Two findings the knowledge base asks for were never produced by  */
/* anything a clinician enters: "gradual blur" (Nuclear Sclerotic    */
/* Cataract's required finding) and "blur after cataract surgery"    */
/* (Posterior Capsular Opacification's). They are readings of what   */
/* was entered, not new evidence: each is a token only, never a      */
/* recorded fact of its own.                                         */
/* ═══════════════════════════════════════════════════════════════ */
/* Gradual blur read from blur and its onset alone says nothing about the
   lens: refractive error is likelier until refraction, pinhole and the lens
   are checked. A condition whose required finding is only this reading
   starts low, like a route from the complaint alone (engine-evidence.js). */
var WORD_FROM_BLUR = [];
var WORD_BLUR = ["blur", "reduced_vision", "distance_blur", "vision_hazy", "progressive_blur", "progressive_vision_loss", "reduced_contrast"];
var WORD_GRADUAL = ["gradual_onset", "progressive", "progressive_blur", "progressive_vision_loss"];
function engineWordTokens(tokens, facts, V) {
  /* engineReadingTokens (which clears the list) runs only with an acuity
     block; without one nothing this run came from a reading. */
  if (!V || !V.va) READINGS_ACU = [];
  WORD_FROM_BLUR = [];
  READINGS_ACU = READINGS_ACU.filter(function (t) { return t !== "gradual_blur" && t !== "post_cataract_surgery_blur"; });
  if (!Array.isArray(tokens)) return;
  var has = function (t) { return tokens.indexOf(t) >= 0; };
  /* Not added to the facts: the facts it reads are already there, and a
     reading must not turn a fact the scorer sets aside (reduced vision)
     into one a condition has to explain. */
  /* Like an acuity reading, a word reading never pushes an urgent row off
     the list (readingsDifferential runs the list once without it). */
  function derive(tok) { if (!has(tok)) { tokens.push(tok); if (READINGS_ACU.indexOf(tok) < 0) READINGS_ACU.push(tok); if (tok === "gradual_blur") WORD_FROM_BLUR = [tok]; } }
  var blur = WORD_BLUR.filter(has);
  /* Blur that came on gradually, or a progressive blur, is gradual blur. */
  if (blur.length && WORD_GRADUAL.some(has) && !has("sudden_onset") && !has("sudden_vision_loss")) derive("gradual_blur");
  /* Blur or glare in an eye that has had a cataract operation. */
  var hx = V && V.hxO ? String(V.hxO.surgeries || "") + " " + String(V.hxO.notes || "") : "";
  var cc = V && V.cc ? String(V.cc) : "";
  var opBlur = blur.concat(has("glare") ? ["glare"] : []);
  if (opBlur.length && (/\b(?:cataract|phaco\w*|sics|ecce|iol|lens implant|pseudophak\w*)\b/i.test(hx) ||
      /\b(?:after|since|following)\s+(?:my\s+|the\s+)?(?:cataract|lens)\s+(?:operation|surgery|op)\b/i.test(cc))) derive("post_cataract_surgery_blur");
}

/* ═══════════════════════════════════════════════════════════════ */
/* MEASURED READINGS → FINDINGS (v1.19.103)                        */
/*                                                                  */
/* Most measured exam boxes never reached the diagnosis: a best-    */
/* corrected acuity of 6/60, a hypertropia, pupils compared in the  */
/* dark, a cataract operation in the history. This file reads them  */
/* through ONE table. Each row names the boxes it reads, the        */
/* finding (KB token) it gives and the cut-off it uses, so a new box */
/* is a new row, not new engine code.                               */
/*                                                                  */
/* Rules of the table:                                              */
/*  - a cut-off is always clinThreshold(id): it is listed in          */
/*    knowledge/clinical-thresholds.js with its proposed source, and */
/*    a row whose cut-off still waits for the founder's sign-off      */
/*    carries `awaits` and runs only when READINGS_AWAITING_ON is     */
/*    true (a test copy). Rows with no new cut-off run now.           */
/*  - a part marked not done gives nothing. A part marked unreliable  */
/*    still gives an ABNORMAL finding (an unreliable 6/60 is still    */
/*    poor vision), never a normal one.                               */
/*  - an acuity box says how much vision there is, not how fast it    */
/*    went: sudden or gradual loss still comes from the history.      */
/*  - best-corrected acuity (or pinhole, when no best-corrected is    */
/*    recorded) is what says disease. Poor unaided vision alone gives */
/*    no finding; it asks for the best-corrected acuity instead.      */
/* ═══════════════════════════════════════════════════════════════ */

/* Rows that wait for a cut-off sign-off run only on a test copy until
   the founder approves them. */
var READINGS_AWAITING_ON = true;

function _rdNotDone(V, step) {
  return !!(V && V.sectionStatus && V.sectionStatus[step] && V.sectionStatus[step].state === "not_done");
}
function _rdTxt(v) { return String(v === null || v === undefined ? "" : v).trim(); }
/* A free-text box that says something, not "none", "nil", "no", "-". */
function _rdSays(v) {
  var t = _rdTxt(v).toLowerCase();
  if (/^[-—.\s]*$/.test(t)) return false;
  return !!t && !/^(none|nil|no|nad|n\/a|na|-+|—|not applicable|no history|nothing)\b\.?$/.test(t) && !/^(none|nil|no)\b/.test(t);
}

/* Best acuity an eye has that says disease: best-corrected, else pinhole.
   Returns { logmar, rank, low } or null. rank follows _vaRank (0 NPL …
   3 CF, 4 a letter acuity). */
function readingBestVA(V, eye) {
  if (!V || !V.va) return null;
  var chart = V.va.chart;
  var cands = [V.va[eye + "_bva"], V.va[eye + "_ph"]];
  for (var i = 0; i < cands.length; i++) {
    var s = cands[i];
    if (!_rdTxt(s)) continue;
    var r = typeof _vaRank === "function" ? _vaRank(s, chart) : -1;
    if (r < 0) continue;
    var lm = r === VA_LOW_ORDER.length ? Math.round(vaLogMAR(s, chart) * 100) / 100 : null;   /* to the chart's 0.01 step: 6/12 is 0.30, not 0.301 */
    return { logmar: lm, rank: r, low: r < VA_LOW_ORDER.length, from: i === 0 ? "best-corrected" : "pinhole", text: _rdTxt(s) };
  }
  return null;
}
/* Is this acuity worse than a logMAR cut-off? CF, HM, PL and NPL are worse
   than any letter cut-off. */
function _rdWorse(va, cut) { return !!va && (va.low || (va.logmar !== null && va.logmar > cut + 1e-9)); }

/* The acuity cut-off for this patient's age (children have their own). */
function readingVACutoff(P) {
  var age = typeof engineAgeYears === "function" ? engineAgeYears(P) : null;
  if (age !== null && age < 3) return null;              /* no letter norm under 3 */
  if (age !== null && age < 4) return clinThreshold("va_reduced_age3", 0.4);
  return clinThreshold("va_reduced", 0.3);
}

/* Horizontal or vertical manifest deviation written in a cover-test box. */
var _RD_TROPIA = /\b(eso|exo|hyper|hypo)?tropia\b|\b(x\s?\(t\)|xt|et|e\s?\(t\)|ht|hypo\s?t|r\s?ht|l\s?ht)\b/i;
var _RD_VERTICAL = /\b(hyper|hypo)(tropia|phoria)?\b|\b(r|l)?\s?h\s?t\b|\bvertical\b/i;

var READING_RULES = [
  { id: "va_reduced", step: "va", awaits: "va_reduced",
    what: "Best-corrected (or pinhole) acuity worse than the age cut-off in either eye gives reduced vision",
    run: function (V, P, add) {
      var cut = readingVACutoff(P); if (cut === null) return;
      if (_rdWorse(readingBestVA(V, "od"), cut) || _rdWorse(readingBestVA(V, "os"), cut)) add("reduced_vision");
    } },
  { id: "va_unequal", step: "va", awaits: "va_interocular",
    what: "Best acuities two lines or more apart give unequal vision",
    run: function (V, P, add) {
      var a = readingBestVA(V, "od"), b = readingBestVA(V, "os");
      if (!a || !b) return;
      if (a.low !== b.low) { add("unequal_vision"); return; }
      if (a.low) { if (a.rank !== b.rank) add("unequal_vision"); return; }
      if (Math.abs(a.logmar - b.logmar) >= clinThreshold("va_interocular", 0.2) - 1e-9) add("unequal_vision");
    } },
  { id: "tropia", step: "bv",
    what: "A manifest deviation (tropia) written in the cover test gives a manifest squint; a vertical one also a vertical drift",
    run: function (V, P, add) {
      if (!V.bv) return;
      var boxes = [V.bv.ct_d, V.bv.ct_n, V.bv.ct_type_d, V.bv.ct_type_n].map(_rdTxt);
      var t = boxes.join(" ");
      if (!t || /\bortho/i.test(t) && !_RD_TROPIA.test(t.replace(/ortho\w*/gi, ""))) return;
      if (_RD_TROPIA.test(t)) add("manifest_squint");
      if (_RD_VERTICAL.test([V.bv.ct_d, V.bv.ct_n].map(_rdTxt).join(" ")) && _RD_TROPIA.test(t)) add("vertical_eye_drift");
    } },
  { id: "anisocoria_dark", step: "pupil",
    what: "Pupils measured in the dark: a difference at the anisocoria cut-off gives anisocoria (the light sizes are read in js/engine.js)",
    run: function (V, P, add) {
      if (!V.pupil) return;
      var l = [engineMeasured(V.pupil.od_l), engineMeasured(V.pupil.os_l)], d = [engineMeasured(V.pupil.od_dk), engineMeasured(V.pupil.os_dk)];
      if (d[0] === null || d[1] === null) return;
      var dd = Math.abs(d[0] - d[1]), min = clinThreshold("anisocoria_min", 1);
      if (dd >= min) add("anisocoria");
    } },
  { id: "eye_surgery", step: "hx_ocular",
    what: "An eye operation written in the ocular history gives previous eye surgery",
    run: function (V, P, add) { if (V.hxO && _rdSays(V.hxO.surgeries)) add("post_surgery"); } }
];

/* Called by collectTokens (js/engine.js). */
var READINGS_ACU = [];     /* tokens this record's acuity rows added   */
var READINGS_KEEP = null;  /* urgent rows the acuity must not push off */
var READINGS_PROTECT = null; /* their banners too, until the next run   */
function engineReadingTokens(V, P, add) {
  READINGS_ACU = [];
  if (!V) return;
  READING_RULES.forEach(function (r) {
    if (r.awaits && !READINGS_AWAITING_ON) return;
    if (_rdNotDone(V, r.step)) return;
    var put = r.awaits ? function (t) { if (READINGS_ACU.indexOf(t) < 0) READINGS_ACU.push(t); add(t); } : add;
    try { r.run(V, P, put); } catch (e) { /* a box it cannot read gives nothing */ }
  });
}

/* An acuity reading must never take an urgent condition off the list.
   The differential is built once without the acuity findings; every urgent
   core condition shown there stays shown after them (as extra rows below
   the eight, displacing nothing), unless the acuity finding is in that
   condition's own contraindications. Called by _runDiagnosticEngine. */
function readingsDifferential(tokens) {
  READINGS_KEEP = null; READINGS_PROTECT = null;
  var fx = tokens._facts || null;   /* a finding another box also gave stays in */
  var acu = READINGS_ACU.filter(function (t) { return tokens.indexOf(t) >= 0 && (!fx || fx.filter(function (x) { return x.indexOf(t) >= 0; }).length <= 1); });
  if (!acu.length) return _engineDifferential(tokens);
  var keep = null;
  try {
    var t0 = tokens.filter(function (t) { return acu.indexOf(t) < 0; }), f = tokens._facts;
    if (f) Object.defineProperty(t0, "_facts", { value: f.map(function (x) { return x.filter(function (t) { return acu.indexOf(t) < 0; }); }).filter(function (x) { return x.length; }), enumerable: false });
    var base = _engineDifferential(t0);
    keep = {};
    base.mergedShown.forEach(function (r) {
      if (!r.urgent || r._overlay || base.results.indexOf(r) < 0) return;
      var c = (typeof KNOWLEDGE_ALL !== "undefined" ? KNOWLEDGE_ALL : []).filter(function (k) { return k.name === r.name; })[0];
      var con = ((c && c.con) || []).map(function (t) { return typeof canonicalToken === "function" ? canonicalToken(t) : t; });
      if (!acu.some(function (t) { return con.indexOf(t) >= 0; })) keep[r.name] = true;
    });
  } catch (e) { keep = null; }
  READINGS_KEEP = keep; READINGS_PROTECT = keep;
  try { return _engineDifferential(tokens); } finally { READINGS_KEEP = null; }
}
function readingsKeptRows(results, shown) {
  var have = {}; shown.forEach(function (r) { have[r.name] = true; });
  /* A row from the complaint alone starts low, so it never takes the place
     of an urgent row: each such row shown lets one urgent row that it moved
     past the eighth place stay on, below the eight (step 3). */
  var fromC = shown.filter(function (r) { return r._scoreDetail && r._scoreDetail.fromComplaint; }).length;
  var floor = typeof DX_FLOOR === "number" ? DX_FLOOR : 0.15;
  var kept = fromC ? results.filter(function (r) { return r.urgent && !have[r.name] && r.score >= floor && !(r._scoreDetail && r._scoreDetail.fromComplaint); }).slice(0, fromC) : [];
  kept.forEach(function (r) { have[r.name] = true; });
  var all = READINGS_KEEP ? kept.concat(results.filter(function (r) { return READINGS_KEEP[r.name] && !have[r.name]; })) : kept;
  all.forEach(function (r) { r._keptBelow = true; });   /* shown below the eight */
  return all;
}

/* Next tests that only a reading can ask for. Called by computeNudges. */
/* ═══════════════════════════════════════════════════════════════ */
/* THE NEXT TEST FROM THE COMPLAINT (step 3, v1.19.108)             */
/*                                                                  */
/* Many common conditions are found by looking, not from the story: */
/* a pterygium, an entropion, open-angle glaucoma, a vein occlusion. */
/* No complaint should list them, but the complaint and the age      */
/* should send the clinician to the test that finds them. Each row   */
/* fires only while that step is not yet recorded. Ages come from    */
/* the existing age tokens; no new cut-off is used.                  */
/* ═══════════════════════════════════════════════════════════════ */
function complaintNudges(V, tokens) {
  if (!V || !Array.isArray(tokens)) return [];
  var has = function (t) { return tokens.indexOf(t) >= 0; };
  var any = function (l) { return l.some(has); };
  var done = {};
  (V.completed || []).forEach(function (st) { if (typeof normalReadingTrusted !== "function" || normalReadingTrusted(V, st)) done[st] = true; });
  var out = [];
  function add(when, step, m, t, urgent) { if (when && !done[step]) out.push({ m: m, t: t || step, urgent: urgent === true, lead: urgent === "lead" }); }
  var older = has("age_over_40"), young = has("under_40_age") || has("paediatric_age");
  /* Same-day matters first. */
  add(has("headache") && any(["vomiting", "transient_vision_loss", "diplopia", "bilateral_transient_dimming"]), "fundus",
    "Headache with vomiting, double vision or brief blackouts of vision: look at both optic discs today; swollen discs need same-day referral", "fundus", true);
  add(has("facial_weakness"), "neuro",
    "Facial weakness: check whether the forehead moves (a spared forehead points to a stroke, which needs emergency referral), whether the eye closes fully, and stain the cornea", "neuro", true);
  add(any(["recent_eye_trauma", "high_speed_particle"]), "slit_lamp",
    "After an injury: look for an open wound before pressing on the eye, then at the slit lamp look for blood in the front chamber (hyphema) and measure the pressure", "slit_lamp", true);
  /* The test that finds the condition. */
  add(has("dermatomal_rash"), "slit_lamp",
    "Rash on the forehead or scalp: stain the cornea with fluorescein, test corneal sensation and look at the tip of the nose (Hutchinson sign)");
  add(has("post_cataract_surgery_blur"), "slit_lamp",
    "Blur after cataract surgery: look at the lens implant and the posterior capsule through a dilated pupil");
  add(has("gradual_blur") && !done.slit_lamp, "refraction",
    "Gradual blur: check the pinhole acuity and refract first (refractive blur improves with a pinhole), then look at the lens through a dilated pupil", "refraction", "lead");
  add(older && has("glare") && !has("gradual_blur"), "slit_lamp",
    "Glare: look at the lens through a dilated pupil (nuclear, cortical and posterior subcapsular opacity)");
  add(any(["foreign_body_sensation", "grittiness", "irritation", "chronic_irritation", "watering", "burning", "dryness", "chronic_redness"]), "slit_lamp",
    "Irritation, watering or a gritty feeling: at the slit lamp check the lash direction, whether a lid turns in or out, the lid margins and meibomian glands, and evert the upper lid; look at the conjunctiva for a pinguecula or pterygium");
  add(any(["ptosis", "excess_lid_skin"]), "pupil",
    "Drooping lid: measure the lid height, look for excess upper-lid skin, and check the pupils and eye movements (with a large pupil or limited movement, refer the same day)");
  add(has("halos"), "gonioscopy",
    "Haloes around lights: check how deep the angle is (van Herick, then gonioscopy), measure the pressure, and look at the cornea and lens");
  add(any(["peripheral_field_loss", "tunnel_vision", "field_loss"]), "investigations",
    "Loss of side vision: visual field test, eye pressure and both optic discs");
  add(any(["reduced_vision", "blur", "distortion", "central_blur", "sudden_vision_loss", "vision_hazy"]) && (has("age_over_50") || has("hypertension_history") || has("diabetes_history")), "fundus",
    "Reduced vision or distortion " + (has("diabetes_history") ? "with diabetes" : has("hypertension_history") ? "with high blood pressure" : "at this age") + ": examine the dilated fundus, the macula and the retinal veins and arteries");
  add(has("hypertension_history") && !any(["reduced_vision", "blur", "distortion"]), "fundus",
    "High blood pressure recorded: look at the retinal vessels (narrowed arteries, crossing changes, haemorrhages)");
  add(young && any(["progressive_blur", "ghosting", "rapid_change"]), "refraction",
    "Changing glasses or ghosting in a young patient: retinoscopy (look for a scissors reflex) and keratometry or corneal topography");
  add(any(["unequal_vision", "suppression"]), "refraction",
    "Vision unequal between the eyes: measure each eye, refract both (cycloplegic in a child) and compare them");
  add(any(["near_strain", "headache_near", "eye_strain", "difficulty_reading", "double_vision_near", "intermittent_diplopia"]) || (has("near_blur") && !older), "bv",
    "Strain or double vision at near: cover test at distance and near, near point of convergence and accommodation");
  /* What the patient sees but only the exam can name (typed words only). */
  var cc = String(V.cc || "").toLowerCase();
  add(/\b(?:eye)?lash(?:es)?\b[^.,;]{0,20}\b(?:pok|rub|touch|prick|scratch|grow\w*\s+in|turn\w*\s+in)|\bingrow\w*\s+lash/.test(cc), "slit_lamp",
    "Lashes touching the eye: check the lash direction and whether the lid turns in (entropion), and stain the cornea");
  add(/\b(?:growth|flesh|fleshy|skin|membrane|layer|lump|swelling)\b[^.,;]{0,20}\b(?:on|over|in)\b[^.,;]{0,12}\b(?:eye|white|cornea|black part)\b/.test(cc), "slit_lamp",
    "A growth on the eye: at the slit lamp look at the conjunctiva and the edge of the cornea (pinguecula, pterygium, or a raised or pigmented lesion that needs referral)");
  add(/\byellow\w*\b[^.,;]{0,20}\b(?:patch|plaque|spot|lump|mark)\w*\b[^.,;]{0,20}\b(?:eye)?lids?\b|\bxanthelasma/.test(cc), "slit_lamp",
    "Yellow patches on the lids: look at the lids for xanthelasma and suggest a blood cholesterol test");
  /* Last: what the age or the family history asks for anyway. */
  add(older || has("family_history_glaucoma"), "iop",
    (has("family_history_glaucoma") ? "Family history of glaucoma" : "Age 40 or over") + ": measure the eye pressure and look at both optic discs (cup-to-disc ratio and rim), even with no symptoms");
  /* One row per step, in the order above. */
  var seen = {};
  return out.filter(function (n) { if (seen[n.t]) return false; seen[n.t] = true; return true; });
}

/* The general lines a specific next test may replace. */
var GENERAL_NUDGES = ["Slit lamp exam", "Slit lamp / tear film assessment", "Lens assessment (slit lamp)", "Measure IOP", "Perform gonioscopy",
  "Assess optic disc", "Dilated fundus exam", "Visual field and OCT RNFL", "BV assessment", "Cover test", "Assess binocular status (cover test, stereo)",
  "Neuro-ophthalmic assessment", "Check pupils / RAPD", "Complete refraction", "Consider cycloplegic refraction at this age"];
function readingNudges(nudges, V, P, tokens) {
  if (!V || !Array.isArray(nudges)) return nudges;
  var out = nudges.slice(), first = [];
  /* The next test from the complaint: a specific line replaces the general
     line for the same step ("Slit lamp exam"); same-day ones go first. */
  complaintNudges(V, tokens).forEach(function (n) {
    var i = -1, mine = false;
    for (var k = 0; k < out.length; k++) if (out[k] && out[k].t === n.t) { i = k; mine = GENERAL_NUDGES.indexOf(out[k].m) >= 0; break; }
    if (n.urgent) { if (i >= 0 && mine) out.splice(i, 1); first.push({ m: n.m, t: n.t, severe: true }); }
    else if (i >= 0) { if (mine) { out.splice(i, 1); if (n.lead) out.unshift({ m: n.m, t: n.t }); else out.splice(i, 0, { m: n.m, t: n.t }); } }   /* a specific line already there (steroids) stays */
    else if (n.lead) out.unshift({ m: n.m, t: n.t });
    else out.push({ m: n.m, t: n.t });
  });
  var has = function (t) { return out.some(function (n) { return n && n.t === t; }) || first.some(function (n) { return n.t === t; }); };
  /* Severe loss in an eye: what to do now, whatever else is entered. */
  if (READINGS_AWAITING_ON && V.va && !_rdNotDone(V, "va")) {
    var sev = clinThreshold("va_severe", 1.3), eyes = [];
    ["od", "os"].forEach(function (e) {
      var b = readingBestVA(V, e);
      var u = (!b && _rdTxt(V.va[e + "_un"])) ? { low: _vaRank(V.va[e + "_un"], V.va.chart) >= 0 && _vaRank(V.va[e + "_un"], V.va.chart) < VA_LOW_ORDER.length, logmar: Math.round(vaLogMAR(V.va[e + "_un"], V.va.chart) * 100) / 100 } : null;
      if (_rdWorse(b, sev) || (u && _rdWorse(u, sev))) eyes.push(e.toUpperCase());
    });
    if (eyes.length) first.push({ m: "Severe loss of vision (" + eyes.join(", ") + "): ask when it started, check the pupils for an RAPD and examine the dilated fundus", t: "pupil", severe: true });
    /* Reduced best-corrected vision: look for its cause, even with nothing else entered. */
    var cut = readingVACutoff(P), low = cut === null ? [] : ["od", "os"].filter(function (e) { return _rdWorse(readingBestVA(V, e), cut); }).map(function (e) { return e.toUpperCase(); });
    if (low.length && !eyes.length) first.push({ m: "Best-corrected vision reduced (" + low.join(", ") + "): look for the cause, the media at the slit lamp, the pupils for an RAPD and the dilated fundus", t: "slit_lamp" });
  }
  /* Poor unaided vision with no best-corrected or pinhole acuity. */
  if (V.va && !_rdNotDone(V, "va")) {
    var need = ["od", "os"].filter(function (e) {
      var u = _rdTxt(V.va[e + "_un"]); if (!u || readingBestVA(V, e)) return false;
      var r = _vaRank(u, V.va.chart); if (r < 0) return false;
      return r < VA_LOW_ORDER.length || vaLogMAR(u, V.va.chart) > 1e-9;
    });
    if (need.length && !has("va")) first.push({ m: "Unaided acuity below 6/6 (" + need.map(function (e) { return e.toUpperCase(); }).join(", ") + "): record the best-corrected or pinhole acuity, which tells refractive blur from disease", t: "va" });
  }
  /* Anisocoria: the next findings that tell its causes apart. */
  if (V.pupil && !_rdNotDone(V, "pupil")) {
    var L = [engineMeasured(V.pupil.od_l), engineMeasured(V.pupil.os_l)], D = [engineMeasured(V.pupil.od_dk), engineMeasured(V.pupil.os_dk)];
    var min = clinThreshold("anisocoria_min", 1);
    var aniso = (L[0] !== null && L[1] !== null && Math.abs(L[0] - L[1]) >= min) || (D[0] !== null && D[1] !== null && Math.abs(D[0] - D[1]) >= min);
    if (aniso) first.push({ m: (D[0] === null || D[1] === null ? "Unequal pupils: measure both in the dark too (larger difference in the dark points to Horner syndrome, in the light to a third nerve palsy or a tonic pupil), " : "Unequal pupils: ") + "check both lids for ptosis and the eye movements; a large pupil with ptosis or limited movement needs same-day referral", t: "pupil" });
  }
  /* A blurred disc margin: look for swelling before calling it normal. */
  if (V.fun) ["od", "os"].forEach(function (e) {
    if (V.fun[e] && /\b(blurr|indistinct|ill[- ]defined|swollen|elevated)/i.test(_rdTxt(V.fun[e].margin)) && !has("fundus"))
      first.push({ m: "Blurred disc margin " + e.toUpperCase() + ": look for disc swelling (elevation, hidden vessels, haemorrhages) and examine the other disc", t: "fundus" });
  });
  if (!first.length) return out;
  first.forEach(function (n) { out = out.filter(function (o) { return !(o && o.t === n.t && !n.severe); }); });
  return first.concat(out);
}
