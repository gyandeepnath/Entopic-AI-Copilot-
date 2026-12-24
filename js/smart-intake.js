/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — SMART INTAKE                                          */
/*                                                                  */
/* Pre-visit questionnaire system:                                 */
/*   - Plain-language symptom questions                            */
/*   - Auto-population of CC, FOLDARS, symptom tokens              */
/*   - Reading OSDI scores saved at earlier visits (form removed)  */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

/* ═══════════════════════════════════════════════════════════════ */
/* DRY-EYE QUESTIONNAIRE RECORDS (read only)                       */
/* ═══════════════════════════════════════════════════════════════ */

/* Decision 52 (v1.19.70): the OSDI and SPEED forms were taken out. Both are
   copyrighted (the OSDI by AbbVie, which requires permission and its notice
   for any use and bars distribution to third parties; the SPEED by
   TearScience), and the app had neither permission nor notice. What stays is
   READING answers saved at earlier visits, so old records, reports, exports
   and restored backups keep their score. No question text is shipped. A
   clinic that holds its own licence records the total in the dry-eye clinic's
   plain score field. */

/* "Not applicable". The published form offers it for the function and
   environment items (6-12) only — a patient who does not drive cannot rate
   night driving — and the scoring leaves N/A items out of the count. Without
   it a non-driver could never complete the questionnaire, or had to answer 0,
   which lowers the score. Items 1-5 have no N/A. NEEDS_CLINICAL_REVIEW:
   confirm against the form you use (second full audit, 2026-10-27). */
var OSDI_NA = "na";
var OSDI_NA_FROM = 5;   /* zero-based: item 6 onwards */

/* A saved earlier score, read only. Shown on the chief-complaint page only
   when this visit already holds OSDI answers (an older visit, or a restored
   backup); otherwise nothing. */
function osdiTool() {
  var v = (typeof V !== "undefined" && V.osdi) ? V.osdi : null;
  if (!v || !Array.isArray(v.scores) || !v.scores.some(function (x) { return x !== null && x !== undefined; })) return "";
  var r = calculateOSDI();
  var txt = r.complete
    ? "score " + r.score + (r.severity ? " (" + r.severity + ")" : "")
    : (r.answered + r.na) + "/12 answered, not scored";
  return '<div class="dv"><span>Dry-eye score (OSDI) saved with this visit</span></div>' +
         '<div style="font-size:.66rem;color:var(--sv)">' + txt + '. The questionnaire is no longer offered in Entopic.</div>';
}

/* ═══════════════════════════════════════════════════════════════ */
/* CALCULATE OSDI SCORE                                            */
/* Formula: (sum of scores × 25) / number of questions answered   */
/* ═══════════════════════════════════════════════════════════════ */

/* An OSDI item is answered on a 5-point scale: an integer 0-4 and nothing
   else. Anything outside that is not an answer.

   MEASURED PROBLEM (tools/stress/output.js). The old check was only "not null
   and not undefined", so whatever a restored backup or a synced record carried
   went straight into the arithmetic:

     string scores  "4","3","2"  ->  0 + "4" concatenates  ->  score 3600
     a NaN anywhere               ->  score NaN            ->  "Severe Dry Eye"
     an object                    ->  score NaN            ->  "Severe Dry Eye"
     1e9 in one item              ->  score 2,083,333,333  ->  "Severe Dry Eye"
     -100 in one item             ->  score -208.3         ->  "Normal"

   The last two are the dangerous shape: a NaN reached the severity ladder,
   every `<=` comparison against NaN is false, and the final `else` branch
   handed back SEVERE DRY EYE. Garbage in, confident diagnosis out. And a
   negative score fell through to "Normal", which understates rather than
   overstates — the direction that gets a patient sent home.

   Unrecognised values are now NOT COUNTED at all, the same rule the research
   corpus and the clinical scales already use: an unreadable answer is not an
   answer, and it must not be silently read as a zero either. The count is
   reported so a partially-answered questionnaire is visibly partial. */
function osdiIsAnswer(v) {
  return typeof v === "number" && isFinite(v) && v >= 0 && v <= 4 && Math.floor(v) === v;
}

function calculateOSDI() {
  if (!V.osdi || !Array.isArray(V.osdi.scores)) {
    return { complete: false, score: 0, severity: "", answered: 0, na: 0, rejected: 0 };
  }

  var sum = 0;
  var answered = 0;
  var na = 0;
  var rejected = 0;

  for (var i = 0; i < V.osdi.scores.length; i++) {
    var v = V.osdi.scores[i];
    if (v === null || v === undefined) continue;      /* simply not answered yet */
    if (v === OSDI_NA && i >= OSDI_NA_FROM && i < 12) { na++; continue; }  /* out of the count */
    if (!osdiIsAnswer(v)) { rejected++; continue; }   /* present but not an OSDI answer */
    sum += v;
    answered++;
  }

  if (answered === 0) {
    return { complete: false, score: 0, severity: "", answered: 0, na: na, rejected: rejected };
  }

  /* OSDI formula: (sum of scores x 25) / number of questions ANSWERED. */
  var score = (sum * 25) / answered;
  score = Math.round(score * 10) / 10;

  /* Belt and braces. After the validation above this cannot be reached, and
     that is exactly why it must refuse rather than fall through to the last
     branch of the severity ladder if it ever is. */
  if (!isFinite(score)) {
    return { complete: false, score: 0, severity: "", answered: answered, na: na, rejected: rejected };
  }

  var severity = "";
  if (score <= 12) severity = "Normal";
  else if (score <= 22) severity = "Mild Dry Eye";
  else if (score <= 32) severity = "Moderate Dry Eye";
  else severity = "Severe Dry Eye";

  return {
    complete: answered + na === 12,
    score: score,
    severity: severity,
    answered: answered,
    na: na,
    /* How many stored values were present but were NOT valid OSDI answers.
       A questionnaire scored from 3 of 12 items is a different statement from
       one scored from 12, and a clinician has to be able to see which. */
    rejected: rejected
  };
}

/* ═══════════════════════════════════════════════════════════════ */
/* SMART INTAKE QUESTIONS                                          */
/* Plain-language questions that map to symptom tokens              */
/* ═══════════════════════════════════════════════════════════════ */

var INTAKE_QUESTIONS = [
  {
    text: "Is your main concern about your distance vision or near vision?",
    options: [
      { label: "Distance",  tokens: ["distance_blur"] },
      { label: "Near",      tokens: ["near_blur", "difficulty_reading"] },
      { label: "Both",      tokens: ["distance_blur", "near_blur"] },
      { label: "Neither",   tokens: [] }
    ]
  },
  {
    text: "Do your eyes feel dry, gritty, or irritated?",
    options: [
      { label: "Yes, often",    tokens: ["dryness", "grittiness", "chronic_irritation"] },
      { label: "Sometimes",     tokens: ["dryness"] },
      { label: "No",            tokens: [] }
    ]
  },
  {
    text: "Do you experience any eye pain?",
    options: [
      { label: "Sharp pain",    tokens: ["pain_acute"] },
      { label: "Dull ache",     tokens: ["pain"] },
      { label: "Strain / tired", tokens: ["asthenopia", "eye_strain"] },
      { label: "No pain",       tokens: [] }
    ]
  },
  {
    text: "Do you see any floaters, flashes of light, or shadows?",
    options: [
      { label: "Floaters",      tokens: ["floaters"] },
      { label: "Flashes",       tokens: ["flashes"] },
      { label: "Shadow/curtain", tokens: ["curtain_vision", "field_loss"] },
      { label: "None",          tokens: [] }
    ]
  },
  {
    text: "Is your vision worse at a particular time of day?",
    options: [
      { label: "Morning",       tokens: ["morning_blur"] },
      { label: "Evening",       tokens: ["worse_evening"] },
      { label: "After screens", tokens: ["screen_use_exacerbation"] },
      { label: "Constant",      tokens: [] }
    ]
  },
  {
    text: "Do you experience double vision?",
    options: [
      { label: "At near",       tokens: ["double_vision_near"] },
      { label: "At distance",   tokens: ["distance_diplopia"] },
      { label: "Both",          tokens: ["diplopia"] },
      { label: "No",            tokens: [] }
    ]
  },
  {
    text: "Is there any redness, discharge, or itching?",
    options: [
      { label: "Redness",       tokens: ["redness"] },
      { label: "Discharge",     tokens: ["purulent_discharge"] },
      { label: "Itching",       tokens: ["itching_dominant"] },
      { label: "None",          tokens: [] }
    ]
  },
  {
    text: "When did the problem start?",
    options: [
      { label: "Hours ago",     tokens: ["acute"] },
      { label: "Days ago",      tokens: ["acute"] },
      { label: "Weeks ago",     tokens: ["subacute"] },
      { label: "Months/years",  tokens: ["chronic"] }
    ]
  }
];

/* ═══════════════════════════════════════════════════════════════ */
/* RENDER SMART INTAKE                                             */
/* Shows plain-language questions with clickable answers            */
/* ═══════════════════════════════════════════════════════════════ */

function renderSmartIntake() {
  var h = '<div class="card">';
  h += '<div class="card-t">Quick Intake</div>';
  h += '<div class="card-s">Answer these questions to pre-populate your chief complaint</div>';

  for (var qi = 0; qi < INTAKE_QUESTIONS.length; qi++) {
    var q = INTAKE_QUESTIONS[qi];

    h += '<div class="quest-q">';
    h += '<div class="quest-text">' + q.text + '</div>';
    h += '<div class="quest-opts">';

    for (var oi = 0; oi < q.options.length; oi++) {
      var opt = q.options[oi];
      /* Check if all tokens from this option are already selected */
      var allSelected = opt.tokens.length > 0;
      for (var ti = 0; ti < opt.tokens.length; ti++) {
        if (V.symptoms.indexOf(opt.tokens[ti]) === -1) {
          allSelected = false;
          break;
        }
      }

      h += '<span class="quest-opt' + (allSelected && opt.tokens.length > 0 ? " sel" : "") + '" ';
      h += 'onclick="applyIntakeAnswer(' + qi + ',' + oi + ')">';
      h += opt.label;
      h += '</span>';
    }

    h += '</div></div>';
  }

  h += '</div>';

  return h;
}

/* ═══════════════════════════════════════════════════════════════ */
/* APPLY INTAKE ANSWER                                             */
/* Adds the tokens from the selected option to symptoms            */
/* ═══════════════════════════════════════════════════════════════ */

function applyIntakeAnswer(questionIndex, optionIndex) {
  var q = INTAKE_QUESTIONS[questionIndex];
  var opt = q.options[optionIndex];

  if (!opt.tokens || opt.tokens.length === 0) return;

  /* Toggle: if all tokens already present, remove them */
  var allPresent = true;
  for (var i = 0; i < opt.tokens.length; i++) {
    if (V.symptoms.indexOf(opt.tokens[i]) === -1) {
      allPresent = false;
      break;
    }
  }

  if (allPresent) {
    /* Remove tokens */
    for (var r = 0; r < opt.tokens.length; r++) {
      var ri = V.symptoms.indexOf(opt.tokens[r]);
      if (ri >= 0) V.symptoms.splice(ri, 1);
    }
  } else {
    /* Add tokens */
    for (var a = 0; a < opt.tokens.length; a++) {
      if (V.symptoms.indexOf(opt.tokens[a]) === -1) {
        V.symptoms.push(opt.tokens[a]);
      }
    }
  }

  /* Re-run engine */
  if (typeof runDiagnosticEngine === "function") runDiagnosticEngine();
  renderMain();
  if (typeof renderAdvisory === "function") renderAdvisory();
  if (typeof renderSidebar === "function") renderSidebar();
}

/* ═══════════════════════════════════════════════════════════════ */
/* QUESTIONS TO ASK NEXT (v1.14.0)                                  */
/* Chosen by fixed rules from the knowledge base, never by the AI:  */
/* the symptoms that would best tell the leading diagnoses apart,   */
/* not yet said, and not already denied. Symptoms of urgent         */
/* conditions come first. A "no" the patient gave is listed as said */
/* (the engine does not yet count a denial as evidence).            */
/* ═══════════════════════════════════════════════════════════════ */

function speechDenied(words) {
  var out = {};
  if (!words || typeof parseComplaintText !== "function") return out;
  if (typeof speechAnswered === "function") words = speechAnswered(words);
  var lay = typeof speechLayTokens === "function", said = parseComplaintText(words).concat(lay ? speechLayTokens(words) : []);
  parseComplaintText(String(words).replace(/\b(?:no|not|never|nil|without|denies|deny|don'?t|doesn'?t|didn'?t)\b/gi, " ")).concat(lay ? speechLayAll(words) : [])
    .forEach(function (t) { if (said.indexOf(t) < 0) out[t] = true; });
  return out;
}

function speechAskNext(words, max) {
  if (typeof V === "undefined" || !V || !Array.isArray(V.dxList) || typeof findCondition !== "function" ||
      typeof SYM_CATS === "undefined") return [];
  var label = {}, present = {}, cand = {};
  for (var c in SYM_CATS) for (var k in SYM_CATS[c]) label[k] = SYM_CATS[c][k];
  try { (collectTokens(V, typeof P !== "undefined" ? P : {}) || []).forEach(function (t) { present[t] = true; }); } catch (e) {}
  (V.symptoms || []).forEach(function (t) { present[t] = true; });
  var denied = speechDenied(words);
  (V.sym_denied || []).forEach(function (t) { denied[t] = true; });
  var dx = V.dxList.filter(function (d) { return d && d.n && !d.safetyOnly; });
  if (!dx.length) return [];
  var focus = dx.filter(function (d, i) { return i === 0 || (d.prob || 0) >= (dx[0].prob || 0) * 0.5; }).slice(0, 5);
  focus.forEach(function (d, fi) {
    var cond = findCondition(d.n);
    if (!cond) return;
    [["sup", 1], ["con", 1.2]].forEach(function (pair) {
      (cond[pair[0]] || []).forEach(function (t) {
        if (!label[t] || present[t] || denied[t]) return;
        var x = cand[t] || (cand[t] = { v: 0, n: 0, sup: 0 });
        x.v += pair[1] + (fi === 0 ? 0.5 : 0) + (d.urgent ? 1 : 0); x.n++;
        if (pair[0] === "sup") x.sup++;
      });
    });
  });
  return Object.keys(cand).filter(function (t) { return !(focus.length > 1 && cand[t].sup >= focus.length); })
    .sort(function (a, b) { return cand[b].v - cand[a].v || (a < b ? -1 : 1); })
    .slice(0, max || 3).map(function (t) { return { token: t, label: label[t] }; });
}

function speechAskText(words) {
  var ask = speechAskNext(words, 3), lab = {}, no = [];
  for (var c in SYM_CATS) for (var k in SYM_CATS[c]) lab[k] = SYM_CATS[c][k];
  var den = speechDenied(words);
  (V.sym_denied || []).forEach(function (t) { den[t] = true; });
  Object.keys(den).forEach(function (t) { if (lab[t]) no.push(String(lab[t]).toLowerCase()); });
  var out = ask.length ? "Ask next: " + ask.map(function (q) { return "any " + String(q.label).toLowerCase() + "?"; }).join(" · ") : "";
  if (no.length) out += (out ? "\n" : "") + "Said no to: " + no.slice(0, 6).join(", ") + ".";
  return out;
}

/* ═══════════════════════════════════════════════════════════════ */
/* CLINICAL WRITE-UP (v1.14.0)                                      */
/* The patient's words stay in the complaint box (the engine reads  */
/* them). What goes into the history steps and the report is written */
/* the way a clinician documents it: third person, standard terms,  */
/* figures as digits, a "no" as "Denies". Rules only reword; they   */
/* never add a fact. The AI write-up, when on, replaces this one.   */
/* ═══════════════════════════════════════════════════════════════ */

var CLIN_NUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11,
  twelve: 12, fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50 };
var CLIN_SUBS = [
  [/\b(?:i am|i'm|he is|he's|she is|she's|patient is|the patient is)\s+(?:a\s+)?(?:known\s+)?(?:case\s+of\s+)?/gi, ""],
  [/\b(?:i|he|she|patient|they)\s+(?:have|has|had|got|is having|am having|was having)\s+(?:a\s+)?/gi, ""],
  [/\b(?:i|he|she|patient)\s+(?:take|takes|am taking|is taking|uses?|am using|is using)\s+/gi, ""],
  [/^\s*(?:taking|on)\s+/i, ""],
  [/^\s*(?:had|underwent)\s+(?=\S+\s+(?:surgery|operation|laser|injections?))/i, ""],
  [/\b(?:my|his|her|their)\s+/gi, ""],
  [/\b(?:not|non)[- ]diabetic\b|\bno\s+sugar\b/gi, "no diabetes mellitus"],
  [/\bsugar(?:\s+(?:patient|problem|disease))?\b|\bdiabetic\b|\bdiabetes\b(?!\s+mellitus)/gi, "diabetes mellitus"],
  [/\s+and\s+(?:has|have|is having|also has)\s+/gi, "; "],
  [/\bbp\s+(?:tablets?|medicines?|pills?)\b/gi, "antihypertensive"],
  [/\bhigh\s+(?:bp|blood pressure)\b|\bblood pressure\b|\bbp\b/gi, "hypertension"],
  [/\bblurry\b/gi, "blurred"], [/\bpaining\b/gi, "pain"], [/\bwatering\b/gi, "watering (epiphora)"],
  [/\bspecs\b/gi, "spectacles"],
  [/\btwice\s+(?:a\s+day|daily)\b/gi, "twice daily (BD)"],
  [/\b(?:thrice|three times)\s+(?:a\s+day|daily)\b/gi, "three times daily (TDS)"],
  [/\b(\d+)\s+(days?|weeks?|months?|years?)\s+(?:back|ago|before)\b/gi, "$1 $2 ago"],
  [/\bsince\s+(\d+\s+(?:days?|weeks?|months?|years?))\b/gi, "for $1"],
  [/\bno\s+(?:known\s+)?(drug\s+)?allerg(?:y|ies)\b/gi, function (m, d) { return d ? "no known drug allergies (NKDA)" : "no known allergies"; }],
  [/^(father|mother|brother|sister|son|daughter|grandfather|grandmother|uncle|aunt|parents?)\s+(?:also\s+)?(?:had|has|have|is having|was having|suffers?\s+from|with)\s+(.+)$/i, function (m, r, x) { return x + " (in " + r.toLowerCase() + ")"; }],
  [/\bantihypertensive\s+([a-z]+)\b/gi, "$1 (antihypertensive)"],
  [/^works?\s+(?:as|in)\s+(?:an?\s+)?(.+)$/i, "occupation: $1"],
  [/\bright eye\b/gi, "right eye (OD)"], [/\bleft eye\b/gi, "left eye (OS)"], [/\bboth eyes\b/gi, "both eyes (OU)"]
];
function _clinNum(t) {
  return String(t || "").replace(/\b1 (day|week|month|year|hour)s\b/gi, "1 $1").replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty)\b(?=\s+(?:days?|weeks?|months?|years?|hours?|times?|tablets?|drops?))/gi,
    function (w) { return String(CLIN_NUM[w.toLowerCase()]); });
}
function speechClinicalText(s) {
  var t = _clinNum(String(s || "").trim());
  CLIN_SUBS.forEach(function (r) { t = t.replace(r[0], r[1]); });
  t = t.replace(/^(?:the|this)\s+(?=right eye|left eye|both eyes)/i, "").replace(/\s{2,}/g, " ").replace(/\s+([,.;])/g, "$1").trim();
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
}

var CLIN_TOKEN = { blur: "blurred vision", sudden_vision_loss: "sudden loss of vision", photophobia: "photophobia",
  diplopia: "double vision (diplopia)", flashes: "flashes of light (photopsia)", pain: "eye pain", redness: "redness",
  itching_dominant: "itching", watering: "watering (epiphora)", headache: "headache", floaters: "floaters" };
function _clinTokLabel(t) {
  if (CLIN_TOKEN[t]) return CLIN_TOKEN[t];
  if (typeof SPEECH_LAY_LABEL !== "undefined" && SPEECH_LAY_LABEL[t]) return SPEECH_LAY_LABEL[t];
  if (typeof SYM_CATS !== "undefined") for (var c in SYM_CATS) if (SYM_CATS[c][t]) return String(SYM_CATS[c][t]).toLowerCase();
  return null;
}
function _clinList(a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]; }

/* The documented history: an HPI built from what was understood (the
   symptoms, eye, onset, duration, what was denied) and the history steps. */
function speechDocNote() {
  if (typeof V === "undefined" || !V) return "";
  if (V.cc_doc_edited && V.cc_doc) return V.cc_doc;
  var words = V.cc_dictation || V.cc || "";
  var toks = [];
  try { var _w = typeof speechAnswered === "function" ? speechAnswered(V.cc || "") : (V.cc || ""); toks = parseComplaintText(_w).concat(typeof speechLayTokens === "function" ? speechLayTokens(_w) : []); } catch (e) { toks = []; }
  (V.symptoms || []).concat(V.sym_yes || []).forEach(function (t) { if (toks.indexOf(t) < 0) toks.push(t); });
  var seen = {}, sx = [];
  toks.forEach(function (t) { var l = _clinTokLabel(t); if (l && !seen[l]) { seen[l] = 1; sx.push(l); } });
  var den = [], dmap = speechDenied(words);
  (V.sym_denied || []).forEach(function (t) { dmap[t] = true; });
  Object.keys(dmap).forEach(function (t) { var l = _clinTokLabel(t); if (l && !seen[l] && den.indexOf(l) < 0) den.push(l); });
  var fq = V.foldarq || {}, tp = V.temporal || {};
  var eye = { OD: "right eye (OD)", OS: "left eye (OS)", OU: "both eyes (OU)" }[String(fq.L || "").toUpperCase()] || "";
  var hpi = V.cc_doc_ai || "";
  if (!hpi && sx.length) {
    hpi = "Presents with " + _clinList(sx) + (eye ? (/^both/.test(eye) ? " in " : " in the ") + eye : "") +
      (fq.O || tp.onset ? ", " + String(fq.O || tp.onset).toLowerCase() + " onset" : "") +
      (fq.D ? (/^(?:since|for)\b/i.test(fq.D) ? ", " : ", for ") + String(fq.D).toLowerCase() : tp.duration ? ", for " + tp.duration : "") + ".";
    if (den.length) hpi += " Denies " + _clinList(den) + ".";
  }
  var L = [];
  if (hpi) L.push("HPI: " + _clinNum(hpi));
  /* Ticked and typed history (js/visit-history.js). */
  if (typeof historyLines === "function") historyLines(V).forEach(function (x) { L.push(x.label + ": " + x.text + "."); });
  return L.join("\n").replace(/\.\./g, ".");
}

/* ═══════════════════════════════════════════════════════════════ */
/* THE CONSULTATION CARD (v1.14.0)                                  */
/* Under the complaint box while dictating and after: what is urgent */
/* first, then the questions to ask with Yes and No, then the likely */
/* conditions (blurred in Discreet mode, for a patient or attendant  */
/* looking at the screen), then the written-up note.                 */
/* ═══════════════════════════════════════════════════════════════ */

function consultDiscreet() { try { return localStorage.getItem("entopic_discreet") === "1"; } catch (e) { return false; } }
function consultSetDiscreet(on) {
  try { if (on) localStorage.setItem("entopic_discreet", "1"); else localStorage.removeItem("entopic_discreet"); } catch (e) {}
  consultRefresh();
}
function consultRefresh() {
  if (typeof V !== "undefined" && V && !V.cc_doc_edited) V.cc_doc = speechDocNote();
  if (typeof speechSetStatus === "function" && typeof _sttStatus !== "undefined" && _sttStatus.ccTA) speechSetStatus("ccTA", _sttStatus.ccTA.text, _sttStatus.ccTA.kind);
}

/* The write-up is the clinician's: once edited, it is kept as written. */
function consultEditNote() {
  var box = (typeof document !== "undefined") ? document.getElementById("ccNoteTx") : null;
  if (!box || typeof V === "undefined" || !V) return;
  box.outerHTML = '<textarea id="ccNoteEd" class="cc-notetx" style="width:100%;min-height:120px;font:inherit">' + _cEsc(speechDocNote()) + "</textarea>";
  var ed = document.getElementById("ccNoteEd");
  if (!ed) return;
  if (ed.focus) ed.focus();
  ed.onblur = function () {
    V.cc_doc = String(ed.value || "").trim().slice(0, 4000); V.cc_doc_edited = !!V.cc_doc;
    if (typeof doSave === "function") { try { doSave(); } catch (e) {} }
    consultRefresh();
  };
}
/* A tap on Yes or No answers a suggested question. */
function speechAskAnswer(token, yes) {
  if (typeof V === "undefined" || !V || !token) return;
  V.sym_yes = V.sym_yes || []; V.sym_denied = V.sym_denied || [];
  if (yes) { if (V.sym_yes.indexOf(token) < 0) V.sym_yes.push(token); if (!Array.isArray(V.symptoms)) V.symptoms = []; if (V.symptoms.indexOf(token) < 0) V.symptoms.push(token); }
  else if (V.sym_denied.indexOf(token) < 0) V.sym_denied.push(token);
  if (typeof runDiagnosticEngine === "function") { try { runDiagnosticEngine(); } catch (e) {} }
  if (typeof renderAdvisory === "function") renderAdvisory();
  if (typeof renderSidebar === "function") renderSidebar();
  if (typeof doSave === "function") { try { doSave(); } catch (e) {} }
  consultRefresh();
}
/* A tap on what an unplaced phrase meant; an empty token leaves it unplaced. */
function speechPlace(i, token) {
  var words = (V && (V.cc_dictation || V.cc)) || "", u = (typeof speechUnplaced === "function" ? speechUnplaced(words) : []).filter(function (x) { return !(V.speech_placed || {})[x.text]; })[i];
  if (!u) return;
  V.speech_placed = V.speech_placed || {}; V.speech_placed[u.text] = token || "-";
  if (token) speechAskAnswer(token, true); else consultRefresh();
}
function speechUseAge() {
  if (typeof P === "undefined" || !P || !V || !V.age_said) return;
  P.age = String(V.age_said);
  if (typeof updateHdr === "function") updateHdr();
  if (typeof runDiagnosticEngine === "function") { try { runDiagnosticEngine(); } catch (e) {} }
  if (typeof doSave === "function") { try { doSave(); } catch (e) {} }
  consultRefresh();
}
function _cEsc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

function speechConsultHtml(statusText, kind, summary, undoBtn) {
  var words = (typeof V !== "undefined" && V) ? (V.cc_dictation || V.cc || "") : "";
  if (typeof _sttActive !== "undefined" && _sttActive && typeof _sttRawBuffer !== "undefined") words = (_sttRawBuffer + " " + (_sttSession || "")).trim() || words;
  var h = '<div class="cc-status cc-' + _cEsc(kind) + '">' + (kind === "live" ? '<span class="cc-dot"></span>' : "") + _cEsc(statusText) + "</div>";
  var urgent = ((V && V.alerts) || []).filter(function (a) { return a && a.l === "urgent"; });
  if (urgent.length) h += '<div class="cc-urgent" role="alert">' + (consultDiscreet() ? "⚠ Urgent: see the Advisory panel. <button type=\"button\" class=\"cc-uo\" onclick=\"document.body.classList.add('engine-open')\">Open it</button>" : urgent.slice(0, 2).map(function (a) { return "⚠ " + _cEsc(a.m); }).join("<br>")) + "</div>";
  var ask = (typeof speechAskNext === "function") ? speechAskNext(words, 3) : [];
  if (ask.length) {
    h += '<div class="cc-h">Ask next</div>' + ask.map(function (q) {
      var tk = _cEsc(q.token).replace(/[^a-z0-9_]/gi, "");
      var pl = typeof speechAskPlain === "function" ? speechAskPlain(q.token) : null;
      return '<div class="cc-q"><span class="cc-qt">' + (pl ? _cEsc(pl.en) + (pl.local ? '<span class="cc-ql" lang="' + _cEsc(speechLang("ccTA").slice(0, 2)) + '">' + _cEsc(pl.local) + "</span>" : "") +
        '<small class="cc-qc">' + _cEsc(q.label) + "</small>" : "Any " + _cEsc(String(q.label).toLowerCase()) + "?") + '</span>' +
        '<button type="button" class="cc-yes" onclick="speechAskAnswer(\'' + tk + '\',true)">Yes</button>' +
        '<button type="button" class="cc-no" onclick="speechAskAnswer(\'' + tk + '\',false)">No</button></div>';
    }).join("");
  }
  var dn = (typeof speechAskText === "function") ? (/Said no to: (.*)$/m.exec(speechAskText(words)) || [])[1] : "";
  if (dn) h += '<div class="cc-said">Said no to: ' + _cEsc(dn) + "</div>";
  /* Words that matched no symptom: the clinician says what the patient meant. */
  var up = (typeof speechUnplaced === "function") ? speechUnplaced(words).filter(function (u) { return !(V.speech_placed || {})[u.text]; }) : [];
  if (up.length) h += '<div class="cc-h">Not placed yet: what did they mean?</div>' + up.map(function (u, i) {
    return '<div class="cc-up"><span class="cc-upt">\u201c' + _cEsc(u.text) + '\u201d</span>' + u.tokens.map(function (t) {
      return '<button type="button" class="cc-yes" onclick="speechPlace(' + i + ',\'' + _cEsc(t).replace(/[^a-z0-9_]/gi, "") + '\')">' + _cEsc(_clinTokLabel(t) || t) + "</button>";
    }).join("") + '<button type="button" class="cc-no" onclick="speechPlace(' + i + ',\'\')">Leave it</button></div>';
  }).join("");
  var said = parseInt(V.age_said, 10) || 0, reg = (typeof P !== "undefined" && P) ? parseInt(P.age, 10) || 0 : 0;
  if (said && said !== reg) h += '<div class="cc-said">Age: the patient said ' + said + (reg ? "; the record says " + reg : "; the record has none") +
    '. <button type="button" class="cc-disc" onclick="speechUseAge()">Record ' + said + "</button></div>";
  var dx = ((V && V.dxList) || []).filter(function (d) { return d && d.n && !d.safetyOnly; }).slice(0, 3);
  if (dx.length) {
    var disc = consultDiscreet();
    h += '<div class="cc-h">Likely so far <button type="button" class="cc-disc" onclick="consultSetDiscreet(' + !disc + ')">' + (disc ? "Show names" : "Discreet") + "</button></div>" +
      '<div class="cc-dx' + (disc ? " cc-hide" : "") + '">' + dx.map(function (d) {
        var pct = Math.round((d.prob || 0) * 100);
        return '<div class="cc-dxr"><span>' + _cEsc(d.n) + (d.urgent ? ' <b class="cc-u">urgent</b>' : "") + '</span><i style="width:' + pct + '%"></i><em>' + pct + "</em></div>";
      }).join("") + "</div>";
  }
  var note = speechDocNote();
  if (note) h += '<details class="cc-note" open><summary>Written-up history' + (V.cc_doc_edited ? " (edited)" : "") + '</summary>' +
    '<div class="cc-notetx" id="ccNoteTx">' + _cEsc(note).replace(/\n/g, "<br>") + "</div>" +
    '<button type="button" class="cc-disc" style="margin-top:4px" onclick="consultEditNote()">Edit</button></details>';
  /* Said in Hindi, Bengali or Assamese: the patient's own words, not the rough English used to sort them. */
  if (summary && typeof speechIsForeign === "function" && speechIsForeign(words)) summary = "Said: " + words + "\n" + summary.split("\n").filter(function (l) { return /^(Filled from your words|Ticked in history)/.test(l); }).join("\n");
  if (summary) h += '<details class="cc-sum"><summary>What was heard, sorted</summary>' + _cEsc(summary).replace(/\n/g, "<br>") + "</details>";
  return h + (undoBtn || "");
}

/* ═══════════════════════════════════════════════════════════════ */
/* THE WHOLE EXAM IN YOUR OWN WORDS (founder ask, 2026-12-25)        */
/* Reads notes and shows a preview by eye; writes NOTHING until the  */
/* clinician confirms. Reworked in v1.19.78 after v1.19.76 wrote     */
/* false normals: each phrase keeps its own eye, a normal is never   */
/* written beside an abnormal, negated or "view" word, sentences on  */
/* family, past or not-done tests are not read; unread is shown.   */
/* ═══════════════════════════════════════════════════════════════ */
var EN_EYE = "(od|re|right(?: eye)?|os|le|left(?: eye)?|ou|both(?: eyes)?)";
var EN_SKIP = /\b(mother|father|mum|mom|dad|parent|sister|brother|sibling|family|fh|f\/h|history of|h\/o|hx of|previous|previously|last visit|last time|prior|earlier|ago|old notes|not done|not checked|not tested|not assessed|deferred|declined|refused|to be done|will do|planned|pending|unable|could ?not|couldn'?t|can'?t|cannot)\b/i;
var EN_BLOCK = /\b(except|but|apart from|other than|although|however|not|poor|hazy|limited|difficult|view|dense|cataract|opacit\w*|drusen|haem\w*|hem\w*|exudat\w*|detach\w*|tear|tears|hole|pale|pallor|swell\w*|swollen|edema|oedema|ulcer|scar\w*|infiltrat\w*|kp|keratic|narrow|closed|closure|shallow|occlu\w*|lesion|mass|naevus|nevus|atroph\w*|cupp\w*|notch\w*|thin\w*|glaucoma|suspicious|abnormal|irregular|raised|elevated|cells\s*[0-9.]*\s*\+|flare\s*[0-9.]*\s*\+|[1-4]\s*\+|grade\s*[1-6])\b/i;
function _enEyes(w) {
  w = String(w || "").toLowerCase();
  if (/^(od|re|right)/.test(w)) return ["od"];
  if (/^(os|le|left)/.test(w)) return ["os"];
  return ["od", "os"];
}
/* Measurement values with their eye, in either order ("RE 18 LE 20", "18 RE, 20 LE"). */
function _enByEye(cl, valRe) {
  var out = [], m;
  var eyeAt = new RegExp("\\b" + EN_EYE + "\\b", "i").exec(cl);
  var valAt = new RegExp("(" + valRe + ")", "i").exec(cl);
  var valueFirst = !!(eyeAt && valAt && valAt.index < eyeAt.index);
  var re = valueFirst
    ? new RegExp("(" + valRe + ")\\s*(?:mm\\s?hg)?\\s*\\b" + EN_EYE + "\\b", "gi")
    : new RegExp("\\b" + EN_EYE + "\\b\\s*[:=-]?\\s*(" + valRe + ")", "gi");
  while ((m = re.exec(cl))) {
    var v = valueFirst ? m[1] : m[m.length - 1], ey = valueFirst ? m[m.length - 1] : m[1];
    _enEyes(ey).forEach(function (e) { out.push({ eye: e, v: v }); });
  }
  return out;
}
var EN_VA = "(?:6|20)\\/\\d{1,3}(?:\\s?[+-]\\d)?|n\\d{1,2}|cf|hm|pl|npl";
var EN_RX = "(?:[+-]\\d{1,2}(?:\\.\\d{1,2})?|plano|pl)(?:\\s*(?:ds|sph))?(?:\\s*\\/\\s*[+-]\\d{1,2}(?:\\.\\d{1,2})?(?:\\s*(?:dc|cyl))?\\s*[x×@]\\s*\\d{1,3})?";

/* Qualitative findings, read phrase by phrase. `normal` writes only when the
   phrase has no blocking word; `grade` writes a number the clinician wrote. */
var EN_QUAL = [
  { re: /\b(clear lens(es)?|lens(es)? (is |are )?clear)\b/i, normal: true, label: "lens clear (LOCS 0)",
    put: function (e) { return [["sl." + e + ".ns", "0"], ["sl." + e + ".c", "0"], ["sl." + e + ".psc", "0"]]; } },
  { re: /\b(?:ns|nuclear sclerosis|nuclear)\s*(?:grade\s*)?([0-6])\b/i, label: "nuclear grade", put: function (e, m) { return [["sl." + e + ".ns", m[1]]]; } },
  { re: /\bpsc\s*(?:grade\s*)?([0-5])\b/i, label: "PSC grade", put: function (e, m) { return [["sl." + e + ".psc", m[1]]]; } },
  { re: /\bcortical\s*(?:grade\s*)?([0-5])\b/i, label: "cortical grade", put: function (e, m) { return [["sl." + e + ".c", m[1]]]; } },
  { re: /\b(ac (is )?quiet|quiet ac|no (ac )?cells( or flare)?|cells\s*0\b)/i, normal: true, label: "no cells or flare",
    put: function (e) { return [["sl." + e + ".cells", "0"], ["sl." + e + ".flare", "0"]]; } },
  { re: /\bcells\s*(0\.5\+|[1-4]\+)/i, label: "AC cells", put: function (e, m) { return [["sl." + e + ".cells", m[1]]]; } },
  { re: /\b(cornea (is )?(clear|normal)|clear cornea)\b/i, normal: true, label: "cornea clear", put: function (e) { return [["sl." + e + ".cornea", "Clear"]]; } },
  { re: /\b(angles? (are |is )?open|open angles?)\b(?!\s*(angle\s*)?(closure\s*)?glaucoma)/i, normal: true, label: "angles open",
    put: function (e) { return [["gon." + e + ".s", "Open"]]; } },
  { re: /\b(angles? (are |is )?(narrow|closed)|(narrow|closed) angles?)\b(?!\s*glaucoma)/i, label: "angles narrow or closed",
    put: function (e, m) { return [["gon." + e + ".s", /closed/i.test(m[0]) ? "Closed" : "Narrow"]]; }, allowBlock: true },
  { re: /\b(fundus (is )?(normal|healthy|wnl)|normal fundus)\b/i, normal: true, label: "fundus normal",
    put: function (e) { return [["fun." + e + ".disc", "Normal"], ["fun." + e + ".mac", "Normal"], ["fun." + e + ".periph", "Normal"]]; } },
  { re: /\b(macula (is )?(normal|healthy)|normal macula|good foveal reflex)\b/i, normal: true, label: "macula normal", put: function (e) { return [["fun." + e + ".mac", "Normal"]]; } },
  { re: /\b(retina (is )?flat|flat retina)\b/i, normal: true, label: "retina flat", put: function (e) { return [["fun." + e + ".periph", "Flat"]]; } },
  { re: /\bno (retinal )?breaks\b/i, normal: true, label: "no retinal breaks", put: function (e) { return [["fun." + e + ".periph", "No breaks"]]; } }
];

function examNoteParse(text) {
  var fills = [], unread = [];
  var put = function (path, v, from, label) { fills.push({ path: path, value: String(v).trim(), from: from, label: label }); };
  var clauses = String(text || "").split(/[\n;]+|\.(?=\s|$)/).map(function (c) { return c.trim(); }).filter(Boolean);
  clauses.forEach(function (cl) {
    var lc = cl.toLowerCase(), m, pairs, any = false;
    if (EN_SKIP.test(lc)) { unread.push({ text: cl, why: "about family, the past or a test not done today" }); return; }
    /* A sentence whose only eye word is OU / both ("AC quiet, clear lens OU")
       names both eyes for every part of it. */
    var _labels = cl.match(new RegExp("\\b" + EN_EYE + "\\b", "gi")) || [];
    var clauseHasEye = _labels.some(function (w) { return /^(od|re|right|os|le|left)/i.test(w); });
    /* Measurements: the whole sentence, values tied to an eye. */
    if (/\b(va|vision|acuity|ucva|bcva|pinhole)\b/.test(lc) && new RegExp(EN_VA, "i").test(lc)) {
      pairs = _enByEye(cl, EN_VA);
      if (pairs.length) {
        var best = /\b(bcva|best[- ]corrected|with (glasses|correction|specs)|corrected|cc)\b/.test(lc);
        pairs.forEach(function (p) { put("va." + p.eye + (best ? "_bva" : "_un"), p.v.toUpperCase(), cl, best ? "best-corrected acuity" : "unaided acuity"); });
        any = true;
      } else unread.push({ text: cl, why: "acuity with no eye named" });
    }
    if (/\b(iop|pressure|tension)\b/.test(lc)) {
      pairs = _enByEye(cl, "\\d{1,2}(?:\\.\\d)?");
      if (!pairs.length && (m = /\b(\d{1,2})\s*(?:\/|and|,|&)\s*(\d{1,2})\b/.exec(lc))) pairs = [{ eye: "od", v: m[1] }, { eye: "os", v: m[2] }];
      pairs = pairs.filter(function (p) { var n = parseFloat(p.v); return n >= 3 && n <= 80; });
      pairs.forEach(function (p) { put("iop." + p.eye, p.v, cl, "pressure"); });
      if (pairs.length) any = true; else unread.push({ text: cl, why: "pressure with no value read" });
    }
    if (/\b(c\/d|cd|cdr|cup[- ]?(?:to[- ])?disc)\b/.test(lc)) {
      pairs = _enByEye(cl, "0?\\.\\d{1,2}");
      if (!pairs.length && (m = /\b(0?\.\d{1,2})\s*(?:\/|and|,|&)\s*(0?\.\d{1,2})\b/.exec(lc))) pairs = [{ eye: "od", v: m[1] }, { eye: "os", v: m[2] }];
      if (!pairs.length && (m = /(?:^|\s)(0?\.\d{1,2})\b/.exec(lc)) && /\b(ou|both)\b/.test(lc)) pairs = [{ eye: "od", v: m[1] }, { eye: "os", v: m[1] }];
      pairs.forEach(function (p) { put("fun." + p.eye + ".cd_v", (p.v.charAt(0) === "." ? "0" : "") + p.v, cl, "cup:disc ratio"); });
      if (pairs.length) any = true; else unread.push({ text: cl, why: "cup:disc with no value or eye read" });
    }
    if (/\b(rx|refraction|subjective|ds|dc|sph|cyl)\b|[x×]\s*\d{1,3}\b/.test(lc)) {
      pairs = _enByEye(cl, EN_RX);
      pairs.forEach(function (p) {
        var r = /^([+-]\d{1,2}(?:\.\d{1,2})?|plano|pl)\D*?(?:\/\s*([+-]\d{1,2}(?:\.\d{1,2})?)\D*?[x×@]\s*(\d{1,3}))?/i.exec(p.v.trim());
        if (!r) return;
        put("rx." + p.eye + "_sph", /^pl/i.test(r[1]) ? "plano" : r[1], cl, "refraction");
        if (r[2]) { put("rx." + p.eye + "_cyl", r[2], cl, "refraction"); put("rx." + p.eye + "_ax", r[3], cl, "refraction"); }
      });
      if (pairs.length) any = true;
    }
    /* Qualitative findings: phrase by phrase, each with its own eye. */
    var phrases = [];
    cl.split(/,|\band\b|\bbut\b|\bwhile\b|\bwhereas\b|\bexcept\b/i).forEach(function (ph) {
      /* One part naming two eyes ("OD clear lens OS NS2", "clear lens RE PSC 2 LE")
         is cut at its eye words, keeping each eye with its own words. */
      var re = new RegExp("\\b" + EN_EYE + "\\b", "gi"), at = [], mm;
      while ((mm = re.exec(ph))) at.push({ i: mm.index, end: mm.index + mm[0].length });
      if (at.length < 2) { phrases.push(ph); return; }
      var before = !ph.slice(0, at[0].i).trim();
      var cuts = before ? at.map(function (a) { return a.i; }) : at.map(function (a) { return a.end; });
      var start = 0;
      cuts.forEach(function (c, k) { if (before && k === 0) return; phrases.push(ph.slice(start, c)); start = c; });
      phrases.push(ph.slice(start));
    });
    /* "except" splits too, and the phrase before it is marked as excepted. */
    var hasExcept = /\b(except|but|apart from|other than)\b/i.test(cl);
    phrases.forEach(function (ph) {
      ph = ph.trim(); if (!ph) return;
      var hit = false, eyeM = new RegExp("\\b" + EN_EYE + "\\b", "gi"), eyes = [], em;
      while ((em = eyeM.exec(ph))) eyes = eyes.concat(_enEyes(em[1]));
      eyes = eyes.filter(function (x, i) { return eyes.indexOf(x) === i; });
      if (!eyes.length) eyes = clauseHasEye ? null : ["od", "os"];
      EN_QUAL.forEach(function (q) {
        var mm = q.re.exec(ph);
        if (!mm) return;
        hit = true;
        if (!eyes) { unread.push({ text: ph, why: "no eye named in this part" }); return; }
        if (q.normal && (hasExcept || EN_BLOCK.test(ph.replace(q.re, " ")) || /\bno\b[^,]*\bview\b/i.test(ph))) {
          unread.push({ text: ph, why: "a normal next to an abnormal or unclear word; not written" }); return;
        }
        eyes.forEach(function (e) { q.put(e, mm).forEach(function (pv) { put(pv[0], pv[1], ph, q.label); }); });
      });
      if (hit) any = true;
      else if (any || clauseHasEye || EN_BLOCK.test(ph)) {
        /* A phrase in an exam sentence that names nothing it can read. */
        var measured = fills.some(function (f) { return f.from === cl; });
        var bare = ph.replace(new RegExp("\\b" + EN_EYE + "\\b", "gi"), " ").replace(/\b(va|bcva|ucva|vision|acuity|iop|pressure|rx|refraction|cdr|c\/d|cd)\b/gi, " ").trim();
        if (measured && !bare) return;
        if (!measured || !new RegExp(EN_VA + "|\\d", "i").test(ph)) unread.push({ text: ph, why: "not recognised" });
      }
    });
    if (!any && !unread.some(function (u) { return u.text === cl || cl.indexOf(u.text) >= 0; })) unread.push({ text: cl, why: "not recognised" });
  });
  /* Two writes to one box from the same note disagree: write neither. */
  var byPath = {};
  fills.forEach(function (f) { (byPath[f.path] = byPath[f.path] || []).push(f); });
  var clean = [];
  Object.keys(byPath).forEach(function (p) {
    var vs = byPath[p].map(function (f) { return f.value; });
    var words = vs.every(function (v) { return !/\d/.test(v); });
    if (vs.every(function (v) { return v === vs[0]; })) clean.push(byPath[p][0]);
    /* Two normal words for one box from the note ("retina flat, no breaks"): both, as written. */
    else if (words) clean.push({ path: p, value: vs.filter(function (v, i) { return vs.indexOf(v) === i; }).join(", "), from: byPath[p][0].from, label: byPath[p][0].label });
    else unread.push({ text: byPath[p].map(function (f) { return f.from; }).join(" / "), why: "two different values for one box" });
  });
  return { fills: clean, unread: unread };
}

function _enGet(o, path) { return path.split(".").reduce(function (x, k) { return x && x[k]; }, o); }
function _enSet(o, path, v) {
  var at = path.split("."), k = at.pop();
  var t = at.reduce(function (x, n) { if (!x[n] || typeof x[n] !== "object") x[n] = {}; return x[n]; }, o);
  t[k] = v;
}
/* The preview: what would be written, eye by eye, and what was not read. */
function examNotePreview(visit, text) {
  var r = examNoteParse(text), will = [], kept = [];
  r.fills.forEach(function (f) {
    var cur = visit ? _enGet(visit, f.path) : "";
    if (cur !== undefined && cur !== null && String(cur).trim() !== "") { if (String(cur) !== f.value) kept.push(f); return; }
    will.push(f);
  });
  return { will: will, kept: kept, unread: r.unread };
}
/* Write the confirmed preview: empty boxes only. Complaint only on request. */
function examNoteApply(visit, text, opts) {
  if (!visit) return { put: [], kept: [], unread: [] };
  var pv = examNotePreview(visit, text), put = [];
  pv.will.forEach(function (f) { _enSet(visit, f.path, f.value); put.push(f); });
  var restUsed = false;
  if (opts && opts.complaint && pv.unread.length && !String(visit.cc || "").trim()) {
    visit.cc = pv.unread.map(function (u) { return u.text; }).join(". "); restUsed = true;
  }
  visit.exam_note = String(text || "");
  visit.exam_note_put = put.map(function (p) { return { path: p.path, value: p.value }; }).concat(restUsed ? [{ path: "cc", value: visit.cc }] : []);
  return { put: put, kept: pv.kept, unread: pv.unread, restUsed: restUsed };
}
/* Undo: empty again only what it wrote and nobody has changed since. */
function examNoteUndo(visit) {
  if (!visit || !Array.isArray(visit.exam_note_put)) return 0;
  var n = 0;
  visit.exam_note_put.forEach(function (p) { if (String(_enGet(visit, p.path)) === String(p.value)) { _enSet(visit, p.path, ""); n++; } });
  visit.exam_note_put = [];
  return n;
}

var EN_LABEL = { "va": "Visual acuity", "iop": "Pressure", "fun": "Fundus", "rx": "Refraction", "sl": "Slit lamp", "gon": "Gonioscopy", "cc": "Complaint" };
var EXAM_NOTE_OPEN = false, EXAM_NOTE_PREVIEW = null;
function examNoteToggle() { EXAM_NOTE_OPEN = !EXAM_NOTE_OPEN; EXAM_NOTE_PREVIEW = null; if (typeof renderMain === "function") renderMain(); }
function _enPreviewHtml(pv) {
  var esc2 = (typeof escHtml === "function") ? escHtml : function (x) { return String(x); };
  var line = function (f) { return esc2((EN_LABEL[f.path.split(".")[0]] || "") + " · " + f.path.split(".").pop().replace(/^(od|os)_?/, "").replace(/_/g, " ") + ": " + f.value); };
  var h = '<div class="alert-box info" style="font-size:.6rem;line-height:1.5;margin-top:6px"><b>Check before anything is written</b>';
  ["od", "os"].forEach(function (e) {
    var rows = pv.will.filter(function (f) { return f.path.split(".").indexOf(e) >= 0 || f.path.indexOf("." + e + "_") >= 0 || f.path.indexOf(e + "_") === f.path.indexOf(".") + 1; });
    h += '<div><b>' + (e === "od" ? "OD (right)" : "OS (left)") + ':</b> ' + (rows.length ? rows.map(line).join("; ") : "nothing") + '</div>';
  });
  if (pv.kept.length) h += '<div>Left as already entered: ' + pv.kept.map(line).join("; ") + '</div>';
  if (pv.unread.length) h += '<div><b>Not read, so not written:</b> ' + pv.unread.map(function (u) { return "“" + esc2(u.text) + "” (" + esc2(u.why) + ")"; }).join("; ") + '</div>';
  h += '<button class="btn btn-p" style="font-size:.6rem;margin-top:4px" onclick="examNoteConfirm(false)"' + (pv.will.length ? '' : ' disabled') + '>Write these in</button> ';
  if (pv.unread.length) h += '<button class="btn btn-s" style="font-size:.6rem;margin-top:4px" onclick="examNoteConfirm(true)">Write these in, and the unread words as the complaint</button>';
  return h + '</div>';
}
function examNoteToolHtml() {
  var esc2 = (typeof escHtml === "function") ? escHtml : function (x) { return String(x); };
  var h = '<div class="dv"><span>The whole exam in your own words — optional</span></div>' +
    '<button class="btn btn-s" style="font-size:.62rem" onclick="examNoteToggle()">' + (EXAM_NOTE_OPEN ? '▾ Hide' : '▸ Write the exam as notes') + '</button>';
  if (!EXAM_NOTE_OPEN) return h;
  h += '<div style="margin-top:6px"><textarea id="examNoteTA" placeholder="e.g. VA RE 6/12 LE 6/9. BCVA RE 6/6 LE 6/6. Rx RE -1.50/-0.50x180 LE -1.25 DS. IOP 16/18. AC quiet, clear lens OU. Angles open. CDR 0.3/0.3. Fundus normal.">' +
    esc2(EXAM_NOTE_PREVIEW ? EXAM_NOTE_PREVIEW.text : ((typeof V !== "undefined" && V && V.exam_note) || "")) + '</textarea>' +
    '<button class="btn btn-s" style="font-size:.62rem;margin-top:4px" onclick="examNoteRun()">Read it</button>' +
    ((typeof V !== "undefined" && V && V.exam_note_put && V.exam_note_put.length) ? ' <button class="btn btn-s" style="font-size:.62rem;margin-top:4px" onclick="examNoteUndoNow()">Undo</button>' : '') +
    '<div style="font-size:.54rem;color:var(--sv);margin-top:3px">Nothing is written until you check what it read. It fills only empty boxes, eye by eye, and lists every phrase it could not read.</div>';
  if (EXAM_NOTE_PREVIEW) h += _enPreviewHtml(EXAM_NOTE_PREVIEW.pv);
  return h + '</div>';
}
function examNoteRun() {
  var el = (typeof document !== "undefined") ? document.getElementById("examNoteTA") : null;
  if (!el || typeof V === "undefined") return;
  EXAM_NOTE_PREVIEW = { text: el.value, pv: examNotePreview(V, el.value) };
  if (typeof renderMain === "function") renderMain();
}
function examNoteConfirm(withComplaint) {
  if (!EXAM_NOTE_PREVIEW || typeof V === "undefined") return;
  var r = examNoteApply(V, EXAM_NOTE_PREVIEW.text, { complaint: !!withComplaint });
  EXAM_NOTE_PREVIEW = null;
  if (typeof runDiagnosticEngine === "function") runDiagnosticEngine();
  if (typeof toast === "function") toast(r.put.length ? "Written into " + r.put.length + " boxes. Each step shows them." : "Nothing written.");
  if (typeof renderMain === "function") renderMain();
  if (typeof renderAdvisory === "function") renderAdvisory();
}
function examNoteUndoNow() {
  if (typeof V === "undefined") return;
  var n = examNoteUndo(V);
  if (typeof runDiagnosticEngine === "function") runDiagnosticEngine();
  if (typeof toast === "function") toast(n ? "Emptied the " + n + " boxes it had filled." : "Nothing to undo.");
  if (typeof renderMain === "function") renderMain();
}
