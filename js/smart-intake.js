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
      { id: "osdi_1",  text: "Eyes that are sensitive to light?" },
      { id: "osdi_2",  text: "Eyes that feel gritty?" },
      { id: "osdi_3",  text: "Painful or sore eyes?" },
      { id: "osdi_4",  text: "Blurred vision?" },
      { id: "osdi_5",  text: "Poor vision?" }
    ]
  },
  /* Section B: Vision-related function */
  {
    section: "Vision-Related Function",
    questions: [
      { id: "osdi_6",  text: "Problems reading?" },
      { id: "osdi_7",  text: "Problems driving at night?" },
      { id: "osdi_8",  text: "Problems working with a computer or bank machine?" },
      { id: "osdi_9",  text: "Problems watching TV?" }
    ]
  },
  /* Section C: Environmental triggers */
  {
    section: "Environmental Triggers",
    questions: [
      { id: "osdi_10", text: "Eyes uncomfortable in windy conditions?" },
      { id: "osdi_11", text: "Eyes uncomfortable in places with low humidity?" },
      { id: "osdi_12", text: "Eyes uncomfortable in air-conditioned areas?" }
    ]
  }
];

var OSDI_SCALE = [
  { value: 0, label: "None of the time" },
  { value: 1, label: "Some of the time" },
  { value: 2, label: "Half of the time" },
  { value: 3, label: "Most of the time" },
  { value: 4, label: "All of the time" }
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
  { id: "speed_1", text: "Dryness, Grittiness, or Scratchiness" },
  { id: "speed_2", text: "Soreness or Irritation" },
  { id: "speed_3", text: "Burning or Watering" },
  { id: "speed_4", text: "Eye Fatigue" }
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
  Object.keys(den).forEach(function (t) { if (lab[t]) no.push(String(lab[t]).toLowerCase()); });
  var out = ask.length ? "Ask next: " + ask.map(function (q) { return "any " + String(q.label).toLowerCase() + "?"; }).join(" · ") : "";
  if (no.length) out += (out ? "\n" : "") + "Said no to: " + no.slice(0, 6).join(", ") + ".";
  return out;
}

