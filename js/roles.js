/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — ROLES, MODES & ACCESS TIERS                           */
/*                                                                  */
/* Two orthogonal axes (see docs/ROLES_AND_MODES.md):              */
/*   • ROLE  — a switchable persona/mode that shapes the UI &       */
/*     workflow (Student / Clinician / Faculty …). One account can  */
/*     switch freely between roles.                                 */
/*   • TIER  — the entitlement that decides what is unlocked        */
/*     (free / pro / institutional). Comes from the account, not    */
/*     the role.                                                    */
/*                                                                  */
/* GUARDRAILS: learning is NEVER gated. The diagnostic engine,      */
/* red-flag safety, the glass-box reasoning, the knowledge base and */
/* the casebook (for study) are on for every role and every tier —  */
/* including free students. The free tier only limits *saving*      */
/* (how many real records/cases persist) and practice-running &     */
/* collaboration features. No payment/paywall is implemented here.  */
/*                                                                  */
/* This core is DOM-free and reads/writes role state through small  */
/* guarded hooks, so it runs under Node tests too.                  */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";


/* ── Role catalogue ──────────────────────────────────────────────
   `soon:true` roles are shown as "coming" — the model is deliberately
   open for scope (multi-clinician, hospital, researcher, conference)
   so new modes drop in without a rewrite. */
var ENTOPIC_ROLES = [
  {
    id: "student",
    label: "Student / Trainee",
    icon: "🎓",
    blurb: "Learn clinical reasoning, study real cases, self-test. Everything for learning is free and open.",
    landing: "study",
    tabs: [
      { id: "study",    label: "Study" },
      { id: "casebook", label: "Casebook" },
      { id: "kb",       label: "Reference" },
      { id: "account",  label: "Account" }
    ]
  },
  {
    id: "clinician",
    label: "Clinician / Doctor",
    icon: "🩺",
    blurb: "Run real exams with live decision support, document, prescribe, refer.",
    landing: "patients",
    tabs: [
      { id: "patients", label: "Patients" },
      { id: "investigations", label: "Investigations" },
      { id: "casebook", label: "Casebook" },
      { id: "kb",       label: "Reference" },
      { id: "account",  label: "Account" }
    ]
  },
  {
    id: "faculty",
    label: "Faculty / Educator",
    icon: "📚",
    blurb: "Teach with real reasoned cases, curate the casebook, refine the knowledge base.",
    landing: "teaching",
    tabs: [
      { id: "teaching", label: "Teaching" },
      { id: "casebook", label: "Casebook" },
      { id: "kb",       label: "Reference" },
      { id: "account",  label: "Account" }
    ]
  },
  {
    id: "researcher",
    label: "Researcher",
    icon: "🔬",
    blurb: "Study de-identified aggregate data — diagnosis distributions, red-flag rates, the teaching corpus. No patient identifiers.",
    landing: "research",
    tabs: [
      { id: "research", label: "Research" },
      { id: "casebook", label: "Casebook" },
      { id: "kb",       label: "Reference" },
      { id: "account",  label: "Account" }
    ]
  },
  {
    id: "technician",
    label: "Investigation unit",
    icon: "🔬",
    blurb: "Perform ordered investigations, record the values and upload the reports back to the clinician.",
    landing: "investigations",
    tabs: [
      { id: "investigations", label: "Investigations" },
      { id: "kb",       label: "Reference" },
      { id: "account",  label: "Account" }
    ]
  },
  /* ── Open for scope (Phase 2 — backend/realtime/governance) ── */
  { id: "demonstrator", label: "Demonstrator", icon: "🧑‍🏫", blurb: "Present interactive reasoning live to a room.", soon: true },
  { id: "multiuser",    label: "Multi-clinician team", icon: "👥", blurb: "Technician → optometrist → ophthalmologist on one shared exam.", soon: true },
  { id: "hospital",     label: "Hospital / Admin", icon: "🏥", blurb: "Manage clinicians, audit, throughput and quality.", soon: true }
];

/* Roles that are live (selectable and fully wired) this phase. */
function activeRoleCatalogue() {
  return ENTOPIC_ROLES.filter(function (r) { return !r.soon; });
}
function roleDef(id) {
  for (var i = 0; i < ENTOPIC_ROLES.length; i++) if (ENTOPIC_ROLES[i].id === id) return ENTOPIC_ROLES[i];
  return null;
}
var DEFAULT_ROLE = "clinician";   /* preserves today's behaviour if unset */


/* ── Active-role state ────────────────────────────────────────────
   Priority: explicit in-session override → signed-in account (CU.role)
   → localStorage → null (caller decides whether to prompt). Setting a
   role persists it on the account and locally. */
var _roleState = { active: null, tier: null };

function getActiveRole() {
  if (_roleState.active) return _roleState.active;
  if (typeof CU !== "undefined" && CU && CU.role) return CU.role;
  if (typeof localStorage !== "undefined") {
    try { var r = localStorage.getItem("entopic_activeRole"); if (r) return r; } catch (e) {}
  }
  return null;
}

/* The role we actually render with (never null — falls back sensibly). */
function effectiveRole() {
  var r = getActiveRole();
  return (r && roleDef(r) && !roleDef(r).soon) ? r : DEFAULT_ROLE;
}

/* Clear in-page role state on login/logout so a role chosen by one account
   never silently leaks into another account on the same device. (CU.role is
   the durable source once signed in.) */
function roleSessionReset() {
  _roleState.active = null;
  _roleState.tier = null;
}

function setActiveRole(id) {
  if (!roleDef(id) || roleDef(id).soon) return false;
  _roleState.active = id;
  if (typeof CU !== "undefined" && CU) CU.role = id;
  if (typeof localStorage !== "undefined") {
    try { localStorage.setItem("entopic_activeRole", id); } catch (e) {}
  }
  /* Persist onto the stored account so it survives re-login. */
  if (typeof CU !== "undefined" && CU && typeof loadUsers === "function" && typeof saveUsers === "function") {
    try {
      var users = loadUsers();
      for (var i = 0; i < users.length; i++) {
        if (users[i].id === CU.id) { users[i].role = id; break; }
      }
      saveUsers(users);
    } catch (e2) {}
  }
  return true;
}


/* ── Super admin ──────────────────────────────────────────────────
   A pre-set sign-in that unlocks EVERYTHING at full limits (owner /
   founder use). The password is stored as a hash, not plaintext, and
   can be changed from the Admin panel (stored locally).

   HONESTY NOTE: Entopic is currently a fully client-side offline app,
   so this gate is a convenience lock, not real security — anyone with
   the device and the source can bypass it. Real authentication and
   entitlement enforcement arrive with the Phase-2 backend (managed
   auth, hashed credentials server-side — see CLAUDE.md privacy
   guardrail). */
var ADMIN_USERNAME = "entopic-admin";
var ADMIN_PASS_HASH_DEFAULT = "h11mpz38";   /* hash of the initial password */

/* djb2 — a light, deterministic hash so the password never sits in the
   source or the store as plaintext. Not cryptographic; see note above. */
function adminHash(s) {
  var h = 5381;
  s = String(s == null ? "" : s);
  for (var i = 0; i < s.length; i++) { h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; }
  return "h" + h.toString(36);
}

function adminPassHash() {
  if (typeof localStorage !== "undefined") {
    try { var o = localStorage.getItem("entopic_adminhash"); if (o) return o; } catch (e) {}
  }
  return ADMIN_PASS_HASH_DEFAULT;
}

/* ── PBKDF2 admin credential (DD finding H-5) ─────────────────────
   The admin gate used djb2 — a non-cryptographic 32-bit hash, unsalted, with
   the default baked into source. It is now on the SAME PBKDF2-SHA-256 path as
   user passwords (js/auth-crypto.js). The legacy djb2 hash is honoured once,
   at the next admin sign-in, then upgraded and erased — exactly like the user
   migration. `adminHash`/`adminPassHash` are kept ONLY for that one-time
   legacy check. */
var ADMIN_CRED_KEY = "entopic_admin_cred";   /* { salt, hash, algo } */

function adminStoredCred() {
  if (typeof localStorage === "undefined") return null;
  try { return JSON.parse(localStorage.getItem(ADMIN_CRED_KEY) || "null"); } catch (e) { return null; }
}

/* ── First admin password on a fresh device (v1.11.4) ─────────────
   A device with no admin password, no accounts and no encrypted records has
   nothing to protect yet, so the first Admin sign-in there SETS the admin
   password instead of asking for the published default. The founder needed
   this after clearing a phone, and it means the default no longer has to be
   handed to anyone. The password must be at least 8 characters and not the
   default; a recovery code is shown straight after. A device that already has
   accounts keeps the old rule (default, then a required change). */
function adminCanClaim() {
  if (adminStoredCred()) return false;
  if (typeof localStorage !== "undefined") {
    try { if (localStorage.getItem("entopic_adminhash")) return false; } catch (e) { return false; }
  }
  if (typeof vaultEnabled === "function" && vaultEnabled()) return false;
  if (typeof loadUsers !== "function") return false;
  try { return loadUsers().length === 0; } catch (e) { return false; }
}

/* True when this device has accounts but no admin password of any kind, so
   no admin sign-in can succeed here (the published default is not accepted). */
function adminNotSetUp() {
  if (adminStoredCred()) return false;
  if (typeof localStorage !== "undefined") {
    try { if (localStorage.getItem("entopic_adminhash")) return false; } catch (e) { return false; }
  }
  return !adminCanClaim();
}

/* Async: resolves true iff the credentials are the admin's. */
function adminVerify(username, password) {
  if (username !== ADMIN_USERNAME) return Promise.resolve(false);
  if (adminCanClaim()) {
    if (!password || String(password).length < 8) return Promise.resolve(false);
    return adminSetPassword(password).then(function () {
      if (typeof logAudit === "function") logAudit("admin_password_first_set", "First admin password set on a fresh device", {});
      return true;
    }, function () { return false; });
  }
  var cred = adminStoredCred();
  if (cred && cred.hash && cred.salt && typeof authHashPasswordAs === "function") {
    /* Hash under the algorithm the credential was STORED with, not the
       strongest this browser offers. adminSetPassword records `algo`, and
       verification used to ignore it: an admin credential created on a device
       without WebCrypto could never be verified on one with it, locking the
       founder out of the Admin panel with the correct password. Same defect as
       authVerifyUser (tools/stress/crypto.js, V2). */
    var algo = (typeof authCredentialAlgo === "function")
      ? authCredentialAlgo({ pw_algo: cred.algo, pw_hash: cred.hash })
      : cred.algo;
    return authHashPasswordAs(password, cred.salt, algo).then(function (r) {
      if (!authSafeEqual(r.hash, cred.hash)) return false;
      /* Is this still the published default? Devices upgraded before the flag
         existed are recognised here, at the moment the password is known. */
      var isDefault = !!cred.is_default || adminHash(password) === ADMIN_PASS_HASH_DEFAULT;
      /* Correct password under a weaker hash on a capable browser: re-hash it
         (keeping the default flag — re-hashing is not changing it). */
      var weak = (typeof authNeedsUpgrade === "function") ? authNeedsUpgrade(algo)
        : (algo === "fallback-v1" && typeof authHasWebCrypto === "function" && authHasWebCrypto());
      if (weak || isDefault !== !!cred.is_default) {
        return adminSetPassword(password, { isDefault: isDefault, quiet: true })
          .then(function () { return true; }, function () { return true; });
      }
      return true;
    });
  }
  /* No modern credential yet → verify against a legacy djb2 password the
     admin CHOSE on an older version, then upgrade it. The published default
     is no longer accepted here (v1.12.0, before distribution): its hash is in
     the public source, djb2 is 32 bits, so any string with the same hash
     opened the Admin panel on every device with accounts and no admin
     password yet, and the forced change then let that person lock the real
     admin out. Such a device has no admin until its data is cleared; a fresh
     device lets the founder set his own (adminCanClaim). */
  var legacy = adminPassHash();
  if (legacy !== ADMIN_PASS_HASH_DEFAULT && adminHash(password) === legacy) {
    return adminSetPassword(password, { isDefault: false, quiet: true })
      .then(function () { return true; }).catch(function () { return true; });
  }
  return Promise.resolve(false);
}

/* Set/replace the admin password as a salted PBKDF2 hash. Returns a Promise.
   opts.isDefault / opts.quiet are for the sign-in path, which re-stores the
   SAME password (an upgrade, not a change); the Admin form passes neither. */
function adminSetPassword(newPass, opts) {
  opts = opts || {};
  if (!newPass || String(newPass).length < 8) return Promise.reject(new Error("Password must be at least 8 characters."));
  if (!opts.quiet && adminHash(newPass) === ADMIN_PASS_HASH_DEFAULT) {
    return Promise.reject(new Error("That is the published default password. Choose a different one."));
  }
  if (typeof authMakeCredentials !== "function") return Promise.reject(new Error("Crypto unavailable."));
  return authMakeCredentials(newPass).then(function (cred) {
    var rec = { salt: cred.pw_salt, hash: cred.pw_hash, algo: cred.pw_algo };
    if (opts.isDefault) rec.is_default = true;
    try {
      localStorage.setItem(ADMIN_CRED_KEY, JSON.stringify(rec));
      localStorage.removeItem("entopic_adminhash");   /* erase any legacy djb2 hash */
    } catch (e) { throw e; }
    if (!opts.quiet && typeof logAudit === "function") logAudit("admin_password_changed", "Admin password updated (PBKDF2)", {});
    if (opts.quiet) return true;
    /* A password the person chose gets a fresh recovery code, shown once.
       A failure here must not undo the password change. */
    return adminIssueRecoveryCode().then(function (code) {
      if (typeof adminShowRecoveryCode === "function") adminShowRecoveryCode(code);
      return true;
    }, function () { return true; });
  });
}

/* Deprecated synchronous check — kept so any old caller degrades safely to a
   denial rather than throwing. Real checks go through adminVerify (async). */
function adminCheckCredentials() { return false; }

/* Whether the admin password is still the PUBLISHED DEFAULT (surfaced in the
   Admin panel and as a blocking item in deployment readiness).

   This used to be `!adminStoredCred()` — "no PBKDF2 credential yet". But the
   first sign-in with the default immediately stores it AS a PBKDF2
   credential, so by the time anyone could see the Admin panel the warning
   had switched itself off, and readiness reported "Changed from the default"
   for a device still on the password printed in the documentation. The
   default is now flagged when it is stored, and the flag is cleared only by
   choosing a different password. */
function adminUsingLegacyCredential() {
  var c = adminStoredCred();
  return !c || !!c.is_default;
}

/* ── Required change of the published default admin password ──────
   Shown straight after an admin sign-in that used the default. The modal has
   no Cancel: the admin either sets their own password (at least 8 characters,
   not the default; adminSetPassword enforces both) or signs out. The password
   is always typed by the person; nothing here chooses or stores one for them. */
function adminRequireNewPassword() {
  ["admForceNew", "admForceNew2"].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.value = "";
  });
  var msg = document.getElementById("admForceMsg");
  if (msg) msg.textContent = "";
  openModal("modalAdminForcePw");
}

function adminForceChangeSubmit() {
  var a = (document.getElementById("admForceNew") || {}).value || "";
  var b = (document.getElementById("admForceNew2") || {}).value || "";
  var msg = document.getElementById("admForceMsg");
  if (a !== b) { if (msg) msg.textContent = "Passwords don't match."; return Promise.resolve(false); }
  if (typeof adminSetPassword !== "function") { if (msg) msg.textContent = "Unavailable."; return Promise.resolve(false); }
  if (msg) msg.textContent = "Saving…";
  return adminSetPassword(a).then(function () {
    ["admForceNew", "admForceNew2"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.value = "";
    });
    closeModal("modalAdminForcePw");
    if (typeof toast === "function") toast("Admin password changed");
    if (typeof renderHome === "function") renderHome();
    return true;
  }).catch(function (e) {
    if (msg) msg.textContent = (e && e.message) || "Too short (min 8 characters).";
    return false;
  });
}

function adminForceChangeSignOut() {
  ["admForceNew", "admForceNew2"].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.value = "";
  });
  closeModal("modalAdminForcePw");
  doLogout();
}

function isAdmin() {
  /* An OWN `admin` property, not an inherited one: `CU.admin === true` was
     satisfied by a polluted Object.prototype, which made any signed-in account
     an administrator (tools/stress/pollution.js, Z1c). */
  if (typeof CU === "undefined" || !CU || typeof CU !== "object") return false;
  return Object.prototype.hasOwnProperty.call(CU, "admin") && CU.admin === true;
}

/* Ephemeral admin session user — never written into the users store, so
   no admin credential material is persisted with the accounts. */
function adminSessionUser() {
  return {
    id: "admin",
    username: ADMIN_USERNAME,
    name: "Administrator",
    cred: "Super Admin",
    clinic: "Entopic — Admin",
    admin: true,
    tier: "institutional",
    role: "clinician"   /* lands on the full clinical workspace; switchable */
  };
}


/* ── Entitlement tier ─────────────────────────────────────────────
   Free by default. Real enforcement (account/licence driven) is a
   later, founder-gated phase; today the tier is a local flag and the
   only thing it changes is SAVE limits + a few "🔒 upgrade" hints.
   The super admin is always institutional (everything, full limits). */
function getTier() {
  if (isAdmin()) return "institutional";
  if (_roleState.tier) return _roleState.tier;
  if (typeof CU !== "undefined" && CU && CU.tier) return CU.tier;
  return "free";
}
function tierLabel() {
  if (isAdmin()) return "Institutional · Admin";
  var t = getTier();
  return t === "pro" ? "Pro" : t === "institutional" ? "Institutional" : "Free";
}


/* ── Save limits (free tier limits SAVING, never LEARNING) ────────
   Generous, honest caps — enough to try the product for real, capped
   so a practice needs a paid tier. Learning paths never call this. */
var SAVE_LIMITS = {
  /* `practice` records are LEARNING (student mock exams) — never capped,
     on any tier. Only real practice-running records are limited on free. */
  free:          { patients: 15, cases: 40, practice: Infinity },
  pro:           { patients: Infinity, cases: Infinity, practice: Infinity },
  institutional: { patients: Infinity, cases: Infinity, practice: Infinity }
};

function saveCap(kind) {
  var t = getTier();
  var caps = SAVE_LIMITS[t] || SAVE_LIMITS.free;
  return (caps[kind] != null) ? caps[kind] : Infinity;
}

/* Returns { ok, cap, remaining, kind }. `currentCount` = how many of
   that kind already exist. */
function canSave(kind, currentCount) {
  var cap = saveCap(kind);
  currentCount = currentCount || 0;
  if (currentCount < cap) {
    return { ok: true, cap: cap, remaining: (cap === Infinity ? Infinity : cap - currentCount), kind: kind };
  }
  return { ok: false, cap: cap, remaining: 0, kind: kind };
}


/* ── Capability visibility (role × tier) ──────────────────────────
   `roleShowsCap` = is this feature relevant to the current role's UI?
   `tierUnlocksCap` = is it included in the current tier?
   `can` = both. Learning capabilities are always shown & unlocked. */
var ALWAYS_ON = {
  engine: 1, safety: 1, advisory: 1, offline: 1, kb: 1, casebook_study: 1, quiz: 1, present: 1
};

/* Which capabilities each live role surfaces in its UI. */
/* `supervise` gates the competency sign-off queue (js/ui-competency.js).
   Clinician as well as faculty, because on a practice-based placement the
   person standing next to the student is a registered optometrist, not
   university staff — restricting it to faculty would hide the control from the
   people who actually do the supervising.

   NOT a security boundary (ADR-010): it decides what a screen shows, not what
   the data layer permits. Server-enforced authorization is still outstanding. */
var ROLE_CAPS = {
  student:    { patients: 1, soap_note: 1, rx_print: 0, coding: 0, kb_authoring: 0, casebook_publish: 0, analytics: 1, supervise: 0 },
  clinician:  { patients: 1, soap_note: 1, rx_print: 1, coding: 1, kb_authoring: 0, casebook_publish: 0, analytics: 1, supervise: 1 },
  faculty:    { patients: 1, soap_note: 1, rx_print: 1, coding: 0, kb_authoring: 1, casebook_publish: 1, analytics: 1, supervise: 1 },
  researcher: { patients: 0, soap_note: 0, rx_print: 0, coding: 0, kb_authoring: 0, casebook_publish: 0, analytics: 1, research_export: 1, supervise: 0 },
  technician: { patients: 0, soap_note: 0, rx_print: 0, coding: 0, kb_authoring: 0, casebook_publish: 0, analytics: 0, investigations: 1, supervise: 0 }
};

/* Capabilities that a paid tier unlocks (absent = free). */
var TIER_LOCKS = {
  cloud_sync:       ["pro", "institutional"],
  casebook_publish: ["institutional"],
  multiuser:        ["institutional"],
  org_admin:        ["institutional"],
  research_export:  ["institutional"]
};

/* OWN-PROPERTY lookups only.

   MEASURED PROBLEM (tools/stress/pollution.js, Z1/Z1b/Z1c). Every gate here
   asked `map[cap]` about a key that was usually absent, and an absent key on a
   plain object falls through to Object.prototype. One polluted key therefore
   granted the capability outright: a student obtained `supervise` — the
   competency sign-off gate — and `kb_authoring`, and a polluted ALWAYS_ON key
   short-circuited the tier check as well.

   This is a UI-visibility gate, not a server-enforced boundary (ADR-010), so
   the consequence is a control appearing where it should not rather than a
   data breach. It is still wrong, it is cheap to close, and the same lookup
   shape is what will guard the real thing once the backend enforces it.

   The pollution has to come from somewhere — a crafted JSON payload in a
   restored backup or a synced record — which is exactly the input this app
   accepts, and why the other side of that door is already hardened. */
function roleHas(map, key) {
  return !!map && Object.prototype.hasOwnProperty.call(map, key) && !!map[key];
}

function roleShowsCap(cap) {
  if (isAdmin()) return true;             /* admin sees everything */
  if (roleHas(ALWAYS_ON, cap)) return true;
  var caps = ROLE_CAPS[effectiveRole()];
  return roleHas(caps, cap);
}
function tierUnlocksCap(cap) {
  if (isAdmin()) return true;             /* admin unlocks everything */
  if (roleHas(ALWAYS_ON, cap)) return true;
  if (!Object.prototype.hasOwnProperty.call(TIER_LOCKS, cap)) return true;  /* free */
  var need = TIER_LOCKS[cap];
  if (!need || typeof need.indexOf !== "function") return true;
  return need.indexOf(getTier()) >= 0;
}
function can(cap) { return roleShowsCap(cap) && tierUnlocksCap(cap); }


/* ── Separate Admin sign-in on the start screen (v1.11.2) ───────────
   The founder asked for an admin login button of its own instead of typing
   the admin username into the staff form. "Admin sign-in" switches the same
   form into administrator mode: the username box is hidden and doLogin uses
   ADMIN_USERNAME. The check itself is unchanged (adminVerify, PBKDF2), and
   typing entopic-admin in the normal form still works. */
var LOGIN_ADMIN_MODE = false;
function loginAdminMode(on) {
  LOGIN_ADMIN_MODE = !!on;
  if (typeof document === "undefined") return;
  var g = function (id) { return document.getElementById(id); };
  var show = function (id, yes) { var e = g(id); if (e) e.style.display = yes ? "" : "none"; };
  show("loginAdminNote", LOGIN_ADMIN_MODE);
  show("loginStaffLink", LOGIN_ADMIN_MODE);
  show("loginUserField", !LOGIN_ADMIN_MODE);
  show("loginSetupLink", !LOGIN_ADMIN_MODE);
  show("btnAdminMode", !LOGIN_ADMIN_MODE);
  show("loginAdminRecoverBox", false);
  var claim = LOGIN_ADMIN_MODE && adminCanClaim();
  var note = g("loginAdminNote");
  var noAdmin = LOGIN_ADMIN_MODE && !claim && adminNotSetUp();
  if (note) note.textContent = claim
    ? "This device has no admin password yet. Type the one you want (at least 8 characters). A recovery code follows."
    : noAdmin
      ? "Admin is not set up on this device. Staff accounts work as normal. The admin panel is for the person who runs Entopic, on their own device."
      : "Administrator sign-in";
  show("loginAdminForgotLink", LOGIN_ADMIN_MODE && !claim && !noAdmin);
  var btn = g("btnLogin");
  if (btn && !btn.disabled) btn.textContent = !LOGIN_ADMIN_MODE ? "Sign In" : (claim ? "Set admin password" : "Sign in as admin");
  var pw = g("inp_lp"); if (pw) pw.value = "";
  var err = g("loginErr"); if (err) { err.textContent = ""; err.style.display = "none"; }
  /* Setting the admin password for the first time asks for it twice. */
  show("loginPass2Field", claim);
  var pw2 = g("inp_lp2"); if (pw2) pw2.value = "";
  if (btn && btn.setAttribute) btn.setAttribute("onclick", claim ? "adminClaimSubmit()" : "doLogin()");
  if (pw && LOGIN_ADMIN_MODE && typeof pw.focus === "function") pw.focus();
  if (typeof loginIntroRefresh === "function") loginIntroRefresh();
}
/* First admin password: both boxes must match before anything is set. */
function adminClaimSubmit() {
  var g = function (id) { return document.getElementById(id); };
  var a = (g("inp_lp") || {}).value || "", b = (g("inp_lp2") || {}).value || "";
  var err = g("loginErr");
  var say = function (m) { if (err) { err.textContent = m; err.style.display = "block"; } };
  if (a.length < 8) { say("Use at least 8 characters for the admin password."); return false; }
  if (a !== b) { say("The two passwords are different. Type the same one in both boxes."); return false; }
  if (typeof doLogin === "function") doLogin();
  return true;
}
/* The username doLogin should use: the admin's in admin mode, else the box. */
function loginUsername() {
  if (LOGIN_ADMIN_MODE) return ADMIN_USERNAME;
  var e = (typeof document !== "undefined") ? document.getElementById("inp_lu") : null;
  return e ? String(e.value || "").trim() : "";
}


/* ── Admin recovery code (v1.11.3) ──────────────────────────────────
   The founder forgot the admin password, and the only way back in was to
   clear the browser's data for the site, which erases every account and
   record on the device. Now each password the admin chooses comes with a
   recovery code, shown once, to be written down. On the Admin sign-in
   screen, "Forgot admin password?" takes the code and a new password. The
   code is stored only as a salted PBKDF2 hash (like a password), wrong codes
   are slowed down like wrong passwords, and a used code is replaced. */
var ADMIN_RECOVERY_KEY = "entopic_admin_recovery";
var ADMIN_RECOVERY_THROTTLE = "entopic-admin#recovery";
function adminRecoveryStored() {
  if (typeof localStorage === "undefined") return null;
  try {
    var r = JSON.parse(localStorage.getItem(ADMIN_RECOVERY_KEY) || "null");
    return (r && r.hash && r.salt) ? r : null;
  } catch (e) { return null; }
}
function adminHasRecoveryCode() { return !!adminRecoveryStored(); }
function adminIssueRecoveryCode() {
  if (typeof vaultGenerateRecoveryCode !== "function" || typeof authMakeCredentials !== "function") {
    return Promise.reject(new Error("This browser cannot make a recovery code."));
  }
  var code;
  try { code = vaultGenerateRecoveryCode(); } catch (e) { return Promise.reject(e); }
  return authMakeCredentials(vaultNormalizeRecoveryCode(code)).then(function (c) {
    localStorage.setItem(ADMIN_RECOVERY_KEY, JSON.stringify({
      salt: c.pw_salt, hash: c.pw_hash, algo: c.pw_algo, made: new Date().toISOString()
    }));
    if (typeof logAudit === "function") logAudit("admin_recovery_code_issued", "A new admin recovery code was issued (any earlier one no longer works)", {});
    return code;
  });
}
/* Resolves true once the new password is set; rejects with a message to show. */
function adminRecoverWithCode(code, newPass) {
  var rec = adminRecoveryStored();
  if (!rec) {
    return Promise.reject(new Error("No recovery code was set up on this device. The only way back in is to " +
      "delete Entopic's data for this site in the browser's site settings, which also erases the accounts and records on it."));
  }
  if (typeof loginBlockedFor === "function") {
    var waitMs = loginBlockedFor(ADMIN_RECOVERY_THROTTLE);
    if (waitMs > 0) {
      var secs = Math.ceil(waitMs / 1000);
      return Promise.reject(new Error("Too many wrong codes. Wait " +
        (secs >= 60 ? Math.ceil(secs / 60) + " min" : secs + "s") + " and try again."));
    }
  }
  if (!newPass || String(newPass).length < 8) return Promise.reject(new Error("The new password needs at least 8 characters."));
  var algo = (typeof authCredentialAlgo === "function")
    ? authCredentialAlgo({ pw_algo: rec.algo, pw_hash: rec.hash }) : rec.algo;
  return authHashPasswordAs(vaultNormalizeRecoveryCode(code), rec.salt, algo).then(function (r) {
    if (!authSafeEqual(r.hash, rec.hash)) {
      if (typeof loginRecordFailure === "function") loginRecordFailure(ADMIN_RECOVERY_THROTTLE);
      if (typeof logAudit === "function") logAudit("admin_recovery_failed", "A wrong admin recovery code was entered", {});
      throw new Error("That recovery code is not right.");
    }
    if (typeof loginClearFailures === "function") loginClearFailures(ADMIN_RECOVERY_THROTTLE);
    return adminSetPassword(newPass).then(function () {
      if (typeof logAudit === "function") logAudit("admin_password_recovered", "Admin password reset with the recovery code", {});
      return true;
    });
  });
}
function adminShowRecoveryCode(code) {
  if (typeof document === "undefined") return;
  var el = document.getElementById("admRecCode");
  if (el) el.textContent = code;
  if (typeof openModal === "function") openModal("modalAdminRecovery");
}
function adminRecoveryDone() {
  var el = (typeof document !== "undefined") ? document.getElementById("admRecCode") : null;
  if (el) el.textContent = "";
  if (typeof closeModal === "function") closeModal("modalAdminRecovery");
}
/* "Forgot admin password?" on the Admin sign-in screen. */
function adminRecoverToggle() {
  var box = document.getElementById("loginAdminRecoverBox");
  if (box) box.style.display = (box.style.display === "none") ? "" : "none";
}
function adminRecoverSubmit() {
  var v = function (id) { return (document.getElementById(id) || {}).value || ""; };
  var msg = document.getElementById("admRecMsg");
  var say = function (t) { if (msg) msg.textContent = t; };
  if (v("inp_arn") !== v("inp_arn2")) { say("The new passwords don't match."); return Promise.resolve(false); }
  say("Checking\u2026");
  return adminRecoverWithCode(v("inp_arc"), v("inp_arn")).then(function () {
    ["inp_arc", "inp_arn", "inp_arn2"].forEach(function (id) { var e = document.getElementById(id); if (e) e.value = ""; });
    var box = document.getElementById("loginAdminRecoverBox");
    if (box) box.style.display = "none";
    say("");
    var err = document.getElementById("loginErr");
    if (err) { err.textContent = "Admin password reset. Write down the new recovery code, then sign in."; err.style.display = "block"; }
    return true;
  }).catch(function (e) { say((e && e.message) || "Could not reset the password."); return false; });
}
/* Admin tab: whether a code exists, and a button to replace it. */
function adminRecoveryButtonHtml() {
  return '<div style="margin-top:8px;font-size:.6rem;color:var(--sv)">' +
    (adminHasRecoveryCode() ? "A recovery code is set up for this password. "
      : "<b>No recovery code yet.</b> Without one, a forgotten admin password means erasing this device's data. ") +
    '<button class="btn btn-s" style="font-size:.6rem" onclick="adminNewRecoveryCode()">Make a new recovery code</button></div>';
}
function adminNewRecoveryCode() {
  if (adminHasRecoveryCode() && typeof confirm === "function" &&
      !confirm("Make a new recovery code? The old one will stop working.")) return Promise.resolve(false);
  return adminIssueRecoveryCode().then(function (code) {
    adminShowRecoveryCode(code);
    if (typeof renderHome === "function") renderHome();
    return true;
  }, function (e) { if (typeof alert === "function") alert((e && e.message) || "Could not make a code."); return false; });
}


/* Node test harness hook (no-op in browser). */

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    adminNotSetUp: adminNotSetUp, adminClaimSubmit: adminClaimSubmit,
    ENTOPIC_ROLES: ENTOPIC_ROLES, roleDef: roleDef, activeRoleCatalogue: activeRoleCatalogue,
    getActiveRole: getActiveRole, effectiveRole: effectiveRole, setActiveRole: setActiveRole,
    roleSessionReset: roleSessionReset,
    getTier: getTier, tierLabel: tierLabel, canSave: canSave, saveCap: saveCap,
    can: can, roleShowsCap: roleShowsCap, tierUnlocksCap: tierUnlocksCap,
    ROLE_CAPS: ROLE_CAPS, TIER_LOCKS: TIER_LOCKS,
    adminHash: adminHash, adminCheckCredentials: adminCheckCredentials,
    adminVerify: adminVerify, adminSetPassword: adminSetPassword,
    adminUsingLegacyCredential: adminUsingLegacyCredential,
    adminSessionUser: adminSessionUser, isAdmin: isAdmin,
    ADMIN_USERNAME: ADMIN_USERNAME,
    loginAdminMode: loginAdminMode, loginUsername: loginUsername,
    adminIssueRecoveryCode: adminIssueRecoveryCode, adminRecoverWithCode: adminRecoverWithCode,
    adminHasRecoveryCode: adminHasRecoveryCode, adminCanClaim: adminCanClaim,
    _reset: function () { _roleState = { active: null, tier: null }; }
  };
}
