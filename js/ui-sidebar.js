/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — SIDEBAR RENDERER                                      */
/* 22-step navigation with category grouping, what was examined on  */
/* each step (js/section-status.js), nudge suggestions, and the     */
/* knowledge base summary                                           */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";


/* ── Collapsed stages ─────────────────────────────────────────────
   Remembered per user across visits, because a clinician who never runs
   Investigations should not have to fold it away every single exam.
   Nothing is hidden from the engine — collapsing is purely visual, and a
   group containing the step being worked on always opens. */
var SB_COLLAPSE_KEY = "entopic_sidebar_collapsed";
var _sbCollapsed = null;

function sbCollapsedMap() {
  if (_sbCollapsed) return _sbCollapsed;
  try { _sbCollapsed = JSON.parse(localStorage.getItem(SB_COLLAPSE_KEY) || "{}"); }
  catch (e) { _sbCollapsed = {}; }
  return _sbCollapsed;
}

function sbGroupCollapsed(cat) { return !!sbCollapsedMap()[cat]; }

function sbToggleGroup(cat) {
  var m = sbCollapsedMap();
  if (m[cat]) delete m[cat]; else m[cat] = true;
  try { localStorage.setItem(SB_COLLAPSE_KEY, JSON.stringify(m)); } catch (e) {}
  renderSidebar();
}

/* Does an alert belong to this step? Shown whether or not the step is done:
   a finished pressure check with an urgent reading still needs acting on.
   Answers "urgent" (solid red, as in the side panel), "warn" (an outline, so
   a reminder never looks like an emergency) or "". */
function sbStepAlert(id) {
  if (id === "pupil" && V.pupil && (V.pupil.rapd === "OD" || V.pupil.rapd === "OS")) return "urgent";
  var words = { iop: ["IOP"], fundus: ["fundus", "disc"] }[id];
  if (!words) return "";
  return (V.alerts || []).reduce(function (worst, a) {
    if (worst === "urgent" || !words.some(function (w) { return String(a.m || "").indexOf(w) >= 0; })) return worst;
    return a.l === "warn" || a.l === "info" ? "warn" : "urgent";
  }, "");
}

/* Counted as finished: examined in full, or deliberately not assessed.
   Coding, Report and Prescription hold no answers of their own, so they are
   neither done nor left. */
function sbDone(st) { return st.cover === "full" || st.cover === "skipped"; }

function renderSidebar() {
  var el = document.getElementById("sidebarEl");
  if (!el) return;

  /* ── Which steps are actually showing, grouped by stage ──
     Built first so a group header can report its own progress and know
     whether it contains the active step (a collapsed group is force-opened
     when the step inside it is the one being worked on). */
  var groups = [], byCat = Object.create(null), states = Object.create(null);
  var count = { done: 0, part: 0, left: 0 }, nextLeft = null, at = -1, flat = [];
  STEPS.forEach(function (s) {
    if (s.opt && !(typeof moduleOn === "function" && moduleOn(s.opt))) return;
    if (s.clinic && !(typeof clinicStepOn === "function" && clinicStepOn(s.id))) return;
    if (!byCat[s.c]) { byCat[s.c] = { cat: s.c, steps: [] }; groups.push(byCat[s.c]); }
    byCat[s.c].steps.push(s);
    var st = states[s.id] = examStepState(s.id);
    if (V.step === s.id) at = flat.length;
    flat.push(s);
    if (st.cover === "view") return;
    if (sbDone(st)) count.done++; else if (st.cover === "part") count.part++; else count.left++;
  });
  /* The next step still to do, after this one first, then from the top. */
  flat.slice(at + 1).concat(flat.slice(0, Math.max(at, 0))).some(function (s) {
    if (states[s.id].cover === "view" || sbDone(states[s.id])) return false;
    nextLeft = s; return true;
  });

  var h = "";

  /* ── Step list, one collapsible band per stage ── */
  groups.forEach(function (grp) {
    var counted = grp.steps.filter(function (s) { return states[s.id].cover !== "view"; });
    var doneN = counted.filter(function (s) { return sbDone(states[s.id]); }).length;
    var hasActive = grp.steps.some(function (s) { return s.id === V.step; });
    /* A group holding the current step is always open, whatever was toggled. */
    var collapsed = sbGroupCollapsed(grp.cat) && !hasActive;

    h += '<div class="sb-cat' + (collapsed ? " collapsed" : "") + '"' +
        ' onclick="sbToggleGroup(\'' + escAttrJs(grp.cat) + '\')">' +
      '<span class="sb-cat-arrow">▾</span>' + escHtml(grp.cat) +
      (collapsed && doneN < counted.length ? '<span class="sb-cat-dot"></span>' : '') +
      (counted.length ? '<span class="sb-cat-count">' + doneN + '/' + counted.length + '</span>' : '') +
    '</div>';

    h += '<div class="sb-group' + (collapsed ? " collapsed" : "") + '"' +
      ' id="sbg_' + grp.cat.replace(/[^a-z0-9]+/gi, "_") + '" data-g="' + escHtml(grp.cat) + '">';

    grp.steps.forEach(function (s) {
      var st = states[s.id], active = V.step === s.id, line = ssLine(st, s.id), alertOn = sbStepAlert(s.id);
      var words = ssWords(st, s.id), lines = line ? line.split("\n") : [];
      var said = [s.l, words].concat(lines.filter(function (x) { return x !== words; }), alertOn ? "has an " + (alertOn === "urgent" ? "urgent " : "") + "alert" : []).filter(Boolean).join(". ");
      h += '<div class="sb-item ss-' + st.cover + (active ? " act" : "") + '"' + (active ? ' aria-current="step"' : '') +
        ' aria-label="' + escHtml(said) + '" title="' + escHtml(lines.join(". ") || words) + '"' +
        ' onclick="sbGo(\'' + escAttrJs(s.id) + '\')">' +
        '<span class="sb-num">' + escHtml(s.n) + '</span>' +
        '<span class="sb-tx"><span class="sb-l">' + escHtml(s.l) + '</span>' +
          lines.map(function (x) { return '<span class="sb-line">' + escHtml(x) + '</span>'; }).join("") + '</span>' +
        (alertOn ? '<b class="sb-alert' + (alertOn === "urgent" ? "" : " soft") + '" aria-hidden="true">!</b>' : '') +
        (st.cover === "view" ? '' : ssMarkHtml(st.cover, st.finding)) +
      '</div>';
    });
    h += '</div>';   /* .sb-group */
  });

  /* ── Progress, and the shortest way to what is left ── */
  h += '<div class="sb-prog"><b>' + count.done + ' done</b>' + (count.part ? ' · ' + count.part + ' part done' : '') + ' · ' + count.left + ' to do' +
    (nextLeft ? '<button type="button" class="sb-next" onclick="sbGo(\'' + escAttrJs(nextLeft.id) + '\')">Next to do: ' + escHtml(nextLeft.l) + '</button>' : '') +
    '<div class="sb-key" aria-label="What the marks mean">' +
      [["full", "Examined or recorded"], ["part", "Part done"], ["skipped", "Not assessed, with a reason"], ["carried", "Copied from last visit"], ["none", "Nothing yet"]]
        .map(function (k) { return '<span>' + ssMarkHtml(k[0]) + k[1] + '</span>'; }).join("") +
      '<span>' + ssMarkHtml("full", true) + 'Has findings</span>' +
    '</div></div>';

  /* ── Nudge section ── */
  if (V.nudges && V.nudges.length > 0) {
    h += '<div class="sb-nudges"><div class="sb-nudges-t">Suggested next</div>';
    V.nudges.forEach(function (n) {
      /* The engine suggests a step until it is finished with Continue. If it has
         been examined, say so rather than send the clinician back to look. */
      var had = !n.notDone && !n.repeat && states[n.t] && states[n.t].cover === "full";
      h += '<div class="nudge" onclick="sbGo(\'' + escAttrJs(n.t) + '\')">→ ' + escHtml(n.m) +
        (had ? ' ' + ssMarkHtml("full") + '<span class="ss-sr">, already examined</span>' : '') + '</div>';
    });
    h += '</div>';
  }

  /* ── KB version ── */
  if (typeof KB_META !== "undefined") {
    h += '<div class="sb-kb">KB v' + escHtml(KB_META.version) + ' · ' + escHtml(KB_META.conditions) + ' conditions</div>';
  }

  /* Only when something changed: typing refreshes this list, and replacing
     identical markup would drop a keyboard user's place in it. */
  if (el._sbHtml !== h) { el.innerHTML = h; el._sbHtml = h; }
  var here = (typeof CV !== "undefined" ? CV : "") + "|" + V.step;
  if (el._sbHere !== here) { el._sbHere = here; sbShowCurrent(el); }
  renderMobileSteps(groups, states, count, flat, at);
  /* Voice typing, smart intake and practice cases change the record and call
     only this. The open page's own marks must not lag behind the list. */
  if (typeof sectionUiKeepUp === "function") sectionUiKeepUp();
}

/* Bring the current step into the list's own window when it has moved out of
   it: "Continue" walked off the bottom, and the next patient's exam opened on
   step 1 with the list still at the end. Not called while someone scrolls. */
function sbShowCurrent(el) {
  var a = el && el.querySelector && el.querySelector(".sb-item.act");
  if (!a || !a.getBoundingClientRect) return;
  var r = a.getBoundingClientRect(), b = el.getBoundingClientRect();
  if (!b.height) return;
  /* On a phone the step bar lies over the end of the list; its room is the
     list's own bottom padding. */
  var under = parseFloat(window.getComputedStyle(el).paddingBottom) || 0;
  if (r.top >= b.top && r.bottom <= b.bottom - under) return;
  el.scrollTop += r.top - b.top - b.height / 3;
}

/* Go to a step; on a phone, also put the step list away. */
function sbGo(id) {
  if (document.body) document.body.classList.remove("steps-open");
  nav(id);
}
function sbToggleSteps() {
  if (document.body) document.body.classList.toggle("steps-open");
  sbShowCurrent(document.getElementById("sidebarEl"));
}

/* On a phone the sidebar is a drawer. This bar shows the step and progress,
   with back and forward buttons, a list of every step with its state in
   words, and the button that opens the full step list. CSS hides it on wider
   screens, where the sidebar is always there. */
function renderMobileSteps(groups, states, count, flat, at) {
  var el = document.getElementById("mstepEl");
  if (!el) return;
  at = Math.max(at, 0);
  var sign = { full: "✓", part: "◐", skipped: "⊘", carried: "↺", none: "○", view: "" };
  var opts = "";
  groups.forEach(function (g) {
    opts += '<optgroup label="' + escHtml(g.cat) + '">';
    g.steps.forEach(function (st) {
      var x = states[st.id], w = ssWords(x, st.id);
      opts += '<option value="' + escHtml(st.id) + '"' + (st.id === V.step ? " selected" : "") + '>' +
        escHtml((sign[x.cover] ? sign[x.cover] + " " : "") + st.n + ". " + st.l + (x.cover === "none" || !w ? "" : " (" + w.toLowerCase() + ")")) + '</option>';
    });
    opts += '</optgroup>';
  });
  var prev = flat[at - 1], next = flat[at + 1];
  var h =
    '<button class="mstep-arrow" aria-label="Previous step"' + (prev ? ' onclick="nav(\'' + escAttrJs(prev.id) + '\')"' : ' disabled') + '>\u2039</button>' +
    '<label class="mstep-pick"><span class="mstep-of">Step ' + (at + 1) + ' of ' + flat.length + ' \u00b7 ' + count.done + ' done' +
        (count.part ? ' \u00b7 ' + count.part + ' part' : '') + ' \u00b7 ' + count.left + ' to do</span>' +
      '<select aria-label="Go to step" onchange="nav(this.value)">' + opts + '</select></label>' +
    '<button class="mstep-arrow mstep-all" aria-label="Show all steps and what was examined" onclick="sbToggleSteps()">\u2630</button>' +
    '<button class="mstep-arrow" aria-label="Next step"' + (next ? ' onclick="nav(\'' + escAttrJs(next.id) + '\')"' : ' disabled') + '>\u203a</button>';
  if (el._sbHtml !== h) { el.innerHTML = h; el._sbHtml = h; }
}
