/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — BACKUPS, SHARING AND SWITCHES ON SCREEN (v1.19.0)     */
/*                                                                  */
/*  1. Account → "Backups and sharing", for everyone: each kind of  */
/*     copy, whether it is on, how fresh it is and who can open it; */
/*     back up now; restore from this device or from the server.    */
/*     Until now the automatic copies kept on a device had no way   */
/*     back in at all.                                              */
/*  2. The clinic administrator's yes to sharing readable reports   */
/*     with Entopic's owner, its withdrawal, and the list of every  */
/*     time the owner opened them. Any member can see all of it.    */
/*  3. Admin → "Backup and sync switches": five switches for every  */
/*     device, their present state, and what off means for copies    */
/*     already made. Only the owner's Google sign-in changes them.  */
/*  4. The owner's reading room for the shared reports.             */
/*                                                                  */
/* The work is in cloud-backup.js and cloud-owner.js. Load after    */
/* them and before app.js.                                          */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

/* ═══ 1. WORDS (pure, tested) ═══ */

function bkWhen(iso) {
  var t = Date.parse(iso || "");
  if (!t) return "";
  var d = new Date(t), mins = Math.round((Date.now() - t) / 60000);
  if (mins >= 0 && mins < 2) return "just now";
  if (mins >= 0 && mins < 60) return mins + " minutes ago";
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) + ", " +
    d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}
function bkSize(n) {
  n = Number(n) || 0;
  return n >= 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB";
}
function bkCount(n, one, many) { return n + " " + (n === 1 ? one : (many || one + "s")); }

/* One line per kind of copy: { name, word, tone: done|note|off, text }. */
function bkRows() {
  var rows = [], on = syncSwitchOn, st = cloudBackupState(), snaps = [];
  if (typeof persistRow === "function") rows.push(persistRow());
  try { snaps = autobackupSnapshots(); } catch (e) { snaps = []; }
  rows.push({ name: "Automatic copies on this device", word: on("device_backups") ? "On" : "Off", tone: on("device_backups") ? "done" : "note",
    text: (snaps.length ? bkCount(snaps.length, "copy", "copies") + " kept, the newest from " + bkWhen(snaps[0].at) + ". " : "None made yet. ") +
      (on("device_backups") ? "" : "Switched off by Entopic's administrator. ") + "They undo a mistake, but are lost with the device." });

  var server = (typeof cloudIsBuiltIn === "function" && cloudIsBuiltIn()) ? "Entopic's server" : "your practice's own server";
  var lock = "Only your clinic can open them, with its passphrase.";
  var not = "";
  if (typeof cloudConfigured !== "function" || !cloudConfigured()) not = "This device is not connected to a server.";
  else if (!cloudSignedIn()) not = "Sign in under Cloud Sync and choose a clinic to keep a copy on " + server + ".";
  else if (!phiArmed()) not = "Waiting for you to turn on patient-data sync and set the clinic passphrase, under Cloud Sync.";
  if (not) {
    rows.push({ name: "Copies on the server", word: "None", tone: "note", text: not + " Until then nothing from this device is there." });
  } else {
    var pend = cloudPendingCount();
    rows.push({ name: "Patient records and reports", word: !on("record_sync") ? "Paused" : pend.total ? "Sending" : "Up to date", tone: on("record_sync") && !pend.total ? "done" : "note",
      text: (!on("record_sync") ? "Switched off by Entopic's administrator. " : "") +
        (pend.total ? bkCount(pend.total, "record") + " not sent yet. " : "Every record on this device is on " + server + ". ") + lock });
    var own = cloudBackupOwnOn();
    rows.push({ name: "Backup files", word: !on("server_backups") || !own ? "Off" : st.error ? "Not sent" : st.at && st.clinic === CLOUD.clinicId ? "On" : "First one due", tone: on("server_backups") && own && !st.error ? "done" : "note",
      text: (!on("server_backups") ? syncOffWhy() + ". " : !own ? "Turned off on this device. " : "One a day when something changed. ") +
        (st.at && st.clinic === CLOUD.clinicId ? "Last: " + bkWhen(st.at) + ", " + bkCount(st.patients || 0, "patient") + ", " + bkCount(st.visits || 0, "visit") + (st.checked === st.at ? ", read back and checked" : "") + ". " : "") +
        (st.error ? "The last try did not go: " + st.error + ". " : "") + lock });
    rows.push({ name: "Scans and photos", word: on("scan_copies") ? (st.files_failed ? "Some not sent" : "On") : "Off", tone: on("scan_copies") && !st.files_failed ? "done" : "note",
      text: (on("scan_copies") ? "Sent when added" : syncOffWhy()) + (st.files_at ? "; last checked " + bkWhen(st.files_at) : "") + ". " +
        (st.files_failed ? bkCount(st.files_failed, "file") + " will be tried again. " : "") + lock });
  }

  var a = ownerShareAgreement(), s = ownerShareState();
  rows.push(a
    ? { name: "Readable reports for Entopic's owner", word: on("owner_copies") ? "Shared" : "Paused", tone: "note",
        text: bkCount(s.copies || 0, "report") + ", with patients' names, can be read by " + privacyOperatorLine() + ". Agreed by " + (a.agreed_name || "the clinic's administrator") +
          " on " + bkWhen(a.agreed_at) + ". " + (on("owner_copies") ? "Sent only for patients who were given the notice since then and did not say no." : "No new ones are being sent.") }
    : { name: "Readable reports for Entopic's owner", word: "Not shared", tone: "done",
        text: "Nobody outside your clinic can read your records." + (not ? "" : " Entopic's owner holds locked copies only.") });
  return rows;
}

/* What a clinic agrees to. Changing a word means a new OWNER_SHARE_VERSION. */
function ownerShareTerms() {
  var who = privacyOperatorLine();
  return [
    { h: "Who", p: who + ", who runs Entopic and its server." },
    { h: "What they can read", p: "For each patient: name, record number, date of birth or age, sex and occupation, the organised report of every visit, and the full examination record behind it, visits from before today included. Not phone, email, postal address, scans or photographs." },
    { h: "Whose", p: "Only patients who were given the privacy notice after you agree. The notice then says that this copy is made and that they may say no. Mark it as given on the Registration step. Nobody you have not told is included." },
    { h: "What it is for", p: "Keeping records safe, checking that Entopic works correctly, and analysing and managing the service. Research use only for patients who separately agreed to research, and without their names." },
    { h: "How it is protected", p: "Each report is locked on your device and opens only with the owner's own passphrase. Every time they open your clinic's reports it is written down, and everyone in your clinic can see that list here." },
    { h: "Changing your mind", p: "Stop sharing here at any time. That deletes every copy from the server at once. It cannot take back what was already read or downloaded." },
    { h: "Your part", p: "Your clinic is responsible for its patients' data under India's DPDP Act. This wording is a draft that a lawyer has not checked. If you are unsure, do not agree; Entopic works the same without it." }
  ];
}


/* ═══ 2. SCREENS ═══ */
if (typeof document !== "undefined") {
  var _bk = escHtml;
  var BK_SMALL = "font-size:.83rem;line-height:1.45;color:var(--sl)";
  var BK_ROW = "padding:9px 0;border-top:1px solid var(--ms)";
  var BK_TONE = { done: "background:var(--done-bg);color:var(--done-d);border:1px solid var(--done-l)", note: "background:var(--note-bg);color:var(--note-d);border:1px solid var(--note-l)" };

  function bkPill(word, tone) {
    return '<span style="flex:none;white-space:nowrap;font-size:.83rem;font-weight:700;padding:2px 9px;border-radius:var(--r);' + (BK_TONE[tone] || BK_TONE.note) + '">' + _bk(word) + '</span>';
  }
  function bkRowHtml(name, word, tone, text, after) {
    return '<div style="' + BK_ROW + '"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px">' +
      '<b style="font-size:.883rem">' + _bk(name) + '</b>' + bkPill(word, tone) + '</div>' +
      '<div style="' + BK_SMALL + ';margin-top:2px">' + _bk(text) + '</div>' + (after || "") + '</div>';
  }
  function bkBtn(label, call, main, off) {
    return '<button type="button" class="btn ' + (main ? "btn-p" : "btn-s") + '"' + (off ? " disabled style=\"opacity:.5;cursor:not-allowed\"" : "") + ' onclick="' + call + '">' + _bk(label) + '</button> ';
  }
  function bkSay(id, text, tone) {
    var e = document.getElementById(id);
    if (e) { e.textContent = text; e.style.color = tone === "done" ? "var(--done-d)" : tone === "note" ? "var(--note-d)" : "var(--sl)"; }
  }
  function bkErr(e) { return (e && e.message) || "it did not work"; }

  /* A dialog. Escape and the Close button both close it. */
  function bkModal(title, body, buttons, wide) {
    bkClose();
    var w = document.createElement("div");
    w.className = "modal-overlay"; w.id = "modalBackups"; w.style.display = "flex";
    w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "true"); w.setAttribute("aria-label", title);
    w.innerHTML = '<div class="modal-box" tabindex="-1" style="max-width:' + (wide ? 860 : 620) + 'px"><div class="modal-title">' + _bk(title) + '</div>' +
      '<div style="font-size:.883rem;line-height:1.5">' + body + '</div><div class="btn-g" style="margin-top:12px;flex-wrap:wrap">' + (buttons || "") + bkBtn("Close", "bkClose()") + '</div></div>';
    w.addEventListener("keydown", function (ev) { if (ev.key === "Escape") bkClose(); });
    document.body.appendChild(w);
    w.firstChild.focus();
  }
  window.bkClose = function () { var e = document.getElementById("modalBackups"); if (e && e.parentNode) e.parentNode.removeChild(e); };


  /* ── Account → Backups and sharing ── */
  window.backupsCard = function () {
    bkFresh();
    return '<div class="home-settings" style="margin-top:8px" id="bkCard">' + bkCardInner() + '</div>';
  };
  function bkCardInner() {
    var ready = cloudFilesReady(), may = cloudRestoreAllowed(), admin = CLOUD.clinicRole === "admin", a = ownerShareAgreement(), s = ownerShareState();
    var rows = bkRows(), h = '<div class="home-settings-title">Backups and sharing</div>' +
      '<div class="home-settings-desc">Every copy made of what is on this device, and who can open it.</div>';
    rows.forEach(function (r, i) {
      var after = "";
      if (r.only && !(typeof isGuest === "function" && isGuest())) after += '<div style="margin-top:6px">' + bkBtn("Download a backup file", "exportBackup(function () { window.bkPaint(); })", true) + '</div>';
      if (r.word === "Not agreed" && typeof persistBrowserPrompts === "function" && persistBrowserPrompts()) after += '<div style="margin-top:6px">' + bkBtn("Ask this browser again", "persistAskNow().then(window.bkPaint)") + '</div>';
      if (i === rows.length - 1) {
        after = '<div style="margin-top:6px">' +
          (a ? bkBtn("When they opened them (" + (s.opened || []).length + ")", "bkOpened()") + bkBtn("What was agreed", "bkAgreement()") : "") +
          (ready && !a && cloudIsBuiltIn() && syncSwitchOn("owner_copies")
            ? bkBtn(admin ? "Read what sharing means" : "What is being asked", "bkAgreement()") : "") + '</div>';
      }
      h += bkRowHtml(r.name, r.word, r.tone, r.text, after);
    });
    if (typeof isGuest === "function" && isGuest()) return h + '<div style="' + BK_SMALL + ';margin-top:6px">You are looking around, so backing up and restoring are off. They come with an account.</div>';
    h += '<div class="btn-g" style="margin-top:10px;flex-wrap:wrap">' +
      (ready ? bkBtn("Back up now", "bkNow()", true, !syncSwitchOn("server_backups")) : "") +
      bkBtn("Restore a copy…", "bkRestoreList()") +
      (ready && syncSwitchOn("server_backups") ? bkBtn(cloudBackupOwnOn() ? "Stop daily backups from this device" : "Start daily backups from this device", "bkOwn(" + !cloudBackupOwnOn() + ")") : "") +
      '</div>' + (may ? "" : '<div style="' + BK_SMALL + ';margin-top:4px">On this clinic terminal, restoring is done by the administrator.</div>') +
      '<div id="bkMsg" role="status" style="' + BK_SMALL + ';margin-top:6px"></div>';
    return h;
  }
  function bkPaint() {
    /* Never wipe a passphrase somebody is typing. */
    var f = document.activeElement;
    if (f && f.tagName === "INPUT" && f.value && f.closest && f.closest("#bkAdmin")) { setTimeout(bkPaint, 5000); return; }
    var c = document.getElementById("bkCard");
    if (c) { var m = document.getElementById("bkMsg"), t = m ? m.textContent : ""; c.innerHTML = bkCardInner(); if (t) bkSay("bkMsg", t); }
    var d = document.getElementById("bkAdmin");
    if (d) d.innerHTML = bkAdminInner();
  }
  /* Ask the server for the present state, then repaint. */
  var _bkAsked = 0;
  function bkFresh(force) {
    if (!force && Date.now() - _bkAsked < 20000) return;
    _bkAsked = Date.now();
    setTimeout(function () {
      /* The card always shows the server's own answer, not one from an hour ago. */
      syncSwitchesRefresh(function () { (cloudFilesReady() ? ownerShareRefresh(force) : Promise.resolve()).then(bkPaint, bkPaint); }, true);
    }, 0);
  }
  if (typeof evOn === "function") {
    evOn("backup:server", bkPaint);
    evOn("owner:shared", bkPaint);
    evOn("owner:locked", bkPaint);
  }

  window.bkPaint = bkPaint;
  window.bkNow = function () {
    bkSay("bkMsg", "Locking, sending and reading it back…");
    syncSwitchesRefresh(function () {
      cloudBackupNow({ manual: true }).then(function (r) {
        return (r.ok ? cloudFilesSync().catch(function () { return { failed: 1 }; }) : Promise.resolve(null)).then(function (f) {
          bkPaint();
          if (!r.ok) { bkSay("bkMsg", "No backup was made: " + r.reason + ".", "note"); return; }
          bkSay("bkMsg", "Backed up " + bkCount(r.counts.patients, "patient") + " and " + bkCount(r.counts.visits, "visit") + ". The copy on the server was opened again and matches." +
            (f && f.sent ? " " + bkCount(f.sent, "scan") + " sent." : "") + (f && f.failed ? " Some scans did not go; they are tried again later." : ""), "done");
        });
      });
    }, true);
  };
  window.bkOwn = function (on) {
    if (!on && !confirm("Stop daily backup files from this device?\n\nThe ones already on the server stay and can still be restored. Records still sync.")) return;
    cloudBackupOwnSet(on); bkPaint();
  };

  /* ── Restore ── */
  var _bkList = { server: [], device: [] };
  window.bkRestoreList = function () {
    if (typeof isGuest === "function" && isGuest()) return;
    var ready = cloudFilesReady();
    try { _bkList.device = autobackupSnapshots(); } catch (e) { _bkList.device = []; }
    _bkList.server = [];
    bkModal("Restore a copy", '<p style="margin:0 0 8px">Restoring <b>replaces every record on this device</b> with the copy you choose. What is here now is saved to a file first, so it can be undone.</p>' +
      '<div id="bkServer">' + (ready && syncServerMissing() ? '<span style="' + BK_SMALL + '">On the server: none. ' + syncOffWhy() + '.</span>' : ready ? "Looking on the server…" : '<span style="' + BK_SMALL + '">Backups on the server show here once you are signed in and the clinic passphrase is set, under Cloud Sync.</span>') + '</div>' +
      '<div style="font-weight:700;margin:12px 0 2px">On this device</div>' + (_bkList.device.length ? _bkList.device.map(function (s, i) {
        return bkCopyRow(bkWhen(s.at), "Automatic copy, " + bkSize(s.bytes), "bkRestore('device'," + i + ")");
      }).join("") : '<div style="' + BK_SMALL + '">No automatic copies yet.</div>') + '<div id="bkRMsg" role="status" style="margin-top:8px"></div>');
    if (!ready || syncServerMissing()) return;
    cloudBackupList().then(function (rows) {
      _bkList.server = rows;
      var e = document.getElementById("bkServer"), me = cloudDeviceId();
      if (e) e.innerHTML = '<div style="font-weight:700;margin-bottom:2px">On the server</div>' + (rows.length ? rows.map(function (r, i) {
        return bkCopyRow(bkWhen(r.created_at), (r.device_id === me ? "This device" : r.device_label || "Another device") + (r.manual ? ", made by hand" : "") + ". " +
          bkCount(r.patients, "patient") + ", " + bkCount(r.visits, "visit") + (r.files ? ", " + bkCount(r.files, "scan") : "") + ", " + bkSize(r.bytes), "bkRestore('server'," + i + ")");
      }).join("") : '<div style="' + BK_SMALL + '">None yet.</div>');
    }, function (e) { var b = document.getElementById("bkServer"); if (b) b.textContent = "Could not read the list from the server: " + bkErr(e) + "."; });
  };
  function bkCopyRow(when, what, call) {
    return '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;' + BK_ROW + '"><div><b>' + _bk(when) + '</b><div style="' + BK_SMALL + '">' + _bk(what) + '</div></div>' +
      bkBtn("Restore", call, false, !cloudRestoreAllowed()) + '</div>';
  }
  window.bkRestore = function (where, i) {
    if (!cloudRestoreAllowed()) return;
    var row = _bkList[where][i];
    if (!row) return;
    bkSay("bkRMsg", "Opening the copy…");
    /* _importDecoded shows both counts, asks, and saves what is here now. */
    (where === "server" ? cloudBackupRestore(row) : autobackupRead(row.id).then(function (p) {
      if (!p) throw new Error("This copy could not be read on this device.");
      _importDecoded(p);
    })).then(function () { bkSay("bkRMsg", ""); }, function (e) { bkSay("bkRMsg", bkErr(e), "note"); });
  };

  /* ── The clinic's agreement ── */
  window.bkAgreement = function () {
    var a = ownerShareAgreement(), admin = CLOUD.clinicRole === "admin", on = syncSwitchOn("owner_copies");
    var body = ownerShareTerms().map(function (t) { return '<div style="font-weight:700;margin-top:8px">' + _bk(t.h) + '</div><div>' + _bk(t.p) + '</div>'; }).join("");
    if (a) {
      body = '<p style="margin:0">Agreed by <b>' + _bk(a.agreed_name) + '</b> on ' + _bk(bkWhen(a.agreed_at)) + ' (wording ' + _bk(a.notice_version) + ').</p>' + body;
      bkModal("Sharing readable reports with Entopic's owner", body + '<div id="bkAMsg" role="status" style="margin-top:8px"></div>', admin ? bkBtn("Stop sharing and delete the copies", "bkWithdraw()", true) : "");
      return;
    }
    if (admin && on) body += '<label style="display:block;margin-top:12px;font-weight:700" for="bkName">Your name, as the person agreeing for this clinic</label>' +
      '<input id="bkName" class="e-in" type="text" maxlength="120" autocomplete="name" style="width:100%;border:1px solid var(--bd);padding:8px">';
    else body += '<p style="margin:12px 0 0"><b>' + (on ? "Only your clinic's administrator can agree to this." : "Entopic has this switched off, so there is nothing to agree to.") + '</b></p>';
    bkModal("Sharing readable reports with Entopic's owner", body + '<div id="bkAMsg" role="status" style="margin-top:8px"></div>', admin && on ? bkBtn("Agree for this clinic", "bkAgree()", true) : "");
  };
  window.bkAgree = function () {
    var n = String((document.getElementById("bkName") || {}).value || "").trim();
    if (n.length < 2) { bkSay("bkAMsg", "Write your name first.", "note"); return; }
    bkSay("bkAMsg", "Recording…");
    ownerShareAgree(n).then(function () { bkClose(); bkPaint(); toast("Agreement recorded. Give the updated privacy notice to each patient.", 5000); },
      function (e) { bkSay("bkAMsg", "Not recorded: " + bkErr(e), "note"); });
  };
  window.bkWithdraw = function () {
    if (!confirm("Stop sharing and delete every copy from the server?\n\nNo more reports are sent. Your own records and backups are not affected.")) return;
    bkSay("bkAMsg", "Deleting…");
    ownerShareWithdraw().then(function (n) { bkClose(); bkPaint(); toast("Sharing stopped. " + bkCount(n, "report") + " deleted.", 5000); },
      function (e) { bkSay("bkAMsg", "Not stopped yet: " + bkErr(e) + ". Try again when connected.", "note"); });
  };
  window.bkOpened = function () {
    ownerShareRefresh(true).then(function (s) {
      bkModal("When Entopic's owner opened your reports", (s.opened || []).length
        ? '<p style="margin:0 0 6px">The newest 50. The server writes each line in the same step that hands the reports over.</p>' + s.opened.map(function (o) {
            return '<div style="' + BK_ROW + '"><b>' + _bk(bkWhen(o.at)) + '</b> · ' + _bk(bkCount(Number(o.records) || 0, "report")) + '</div>'; }).join("")
        : "They have not opened any.");
      bkPaint();
    });
  };

  /* ── Registration step: this patient (js/privacy.js draws the card) ── */
  window.ownerSharePatientHtml = function (pt) {
    if (!pt || pt.practice || !ownerShareAgreement()) return "";
    var no = !!pt.owner_share_no, told = ownerShareTold(pt);
    return '<div style="margin-top:8px;padding:8px 10px;border-left:4px solid var(--note);background:var(--note-bg);font-size:.83rem;line-height:1.45">' +
      '<b>Copy for Entopic\'s owner:</b> ' + (no ? "this patient said no. No copy is kept." : told ? "this patient has been told. Their report is shared, with their name." :
        "not shared until this patient has been given the notice, which now mentions it.") +
      '<div style="margin-top:6px">' + bkBtn(no ? "They have changed their mind: share" : "Patient says no", "bkPatientSays(" + no + ")") + '</div></div>';
  };
  window.bkPatientSays = function (yes) {
    if (typeof P === "undefined" || !P) return;
    ownerShareSetPatient(P, yes);
    if (typeof doSave === "function") { try { doSave(); } catch (e) { /* the next save carries it */ } }
    if (typeof renderMain === "function") renderMain();
  };


  /* ═══ 3. ADMIN → SWITCHES ═══ */
  window.syncAdminCard = function () {
    if (typeof isAdmin !== "function" || !isAdmin()) return "";
    bkFresh(); bkOwnerLoad();
    return '<div class="home-settings" style="margin-top:8px" id="bkAdmin">' + bkAdminInner() + '</div>';
  };
  function bkAdminInner() {
    var st = syncSwitchState(), own = ownerSignedIn(), builtIn = cloudIsBuiltIn();
    var h = '<div class="home-settings-title">Backup and sync switches</div>' +
      '<div class="home-settings-desc">Each one applies to every device ' + (builtIn ? "on Entopic's server, in every clinic." : "on this practice's own server.") +
      (st.missing ? " <b>The server has not been updated for these yet, so nothing can be switched and no backup files or scans are sent.</b>" : st.at ? " State read from the server " + _bk(bkWhen(new Date(st.at).toISOString())) + "." : " The server has not answered yet, so these are the usual settings.") + '</div>';
    if (!own) h += '<div style="padding:8px 10px;border-left:4px solid var(--note);background:var(--note-bg);font-size:.83rem;line-height:1.45;margin-bottom:6px">' +
      'You can see the switches here. They reach every clinic, so the server takes a change only from the owner\'s Google account. ' +
      (typeof GSI !== "undefined" && GSI.enabled === false ? "Google sign-in is not switched on for Entopic yet, so nobody can change them today." : "To change them, sign out and choose <b>Sign in as admin with Google</b>.") + '</div>';
    SYNC_SWITCHES.forEach(function (w, i) {
      var on = syncSwitchOn(w.key), since = st.changed && st.changed[w.key];
      h += bkRowHtml(w.label, on ? "On" : "Off", on ? "done" : "note", w.what,
        '<div style="' + BK_SMALL + ';margin-top:3px"><b>' + (on ? "If you turn it off: " : "While it is off: ") + '</b>' + _bk(w.off) + '</div>' +
        '<div style="margin-top:6px;display:flex;align-items:center;gap:10px;flex-wrap:wrap">' + bkBtn(on ? "Turn off" : "Turn on", "bkSwitch(" + i + "," + !on + ")", !on, !own || st.missing) +
        (since ? '<span style="' + BK_SMALL + '">' + (on ? "On" : "Off") + ' since ' + _bk(bkWhen(since)) + '</span>' : "") + '</div>');
    });
    h += '<div id="bkAdMsg" role="status" style="' + BK_SMALL + ';margin-top:6px"></div>';
    return h + (own && !st.missing ? bkOwnerHtml() : "");
  }
  window.bkSwitch = function (i, on) {
    var w = SYNC_SWITCHES[i];
    if (!confirm((on ? "Turn on" : "Turn off") + " \"" + w.label + "\" for every device?\n\n" + (on ? w.what : w.off))) return;
    bkSay("bkAdMsg", "Saving…");
    ownerSwitchSet(w.key, on).then(function () { bkPaint(); bkSay("bkAdMsg", w.label + ": " + (on ? "on" : "off") + ". The server follows it now. Devices that are online follow within five minutes, or within the hour when nobody is signed in there.", "done"); },
      function (e) { bkSay("bkAdMsg", "Not changed: " + bkErr(e) + ".", "note"); });
  };

  /* ── The owner's part of the card ── */
  var _bkOwn = { at: 0, usage: null, clinics: null, key: null, err: "" }, _bkReports = null;
  function bkOwnerLoad(force) {
    if (!ownerSignedIn() || syncServerMissing() || (!force && Date.now() - _bkOwn.at < 30000)) return;
    _bkOwn.at = Date.now();
    Promise.all([ownerRpc("owner_server_usage"), ownerRpc("owner_clinics"), ownerRpc("owner_public_key")]).then(function (r) {
      _bkOwn.usage = r[0]; _bkOwn.clinics = r[1] || []; _bkOwn.key = r[2]; _bkOwn.err = ""; bkPaint();
    }, function (e) { _bkOwn.err = bkErr(e); bkPaint(); });
  }
  function bkBar(name, used, room) {
    var pct = Math.min(100, Math.round(used / room * 100)), hot = pct >= 80;
    return '<div style="margin-top:6px;font-size:.83rem"><div style="display:flex;justify-content:space-between;gap:10px"><span>' + _bk(name) + '</span><b>' + bkSize(used) + ' of ' + bkSize(room) + (hot ? ", nearly full" : "") + '</b></div>' +
      '<div style="height:6px;background:var(--fg);border-radius:var(--r);margin-top:3px"><div style="width:' + Math.max(1, pct) + '%;height:100%;border-radius:var(--r);background:' + (hot ? "var(--note)" : "var(--done)") + '"></div></div></div>';
  }
  function bkOwnerHtml() {
    var u = _bkOwn.usage, h = '<div style="' + BK_ROW + ';margin-top:8px"><b style="font-size:.883rem">Your server</b>';
    if (_bkOwn.err) h += '<div style="' + BK_SMALL + '">Could not be read: ' + _bk(_bkOwn.err) + '</div>';
    if (u) h += '<div style="' + BK_SMALL + ';margin-top:2px">' + _bk(bkCount(Number(u.clinics) || 0, "clinic") + ", " + bkCount(Number(u.backups) || 0, "backup file") + (u.latest_backup ? ", the newest from " + bkWhen(u.latest_backup) : "")) +
      '. You hold the backup files but cannot open them: only each clinic can.</div>' + bkBar("Records", Number(u.database_bytes) || 0, 500 * 1048576) + bkBar("Backup files and scans", Number(u.file_bytes) || 0, 1024 * 1048576) +
      '<div style="' + BK_SMALL + ';margin-top:4px">Room on the free plan. Past it, the server stops taking new records until you upgrade or make room.</div>';
    h += '</div><div style="' + BK_ROW + '"><b style="font-size:.883rem">Reports shared with you</b>';
    if (!_bkOwn.key) {
      h += '<div style="' + BK_SMALL + ';margin:2px 0 6px">Set an owner passphrase first. It locks the reports so that only you can open them, and it is never sent anywhere. Write it down: nobody can recover it. If it is lost, set a new one, and clinics\' devices send their reports again.</div>' + bkPassHtml("Set passphrase", "bkKeySet()", true);
    } else if (!ownerUnlocked()) {
      h += '<div style="' + BK_SMALL + ';margin:2px 0 6px">Enter your owner passphrase to open reports. They lock again after 15 minutes.</div>' + bkPassHtml("Unlock", "bkUnlock()", false);
    } else h += '<div style="' + BK_SMALL + ';margin:2px 0 6px">Unlocked. Each time you open a clinic\'s reports, that clinic can see it.</div>' + bkBtn("Lock now", "ownerLock()");
    (_bkOwn.clinics || []).forEach(function (c, i) {
      h += '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;' + BK_ROW + ';margin-top:6px"><div><b>' + _bk(c.name) + '</b><div style="' + BK_SMALL + '">' +
        _bk(bkCount(Number(c.reports) || 0, "report") + (c.latest ? ", newest " + bkWhen(c.latest) : "") + ". Agreed by " + c.agreed_name + ", " + bkWhen(c.agreed_at)) + '</div></div>' +
        bkBtn("Open", "bkOpenClinic(" + i + ")", false, !ownerUnlocked() || !Number(c.reports)) + '</div>';
    });
    if (_bkOwn.clinics && !_bkOwn.clinics.length) h += '<div style="' + BK_SMALL + ';margin-top:6px">No clinic has agreed to share reports yet. A clinic\'s administrator does that under Account, Backups and sharing.</div>';
    return h + '<div id="bkOMsg" role="status" style="' + BK_SMALL + ';margin-top:6px"></div></div>';
  }
  function bkPassHtml(label, call, twice) {
    var box = function (id, ph) { return '<input id="' + id + '" type="password" autocomplete="' + (twice ? "new-password" : "current-password") + '" placeholder="' + ph + '" aria-label="' + ph + '" style="padding:7px;border:1px solid var(--bd);border-radius:var(--r);font-size:.883rem;min-width:200px">'; };
    return '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">' + box("bkP1", twice ? "owner passphrase, 12 or more characters" : "owner passphrase") + (twice ? box("bkP2", "the same again") : "") + bkBtn(label, call, true) + '</div>';
  }
  window.bkKeySet = function () {
    var a = (document.getElementById("bkP1") || {}).value || "", b = (document.getElementById("bkP2") || {}).value || "";
    if (a !== b) { bkSay("bkOMsg", "The two do not match.", "note"); return; }
    bkSay("bkOMsg", "Making your key…");
    ownerKeyCreate(a).then(function () { bkBlur(); bkOwnerLoad(true); toast("Owner passphrase set."); }, function (e) { bkSay("bkOMsg", "Not set: " + bkErr(e), "note"); });
  };
  window.bkUnlock = function () {
    bkSay("bkOMsg", "Opening…");
    ownerUnlock((document.getElementById("bkP1") || {}).value || "").then(function () { bkBlur(); bkPaint(); }, function (e) { bkSay("bkOMsg", bkErr(e), "note"); });
  };
  function bkBlur() { ["bkP1", "bkP2"].forEach(function (id) { var e = document.getElementById(id); if (e) { e.value = ""; e.blur(); } }); }

  /* ── Reading the reports ── */
  window.bkOpenClinic = function (i) {
    var c = _bkOwn.clinics[i];
    bkModal(c.name, "Opening reports…", "", true);
    ownerOpenClinic(c.id).then(function (r) {
      r.name = c.name;
      r.reports.sort(function (x, y) { return bkName(x).localeCompare(bkName(y)); });
      _bkReports = r; bkReportList();
    }, function (e) { bkModal(c.name, _bk(bkErr(e))); });
  };
  function bkName(r) { var p = r.patient || {}; return ((p.first_name || "") + " " + (p.last_name || "")).trim() || p.mrn || "No name"; }
  window.bkReportList = function () {
    var r = _bkReports, agreed = r.reports.filter(function (x) { return x.research === "granted"; }).length;
    bkModal(r.name, '<div>' + _bk(bkCount(r.reports.length, "patient")) + '. ' + (agreed ? _bk(bkCount(agreed, "of them")) + ' agreed to research.' : "None has agreed to research use.") +
      (r.unread ? ' ' + _bk(bkCount(r.unread, "report")) + ' locked with an older passphrase; they come again when the clinic is next online.' : "") + '</div>' +
      '<input type="search" placeholder="Find a name or record number" aria-label="Find a name or record number" oninput="bkFind(this.value)" style="width:100%;margin:8px 0;padding:8px;border:1px solid var(--bd);border-radius:var(--r);font-size:.883rem"><div id="bkRep">' + bkRepRows("") + '</div>',
      bkBtn("Download these reports", "bkDownload()") + bkBtn("Research file, no names", "bkResearch()", false, !agreed), true);
  };
  function bkRepRows(q) {
    q = String(q || "").toLowerCase();
    return _bkReports.reports.map(function (r, i) {
      var p = r.patient || {}, last = r.report && r.report[r.report.length - 1];
      if (q && (bkName(r) + " " + (p.mrn || "")).toLowerCase().indexOf(q) < 0) return "";
      return '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;' + BK_ROW + '"><div><b>' + _bk(bkName(r)) + '</b><div style="' + BK_SMALL + '">' +
        _bk([p.mrn, p.age ? p.age + " years" : "", p.sex, bkCount((r.report || []).length, "visit"), last ? "last " + String(last.date).slice(0, 10) : ""].filter(Boolean).join(" · ")) + '</div></div>' + bkBtn("Read", "bkRead(" + i + ")") + '</div>';
    }).join("") || "Nothing matches.";
  }
  window.bkFind = function (q) { var e = document.getElementById("bkRep"); if (e) e.innerHTML = bkRepRows(q); ownerStayOpen(); };
  window.bkRead = function (i) {
    var r = _bkReports.reports[i], p = r.patient || {};
    ownerStayOpen();
    bkModal(bkName(r), '<div style="' + BK_SMALL + '">' + _bk([p.mrn, p.age ? p.age + " years" : "", p.sex, p.occupation].filter(Boolean).join(" · ")) + '</div>' +
      (r.report || []).slice().reverse().map(function (v) {
        return '<div style="margin-top:12px;border-top:2px solid var(--ink);padding-top:6px"><b>' + _bk(String(v.date).slice(0, 10) + " · " + v.type) + '</b> <span style="' + BK_SMALL + '">' + _bk(v.author) + '</span>' +
          (v.sections || []).map(function (s) {
            /* What the engine suggested is never read as the clinician's diagnosis. */
            if (s.flag === "engine") return '<details style="padding:3px 0"><summary style="cursor:pointer;color:var(--sl)">What Entopic suggested (not the diagnosis)</summary>' + _bk(s.value) + '</details>';
            return '<div style="display:flex;gap:10px;padding:3px 0"><span style="flex:0 0 34%;color:var(--sl)">' + _bk(s.label) + '</span><span style="flex:1' + (s.flag === "urgent" ? ";color:var(--urgent);font-weight:700" : "") + '">' + _bk(s.value) + '</span></div>';
          }).join("") + '</div>';
      }).join("") + (r.trimmed ? '<p style="' + BK_SMALL + '">This record was too large to send whole, so its ' + _bk(r.trimmed) + ' stayed with the clinic.</p>' : ""), bkBtn("Back to the list", "bkReportList()"), true);
  };
  window.bkDownload = function () {
    if (!confirm("Download " + bkCount(_bkReports.reports.length, "patient") + "' reports as a file?\n\nIt holds names and can be read by anyone who has the file. Keep it on an encrypted drive.")) return;
    dlSaveAs("entopic-shared-reports-" + new Date().toISOString().slice(0, 10) + ".json", JSON.stringify({ clinic: _bkReports.name, made: new Date().toISOString(), reports: _bkReports.reports }, null, 1), "application/json");
    logAudit("owner_reports_downloaded", "Downloaded " + _bkReports.reports.length + " shared report(s)", {});
  };
  window.bkResearch = function () {
    var rows = ownerResearchRows(_bkReports.reports);
    if (!rows.length) { toast("Nothing to export."); return; }
    dlSaveAs("entopic-research-" + new Date().toISOString().slice(0, 10) + ".json", JSON.stringify({ note: "De-identified. Only patients who agreed to research use.", made: new Date().toISOString().slice(0, 10), records: rows }, null, 1), "application/json");
    logAudit("research_exported", "Exported " + rows.length + " de-identified records from shared reports", {});
  };
  if (typeof evOn === "function") evOn("owner:locked", function () { if (_bkReports) { _bkReports = null; bkClose(); } });
}
