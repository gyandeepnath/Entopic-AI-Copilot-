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
/* Phones type curly quotes: "can’t close" must read like "can't close".
   Run once before any pattern (step 3, v1.19.108). */
/* Contractions are written out too, so "doesn't have pain" meets the same
   denial as "does not have pain" (v1.19.109). "can't" becomes "cannot". */
var CONTRACTIONS = [[/\bcan'?t\b/gi, "cannot"], [/\bwon'?t\b/gi, "will not"], [/\b(do|does|did|is|are|was|were|has|have|had|would|could|should|must|need)n'?t\b/gi, "$1 not"], [/\bain'?t\b/gi, "is not"]];
function normaliseComplaintText(text) {
  var t = String(text === null || text === undefined ? "" : text).replace(/[\u2018\u2019\u201B\u02BC\u2032\u00B4\u0060]/g, "'").replace(/[\u201C\u201D\u201F\u2033]/g, '"').replace(/\u00A0/g, " ");
  for (var i = 0; i < CONTRACTIONS.length; i++) t = t.replace(CONTRACTIONS[i][0], CONTRACTIONS[i][1]);
  return t;
}

var NEG_HEDGE = "\\s+(?:quite\\s+)?(?:sure|certain|only|just|idea)\\b";
var NEG_CANNOT_DO = "(?:fully\\s+|completely\\s+|properly\\s+)?(?:close|shut|open|move|look|read|focus|bear|tolerate|stand|drive|blink|lift)\\b";
/* "see" followed by nothing, an eye, a distance or how well: loss of sight. */
var NEG_SEE_OK = "(?:\\s*$|\\s+(?:clearly|properly|well|anything|at all|far|near|distance|at a distance|from|with|out|in|through|the board|small|print|to|things|faces|people|much|very|too|since|after|for|today|now|suddenly|anymore|any more|in the dark|at night|on|of|my|the|right|left|one|both)\\b)";
function stripNegatedPhrases(text) {
  text = normaliseComplaintText(text);
  var clauses = String(text).split(/[,;.!?]|\bbut\b|\bexcept\b|\bhowever\b/i);
  /* A hedge is not a denial. "Not sure if it's flashes or floaters", "no idea
     why I see flashes and floaters" and "not only floaters" dropped the very
     symptoms they mention, and with them the flashes + floaters red flag
     (measured, second full audit 2026-10-27). Doubt keeps the mention. */
  /* What the eye cannot do is a symptom, not a denial: "does not close",
     "not able to open", "cannot see clearly", "cannot see from the right
     eye". But "cannot see flashes" denies flashes (v1.19.109). */
  var NEG = new RegExp("\\b(?:no|denies|denied|denying|deny|without|never|nil)\\b(?!" + NEG_HEDGE + ")" +
    "|\\bnot\\b(?!" + NEG_HEDGE + ")(?!\\s+(?:able\\s+to\\s+)?" + NEG_CANNOT_DO + ")(?!\\s+(?:able\\s+to\\s+)?see(?:ing)?\\b" + NEG_SEE_OK + ")" +
    "|\\b(?:cannot|unable\\s+to)\\b(?=\\s+(?:see|notice|feel|have|get)\\b)(?!\\s+see\\b" + NEG_SEE_OK + ")", "i");
  var kept = [];
  for (var i = 0; i < clauses.length; i++) {
    var clause = clauses[i];
    var m = clause.match(NEG);
    if (m) {
      /* Keep any text before the negation marker. A denial ends after the
         first thing it denies when that is history and a symptom follows with
         no "or" ("no h/o trauma sudden loss of vision", "never had surgery and
         severe eye pain"); a list of symptoms stays denied whole. */
      var after = clause.slice(m.index + m[0].length), keepAfter = "";
      var hx = after.match(/^\s*(?:any\s+)?(?:h\/o|history\s+of|had|known\s+case\s+of)?\s*(?:any\s+)?(?:\w+\s+)?/i);
      var ev = typeof EVENT_NOUN !== "undefined" && after.match(EVENT_NOUN);
      if (ev && ev.index <= (hx ? hx[0].length : 0) + 1 && /^\s*(?:any\s+)?(?:h\/o|history\s+of|had|known\s+case\s+of)\b|^\s*(?:any\s+)?(?:surgery|operation|trauma|injury|diabet\w*|hypertension)\b/i.test(after)) {
        var tail = after.slice(ev.index + ev[0].length);
        if (!/^\s*(?:or|nor)\b/i.test(tail) && _symTok(tail).length) keepAfter = tail.replace(/^\s*(?:and|with|but)\b/i, " ");
      } else if (_symTok(after).length) { var lead = after.match(/^\s*(?:(?:h\/o|hx\s+of|(?:past\s+|family\s+)?history\s+of|known\s+case\s+of|have|has|had|having|been|got|get|gets|any|complain(?:s|ing|ed)?\s+of|experienc\w*|notic\w*|feel\w*|see|seeing|suffer\w*(?:\s+from)?|a|an|the)\s+)*/i)[0].length;
        var cut = complaintReachForward(after.slice(lead), lead), head = after.slice(lead, cut);
        if (cut > lead && cut < after.length && head.trim() && !_symTok(head).length && !/\b(?:or|nor)\s*$/i.test(head)) keepAfter = after.slice(cut);
      }
      kept.push(clause.slice(0, m.index) + keepAfter);
      /* A comma list is one denial only if it ends in "or"/"nor" after a symptom ("no pain, redness or discharge"). */
      var j = i + 1, items = [];
      while (j < clauses.length && /^\s*(?:(?:or|nor|and|any)\s+)*[a-z']+(?:\s+[a-z']+)?\s*(?:(?:or|nor|and)\s+(?:any\s+)?[a-z']+(?:\s+[a-z']+)?\s*)?$/i.test(clauses[j]) && !/\b(?:today|now|since|yesterday|morning|days?|weeks?|hours?|sudden\w*|severe)\b/i.test(clauses[j])) { items.push(clauses[j]); j++; }
      if (items.length && /\b(?:or|nor)\b/i.test(items[items.length - 1]) && _symTok(after).length) { for (var q = 0; q < items.length; q++) kept.push(""); i = j - 1; }
    } else {
      kept.push(clause);
    }
  }
  return kept.join(", ");
}

/* WHOSE AND WHEN (v1.19.109). A relative's illness ("mother had facial
   droop") is not the patient's symptom, and an event years ago ("sudden
   vision loss 10 years ago") is history, not today's emergency, unless the
   same sentence says it is new, worse or today. Family clauses are left out;
   a past sentence keeps only what is not an emergency now. */
var COMPLAINT_FAMILY = /\b(?:mother|father|mom|mum|dad|brother|sister|son|daughter|grandmother|grandfather|grandma|grandpa|aunt|uncle|wife|husband|cousin|parents?|siblings?|family)\b/i;
var COMPLAINT_PAST = /\b(?:(?:\d+|a|an|one|two|three|four|five|six|seven|eight|nine|ten|few|a few|several|many|some)\s+)?(?:years?|months?|decades?)\s+(?:ago|back|before)\b|\bin\s+(?:19|20)\d\d\b|\blong\s+(?:ago|back)\b|\bas\s+a\s+(?:child|kid|baby|teenager)\b|\bin\s+(?:my\s+)?childhood\b|\bhistory\s+of\b|\bh\/o\b|\bin\s+the\s+past\b|\blast\s+year\b|\bpreviously\b/i;
var COMPLAINT_NOW = /\b(?:now|again|new|today|currently|presently|tonight|this\s+(?:morning|week|evening)|yesterday|last\s+night|since\s+(?:yesterday|morning|last\s+night)|worse\w*|worsen\w*|recurr\w*|back\s+again)\b/i;
var URGENT_NOW_TOKENS = ["sudden_vision_loss", "sudden_onset", "curtain_vision", "flashes", "transient_vision_loss", "bilateral_transient_dimming",
  "sudden_severe_headache", "facial_weakness", "chemical_splash", "recent_eye_trauma", "hyperpurulent_discharge", "pain_severe", "recent_eye_surgery", "acute"];
/* Past events, relatives, eye surgery and lost sight: js/engine-exclusions.js. */
function parseComplaintText(text, age, ref) {
  var current = [], past = [];
  _COMPLAINT_REF = ref;
  /* Sentences first (denials are stripped within each); then each past time
     keeps only its own event (js/engine-exclusions.js). A full stop in a
     number (6.5, 0.3) is kept. */
  /* A new line, and " - ", end a clause: complaints are often typed line by line. */
  normaliseComplaintText(text).toLowerCase().split(/[;!?\n\r]|\.(?!\d)|\bbut\b|\s[-\u2013\u2014]+\s/i).forEach(function (raw) {
    var sentence = stripNegatedPhrases(raw);
    if (!sentence.trim()) return;
    var split = complaintSplitPast(sentence, age);
    current.push(split.current); past = past.concat(split.past);
  });
  var t = parseComplaintClauses(current.join(". "));
  /* A past event gives history only: a symptom then is not a symptom now. */
  if (past.length) parseComplaintClauses(past.join(". ")).forEach(function (k) {
    if (/_history$|^post_surgery$|^contact_lens_use$/.test(k) && URGENT_NOW_TOKENS.indexOf(k) < 0 && t.indexOf(k) < 0) t.push(k === "contact_lens_use" ? "contact_lens_history" : k);
  });
  /* An injury in a past event is past trauma. */
  if (past.length && /\binjur|\btrauma\b|\bhit\b|\bstruck\b/i.test(past.join(" ")) && t.indexOf("trauma_history") < 0 && t.indexOf("recent_eye_trauma") < 0) t.push("trauma_history");
  return t;
}
var _COMPLAINT_REF;

function parseComplaintClauses(text) {
  var t = [];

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
  if (/\bnear\b(?![-\s]?sight)(?!\s+(?:my|the|his|her|their)\s+(?:\w+\s+)?(?:eyes?|face|head|nose))|\breading\b|(?<!(?:can'?t|cannot|can not|unable to|not able to|won'?t|doesn'?t|does not|don'?t|not)\s+(?:fully\s+)?)(?<!\b(?:eyes?|eyelids?|lids?)\s+)\bclose\b(?!\s+(?:normally|properly|fully|completely|well|ok|fine)\b)(?!\s+(?:(?:my|his|her|their|both|one|the)\s+)?(?:(?:right|left|other|affected|bad)\s+)?(?:eyes?|eyelids?|lids?|them)\b)|\b(?:smart|cell|i)?phones?\b|\bbooks?\b/i.test(text)) t.push("near_blur");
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
  var RED_PATCH = /\b(?:red|blood(?:y)?)\s+(?:patch|spot|blotch|clot|stain)(?:es|s)?\b(?![^.,;]{0,15}\b(?:eye)?lids?\b)|\bblood\s+(?:in|on|under)\s+(?:the\s+)?white\b|\bbleed\w*\s+(?:in|into|on|under)\s+(?:the\s+)?white\b|\bwhite\b[^.,;]{0,25}\bred\b[^.,;]{0,10}\b(?:one\s+)?(?:spot|patch|place|area|corner)\b|\bsubconj/gi;
  if (RED_PATCH.test(text)) t.push("red_patch");
  if (/\bred\b|\bredness\b|\bbloodshot\b|\bpink\b/i.test(text.replace(RED_PATCH, " ")))               t.push("redness");
  if (/\bgrit|\bsand(?:y|like)?\b|\bsand-like\b|\bscratchy\b|\bscratchiness\b|\bfeels?\s+scratch/i.test(text)) t.push("grittiness");
  if (/\bforeign body\b|\bsomething in\b/i.test(text))                         t.push("foreign_body_sensation");

  /* Light */
  if (/\blight sensitiv|\bphotophob|\bbright lights?\b/i.test(text))           t.push("photophobia");

  /* Retinal — a welder's / arc flash, a flash burn and a hot flash are not
     photopsia, and "flashes + floaters" raises an urgent banner. */
  if (/(?<!(?:welder'?s?|welding|arc|camera|hot)[\s-])\bflash(?:es|ing|y)?\b(?![\s-]*burns?\b)/i.test(text)) t.push("flashes");
  if (/\bfloater|\bspots\b(?!\s+(?:on|over)\s+(?:my\s+|the\s+|his\s+|her\s+)?(?:forehead|face|skin|eyelids?|lids?|nose|scalp|cheeks?|body|arms?|legs?))|\bcobweb|\bthreads?\b/i.test(text))                 t.push("floaters");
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
  var faceDroop = /\b(?:face|facial|mouth|cheek)\b[^.,;]{0,20}\bdroop|\bdroop\w*\s+(?:of\s+)?(?:the\s+|my\s+)?(?:face|mouth|cheek)|\bfacial\s+(?:palsy|paralysis|weakness)|\bbell'?s\s+palsy|\b(?:face|one side of (?:the |my )?face)\s+(?:is\s+|feels\s+)?(?:weak|paraly)|\bone side of (?:the |my |his |her )?face\b[^.,;]{0,15}\b(?:dropp|droop|fallen|fell|sagg|weak|paraly)|\bmouth\b[^.,;]{0,15}\b(?:gone|went|pulled|deviat|twist|slant)\w*|\bface\b[^.,;]{0,10}\b(?:crooked|twisted|deviated|lopsided)|\bhalf (?:of )?(?:my |the )?face\b[^.,;]{0,10}\b(?:weak|paraly|droop)/i.test(text);
  if (faceDroop) t.push("facial_weakness");
  if (/\bptosis/i.test(text) || (/\bdroop/i.test(text) && (!faceDroop || /\b(?:eye)?lids?\b/i.test(text)))) t.push("ptosis");
  if (/\b(?:can'?t|cannot|can not|unable to|not able to|won'?t|doesn'?t|does not|don'?t|not)\s+(?:fully\s+|completely\s+|properly\s+)?(?:close|shut)\b[^.,;]{0,25}\b(?:eyes?|eyelids?|lids?)\b|\b(?:eyes?|eyelids?|lids?)\s+(?:can'?t|cannot|can not|won'?t|will not|doesn'?t|does not|do not|don'?t|not)\s+(?:fully\s+|completely\s+|properly\s+)?(?:close|shut)\b|\beyes?\s+(?:stays?|remains?)\s+(?:half\s+|partly\s+)?open\b[^.,;]{0,20}\b(?:sleep|asleep|night|blink)|\blagophthalm/i.test(text)) t.push("lagophthalmos");
  /* Brief loss of sight: "vision blacks out", "goes dark for a few seconds". */
  if (/\b(?:vision|sight|eyes?|everything)\s+(?:goes|went|going|turns|turned|gets|got|keeps going)\s+(?:dark|black|grey|gray|blank)\b|\b(?:vision|sight|eyes?)\b[^.,;]{0,15}\b(?:black|grey|gray)(?:s|ing|ed)?\s+out\b|\b(?:black|grey|gray)(?:s|ing|ed)?\s+out\b[^.,;]{0,15}\b(?:vision|sight)\b|\b(?:temporary|transient|brief)\s+(?:loss|blackout|dimming)\s+of\s+(?:vision|sight)\b|\bamaurosis/i.test(text)) t.push("transient_vision_loss");
  /* A one-sided rash on the forehead, scalp or nose (shingles). */
  if (/\bshingles\b|\bzoster\b|\b(?:rash|blisters?|vesicles?|eruption)\b[^.,;]{0,30}\b(?:forehead|scalp|nose|temple|eyebrow|brow)\b|\b(?:forehead|scalp|temple)\b[^.,;]{0,20}\b(?:rash|blisters?|vesicles?)\b|\b(?:rash|blisters?)\b[^.,;]{0,30}\b(?:around|near)\s+(?:my\s+|the\s+)?eye\b[^.,;]{0,20}\bone side\b|\bpainful\s+(?:rash|blisters?)\b[^.,;]{0,20}\b(?:around|near)\s+(?:my\s+|the\s+)?eye|\bchicken ?pox\b[^.,;]{0,30}\b(?:forehead|scalp|face)\b|\b(?:forehead|scalp|face)\b[^.,;]{0,30}\bchicken ?pox/i.test(text)) t.push("dermatomal_rash");
  if (/\b(?:severe|terrible|intense|excruciating|unbearable|very bad|extreme)\s+(?:eye\s+)?pain\b|\bpain\b[^.,;]{0,12}\b(?:is\s+)?(?:severe|unbearable|excruciating)\b/i.test(text)) t.push("pain_severe");
  /* Side vision, an injury, a chemical, closing one eye (step 3). */
  if (/\b(?:side|peripheral)\s+vision\b|\bbump(?:s|ing)?\s+into\b|\b(?:can'?t|cannot|can not)\s+see\s+(?:things\s+)?(?:at|to|on)\s+(?:the\s+)?sides?\b|\btunnel vision\b/i.test(text))   t.push("peripheral_field_loss");
  if (/\btunnel vision\b/i.test(text)) t.push("tunnel_vision");
  if (/\binjur|\btrauma\b|\b(?:hit|struck|poked|punched)\b[^.,;]{0,25}\beye|\beye\b[^.,;]{0,25}\b(?:hit|struck|poked|punched)\b|\b(?:ball|stick|stone|cracker|firework)\b[^.,;]{0,20}\b(?:in|into|on|hit)\b[^.,;]{0,10}\beye|\bblow\s+(?:to|on|in)\s+(?:the\s+|my\s+)?eye|\b(?:slapped|kicked|elbowed|smacked|banged|bumped|whacked)\b[^.,;]{0,20}\beye|\b(?:cracker|firework|explosion|blast)\w*\b[^.,;]{0,25}\beye/i.test(text))
    t.push(/\b(?:years?|long)\s+ago\b|\bold\s+injur|\bas a child\b|\bchildhood\b/i.test(text) ? "trauma_history" : "recent_eye_trauma");
  var CHEM = "(?:chemicals?|acid|alkali\\w*|bleach|cement|chuna|lime(?!\\s+juice))";
  if (new RegExp("\\b" + CHEM + "\\b[^.,;]{0,30}\\b(?:eyes?|splash\\w*|fell|went|gone|got|thrown|sprayed|squirted)\\b|\\b(?:splash\\w*|fell|went|got|thrown|sprayed)\\b[^.,;]{0,20}\\b" + CHEM + "\\b", "i").test(text))   t.push("chemical_splash");
  if (/\b(?:clos|shut|screw)\w*\s+(?:up\s+)?one\s+eye\b|\bkeeps?\s+one\s+eye\s+(?:closed|shut)\b/i.test(text))   t.push("closing_one_eye");
  urgentPhraseTokens(text, t);
  /* An eye operation, and a contact lens wearer, in plain words (v1.19.109). */
  var op = eyeSurgeryInText(text, _COMPLAINT_REF);
  if (op.eye && t.indexOf("post_surgery") < 0) t.push("post_surgery");
  if (op.recent && t.indexOf("recent_eye_surgery") < 0) t.push("recent_eye_surgery");
  /* Lenses worn in the past are history, unless they came out in the last few days. */
  if (/\bcontact\s+lens(?:es)?\b|\bcontacts\b|\bwear(?:s|ing)?\s+lens(?:es)?\b|\blens\s+wearer\b|\b(?:slept|sleep\w*|nap\w*)\s+(?:with|in)\s+(?:my\s+|the\s+|his\s+|her\s+)?(?:contact\s+)?lens(?:es)?\b|\blens(?:es)?\s+(?:on|in)\b[^.,;]{0,12}\b(?:overnight|all night|sleep\w*)\b/i.test(text)) {
    var lensPast = /\b(?:used\s+to|previously|formerly|earlier|once)\s+(?:wear|use)\w*|\b(?:stopped|gave\s+up|quit|no\s+longer)\s+(?:wearing|using|wear|use)?\b|\bex-?\s*(?:lens|contact)/i.test(text) &&
      !/\b(?:stopped|gave\s+up|quit|removed|took\s+(?:them\s+)?out)\b[^.,;]{0,40}\b(?:yesterday|today|this\s+morning|last\s+night|(?:\d|an?|one|two|three|four|five|six|seven|few|couple of)\s+(?:days?|hours?)\s+(?:ago|back))\b/i.test(text);
    var lensTok = lensPast ? "contact_lens_history" : "contact_lens_use";
    if (t.indexOf(lensTok) < 0) t.push(lensTok);
  }
  if (/\b(?:cannot|unable to|not able to)\s+(?:bear|tolerate|stand)\s+(?:the\s+)?(?:light|sunlight|sun|brightness)|\blight\s+hurts\b/i.test(text) && t.indexOf("photophobia") < 0) t.push("photophobia");
  if (/\b(?:cannot|unable to|not able to)\s+read\b|\bdifficulty\s+(?:in\s+)?reading\b/i.test(text) && t.indexOf("near_blur") < 0) t.push("near_blur");
  /* "My glasses / power / number keeps changing": vision getting worse. */
  if (/\b(?:glasses|specs|spectacles|power|prescription|number)\b[^.,;]{0,20}\bkeeps?\s+(?:on\s+)?chang|\bfrequent(?:ly)?\s+chang\w*\s+(?:of\s+)?(?:my\s+)?(?:glasses|specs|power|prescription|number)|\b(?:glasses|specs|power|prescription|number)\b[^.,;]{0,15}\bchang\w*\s+(?:often|frequently|every)|\b(?:power|number|prescription|minus)\b[^.,;]{0,20}\b(?:keeps?\s+)?(?:increas|going up|goes up|go up|rising|rises)\w*|\bneed(?:s|ing)?\s+new\s+(?:glasses|specs|spectacles)\s+every\b/i.test(text)) t.push("progressive_blur");
  /* Long-standing in plain words; "worse", "sudden" or "today" says it is new again. */
  if (/\bfor\s+(?:the\s+)?(?:(?:last|past)\s+)?(?:\d+|a|one|two|three|four|five|six|seven|eight|nine|ten|few|several|many)?\s*(?:months?|years?)\b|\blong[\s-]?standing\b|\bsince\s+(?:childhood|birth|years|many years|\d{4})\b|\bsince\s+(?:i|he|she)\s+was\s+(?:a\s+)?(?:child|kid|young|baby|born)\b|\bfrom birth\b|\bborn with\b/i.test(text) &&
      !/\bsudden|\bworse\w*|\bworsen\w*|\btoday\b|\bthis morning\b|\byesterday\b|\blast night\b|\bnew\b/i.test(text)) t.push("chronic");
  if (/\bnight\b.*\bvision|\bdark\b.*\bsee|\bnight[\s-]?blind/i.test(text))    t.push("night_blindness");

  return t;
}

/* Everyday words for every chip that raises an urgent alert on its own, so
   the typed complaint raises the same alert as the chip (step 3, v1.19.108;
   the forms are in tests/support/urgent-chip-words.js). */
function urgentPhraseTokens(text, t) {
  var push = function (k) { if (t.indexOf(k) < 0) t.push(k); };
  /* A recent time word with lost or gone sight is a sudden loss too:
     "lost sight in one eye this morning", "woke up and cannot see". */
  var sudden = /\bsudden|\babrupt|\ball at once\b|\bout of (?:the )?blue\b|\bthis morning\b|\btoday\b|\btonight\b|\blast night\b|\byesterday\b|\bwoke up\b|\bon waking\b|\bsince morning\b|\b(?:an?|few|\d+)\s+(?:hours?|minutes?)\s+ago\b/i.test(text);
  var loss = /\b(?:los[st]|losing|lose)\s+(?:of\s+)?(?:all\s+)?(?:my\s+|the\s+)?(?:vision|sight|eyesight)|\b(?:vision|sight|eyesight)\s+(?:loss|lost|gone|went|disappeared|vanished|blacked out)|\b(?:can'?t|cannot|can not|unable to|not able to|could not|couldn'?t)\s+see\b(?!\s+(?:well|clearly|properly|far|near|small))|(?<!(?:night|colou?r)[\s-])\bblind(?:ness)?\b(?!\s*spot)|\b(?:vision|sight|everything)\s+(?:went|goes|going|turned|turns)\s+(?:black|dark|blank|grey|gray|dim)/i.test(text);
  var brief = /\bfor\s+(?:a\s+)?(?:few\s+|couple of\s+)?(?:seconds?|minutes?|a minute|a moment|moments)\b|\btemporar\w*|\btransient\b|\bbrief(?:ly)?\b|\b(?:came|comes|coming)\s+back\b|\breturned\b/i.test(text);
  var dim = /\b(?:vision|sight|eyes?|everything)\b[^.,;]{0,20}\b(?:dim|dark|black|blank|gr[ae]y)\w*/i.test(text);
  if (loss && !brief) push("reduced_vision");   /* a brief loss that came back is not reduced sight now */
  /* Sight that dropped today or on waking is sudden too ("cannot see clearly
     since this morning"); since yesterday, or plain blur, is not. */
  var hoursOld = /\btoday\b|\bthis\s+morning\b|\btonight\b|\bwoke\s+up\b|\bon\s+waking\b|\bsince\s+morning\b|\byesterday\b|\blast\s+night\b|\b(?:an?|few|\d+)\s+(?:hours?|minutes?)\s+(?:ago|back)\b|\bsince\s+(?:an?|few|\d+)\s+hours?\b/i.test(text);
  if (hoursOld && !brief && t.indexOf("reduced_vision") >= 0 && !/\b(?:years?|months?)\b/i.test(text)) push("sudden_vision_loss");
  if (/\b(?:cannot|unable to|not able to|could not)\s+see\s+(?:far|at a distance|at distance|distant|the board)/i.test(text)) push("distance_blur");
  if ((loss || dim) && brief) push(/\bboth eyes\b/i.test(text) ? "bilateral_transient_dimming" : "transient_vision_loss");
  else if (loss && (sudden || _lostWithinWeeks(text))) push("sudden_vision_loss");
  if (/\bcurtain|\bveil\b|\bshadow\b[^.,;]{0,30}\b(?:coming|came|moving|spreading|across|over|down|up|creeping)\b/i.test(text)) push("curtain_vision");
  if (/\b(?:part|half|side|corner|portion|bit)\s+of\s+(?:my\s+|the\s+)?(?:vision|sight)\b[^.,;]{0,20}\b(?:missing|gone|black|dark|blank|cut|blocked)|\b(?:can'?t|cannot)\s+see\s+(?:one|the\s+(?:left|right|other))\s+(?:side|half)/i.test(text)) push("field_loss");
  if (/\blines?\s+(?:look|looks|appear|seem|are)\s+(?:bent|wavy|crooked|curved|broken)|\bcrooked lines\b/i.test(text)) push("distortion");
  if (/\b(?:slowly|gradually|steadily)\s+(?:losing|lose|loss of)\s+(?:my\s+)?(?:vision|sight|eyesight)|\b(?:vision|sight)\b[^.,;]{0,15}\bgetting\s+(?:dimmer|darker)/i.test(text)) push("progressive_vision_loss");
  if (/\bthunderclap\b|\bworst headache\b|\bsudden\w*\s+(?:severe|bad|terrible|intense|excruciating|splitting)\s+headache|\b(?:severe|terrible|splitting)\s+headache\b[^.,;]{0,20}\bsudden/i.test(text)) push("sudden_severe_headache");
  if (/\bboring\s+(?:pain|ache)|\bdeep\s+(?:boring|aching|ache)\b|\bpain\b[^.,;]{0,30}\bwakes?\s+(?:me|him|her)\b|\bwakes?\s+(?:me|him|her)\s+(?:up\s+)?(?:at night\s+)?with\s+(?:eye\s+)?pain/i.test(text)) push("deep_boring_pain");
  if (/\b(?:cleaning|cleaner|detergent|phenyl|harpic|solvent|thinner|kerosene|petrol|ammonia|caustic|battery)\b[^.,;]{0,30}\b(?:eye|splash)/i.test(text)) push("chemical_splash");
  if (/\b(?:lots of|heavy|profuse|copious|pouring|streaming|gushing)\b[^.,;]{0,25}\b(?:pus|discharge)\b|\b(?:pus|discharge)\b[^.,;]{0,25}\b(?:pouring|streaming|gushing|keeps? coming|comes back|after wiping|profuse)/i.test(text)) push("hyperpurulent_discharge");
  /* An eye that will not open: a drooping lid, unless light is what stops it. */
  var noOpen = /\b(?:cannot|unable to|not able to|does not|do not|will not)\s+(?:fully\s+|completely\s+|properly\s+)?open\s+(?:my\s+|his\s+|her\s+|the\s+)?(?:\w+\s+)?eye(?:lid)?s?\b|\beye(?:lid)?s?\s+(?:does|do|will|is|are)\s+not\s+open/i.test(text);
  if (noOpen && /\blight|\bsun|\bbright/i.test(text)) push("photophobia");
  else if (noOpen && /\beyes\b|\bboth\b/i.test(text) && !/\b(?:one|right|left)\s+eye\b/i.test(text)) push("cannot_open_eyes");
  else if (noOpen) push("ptosis");
  if (/\b(?:upper\s+)?(?:eye)?lid\b[^.,;]{0,15}\b(?:come down|came down|dropped|fallen|hanging|sagging)/i.test(text)) push("ptosis");
  /* A white pupil (leukocoria) in what a parent says. */
  if (/\bwhite\s+(?:pupil|reflex|reflection|glow|shine|spot in (?:the |his |her |my )?pupil)|\b(?:pupil|eye)\b[^.,;]{0,20}\b(?:looks?|appears?|is|turns?|turned|shines?|glows?)\s+white\b|\bcat'?s eye\b|\bleu[kc]o\w*/i.test(text)) push("leukocoria");
  if (/\blightning\b|\bsparks?\b|\bstreaks? of light|\bflicker\w*\s+(?:of\s+)?lights?|\bflashing lights?\b/i.test(text)) push("flashes");
  if (/\beyes?\b[^.,;]{0,20}\b(?:bulg\w*|protrud\w*|popping out|pushed (?:forward|out)|sticking out|coming out)|\b(?:bulg\w*|protrud\w*)\s+eyes?\b/i.test(text)) push("proptosis");
  if (/\bpainless\b[^.,;]{0,15}\b(?:lump|bump|nodule|swelling|growth)\b[^.,;]{0,20}\b(?:eye)?lids?\b/i.test(text)) push("painless_lid_nodule");
  if (/\beyes?\b[^.,;]{0,15}\b(?:jerk|dart|dancing|jumping|flicking)\w*\b[^.,;]{0,20}\b(?:all directions|randomly|everywhere|all over|about)/i.test(text)) push("chaotic_eye_movements");
  if (/\bboth (?:my )?eyes\b/i.test(text) && /\b(?:can'?t|cannot|unable to|won'?t|don'?t)\s+(?:move|look|go|turn)\b[^.,;]{0,25}\b(?:one side|left|right|sideways|to the side)/i.test(text)) push("horizontal_gaze_palsy");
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
/* Two same-day risks read from the history (v1.19.109 proposal): an eye
   that is red, painful or blurred after recent eye surgery (endophthalmitis),
   and a painful red eye in a contact lens wearer (microbial keratitis). */
function engineSameDayRisks(tokens) {
  var has = function (t) { return tokens.indexOf(t) >= 0; }, out = [];
  if (has("recent_eye_surgery") && ["pain", "pain_severe", "redness", "reduced_vision", "blur", "vision_hazy"].some(has)) out.push("post_op");
  if (has("contact_lens_use") && (has("pain") || has("pain_severe")) && ["redness", "photophobia", "reduced_vision", "blur"].some(has)) out.push("lens");
  return out;
}

function engineWordTokens(tokens, facts, V) {
  /* engineReadingTokens (which clears the list) runs only with an acuity
     block; without one nothing this run came from a reading. */
  if (!V || !V.va) READINGS_ACU = [];
  WORD_FROM_BLUR = [];
  READINGS_ACU = READINGS_ACU.filter(function (t) { return t !== "gradual_blur" && t !== "post_cataract_surgery_blur" && t !== "sudden_vision_loss"; });
  if (!Array.isArray(tokens)) return;
  var has = function (t) { return tokens.indexOf(t) >= 0; };
  /* Not added to the facts: the facts it reads are already there, and a
     reading must not turn a fact the scorer sets aside (reduced vision)
     into one a condition has to explain. */
  /* Like an acuity reading, a word reading never pushes an urgent row off
     the list (readingsDifferential runs the list once without it). */
  function derive(tok) { if (!has(tok)) { tokens.push(tok); if (READINGS_ACU.indexOf(tok) < 0) READINGS_ACU.push(tok); if (tok === "gradual_blur") WORD_FROM_BLUR = [tok]; } }
  var blur = WORD_BLUR.filter(has);
  /* Reduced vision that came on suddenly is sudden loss of vision, with the
     same alert as its chip. Plain blur is not: "acute" onset is chosen for
     a red eye that started this week, and its blur is not a loss of sight. */
  /* After an injury the injury explains it, and its own lines and alerts lead. */
  if (has("sudden_onset") && (has("reduced_vision") || has("vision_loss")) && !has("transient_vision_loss") && !has("bilateral_transient_dimming") &&
      !["recent_eye_trauma", "high_speed_particle", "chemical_splash"].some(has)) derive("sudden_vision_loss");
  /* Blur that came on gradually, or a progressive blur, is gradual blur. */
  if (blur.length && WORD_GRADUAL.some(has) && !has("sudden_onset") && !has("sudden_vision_loss")) derive("gradual_blur");
  /* Blur or glare in an eye that has had a cataract operation. */
  var hx = V && V.hxO ? String(V.hxO.surgeries || "") + " " + String(V.hxO.notes || "") : "";
  var cc = V && V.cc ? String(V.cc) : "";
  /* An operation the history says was recent (the last six weeks). */
  if (eyeSurgeryInText(hx).recent) derive("recent_eye_surgery");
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
/* Up to 2 urgent rows that the eight-row cut pushed off, scoring within 0.05 of the eighth, stay on below it with their warnings. */
var KEEP_CUT_URGENT = true, KEEP_CUT_MARGIN = 0.05, KEEP_CUT_MAX = 2;
function readingsKeptRows(results, shown) {
  var have = {}; shown.forEach(function (r) { have[r.name] = true; });
  /* A row from the complaint alone starts low, so it never takes the place
     of an urgent row: each such row shown lets one urgent row that it moved
     past the eighth place stay on, below the eight (step 3). */
  var fromC = shown.filter(function (r) { return r._scoreDetail && r._scoreDetail.fromComplaint; }).length;
  var floor = typeof DX_FLOOR === "number" ? DX_FLOOR : 0.15;
  var kept = fromC ? results.filter(function (r) { return r.urgent && !have[r.name] && r.score >= floor && !(r._scoreDetail && r._scoreDetail.fromComplaint); }).slice(0, fromC) : [];
  var last = shown.length >= 8 ? shown[7].score : 9;
  if (KEEP_CUT_URGENT && shown.length >= 8) kept = kept.concat(results.filter(function (r) { return r.urgent && !have[r.name] && kept.indexOf(r) < 0 && r.score >= Math.max(floor, last - KEEP_CUT_MARGIN) && !(r._scoreDetail && r._scoreDetail.fromComplaint); }).slice(0, KEEP_CUT_MAX));
  kept.forEach(function (r) { have[r.name] = true; });
  var all = READINGS_KEEP ? kept.concat(results.filter(function (r) { return READINGS_KEEP[r.name] && !have[r.name]; })) : kept;
  all.forEach(function (r) { r._keptBelow = true; });   /* shown below the eight */
  return all;
}

/* Next tests that only a reading can ask for. Called by computeNudges. */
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
  if (first.length) first.forEach(function (n) { out = out.filter(function (o) { return !(o && o.t === n.t && !n.severe); }); });
  var all = first.concat(out);
  /* The screening line for age 40 or a family history goes last. */
  var screen = function (n) { return n && /^(?:Age 40 or over|Family history of glaucoma): measure the eye pressure/.test(n.m || ""); };
  return all.filter(function (n) { return !screen(n); }).concat(all.filter(screen));
}
