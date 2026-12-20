/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — SMART INTAKE                                          */
/*                                                                  */
/* Pre-visit questionnaire system:                                 */
/*   - Plain-language symptom questions                            */
/*   - Auto-population of CC, FOLDARS, symptom tokens              */
/*   - OSDI dry eye questionnaire with scoring                     */
/*   - SPEED dry eye questionnaire                                 */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

/* ═══════════════════════════════════════════════════════════════ */
/* OSDI — OCULAR SURFACE DISEASE INDEX                             */
/* 12 questions, 5-point scale (0-4)                               */
/* Score: 0-12 normal, 13-22 mild, 23-32 moderate, 33-100 severe  */
/* ═══════════════════════════════════════════════════════════════ */

var OSDI_QUESTIONS = [
  /* Section A: Ocular symptoms (past week) */
  {
    section: "Ocular Symptoms (past week)",
    questions: [
      { id: "osdi_1",  text: "Eyes that are sensitive to light?" }, { id: "osdi_2",  text: "Eyes that feel gritty?" },
      { id: "osdi_3",  text: "Painful or sore eyes?" }, { id: "osdi_4",  text: "Blurred vision?" },
      { id: "osdi_5",  text: "Poor vision?" }
    ]
  },
  /* Section B: Vision-related function */
  {
    section: "Vision-Related Function",
    questions: [
      { id: "osdi_6",  text: "Problems reading?" }, { id: "osdi_7",  text: "Problems driving at night?" },
      { id: "osdi_8",  text: "Problems working with a computer or bank machine?" }, { id: "osdi_9",  text: "Problems watching TV?" }
    ]
  },
  /* Section C: Environmental triggers */
  {
    section: "Environmental Triggers",
    questions: [
      { id: "osdi_10", text: "Eyes uncomfortable in windy conditions?" }, { id: "osdi_11", text: "Eyes uncomfortable in places with low humidity?" },
      { id: "osdi_12", text: "Eyes uncomfortable in air-conditioned areas?" }
    ]
  }
];

var OSDI_SCALE = [
  { value: 0, label: "None of the time" }, { value: 1, label: "Some of the time" }, { value: 2, label: "Half of the time" },
  { value: 3, label: "Most of the time" }, { value: 4, label: "All of the time" }
];

/* "Not applicable". The published form offers it for the function and
   environment items (6-12) only — a patient who does not drive cannot rate
   night driving — and the scoring leaves N/A items out of the count. Without
   it a non-driver could never complete the questionnaire, or had to answer 0,
   which lowers the score. Items 1-5 have no N/A. NEEDS_CLINICAL_REVIEW:
   confirm against the form you use (second full audit, 2026-10-27). */
var OSDI_NA = "na";
var OSDI_NA_FROM = 5;   /* zero-based: item 6 onwards */

/* ═══════════════════════════════════════════════════════════════ */
/* SPEED — STANDARD PATIENT EVALUATION OF EYE DRYNESS             */
/* 8 questions about symptoms + frequency                          */
/* ═══════════════════════════════════════════════════════════════ */

var SPEED_QUESTIONS = [
  { id: "speed_1", text: "Dryness, Grittiness, or Scratchiness" }, { id: "speed_2", text: "Soreness or Irritation" },
  { id: "speed_3", text: "Burning or Watering" }, { id: "speed_4", text: "Eye Fatigue" }
];

var SPEED_FREQUENCY = [
  { value: 0, label: "Never" },
  { value: 1, label: "Sometimes" },
  { value: 2, label: "Often" },
  { value: 3, label: "Constant" }
];

var SPEED_SEVERITY = [
  { value: 0, label: "No problem" },
  { value: 1, label: "Tolerable" },
  { value: 2, label: "Uncomfortable" },
  { value: 3, label: "Bothersome" },
  { value: 4, label: "Intolerable" }
];

/* ═══════════════════════════════════════════════════════════════ */
/* RENDER OSDI QUESTIONNAIRE                                       */
/* Returns HTML for the OSDI form                                  */
/* ═══════════════════════════════════════════════════════════════ */

/* Collapsible-tool state for the chief-complaint page (survives renderMain). */
var OSDI_OPEN = false;
function toggleOSDI() { OSDI_OPEN = !OSDI_OPEN; if (typeof renderMain === "function") renderMain(); }

/* A compact, collapsed-by-default OSDI entry point for the chief-complaint
   page. Shows the running score once answered. OSDI is a validated public
   dry-eye instrument (Schiffman 2000); scoring is the standard
   (sum × 25 / answered) with the published severity bands. Screening only —
   never auto-adds tokens; the clinician decides. */
function osdiTool() {
  var v = (typeof V !== "undefined" && V.osdi) ? V.osdi : null;
  var r = v ? calculateOSDI() : null;
  /* A severity only for a finished questionnaire — the same rule the form
     itself states. This badge used to show the running figure, so one answer
     of 4 read "score 100 (Severe Dry Eye)". */
  var badge = (r && r.complete)
    ? '<span style="font-size:.58rem;color:var(--sv)"> · score ' + r.score + (r.severity ? " (" + r.severity + ")" : "") + '</span>'
    : (r && r.answered + r.na > 0)
      ? '<span style="font-size:.58rem;color:var(--sv)"> · ' + (r.answered + r.na) + '/12 answered, not yet scored</span>'
      : '';
  var h = '<div class="dv"><span>Dry-Eye Score (OSDI) — optional</span></div>';
  h += '<button class="btn btn-s" style="font-size:.62rem" onclick="toggleOSDI()">' +
       (OSDI_OPEN ? '▾ Hide OSDI questionnaire' : '▸ Score dry-eye symptoms (OSDI)') + '</button>' + badge;
  if (OSDI_OPEN) h += '<div style="margin-top:8px">' + renderOSDI() + '</div>';
  return h;
}

function renderOSDI() {
  /* Initialize OSDI scores if needed */
  if (!V.osdi) V.osdi = { scores: [], total: null, severity: "" };
  if (!V.osdi.scores || V.osdi.scores.length === 0) {
    V.osdi.scores = [];
    for (var init = 0; init < 12; init++) {
      V.osdi.scores.push(null);
    }
  }

  var h = '<div class="card">';
  h += '<div class="card-t">OSDI Questionnaire</div>';
  h += '<div class="card-s">Ocular Surface Disease Index — dry eye severity assessment</div>';

  var qIndex = 0;

  for (var si = 0; si < OSDI_QUESTIONS.length; si++) {
    var section = OSDI_QUESTIONS[si];

    h += '<div class="dv"><span>' + section.section + '</span></div>';

    for (var qi = 0; qi < section.questions.length; qi++) {
      var q = section.questions[qi];
      var currentVal = V.osdi.scores[qIndex];

      h += '<div class="quest-q">';
      h += '<div class="quest-text">' + (qIndex + 1) + '. ' + q.text + '</div>';
      h += '<div class="quest-opts">';

      for (var oi = 0; oi < OSDI_SCALE.length; oi++) {
        var opt = OSDI_SCALE[oi];
        var isSel = currentVal === opt.value;
        h += '<span class="quest-opt' + (isSel ? " sel" : "") + '" ';
        h += 'onclick="setOSDIScore(' + qIndex + ',' + opt.value + ')">';
        h += opt.value;
        h += '</span>';
      }
      if (qIndex >= OSDI_NA_FROM) {
        h += '<span class="quest-opt' + (currentVal === OSDI_NA ? " sel" : "") + '" ' +
             'title="Not applicable — left out of the score" ' +
             'onclick="setOSDIScore(' + qIndex + ',\'' + OSDI_NA + '\')">N/A</span>';
      }

      h += '</div>';
      h += '<div style="font-size:.5rem;color:var(--sv);margin-top:2px">';
      for (var li = 0; li < OSDI_SCALE.length; li++) {
        if (li > 0) h += ' · ';
        h += OSDI_SCALE[li].value + '=' + OSDI_SCALE[li].label;
      }
      h += '</div>';
      h += '</div>';

      qIndex++;
    }
  }

  /* Score display */
  var osdiResult = calculateOSDI();
  h += '<div class="quest-score">';
  if (osdiResult.complete) {
    h += 'OSDI Score: <b>' + osdiResult.score.toFixed(1) + ' / 100</b>';
    h += '<br>Severity: <b>' + osdiResult.severity + '</b>';
  } else {
    h += 'Answer all 12 questions (N/A where it does not apply) to calculate OSDI score';
    if (osdiResult.answered + osdiResult.na > 0) {
      h += '<br><span style="font-size:.62rem;color:var(--sv)">' + (osdiResult.answered + osdiResult.na) + '/12 answered</span>';
    }
  }
  h += '</div>';

  h += '</div>';

  return h;
}

/* ═══════════════════════════════════════════════════════════════ */
/* SET OSDI SCORE                                                  */
/* ═══════════════════════════════════════════════════════════════ */

function setOSDIScore(index, value) {
  if (!V.osdi) V.osdi = { scores: [], total: null, severity: "" };
  if (!V.osdi.scores) {
    V.osdi.scores = [];
    for (var i = 0; i < 12; i++) V.osdi.scores.push(null);
  }

  /* Toggle — click same value to deselect */
  if (V.osdi.scores[index] === value) {
    V.osdi.scores[index] = null;
  } else {
    V.osdi.scores[index] = value;
  }

  /* Recalculate. The stored total and severity are what the dry-eye clinic
     shows as "already recorded", so they are set only for a finished
     questionnaire — never the running figure from a few answers. The score is
     never turned into an engine token: the clinician decides. */
  var result = calculateOSDI();
  V.osdi.total = result.complete ? result.score : null;
  V.osdi.severity = result.complete ? result.severity : "";

  renderMain();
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
  var said = parseComplaintText(words);
  parseComplaintText(String(words).replace(/\b(?:no|not|never|nil|without|denies|deny|don'?t|doesn'?t|didn'?t)\b/gi, " "))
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
  try { toks = parseComplaintText(typeof speechAnswered === "function" ? speechAnswered(V.cc || "") : (V.cc || "")); } catch (e) { toks = []; }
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
  var m = V.hxM || {}, o = V.hxO || {}, f = V.hxF || {}, so = V.hxS || {};
  if (o.conditions || o.surgeries) L.push("Ocular history: " + [o.conditions, o.surgeries].filter(Boolean).join("; ") + ".");
  if (m.conditions) L.push("Medical history: " + m.conditions + ".");
  if (m.medications) L.push("Medications: " + m.medications + ".");
  if (m.allergies) L.push("Allergies: " + m.allergies + ".");
  if (f.details) L.push("Family history: " + f.details + ".");
  if (so.occupation) L.push("Occupation: " + so.occupation + ".");
  if (so.smoking) L.push("Smoking: " + String(so.smoking).toLowerCase() + ".");
  if (so.vdu) L.push("Screen use: " + so.vdu + " hours a day.");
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
function _cEsc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

function speechConsultHtml(statusText, kind, summary, undoBtn) {
  var words = (typeof V !== "undefined" && V) ? (V.cc_dictation || V.cc || "") : "";
  if (typeof _sttActive !== "undefined" && _sttActive && typeof _sttRawBuffer !== "undefined") words = (_sttRawBuffer + " " + (_sttSession || "")).trim() || words;
  var h = '<div class="cc-status cc-' + _cEsc(kind) + '">' + (kind === "live" ? '<span class="cc-dot"></span>' : "") + _cEsc(statusText) + "</div>";
  var urgent = ((V && V.alerts) || []).filter(function (a) { return a && a.l === "urgent"; });
  if (urgent.length) h += '<div class="cc-urgent" role="alert">' + urgent.slice(0, 2).map(function (a) { return "⚠ " + _cEsc(a.m); }).join("<br>") + "</div>";
  var ask = (typeof speechAskNext === "function") ? speechAskNext(words, 3) : [];
  if (ask.length) {
    h += '<div class="cc-h">Ask next</div>' + ask.map(function (q) {
      var tk = _cEsc(q.token).replace(/[^a-z0-9_]/gi, "");
      return '<div class="cc-q"><span class="cc-qt">Any ' + _cEsc(String(q.label).toLowerCase()) + '?</span>' +
        '<button type="button" class="cc-yes" onclick="speechAskAnswer(\'' + tk + '\',true)">Yes</button>' +
        '<button type="button" class="cc-no" onclick="speechAskAnswer(\'' + tk + '\',false)">No</button></div>';
    }).join("");
  }
  var dn = (typeof speechAskText === "function") ? (/Said no to: (.*)$/m.exec(speechAskText(words)) || [])[1] : "";
  if (dn) h += '<div class="cc-said">Said no to: ' + _cEsc(dn) + "</div>";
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
  if (summary && speechIsForeign(words)) summary = "Said: " + words + "\n" + summary.split("\n").filter(function (l) { return /^(Filled from your words|Ticked in history)/.test(l); }).join("\n");
  if (summary) h += '<details class="cc-sum"><summary>What was heard, sorted</summary>' + _cEsc(summary).replace(/\n/g, "<br>") + "</details>";
  return h + (undoBtn || "");
}

/* Hindi, Bengali and Assamese (v1.14.0). speechGist() turns common eye-history words said in
   these languages (own script, or Roman letters from an English recogniser) into rough English for
   the offline organiser and puts a "no" said after a word in front of it. What was said is kept as
   said; the AI organiser reads the languages and dialects directly. "*" marks a stem that takes
   endings (চোখে, চকুত, आँखों). To be checked by a clinician who speaks each language. */
var GIST_PHRASES = [
  ["headache", "सिर दर्द*|सर दर्द*|सिरदर्द*|মাথা ব্যথা*|মাথাব্যথা*|মাথা ধর*|মূৰ বিষ*|মূৰৰ বিষ*|sir dard|sar dard|matha byatha|matha betha|mur bix|mur bikh"], ["photophobia", "रोशनी बर्दाश्त नहीं*|रोशनी से चुभ*|আলো সহ্য হয় না|আলো সহ্য করতে পারি না|পোহৰ সহ্য কৰিব নোৱাৰ*|পোহৰ সহিব নোৱাৰ*"], ["blurred vision.", "कम दिख*|কম দেখ*"], ["2 years", "দুবছৰ*|দুবছর*"],
  ["double vision", "दो दो दिख*|दोहरा दिख*|ডবল দেখ*|দুটো দেখ*|দুটা দেখ*|দুটাকৈ দেখ*|do do dikh*"], ["watering", "पानी आ*|पानी गिर*|জল পড়*|জল পরে|পানী ওল*|পানী পৰ*|চকুপানী*|pani aa*|jol pore|jol pora"], ["flashes of light", "बिजली जैसी चमक*|आलोर झलक*|আলোর ঝলক*|পোহৰ জিলিক*"], ["dark spots", "काले धब्बे|কালো দাগ|ক'লা দাগ|kale dhabbe"], ["right eye", "dan chokh|dayi aankh|dahini aankh"],
  ["left eye", "bam chokh|bayi aankh|baayi aankh"], ["both eyes", "dui chokh|duto chokh|dono aankh|dono aankhon"], ["gradually", "धीरे धीरे|धीरे-धीरे|ধীরে ধীরে|আস্তে আস্তে|লাহে লাহে|লাহে-লাহে|dhire dhire|aste aste|lahe lahe"], ["blood pressure", "ब्लड प्रेशर*|ब्लडप्रेशर*"], ["getting worse", "बढ़ रहा*|बढ़ता जा*|বাড়ছে|বাঢ়িছে|বাঢ়ি গৈছে"]
];
var GIST_WORDS = [
  ["eye", "आँख*|आंख*|नेत्र*|চোখ*|চক্ষু*|চকু*|aankh*|ankh*|chokh*|soku*|chaku*"], ["pain", "दर्द*|ব্যথা*|ব্যাথা*|বেথা*|বিষ*|dard|byatha|betha|bix|bikh"], ["blurred", "धुंधला*|धुँधला*|ঝাপসা*|অস্পষ্ট*|ধূসৰ*|dhundhla|dhundla|jhapsa"], ["redness", "लाल*|लाली|লাল*|ৰঙা*|laal|lal|ronga"], ["itching", "खुजली*|खुजला*|চুলকা*|খজুৱতি*|খজুৱা*|khujli|chulkani"],
  ["discharge", "कीचड़*|कीच|পিঁচুটি*|পিচুটি*|kichad|pichuti"], ["swelling", "सूजन*|सूज*|ফোলা*|ফুলে*|ফুলি*|ফুলা*|sujan|fola"], ["floaters", "मच्छर*|मक्खी*|মাছি*|মশা*|মহ|machhar"], ["flashes", "चमक*|ঝিলিক*|জিলিক*|chamak"], ["see.", "दिख*|দেখ*|dikh*"], ["sudden", "अचानक|एकदम|হঠাৎ*|হঠাতে|achanak|hothat"], ["right", "दाहिन*|दाईं|दायीं|दाएं|दाएँ|दायाँ|दायें|ডান*|সোঁ*|dayi|dayin|dahini|daye"],
  ["left", "बाईं|बायीं|बाएं|बाएँ|बायाँ|बायें|বাম*|বাঁ|বাওঁ*|bayi|baayi|baye"], ["both", "दोनों|দুয়োটা*|দুয়োখন*|দুয়ো|dono"], ["days", "दिन*|দিন*|din"], ["weeks", "हफ्त*|हफ़्त*|सप्ताह*|সপ্তাহ*|হপ্তা*|hafte|hafta"], ["months", "महीन*|মাস*|মাহ*|mahine|mahina"], ["years", "साल*|वर्ष*|বছর*|বছৰ*|বৎসৰ*|saal|bochor"], ["hours", "घंटे*|घंटा*|ঘণ্টা*|ghante"], ["yesterday", "कल|গতকাল|কাল|কালি|kal"],
  ["from", "से|থেকে|ধরে|পৰা|ধৰি|se|theke|dhore"], ["no.", "नहीं|नही|ना|न|না|নেই|নাই|নহয়|নোহোৱা|নাপায়|nahi|nahin|nai|nei"], ["yes", "हाँ|हां|জী|হ্যাঁ|হাঁ|haan|ha"], ["diabetes", "शुगर*|मधुमेह*|डायबिटीज*|सुगर*|সুগার*|ডায়াবেটিস*|ডায়াবেটিক*|বহুমূত্র*|চুগাৰ*|ডায়েবেটিছ*|মধুমেহ*"], ["blood pressure", "बीपी|रक्तचाप*|প্রেশার*|প্রেসার*|বিপি|রক্তচাপ*|প্ৰেছাৰ*|প্রেছার*|ৰক্তচাপ*"],
  ["thyroid", "थायराइड*|থাইরয়েড*|থাইৰইড*"], ["asthma", "दमा|অ্যাজমা*|হাঁপানি*|হাঁপানী*"], ["glasses", "चश्म*|চশম*|চছম*|chashma|choshma"], ["surgery", "ऑपरेशन*|आपरेशन*|অপারেশন*|অপাৰেচন*"], ["cataract", "मोतियाबिंद*|ছানি*"], ["glaucoma", "ग्लूकोमा*|গ্লুকোমা*|কালা মোতিয়া"], ["medicine", "दवा*|दवाई*|गोली*|ওষুধ*|ঔষধ*|দৰব*|টেবলেট*|ট্যাবলেট*|dawai|dawa|goli|oshudh"],
  ["drops", "ड्रॉप*|बूंद*|ড্রপ*"], ["allergy", "एलर्जी*|অ্যালার্জি*|এলার্জি*|এলাৰ্জি*"], ["father", "पिता*|पापा|बाबूजी|बाप|বাবা*|পিতা*|দেউতা*|papa|baba|deuta"], ["mother", "माँ|मां|माता*|मम्मी|মা|মায়ের|আই|মাক|maa|ma"], ["brother", "भाई*|ভাই*|ককাই*|bhai"], ["sister", "बहन*|বোন*|ভনী*|বাইদেউ*|behen"], ["family", "परिवार*|পরিবার*|পৰিয়াল*|parivar"],
  ["smoking", "सिगरेट*|बीड़ी*|धूम्रपान*|সিগারেট*|বিড়ি*|ধূমপান*|চিগাৰেট*|bidi"], ["alcohol", "शराब*|দারু*|মদ|sharab|daru"], ["work", "नौकरी*|काम|চাকরি*|কাজ*|চাকৰি*|কাম|naukri|kaam"], ["and", "और|आর|আর|এবং|আৰু|aur|ar|aru"], ["but", "लेकिन|पर|কিন্তু|lekin|kintu"],
  [".", "ওলাইছে|ওলায়|পড়ছে|পড়ে|লাগে|লাগছে|লাগিছে|है|हैं|था|थी|थे|हूँ|होता|होती|हुआ|हुई|गया|गई|আছে|ছিল|আছিল|হচ্ছে|হৈছে|হয়েছে|hai|hain|tha|thi"], ["wear", "পিন্ধ*|পরি|pindho"], ["taking", "लेता|लेती|लेते|खाता|खाती|खाते|খাই|খাচ্ছি|খাওঁ|খাইছোঁ|খাও|leta|leti|lete|khata"], ["", "জাতীয়|মতো|মত|মতন|যেন|কিছু|কিছুমান|जैसे|जैसा|जैसी|mein|raha|rahi|rahe|jaise|हो|रहा|रही|रहे|में|मे|को|का|की|के|ने|मेरी|मेरा|मेरे|मुझे|मैं|আমার|আমি|আমাৰ|মোৰ|মই|মোক|mera|meri|mere|mujhe|amar|ami|mor|moi"]
];
var GIST_NUM = { "एक": 1, "दो": 2, "तीन": 3, "चार": 4, "पाँच": 5, "पांच": 5, "छह": 6, "छः": 6, "सात": 7, "आठ": 8, "नौ": 9, "दस": 10, "बारह": 12, "पंद्रह": 15, "बीस": 20,
  "এক": 1, "দুই": 2, "দু": 2, "তিন": 3, "তিনি": 3, "চার": 4, "চাৰি": 4, "পাঁচ": 5, "ছয়": 6, "সাত": 7, "আট": 8, "আঠ": 8, "নয়": 9, "ন": 9, "দশ": 10, "দহ": 10, "বিশ": 20, "কুৰি": 20,
  ek: 1, do: 2, teen: 3, char: 4, paanch: 5, panch: 5, chhe: 6, saat: 7, aath: 8, nau: 9, das: 10, dui: 2, tin: 3, pach: 5, dosh: 10 };
var _gistTab = null;
function _gistTable() {
  if (_gistTab) return _gistTab;
  var exact = {}, stems = [];
  GIST_WORDS.forEach(function (e) { e[1].split("|").forEach(function (w) {
    if (/\*$/.test(w)) stems.push([w.slice(0, -1), e[0]]); else if (!(w in exact)) exact[w] = e[0];
  }); });
  stems.sort(function (a, b) { return b[0].length - a[0].length; });
  var ph = [];
  GIST_PHRASES.forEach(function (e) { e[1].split("|").forEach(function (w) {
    var star = /\*$/.test(w), b = w.replace(/\*$/, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "[\\s-]+");
    ph.push([new RegExp("(^|[\\s,.;।?!])" + b + (star ? "[\\u0900-\\u09FFa-z]*" : "") + "(?=$|[\\s,.;।?!])", "gi"), e[0]]);
  }); });
  return (_gistTab = { exact: exact, stems: stems, ph: ph });
}
/* Rough English, and how many of the words were read from the three languages. */
function speechGistInfo(text) {
  var t = String(text || "").normalize ? String(text || "").normalize("NFC") : String(text || "");
  t = t.replace(/[\u200c\u200d]/g, "").replace(/[\u0966-\u096f]/g, function (d) { return d.charCodeAt(0) - 0x966; })
    .replace(/[\u09e6-\u09ef]/g, function (d) { return d.charCodeAt(0) - 0x9e6; });
  var tab = _gistTable(), hits = 0;
  tab.ph.forEach(function (p) { t = t.replace(p[0], function (m, pre) { hits++; return pre + " " + p[1] + " "; }); });
  var units = /^(?:days|weeks|months|years|hours)$/;
  var toks = t.split(/(\s+|[,.;।?!])/), out = [];
  toks.forEach(function (w) {
    if (!w || /^\s+$/.test(w)) { out.push(w); return; }
    var lw = w.toLowerCase(), en = null, indic = /[\u0900-\u09ff]/.test(w);
    if (Object.prototype.hasOwnProperty.call(tab.exact, lw)) en = tab.exact[lw];
    else for (var i = 0; i < tab.stems.length; i++) {
      var st = tab.stems[i][0];
      if (lw.indexOf(st) === 0 && (indic || lw === st || /[\u0900-\u09ff]/.test(st))) { en = tab.stems[i][1]; break; }
    }
    if (w === "।") { out.push("."); return; }
    var cu = indic && en === null && /^(দু|দুই|তিন|তিনি|চার|চাৰি|পাঁচ|সাত|আট|আঠ|দশ|দহ|এক)(দিন|সপ্তাহ|মাস|মাহ|বছর|বছৰ|ঘণ্টা)/.exec(w);
    if (cu) en = GIST_NUM[cu[1] === "দু" ? "দুই" : cu[1]] + " " + ({ "দিন": "days", "সপ্তাহ": "weeks", "মাস": "months", "মাহ": "months", "ঘণ্টা": "hours" }[cu[2]] || "years");
    /* A verb that ends a clause in Bengali or Assamese (উড়ছে, আহিছে, দেখোঁ). */
    if (indic && en === null && /[\u0980-\u09ff](?:ছে|ছি|ছেন|ছিল|ইছে|িছে|োঁ|লাম)$/.test(w)) { out.push(" . "); hits++; return; }
    if (en === null) { out.push(w); return; }
    if (indic || lw.length > 3 || hits) hits++;
    out.push(en);
  });
  /* "दो दिन से" / "দুই দিন ধরে": the number before a unit, and "for". */
  for (var i = 0; i < out.length; i++) {
    if (!units.test(out[i])) continue;
    for (var j = i - 1; j >= 0 && /^\s*$/.test(out[j]); j--) {}
    if (j >= 0 && Object.prototype.hasOwnProperty.call(GIST_NUM, String(out[j]).toLowerCase())) out[j] = String(GIST_NUM[String(out[j]).toLowerCase()]);
  }
  var g = out.join("").replace(/\byesterday\s+from\b/gi, "since yesterday")
    .replace(/\b(\d+\s+(?:days|weeks|months|years|hours))\s+from\b/gi, "for $1");
  if (!hits) return { text: String(text || ""), hits: 0 };
  /* Said in Hindi, Bengali or Assamese order: "pain no" is "no pain", "metformin taking" is
     "taking metformin", "8 years sugar" is "sugar for 8 years", "father glaucoma" is "father has glaucoma". */
  var cl = g.replace(/\bboth eye\b/gi, "both eyes").split(/[,.;?!]+|\s+(?:and|but)\s+/), keep = [];
  cl.forEach(function (c) {
    var t = c.replace(/\s{2,}/g, " ").trim(), m;
    if (!t) return;
    if (/^(?:no|yes)$/i.test(t)) { if (keep.length && /^no$/i.test(t)) keep[keep.length - 1] = "no " + keep[keep.length - 1].replace(/^no\s+/i, ""); return; }
    if (/\S\s+no\b/i.test(t)) t = "no " + t.replace(/\bno\b/gi, " ").replace(/\s{2,}/g, " ").trim();
    if (/^(?:for|since) \d+ \w+$/i.test(t) && keep.length) { keep[keep.length - 1] += " " + t; return; }
    if ((m = /^((?:for|since) \d+ (?:days|weeks|months|years|hours))\s+(\S.*)$/i.exec(t))) t = m[2] + " " + m[1];
    if ((m = /^(\S.*?)\s+(taking|wear)(\s+(?:for|since) \d+ \w+)?\s*$/i.exec(t))) t = (m[2].toLowerCase() === "wear" ? "wears " : "taking ") + m[1] + (m[3] || "");
    t = t.replace(/^(no\s+)?(father|mother|brother|sister)\s+(?!has|had|is|was)(\S.*)$/i, function (x, n, r, y) { return r + (n ? " does not have " : " has ") + y; });
    keep.push(t.replace(/^(right|left) eye\b/i, "in the $1 eye").replace(/^both eyes?\b/i, "in both eyes"));
  });
  g = keep.join(". ").replace(/\b1 (day|week|month|year|hour)s\b/g, "1 $1");
  return { text: g.replace(/\bfrom\b/gi, "since").replace(/\s{2,}/g, " ").replace(/\s+([,.])/g, "$1").trim(), hits: hits };
}
function speechGist(text) { return speechGistInfo(text).text; }
/* Said in one of the three languages, so the box keeps the patient's words. */
function speechIsForeign(text) { return /[\u0900-\u09ff]/.test(String(text || "")) || speechGistInfo(text).hits >= 3; }
