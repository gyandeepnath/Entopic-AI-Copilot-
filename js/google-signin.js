/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — GOOGLE SIGN-IN (v1.14.0)                              */
/*                                                                  */
/* Accounts made on the start screen live on the device that made  */
/* them and have no password reset, so a clinician who set up on a  */
/* laptop could not sign in on a phone, and a forgotten password    */
/* meant a new account. "Continue with Google" signs in through     */
/* Entopic's server (Supabase Auth): the same account on every      */
/* device, nothing to remember, and the role is kept on the server  */
/* (public.profiles), so a second device asks nothing.              */
/*                                                                  */
/* How: the PKCE flow, with no SDK. The browser goes to Google      */
/* through /auth/v1/authorize with a one-time challenge, comes back */
/* with ?code=, and the code is traded for a session only by the    */
/* tab holding the matching verifier.                               */
/*                                                                  */
/* The button is always there (v1.15.0): on the first page, on the  */
/* sign-in screen and on Create account. It used to hide itself     */
/* until the server reported Google switched on (/auth/v1/settings),*/
/* so the founder looked for it and found nothing. Now a press asks */
/* the server; if Google is off, or there is no connection, the     */
/* line under the button says so and offers an account on this      */
/* device instead.                                                  */
/*                                                                  */
/* On this device the Google account becomes an ordinary local      */
/* account with no password (google: true), so records, roles and   */
/* the idle lock work as before. Signing out ends the server        */
/* session too, so the next person on a shared computer meets       */
/* Google's own sign-in. The Admin panel opens for a Google sign-in */
/* only when the server's am_i_founder() says so (migration 011).   */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

var GSI = { enabled: null, checking: false, busy: false, pending: null };
var GSI_VERIFIER_KEY = "entopic_gsi_verifier";
var GSI_ADMIN_KEY = "entopic_gsi_admin";

function gsiOn() { return typeof cloudEnabled === "function" && cloudEnabled(); }
/* Where Google sends the person back: this page, without any query. */
function gsiReturnUrl() {
  /* index.html dropped, so one Redirect URL in Supabase covers both forms. */
  try { return location.origin + location.pathname.replace(/index\.html$/, ""); } catch (e) { return ""; }
}

/* Is Google switched on for this server? Asked once per load. */
function gsiCheck(cb) {
  if (!gsiOn() || GSI.checking) { cb && cb(GSI.enabled === true); return; }
  if (GSI.enabled !== null) { cb && cb(GSI.enabled); return; }
  GSI.checking = true;
  fetch(CLOUD_CONFIG.url + "/auth/v1/settings", { headers: { apikey: CLOUD_CONFIG.anonKey } })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      GSI.checking = false;
      GSI.enabled = !!(d && d.external && d.external.google);
      gsiRefreshUi();
      cb && cb(GSI.enabled);
    }, function () { GSI.checking = false; cb && cb(false); });
}

function gsiB64url(bytes) {
  var s = ""; for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/* What a press says when Google cannot be used right now. */
var GSI_OFF = "Google sign-in isn't switched on yet. You can make an account on this device now; it takes a minute.";
var GSI_NO_NET = "No connection to Entopic's server. Check the internet and try again, or use an account on this device.";

/* Off to Google. asAdmin: came from Admin sign-in, so the founder check runs.
   btn: the button pressed; its own .gsi-msg line, when it has one, carries
   the answer, so it shows where the person is looking. */
function gsiStart(asAdmin, btn) {
  if (GSI.busy) return;
  var line = btn && btn.parentNode && btn.parentNode.querySelector ? btn.parentNode.querySelector(".gsi-msg") : null;
  var say = function (m) { var e = line || document.getElementById("loginErr"); if (e) { e.textContent = m; e.style.display = m ? "block" : "none"; } };
  if (GSI.enabled !== true) {
    if (!gsiOn()) { say(GSI_OFF); return; }
    if (GSI.enabled === false) { say(asAdmin ? "Google sign-in isn't switched on yet. Use the admin password." : GSI_OFF); return; }
    /* Not known yet (still loading, or the first look failed): look now. */
    say("Checking with Entopic's server…");
    GSI.checking = false;
    gsiCheck(function (on) {
      if (on) { say(""); gsiStart(asAdmin, btn); return; }
      say(GSI.enabled === false ? (asAdmin ? "Google sign-in isn't switched on yet. Use the admin password." : GSI_OFF) : GSI_NO_NET);
    });
    return;
  }
  say("");
  if (typeof crypto === "undefined" || !crypto.subtle) { say("This browser cannot sign in with Google. Use Chrome, Safari or Edge."); return; }
  GSI.busy = true;
  var raw = new Uint8Array(32); crypto.getRandomValues(raw);
  var verifier = gsiB64url(raw);
  crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)).then(function (h) {
    try {
      sessionStorage.setItem(GSI_VERIFIER_KEY, verifier);
      if (asAdmin) sessionStorage.setItem(GSI_ADMIN_KEY, "1"); else sessionStorage.removeItem(GSI_ADMIN_KEY);
    } catch (e) { GSI.busy = false; say("This browser blocks the storage that sign-in needs. Turn off private browsing and try again."); return; }
    location.assign(CLOUD_CONFIG.url + "/auth/v1/authorize?provider=google" +
      "&redirect_to=" + encodeURIComponent(gsiReturnUrl()) +
      "&code_challenge=" + gsiB64url(new Uint8Array(h)) + "&code_challenge_method=s256");
  }, function () { GSI.busy = false; say("Could not start Google sign-in. Try again."); });
}

/* Back from Google: trade the code, then sign in on this device. */
function gsiHandleReturn() {
  if (typeof location === "undefined" || typeof URLSearchParams === "undefined") return false;
  var q = new URLSearchParams(location.search || "");
  var code = q.get("code"), err = q.get("error_description") || q.get("error");
  if (!code && !err) return false;
  /* A class or clinic invite (?join=class&code=…) also carries a code. It is
     not a return from Google: leave it to inviteCapture (js/analytics.js). */
  if (q.get("join")) return false;
  /* On a device with no accounts the first page is showing; everything from
     here on (messages, the two first questions) is on the sign-in screen. */
  if (typeof showPage === "function") showPage("pgLogin");
  var verifier = "", asAdmin = false;
  try { verifier = sessionStorage.getItem(GSI_VERIFIER_KEY) || ""; asAdmin = sessionStorage.getItem(GSI_ADMIN_KEY) === "1";
        sessionStorage.removeItem(GSI_VERIFIER_KEY); sessionStorage.removeItem(GSI_ADMIN_KEY); } catch (e) {}
  try { history.replaceState(null, "", gsiReturnUrl() + (location.hash || "")); } catch (e) {}
  if (err) { gsiSay("Google sign-in did not finish: " + String(err).slice(0, 160)); return true; }
  if (!verifier || !gsiOn()) { gsiSay("Google sign-in started in another tab or browser. Tap Continue with Google again here."); return true; }
  gsiSay("Signing in with Google…", true);
  fetch(CLOUD_CONFIG.url + "/auth/v1/token?grant_type=pkce", {
    method: "POST", headers: { apikey: CLOUD_CONFIG.anonKey, "Content-Type": "application/json" },
    body: JSON.stringify({ auth_code: code, code_verifier: verifier })
  }).then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
    .then(function (x) {
      if (!x.ok || !x.d || !x.d.access_token || !x.d.user) { gsiSay("Google sign-in did not finish. Tap Continue with Google to try again."); return; }
      gsiWhenReady(function () { gsiSignedIn(x.d, asAdmin); });
    }, function () { gsiSay("No connection to Entopic's server. Check the internet and tap Continue with Google again."); });
  return true;
}

/* The record store opens a moment after load; accounts wait for it. */
function gsiWhenReady(fn, tries) {
  tries = tries || 0;
  var notReady = typeof recordsNotReadyMessage === "function" ? recordsNotReadyMessage() : "";
  if (!notReady) { fn(); return; }
  if (tries > 50) { gsiSay(notReady); return; }
  setTimeout(function () { gsiWhenReady(fn, tries + 1); }, 200);
}

function gsiSay(msg, plain) {
  var e = (typeof document !== "undefined") ? document.getElementById("loginErr") : null;
  if (!e) return;
  e.textContent = msg; e.style.display = msg ? "block" : "none";
  e.className = "login-err" + (plain ? " login-note" : "");
}

/* A session from the server: keep it, find or make this device's account. */
function gsiSignedIn(data, asAdmin) {
  var u = data.user || {}, meta = u.user_metadata || {};
  CLOUD.session = { access_token: data.access_token, refresh_token: data.refresh_token || "", user_id: u.id || "", email: u.email || "", google: true };
  if (typeof cloudSaveState === "function") cloudSaveState();
  var who = { id: u.id || "", email: String(u.email || "").toLowerCase(), name: meta.full_name || meta.name || String(u.email || "").split("@")[0] };
  var finish = function (founder, prof) {
    /* The Admin panel only from "Sign in as admin with Google": the founder's
       ordinary Google sign-in is an ordinary account, like everyone's. */
    if (founder && asAdmin) { gsiEnterAdmin(who); return; }
    if (asAdmin) gsiSay("This Google account is not Entopic's administrator. Signed in as a normal account.", true);
    var local = gsiFindLocal(who.id);
    if (local) { gsiEnter(local); return; }
    /* A new account on a device with patient records needs approval (decision 7). */
    var need = typeof signupApprovalNeeded === "function" && signupApprovalNeeded() !== "none";
    if (prof && prof.app_role && !need) { gsiEnter(gsiMakeLocal(who, { role: prof.app_role, name: prof.display_name || who.name })); return; }
    gsiShowSetup(who, prof);
  };
  var profile = function (founder) {
    cloudApi("/rest/v1/profiles?user_id=eq." + encodeURIComponent(who.id) + "&select=app_role,display_name", {}, function (e2, rows) {
      finish(founder === true, (!e2 && rows && rows[0]) || null);
    });
  };
  if (!asAdmin) { profile(false); return; }
  cloudApi("/rest/v1/rpc/am_i_founder", { method: "POST", body: {} }, function (e1, founder) { profile(founder); });
}

function gsiFindLocal(cloudId) {
  var users = (typeof loadUsers === "function") ? loadUsers() : [];
  for (var i = 0; i < users.length; i++) if (users[i].google && users[i].cloud_user_id === cloudId) return users[i];
  return null;
}
function gsiMakeLocal(who, f) {
  var users = loadUsers();
  var user = { id: (typeof newRecordId === "function") ? newRecordId("u") : "u" + Date.now(), username: who.email, name: f.name || who.name,
    cred: f.cred || "", clinic: f.clinic || "", role: f.role || "clinician", created: new Date().toISOString(),
    email: who.email, google: true, cloud_user_id: who.id };
  users.push(user); saveUsers(users);
  return user;
}
/* Signed in: the same steps as a password sign-in, then cloud sync. */
function gsiEnter(user) {
  CU = user;
  gsiSay("");
  if (typeof roleSessionReset === "function") roleSessionReset();
  if (typeof setActiveRole === "function" && user.role) setActiveRole(user.role);
  if (typeof clinicIdleReset === "function") clinicIdleReset();
  showHomePage();
  if (typeof clinicRestoreHeld === "function") clinicRestoreHeld(CU.username);
  if (typeof cloudResolveClinic === "function") cloudResolveClinic(function () {
    if (typeof cloudSyncProfile === "function") cloudSyncProfile(function () { if (typeof cloudSignedIn === "function" && cloudSignedIn()) cloudStart(); });
  });
}
function gsiEnterAdmin(who) {
  var a = adminSessionUser();
  a.name = who.name || a.name; a.email = who.email; a.google = true;
  CU = a;
  gsiSay("");
  if (typeof roleSessionReset === "function") roleSessionReset();
  if (typeof clinicIdleReset === "function") clinicIdleReset();
  showHomePage();
}

/* First Google sign-in anywhere: one short form, then in. */
function gsiShowSetup(who, prof) {
  GSI.pending = who;
  var n = document.getElementById("inp_gn"); if (n) n.value = (prof && prof.display_name) || who.name || "";
  var r = document.getElementById("inp_gr"); if (r && prof && prof.app_role) r.value = prof.app_role;
  if (typeof signupApprovalRefresh === "function") signupApprovalRefresh("gsi");
  var t = document.getElementById("gsiSetupWho"); if (t) t.textContent = who.email;
  if (typeof showView === "function") showView("googleSetupView", "loginView");
  var s = document.getElementById("setupView"); if (s) s.style.display = "none";
}
function gsiFinishSetup() {
  var who = GSI.pending; if (!who) return;
  var v = function (id) { var e = document.getElementById(id); return e ? String(e.value || "").trim() : ""; };
  var ap = typeof signupApprovalCollect === "function" ? signupApprovalCollect(loadUsers(), "gsi") : { kind: "none" };
  if (ap.msg) { alert(ap.msg); return; }
  var go = function () {
    if (GSI.pending !== who) return;
    var user = gsiMakeLocal(who, { role: v("inp_gr") || "clinician", name: v("inp_gn") || who.name, cred: v("inp_gc"), clinic: v("inp_gcl") });
    GSI.pending = null;
    if (typeof showView === "function") showView("loginView", "googleSetupView");
    gsiEnter(user);
  };
  if (ap.kind === "none") { go(); return; }
  signupApprovalCheck(ap, who.email).then(function (ok) { if (ok) go(); else alert(ap.failMsg); });
}
function gsiCancelSetup() {
  GSI.pending = null;
  gsiSignOut();
  if (typeof showView === "function") showView("loginView", "googleSetupView");
}

/* Ends the server session too (a shared computer must not keep it). */
function gsiSignOut() {
  if (typeof CLOUD === "undefined" || !CLOUD.session) return;
  try { if (CLOUD.session.access_token && gsiOn()) cloudApi("/auth/v1/logout", { method: "POST", _retried: true }, function () {}); } catch (e) {}
  if (typeof cloudSignOut === "function") cloudSignOut();
}

/* The sign-in screen's Google buttons: shown whenever this copy of Entopic
   has a server, whether or not Google is on there (see gsiStart). */
function gsiRefreshUi() {
  if (typeof document === "undefined") return;
  var show = function (id, yes) { var e = document.getElementById(id); if (e) e.style.display = yes ? "" : "none"; };
  var on = gsiOn();
  var admin = typeof LOGIN_ADMIN_MODE !== "undefined" && LOGIN_ADMIN_MODE;
  show("loginGoogle", on && !admin);
  show("loginGoogleAdmin", on && admin);
}

if (typeof window !== "undefined" && typeof document !== "undefined") {
  setTimeout(function () { gsiHandleReturn(); gsiCheck(); }, 0);
}
