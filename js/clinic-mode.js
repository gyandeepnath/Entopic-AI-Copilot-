/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — CLINIC DEPLOYMENT MODE                                */
/*                                                                  */
/* Entopic's sign-in was built for a single-owner laptop and for     */
/* teaching installs: anyone may create an account, a session lasts  */
/* until the tab closes, and wrong passwords may be tried forever.   */
/* On a shared consulting-room terminal holding real patient records */
/* each of those is a way in. The production-readiness audit         */
/* (2026-07-30) rated the first two deployment blockers.             */
/*                                                                  */
/* Rather than bolt on a settings screen per protection, this is ONE */
/* switch the practice turns on before the terminal sees a patient:  */
/*                                                                  */
/*   • a new account needs the admin's approval (decision 7)          */
/*   • the session auto-locks after an idle period (work is SAVED    */
/*     first, then the screen is locked — nothing in progress is     */
/*     lost, the clinician just signs back in)                       */
/*                                                                  */
/* Login throttling is NOT behind the switch — it is always on,      */
/* because slowing down repeated wrong passwords has no downside for */
/* any install.                                                      */
/*                                                                  */
/* Deliberately NOT what this is: this switch does not encrypt local */
/* storage and does not turn the sign-in screen into real access     */
/* control. Without the record vault (js/local-vault.js, turned on   */
/* separately) anyone with the device's filesystem can still read    */
/* the records (see the audit's B-4). This raises the bar at the     */
/* keyboard; at-rest protection is the vault plus OS disk            */
/* encryption. Saying so plainly matters more than appearing to have */
/* solved it.                                                        */
/*                                                                  */
/* Pure core first (Node-testable); DOM/timer wiring guarded below.  */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

var CLINIC_MODE_KEY = "entopic_clinic_mode";
var CLINIC_LOCK_MINUTES_KEY = "entopic_clinic_lock_minutes";
var CLINIC_LOCK_DEFAULT_MIN = 15;

/* ── The switch ──────────────────────────────────────────────────
   Off by default so existing teaching/demo installs behave exactly as
   they did. The admin panel surfaces it with a "turn this on before
   seeing patients" prompt. */
function clinicModeOn() {
  try { return localStorage.getItem(CLINIC_MODE_KEY) === "1"; } catch (e) { return false; }
}

function clinicModeSet(on) {
  try { localStorage.setItem(CLINIC_MODE_KEY, on ? "1" : "0"); } catch (e) {}
  if (typeof logAudit === "function") {
    try { logAudit("clinic_mode_" + (on ? "enabled" : "disabled"),
      "Clinic deployment protections " + (on ? "ON (new accounts need the admin's approval, idle lock active)" : "OFF"), {}); } catch (e) {}
  }
  if (typeof clinicIdleReset === "function") clinicIdleReset();
}

function clinicLockMinutes() {
  var n = 0;
  try { n = parseInt(localStorage.getItem(CLINIC_LOCK_MINUTES_KEY), 10); } catch (e) {}
  if (!n || isNaN(n) || n < 1) n = CLINIC_LOCK_DEFAULT_MIN;
  if (n > 240) n = 240;
  return n;
}

function clinicLockMinutesSet(n) {
  n = parseInt(n, 10);
  if (!n || isNaN(n) || n < 1 || n > 240) return false;
  try { localStorage.setItem(CLINIC_LOCK_MINUTES_KEY, String(n)); } catch (e) {}
  if (typeof clinicIdleReset === "function") clinicIdleReset();
  return true;
}

/* ── Self-signup gate ───────────────────────────────────────────
   Founder decision 7 (2026-12-22): after the first account, a device holding
   patient records needs an existing user's password to add one (the admin's in
   clinic mode when set; otherwise a user's, so staff are never locked out). */
function signupAllowed(userCount) {
  /* A LOCKED vault reads as zero accounts: never "fresh install". */
  if (typeof vaultEnabled === "function" && vaultEnabled() &&
      typeof vaultUnlocked === "function" && !vaultUnlocked()) return false;
  return true;
}

/* Pure: who must approve a new account. "none" | "user" | "admin". */
function signupApprovalKind(userCount, realPatientCount, clinicOn, adminSet) {
  if (!userCount) return "none";
  if (clinicOn) return adminSet ? "admin" : "user";
  return realPatientCount > 0 ? "user" : "none";
}

/* The same, read from this device. */
function signupApprovalNeeded() {
  var n = 0, pts = 0, adminSet = false;
  try { n = (typeof loadUsers === "function") ? loadUsers().length : 0; } catch (e) { n = 0; }
  try {
    var all = (typeof loadPatients === "function") ? loadPatients() : [];
    for (var i = 0; i < all.length; i++) if (all[i] && !all[i].practice) pts++;
  } catch (e) { pts = 1; /* unreadable: assume records, ask for approval */ }
  try {
    adminSet = !!((typeof adminStoredCred === "function" && adminStoredCred()) ||
      (typeof localStorage !== "undefined" && localStorage.getItem("entopic_adminhash")));
  } catch (e) { adminSet = false; }
  return signupApprovalKind(n, pts, clinicModeOn(), adminSet);
}


/* Shows or hides the approval fields; returns the kind. pre "gsi" is the
   Google first-sign-in form, otherwise Create account. */
function signupApprovalRefresh(pre) {
  var kind = signupApprovalNeeded();
  if (typeof document === "undefined") return kind;
  pre = pre || "setup";
  var g = function (id) { return document.getElementById(pre + id); }, admin = kind === "admin";
  if (g("ApproveBox")) g("ApproveBox").style.display = kind === "none" ? "none" : "";
  if (g("ApproveUserField")) g("ApproveUserField").style.display = kind === "user" ? "" : "none";
  if (g("ApproveNote")) g("ApproveNote").textContent = admin
    ? "This terminal is in clinic mode. The administrator approves a new account by typing the admin password here."
    : "This device already holds patient records. Someone who already has an account here approves the new one with their own password.";
  if (g("ApprovePassLabel")) g("ApprovePassLabel").textContent = admin ? "Admin password" : "Their password";
  return kind;
}

/* Reads the approval fields: {kind, user, pass, approver}, plus msg to stop. */
function signupApprovalCollect(users, pre) {
  var r = { kind: signupApprovalRefresh(pre), user: "", pass: "", approver: null, passId: pre === "gsi" ? "inp_gap" : "inp_sap" };
  if (r.kind === "none") return r;
  var val = function (id) { var e = typeof document !== "undefined" && document.getElementById(id); return e ? String(e.value || "") : ""; };
  r.pass = val(r.passId);
  r.user = r.kind === "admin" ? (typeof ADMIN_USERNAME !== "undefined" ? ADMIN_USERNAME : "") : val(pre === "gsi" ? "inp_gau" : "inp_sau").trim();
  if (!r.pass || !r.user) {
    r.msg = r.kind === "admin"
      ? "This device holds patient records. The administrator approves a new account: ask them to type the admin password below."
      : "This device holds patient records. Someone who already has an account here approves the new one: ask them to type their username and password below.";
    return r;
  }
  var wait = loginBlockedFor(r.user);
  if (wait > 0) { r.msg = "Too many wrong tries for that account. Try again in " + Math.ceil(wait / 1000) + " seconds."; return r; }
  for (var i = 0; i < (users || []).length; i++) if (users[i].username === r.user) r.approver = users[i];
  return r;
}

/* Resolves true only when the approving password is right. A wrong one counts
   toward the sign-in delay; both outcomes are audited. */
function signupApprovalCheck(r, newUser) {
  if (!r || r.kind === "none") return Promise.resolve(true);
  var p = r.kind === "admin"
    ? (typeof adminVerify === "function" ? adminVerify(r.user, r.pass) : Promise.resolve(false))
    : (r.approver && typeof authVerifyUser === "function"
        ? authVerifyUser(r.approver, r.pass).then(function (x) { return !!(x && x.ok); }) : Promise.resolve(false));
  return p.catch(function () { return false; }).then(function (ok) {
    if (ok) loginClearFailures(r.user); else loginRecordFailure(r.user);
    r.failMsg = r.kind === "admin" ? "That is not the administrator password. The account was not created."
      : "That username and password do not match an account on this device. The account was not created.";
    if (ok && typeof document !== "undefined") { var f = document.getElementById(r.passId || "inp_sap"); if (f) f.value = ""; }
    if (typeof logAudit === "function") {
      try { logAudit(ok ? "account_approved" : "account_approval_failed",
        "New account @" + newUser + (ok ? " approved by @" : " refused: wrong approving password for @") + r.user, {}); } catch (e) {}
    }
    return ok;
  });
}


/* ── Login throttling (always on) ────────────────────────────────
   Per-username failure counter with a growing delay. Deliberately
   simple: this is a local browser store, so it cannot be a real
   security boundary against someone with the filesystem — it stops
   someone at the keyboard guessing passwords, which is the realistic
   consulting-room threat. Pure functions so the policy is testable. */
var CLINIC_ATTEMPT_KEY = "entopic_login_attempts";
var CLINIC_LOCKOUT_AFTER = 5;          /* failures before a wait is imposed */
var CLINIC_LOCKOUT_BASE_MS = 15000;    /* 15s, doubling, capped below */
var CLINIC_LOCKOUT_MAX_MS = 15 * 60 * 1000;

function throttleDelayMs(failures) {
  if (failures < CLINIC_LOCKOUT_AFTER) return 0;
  var over = failures - CLINIC_LOCKOUT_AFTER;
  var ms = CLINIC_LOCKOUT_BASE_MS * Math.pow(2, Math.min(over, 10));
  return Math.min(ms, CLINIC_LOCKOUT_MAX_MS);
}

function _throttleLoad() {
  try { return JSON.parse(localStorage.getItem(CLINIC_ATTEMPT_KEY) || "{}") || {}; }
  catch (e) { return {}; }
}
function _throttleSave(map) {
  try { localStorage.setItem(CLINIC_ATTEMPT_KEY, JSON.stringify(map)); } catch (e) {}
}

/* How long this username must wait right now, in ms (0 = may try). */
function loginBlockedFor(username, nowMs) {
  var now = (typeof nowMs === "number") ? nowMs : Date.now();
  var rec = _throttleLoad()[String(username || "").toLowerCase()];
  if (!rec || !rec.n) return 0;
  var wait = throttleDelayMs(rec.n);
  if (!wait) return 0;
  var remain = (rec.last + wait) - now;
  return remain > 0 ? remain : 0;
}

function loginRecordFailure(username, nowMs) {
  var now = (typeof nowMs === "number") ? nowMs : Date.now();
  var map = _throttleLoad();
  var k = String(username || "").toLowerCase();
  var rec = map[k] || { n: 0, last: 0 };
  rec.n++;
  rec.last = now;
  map[k] = rec;
  _throttleSave(map);
  if (rec.n === CLINIC_LOCKOUT_AFTER && typeof logAudit === "function") {
    try { logAudit("login_throttled", "Repeated failed sign-ins for @" + k + " — delays now applied", {}); } catch (e) {}
  }
  return rec.n;
}

function loginClearFailures(username) {
  var map = _throttleLoad();
  delete map[String(username || "").toLowerCase()];
  _throttleSave(map);
}


/* ═══════════════════════════════════════════════════════════════ */
/* IDLE AUTO-LOCK (browser only)                                   */
/* ═══════════════════════════════════════════════════════════════ */
if (typeof document !== "undefined") {

  var _idleTimer = null;
  var _idleLast = Date.now();

  /* An exam the lock could not save, kept in this tab's memory for the
     clinician who was signed in. Signing out clears the open exam, so when the
     save was refused (storage full, damaged store, locked vault) the lock used
     to discard everything typed since the last good save — and then announce
     "Your work was saved". Locking still happens, because an unattended
     terminal must not stay open; the exam waits here, never in storage, until
     the same person signs back in (second full audit, 2026-10-27). */
  var _clinicHeld = null;

  /* Save first, then lock. doSave() is the same call the autosave timer
     makes, so normally the exam is already on disk. */
  function clinicLockNow() {
    var res = null;
    try {
      if (typeof doSave === "function" && typeof CV !== "undefined" && CV) res = doSave();
    } catch (e) { res = { ok: false }; }
    var unsaved = !!(res && res.ok === false);
    if (unsaved) {
      _clinicHeld = { user: (typeof CU !== "undefined" && CU) ? CU.username : "", CV: CV, P: P, V: V };
    }
    if (typeof logAudit === "function") {
      try { logAudit("session_auto_locked", "Idle for " + clinicLockMinutes() + " min — session locked" +
                     (unsaved ? " (the open exam could not be saved and is held in this tab)" : ""), {}); } catch (e) {}
    }
    if (typeof doLogout === "function") doLogout();

    /* If records are encrypted, an idle lock must also close the VAULT —
       otherwise the plaintext stays in memory and an unattended machine is
       still readable by anyone who signs in. vaultLock() flushes pending
       writes first, so nothing in progress is lost. */
    if (typeof vaultEnabled === "function" && vaultEnabled() && typeof vaultLock === "function") {
      try { vaultLock(); } catch (e) {}
      if (typeof vaultUiShowLock === "function") { try { vaultUiShowLock(); } catch (e) {} }
    }

    if (typeof toast === "function") {
      toast(unsaved
        ? "Locked after " + clinicLockMinutes() + " min idle. The open exam could NOT be saved — it is " +
          "held in this tab until you sign back in. Do not close this tab."
        : "Locked after " + clinicLockMinutes() + " min idle. Your work was saved — sign in to continue.");
    }
  }
  window.clinicLockNow = clinicLockNow;

  /* Called on every successful sign-in. Gives the held exam back to the
     clinician it was taken from — nobody else — and tries the save again. */
  function clinicRestoreHeld(username) {
    if (!_clinicHeld || !username || _clinicHeld.user !== username) return false;
    var held = _clinicHeld;
    _clinicHeld = null;
    CV = held.CV; P = held.P; V = held.V;
    var res = null;
    try { if (typeof doSave === "function") res = doSave(); } catch (e) { res = { ok: false }; }
    if (typeof openExam === "function") { try { openExam(); } catch (e) {} }
    if (typeof toast === "function") {
      toast(res && res.ok === false
        ? "Your unsaved exam is back on screen. This device is still NOT saving — see the storage warning."
        : "Your exam is back on screen and has now been saved.");
    }
    return true;
  }
  window.clinicRestoreHeld = clinicRestoreHeld;

  function clinicIdleTick() {
    if (!clinicModeOn()) return;
    if (typeof CU === "undefined" || !CU) return;       /* nobody signed in */
    var idleMs = Date.now() - _idleLast;
    if (idleMs >= clinicLockMinutes() * 60000) clinicLockNow();
  }

  function clinicIdleReset() {
    _idleLast = Date.now();
  }
  window.clinicIdleReset = clinicIdleReset;

  /* One low-frequency timer + passive activity listeners. Cheap: the
     listeners only stamp a timestamp, the timer does the comparing. */
  function clinicIdleStart() {
    if (_idleTimer) return;
    var events = ["mousedown", "keydown", "touchstart", "wheel", "focus"];
    for (var i = 0; i < events.length; i++) {
      document.addEventListener(events[i], clinicIdleReset, { passive: true, capture: true });
    }
    _idleTimer = setInterval(clinicIdleTick, 20000);   /* 20s granularity is plenty */
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", clinicIdleStart);
  } else {
    clinicIdleStart();
  }
}

/* Node/UMD export for tests. */
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    clinicModeOn: clinicModeOn,
    clinicModeSet: clinicModeSet,
    clinicLockMinutes: clinicLockMinutes,
    clinicLockMinutesSet: clinicLockMinutesSet,
    signupAllowed: signupAllowed,
    signupApprovalKind: signupApprovalKind,
    signupApprovalNeeded: signupApprovalNeeded,
    signupApprovalCollect: signupApprovalCollect,
    signupApprovalCheck: signupApprovalCheck,
    throttleDelayMs: throttleDelayMs,
    loginBlockedFor: loginBlockedFor,
    loginRecordFailure: loginRecordFailure,
    loginClearFailures: loginClearFailures,
    CLINIC_LOCKOUT_AFTER: CLINIC_LOCKOUT_AFTER
  };
}
