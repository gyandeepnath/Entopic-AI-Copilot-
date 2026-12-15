/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — ONLINE CLASSES (the class backend, client side)        */
/*                                                                  */
/* js/class-pack.js moves a class between devices as two files.     */
/* That still works and always will. This module adds the same      */
/* class ONLINE, on the department's own Supabase project           */
/* (db/migrations/007_education.sql), so that:                      */
/*                                                                  */
/*   • a student joins with a 12-character code from their phone;   */
/*   • new work reaches students without a new file;                */
/*   • each student's progress reaches the tutor's gradebook by     */
/*     itself, and the gradebook refreshes while it is open;        */
/*   • a competency claim is signed off by the class tutor from     */
/*     another device, and the decision comes back to the student.  */
/*                                                                  */
/* RULES THIS MODULE KEEPS                                          */
/*   1. Offline-first. Nothing here is on the path of an exam, the  */
/*      engine or the study modes. Every call is fire-and-forget;   */
/*      a failure means "not sent yet", never lost work.            */
/*   2. The server decides who may do what (row-level security and  */
/*      the sign-off function). Nothing here is a security check.   */
/*   3. No patient data. Reports come from simulated-case progress  */
/*      (classBuildReport). Logbook claims are sent WITHOUT their   */
/*      visit id or patient reference.                              */
/*   4. A class needs only a signed-in account on the project, not  */
/*      a clinic: students never become clinic members.             */
/*                                                                  */
/* All network calls go through cloudApi() (js/cloud-sync.js), so   */
/* retries, token refresh and throttling behave like the rest of    */
/* the cloud code. DOM-free: the screens are in class-cloud-ui.js.  */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

var EDU = {
  lastSync: Object.create(null),   /* local class id → ISO time of last full sync */
  roster: Object.create(null),     /* local class id → members (tutor only) */
  pending: Object.create(null),    /* local class id → pending claims (tutor only) */
  lastError: "",
  autoAt: 0
};
var EDU_AUTO_MS = 60000;   /* background sync at most once a minute */
var EDU_LIVE_MS = 20000;   /* an open gradebook refreshes every 20 s */

/* ── state ─────────────────────────────────────────────────────── */

function eduUserId() {
  return (typeof CLOUD !== "undefined" && CLOUD && CLOUD.session && CLOUD.session.user_id) || "";
}
/* Signed in to a project. A clinic is NOT required (cloudSignedIn() needs one). */
function eduReady() {
  return typeof cloudEnabled === "function" && !!cloudEnabled() &&
    !!(CLOUD.session && CLOUD.session.access_token) && !!eduUserId();
}
/* "noserver" | "signedout" | "ready" */
function eduState() {
  if (typeof cloudConfigured !== "function" || !cloudConfigured()) return "noserver";
  return eduReady() ? "ready" : "signedout";
}
function eduServerUrl() { return (typeof CLOUD_CONFIG !== "undefined" && CLOUD_CONFIG.url) || ""; }
function eduServerHost(url) { return String(url || eduServerUrl()).replace(/^https:\/\//, "").replace(/\/.*$/, ""); }
function eduFormatCode(code) {
  return String(code || "").toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/(.{4})(?=.)/g, "$1-");
}
function eduApi(path, opts, cb) {
  if (typeof cloudApi !== "function") { cb && cb(new Error("cloud code is not loaded"), null, 0); return; }
  cloudApi(path, opts, function (err, data, status) {
    if (err) EDU.lastError = String(err.message || err);
    cb && cb(err, data, status);
  });
}
function eduQ(v) { return encodeURIComponent(String(v)); }
function eduErr(msg) { return new Error(msg); }

/* Is this class online on the server this device is connected to? */
function eduIsOnline(cls) {
  return !!(cls && cls.online && cls.online.server_id && cls.online.url === eduServerUrl());
}

/* The work in a class file, without the parts that change on every export.
   Used to notice that a tutor's class has changed since it was published. */
function eduWorkFingerprint(localId) {
  if (typeof classBuildFile !== "function") return "";
  var f = classBuildFile(localId);
  if (!f) return "";
  return classChecksum({ c: f["class"], s: f.syllabus, a: f.assignments });
}

/* ── connecting a device from a class file's offer ─────────────── */

/* Returns "connected" (already on that server), "configured" (this call
   connected the device), "different" (the device uses another project:
   left alone) or "invalid". Never changes a device's existing project. */
function eduConnectFromOffer(offer) {
  var o = (typeof classCleanOnlineOffer === "function") ? classCleanOnlineOffer(offer) : null;
  if (!o) return "invalid";
  if (typeof cloudConfigured === "function" && cloudConfigured()) {
    return eduServerUrl().replace(/\/+$/, "") === o.url ? "connected" : "different";
  }
  return (typeof configureCloud === "function" && configureCloud(o.url, o.anon_key)) ? "configured" : "invalid";
}

/* Sign in or create an account. Supabase may ask the person to confirm their
   email first; that comes back without a session and is said plainly. */
function eduSignIn(email, password, create, cb) {
  var fn = create ? (typeof cloudSignUp === "function" ? cloudSignUp : null)
                  : (typeof cloudSignIn === "function" ? cloudSignIn : null);
  if (!fn) { cb && cb(eduErr("cloud sign-in is not available")); return; }
  fn(email, password, function (err) {
    if (err && create && /sign-in failed/i.test(String(err.message))) {
      cb && cb(eduErr("Account created. Check your email for a confirmation link, then sign in here."));
      return;
    }
    cb && cb(err || null);
  });
}

/* ═══════════════════════════ TUTOR ═══════════════════════════ */

/* Put a class online, or send its latest work to the server. */
function eduPublish(localId, cb) {
  var c = (typeof classFind === "function") ? classFind(localId) : null;
  if (!c || c.kind !== "taught") { cb && cb(eduErr("Only a class you run can be put online.")); return; }
  if (!eduReady()) { cb && cb(eduErr("Sign in to your department's server first.")); return; }
  var bumped = classUpdate(localId, {}) || c;          /* a new update number for students */
  var pack = classBuildFile(localId);
  if (!pack) { cb && cb(eduErr("The class file could not be built.")); return; }
  delete pack.online;                                   /* members already know the server */
  eduApi("/rest/v1/edu_classes?on_conflict=owner,local_id&select=id,join_code,revision", {
    method: "POST",
    body: [{ local_id: c.id, name: bumped.name, pack: pack, revision: bumped.revision || 1 }],
    prefer: "resolution=merge-duplicates,return=representation"
  }, function (err, rows) {
    var row = (!err && Array.isArray(rows) && rows[0]) || null;
    if (!row || !row.id) { cb && cb(err || eduErr("The server did not accept the class.")); return; }
    var online = {
      server_id: row.id, code: String(row.join_code || ""), url: eduServerUrl(),
      anon_key: (typeof CLOUD_CONFIG !== "undefined" && CLOUD_CONFIG.anonKey) || "",
      revision: row.revision || bumped.revision || 1,
      fingerprint: eduWorkFingerprint(localId),
      published_at: new Date().toISOString()
    };
    classSetOnline(localId, online);
    if (typeof logAudit === "function") logAudit("class_published_online", bumped.name, {});
    cb && cb(null, online);
  });
}

/* Has the class's work changed since it was last sent to the server? */
function eduNeedsRepublish(cls) {
  return eduIsOnline(cls) && cls.kind === "taught" &&
    (cls.online.fingerprint || "") !== eduWorkFingerprint(cls.id);
}

/* Take a class offline: deletes it on the server with its members, reports
   and claims. Reports already in this device's gradebook stay. */
function eduUnpublish(localId, cb) {
  var c = classFind(localId);
  if (!eduIsOnline(c)) { if (c && c.online) classSetOnline(localId, null); cb && cb(null); return; }
  eduApi("/rest/v1/edu_classes?id=eq." + eduQ(c.online.server_id), { method: "DELETE", prefer: "return=minimal" },
    function (err) {
      if (err) { cb && cb(err); return; }
      classSetOnline(localId, null);
      if (typeof logAudit === "function") logAudit("class_taken_offline", c.name, {});
      cb && cb(null);
    });
}

function eduRotateCode(localId, cb) {
  var c = classFind(localId);
  if (!eduIsOnline(c)) { cb && cb(eduErr("This class is not online.")); return; }
  eduApi("/rest/v1/rpc/edu_rotate_code", { method: "POST", body: { p_class: c.online.server_id } },
    function (err, code) {
      if (err || !code) { cb && cb(err || eduErr("The code could not be changed.")); return; }
      var on = Object.assign({}, c.online, { code: String(code) });
      classSetOnline(localId, on);
      cb && cb(null, on.code);
    });
}

/* Pull members, reports and pending claims; reports go into the gradebook.
   Calls back (err, { members, reports, pending, imported }). */
function eduTutorPull(localId, cb) {
  var c = classFind(localId);
  if (!eduIsOnline(c) || c.kind !== "taught") { cb && cb(eduErr("This class is not online.")); return; }
  var sid = eduQ(c.online.server_id);
  eduApi("/rest/v1/edu_class_members?class_id=eq." + sid + "&select=user_id,role,display_name,student_id,joined_at", {},
    function (e1, members) {
      if (e1) { cb && cb(e1); return; }
      eduApi("/rest/v1/edu_progress?class_id=eq." + sid + "&select=user_id,report,generated_at", {},
        function (e2, progress) {
          if (e2) { cb && cb(e2); return; }
          eduFetchPending(localId, function (e3, pending) {
              if (e3) { cb && cb(e3); return; }
              members = Array.isArray(members) ? members : [];
              progress = Array.isArray(progress) ? progress : [];
              EDU.roster[localId] = members;
              var res = eduImportProgress(localId, members, progress);
              cb && cb(null, { members: members, reports: progress.length, pending: pending, imported: res });
            });
        });
    });
}

/* Claims waiting for a tutor of this class. Works for the owner (a class
   they run) and for a co-tutor (a class they joined and were made tutor of:
   a supervisor at another site). The server shows them only if they are. */
function eduFetchPending(localId, cb) {
  var c = classFind(localId);
  if (!eduIsOnline(c)) { cb && cb(eduErr("This class is not online.")); return; }
  eduApi("/rest/v1/edu_logbook?class_id=eq." + eduQ(c.online.server_id) + "&status=eq.pending&order=claimed_at.asc" +
      "&select=student,id,student_name,competency_id,competency_label,level_claimed,supervision,simulated,reflection,claimed_at", {},
    function (err, rows) {
      if (err) { cb && cb(err); return; }
      EDU.pending[localId] = (Array.isArray(rows) ? rows : []).filter(function (r) { return r.student !== eduUserId(); });
      cb && cb(null, EDU.pending[localId]);
    });
}

/* Is this device's account a co-tutor of a class it joined? Kept on the
   class record so the card can offer the sign-off queue. */
function eduRefreshRole(localId, cb) {
  var c = classFind(localId);
  if (!eduIsOnline(c) || c.kind !== "joined") { cb && cb(null, ""); return; }
  eduApi("/rest/v1/edu_class_members?class_id=eq." + eduQ(c.online.server_id) + "&user_id=eq." + eduQ(eduUserId()) +
      "&select=role", {}, function (err, rows) {
    if (err) { cb && cb(err); return; }
    var role = (Array.isArray(rows) && rows[0] && rows[0].role === "tutor") ? "tutor" : "student";
    if ((c.online.role || "student") !== role) {
      classSetOnline(localId, Object.assign({}, c.online, { role: role }));
      cb && cb(null, role, true);
      return;
    }
    cb && cb(null, role, false);
  });
}

/* Server progress rows → gradebook, keyed to each student's account. */
function eduImportProgress(localId, members, rows) {
  var byUser = Object.create(null);
  (members || []).forEach(function (m) { byUser[m.user_id] = m; });
  var files = [], identity = [];
  (rows || []).forEach(function (r) {
    if (!r || !r.report || typeof r.report !== "object" || !r.user_id) return;
    /* A report naming another class is refused here as it would be from a file. */
    if (r.report.class_id !== localId) return;
    var m = byUser[r.user_id] || {};
    files.push(r.report);
    identity.push({
      key: "uid:" + String(r.user_id).slice(0, 64),
      name: m.display_name || "", student_id: m.student_id || ""
    });
  });
  if (!files.length) return { added: 0, updated: 0, older: 0, rejected: [] };
  return classImportReports(files, { identity: identity });
}

/* Remove a student from an online class (and their report on the server). */
function eduRemoveMember(localId, userId, cb) {
  var c = classFind(localId);
  if (!eduIsOnline(c)) { cb && cb(eduErr("This class is not online.")); return; }
  var q = "class_id=eq." + eduQ(c.online.server_id) + "&user_id=eq." + eduQ(userId);
  eduApi("/rest/v1/edu_class_members?" + q, { method: "DELETE", prefer: "return=minimal" }, function (err) {
    if (err) { cb && cb(err); return; }
    eduApi("/rest/v1/edu_progress?" + q, { method: "DELETE", prefer: "return=minimal" }, function () {
      if (typeof classRemoveReport === "function") classRemoveReport(localId, "uid:" + userId);
      cb && cb(null);
    });
  });
}

/* Make a member a co-tutor (or back to student). Owner only, server-enforced. */
function eduSetRole(localId, userId, role, cb) {
  var c = classFind(localId);
  if (!eduIsOnline(c)) { cb && cb(eduErr("This class is not online.")); return; }
  if (role !== "tutor" && role !== "student") { cb && cb(eduErr("Unknown role.")); return; }
  eduApi("/rest/v1/edu_class_members?class_id=eq." + eduQ(c.online.server_id) + "&user_id=eq." + eduQ(userId),
    { method: "PATCH", body: { role: role }, prefer: "return=minimal" }, function (err) { cb && cb(err || null); });
}

/* Sign one claim. The server checks the caller is a tutor of the class and
   not the student; the signer's account and the time are stamped there. */
function eduSignClaim(localId, claim, decision, opts, cb) {
  opts = opts || {};
  var c = classFind(localId);
  if (!eduIsOnline(c)) { cb && cb(eduErr("This class is not online.")); return; }
  if (decision !== "accepted" && decision !== "declined") { cb && cb(eduErr("Choose accept or decline.")); return; }
  var level = String(opts.level || "");
  if (typeof COMPETENCY_LEVELS !== "undefined" &&
      !COMPETENCY_LEVELS.some(function (l) { return l.id === level; })) level = "";
  var me = (typeof CU !== "undefined" && CU) ? (CU.name || CU.username || "") : "";
  eduApi("/rest/v1/rpc/edu_sign_claim", { method: "POST", body: {
    p_class: c.online.server_id, p_student: claim.student, p_id: claim.id, p_decision: decision,
    p_level: level, p_comment: String(opts.comment || "").slice(0, 2000),
    p_feedback: null, p_signer_name: String(me).slice(0, 120)
  } }, function (err, ok) {
    if (err) { cb && cb(err); return; }
    if (ok !== true) { cb && cb(eduErr("That claim was already signed, or withdrawn.")); return; }
    EDU.pending[localId] = (EDU.pending[localId] || []).filter(function (p) {
      return !(p.id === claim.id && p.student === claim.student);
    });
    if (typeof logAudit === "function") {
      logAudit("competency_signed_online", decision + " " + claim.competency_id + " for " + (claim.student_name || "a student"), {});
    }
    cb && cb(null);
  });
}

/* ══════════════════════════ STUDENT ══════════════════════════ */

/* Join by code. member: { name, student_id }. Calls back (err, cls). */
function eduJoinByCode(code, member, cb) {
  if (!eduReady()) { cb && cb(eduErr("Sign in to your department's server first.")); return; }
  var c = String(code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (c.length !== 12) { cb && cb(eduErr("A class code has 12 letters and numbers, like ABCD-EFGH-JKMN.")); return; }
  var name = String((member && member.name) || "").trim();
  if (!name) { cb && cb(eduErr("Enter your name as your tutor knows it.")); return; }
  eduApi("/rest/v1/rpc/edu_join_class", { method: "POST",
    body: { p_code: c, p_name: name, p_student_id: String((member && member.student_id) || "").trim() } },
    function (err, data) {
      if (err) { cb && cb(err); return; }
      if (!data || !data.class_id || !data.pack) {
        cb && cb(eduErr("That code does not match any class. Check it with your tutor.")); return;
      }
      var res = eduAdoptPack(data.pack, data.class_id, member);
      if (!res.ok) { cb && cb(eduErr(res.error)); return; }
      eduPushProgress(res.cls.id, function () {});
      cb && cb(null, res.cls, res);
    });
}

/* Take a class file from the server into this device, keeping the link. */
function eduAdoptPack(pack, serverId, member) {
  var res = classJoin(pack, member);
  var localId = (pack && pack["class"] && pack["class"].id) || "";
  if (!res.ok) {
    /* "You already have a newer copy" is not a failure online: keep the copy. */
    var have = localId ? classFind(localId) : null;
    if (!(have && have.kind === "joined")) return res;
    res = { ok: true, cls: have, added: 0, updated: 0, removed: 0, warnings: [] };
  }
  var prev = res.cls.online || {};
  var linked = classSetOnline(res.cls.id, {
    server_id: serverId, url: eduServerUrl(), joined_at: prev.joined_at || new Date().toISOString(),
    last_push: prev.last_push || "", last_pull: new Date().toISOString()
  });
  res.cls = linked || res.cls;
  return res;
}

/* Check the server for a newer class file and apply it. */
function eduRefreshClass(localId, cb) {
  var c = classFind(localId);
  if (!eduIsOnline(c) || c.kind !== "joined") { cb && cb(null, { changed: false }); return; }
  eduApi("/rest/v1/edu_classes?id=eq." + eduQ(c.online.server_id) + "&select=revision,pack", {}, function (err, rows) {
    if (err) { cb && cb(err); return; }
    if (!Array.isArray(rows) || !rows.length) {
      /* Removed from the class, or the class was taken offline. The work
         stays on the device; the card says what happened. */
      classSetOnline(localId, Object.assign({}, c.online, { lost: true }));
      cb && cb(null, { changed: true, lost: true });
      return;
    }
    if ((rows[0].revision || 1) <= (c.revision || 1)) { cb && cb(null, { changed: false }); return; }
    var res = eduAdoptPack(rows[0].pack, c.online.server_id, c.member);
    cb && cb(res.ok ? null : eduErr(res.error), { changed: !!res.ok, result: res });
  });
}

/* Send this student's progress report for one class. */
function eduPushProgress(localId, cb) {
  var c = classFind(localId);
  if (!eduIsOnline(c) || c.kind !== "joined" || c.online.lost) { cb && cb(null, false); return; }
  var rep = classBuildReport(localId);
  if (!rep) { cb && cb(null, false); return; }
  eduApi("/rest/v1/edu_progress?on_conflict=class_id,user_id", {
    method: "POST",
    body: [{ class_id: c.online.server_id, report: rep, generated_at: rep.generated_at }],
    prefer: "resolution=merge-duplicates,return=minimal"
  }, function (err) {
    if (err) { cb && cb(err); return; }
    classSetOnline(localId, Object.assign({}, classFind(localId).online, { last_push: rep.generated_at }));
    cb && cb(null, true);
  });
}

/* A local logbook claim, as it goes to the server: no visit id, no patient
   reference, and nothing a tutor fills in. */
function eduClaimRow(claim, serverId) {
  var label = "";
  if (typeof competencyById === "function") {
    var def = competencyById(claim.competency_id);
    if (def) label = (def.domain ? def.domain + " — " : "") + (def.label || "");
  }
  return {
    class_id: serverId,
    id: String(claim.id || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 60),
    student_name: String(claim.student_name || claim.student || "").slice(0, 120),
    competency_id: String(claim.competency_id || "").slice(0, 80),
    competency_label: String(label).slice(0, 200),
    level_claimed: String(claim.level_claimed || "shows_how").slice(0, 40),
    supervision: String(claim.supervision || "").slice(0, 40),
    simulated: !!claim.simulated,
    reflection: String(claim.reflection || "").slice(0, 4000),
    claimed_at: claim.claimed_at || new Date().toISOString()
  };
}

/* This student's claims that are waiting and not yet sent to this class. */
function eduUnsentClaims(localId) {
  var c = classFind(localId);
  if (!eduIsOnline(c) || typeof competencyLog !== "function") return [];
  var me = (typeof CU !== "undefined" && CU) ? (CU.username || CU.name || "") : "";
  return competencyLog().filter(function (x) {
    return x && x.status === "pending" && x.student === me && x.id &&
      !(x.sent_to && x.sent_to[c.online.server_id]);
  });
}

/* Send waiting claims to the class tutor. Calls back (err, count). */
function eduSendClaims(localId, cb) {
  var c = classFind(localId);
  var claims = eduUnsentClaims(localId);
  if (!claims.length) { cb && cb(null, 0); return; }
  var sid = c.online.server_id;
  eduApi("/rest/v1/edu_logbook?on_conflict=class_id,student,id", {
    method: "POST", body: claims.map(function (x) { return eduClaimRow(x, sid); }),
    prefer: "resolution=ignore-duplicates,return=minimal"
  }, function (err) {
    if (err) { cb && cb(err); return; }
    var ids = Object.create(null);
    claims.forEach(function (x) { ids[x.id] = true; });
    var at = new Date().toISOString();
    var list = competencyLog().map(function (x) {
      if (!ids[x.id]) return x;
      var y = Object.assign({}, x);
      y.sent_to = Object.assign({}, x.sent_to || {});
      y.sent_to[sid] = at;
      return y;
    });
    competencyLogSave(list);
    cb && cb(null, claims.length);
  });
}

/* Bring the tutor's decisions back into this device's logbook. A claim is
   only ever changed here from pending to signed, never re-signed. */
function eduPullDecisions(localId, cb) {
  var c = classFind(localId);
  if (!eduIsOnline(c) || typeof competencyLog !== "function") { cb && cb(null, 0); return; }
  eduApi("/rest/v1/edu_logbook?class_id=eq." + eduQ(c.online.server_id) + "&student=eq." + eduQ(eduUserId()) +
      "&status=neq.pending&select=id,status,level_agreed,supervisor_comment,feedback,signed_by,signed_by_name,signed_at", {},
    function (err, rows) {
      if (err) { cb && cb(err); return; }
      var n = eduApplyDecisions(rows, c);
      cb && cb(null, n);
    });
}

function eduApplyDecisions(rows, cls) {
  if (!Array.isArray(rows) || !rows.length) return 0;
  var byId = Object.create(null);
  rows.forEach(function (r) { if (r && r.id) byId[r.id] = r; });
  var n = 0;
  var list = competencyLog().map(function (x) {
    var r = byId[x.id];
    if (!r || x.status !== "pending") return x;
    if (r.status !== "accepted" && r.status !== "declined") return x;
    var y = Object.assign({}, x);
    y.status = r.status;
    y.signed_by = "account:" + String(r.signed_by || "").slice(0, 64);
    y.signed_by_name = String(r.signed_by_name || "").slice(0, 120);
    y.signed_at = (r.signed_at && !isNaN(Date.parse(r.signed_at))) ? r.signed_at : new Date().toISOString();
    y.supervisor_comment = String(r.supervisor_comment || "").slice(0, 2000);
    var lv = String(r.level_agreed || "");
    y.level_agreed = (r.status === "accepted")
      ? ((typeof COMPETENCY_LEVELS === "undefined" || COMPETENCY_LEVELS.some(function (l) { return l.id === lv; }))
          ? (lv || x.level_claimed) : x.level_claimed)
      : "";
    if (r.feedback && typeof _cleanFeedback === "function") {
      var fb = _cleanFeedback(r.feedback);
      if (fb) y.feedback = fb;
    }
    /* Where the signature came from: a tutor's account on the class server. */
    y.signed_via = "online class: " + String((cls && cls.name) || "").slice(0, 120);
    n++;
    return y;
  });
  if (n) {
    competencyLogSave(list);
    if (typeof logAudit === "function") logAudit("competency_decisions_received", n + " from " + ((cls && cls.name) || "class"), {});
  }
  return n;
}

/* Leave an online class: removes this student's membership and report on
   the server, then the class on this device. Claims already signed stay. */
function eduLeave(localId, cb) {
  var c = classFind(localId);
  function local() { classLeave(localId); cb && cb(null); }
  if (!eduIsOnline(c) || !eduReady()) { local(); return; }
  var q = "class_id=eq." + eduQ(c.online.server_id) + "&user_id=eq." + eduQ(eduUserId());
  eduApi("/rest/v1/edu_progress?" + q, { method: "DELETE", prefer: "return=minimal" }, function () {
    eduApi("/rest/v1/edu_class_members?" + q, { method: "DELETE", prefer: "return=minimal" }, function (err) {
      if (err) { cb && cb(err); return; }
      local();
    });
  });
}

/* One full student sync: class update → progress → claims → decisions.
   Calls back (err, { changed, decisions, sent }). */
function eduSyncStudent(localId, cb) {
  var out = { changed: false, decisions: 0, sent: 0 };
  eduRefreshClass(localId, function (e1, r1) {
    if (r1 && r1.changed) out.changed = true;
    if (r1 && r1.lost) { cb && cb(e1 || null, out); return; }
    eduPushProgress(localId, function (e2) {
      eduPullDecisions(localId, function (e3, n) {
        out.decisions = n || 0;
        eduRefreshRole(localId, function (e4, role, roleChanged) {
          if (roleChanged) out.changed = true;
          function finish() {
            EDU.lastSync[localId] = new Date().toISOString();
            cb && cb(e1 || e2 || e3 || e4 || null, out);
          }
          if (role !== "tutor") { finish(); return; }
          var before = (EDU.pending[localId] || []).length;
          eduFetchPending(localId, function (e5, rows) {
            if (rows && rows.length !== before) out.changed = true;
            finish();
          });
        });
      });
    });
  });
}

/* Background sync, at most once a minute, for every online class on this
   device. Re-renders only when something the person can see changed. */
function eduAutoSync(force) {
  if (!eduReady() || typeof classesLoad !== "function") return;
  var now = Date.now();
  if (!force && now - EDU.autoAt < EDU_AUTO_MS) return;
  EDU.autoAt = now;
  var visible = 0, left = 0;
  function done() {
    if (--left === 0 && visible && typeof renderHome === "function") {
      try { renderHome(); } catch (e) {}
    }
  }
  classesLoad().forEach(function (c) {
    if (!eduIsOnline(c)) return;
    left++;
    if (c.kind === "joined") {
      eduSyncStudent(c.id, function (err, r) { if (r && (r.changed || r.decisions)) visible++; done(); });
    } else if (eduNeedsRepublish(c)) {
      eduPublish(c.id, function (err) { if (!err) visible++; done(); });
    } else {
      var before = (EDU.pending[c.id] || []).length;
      eduTutorPull(c.id, function (err, r) {
        if (r && (r.pending.length !== before || r.imported.added || r.imported.updated)) visible++;
        done();
      });
    }
  });
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    EDU: EDU, eduReady: eduReady, eduState: eduState, eduFormatCode: eduFormatCode,
    eduIsOnline: eduIsOnline, eduConnectFromOffer: eduConnectFromOffer, eduSignIn: eduSignIn,
    eduPublish: eduPublish, eduNeedsRepublish: eduNeedsRepublish, eduUnpublish: eduUnpublish,
    eduRotateCode: eduRotateCode, eduTutorPull: eduTutorPull, eduFetchPending: eduFetchPending,
    eduRefreshRole: eduRefreshRole, eduImportProgress: eduImportProgress,
    eduRemoveMember: eduRemoveMember, eduSetRole: eduSetRole, eduSignClaim: eduSignClaim,
    eduJoinByCode: eduJoinByCode, eduAdoptPack: eduAdoptPack, eduRefreshClass: eduRefreshClass,
    eduPushProgress: eduPushProgress, eduClaimRow: eduClaimRow, eduUnsentClaims: eduUnsentClaims,
    eduSendClaims: eduSendClaims, eduPullDecisions: eduPullDecisions, eduApplyDecisions: eduApplyDecisions,
    eduLeave: eduLeave, eduSyncStudent: eduSyncStudent, eduAutoSync: eduAutoSync,
    eduWorkFingerprint: eduWorkFingerprint
  };
}
