/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — ADVISORY PANEL RENDERER                               */
/* Clinical alerts, differential diagnoses with evidence trails,   */
/* nudge suggestions, medication alerts, engine status              */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";


/* What the copilot column shows while it is deliberately withheld. Kept
   informative rather than blank, so it reads as a mode, not a fault. */
function advisoryHiddenPanel() {
  var tier = (typeof simTier === "function") ? simTier(SIM.tier) : { label: "Challenge", icon: "🔒" };
  var found = (V.symptoms || []).length;
  return '<div class="adv-h"><h3>Advisory</h3><span class="adv-badge">Hidden</span></div>' +
    '<div style="margin-top:12px;padding:12px;border:1px dashed var(--ms);border-radius:var(--r);text-align:center">' +
      '<div style="font-size:1.4rem;line-height:1">' + tier.icon + '</div>' +
      '<div style="font-size:.66rem;font-weight:600;margin-top:6px">Copilot off — ' + esc(tier.label) + ' tier</div>' +
      '<div style="font-size:.58rem;color:var(--sv);margin-top:4px;line-height:1.5">' +
        'The differential is withheld so the reasoning is yours. Keep examining, then commit — ' +
        'the engine\'s own ranking is revealed in the debrief so you can compare it against your thinking.' +
      '</div>' +
      '<div style="font-size:.58rem;color:var(--sl);margin-top:8px">' +
        '<b>' + found + '</b> finding(s) recorded so far</div>' +
      '<button class="btn btn-p" style="font-size:.6rem;margin-top:8px" onclick="simOpenAnswer()">Commit to a diagnosis</button>' +
    '</div>' +
    '<div style="font-size:.52rem;color:var(--sv);margin-top:8px;text-align:center">' +
      'Teaching mode on a simulated patient. The engine is running normally on real exams.</div>';
}

/* Findings as a clinician says them ("near blur"), not as the engine files them. */
function _inWords(list) {
  return escH(list.map(function (t) { return (typeof engineTokenLabel === "function") ? engineTokenLabel(t) : t; }).join(", "));
}

function renderAdvisory() {
  var el = document.getElementById("advEl");
  if (!el) return;

  /* ═══ SIMULATION: engine hidden at the harder teaching tiers ═══
     This is the pedagogic point of Challenge/OSCE — the student commits on
     their own reasoning and only then compares it against the engine. It is
     a TEACHING mode on a simulated patient (P.sim), never a real exam: the
     gate is driven by simEngineHidden(), which is false whenever a simulation
     is not running. Red-flag alerts are not suppressed here — they are simply
     not generated for the student, because in this mode the alert IS the
     answer being examined. */
  if (typeof simEngineHidden === "function" && simEngineHidden()) {
    el.innerHTML = advisoryHiddenPanel();
    return;
  }

  var h = '';

  /* ═══ HEADER ═══ */
  h += '<div class="adv-h">';
  h += '<h3>Advisory</h3>';
  h += '<span class="adv-badge">Evidence-Based</span>';
  /* Closes the slide-over panel on a phone or tablet (hidden on wide screens). */
  h += '<button class="adv-close" aria-label="Close the engine panel" onclick="document.body.classList.remove(\'engine-open\')">Close</button>';
  h += '</div>';


  /* ═══ CLINICAL ALERTS (always visible — safety never hides) ═══ */
  if (V.alerts && V.alerts.length > 0) {
    h += '<div class="adv-sec">Clinical Alerts</div>';
    /* Both halves are attacker-reachable. The MESSAGE is built from knowledge-
       base text, and the LEVEL lands inside a class attribute — where an
       unescaped quote breaks straight out into a new attribute. Alerts are
       also the one surface that must never be suppressed, so a crafted alert
       is the highest-value place in the app to inject.

       The level is additionally constrained to the known set rather than only
       escaped: a class is not free text, and an unknown value should render as
       the neutral style rather than as itself. */
    var ALERT_LEVELS = { urgent: 1, warn: 1, info: 1 };
    for (var ai = 0; ai < V.alerts.length; ai++) {
      var _al = V.alerts[ai] || {};
      var _lvl = Object.prototype.hasOwnProperty.call(ALERT_LEVELS, _al.l) ? _al.l : "info";
      h += '<div class="alert-box ' + _lvl + '">' + escH(_al.m) + '</div>';
    }
  }

  /* ═══ MEDICATION ALERTS (always visible) ═══ */
  if (typeof MEDICATION_OCULAR_EFFECTS !== "undefined" && V.hxM && V.hxM.medications) {
    var medAlerts = checkMedicationAlerts(V.hxM.medications);
    if (medAlerts.length > 0) {
      h += '<div class="adv-sec">Medication Alerts</div>';
      for (var mi = 0; mi < medAlerts.length; mi++) {
        var ma = medAlerts[mi];
        /* Drug name, effect and action all come from the medications data file,
           which a published bundle can extend. */
        h += '<div class="alert-box warn" style="font-size:.6rem"><b>' + escH(ma.drug) + '</b>: ' + escH(ma.effect) +
          (ma.action ? '<br><span style="color:var(--sl)">' + escH(ma.action) + '</span>' : '') +
          (ma.source ? '<br><span style="color:var(--sv);font-size:.52rem">Source: ' + escH(ma.source) + '</span>' : '') + '</div>';
      }
      /* CS-10. Stating the limit is the safety feature. A clinician who sees a
         drug list produce alerts will reasonably infer that the ones it does
         NOT produce were checked and cleared — and nothing here checks
         interactions at all. The absence of a safety net has to be visible,
         because an invisible absence reads as a green light. */
      h += '<div style="font-size:.54rem;color:var(--sv);margin-top:2px;line-height:1.4">' +
        'Ocular effects of individual drugs only. <b>Drug–drug and drug–condition ' +
        'interactions are not checked</b> — use your usual prescribing reference.</div>';
    }
  }

  /* ═══ DATA CHECK (M-5) — plausibility of entered numerics, advisory ═══
     Shown whether or not there is a differential yet, so a mistyped IOP or an
     impossible axis is caught early. Never blocks entry. */
  if (typeof clinValidateVisit === "function") {
    var dataIssues = clinValidateVisit(V, typeof P !== "undefined" ? P : null);
    if (dataIssues.length) {
      h += '<div class="adv-sec">Data check</div>';
      for (var di = 0; di < dataIssues.length; di++) {
        var iss = dataIssues[di];
        h += '<div class="alert-box ' + (iss.level === "error" ? "warn" : "info") + '" style="font-size:.58rem">' +
          (iss.level === "error" ? "⚠ " : "") + escH(iss.message) + '</div>';
      }
    }
  }

  /* ═══ CONTRADICTIONS (Phase 4 F-2) ═══
     Two individually-plausible values that cannot both be true. Shown beside
     the per-field data check because they are the same kind of help, but
     separated because a contradiction is a stronger statement than an
     implausible value — and because the CERTAIN ones are facts while the
     others are questions. Never blocks entry. */
  if (typeof clinContradictions === "function") {
    var contras = clinContradictions(V, typeof P !== "undefined" ? P : null);
    if (contras.length) {
      h += '<div class="adv-sec">Contradictions</div>';
      for (var cx = 0; cx < contras.length; cx++) {
        var ct = contras[cx];
        h += '<div class="alert-box ' + (ct.level === "error" ? "warn" : "info") +
          '" style="font-size:.58rem">' +
          (ct.level === "error" ? "⚠ " : "? ") + escH(ct.message) +
          (ct.why ? '<div style="color:var(--sl);margin-top:2px">' + escH(ct.why) + '</div>' : '') +
          '</div>';
      }
    }
  }

  /* ═══ WHAT CHANGED (Phase 4 F-6) ═══
     The engine re-runs on every keystroke and the list below silently
     redraws. This says what your last entry did to it — and, because the
     engine is deterministic over its tokens, when exactly one finding
     changed it can say so as cause rather than coincidence.

     Placed ABOVE the differential deliberately: an urgent alert that stopped
     showing is reported here, and that must be read before the new list. */
  if (typeof engineLastDiff === "function" && typeof engineDiffNarrate === "function") {
    var _lines = engineDiffNarrate(engineLastDiff(V));
    if (_lines.length) {
      h += '<div class="adv-sec">What changed</div>';
      /* Several lines with the same cause read as one repeated sentence;
         the cause is said once above them instead (v1.14.0). The text of
         each line, urgent ones included, is unchanged after it. */
      var _shown = _lines.slice(0, 6), _pre = null;
      /* v1.19.95: lines without that cause (a new alert) no longer stop the
         others from sharing it; the cause is said once, above its first line. */
      var _m0 = null; _shown.some(function (x) { _m0 = /^(Since your last entry(?: \([^)]*\))?): /.exec(x.text); return !!_m0; });
      if (_m0 && _shown.filter(function (x) { return x.text.indexOf(_m0[0]) === 0; }).length > 1) _pre = _m0[0];
      var _said = false;
      for (var wc = 0; wc < _shown.length; wc++) {
        var _ln = _shown[wc], _has = !!_pre && _ln.text.indexOf(_pre) === 0;
        if (_has && !_said) { h += '<div class="adv-cause" style="font-size:.58rem;color:var(--sl);margin:2px 0 4px">' + escH(_m0[1]) + ':</div>'; _said = true; }
        var _tx = _has ? _ln.text.slice(_pre.length).replace(/^new — /, "New: ") : _ln.text;
        h += '<div class="alert-box ' +
          (_ln.level === "urgent" ? "urgent" : (_ln.level === "warn" ? "warn" : "info")) +
          '" style="font-size:.58rem">' + escH(_tx) + '</div>';
      }
    }
  }

  /* A vision complaint with the eye examined and normal: what to check next
     (founder ask, 2026-12-25). Shown with or without a list. */
  h += blurWorkupHtml(V);
  /* The prescription's own diagnoses (myopia, astigmatism...), which no
     symptom-based condition lists on a refraction alone (live check, v1.19.90). */
  if (typeof rxDxSuggestHtml === "function") h += rxDxSuggestHtml(false);
  h += dxChangeHtml(V, !!(_lines && _lines.length));

  if (!V.dxList || V.dxList.length === 0) {
    /* Something WAS recorded but no condition is supported well enough to
       list. The engine no longer promotes a sub-floor guess to fill the gap,
       so say so rather than asking for data the clinician already entered. */
    var _entered = V.engine_tokens && V.engine_tokens.length > 0;
    h += '<div style="color:var(--sv);font-size:.64rem;margin-top:12px;padding:10px;border:1px dashed var(--ms);border-radius:var(--r);text-align:center;line-height:1.5">' +
      (_entered ? emptyDifferentialNote(V) : 'Enter symptoms and clinical data to generate diagnostic suggestions') + '</div>';
    el.innerHTML = h;
    return;
  }

  /* ═══ LEADING IMPRESSION (always visible — the headline answer) ═══ */
  var lead = V.dxList[0];
  var leadPct = (lead.prob * 100).toFixed(0);   /* match strength, not probability — see the note under the list */
  var leadConf = (lead.evidence && lead.evidence.confidence) ? lead.evidence.confidence : "";
  h += '<div class="adv-sec">Leading Impression</div>';
  h += '<div class="dx-row" style="flex-direction:column;align-items:stretch;gap:3px;padding:6px 8px;border:1px solid var(--fg);border-radius:var(--r)' +
    (lead.urgent ? ';border-left:3px solid var(--ur,#c0392b)' : '') + '">';
  h += '<div style="display:flex;align-items:center;gap:6px">';
  h += '<div class="dx-n" style="flex:1;font-weight:600">' + escHtml(lead.n) + (lead.urgent ? ' <span style="color:var(--ur,#c0392b);font-size:.5rem">· URGENT</span>' : '') + '</div>';
  h += lead.safetyOnly
    ? '<div class="dx-pct" title="Listed by a safety rule, not by match strength">safety</div>'
    : '<div class="dx-pct" title="Match strength (0-100), not a probability">' + leadPct + '</div>';
  h += '</div>';
  if (leadConf) h += '<div style="font-size:.5rem;color:var(--sv)">' + leadConf + ' confidence · best match, not most likely</div>';
  h += '<div style="font-size:.5rem;color:var(--sv);font-style:italic">Advisory only — clinical correlation required. Not a definitive diagnosis.</div>';
  h += dxInfoToggle(lead.n, "lead", lead);
  h += '</div>';

  /* ═══ TAB BAR — show ONE focused view at a time (less overwhelming) ═══ */
  var ntCount = (V.nextTests || []).length;
  h += '<div class="adv-tabs">' +
    advTabBtn("dx", "Differentials", V.dxList.length) +
    advTabBtn("next", "Check next", ntCount) +
    advTabBtn("map", "Reasoning", 0) +
    '</div>';

  h += '<div class="adv-tabpane">';

  /* ── TAB: DIFFERENTIALS (+ working problems) ── */
  if (ADV_TAB === "dx") {
    if (V.problemFoci && V.problemFoci.length > 1) {
      h += '<div class="adv-sec">Working Problems <span style="color:var(--sv);font-weight:400">· ' + V.problemFoci.length + ' independent</span></div>';
      for (var pf = 0; pf < V.problemFoci.length; pf++) {
        var foc = V.problemFoci[pf];
        h += '<div class="dx-row" style="flex-direction:column;align-items:stretch;gap:2px;padding:6px 0' +
          (foc.urgent ? ';border-left:2px solid var(--ur,#c0392b);padding-left:6px' : '') + '">';
        h += '<div style="display:flex;align-items:center;gap:6px"><div style="flex:1">' +
          '<div style="font-size:.5rem;text-transform:uppercase;letter-spacing:.04em;color:var(--sv)">' + foc.focus + (foc.urgent ? ' · URGENT' : '') + '</div>' +
          '<div class="dx-n">' + escHtml(foc.lead) + '</div></div>' +
          '<div class="dx-pct">' + (foc.confidence * 100).toFixed(0) + '%</div></div>';
        if (foc.candidates.length > 1) {
          var alts = [];
          for (var ca = 1; ca < foc.candidates.length; ca++) {
            var fc = foc.candidates[ca];
            alts.push(fc.n + ' ' + (fc.safetyOnly ? '(safety)' : (fc.prob * 100).toFixed(0) + '%'));
          }
          h += '<div class="dx-evidence"><span class="missing">vs ' + alts.join(' · ') + '</span></div>';
        }
        h += '</div>';
      }
    }
    h += '<div class="adv-sec">Differentials <span style="color:var(--sv);font-weight:400">· ranked</span></div>';

    /* KNOWLEDGE-BASE VERIFICATION STATE, stated once, here.
       (Added 2026-08-01 after an independent review found that a clinician
       had no way to know how much of the knowledge base a clinician had
       actually checked — the answer today is none of it.)

       Deliberately ONE line at the top rather than a badge on every row:
       with 394 of 394 entries unverified, per-row marking is noise that gets
       tuned out within a day, and alert fatigue on a safety marker is worse
       than no marker. When the verified share rises this becomes genuinely
       informative rather than uniform. */
    if (typeof KNOWLEDGE_ALL !== "undefined" && KNOWLEDGE_ALL.length) {
      var _kbVer = 0;
      for (var _kv = 0; _kv < KNOWLEDGE_ALL.length; _kv++) {
        if (KNOWLEDGE_ALL[_kv].review_status === "VERIFIED_BY_CLINICIAN") _kbVer++;
      }
      if (_kbVer < KNOWLEDGE_ALL.length) {
        h += '<div style="font-size:.5rem;line-height:1.4;color:var(--md);background:var(--sn);' +
          'border-radius:var(--r);padding:4px 6px;margin-bottom:5px">' +
          '<b>' + _kbVer + ' of ' + KNOWLEDGE_ALL.length + '</b> knowledge-base entries have been ' +
          'verified by a clinician. The rest are drafted and unreviewed — weigh them accordingly.' +
          '</div>';
      }
    }
    /* Six rows; a safety-gated entry ranked below them takes the place of the
       lowest-ranked ungated one (the engine does the same at eight) — "shown
       whatever it scores" has to include the panel. */
    var rows = V.dxList.slice(0, 6);
    var lateGated = V.dxList.slice(6).filter(function (x) { return x.gatedBecause; });
    for (var rg = rows.length - 1; rg >= 0 && rows.length + lateGated.length > 6; rg--) {
      if (!rows[rg].gatedBecause) rows.splice(rg, 1);
    }
    rows = rows.concat(lateGated);
    var maxToShow = rows.length;

    /* Which entries are tied with their neighbour.

       A routine dry-eye case returns three conditions all scoring exactly the
       same, and rendering them as an ordered list made the first read as "most
       likely". The engine is saying the opposite — that it cannot tell them
       apart — so an ordered list manufactures confidence it does not have.
       Ties are now shown as ties. (Safety Register CS-07 / HF-03.) */
    var tiedWithPrev = [];
    for (var ti = 0; ti < maxToShow; ti++) {
      tiedWithPrev[ti] = (ti > 0 && Math.abs(rows[ti].prob - rows[ti - 1].prob) < 0.005);
    }

    for (var di = 0; di < maxToShow; di++) {
      var d = rows[di];
      var pct = (d.prob * 100).toFixed(0);
      var ev = d.evidence || {};
      var tiedNext = (di + 1 < maxToShow && tiedWithPrev[di + 1]);
      var inTie = tiedWithPrev[di] || tiedNext;

      h += '<div class="dx-row' + (inTie ? ' dx-tied' : '') +
        '" style="flex-direction:column;align-items:stretch;gap:2px;padding:6px 0">';
      if (tiedWithPrev[di]) {
        h += '<div class="dx-tie-note">= equal match — the engine cannot separate this from the one above</div>';
      }
      h += '<div style="display:flex;align-items:center;gap:6px"><div style="flex:1">' +
        /* escHtml, not raw. A condition NAME is not local content: it comes
           from the knowledge base, which user-authored overlays and published
           cloud bundles both extend. A crafted name executed code here —
           proven in a browser, window.__xss set from the advisory panel, the
           most-viewed clinical surface in the app. Same class as the Phase 9
           P.age hole; see js/dom-escape.js. */
        '<div class="dx-n">' + escHtml(d.n) + '</div><div class="dx-icd">' + escHtml(d.icd) +
          (d.domain ? ' · ' + escHtml(d.domain) : '') + '</div></div>';
      h += '<div class="dx-bar"><div class="dx-bar-fill" style="width:' + pct + '%"></div></div>';
      /* A condition on the list only because a safety rule put it there has
         little or none of its own evidence yet; "0" beside it read as the
         engine contradicting itself. */
      h += d.safetyOnly
        ? '<div class="dx-pct" title="Listed by a safety rule — its own findings are not yet recorded. Not a match strength.">safety</div></div>'
        : '<div class="dx-pct" title="Match strength — how much of this condition\'s expected evidence is present. NOT a probability of having it.">' + pct + '</div></div>';
      /* Why it was force-surfaced. Shown ABOVE the evidence line and styled
         distinctly, because "you recorded flashes and floaters, so this is on
         the list whatever it scored" is the most useful sentence the engine
         can say — and it was previously appended to the end of a string
         nobody reads (Phase 4 F-5). */
      if (d.gatedBecause) {
        h += '<div class="dx-gated">Shown because: ' + escH(d.gatedBecause) + '</div>';
      }
      /* A finding that would count against it, explained by a second problem. */
      if (ev.setAside && ev.setAside.length) {
        h += '<div class="dx-evidence"><span class="missing">Not counted against (separate problem): ' + _inWords(ev.setAside) + '</span></div>';
      }
      /* Demoted, not removed, by a better-supported condition (stage 8). */
      if (d.lessLikelyGiven) {
        h += '<div class="dx-evidence"><span class="missing">Less likely given ' + escH(d.lessLikelyGiven) + '</span></div>';
      }
      /* On the list from the complaint alone (step 3): what would confirm it. */
      if (d.fromComplaint) {
        h += '<div class="dx-evidence"><span class="missing">From the complaint alone' + (d.fromComplaint.length ? '; confirm with: ' + _inWords(d.fromComplaint.slice(0, 3)) : '') + '</span></div>';
      }
      /* Lowered by a normal result that was entered (stage 8a). */
      if (d.lowerGivenNormal) {
        h += '<div class="dx-evidence"><span class="missing">' + (d.urgent ? 'Kept on the list although you recorded ' : 'Lowered: you recorded ') + escH(d.lowerGivenNormal) + '</span></div>';
      }
      if (ev.matched && ev.matched.length > 0) {
        h += '<div class="dx-evidence"><span class="matched">' + _inWords(ev.matched.slice(0, 4)) + '</span>' +
          (ev.matched.length > 4 ? '<span class="matched"> +' + (ev.matched.length - 4) + '</span>' : '') +
          (ev.missing && ev.missing.length > 0 ? ' · <span class="missing">check for: ' + _inWords(ev.missing.slice(0, 3)) + '</span>' : '') + '</div>';
      }
      h += dxInfoToggle(d.n, "d" + di, d);
      h += '</div>';
    }
    if (V.dxList.length > maxToShow) {
      h += '<div style="font-size:.54rem;color:var(--sv);text-align:center;padding:4px">+' + (V.dxList.length - maxToShow) + ' more — see Diagnosis page</div>';
    }
    /* What the number means. It is a match score — how much of the condition's
       expected evidence is present — and nothing has calibrated it against
       outcomes. Displayed bare as "75" rather than "75%" so it is not read as
       "75% likely", which is a frequency claim nobody has earned. */
    h += '<div class="dx-scale-note">Match strength (0–100): how much of each ' +
      'condition\'s expected evidence is present. <b>Not a probability</b> — ' +
      'it has not been calibrated against outcomes.</div>';
  }

  /* ── TAB: CHECK NEXT (the refinement loop + accuracy nudges) ── */
  if (ADV_TAB === "next") {
    if (V.nextTests && V.nextTests.length > 0) {
      h += '<div class="adv-sec">Check next <span style="color:var(--sv);font-weight:400">· tap to record</span></div>';
      for (var nt = 0; nt < V.nextTests.length; nt++) {
        var t = V.nextTests[nt];
        var ntWhy = (t.confirms && t.confirms.length ? "supports " + t.confirms[0] : "") +
                    (t.excludes && t.excludes.length ? (t.confirms && t.confirms.length ? " · " : "") + "rules out " + t.excludes[0] : "");
        h += '<div class="nudge" style="display:flex;flex-direction:column;align-items:stretch;gap:2px" onclick="navToField(\'' + t.target + '\',' + esc(JSON.stringify(t.label)) + ',' + esc(JSON.stringify(ntWhy)) + ')">';
        h += '<div style="display:flex;align-items:center;gap:6px"><span style="flex:1">🔬 ' + t.label + '</span>' +
          '<span style="font-size:.48rem;color:var(--sv);text-transform:uppercase">record →</span></div>';
        var impact = '';
        if (t.confirms && t.confirms.length) impact += '<span class="matched">supports ' + t.confirms[0] + (t.confirms.length > 1 ? ' +' + (t.confirms.length - 1) : '') + '</span>';
        if (t.excludes && t.excludes.length) impact += (impact ? ' · ' : '') + '<span class="missing">argues against ' + t.excludes[0] + (t.excludes.length > 1 ? ' +' + (t.excludes.length - 1) : '') + '</span>';
        if (impact) h += '<div style="font-size:.5rem">' + impact + '</div>';
        if (t.partNote) h += '<div style="font-size:.5rem;color:var(--sv)">' + escHtml(t.partNote) + '</div>';
        h += '</div>';
      }
    } else {
      h += '<div style="font-size:.6rem;color:var(--sv);padding:8px;text-align:center">Leading diagnosis is clear — no discriminating test needed right now.</div>';
    }
    /* Published clinical scales that the recorded findings make relevant.
       The scale asks the clinician for the few inputs it needs rather than
       inferring them, and shows no risk figure until they are answered. */
    if (typeof scalesRelevant === "function" && typeof scaleCardHtml === "function") {
      var relScales = scalesRelevant(V);
      for (var rs = 0; rs < relScales.length; rs++) h += scaleCardHtml(relScales[rs].id);
    }

    if (V.nudges && V.nudges.length > 0) {
      h += '<div class="adv-sec">Improve Accuracy</div>';
      for (var ni = 0; ni < V.nudges.length; ni++) {
        h += '<div class="nudge" onclick="nav(\'' + escAttrJs(V.nudges[ni].t) + '\')">→ ' + escHtml(V.nudges[ni].m) + '</div>';
      }
    }
  }

  /* ── TAB: REASONING — the live node-graph map is appended here by
        ui-flowmap.js (renderAdvisory wrapper), only when this tab is active. ── */


  /* ═══ ENGINE STATUS (only under the Reasoning tab) ═══ */
  if (ADV_TAB === "map") {
    var tokenCount = (typeof ENGINE_STATE !== "undefined" && ENGINE_STATE.tokens) ? ENGINE_STATE.tokens.length : 0;
    h += '<div style="margin-top:8px;padding:6px;border-top:1px solid var(--fg);font-size:.48rem;color:var(--sv)">Tokens: ' + tokenCount;
    if (typeof ENGINE_STATE !== "undefined" && ENGINE_STATE.routes && ENGINE_STATE.routes.length > 0) h += ' · Routes: ' + ENGINE_STATE.routes.join(", ");
    if (typeof KNOWLEDGE_ALL !== "undefined") h += ' · KB: ' + KNOWLEDGE_ALL.length + ' conditions';
    h += '</div>';
  }

  h += '</div>'; /* close .adv-tabpane */

  el.innerHTML = h;
}

/* Which advisory tab is active (Differentials / Check next / Reasoning). */
var ADV_TAB = "dx";
function setAdvTab(t) { ADV_TAB = t; renderAdvisory(); }
function advTabBtn(id, label, count) {
  return '<button class="adv-tab' + (ADV_TAB === id ? ' active' : '') + '" onclick="setAdvTab(\'' + id + '\')">' +
    label + (count ? ' <span class="adv-tab-n">' + count + '</span>' : '') + '</button>';
}


/* ═══════════════════════════════════════════════════════════════ */
/* "ⓘ ABOUT THIS CONDITION" TOGGLE                                  */
/* A per-diagnosis disclosure that expands a plain-language reference */
/* summary from knowledge/condition-info.js. This is REFERENCE prose  */
/* only — it never feeds the engine. Provisional AI-authored entries  */
/* carry a visible "pending clinician verification" badge so the       */
/* founder can tell verified from unverified content at a glance.      */
/* Conditions without an entry show a neutral "no summary yet" state   */
/* — nothing is fabricated on the fly (no-fabrication guardrail).      */
/* ═══════════════════════════════════════════════════════════════ */
var DX_INFO_OPEN = {}; /* keyed by row id ("lead", "d0"…) → bool */

function toggleDxInfo(rowId) {
  DX_INFO_OPEN[rowId] = !DX_INFO_OPEN[rowId];
  renderAdvisory();
}

function dxInfoToggle(name, rowId, dx) {
  var open = !!DX_INFO_OPEN[rowId];
  var h = '<div class="dx-info-wrap">';
  h += '<button class="dx-info-btn' + (open ? ' open' : '') + '" onclick="event.stopPropagation();toggleDxInfo(\'' + rowId + '\')" ' +
    'aria-expanded="' + (open ? 'true' : 'false') + '">' +
    '<span class="dx-info-i">ⓘ</span> About this condition <span class="dx-info-caret">' + (open ? '▾' : '▸') + '</span></button>';
  if (open) {
    /* Best available content: hand-authored rich summary, else a profile derived
       from the KB definition (so every condition has real, non-fabricated text). */
    var findFn = (typeof findCondition === "function") ? findCondition : null;
    var prettyFn = (typeof kbPrettyToken === "function") ? kbPrettyToken : null;
    var info = (typeof resolveConditionInfo === "function") ? resolveConditionInfo(name, findFn, prettyFn) : null;

    h += '<div class="dx-info-body">';
    if (info) {
      h += '<div class="dx-info-summary">' + escH(info.summary) + '</div>';
      if (info.facts && info.facts.length) {
        h += '<ul class="dx-info-facts">';
        for (var i = 0; i < info.facts.length; i++) h += '<li>' + escH(info.facts[i]) + '</li>';
        h += '</ul>';
      }
      /* Provenance line — verified prose vs. auto-derived from the definition.
         A founder sign-off in the Clinical Review Queue flips the live
         condition to VERIFIED_BY_CLINICIAN, which replaces the provisional
         warning with the attestation line. */
      var _verified = (typeof kbConditionVerified === "function") && kbConditionVerified(name);
      if (_verified && info.kind === "authored") {
        var _vc = (typeof findCondition === "function") ? findCondition(name) : null;
        h += '<div class="dx-info-verified">✓ Clinically verified' +
          (_vc && _vc.review_verified_on ? ' on ' + escH(_vc.review_verified_on) : '') +
          (_vc && _vc.review_verified_by ? ' by ' + escH(_vc.review_verified_by) : '') + '</div>';
      } else if (info.kind === "authored" && info.review) {
        h += '<div class="dx-info-review">⚠ Provisional reference summary — pending clinician verification. ' +
          'Not a source of clinical thresholds, doses, or statistics.</div>';
      } else if (info.kind === "derived") {
        h += '<div class="dx-info-derived">Auto-generated from this condition\'s definition in the knowledge base' +
          (info.icdStatus === "NEEDS_CLINICAL_REVIEW" ? ' · ICD code pending clinical review' : '') +
          '. A fuller written summary can be added in the KB editor.</div>';
      }
    } else {
      h += '<div class="dx-info-none">No information available for this condition.</div>';
    }

    /* ── ENGINE-CONNECTED: how THIS patient's findings map onto the condition ──
       Uses the live evidence the engine already computed for this differential.
       Display-only — the reference text never feeds scoring; this is the engine
       explaining itself, tying the reference card to the actual exam. */
    h += dxInfoInPatient(dx);

    h += '</div>';
  }
  h += '</div>';
  return h;
}

/* The "In this patient" block — engine evidence for one differential. */
function dxInfoInPatient(dx) {
  if (!dx || !dx.evidence) return '';
  var ev = dx.evidence;
  var pretty = (typeof kbPrettyToken === "function") ? kbPrettyToken : function (t) { return String(t).replace(/_/g, " "); };
  function chips(arr, cls, cap) {
    var out = '';
    for (var i = 0; i < arr.length && i < (cap || 6); i++) out += '<span class="dxip-chip ' + cls + '">' + escH(pretty(arr[i])) + '</span>';
    if (arr.length > (cap || 6)) out += '<span class="dxip-chip ' + cls + '">+' + (arr.length - (cap || 6)) + '</span>';
    return out;
  }
  var matched = ev.matched || [], missing = ev.missing || [], contra = ev.contradicted || [];
  if (!matched.length && !missing.length && !contra.length) return '';

  var h = '<div class="dxip">';
  h += '<div class="dxip-h">In this patient' +
    (typeof dx.prob === "number" ? ' <span class="dxip-prob">' + (dx.prob * 100).toFixed(0) + '% now</span>' : '') + '</div>';
  if (matched.length) h += '<div class="dxip-row"><span class="dxip-lbl matched">observed</span>' + chips(matched, "matched") + '</div>';
  if (missing.length) h += '<div class="dxip-row"><span class="dxip-lbl missing">would support</span>' + chips(missing, "missing") + '</div>';
  if (contra.length) h += '<div class="dxip-row"><span class="dxip-lbl contra">argues against</span>' + chips(contra, "contra") + '</div>';
  h += '<div class="dxip-foot">These are the engine\'s matched / missing / contradicting findings for the current exam — advisory only.</div>';
  h += '</div>';
  return h;
}


/* ═══════════════════════════════════════════════════════════════ */
/* MEDICATION ALERT CHECKER                                        */
/* Scans free-text medications field against MEDICATION database   */
/*                                                                  */
/* This was a second, independently written copy of the alias       */
/* matching in js/medication-checker.js — and it carried the same   */
/* bug: a bare indexOf matched "chloroquine" inside                 */
/* "hydroxychloroquine", so a patient on one drug raised alerts for */
/* two. Fixing the first copy would have left this one wrong, which */
/* is exactly why the matching rule now lives in ONE function that  */
/* both callers use.                                                */
/* ═══════════════════════════════════════════════════════════════ */

/* Founder decision 33 (2026-12-24): what the empty differential says once
   something was recorded. A child with reduced vision and nothing else gets
   the commonest causes and the first tests, not a blank: refractive error is
   the main cause of vision impairment in Indian school children (Rangavittal
   et al., Ophthalmic Epidemiol 2023;30(3):268-75, doi:10.1080/09286586.2022.2090006).
   No condition is listed, so no urgent row can be pushed off the list. */
function emptyDifferentialNote(V) {
  var t = (V && V.engine_tokens) || [];
  if (t.indexOf("paediatric_age") >= 0 && t.indexOf("reduced_vision") >= 0) {
    return "No condition fits the findings well enough to list yet. In a child, reduced vision on its own is most often " +
      "uncorrected refractive error or amblyopia: check pinhole acuity, then do a cycloplegic refraction and a cover test. " +
      "If vision stays reduced with correction, examine the fundus and look for another cause.";
  }
  return "No condition is supported strongly enough by the findings so far to list. Continue the examination.";
}

/* A vision complaint, and the lens, cornea, macula and retina were entered
   normal in both eyes (stage 8a rules, js/engine-exclusions.js). Sources:
   AAO Comprehensive Adult Medical Eye Evaluation PPP, Ophthalmology
   2021;128(1):P1-P29, doi 10.1016/j.ophtha.2020.10.024; a normal fundus can
   hide a maculopathy that OCT or multifocal ERG shows (Retin Cases Brief Rep
   2019;13(2):158-161, doi 10.1097/ICB.0000000000000548; J Neuroophthalmol
   2021;41(2):e205-e208, doi 10.1097/WNO.0000000000001041). */
/* "blur" is what a typed "blurred vision" records (live check, v1.19.89: the work-up never showed for it). */
var NORMAL_EXAM_VISION_TOKENS = ["blur", "reduced_vision", "gradual_blur", "distance_blur", "near_blur", "difficulty_reading", "fluctuating_blur"];
/* v1.19.82: a step-by-step work-up in place of one paragraph. Each step
   shows whether it was done and what was entered; the first one not done is
   the next step, with a button to it. Every result entered re-runs the
   engine, so an abnormal one raises the conditions it points to. Order and
   tests: AAO Comprehensive Adult PPP (above); refraction and pinhole first,
   cycloplegia under 40, then pupils, colour, fields and OCT, then
   electrodiagnostics before a functional cause is considered. */
var _wf = function (v, a) { return a.some(function (p) { var x = p.split(".").reduce(function (o, k) { return o && o[k]; }, v); return x != null && String(x).trim() !== ""; }); };
var BLUR_WORKUP = [
  { id: "rx", label: "Pinhole and refraction, with best-corrected acuity", step: "refraction",
    done: function (v) { return _wf(v, ["va.od_ph", "va.os_ph", "va.od_bva", "va.os_bva"]); },
    shown: function (v) { return (v.va.od_bva || "-") + " / " + (v.va.os_bva || "-") + " best corrected"; } },
  { id: "cyclo", label: "Cycloplegic refraction (under 40, or a child)", step: "refraction", when: function (v, age) { return age && age < 40; },
    done: function (v) { return _wf(v, ["rx.cyclo_od_sph", "rx.cyclo_os_sph"]); } },
  { id: "near", label: "Near vision, accommodation and convergence", step: "bv", when: function (v, age, t) { return t.indexOf("near_blur") >= 0 || t.indexOf("difficulty_reading") >= 0 || (age && age < 45); },
    done: function (v) { return _wf(v, ["bv.npc_b", "bv.acc_od", "bv.acc_ou"]); } },
  { id: "tears", label: "Tear break-up time, if the blur comes and goes", step: "slit_lamp", when: function (v, age, t) { return t.indexOf("fluctuating_blur") >= 0; },
    done: function (v) { return _wf(v, ["sl.od.but", "sl.os.but"]); } },
  { id: "pupils", label: "Pupils for an afferent defect (RAPD)", step: "pupil", done: function (v) { return _wf(v, ["pupil.rapd"]); } },
  { id: "colour", label: "Colour vision and Amsler grid", step: "neuro", done: function (v) { return _wf(v, ["neuro.cv.status", "neuro.amsler"]); } },
  { id: "field", label: "Visual field", step: "investigations", done: function (v) { return _wf(v, ["inv.vf_md_od", "inv.vf_md_os", "inv.vf_pattern"]); } },
  { id: "oct", label: "OCT of the macula and nerve fibre layer", step: "investigations", done: function (v) { return _wf(v, ["inv.oct_cst_od", "inv.oct_cst_os", "inv.oct_rnfl_od", "inv.oct_rnfl_os"]); } }
];
function blurWorkup(V) {
  var t = (V && V.engine_tokens) || [];
  if (!NORMAL_EXAM_VISION_TOKENS.some(function (x) { return t.indexOf(x) >= 0; })) return null;
  if (typeof normalResultsFired !== "function") return null;
  var fired = normalResultsFired(V).map(function (r) { return r.id; });
  if (!["lens_clear", "macula_normal", "periphery_normal"].every(function (x) { return fired.indexOf(x) >= 0; })) return null;
  /* v1.19.92: a cornea left blank (a note that says "clear lens" and nothing
     of the cornea) starts the work-up with recording it; a cornea with a
     finding may explain the blur, so then there is no work-up. */
  var corneaOk = fired.indexOf("cornea_clear") >= 0;
  if (!corneaOk && ["od", "os"].some(function (e) { return V.sl && V.sl[e] && String(V.sl[e].cornea || "").trim(); })) return null;
  var age = (typeof P !== "undefined" && P && parseFloat(P.age)) || 0;
  var steps = BLUR_WORKUP.filter(function (s) { return !s.when || s.when(V, age, t); }).map(function (s) {
    /* v1.19.97: a part marked unreliable is not done, and a declined part is not offered as next. */
    var untrusted = typeof sectionUnreliable === "function" && !!sectionUnreliable(V, s.step);
    var declined = typeof sectionStatusRaw === "function" && sectionStatusRaw(V, s.step) === "not_done";
    return { label: s.label, step: s.step, done: !!s.done(V) && !untrusted, declined: declined,
      note: (untrusted || declined) && typeof sectionNoteForStep === "function" ? sectionNoteForStep(V, s.step) : "",
      shown: s.shown && s.done(V) ? s.shown(V) : "" };
  });
  if (!corneaOk) steps.unshift({ label: "Cornea at the slit lamp, both eyes (not recorded yet)", step: "slit_lamp", done: false, shown: "" });
  var next = steps.filter(function (s) { return !s.done && !s.declined; })[0] || null;
  return { steps: steps, next: next, corneaOk: corneaOk };
}
function normalExamNote(V) {
  var w = blurWorkup(V);
  if (!w) return "";
  return (w.corneaOk ? "The cornea, lens, macula and retina are" : "The lens, macula and retina are") + " recorded normal in both eyes, so the blur is not explained yet." +
    (w.next ? " Next: " + w.next.label.toLowerCase() + "." : " Every step is done.");
}
function blurWorkupHtml(V) {
  var e = escHtml;
  var w = blurWorkup(V);
  if (!w) return "";
  var h = '<div class="alert-box info" style="font-size:.58rem;line-height:1.5"><b>Blur not explained yet:</b> ' + (w.corneaOk ? 'the cornea, lens, macula and retina are' : 'the lens, macula and retina are') + ' recorded normal in both eyes. Work through these; each result you enter updates the list.<ol style="margin:4px 0 0 16px;padding:0">';
  w.steps.forEach(function (s) {
    var isNext = w.next && s.label === w.next.label;
    h += '<li>' + (s.done ? '✓ ' : '') + (isNext ? '<b>' : '') + e(s.label) + (isNext ? '</b> <button class="btn btn-s" style="font-size:.5rem;padding:1px 5px" onclick="nav(\'' + s.step + '\')">Go</button>' : '') +
      (s.shown ? ' <span style="color:var(--sv)">(' + e(s.shown) + ')</span>' : '') + (s.note ? ' <span style="color:var(--sv)">· ' + e(s.note) + '</span>' : '') + '</li>';
  });
  var gaps = w.steps.filter(function (s) { return s.declined; });
  h += '</ol>' + (w.next ? '' : gaps.length ? '<div style="margin-top:4px"><b>Not finished:</b> ' + e(gaps.map(function (s) { return s.label; }).join("; ")) + ' not done. Record it, or the reason it cannot be done, before a functional cause is considered.</div>' : '<div style="margin-top:4px"><b>All done and normal:</b> refer for electrodiagnostic tests (ERG, VEP) and to neuro-ophthalmology before a functional cause is considered, and record what was done.</div>');
  return h + '</div>';
}

/* What changed since the last result entered (v1.19.82). Compared with the
   list as it stood before the last change of findings, for this visit only. */
var _ADV_PREV = null, _ADV_DIFF = [];
var _advWords = function (list) { return list.map(function (t) { return (typeof engineTokenLabel === "function") ? engineTokenLabel(t) : t; }).join(", "); };
function dxChangeLines(V) {
  var toks = (V.engine_tokens || []).slice().sort();
  /* v1.19.100, found on the live site: visits carry no id of their own, so a
     new patient was compared with the last one ("Off the list: …"). The open
     visit's id (CV) and the patient (CP) say which visit this is. */
  var vid = [typeof CP !== "undefined" ? CP : "", typeof CV !== "undefined" ? CV : "", (V && (V.visit_id || V.id || V.created)) || ""].join("|");
  var now = (V.dxList || []).map(function (d, i) { return { n: d.n, pos: i, prob: d.prob, low: d.lowerGivenNormal || "", urgent: !!d.urgent }; });
  /* A normal result changes the list without adding a token, so the list itself is the key. */
  var key = toks.join(",") + "|" + now.slice(0, 8).map(function (d) { return d.n + ":" + Math.round(d.prob * 100) + ":" + d.low; }).join(";");
  if (!_ADV_PREV || _ADV_PREV.vid !== vid) { _ADV_PREV = { vid: vid, key: key, toks: toks, list: now }; _ADV_DIFF = []; return _ADV_DIFF; }
  if (_ADV_PREV.key === key) return _ADV_DIFF;
  var added = toks.filter(function (x) { return _ADV_PREV.toks.indexOf(x) < 0; }), removed = _ADV_PREV.toks.filter(function (x) { return toks.indexOf(x) < 0; });
  var before = {}; _ADV_PREV.list.forEach(function (d) { before[d.n] = d; });
  var why = function (name) {
    var c = (typeof findCondition === "function") ? findCondition(name) : null;
    if (!c) return [];
    var pro = (c.req || []).concat(c.sup || []).concat(c.tests || []), con = c.con || [];
    return { up: added.filter(function (x) { return pro.indexOf(x) >= 0; }), down: added.filter(function (x) { return con.indexOf(x) >= 0; }).concat(removed.filter(function (x) { return pro.indexOf(x) >= 0; })) };
  };
  var lines = [];
  now.slice(0, 6).forEach(function (d) {
    var cn = d.n, b = before[cn], w = why(cn);
    if (!b || b.pos > 7) lines.push({ t: "New on the list: " + cn, r: w.up && w.up.length ? "you entered " + _advWords(w.up) : "" });
    else if (d.pos < b.pos && d.prob - b.prob > 0.03) lines.push({ t: "Up: " + cn + " (" + Math.round(b.prob * 100) + " to " + Math.round(d.prob * 100) + ")", r: w.up && w.up.length ? "you entered " + _advWords(w.up) : "" });
  });
  _ADV_PREV.list.slice(0, 5).forEach(function (b) {
    var bn = b.n, d = now.filter(function (x) { return x.n === bn; })[0], w = why(bn);
    if (d && (d.pos <= b.pos || b.prob - d.prob <= 0.03)) return;
    var r = d && d.low ? "you recorded " + d.low : (w.down && w.down.length ? "you entered " + _advWords(w.down) : "");
    lines.push({ t: (d ? "Down: " + bn + " (" + Math.round(b.prob * 100) + " to " + Math.round(d.prob * 100) + ")" : "Off the list: " + bn), r: r });
  });
  if (now[0] && _ADV_PREV.list[0] && now[0].n !== _ADV_PREV.list[0].n) { lines.unshift({ t: "Now leading: " + now[0].n, r: "" }); }
  _ADV_PREV = { vid: vid, key: key, toks: toks, list: now };
  _ADV_DIFF = lines.slice(0, 5);
  return _ADV_DIFF;
}
/* One "What changed" (live check, v1.19.87 showed two). When the panel above
   already said what came in, moved or left, add only what it cannot see: a
   normal result you recorded that lowered a condition. */
function dxChangeHtml(V, aboveShown) {
  var e = escHtml;
  var L = dxChangeLines(V);
  if (aboveShown) L = L.filter(function (l) { return /^you recorded /.test(l.r || ""); });
  if (!L.length) return "";
  return '<div class="alert-box info" style="font-size:.56rem;line-height:1.5">' + (aboveShown ? '' : '<b>What changed with your last entry</b>') +
    L.map(function (l) { return '<div>' + e(l.t) + (l.r ? ': <span style="color:var(--sv)">' + e(l.r) + '</span>' : '') + '</div>'; }).join("") +
    ((V.nextTests && V.nextTests.length) ? '<div>Next to check: ' + e(V.nextTests[0].label) + '</div>' : '') + '</div>';
}

function checkMedicationAlerts(medicationText) {
  if (!medicationText || typeof MEDICATION_OCULAR_EFFECTS === "undefined") return [];

  var text = String(medicationText).toLowerCase();
  var alerts = [];

  for (var i = 0; i < MEDICATION_OCULAR_EFFECTS.length; i++) {
    var med = MEDICATION_OCULAR_EFFECTS[i];

    var found = false;
    for (var a = 0; a < med.aliases.length; a++) {
      /* medAliasMatches lives in js/medication-checker.js, which loads first.
         Guarded so this panel still renders if that module is absent. */
      var hit = (typeof medAliasMatches === "function")
        ? medAliasMatches(text, med.aliases[a])
        : text.indexOf(String(med.aliases[a]).toLowerCase()) >= 0;
      if (hit) { found = true; break; }
    }

    /* Decision 24: read the mention as the engine does. "No steroids" and
       "allergic to doxycycline" showed the drug's alerts. Past use still counts. */
    if (found && typeof medMentionStatus === "function" && typeof medStatusCountsAsExposure === "function" &&
        !medStatusCountsAsExposure(medMentionStatus(text, med.aliases[a]))) found = false;

    if (found) {
      /* Add each effect as a separate alert */
      for (var e = 0; e < med.effects.length; e++) {
        var eff = med.effects[e];
        alerts.push({
          drug: med.drug,
          effect: eff.condition + ' (risk: ' + eff.risk + ', onset: ' + eff.onset + ')',
          action: eff.action,
          risk: eff.risk,
          source: med.source || ""
        });
      }
    }
  }

  /* Sort by risk level */
  var riskOrder = { "high": 0, "moderate": 1, "low": 2 };
  alerts.sort(function(a, b) {
    /* "|| 3" turned high (0) into 3, so high risk sorted LAST (decision 24). */
    var ra = Object.prototype.hasOwnProperty.call(riskOrder, a.risk) ? riskOrder[a.risk] : 3;
    var rb = Object.prototype.hasOwnProperty.call(riskOrder, b.risk) ? riskOrder[b.risk] : 3;
    return ra - rb;
  });

  return alerts;
}
