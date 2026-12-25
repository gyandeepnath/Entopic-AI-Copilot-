/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — SECTION STATUS UI                                     */
/*                                                                  */
/* The screen half of js/section-status.js: the "⊘ Not assessed"    */
/* header button, the reason picker, and the completeness summary   */
/* that goes on the report.                                         */
/*                                                                  */
/* And the marks that show what was examined (v1.17): the bar at    */
/* the top of each step, the badge on each part, the eye columns,   */
/* the key boxes, and boxes still holding a starting value.         */
/*                                                                  */
/* Load order: after section-status.js and dom-escape.js.           */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

/* Show the button only where "not assessed" is a meaningful statement.
   Called from nav(), alongside updateWNLButton(). */
function updateNotDoneButton() {
  var btn = document.getElementById("hdrNotDone");
  if (!btn) return;
  var applies = (typeof V !== "undefined" && V && typeof sectionStatusApplies === "function" &&
                 sectionStatusApplies(V.step));
  btn.style.display = applies ? "" : "none";
  if (!applies) return;

  /* If it is already marked not-done, the button becomes the way to undo it. */
  var cur = sectionStatus(V, V.step);
  if (cur === "not_done") {
    btn.textContent = "⊘ Not assessed — undo";
    btn.classList.add("is-on");
  } else {
    btn.textContent = "⊘ Not assessed";
    btn.classList.remove("is-on");
  }
}

/* Ask why, then record it. A reason is what turns "not done" into a clinical
   decision rather than an omission, so it is asked for rather than optional —
   but "Other" accepts free text and an empty answer still records the state,
   because refusing to save the statement would be worse than saving it bare. */
function sectionUiAskNotDone() {
  if (typeof V === "undefined" || !V || typeof sectionStatusSet !== "function") return;
  var step = V.step;

  if (sectionStatus(V, step) === "not_done") {
    sectionStatusSet(step, "");
    sectionUiAfterChange();
    return;
  }

  if ((typeof stepHasData === "function" && stepHasData(step, V)) || sectionHasEvidence(step, V)) {
    alert("This section already has findings recorded, so it cannot be marked " +
          "as not assessed.\n\nClear the findings first if that is what you meant.");
    return;
  }

  var list = NOT_DONE_REASONS.map(function (r, i) { return (i + 1) + ". " + r; }).join("\n");
  var ans = window.prompt(
    "Record " + sectionLabel(step) + " as NOT ASSESSED.\n\n" +
    "This is stored as a deliberate clinical decision and appears on the report.\n\n" +
    "Why?\n" + list + "\n\nEnter a number, or type your own reason:", "");
  if (ans === null) return;               /* cancelled — change nothing */

  var reason = String(ans).trim();
  var n = parseInt(reason, 10);
  if (n >= 1 && n <= NOT_DONE_REASONS.length && String(n) === reason) {
    reason = NOT_DONE_REASONS[n - 1];
  }

  sectionStatusSet(step, "not_done", reason);
  sectionUiAfterChange();
}

function sectionUiAskUnreliable() {
  if (typeof V === "undefined" || !V || typeof sectionUnreliableSet !== "function") return;
  var step = V.step;
  if (sectionUnreliable(V, step)) { sectionUnreliableSet(step, null); sectionUiAfterChange(); return; }
  var list = UNRELIABLE_REASONS.map(function (r, i) { return (i + 1) + ". " + r; }).join("\n");
  var ans = window.prompt("Mark the " + sectionLabel(step) + " results as UNRELIABLE.\n\nThey stay in the record, are not counted as normal, and the next visit is told.\n\nWhy?\n" + list + "\n\nEnter a number, or type your own reason:", "");
  if (ans === null) return;
  var reason = String(ans).trim(), n = parseInt(reason, 10);
  if (n >= 1 && n <= UNRELIABLE_REASONS.length && String(n) === reason) reason = UNRELIABLE_REASONS[n - 1];
  sectionUnreliableSet(step, reason);
  sectionUiAfterChange();
}

function sectionUiAfterChange() {
  if (typeof runDiagnosticEngine === "function") runDiagnosticEngine();
  if (typeof renderSidebar === "function") renderSidebar();
  if (typeof renderMain === "function") renderMain();
  if (typeof renderAdvisory === "function") renderAdvisory();
  updateNotDoneButton();
}

/* The completeness block for the report. Three lists, because a reader needs
   all three: what was examined, what was deliberately declined, and what
   nobody said anything about. The third is the one that is normally invisible
   and is the reason this exists. */
function sectionStatusReportBlock(visit) {
  var v = visit || (typeof V !== "undefined" ? V : null);
  if (!v || typeof sectionStatusSummary !== "function") return "";
  var s = sectionStatusSummary(v);
  var notDone = sectionStatusNotDone(v);
  var untouched = sectionStatusUntouched(v);

  var h = '<div class="rpt-sec"><div class="rpt-sec-t">Examination completeness</div>';
  h += '<div class="rpt-line">' + (s.assessed + s.normal) + ' of ' +
       STATUS_SECTIONS.length + ' sections assessed' +
       (s.partial.length ? ' (' + s.partial.length + ' in part)' : '') +
       (s.not_done ? ', ' + s.not_done + ' deliberately not assessed' : '') +
       (s.untouched ? ', ' + s.untouched + ' not recorded' : '') + '.</div>';

  /* A slit lamp of the right eye alone is not a slit lamp of both. */
  if (s.partial.length) {
    h += '<div class="rpt-line"><b>Assessed in part:</b><ul>';
    s.partial.forEach(function (x) {
      h += '<li>' + escHtml(x.label) + (x.missing.length ? ' — not recorded: ' + escHtml(x.missing.join(", ")) : '') + '</li>';
    });
    h += '</ul></div>';
  }

  if (notDone.length) {
    h += '<div class="rpt-line"><b>Deliberately not assessed:</b><ul>';
    notDone.forEach(function (x) {
      h += '<li>' + escHtml(x.label) + (x.reason ? ' — ' + escHtml(x.reason) : '') + '</li>';
    });
    h += '</ul></div>';
  }

  var unrel = typeof sectionUnreliableList === "function" ? sectionUnreliableList(v) : [];
  if (unrel.length) {
    h += '<div class="rpt-line"><b>Results marked unreliable:</b><ul>' + unrel.map(function (x) {
      return '<li>' + escHtml(x.label) + ' — ' + escHtml(x.reason) + '</li>'; }).join("") + '</ul></div>';
  }

  if (untouched.length) {
    /* Deliberately plain. This is not an accusation; it is what the record
       actually says, and a reader is entitled to know it. */
    h += '<div class="rpt-line"><b>No record either way:</b> ' +
         untouched.map(function (x) { return escHtml(x.label); }).join(", ") + '.</div>';
  }

  h += '</div>';
  return h;
}


/* ═══════════════════════════════════════════════════════════════ */
/* WHAT WAS EXAMINED — the marks on screen (v1.17)                 */
/*                                                                  */
/* Every state has its own SHAPE and its own WORDS; colour only     */
/* repeats them. The marks are added to the page after it is drawn  */
/* (sectionUiDecorate, called from renderMain), so the 22 page      */
/* functions keep one job and a new page is marked by adding its    */
/* parts to EXAM_BLOCKS in js/section-status.js.                    */
/* ═══════════════════════════════════════════════════════════════ */

/* Boxes the eye should find first: the ones the engine's urgent alerts and
   safety checks read, and the ones the report and referral are built on.
   The diagnosis and plan boxes (.dxc) get the same frame in css.
   Which boxes belong here is the founder's to change. */
var EXAM_KEY_BOXES = ["P.age", "V.hxM.allergies", "V.va.od_bva", "V.va.os_bva", "V.sl.od.vh", "V.sl.os.vh", "V.sl.od.cells", "V.sl.os.cells",
  "V.iop.od", "V.iop.os", "V.pupil.rapd", "V.fun.od.cd_v", "V.fun.os.cd_v", "V.plan.followup", "V.plan.ref_urgency"];

/* Dilation is something done to the eye, not an examination of it. */
function ssIsExam(step) { return step !== "dilation" && typeof sectionStatusApplies === "function" && sectionStatusApplies(step); }

/* The state in words. Used on screen, in the step list and for screen readers. */
function ssWords(st, step) {
  var exam = ssIsExam(step);
  switch (st.cover) {
    case "full": return st.normal ? (exam ? "Examined, normal" : "Asked, nothing to report")
      : (exam ? "Examined" : "Recorded") + (st.finding ? ", findings" : "");
    case "part": return "Part done" + (st.finding ? ", findings" : "");
    case "skipped": return "Not assessed";
    case "carried": return "From last visit";
    case "view": return "";
    default: return exam ? "Not examined" : "Not recorded";
  }
}
function ssMarkHtml(cover, finding) {
  return '<i class="ss-m ss-m-' + cover + (finding ? " ss-m-find" : "") + '" aria-hidden="true"></i>';
}

/* The lines under a step's name: what is there, then what is missing, each on a
   line of its own so that "RAPD OS" is never read as still to do. */
function ssLine(st, step) {
  if (st.cover === "view") return "";
  if (st.cover === "skipped") return "Not assessed" + (st.reason ? "\n" + st.reason : "");
  if (st.cover === "none") return "";
  var brief = examStepBrief(step);
  brief = brief.charAt(0).toUpperCase() + brief.slice(1);
  if (st.cover === "carried") return (brief ? brief + "\n" : "") + "From last visit, not confirmed";
  if (st.cover === "part") return (brief ? brief + "\n" : "") + "Not yet: " + st.missing.join(", ");
  return brief || ssWords(st, step);
}

/* The bar under a step's title. */
function ssBarHtml(step) {
  var st = examStepState(step);
  if (st.cover === "view") return "";
  var exam = ssIsExam(step), h = '<div class="ss-bar ss-' + st.cover + '" id="ssBar" role="status">' +
    '<span class="ss-state">' + ssMarkHtml(st.cover, st.finding) + '<b>' + escHtml(ssWords(st, step)) + '</b></span>';

  if (st.cover === "part" && st.missing.length) h += '<span class="ss-say">Not yet: ' + escHtml(st.missing.join(", ")) + '</span>';
  else if (st.cover === "skipped") h += '<span class="ss-say">' + (st.reason ? escHtml(st.reason) + ". " : "") + 'This is on the report. Entering anything below replaces it.</span>';
  if (examFilledByNormal(step)) h += '<span class="ss-say">The number was filled by ✓ Normal, not measured. Type over it if you measured one.</span>';
  else if (step === "fundus" && examNoCupDisc().length) h += '<span class="ss-say">C/D not entered for ' + examNoCupDisc().join(" and ") + '. That number stays for you to measure.</span>';
  else if (st.prefill && st.sim === null && st.cover === "none") h += '<span class="ss-say">' + (V.boxes_start_empty
    ? "✓ Normal fills in the normal results. Measurements stay for you to enter." : "Dashed boxes were filled in for you. They count once you confirm them.") + '</span>';

  if (st.sim === null) {
    if (st.cover === "carried") h += '<button type="button" class="ss-btn" onclick="sectionUiConfirmCarried()">Still correct today</button>';
    else if (EXAM_HISTORY_STEPS.indexOf(step) >= 0 && !st.entered) {
      h += '<button type="button" class="ss-btn" onclick="sectionUiMark(\'\',' + (st.cover === "full") + ')">' +
        (st.cover === "full" ? "Undo" : "Asked, nothing to report") + '</button>';
    }
  }

  /* Results the clinician does not trust (v1.19.83). */
  if (ssIsExam(step) && st.sim === null) {
    var unr = typeof sectionUnreliable === "function" ? sectionUnreliable(V, step) : "";
    if (unr) h += '<span class="ss-say"><b>Marked unreliable:</b> ' + escHtml(unr) + '. Its results are kept but not counted as normal, and the next visit is told.</span>';
    if (st.entered || unr) h += '<button type="button" class="ss-btn" onclick="sectionUiAskUnreliable()">' + (unr ? "Unreliable: undo" : "⚠ Mark unreliable") + '</button>';
  }

  /* The parts of the step, each a jump to its place on the page. */
  var parts = st.blocks.filter(function (b, i) { return EXAM_BLOCKS[step][i].at; });
  if (parts.length > 1) {
    h += '<span class="ss-parts">' + parts.map(function (b) {
      return '<button type="button" class="ss-pt ss-' + b.cover + '" onclick="sectionUiJump(\'' + escAttrJs(b.id) + '\')" aria-label="' +
        escHtml(b.l + ": " + ssBlockWords(b, step) + ". Go to it") + '">' + ssMarkHtml(b.cover, b.finding) + escHtml(b.l) +
        (b.count ? " " + b.count : "") + (b.eye ? " " + b.eye + " only" : "") + '</button>';
    }).join("") + '</span>';
  }
  /* On a phone the header has no room for these two beside the patient's name,
     so they stand here instead (CSS shows one pair or the other). */
  if (sectionStatusApplies(step)) {
    h += '<span class="ss-phone">' +
      (typeof stepHasWNL === "function" && stepHasWNL(step) ? '<button type="button" class="ss-btn" onclick="markStepWNL()">✓ Normal</button>' : '') +
      '<button type="button" class="ss-btn" onclick="sectionUiAskNotDone()">⊘ Not assessed' + (st.cover === "skipped" ? ": undo" : "") + '</button></span>';
  }
  return h + '</div>';
}

function ssBlockWords(b, step) {
  if (b.count) return b.count + (b.count === 1 ? " finding" : " findings");
  if (b.cover === "none") return ssIsExam(step) ? "not examined" : "not recorded";
  if (b.cover === "part" && b.prefill) return (b.finding ? "findings, " : "") + (V.boxes_start_empty ? "rest empty" : "rest not confirmed");
  return (ssIsExam(step) ? "examined" : "recorded") + (b.finding ? ", findings" : b.normal ? ", normal" : "") + (b.eye ? ", " + b.eye + " only" : "");
}

/* The badge on one part's heading, with its confirm or undo button. */
function ssBadgeHtml(b, step) {
  var words = ssBlockWords(b, step), h = '<span class="ss-badge ss-' + b.cover + '">' + ssMarkHtml(b.cover, b.finding) +
    escHtml(words.charAt(0).toUpperCase() + words.slice(1)) + '</span>';
  if (_ssSim(step) !== null) return h;
  if (b.prefill) h += '<button type="button" class="ss-btn" onclick="sectionUiMark(\'' + escAttrJs(b.id) + '\',false,event)">' +
    (b.cover !== "none" ? "Rest is normal" : V.boxes_start_empty ? "Mark normal" : "Confirm normal") + '</button>';
  else if (examCanUndo(step, b.id)) h += '<button type="button" class="ss-btn ss-undo" onclick="sectionUiMark(\'' + escAttrJs(b.id) + '\',true,event)">Undo</button>';
  return h;
}

/* ── Actions ── */
function sectionUiMark(block, off, ev) {
  if (ev && ev.stopPropagation) ev.stopPropagation();   /* the badge may sit on a folding heading */
  if (!sectionMarkNormal(V.step, block || "", off)) return;
  /* The words go into (or out of) the boxes, and the engine reads the boxes. */
  if (typeof runDiagnosticEngine === "function") runDiagnosticEngine();
  if (typeof renderMain === "function") renderMain();
  if (typeof renderAdvisory === "function") renderAdvisory();
  sectionUiRefresh(true);
  /* The page was redrawn: keep the keyboard on the same heading. */
  var btn = ev && document.querySelector("#ssh_" + block + " .ss-btn");
  if (btn && btn.focus) btn.focus({ preventScroll: true });
}
function sectionUiConfirmCarried() {
  var own = {};
  (EXAM_BLOCKS[V.step] || []).forEach(function (b) { b.any.forEach(function (p) { own[p] = 1; }); });
  Object.keys(V.carried || {}).forEach(function (k) { if (own[k]) { var c = k.split("."); confirmCarried(c[0], c[1]); } });
  sectionUiRefresh(true);
}
function sectionUiJump(id) {
  var el = document.getElementById("ssh_" + id);
  if (!el) return;
  var body = el.nextElementSibling;
  if (el.classList.contains("col-trig") && body && !body.classList.contains("open")) body.classList.add("open");
  if (el.scrollIntoView) el.scrollIntoView({ block: "start" });
}

/* Which visit field an input writes to, read from its own handler. */
function ssPathOf(el) {
  var said = (el.getAttribute("oninput") || "") + " " + (el.getAttribute("onchange") || "");
  var m = /\b([VP]\.[\w.]+(?:\[['"]\w+['"]\])?)\s*=\s*this\.value/.exec(said);
  if (m) return m[1].replace(/\[['"](\w+)['"]\]/, ".$1");
  m = /var p='([\w.]+)'/.exec(said);
  return m ? "V." + m[1] : "";
}

/* Draw every mark on the page that is showing. Safe to run again and again. */
function sectionUiDecorate(root) {
  if (!root || !root.querySelector || typeof V === "undefined" || !V || typeof examStepState !== "function") return;
  try {
    var step = V.step, card = root.querySelector(".card"), st = examStepState(step);
    if (!card) return;

    var title = card.querySelector(".card-t"), old = document.getElementById("ssBar"), bar = ssBarHtml(step);
    if (title && !title.getAttribute("data-n")) {
      for (var i = 0; i < STEPS.length; i++) if (STEPS[i].id === step) title.setAttribute("data-n", STEPS[i].n);
    }
    /* Replaced only when it says something new: a screen reader reads it out. */
    if (old && old._ssHtml !== bar) old.outerHTML = bar;
    else if (!old && bar && title) {
      var after = title.nextElementSibling && title.nextElementSibling.classList.contains("card-s") ? title.nextElementSibling : title;
      after.insertAdjacentHTML("afterend", bar);
    }
    var now = document.getElementById("ssBar");
    if (now) now._ssHtml = bar;

    /* Each part's heading. */
    var heads = root.querySelectorAll(".dv, .col-trig");
    (EXAM_BLOCKS[step] || []).forEach(function (def, k) {
      if (!def.at) return;
      var head = null;
      if (def.at.charAt(0) === "#") {
        var body = document.getElementById(def.at.slice(1));
        head = body && body.previousElementSibling;
      } else {
        for (var j = 0; j < heads.length && !head; j++) {
          if (heads[j].classList.contains("dv") && heads[j].textContent.trim().indexOf(def.at) === 0) head = heads[j];
        }
      }
      if (!head) return;
      head.id = "ssh_" + def.id;
      head.setAttribute("data-ss", st.blocks[k].cover);
      var slot = head.querySelector(".ss-slot");
      if (!slot) {
        slot = document.createElement("span");
        slot.className = "ss-slot";
        head.insertBefore(slot, head.querySelector(".col-arrow"));
      }
      slot.innerHTML = ssBadgeHtml(st.blocks[k], step);
    });

    /* The boxes themselves. */
    var boxes = root.querySelectorAll("input, select, textarea"), loose = 0;
    for (var b = 0; b < boxes.length; b++) {
      var path = ssPathOf(boxes[b]);
      if (!path) continue;
      var wrap = (boxes[b].closest && boxes[b].closest(".fi")) || boxes[b];
      if (EXAM_KEY_BOXES.indexOf(path) >= 0 || path.indexOf("V.rx.fin_od_") === 0 || path.indexOf("V.rx.fin_os_") === 0) wrap.classList.add("is-key");
      if (path.charAt(0) !== "V") continue;
      var f = examField(path.slice(2), V), part = ssPartOf(step, path.slice(2), st);
      /* A box outside every part (the fundus method) is confirmed with the step. */
      var pre = !!(f.prefilled && (part ? part.prefill : st.cover === "none"));
      boxes[b].classList.toggle("is-prefilled", pre);
      if (pre && !part) loose++;
      wrap.classList.toggle("is-carried", f.carried);
    }

    /* Only starting values (a method, a vertex distance): say what dashed means. */
    var told = now && now.querySelector(".ss-loose");
    if (told && !loose) told.remove();
    else if (now && loose && !now.querySelector(".ss-say")) {
      now.querySelector(".ss-state").insertAdjacentHTML("afterend", '<span class="ss-say ss-loose">Dashed boxes are starting values, not entries.</span>');
    }

    /* The OD and OS columns of a grid (acuity, pressure, pupils). */
    var grid = root.querySelector(".eg"), main = st.blocks.filter(function (x) { return x.od && x.os; })[0];
    if (grid && main) {
      [["OD", main.od], ["OS", main.os]].forEach(function (e) {
        var cells = grid.querySelectorAll(".e-h");
        for (var c = 0; c < cells.length; c++) {
          if (cells[c].textContent.trim().indexOf(e[0]) !== 0) continue;
          var cov = e[1].full ? "full" : e[1].some ? "part" : "none";
          cells[c].innerHTML = e[0] + " " + ssMarkHtml(cov) + '<span class="ss-sr">' + (cov === "full" ? "examined" : cov === "part" ? "part done" : "not examined") + "</span>";
        }
      });
    }
  } catch (e) {
    /* A mark must never be able to break an exam page. */
    if (typeof console !== "undefined" && console.error) console.error("section marks failed", e);
  }
}
function ssPartOf(step, path, st) {
  var defs = EXAM_BLOCKS[step] || [];
  for (var i = 0; i < defs.length; i++) if (defs[i].od.concat(defs[i].os, defs[i].any).indexOf(path) >= 0) return st.blocks[i];
  return null;
}

/* Bring the marks up to date without redrawing the page, so the clinician
   keeps the cursor and the place on the page. */
function sectionUiRefresh(now) {
  if (sectionUiRefresh.t) clearTimeout(sectionUiRefresh.t);
  var run = function () {
    sectionUiRefresh.t = null;
    if (typeof renderSidebar === "function") renderSidebar();   /* also brings the page's marks up to date */
    updateNotDoneButton();
  };
  if (now) run(); else sectionUiRefresh.t = setTimeout(run, 180);
}

/* Called at the end of every renderSidebar(). Only while the page on the screen
   is still the current step's: nav() draws the list before it draws the page. */
function sectionUiKeepUp() {
  var el = document.getElementById("mainEl");
  if (el && V && el._ssStep === V.step) sectionUiDecorate(el);
}

/* Called at the end of every renderMain(). Tapping a finding redraws the page
   but not the step list, so the list follows a moment later. */
function sectionUiAfterRender(el) {
  if (el) el._ssStep = V.step;
  sectionUiDecorate(el);
  sectionUiRefresh();
}

/* v1.19.101: every box in the exam updates the list, the alerts and the next
   tests as it is typed in, not only when the step is left. About a hundred
   boxes (pupil size, CCT, OCT, colour vision, history, binocular vision and
   more) wrote their value without asking the engine again. One refresh here,
   a moment after typing stops, covers every box at once. The page itself is
   not redrawn, so the box being typed in keeps its place. */
var _ssEngineTimer = null;
function sectionUiEngineSoon() {
  if (_ssEngineTimer) clearTimeout(_ssEngineTimer);
  _ssEngineTimer = setTimeout(function () {
    _ssEngineTimer = null;
    try {
      if (typeof runDiagnosticEngine === "function") runDiagnosticEngine();
      if (typeof renderAdvisory === "function") renderAdvisory();
      if (typeof renderSidebar === "function") renderSidebar();
    } catch (e) {}
  }, 350);
}

if (typeof document !== "undefined" && document.addEventListener) {
  /* After the box's own handler has written the value (that runs first). */
  document.addEventListener("input", function (ev) {
    var el = ev.target;
    if (!el || !el.closest || !el.closest("#mainEl")) return;
    var path = ssPathOf(el).slice(2).split(".");
    if (path.length === 2 && typeof confirmCarried === "function") confirmCarried(path[0], path[1]);
    sectionUiRefresh();
    sectionUiEngineSoon();
  });
  document.addEventListener("change", function (ev) {
    var el = ev.target;
    if (el && el.closest && el.closest("#mainEl")) sectionUiEngineSoon();
  });
}
