/* ═══════════════════════════════════════════════════════════════ */
/* ACCESSIBILITY BRIDGE                                             */
/*                                                                  */
/* Phase 9 measured the LIVE exam screen in a real browser and found */
/* two WCAG 2.2 AA blockers — not style issues, blockers:            */
/*                                                                  */
/*   1. 9 of 9 visible form controls had NO programmatic label.      */
/*      Every one has a visible <label> next to it, but as a sibling */
/*      with no `for`, so a screen reader announces "edit text" with */
/*      no idea whether it is the patient's name or their IOP.       */
/*      (WCAG 1.3.1 / 3.3.2. A placeholder is explicitly not a       */
/*      label — it also vanishes the moment you type.)               */
/*                                                                  */
/*   2. 31 clickable elements were <div>/<span> with onclick and no  */
/*      tabindex — including the ENTIRE 22-step exam navigation.     */
/*      A keyboard-only or switch-device user could not move between */
/*      exam steps at all. (WCAG 2.1.1.) That is a critical clinical */
/*      workflow made unreachable, which is the exact question this  */
/*      phase asks about accessibility.                              */
/*                                                                  */
/* ── WHY THIS IS A RUNTIME PASS AND NOT 500 EDITS ──                */
/*                                                                  */
/* The UI is built by string concatenation with no build step, and   */
/* the pattern is remarkably consistent: 169 <label> elements and    */
/* 132 `<div class="fi"><label>X</label><control></div>` wrappers.   */
/* Hand-editing every one would touch thousands of lines of quoted   */
/* markup across a dozen files, risk typos in clinical forms, and do */
/* nothing for the next form somebody writes the same way.           */
/*                                                                   */
/* One observer fixes every current form AND every future one, in    */
/* ~100 lines, and can be deleted wholesale if the markup is ever    */
/* rewritten properly. That is the right size for this codebase.     */
/*                                                                   */
/* ── WHAT IT DELIBERATELY DOES NOT DO ──                            */
/*                                                                   */
/* It changes NO pixels. No colours, no spacing, no layout, no text. */
/* It adds only: id/for associations, aria-label where a control has */
/* no visible label, role/tabindex on things that were already       */
/* clickable, and Enter/Space activation that calls the SAME onclick */
/* the mouse already calls. It never invents an accessible name from */
/* nothing, and it never adds ARIA where semantic HTML already works */
/* (an existing <button> is left completely alone).                  */
/*                                                                   */
/* Load order: after the UI modules, before app.js boots.            */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

(function () {
  if (typeof document === "undefined" || !document.querySelectorAll) return;

  var DONE = "data-a11y";          /* idempotence marker — never process twice */
  var seq = 0;

  function nextId(prefix) { seq++; return prefix + "-a11y-" + seq; }

  /* ── 1. Associate every visible label with its control ──
     The markup is `<div class="fi"><label>Age *</label><input ...></div>`.
     Wiring `for`/`id` is preferred over aria-label because it also makes the
     visible text a CLICK TARGET for the control, which helps everyone using a
     mouse or a touchscreen, not only screen-reader users. */
  function linkLabels(root) {
    var labels = root.querySelectorAll("label:not([" + DONE + "])");
    for (var i = 0; i < labels.length; i++) {
      var lab = labels[i];
      lab.setAttribute(DONE, "1");
      if (lab.getAttribute("for")) continue;          /* already correct */
      if (lab.querySelector("input,select,textarea")) continue;  /* wrapping label */

      /* The control this label describes: the next control inside the same
         field wrapper. Scoped to the wrapper so a label can never capture a
         control belonging to a different field. */
      var wrap = lab.parentElement;
      if (!wrap) continue;
      var ctl = wrap.querySelector("input,select,textarea");
      if (!ctl) continue;
      if (ctl.type === "hidden") continue;

      if (!ctl.id) ctl.id = nextId(ctl.tagName.toLowerCase());
      lab.setAttribute("for", ctl.id);
    }
  }

  /* ── 2. Give any still-unlabelled control an accessible name ──
     Only from text that is ALREADY on screen for that control — a placeholder
     or a title. If there is nothing, it is left alone and reported by the
     audit rather than given an invented name, because a wrong label is worse
     than a missing one: it tells a clinician the field is something it isn't. */
  function nameOrphans(root) {
    var ctls = root.querySelectorAll(
      "input:not([" + DONE + "]),select:not([" + DONE + "]),textarea:not([" + DONE + "])");
    for (var i = 0; i < ctls.length; i++) {
      var el = ctls[i];
      el.setAttribute(DONE, "1");
      if (el.type === "hidden") continue;
      if (el.getAttribute("aria-label") || el.getAttribute("aria-labelledby")) continue;
      if (el.id && document.querySelector('label[for="' + el.id + '"]')) continue;
      if (el.closest && el.closest("label")) continue;

      var name = el.getAttribute("placeholder") || el.getAttribute("title") || "";
      if (name) el.setAttribute("aria-label", name);
    }
  }

  /* ── 3. Make already-clickable elements keyboard-operable ──
     These elements ALREADY respond to a mouse; this only makes the same
     action reachable from a keyboard. Enter/Space call .click(), so the exact
     same onclick handler runs — no behaviour is duplicated or re-implemented,
     which matters because several of these call nav() into the clinical flow. */
  function keyboardEnable(root) {
    var els = root.querySelectorAll("[onclick]:not([" + DONE + "])");
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      el.setAttribute(DONE, "1");
      var tag = el.tagName;
      /* Native controls are already keyboard-operable. Leave them exactly as
         they are — adding role/tabindex to a <button> is the "blindly add
         ARIA" mistake this phase was told not to make. */
      if (tag === "BUTTON" || tag === "A" || tag === "INPUT" ||
          tag === "SELECT" || tag === "TEXTAREA") continue;
      if (el.getAttribute("tabindex") !== null) continue;

      el.setAttribute("tabindex", "0");
      if (!el.getAttribute("role")) el.setAttribute("role", "button");
    }
  }

  /* One delegated key handler for the whole document rather than one per
     element: it cannot accumulate as panels re-render, which is the listener
     leak this app's full-panel innerHTML rendering would otherwise invite. */
  document.addEventListener("keydown", function (ev) {
    if (ev.key !== "Enter" && ev.key !== " " && ev.key !== "Spacebar") return;
    var el = ev.target;
    if (!el || !el.getAttribute) return;
    if (el.getAttribute("role") !== "button") return;
    if (!el.hasAttribute("onclick")) return;
    /* Space scrolls the page by default; Enter submits forms. Both are wrong
       for something acting as a button. */
    ev.preventDefault();
    el.click();
  });

  function pass(root) {
    if (!root || root.nodeType !== 1) return;
    try {
      linkLabels(root);
      nameOrphans(root);
      keyboardEnable(root);
    } catch (e) {
      /* Accessibility wiring must never be able to break a clinical screen. */
      if (typeof console !== "undefined" && console.error) console.error("a11y pass failed", e);
    }
  }

  function runAll() { pass(document.body); }

  /* Re-apply after every render. The app replaces whole panels via innerHTML,
     so new controls appear constantly; an observer catches them all without
     every render function having to remember to call anything.

     Batched on the microtask queue: a single render can produce hundreds of
     mutation records, and processing each one separately would do the same
     work hundreds of times. The DONE marker makes repeat passes cheap. */
  var queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    (typeof Promise !== "undefined" ? Promise.resolve().then.bind(Promise.resolve())
                                    : function (f) { setTimeout(f, 0); })(function () {
      queued = false;
      runAll();
    });
  }

  if (typeof MutationObserver === "function") {
    new MutationObserver(function (records) {
      for (var i = 0; i < records.length; i++) {
        if (records[i].addedNodes && records[i].addedNodes.length) { schedule(); return; }
      }
    }).observe(document.documentElement, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", runAll);
  } else {
    runAll();
  }

  /* Exposed so tests and the audit probe can force a pass deterministically
     rather than waiting on the observer. */
  if (typeof window !== "undefined") window.a11yPass = runAll;
})();

/* ── Busy state for Sign In / Create Account (WCAG 4.1.3) ───────── */
/* Sign-in feedback (v1.11.1). Checking a password runs PBKDF2-SHA-256 at
   600,000 rounds on this device, which takes a second or more on a modest
   phone. The buttons used to show nothing while that ran, so the screen looked
   frozen and a second tap started the whole check again. The button now says
   what is happening, ignores repeat taps, and the check starts only after the
   browser has painted that message. Returns a function that restores the
   button. */
var AUTH_BUSY = false;
function authBusyStart(btnId, text) {
  AUTH_BUSY = true;
  var b = (typeof document !== "undefined") ? document.getElementById(btnId) : null;
  if (!b) return function () { AUTH_BUSY = false; };
  var old = b.innerHTML;
  b.disabled = true;
  b.textContent = text;
  b.setAttribute("aria-busy", "true");
  return function () {
    AUTH_BUSY = false;
    b.disabled = false;
    b.innerHTML = old;
    b.removeAttribute("aria-busy");
  };
}
function authAfterPaint(fn) {
  if (typeof requestAnimationFrame === "function") {
    requestAnimationFrame(function () { setTimeout(fn, 0); });
  } else {
    setTimeout(fn, 0);
  }
}


/* ── First use (v1.13.0, moved here from roles.js in v1.14.0) ───────────────────────────────────────────
   People should be able to try Entopic with nobody showing them how.
   1. A device with no accounts opens on a short intro: what Entopic does
      for each kind of user, "Create my account" and "Look around first".
   2. "Look around first" is a guest session: never stored as an account,
      and anything started in it is a PRACTICE record (uncounted, kept out
      of clinical statistics), so trying it costs nothing and harms nothing.
   3. A new account's home shows three first steps for its role until
      dismissed or two weeks have passed. */
function guestSessionUser() {
  return { id: "guest", username: "guest", name: "Guest", cred: "Looking around",
           clinic: "Trying Entopic", guest: true, tier: "free" };
}
function isGuest() {
  return typeof CU !== "undefined" && !!CU && typeof CU === "object" &&
    Object.prototype.hasOwnProperty.call(CU, "guest") && CU.guest === true;
}
function guestStart() {
  CU = guestSessionUser();
  roleSessionReset();
  /* A guest who already chose a role on this device is not asked again. */
  try { var r = localStorage.getItem("entopic_activeRole"); if (r) CU.role = r; } catch (e) {}
  if (typeof showHomePage === "function") showHomePage();
}
/* From the guest banner: leave the guest session for the sign-up form. */
function guestCreateAccount() {
  if (typeof doLogout === "function") doLogout();
  if (typeof showView === "function") showView("setupView", "loginView");
}
function loginIntroRefresh() {
  if (typeof document === "undefined") return;
  var none = false;
  try { none = typeof loadUsers === "function" && loadUsers().length === 0; } catch (e) { none = false; }
  var intro = none && !LOGIN_ADMIN_MODE;
  var show = function (id, yes) { var e = document.getElementById(id); if (e) e.style.display = yes ? "" : "none"; };
  show("loginIntro", intro);
  show("loginPassField", !intro);
  show("btnLogin", !intro);
  if (intro) { show("loginUserField", false); show("loginSetupLink", false); }
  else if (!LOGIN_ADMIN_MODE) { show("loginUserField", true); show("loginSetupLink", true); } if (typeof gsiRefreshUi === "function") gsiRefreshUi();
}
var WELCOME_STEPS = {
  clinician: [["Start your first exam", "newPatient()", "Enter findings as you examine; likely conditions and urgent signs appear as you go."],
              ["Try a practice case", "simSetTier('guided');simLaunch('common')", "A made-up patient to see how the suggestions work."],
              ["Look up a condition", "showKBInfo()", "818 eye conditions with what to look for and what to do."]],
  student:   [["Start a guided practice case", "simSetTier('guided');simLaunch('common')", "Examine a made-up patient and see how close your answer was."],
              ["Join your class", "eduUiJoinCodeForm()", "Type the code your teacher gave you."],
              ["Look up a condition", "showKBInfo()", "818 eye conditions to study from."]],
  faculty:   [["Load example cases", "seedExampleCases()", "Ready-made cases to teach from or edit."],
              ["Set up a class", "setHomeTab('teaching')", "Students join with a code from their own phones."],
              ["Look up a condition", "showKBInfo()", "818 eye conditions to teach from."]],
  researcher:[["Open the research view", "setHomeTab('research')", "De-identified counts and trends, never names."],
              ["Look up a condition", "showKBInfo()", "818 eye conditions and their evidence."]],
  technician:[["Open investigations", "setHomeTab('investigations')", "Record test results for the clinician."],
              ["Look up a condition", "showKBInfo()", "818 eye conditions."]]
};
function welcomeKey() { return "entopic_welcome_done_" + ((CU && CU.id) || ""); }
function welcomeDismiss() {
  try { localStorage.setItem(welcomeKey(), "1"); } catch (e) {}
  if (typeof renderHome === "function") renderHome();
}
function welcomeDue(nowMs) {
  if (typeof CU === "undefined" || !CU || isAdmin() || isGuest()) return false;
  try { if (localStorage.getItem(welcomeKey()) === "1") return false; } catch (e) { return false; }
  var made = Date.parse(CU.created || "");
  return !isNaN(made) && ((nowMs || Date.now()) - made) < 14 * 864e5;
}
/* Drawn at the top of the home screen (renderHome). */
function firstUseBannerHtml(role) {
  var e = (typeof escHtml === "function") ? escHtml : function (x) { return String(x); };
  var guest = isGuest();
  if (!guest && !welcomeDue()) return "";
  var steps = WELCOME_STEPS[role] || WELCOME_STEPS.clinician;
  var h = '<div class="first-use' + (guest ? " first-use-guest" : "") + '">' +
    (guest ? '<div class="first-use-t">You are looking around. Anything you start is kept only as practice.</div>'
           : '<div class="first-use-t">Welcome to Entopic. Ways to start:</div>');
  for (var i = 0; i < steps.length; i++) {
    h += '<button class="first-use-step" onclick="' + steps[i][1] + '"><b>' + e(steps[i][0]) + '</b><span>' + e(steps[i][2]) + '</span><i aria-hidden="true">\u203a</i></button>';
  }
  return h + (guest
    ? '<div class="first-use-foot"><button class="btn btn-p" onclick="guestCreateAccount()">Create my account to keep my work</button></div></div>'
    : '<div class="first-use-foot">Something not working? Account, then Report a problem, reaches the Entopic team. ' +
      '<a href="#" onclick="welcomeDismiss();return false">Hide this</a></div></div>');
}
if (typeof window !== "undefined" && window.addEventListener) {
  window.addEventListener("load", function () { try { loginIntroRefresh(); } catch (e) {} });
}

/* ═══════════════════════════════════════════════════════════════ */
/* HELP: AN "i" BESIDE EVERYTHING THAT NEEDS EXPLAINING (v1.14.0)   */
/*                                                                  */
/* People should learn Entopic from Entopic, not from a demo. Every */
/* part that needs a word of explanation gets a small "i". Tapping  */
/* it opens a panel (a sheet from the bottom on a phone, a side     */
/* panel on a computer) with a short answer, a longer one, and      */
/* links to related topics; the Help button lists every topic.      */
/*                                                                  */
/* The "i" is added at run time, like the labels above: an element  */
/* gets one when it carries data-help="topic", or when its text     */
/* matches a topic's `match` (home tabs, card titles, stat labels). */
/* A new screen that reuses those names is covered without edits.   */
/* Topics describe what the app DOES; none makes a clinical claim.  */
/* ═══════════════════════════════════════════════════════════════ */
var HELP_TOPICS = {
  about: { t: "What Entopic is",
    s: "An eye exam assistant. You record the exam; it suggests likely conditions with the evidence for each and flags urgent signs at once.",
    m: ["Entopic follows a 22-step eye examination. As findings go in, it ranks conditions from its knowledge base of 818 eye conditions and shows why each one is on the list and what would confirm or rule it out.",
        "It is advisory only. Every suggestion needs your clinical judgement, and urgent alerts always show and cannot be switched off.",
        "It works on a phone or a computer, keeps working with no internet after the first visit, and keeps records on the device unless a clinic chooses to sync them."],
    see: ["roles", "guest", "privacy", "install"] },
  roles: { t: "Roles", match: ["Using Entopic as", "Switch mode"],
    s: "Your role decides what Entopic shows you. One account can switch role at any time.",
    m: ["Clinician / Doctor: patients, the full exam, reports, prescriptions and referrals.",
        "Student / Trainee: practice cases, quizzes, a syllabus and your logbook. Learning is free.",
        "Faculty / Educator: example cases, online classes, gradebook and sign-offs.",
        "Researcher: de-identified counts and trends, never names.",
        "Investigation unit: records test results for the clinician who ordered them."],
    see: ["about", "classes"] },
  guest: { t: "Looking around without an account", match: ["Look around first"],
    s: "Try every screen without signing up. Anything you start is kept only as a practice record.",
    m: ["A guest session is never saved as an account and cannot be signed back into.",
        "Exams started as a guest are practice records: they are not counted as patients and are kept out of clinical figures.",
        "When you are ready, Create my account takes about a minute."],
    see: ["account_create"] },
  account_create: { t: "Creating an account", match: ["Create my account", "Create new account"],
    s: "An account lives on this device. Choose a username and a password you will remember.",
    m: ["Your account and records are kept in this browser on this device. Entopic cannot reset a forgotten password, so write it down.",
        "Clinic or college is optional and only appears on your reports.",
        "If a tutor or clinic sent you an invite link, open that link first: the join code fills itself in after you sign up."],
    see: ["password", "backup", "invite"] },
  username: { t: "Username", s: "The name you sign in with on this device. It is not shared with anyone.", see: ["password"] },
  password: { t: "Password", s: "At least 6 characters. Entopic cannot reset it, so write it down somewhere safe.",
    m: ["The password is never stored, only a scrambled form of it that cannot be turned back into the password.",
        "Wrong passwords are slowed down after a few tries, to stop guessing."],
    see: ["backup"] },
  admin_signin: { t: "Admin sign-in", match: ["Admin sign-in", "Administrator sign-in"],
    s: "Only for the person who runs Entopic on this device. Staff and students never need it.",
    m: ["The admin can create staff accounts, restore backups, connect a clinic's own server, see app health and review problem reports from this device.",
        "On a new device, the first admin sign-in sets the admin password. A recovery code is shown once: write it down, because it is the only way back in if the password is forgotten."],
    see: ["recovery_code"] },
  recovery_code: { t: "Admin recovery code", match: ["Forgot admin password"],
    s: "Shown once when the admin password is set. It resets the admin password if it is forgotten.",
    m: ["Keep it somewhere other than this device. Each code works once and a new one is shown after use."] },
  patients: { t: "Patients", match: ["Patients"],
    s: "Your real patient records. Start an exam with New Patient; open a name to see their chart and past visits.",
    m: ["The free plan keeps up to 15 real patient records. Practice exams are never counted.",
        "Each record keeps a log of who opened or changed it, and when."],
    see: ["exam", "dashboard", "backup"] },
  exam: { t: "The exam", match: ["+ New Patient", "Start a practice exam", "Full practice exam"],
    s: "22 steps from history to plan. Fill what you examine; mark what you did not.",
    m: ["The right-hand panel updates as you go: likely conditions with their evidence, urgent alerts, and the tests that would best tell the top conditions apart.",
        "On a phone, the Engine button opens that panel.",
        "Not assessed is recorded as such, so an empty field never reads as normal."],
    see: ["alerts", "report"] },
  alerts: { t: "Urgent alerts", match: ["Red-flag rate", "Red flags", "Urgent signs"],
    s: "Signs that need prompt action, such as sudden vision loss or very high eye pressure. They always show and cannot be switched off.",
    see: ["exam"] },
  report: { t: "Reports, prescriptions and referrals",
    s: "Printable exam report, spectacle prescription and referral letter, from the exam's last steps.",
    m: ["Use your browser's Print to save any of them as a PDF and share it."] },
  dashboard: { t: "Practice dashboard", match: ["Practice dashboard", "My analytics", "Analytics & data", "Aggregate analytics"],
    s: "Who is due back, exams left unfinished, urgent cases and referrals, and how busy each week was.",
    m: ["Due back is worked out from the follow-up you write in the plan, such as \"2 weeks\" or \"3 months\". Plans with no time Entopic can read, such as \"PRN\", are counted but not listed.",
        "The lists download as a spreadsheet or print to PDF. They include patient names, so keep the file as safely as the records."],
    see: ["patients"] },
  investigations: { t: "Investigations", match: ["Investigations"],
    s: "Tests ordered from an exam, such as OCT or visual fields, with their results and reports.",
    m: ["An investigation unit records results; the ordering clinician reviews and signs them off."] },
  casebook: { t: "Casebook", match: ["Casebook", "Study casebook", "Build the casebook", "Teaching Casebook"],
    s: "De-identified teaching cases to study or teach from. Names and identifiers are removed.",
    see: ["classes"] },
  reference: { t: "Reference", match: ["Reference", "Knowledge Base"],
    s: "818 eye conditions: what to look for, what confirms or rules each out, and what to do.",
    m: ["817 conditions are signed off by a clinician. Any not yet signed off are marked Provisional."] },
  account: { t: "Account", match: ["Account"],
    s: "Your settings: role, text size, backups, privacy, invites and problem reports." },
  study: { t: "Study", match: ["Study"],
    s: "Practice cases with made-up patients, quizzes and your syllabus. Everything for learning is free.",
    see: ["simulation", "quiz", "classes"] },
  simulation: { t: "Practice cases", match: ["Clinical simulation", "OSCE circuit"],
    s: "A made-up patient whose findings stay hidden until you examine. You choose what to check, commit to an answer, and see how close you were.",
    m: ["Guided gives hints, Standard shows the engine without hints, and Challenge hides it. The OSCE circuit times five stations and marks safety apart from the diagnosis."],
    see: ["study", "alerts"] },
  voice: { t: "Voice typing", match: ["Voice typing"],
    s: "Tap Voice and say the history, or let it run through the conversation, then tap Stop. The complaint stays in this box; past eye history, medical history, medicines, allergies, family history and work go to their own steps, and the boxes they describe are ticked where still empty.",
    m: ["While you record, the panel sorts what has been said so far every few seconds, the diagnosis panel updates, and \"Ask next\" lists the questions that would best tell the leading diagnoses apart. Fixed rules from the knowledge base choose them, not the AI. A symptom the patient said no to is listed under \"Said no to\" and not asked again; the diagnosis does not yet count a no as evidence. Each question has Yes and No buttons, so a tap records the answer without typing. An urgent alert, if any, stays at the top in red. \"Discreet\" blurs the likely conditions when a patient or attendant can see the screen. The urgent alert stays at the top in red, but while Discreet is on it says only \"Urgent: see the Advisory panel\", where the condition is named in full. \"Written-up history\" is the same history in clinical words (third person, standard terms, OD/OS/OU); it goes into the report and the referral letter, and Edit lets you correct it, after which it is kept as you wrote it. On a phone, speak after the tone; pauses are fine, and it keeps listening until you tap Stop or it has been quiet for a while. It needs Chrome itself: inside another app's browser (WhatsApp, Gmail and the like) it cannot hear you, so open Entopic in Chrome. Where the server offers Sarvam voice, it records the conversation instead, writes out each part after a pause, and understands Assamese and mixed speech better; the first time, you choose whether to send the audio to it, and the list beside Voice switches between Sarvam voice and the phone's own. Choose the language the patient speaks in the list beside Voice: English, Hindi, Bengali or Assamese. The complaint box keeps their words as said, with one line in English under them that the diagnosis reads, and the notes are written in English. Other boxes always take English. Without the AI, Entopic knows a few hundred common history words in each language; with the AI on, dialects and mixed speech are read in full. Check the notes against what was said. Patients' own words are understood too (cobwebs, smoke, a curtain coming down, the light hurts, holding the mobile far). Words that match nothing appear under \"Not placed yet\" with the likely meanings to tap. Questions are worded for the patient, and also shown in their language when one is chosen. An age the patient says is compared with the record; confirm the age for the near add under Final prescription on the Refraction page, and it prints in the prescription's remarks.",
        "A panel under the box shows the history sorted under headings, with Undo filling. Nothing you wrote or chose yourself is replaced, and a no is never ticked as a yes.",
        "Offline, your words are moved by rules, never reworded. When Entopic's server has AI sorting switched on, the words, with names and numbers removed, are then sorted by an AI service (Anthropic) and the panel says \"Sorted with AI\". It never diagnoses; check each step. Switch it off under Voice sorting with AI on the home page.",
        "Voice typing needs Chrome or Safari and an internet connection. If the microphone is blocked, allow it from the lock icon beside the address. The microphone key on your phone's keyboard also works in any box."],
    see: ["exam", "privacy"] },
  quiz: { t: "Quiz", match: ["Quiz"],
    s: "Quick questions from the condition library or your own casebook. Answer with the keys 1 to 4 and press Enter for the next one.",
    see: ["study", "reference"] },
  classes: { t: "Classes", match: ["My class", "My classes", "Online classes"],
    s: "A tutor puts a class online and gives students a code or an invite link. New work reaches students without files.",
    m: ["Students join from their own phones. Progress fills the tutor's gradebook, and logbook claims are signed off by the tutor."],
    see: ["invite"] },
  teaching: { t: "Teaching", match: ["Teaching"],
    s: "Example cases, online classes, a syllabus and sign-offs for your students.", see: ["classes"] },
  research: { t: "Research", match: ["Research", "Insights", "Data-use consent"],
    s: "De-identified counts and trends from patients who agreed to research use. No names anywhere.",
    see: ["privacy"] },
  backup: { t: "Backups", match: ["Data Management", "Backup", "Export", "Data export", "Restore from backup"],
    s: "Records live on this device. Export a backup file now and then and keep it somewhere else.",
    m: ["Entopic keeps automatic snapshots on the device, which protect against a mistaken change but not against losing the device.",
        "Patients, Export saves everything to one file. Clearing the browser's data for this site erases what is on the device."] },
  privacy: { t: "Privacy", match: ["Privacy notice", "Privacy and record retention", "Record encryption"],
    s: "Patient records stay on the device unless a clinic turns on sync. Nothing is sold or used for advertising.",
    m: ["Records can be encrypted on the device with a clinic passphrase.",
        "Problem reports and anonymous usage counts go to the Entopic team; they never carry patient details. Usage counts can be switched off under Account.",
        "Entopic and its server are run by " + ((typeof ENTOPIC_OPERATOR !== "undefined" && ENTOPIC_OPERATOR.name) || "the Entopic team") +
          ((typeof ENTOPIC_OPERATOR !== "undefined" && ENTOPIC_OPERATOR.email) ? ". Privacy questions: " + ENTOPIC_OPERATOR.email + "." : ".")],
    see: ["usage"] },
  usage: { t: "Help improve Entopic", match: ["Help improve Entopic"],
    s: "Anonymous daily counts and short crash notes sent to the Entopic team. Never names, records or results.",
    m: ["What is sent: a random device number, the app version, your role, phone or computer, and counts such as how many exams were completed and minutes per exam.",
        "Turn it off here at any time."] },
  report_problem: { t: "Report a problem", match: ["Report a problem or suggestion", "Feedback & reports"],
    s: "Tell the Entopic team what went wrong or what you would like. Add your email if you want a reply.",
    m: ["Anything that looks like a patient's name, number or date of birth is removed before the report is kept."] },
  invite: { t: "Invite links", match: ["Invite a colleague"],
    s: "Send a link that opens Entopic ready for the person: their role, or a class or clinic code already filled in." },
  cloud: { t: "Clinic server", match: ["Backend connection", "Clinic deployment mode", "Deployment readiness"],
    s: "Lets a clinic's devices share records. Patient records are encrypted before they leave the device.",
    m: ["A device can use Entopic's server, a clinic's own server, or none at all."] },
  textsize: { t: "Text size", match: ["Text size"],
    s: "Makes everything larger or smaller on this device. It does not change anyone else's screen." },
  install: { t: "Install as an app",
    s: "Add Entopic to your home screen or desktop and it opens like any other app, even offline.",
    m: ["Android (Chrome): menu, then Install app or Add to Home screen.",
        "iPhone or iPad (Safari): Share, then Add to Home Screen.",
        "Computer (Chrome or Edge): the install icon at the right of the address bar."] }
};

function _helpEsc(s) {
  return (typeof escHtml === "function") ? escHtml(s)
    : String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]; });
}
/* Plain words of an element's own text, without emoji or counters. */
function helpCleanText(s) {
  return String(s || "").replace(/[^\x20-\x7E\u00C0-\u024F&]/g, " ").replace(/\s+/g, " ").replace(/[\s·:—–-]+$/, "").trim();
}
function helpTopicFor(text) {
  var t = helpCleanText(text).toLowerCase();
  if (!t) return null;
  for (var k in HELP_TOPICS) {
    var ms = HELP_TOPICS[k].match || [];
    for (var i = 0; i < ms.length; i++) {
      var m = ms[i].toLowerCase();
      if (t === m || t.indexOf(m) === 0) return k;
    }
  }
  return null;
}
function helpPanelHtml(key) {
  var T = HELP_TOPICS[key];
  if (!T) return "";
  var h = '<div class="help-head"><b>' + _helpEsc(T.t) + '</b>' +
    '<button class="help-x" aria-label="Close help" onclick="helpClose()">\u2715</button></div>' +
    '<p class="help-short">' + _helpEsc(T.s) + '</p>';
  (T.m || []).forEach(function (p) { h += '<p>' + _helpEsc(p) + '</p>'; });
  if (T.see && T.see.length) {
    h += '<div class="help-see">Related: ' + T.see.filter(function (s) { return HELP_TOPICS[s]; }).map(function (s) {
      return '<a href="#" onclick="helpOpen(\'' + s + '\');return false">' + _helpEsc(HELP_TOPICS[s].t) + '</a>';
    }).join(" \u00b7 ") + '</div>';
  }
  return h + '<div class="help-foot"><a href="#" onclick="helpCenter();return false">All help topics</a></div>';
}
function _helpBox() {
  var box = document.getElementById("helpPanel");
  if (!box) {
    box = document.createElement("div");
    box.id = "helpPanel"; box.className = "help-panel"; box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "false");
    document.body.appendChild(box);
  }
  return box;
}
function helpOpen(key) {
  if (typeof document === "undefined" || !HELP_TOPICS[key]) return false;
  var box = _helpBox();
  box.innerHTML = helpPanelHtml(key);
  box.classList.add("help-open");
  return true;
}
function helpClose() {
  var box = (typeof document !== "undefined") && document.getElementById("helpPanel");
  if (box) box.classList.remove("help-open");
}
function helpCenter() {
  if (typeof document === "undefined") return;
  var box = _helpBox();
  var h = '<div class="help-head"><b>Help</b><button class="help-x" aria-label="Close help" onclick="helpClose()">\u2715</button></div>' +
    '<p class="help-short">Tap a topic. The small \u24d8 beside a screen\'s parts opens the same answers.</p><div class="help-list">';
  for (var k in HELP_TOPICS) {
    h += '<a href="#" onclick="helpOpen(\'' + k + '\');return false">' + _helpEsc(HELP_TOPICS[k].t) + '</a>';
  }
  h += '</div><div class="help-foot"><a href="#" onclick="helpClose();welcomeShow();return false">Introduction to Entopic</a> \u00b7 ' +
    '<a href="START-HERE.md" target="_blank" rel="noopener">Full guide</a></div>';
  box.innerHTML = h;
  box.classList.add("help-open");
}
function helpButtonHtml(key) {
  return '<button type="button" class="help-i" aria-label="About ' + _helpEsc(HELP_TOPICS[key] ? HELP_TOPICS[key].t : "this") +
    '" onclick="event.stopPropagation();helpOpen(\'' + key + '\')">i</button>';
}
/* Adds the "i" where it is needed. Idempotent: marks what it has seen. */
function helpPass(root) {
  if (!root || !root.querySelectorAll) return 0;
  var n = 0;
  var add = function (el, key) {
    if (!key || el.getAttribute("data-help-done")) return;
    el.setAttribute("data-help-done", "1");
    el.insertAdjacentHTML(el.tagName === "BUTTON" ? "afterend" : "beforeend", helpButtonHtml(key));
    n++;
  };
  root.querySelectorAll("[data-help]:not([data-help-done])").forEach(function (el) { add(el, el.getAttribute("data-help")); });
  root.querySelectorAll(".home-settings-title:not([data-help-done]),.home-hd h1:not([data-help-done]),.role-switch-btn:not([data-help-done])").forEach(function (el) {
    var key = helpTopicFor(el.textContent);
    /* The role strip spreads its parts apart, so an "i" after the button
       floated to the far edge; it sits beside the role's name instead. */
    var lab = el.classList && el.classList.contains("role-switch-btn") && el.closest && el.closest(".role-strip");
    lab = lab && lab.querySelector(".role-strip-label");
    if (lab && key && !el.getAttribute("data-help-done")) {
      el.setAttribute("data-help-done", "1");
      lab.insertAdjacentHTML("beforeend", " " + helpButtonHtml(key));
      n++;
      return;
    }
    add(el, key);
  });
  return n;
}
(function () {
  if (typeof document === "undefined" || typeof MutationObserver !== "function") return;
  var q = false;
  var run = function () { q = false; try { helpPass(document.body); } catch (e) {} };
  new MutationObserver(function () { if (!q) { q = true; setTimeout(run, 30); } })
    .observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") helpClose(); });
})();


/* ── Introduction page (v1.14.0) ─────────────────────────────────
   A device with no accounts opens on #pgWelcome (index.html): what Entopic
   is, who it is for, how it works, and three ways in. Anyone can reopen it
   from "What is Entopic?" on the sign-in screen or from Help. */
function welcomeShow() {
  if (typeof showPage === "function") showPage("pgWelcome");
  if (typeof window !== "undefined" && window.scrollTo) window.scrollTo(0, 0);
}
function welcomeGo(where) {
  if (where === "guest") { if (typeof guestStart === "function") guestStart(); return; }
  if (typeof showPage === "function") showPage("pgLogin");
  if (typeof showView === "function") {
    if (where === "create") showView("setupView", "loginView");
    else showView("loginView", "setupView");
  }
  if (where === "signin" && typeof loginIntroRefresh === "function") loginIntroRefresh();
}
function welcomeBoot() {
  try { if (typeof loadUsers === "function" && loadUsers().length > 0) return false; } catch (e) { return false; }
  welcomeShow();
  var seen = null;
  try { seen = localStorage.getItem("entopic_tour_seen"); } catch (e) { seen = "1"; }
  if (!seen) tourOpen();
  return true;
}

/* The swipeable intro: five full-screen slides that scroll sideways with a
   finger (CSS scroll-snap), the arrow keys, the dots or Next. Seen once per
   device; "Tour" on the introduction page opens it again. */
function _tourEl(id) { return (typeof document !== "undefined") ? document.getElementById(id) : null; }
function tourIndex() {
  var tr = _tourEl("tourTrack");
  if (!tr || !tr.clientWidth) return 0;
  return Math.round(tr.scrollLeft / tr.clientWidth);
}
function tourCount() { var tr = _tourEl("tourTrack"); return tr ? tr.children.length : 0; }
function tourGo(i) {
  var tr = _tourEl("tourTrack");
  if (!tr) return;
  i = Math.max(0, Math.min(tourCount() - 1, i));
  tr.scrollTo ? tr.scrollTo({ left: i * tr.clientWidth, behavior: "smooth" }) : (tr.scrollLeft = i * tr.clientWidth);
  tourSync(i);
}
function tourStep(d) {
  var i = tourIndex();
  if (d > 0 && i >= tourCount() - 1) { tourClose(); return; }
  tourGo(i + d);
}
function tourSync(i) {
  if (i === undefined) i = tourIndex();
  var dots = _tourEl("tourDots"), n = tourCount();
  if (dots) {
    var h = "";
    for (var k = 0; k < n; k++) {
      h += '<button role="tab" aria-label="Slide ' + (k + 1) + '" aria-selected="' + (k === i) + '" class="tour-dot' +
        (k === i ? " on" : "") + '" onclick="tourGo(' + k + ')"></button>';
    }
    dots.innerHTML = h;
  }
  var nx = _tourEl("tourNext");
  if (nx) nx.textContent = i >= n - 1 ? "Done" : "Next";
}
function tourOpen() {
  var t = _tourEl("tour");
  if (!t) return;
  t.classList.add("tour-open");
  if (document.body) document.body.classList.add("tour-lock");
  var tr = _tourEl("tourTrack");
  if (tr) {
    tr.scrollLeft = 0;
    if (!tr._tourBound) {
      tr._tourBound = true;
      var q = null;
      tr.addEventListener("scroll", function () { clearTimeout(q); q = setTimeout(function () { tourSync(); }, 60); });
    }
  }
  tourSync(0);
}
function tourClose() {
  var t = _tourEl("tour");
  if (t) t.classList.remove("tour-open");
  if (typeof document !== "undefined" && document.body) document.body.classList.remove("tour-lock");
  try { localStorage.setItem("entopic_tour_seen", "1"); } catch (e) {}
}
function wlScroll(id) {
  var el = _tourEl(id);
  if (el && el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "start" });
  return false;
}
/* Sections rise into view as the page scrolls (not when motion is reduced). */
(function () {
  if (typeof document === "undefined" || typeof IntersectionObserver !== "function") return;
  var reduce = false;
  try { reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  var start = function () {
    var els = document.querySelectorAll(".wl-rise");
    if (reduce) { for (var i = 0; i < els.length; i++) els[i].classList.add("wl-in"); return; }
    document.documentElement.classList.add("wl-anim");
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("wl-in"); io.unobserve(e.target); } });
    }, { threshold: 0.01, rootMargin: "0px 0px -4% 0px" });
    for (var j = 0; j < els.length; j++) io.observe(els[j]);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  document.addEventListener("keydown", function (e) {
    var t = _tourEl("tour");
    if (!t || !t.classList.contains("tour-open")) return;
    if (e.key === "ArrowRight") tourStep(1);
    else if (e.key === "ArrowLeft") tourStep(-1);
    else if (e.key === "Escape") tourClose();
  });
})();

/* ── Text size (v1.14.0) ─────────────────────────────────────────
   Small print suited a wide desk monitor and nobody else. The base size
   now follows the screen (css/entopic.css), and each person can make it
   larger or smaller on their own device. */
var TEXT_SIZES = [{ id: "s", label: "Smaller", f: 0.9 }, { id: "m", label: "Standard", f: 1 },
                  { id: "l", label: "Larger", f: 1.15 }, { id: "xl", label: "Largest", f: 1.3 }];
function textSizeGet() {
  try { var v = localStorage.getItem("entopic_text_size"); return v || "m"; } catch (e) { return "m"; }
}
function textSizeApply(id) {
  var f = 1;
  for (var i = 0; i < TEXT_SIZES.length; i++) if (TEXT_SIZES[i].id === id) f = TEXT_SIZES[i].f;
  if (typeof document !== "undefined" && document.documentElement && document.documentElement.style) {
    document.documentElement.style.setProperty("--ts", String(f));
  }
  return f;
}
function textSizeSet(id) {
  try { localStorage.setItem("entopic_text_size", id); } catch (e) {}
  textSizeApply(id);
  if (typeof document !== "undefined") {
    var bar = document.querySelectorAll(".ts-btn");
    for (var i = 0; i < bar.length; i++) bar[i].classList.toggle("ts-on", bar[i].getAttribute("data-ts") === id);
  }
}
function textSizeControlsHtml() {
  var cur = textSizeGet();
  return TEXT_SIZES.map(function (t) {
    return '<button type="button" class="ts-btn' + (t.id === cur ? " ts-on" : "") + '" data-ts="' + t.id +
      '" onclick="textSizeSet(\'' + t.id + '\')" style="font-size:' + (0.7 * t.f).toFixed(2) + 'rem">' + t.label + '</button>';
  }).join("");
}
function displayCardHtml() {
  return '<div class="home-settings" style="margin-top:8px"><div class="home-settings-title">Text size</div>' +
    '<div class="home-settings-desc">On this device only.</div><div class="ts-row">' + textSizeControlsHtml() + '</div></div>' +
    voiceAICardHtml();
}
/* Voice sorting with AI (v1.14.0): on unless switched off on this device. */
function voiceAIOn() { try { return localStorage.getItem("entopic_voice_ai") !== "off"; } catch (e) { return true; } }
function voiceAISet(on) {
  try { if (on) localStorage.removeItem("entopic_voice_ai"); else localStorage.setItem("entopic_voice_ai", "off"); } catch (e) {}
  var el = (typeof document !== "undefined") ? document.getElementById("voiceAICard") : null;
  if (el) el.outerHTML = voiceAICardHtml();
}
function voiceAICardHtml() {
  var on = voiceAIOn();
  var b = function (v, label) { return '<button type="button" class="ts-btn' + (on === v ? " ts-on" : "") + '" onclick="voiceAISet(' + v + ')">' + label + '</button>'; };
  return '<div class="home-settings" id="voiceAICard" style="margin-top:8px"><div class="home-settings-title">Voice sorting with AI</div>' +
    '<div class="home-settings-desc">Sends dictated history, with names and numbers removed, to Entopic\'s server to be sorted by an AI service (Anthropic). On this device only.</div>' +
    '<div class="ts-row">' + b(true, "On") + b(false, "Off") + '</div></div>';
}
/* ── Voice demo (v1.14.0): open Entopic with ?voicedemo=1 to watch a
   recorded consultation played through the real voice pipeline. A stand-in
   replaces the microphone; it runs in a guest session, so the record is a
   practice record, and the AI step stays off, so nothing leaves the device. */
var VOICE_DEMO = [
  "what brings you here today my right eye vision became blurry suddenly two days back and I am seeing black threads and cobwebs moving in front I am 52 years old",
  "any flashes of light no flashes any pain no pain",
  "do you have sugar yes I have sugar for eight years taking metformin 500 twice daily and BP tablet amlodipine",
  "any allergies no allergies anyone in the family with eye problems my father had glaucoma I work as a school teacher"
];
function voiceDemoRun() {
  if (typeof window === "undefined" || typeof togVoice !== "function" || typeof newPatient !== "function") return;
  var said = [], rec = null;
  function Stand() { rec = this; }
  Stand.prototype.start = function () {};
  Stand.prototype.abort = function () {};
  Stand.prototype.stop = function () { var me = this; setTimeout(function () { if (me.onend) me.onend(); }, 50); };
  window.SpeechRecognition = window.webkitSpeechRecognition = Stand;
  if (typeof _sttAINotSet !== "undefined") _sttAINotSet = Date.now();
  tourClose();
  guestStart();
  newPatient();
  if (typeof nav === "function") nav("chief_complaint");
  if (document.body) document.body.insertAdjacentHTML("beforeend", '<div id="voiceDemoBar" style="position:fixed;top:0;left:0;right:0;z-index:9999;' +
    'background:#1f3b57;color:#fff;font-size:.8rem;padding:6px 10px;text-align:center">Demo: a recorded consultation is being played into voice typing. It is a practice record; nothing is sent.</div>');
  var send = function (words, fin) {
    var list = said.concat([words]).map(function (t, i) { var r = [{ transcript: t }]; r.isFinal = fin || i < said.length; return r; });
    if (rec && rec.onresult) rec.onresult({ resultIndex: 0, results: list });
  };
  var phrase = function (i) {
    if (i >= VOICE_DEMO.length) { setTimeout(function () { speechStop(); }, 2500); return; }
    var w = VOICE_DEMO[i].split(" "), n = 0;
    var t = setInterval(function () {
      n++;
      if (n < w.length) { send(w.slice(0, n).join(" "), false); return; }
      clearInterval(t); send(VOICE_DEMO[i], true); said.push(VOICE_DEMO[i]);
      setTimeout(function () { phrase(i + 1); }, 4500);
    }, 180);
  };
  setTimeout(function () { togVoice("ccTA"); setTimeout(function () { phrase(0); }, 800); }, 900);
}
if (typeof location !== "undefined" && /[?&]voicedemo=1\b/.test(location.search || "") && typeof window !== "undefined" && window.addEventListener) {
  window.addEventListener("load", function () { setTimeout(voiceDemoRun, 800); });
}
textSizeApply(textSizeGet());
if (typeof document !== "undefined" && document.addEventListener) {
  var _tsFill = function () {
    var el = document.getElementById("loginTextSize");
    if (el) el.innerHTML = textSizeControlsHtml();
    var v = document.getElementById("welcomeVersion");
    if (v && typeof APP_VERSION !== "undefined") v.textContent = "Entopic " + APP_VERSION;
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", _tsFill); else _tsFill();
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = Object.assign(module.exports || {}, {
    HELP_TOPICS: HELP_TOPICS, helpTopicFor: helpTopicFor, helpPanelHtml: helpPanelHtml, helpCleanText: helpCleanText,
    TEXT_SIZES: TEXT_SIZES, textSizeApply: textSizeApply, welcomeBoot: welcomeBoot, tourOpen: tourOpen, tourClose: tourClose,
    guestSessionUser: guestSessionUser, isGuest: isGuest, welcomeDue: welcomeDue,
    firstUseBannerHtml: firstUseBannerHtml, WELCOME_STEPS: WELCOME_STEPS
  });
}
