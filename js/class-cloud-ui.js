/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — ONLINE CLASSES UI                                      */
/*                                                                  */
/* The screens for js/class-cloud.js, shown inside the class cards  */
/* of js/class-ui.js. Tutor: put a class online, share its code,    */
/* watch progress live, sign off claims, manage students. Student:  */
/* join with a code (or go live from a class file), sync, send      */
/* claims for sign-off. A supervisor at another site who was made a */
/* co-tutor gets the sign-off queue on their own device.            */
/*                                                                  */
/* The file route in class-ui.js is untouched and stays the default */
/* when a department has no server.                                 */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

var EDU_UI = { liveTimer: null, liveId: "" };

function _eduEsc(s) { return (typeof escH === "function") ? escH(s) : String(s == null ? "" : s); }
function _eduJs(s) { return (typeof escAttrJs === "function") ? escAttrJs(s) : String(s); }
function _eduBtn(label, onclick, primary) {
  return '<button class="btn ' + (primary ? "btn-p" : "btn-s") + '" style="font-size:.56rem" onclick="' + onclick + '">' + label + '</button>';
}
function _eduTime(iso) {
  if (!iso) return "";
  var d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleString(undefined, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
}
function _eduToast(m) { if (typeof toast === "function") toast(m); }
function _eduRefresh() { if (typeof renderHome === "function") renderHome(); }
function _eduModal(h) { if (typeof simShowModal === "function") simShowModal(h); }
function _eduClose() { if (typeof simCloseModal === "function") simCloseModal(); }
function _eduMsg(id, text, bad) {
  var el = document.getElementById(id);
  if (el) { el.textContent = text; el.style.color = bad ? "var(--md)" : "var(--sl)"; }
}
function _eduLine(html) { return '<div style="font-size:.56rem;color:var(--sl);margin-top:4px">' + html + '</div>'; }

/* ═══════════════════════════ TUTOR ═══════════════════════════ */

/* The online part of one class row in "My classes". */
function eduTutorClassRow(c) {
  if (typeof eduState !== "function") return "";
  var st = eduState();
  var id = _eduJs(c.id);
  if (!eduIsOnline(c)) {
    if (st === "noserver") {
      return _eduLine('Online class: connect your department\'s server under Account › Cloud Sync first ' +
        '(an administrator does this once). Until then the class file works as it does now.');
    }
    return '<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:5px;align-items:center">' +
      _eduBtn("Put this class online", st === "ready" ? "eduUiPublish('" + id + "')" : "eduUiSignInForm('publish','" + id + "')") +
      '<span style="font-size:.54rem;color:var(--sv)">Students join with a code; progress and sign-off arrive by themselves.</span></div>';
  }
  var on = c.online;
  var roster = (typeof EDU !== "undefined" && EDU.roster[c.id]) || null;
  var pending = (typeof EDU !== "undefined" && EDU.pending[c.id]) || [];
  var students = roster ? roster.filter(function (m) { return m.role === "student"; }).length : null;
  var h = _eduLine('🟢 Online · code <b style="font-family:var(--mono)">' + _eduEsc(eduFormatCode(on.code)) + '</b>' +
    (students === null ? '' : ' · ' + students + ' student' + (students === 1 ? '' : 's') + ' joined') +
    (pending.length ? ' · <b style="color:#b26a00">' + pending.length + ' claim' + (pending.length === 1 ? '' : 's') + ' to sign</b>' : '') +
    (st !== "ready" ? ' · <span style="color:var(--md)">signed out</span>' : ''));
  h += '<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:4px">';
  if (st !== "ready") {
    h += _eduBtn("Sign in", "eduUiSignInForm('live','" + id + "')", true);
  } else {
    if (eduNeedsRepublish(c)) h += _eduBtn("Send new work to students", "eduUiPublish('" + id + "')", true);
    h += _eduBtn("Live progress", "eduUiLive('" + id + "')", !eduNeedsRepublish(c)) +
      _eduBtn("Sign-off" + (pending.length ? " (" + pending.length + ")" : ""), "eduUiSignoff('" + id + "')") +
      _eduBtn("Students", "eduUiRoster('" + id + "')") +
      _eduBtn("Code…", "eduUiCodeMenu('" + id + "')");
  }
  return h + '</div>';
}

function eduUiPublish(id) {
  var c = classFind(id);
  if (!c) return;
  var first = !eduIsOnline(c);
  if (first && !window.confirm('Put "' + c.name + '" online on ' + eduServerHost() + '?\n\n' +
      "Students join with a code and their progress reaches your gradebook by itself. " +
      "What goes to the server: the class details and set work, each student's name, student ID and practice " +
      "results, and competency claims they send you (never a patient record or visit reference).")) return;
  _eduToast(first ? "Putting the class online…" : "Sending the new work…");
  eduPublish(id, function (err, on) {
    if (err) { window.alert("That did not work: " + err.message); return; }
    _eduRefresh();
    if (first) eduUiShowCode(id);
    else _eduToast("Sent. Students get the new work the next time their app syncs.");
  });
}

function eduUiShowCode(id) {
  var c = classFind(id);
  if (!eduIsOnline(c)) return;
  var code = eduFormatCode(c.online.code);
  _eduModal('<div class="modal-title">' + _eduEsc(c.name) + ' is online</div>' +
    '<div style="font-family:var(--mono);font-size:1.3rem;letter-spacing:.08em;text-align:center;margin:12px 0">' + _eduEsc(code) + '</div>' +
    '<div class="modal-desc" style="font-size:.62rem">Give students this code with your usual course message. They open ' +
      'Study › My class › <b>Join with a code</b>, or send them the invite link, which fills in the code. Students whose app is not yet connected to ' + _eduEsc(eduServerHost()) +
      ' should use the class file instead: download it from My classes, and it connects them to the server and the class.</div>' +
    '<div style="font-size:.56rem;color:var(--sv);margin-top:6px">Anyone with the code can join as a student, so share it only with the class. ' +
      'If it spreads further, change it under Code…; students already in stay in.</div>' +
    '<div class="btn-g" style="margin-top:10px">' +
      '<button class="btn btn-p" onclick="eduUiCopy(\'' + _eduJs(code) + '\')">Copy code</button>' +
      (typeof inviteShareClass === "function" ? '<button class="btn btn-s" onclick="inviteShareClass(\'' + _eduJs(code) + '\',\'' + _eduJs(c.name) + '\')">Share invite link</button>' : '') +
      '<button class="btn btn-s" onclick="simCloseModal()">Done</button></div>');
}

function eduUiCopy(text) {
  if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(function () { _eduToast("Copied."); }, function () { window.prompt("Copy this:", text); });
  } else {
    window.prompt("Copy this:", text);
  }
}

function eduUiCodeMenu(id) {
  var c = classFind(id);
  if (!eduIsOnline(c)) return;
  _eduModal('<div class="modal-title">Class code — ' + _eduEsc(c.name) + '</div>' +
    '<div style="font-family:var(--mono);font-size:1.1rem;text-align:center;margin:10px 0">' + _eduEsc(eduFormatCode(c.online.code)) + '</div>' +
    '<div class="btn-g">' +
      '<button class="btn btn-p" onclick="eduUiCopy(\'' + _eduJs(eduFormatCode(c.online.code)) + '\')">Copy</button>' +
      '<button class="btn btn-s" onclick="eduUiRotate(\'' + _eduJs(id) + '\')">Change the code</button>' +
      '<button class="btn btn-s" onclick="eduUiTakeOffline(\'' + _eduJs(id) + '\')">Take the class offline</button>' +
      '<button class="btn btn-s" onclick="simCloseModal()">Close</button></div>' +
    '<div style="font-size:.54rem;color:var(--sv);margin-top:6px">Changing the code stops the old one working; students already in stay in. ' +
      'Taking the class offline deletes it from the server with its online reports and claims; the reports already in your ' +
      'gradebook stay on this device, and the class file route keeps working.</div>');
}

function eduUiRotate(id) {
  if (!window.confirm("Make a new code? The old one stops working at once.")) return;
  eduRotateCode(id, function (err) {
    if (err) { window.alert("That did not work: " + err.message); return; }
    _eduRefresh();
    eduUiShowCode(id);
  });
}

function eduUiTakeOffline(id) {
  var c = classFind(id);
  if (!c || !window.confirm('Take "' + c.name + '" offline?\n\nThe server copy is deleted, with every student\'s online ' +
      "report and every claim still waiting there. Students keep their work on their own devices.")) return;
  eduUnpublish(id, function (err) {
    if (err) { window.alert("That did not work: " + err.message); return; }
    _eduClose();
    _eduToast("The class is offline.");
    _eduRefresh();
  });
}

/* ── Live gradebook ── */

function eduGradebookBanner(id) {
  var c = (typeof classFind === "function") ? classFind(id) : null;
  if (!c || typeof eduIsOnline !== "function" || !eduIsOnline(c)) return "";
  return '<div id="eduLive_' + _eduEsc(id) + '" style="font-size:.56rem;color:var(--sl);margin-top:4px">' +
    '🟢 Online class: reports arrive by themselves and this view refreshes every 20 seconds while it is open.' +
    (EDU_UI.liveId === id && EDU_UI.lastAt ? ' Last checked ' + _eduEsc(_eduTime(EDU_UI.lastAt)) + '.' : '') + '</div>';
}

function eduUiLive(id) {
  if (EDU_UI.liveTimer) { clearInterval(EDU_UI.liveTimer); EDU_UI.liveTimer = null; }
  EDU_UI.liveId = id;
  _eduToast("Fetching the latest progress…");
  function tick(first) {
    if (!first && !document.getElementById("eduLive_" + id)) {   /* gradebook closed */
      clearInterval(EDU_UI.liveTimer); EDU_UI.liveTimer = null; EDU_UI.liveId = "";
      return;
    }
    eduTutorPull(id, function (err, r) {
      EDU_UI.lastAt = new Date().toISOString();
      if (err) { if (first) window.alert("Could not reach the server: " + err.message + "\nShowing the reports already on this device."); }
      if (first || (r && (r.imported.added || r.imported.updated))) classUiGradebook(id);
      else {
        var el = document.getElementById("eduLive_" + id);
        if (el) el.outerHTML = eduGradebookBanner(id);
      }
    });
  }
  tick(true);
  EDU_UI.liveTimer = setInterval(function () { tick(false); }, (typeof EDU_LIVE_MS !== "undefined") ? EDU_LIVE_MS : 20000);
}

/* ── Roster ── */

function eduUiRoster(id) {
  var c = classFind(id);
  if (!eduIsOnline(c)) return;
  eduTutorPull(id, function (err, r) {
    if (err) { window.alert("Could not reach the server: " + err.message); return; }
    var owner = c.kind === "taught";
    var rows = r.members.slice().sort(function (a, b) {
      return (a.role === b.role ? 0 : (a.role === "tutor" ? -1 : 1)) || String(a.display_name).localeCompare(String(b.display_name));
    });
    var h = '<div class="modal-title">Students — ' + _eduEsc(c.name) + ' (' + rows.length + ')</div>' +
      '<div class="modal-desc" style="font-size:.6rem">Everyone who joined with the code. A <b>co-tutor</b> (for example a supervisor ' +
        'at a placement site) can sign off claims for this class from their own device: they join with the code like a student, ' +
        'then you make them a co-tutor here.</div>';
    if (!rows.length) h += '<div style="font-size:.6rem;color:var(--sv);margin-top:8px">Nobody has joined yet.</div>';
    else {
      h += '<div style="max-height:50vh;overflow:auto;margin-top:8px">';
      rows.forEach(function (m) {
        var uid = _eduJs(m.user_id);
        h += '<div style="display:flex;justify-content:space-between;gap:6px;align-items:center;border-top:1px solid var(--fg);padding:4px 0;font-size:.6rem">' +
          '<span>' + _eduEsc(m.display_name) + (m.student_id ? ' <span style="color:var(--sv)">' + _eduEsc(m.student_id) + '</span>' : '') +
            (m.role === "tutor" ? ' <b style="color:var(--sl)">co-tutor</b>' : '') +
            ' <span style="color:var(--sv)">joined ' + _eduEsc(String(m.joined_at || "").slice(0, 10)) + '</span></span>' +
          '<span style="display:flex;gap:4px">' +
            (owner ? _eduBtn(m.role === "tutor" ? "Make student" : "Make co-tutor",
              "eduUiSetRole('" + _eduJs(id) + "','" + uid + "','" + (m.role === "tutor" ? "student" : "tutor") + "')") : '') +
            (owner || m.role === "student" ? _eduBtn("Remove", "eduUiRemove('" + _eduJs(id) + "','" + uid + "')") : '') +
          '</span></div>';
      });
      h += '</div>';
    }
    h += '<div class="btn-g" style="margin-top:10px"><button class="btn btn-s" onclick="simCloseModal()">Close</button></div>';
    _eduModal(h);
  });
}

function eduUiSetRole(id, uid, role) {
  if (role === "tutor" && !window.confirm("Make this person a co-tutor? They will see every student's progress and claims " +
      "in this class and can sign claims off.")) return;
  eduSetRole(id, uid, role, function (err) {
    if (err) { window.alert("That did not work: " + err.message); return; }
    eduUiRoster(id);
  });
}

function eduUiRemove(id, uid) {
  if (!window.confirm("Remove this person from the online class? Their report leaves the server and your gradebook; " +
      "claims you have already signed stay signed.")) return;
  eduRemoveMember(id, uid, function (err) {
    if (err) { window.alert("That did not work: " + err.message); return; }
    eduUiRoster(id);
  });
}

/* ── Sign-off queue (owner or co-tutor) ── */

function eduUiSignoff(id) {
  var c = classFind(id);
  if (!eduIsOnline(c)) return;
  eduFetchPending(id, function (err, rows) {
    if (err) { window.alert("Could not reach the server: " + err.message); return; }
    var levels = (typeof COMPETENCY_LEVELS !== "undefined") ? COMPETENCY_LEVELS : [];
    var h = '<div class="modal-title">Sign-off — ' + _eduEsc(c.name) + '</div>' +
      '<div class="modal-desc" style="font-size:.6rem">Claims students sent you. Your decision is recorded on the server with your ' +
        'account and the time, and goes back to the student\'s logbook. Sign off only what you saw or can vouch for. ' +
        'You may agree a different level from the one claimed; the student sees both.</div>';
    if (!rows.length) {
      h += '<div style="font-size:.6rem;color:var(--sv);margin-top:8px">Nothing is waiting.</div>';
    } else {
      h += '<div style="max-height:56vh;overflow:auto;margin-top:6px">';
      rows.forEach(function (r, i) {
        var def = (typeof competencyById === "function") ? competencyById(r.competency_id) : null;
        var label = def ? ((def.domain ? def.domain + " — " : "") + def.label) : (r.competency_label || r.competency_id);
        var lvl = levels.map(function (l) {
          return '<option value="' + _eduEsc(l.id) + '"' + (l.id === r.level_claimed ? " selected" : "") + '>' + _eduEsc(l.label) + '</option>';
        }).join("");
        h += '<div style="border-top:1px solid var(--fg);padding:6px 0;font-size:.6rem">' +
          '<div><b>' + _eduEsc(r.student_name || "Student") + '</b> · ' + _eduEsc(label) +
            (r.simulated ? ' <span style="color:#b26a00;font-weight:600">SIMULATED</span>' : '') + '</div>' +
          '<div style="color:var(--sv)">Claims ' + _eduEsc(typeof competencyLevelLabel === "function" ? competencyLevelLabel(r.level_claimed) : r.level_claimed) +
            (r.supervision ? ' · ' + _eduEsc(typeof competencySupervisionLabel === "function" ? competencySupervisionLabel(r.supervision) : r.supervision) : '') +
            ' · sent ' + _eduEsc(String(r.claimed_at || "").slice(0, 10)) + '</div>' +
          (r.reflection ? '<div style="margin:3px 0;padding:4px;background:var(--sn);border-radius:var(--r)">' + _eduEsc(r.reflection) + '</div>' : '') +
          '<div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;margin-top:3px">' +
            (lvl ? '<select id="eduLvl' + i + '" style="font-size:.58rem">' + lvl + '</select>' : '') +
            '<input id="eduCom' + i + '" placeholder="Comment for the student" maxlength="2000" style="font-size:.58rem;flex:1;min-width:140px;padding:2px 4px">' +
            _eduBtn("Accept", "eduUiDecide('" + _eduJs(id) + "'," + i + ",'accepted')", true) +
            _eduBtn("Decline", "eduUiDecide('" + _eduJs(id) + "'," + i + ",'declined')") +
          '</div></div>';
      });
      h += '</div>';
    }
    h += '<div class="btn-g" style="margin-top:10px"><button class="btn btn-s" onclick="simCloseModal()">Close</button></div>';
    _eduModal(h);
  });
}

function eduUiDecide(id, i, decision) {
  var rows = EDU.pending[id] || [];
  var r = rows[i];
  if (!r) return;
  var lvl = (document.getElementById("eduLvl" + i) || {}).value || "";
  var com = (document.getElementById("eduCom" + i) || {}).value || "";
  if (decision === "declined" && !String(com).trim() &&
      !window.confirm("Decline without a comment? A short reason helps the student.")) return;
  eduSignClaim(id, r, decision, { level: lvl, comment: com }, function (err) {
    if (err) { window.alert("That did not work: " + err.message); return; }
    _eduToast(decision === "accepted" ? "Signed off." : "Declined.");
    eduUiSignoff(id);
  });
}

/* ══════════════════════════ STUDENT ══════════════════════════ */

/* The online part of one class in "My class". */
function eduStudentClassRow(c) {
  if (typeof eduState !== "function") return "";
  var id = _eduJs(c.id);
  if (!eduIsOnline(c)) {
    if (c.online_offer) {
      return '<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:5px;align-items:center">' +
        _eduBtn("Go live", "eduUiGoLive('" + id + "')", true) +
        '<span style="font-size:.54rem;color:var(--sv)">Your tutor runs this class online: new work and your progress then travel by themselves.</span></div>';
    }
    return "";
  }
  var on = c.online;
  if (on.lost) {
    return _eduLine('<span style="color:var(--md)">You are no longer in this class online: your tutor removed you or took the class offline. ' +
      'Your work on this device stays, and report files still work.</span>');
  }
  var st = eduState();
  var unsent = (st === "ready") ? eduUnsentClaims(c.id).length : 0;
  var pending = (on.role === "tutor" && typeof EDU !== "undefined" && EDU.pending[c.id]) ? EDU.pending[c.id].length : 0;
  var h = _eduLine('🟢 Online' + (on.role === "tutor" ? ' · you are a <b>co-tutor</b>' : '') +
    (on.last_push ? ' · progress sent ' + _eduEsc(_eduTime(on.last_push)) : '') +
    (st !== "ready" ? ' · <span style="color:var(--md)">signed out, so nothing is being sent</span>' : ''));
  h += '<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:4px">';
  if (st !== "ready") h += _eduBtn("Sign in", "eduUiSignInForm('sync','" + id + "')", true);
  else {
    h += _eduBtn("Sync now", "eduUiSync('" + id + "')");
    if (unsent) h += _eduBtn("Send " + unsent + " claim" + (unsent === 1 ? "" : "s") + " for sign-off", "eduUiSendClaims('" + id + "')", true);
    if (on.role === "tutor") h += _eduBtn("Sign-off" + (pending ? " (" + pending + ")" : ""), "eduUiSignoff('" + id + "')", !!pending);
  }
  return h + '</div>';
}

function eduUiSync(id) {
  _eduToast("Syncing…");
  eduSyncStudent(id, function (err, r) {
    if (err) { window.alert("Could not sync: " + err.message + "\nYour work is safe on this device; try again later."); }
    else _eduToast("Up to date" + (r.decisions ? " · " + r.decisions + " sign-off decision(s) received" : "") + ".");
    _eduRefresh();
  });
}

function eduUiSendClaims(id) {
  var c = classFind(id);
  var n = eduUnsentClaims(id).length;
  if (!c || !n) return;
  if (!window.confirm("Send " + n + " competency claim(s) to " + (c.tutor || "your tutor") + " in " + c.name + " for sign-off?\n\n" +
      "What goes: the competency, the level you claim, how much supervision you needed, whether it was simulated, and your " +
      "reflection. Not the visit or any patient detail, so keep names and other identifiers out of reflections.")) return;
  eduSendClaims(id, function (err, sent) {
    if (err) { window.alert("Could not send: " + err.message); return; }
    _eduToast(sent + " claim(s) sent. Decisions come back here when your tutor signs.");
    _eduRefresh();
  });
}

/* From a class file that says the class is online. */
function eduUiGoLive(id) {
  var c = classFind(id);
  if (!c || !c.online_offer) return;
  var host = eduServerHost(c.online_offer.url);
  var res = eduConnectFromOffer(c.online_offer);
  if (res === "different") {
    window.alert("This device is already connected to another server (" + eduServerHost() + "), so it cannot join " +
      "this class online. Keep using report files, or ask your tutor.");
    return;
  }
  if (res === "invalid") { window.alert("The class file's online details are not valid. Ask your tutor for a new class file."); return; }
  if (res === "configured" && !window.confirm("Connect this device to your department's server, " + host + "?\n\n" +
      "Only continue if your tutor sent you this class file. You will sign in or create an account there next; " +
      "use a password you do not use anywhere else.")) {
    if (typeof disconnectCloud === "function") disconnectCloud();
    return;
  }
  if (eduState() !== "ready") { eduUiSignInForm("golive", id); return; }
  eduUiGoLiveJoin(id);
}

function eduUiGoLiveJoin(id) {
  var c = classFind(id);
  if (!c || !c.online_offer) return;
  eduJoinByCode(c.online_offer.code, c.member || {}, function (err) {
    if (err) { window.alert("Could not join online: " + err.message); return; }
    _eduToast("You're in " + c.name + " online. Your progress now reaches your tutor by itself.");
    _eduRefresh();
  });
}

function eduUiJoinCodeForm() {
  var st = (typeof eduState === "function") ? eduState() : "noserver";
  if (st === "noserver") {
    window.alert("This device is not connected to your department's server yet.\n\n" +
      "Join with the class file your tutor sent: if the class is online, the file connects you. " +
      "Or ask whoever runs Entopic in your department to connect this device.");
    return;
  }
  if (st === "signedout") { eduUiSignInForm("joincode", ""); return; }
  var me = (typeof CU !== "undefined" && CU) ? (CU.name || "") : "";
  _eduModal('<div class="modal-title">Join a class with a code</div>' +
    '<div class="modal-desc" style="font-size:.62rem">Your tutor gives you a 12-character code. Your name and student ID ' +
      'are what your tutor sees next to your progress.</div>' +
    '<div class="fg" style="margin-top:10px">' +
      '<div class="fi full"><label>Class code</label><input id="eduCode" class="e-in" maxlength="20" placeholder="ABCD-EFGH-JKMN" style="text-transform:uppercase;font-family:var(--mono)"></div>' +
      '<div class="fi"><label>Your name</label><input id="eduName" class="e-in" maxlength="120" value="' + _eduEsc(me) + '"></div>' +
      '<div class="fi"><label>Student ID (if your course uses one)</label><input id="eduSid" class="e-in" maxlength="40"></div>' +
    '</div><div id="eduJoinMsg" style="font-size:.56rem;margin-top:4px"></div>' +
    '<div class="btn-g" style="margin-top:10px"><button class="btn btn-p" onclick="eduUiJoinCodeSubmit()">Join</button>' +
      '<button class="btn btn-s" onclick="simCloseModal()">Cancel</button></div>');
}

function eduUiJoinCodeSubmit() {
  var v = function (k) { return String((document.getElementById(k) || {}).value || "").trim(); };
  _eduMsg("eduJoinMsg", "Joining…");
  eduJoinByCode(v("eduCode"), { name: v("eduName"), student_id: v("eduSid") }, function (err, cls, res) {
    if (err) { _eduMsg("eduJoinMsg", err.message, true); return; }
    _eduClose();
    var msg = "You're in " + cls.name + ". " + (res.added ? res.added + " assignment(s) set. " : "");
    if (res.warnings && res.warnings.length) window.alert(msg + "\n\n" + res.warnings.join("\n\n"));
    else _eduToast(msg.trim());
    _eduRefresh();
  });
}

/* ═══════════════════════ SIGN-IN (both) ═══════════════════════ */

/* then: what to do after signing in ("publish" | "live" | "sync" | "golive" | "joincode"). */
function eduUiSignInForm(then, id) {
  _eduModal('<div class="modal-title">Sign in to ' + _eduEsc(eduServerHost()) + '</div>' +
    '<div class="modal-desc" style="font-size:.62rem">Online classes use an account on your department\'s server. ' +
      'This account is for classes and progress; it gives no access to any clinic\'s patient records.</div>' +
    '<div class="fg" style="margin-top:10px">' +
      '<div class="fi full"><label>Email</label><input id="eduEmail" class="e-in" type="email" autocomplete="username"></div>' +
      '<div class="fi full"><label>Password</label><input id="eduPass" class="e-in" type="password" autocomplete="current-password"></div>' +
    '</div><div id="eduSignMsg" style="font-size:.56rem;margin-top:4px"></div>' +
    '<div class="btn-g" style="margin-top:10px">' +
      '<button class="btn btn-p" onclick="eduUiSignInSubmit(false,\'' + _eduJs(then) + '\',\'' + _eduJs(id || "") + '\')">Sign in</button>' +
      '<button class="btn btn-s" onclick="eduUiSignInSubmit(true,\'' + _eduJs(then) + '\',\'' + _eduJs(id || "") + '\')">Create account</button>' +
      '<button class="btn btn-s" onclick="simCloseModal()">Cancel</button></div>');
}

function eduUiSignInSubmit(create, then, id) {
  var email = String((document.getElementById("eduEmail") || {}).value || "").trim();
  var pass = String((document.getElementById("eduPass") || {}).value || "");
  if (!email || !pass) { _eduMsg("eduSignMsg", "Enter your email and a password.", true); return; }
  if (create && pass.length < 8) { _eduMsg("eduSignMsg", "Use a password of at least 8 characters.", true); return; }
  _eduMsg("eduSignMsg", create ? "Creating your account…" : "Signing in…");
  eduSignIn(email, pass, create, function (err) {
    if (err) { _eduMsg("eduSignMsg", err.message, true); return; }
    _eduClose();
    if (then === "publish") eduUiPublish(id);
    else if (then === "live") eduUiLive(id);
    else if (then === "sync") eduUiSync(id);
    else if (then === "golive") eduUiGoLiveJoin(id);
    else if (then === "joincode") eduUiJoinCodeForm();
    else _eduRefresh();
  });
}
