/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — BACKUP, EXPORT AND RESTORE                            */
/*                                                                  */
/* Split out of storage.js on 2026-08-01. storage.js had grown to   */
/* 1,219 lines holding four separate jobs — store CRUD, corruption  */
/* handling, backup/restore, and the anonymised encounter builder — */
/* and tripped its own complexity budget. Backup/restore was the    */
/* cleanest seam: it is the only part that deals in whole-clinic    */
/* snapshots and files on disk rather than individual records.      */
/*                                                                  */
/* WHAT IS IN A BACKUP is not decided here. It derives from         */
/* js/data-classification.js, so a new store gets backed up by      */
/* being declared, not by somebody remembering to edit this file.   */
/* tests/architecture.test.js checks that everything written to a   */
/* backup is also read back by the restore — a store that is        */
/* exported but never restored is worse than one that is not        */
/* backed up at all, because the file looks complete.               */
/*                                                                  */
/* Two safety properties worth preserving if this is ever touched:  */
/*   1. A restore takes a safety snapshot of the CURRENT data       */
/*      first, and aborts entirely if that snapshot cannot be       */
/*      written. An un-undoable replace is the failure this guards. */
/*   2. kb_signoffs MERGES rather than replaces, so a restore can   */
/*      never destroy clinical verification work done since the     */
/*      backup was taken.                                           */
/*                                                                  */
/* Load order: after storage.js (it uses loadStore/saveStore and    */
/* the named accessors) and after local-vault.js.                   */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

/* ═══════════════════════════════════════════════════════════════ */
/* DATA EXPORT                                                     */
/* Exports all data as a downloadable JSON file                    */
/* ═══════════════════════════════════════════════════════════════ */

/* Gather everything a backup contains. Separated so it can be encrypted
   before it is written, rather than after it has already hit the disk. */
/* What goes into a backup is declared in js/data-classification.js, not
   decided here. This used to be a hand-written object literal, which is how
   consents, research_corpus, research_salt and feedback ended up absent from
   every backup a clinic ever took: each was added by editing its own module
   and nobody thought to come back and edit this literal too.

   patients/visits/users/settings/audit keep their named accessors because
   those apply vault decryption and legacy migration; everything else is a
   plain store read. */
var BACKUP_READERS = {
  users: function () { return loadUsers(); },
  patients: function () { return loadPatients(); },
  visits: function () { return loadVisits(); },
  settings: function () { return loadSettings(); },
  audit: function () { return loadAudit(); }
};

function buildBackupPayload() {
  var out = { version: STORE_VERSION, exported: new Date().toISOString() };
  var keys = (typeof dataStoresWith === "function")
    ? dataStoresWith("backup")
    : ["users", "patients", "visits", "settings", "audit", "kb_signoffs"];

  for (var i = 0; i < keys.length; i++) {
    var k = keys[i];
    if (BACKUP_READERS[k]) { out[k] = BACKUP_READERS[k](); continue; }
    /* Fall back to the store's declared shape so an absent store exports as
       an empty container of the right type rather than as null, which every
       restore path would then have to special-case. */
    var empty = (typeof DATA_STORES !== "undefined" && DATA_STORES[k] && DATA_STORES[k].shape === "array") ? []
              : (typeof DATA_STORES !== "undefined" && DATA_STORES[k] && DATA_STORES[k].shape === "string") ? ""
              : {};
    var val = loadStore(k, empty);
    out[k] = (val === null || val === undefined) ? empty : val;
  }

  /* Performance timings from this device (Phase 7, step 10).

     Under its own key rather than as a store, because it is NOT clinical data:
     it is never restored, never merged, and a restore path that ignores it
     entirely is correct. It rides along so a clinic reporting "it has got
     slow" can send the backup they already know how to produce instead of
     being talked through developer tools.

     Durations and counts only — js/perf-metrics.js cannot record anything
     else. Worth re-checking if that ever changes, because this is the point at
     which the numbers leave the building. */
  if (typeof perfExportPayload === "function") {
    try { out.performance = perfExportPayload(); } catch (e) { /* never block a backup */ }
  }
  return out;
}

function downloadBackupFile(obj, suffix) {
  var name = "entopic-backup-" + new Date().toISOString().slice(0, 10) + (suffix || "") + ".json";
  return dlSaveAs(name, JSON.stringify(obj, null, 2), "application/json");
}

/* ── THE DEFAULT EXPORT IS ENCRYPTED  (security audit SEC-3) ──

   A backup file travels: a USB stick, a Downloads folder, an email to
   whoever is helping. It is the copy of the records MOST likely to leave the
   building, and it was the one with no protection on it — the encrypted
   export existed, and it was the second button.

   Now `exportBackup()` is the one thing the UI calls, and it asks for a
   passphrase first. Plaintext is still reachable, deliberately: a clinic
   migrating to another system, or an engineer helping at 9 a.m., needs it.
   But it is now a named, warned choice rather than the path of least
   resistance.

   `exportAllData()` keeps its name and behaviour so every existing caller and
   test still works — it is simply no longer what the buttons call. */
function exportBackup(cb) {
  cb = cb || function () {};
  if (typeof backupEncrypt !== "function" || typeof prompt !== "function") {
    /* No crypto or no way to ask: fall back rather than refuse to back up.
       An unencrypted backup is far better than none, and the caller is told. */
    exportAllData();
    cb(null, { encrypted: false, reason: "encryption is unavailable in this browser" });
    return;
  }
  var pass = prompt(
    "Set a passphrase for this backup file.\n\n" +
    "The file holds every patient record. It will be encrypted with this " +
    "passphrase and CANNOT be restored without it — write it down.\n\n" +
    "Leave blank and press OK to export WITHOUT encryption (not recommended).", "");
  if (pass === null) { cb(null, { cancelled: true }); return; }

  if (!String(pass).trim()) {
    if (!confirm(
      "Export this backup WITHOUT encryption?\n\n" +
      "The file will contain every patient's name, history and clinical record " +
      "in plain text. Anyone who opens it can read all of it.\n\n" +
      "Only do this if you are moving to another system or a support engineer " +
      "has asked for it — and delete the file afterwards.")) {
      cb(null, { cancelled: true });
      return;
    }
    exportAllData();
    if (typeof logAudit === "function") {
      try { logAudit("data_exported_unencrypted",
        "An UNENCRYPTED full backup was exported after an explicit confirmation.", {}); } catch (e) {}
    }
    cb(null, { encrypted: false });
    return;
  }
  if (String(pass).length < 10) {
    cb(new Error("Choose a passphrase of at least 10 characters — this file protects everything."));
    return;
  }
  exportEncryptedBackup(pass, function (err) {
    if (err) { cb(err); return; }
    cb(null, { encrypted: true });
  });
}

function exportAllData() {
  var data = buildBackupPayload();
  if (typeof logAudit === "function") logAudit("data_exported", "Exported all data (plain JSON backup)", { patient_id: null, visit_id: null });
  downloadBackupFile(data, "");
  /* Record that an OFF-DEVICE copy now exists. Only this path and the
     encrypted-export path may set it: an on-device snapshot is protection
     against a bad write, not against losing the device, and conflating the two
     is how a clinic ends up believing it is protected when it is not. */
  if (typeof autobackupNoteExport === "function") { try { autobackupNoteExport(); } catch (e) {} }
}

/* Encrypted backup (audit H-4). A backup file travels — USB stick, Downloads
   folder, email — so it is the copy of the records MOST likely to be lost, and
   it was the only one still in plaintext once the device vault landed.

   The file is self-contained: its salt travels with it and the key comes from
   a passphrase, NOT from this device's vault. A backup has to be restorable
   onto a replacement machine that has no vault at all — tying it to the device
   key would make it useless in the exact disaster it exists for. */
function exportEncryptedBackup(passphrase, cb) {
  cb = cb || function () {};
  if (typeof backupEncrypt !== "function") { cb(new Error("Encryption is unavailable in this browser.")); return; }
  backupEncrypt(buildBackupPayload(), passphrase).then(function (env) {
    if (typeof logAudit === "function") {
      logAudit("data_exported_encrypted", "Exported an ENCRYPTED backup", { patient_id: null, visit_id: null });
    }
    downloadBackupFile(env, "-encrypted");
    /* Counts as an off-device copy, exactly like the plain export. */
    if (typeof autobackupNoteExport === "function") { try { autobackupNoteExport(); } catch (e) {} }
    cb(null);
  }).catch(function (e) { cb(e); });
}


/* ═══════════════════════════════════════════════════════════════ */
/* DATA IMPORT                                                     */
/* Imports from a JSON backup file                                 */
/* ═══════════════════════════════════════════════════════════════ */

/* Validate a parsed backup before it is allowed to replace live records.
   Pure, so the rules are testable. Returns {ok, errors[], warnings[], counts}.

   Production-readiness audit (H-1): the old check was `data.patients &&
   data.visits` — an empty array passes that, so restoring a truncated or
   wrong-shaped file silently wiped a clinic's records with a success message.
   Version is checked too: a backup from a future STORE_VERSION may carry
   fields this build does not understand. */
/* Compare two store versions. STORE_VERSION is a semver STRING ("1.0.0"), but
   older exports may carry a plain number, so handle both: -1 / 0 / 1, or null
   when either side is unusable. (Naive Number() comparison silently yields NaN
   on "1.0.0" and would let a future backup through — pinned by a test.) */
function compareStoreVersion(a, b) {
  function parts(v) {
    if (v == null) return null;
    var s = String(v).trim();
    if (!/^\d+(\.\d+)*$/.test(s)) return null;
    return s.split(".").map(function (n) { return parseInt(n, 10); });
  }
  var pa = parts(a), pb = parts(b);
  if (!pa || !pb) return null;
  for (var i = 0; i < Math.max(pa.length, pb.length); i++) {
    var x = pa[i] || 0, y = pb[i] || 0;
    if (x !== y) return x > y ? 1 : -1;
  }
  return 0;
}

function validateBackup(data) {
  var errors = [], warnings = [];
  if (!data || typeof data !== "object") {
    return { ok: false, errors: ["The file is not an Entopic backup (not a JSON object)."], warnings: [], counts: null };
  }
  if (!Array.isArray(data.patients)) errors.push("No patient list in this file — it is not an Entopic backup.");
  if (!Array.isArray(data.visits))   errors.push("No visit list in this file — it is not an Entopic backup.");
  if (errors.length) return { ok: false, errors: errors, warnings: warnings, counts: null };

  /* Shape-check a sample rather than every record: enough to catch a wrong
     file, cheap on a large backup. */
  var sample = data.patients.slice(0, 25);
  for (var i = 0; i < sample.length; i++) {
    if (!sample[i] || typeof sample[i] !== "object" || !sample[i].id) {
      errors.push("Patient records in this file are missing their id — the file looks corrupt.");
      break;
    }
  }
  var vs = data.visits.slice(0, 25);
  for (var j = 0; j < vs.length; j++) {
    if (!vs[j] || typeof vs[j] !== "object" || !vs[j].id) {
      errors.push("Visit records in this file are missing their id — the file looks corrupt.");
      break;
    }
  }

  var here = (typeof STORE_VERSION !== "undefined") ? STORE_VERSION : null;
  if (data.version == null) {
    warnings.push("No version stamp — this backup predates version tracking.");
  } else {
    var cmp = compareStoreVersion(data.version, here);
    if (cmp === 1) {
      errors.push("This backup was written by a NEWER version of Entopic (v" + data.version +
                  " vs v" + here + "). Update Entopic before restoring it, or data could be lost.");
    } else if (cmp === null) {
      warnings.push("The version stamp in this file (\"" + data.version + "\") could not be read.");
    }
  }
  if (!data.patients.length) warnings.push("This backup contains NO patients.");
  if (!Array.isArray(data.audit)) warnings.push("No audit trail in this backup — the access history will not be restored.");

  return {
    ok: errors.length === 0,
    errors: errors,
    warnings: warnings,
    counts: { patients: data.patients.length, visits: data.visits.length,
              users: Array.isArray(data.users) ? data.users.length : 0 }
  };
}

function importData(file) {
  var reader = new FileReader();
  reader.onload = function(e) {
    var data;
    try {
      data = JSON.parse(e.target.result);
    } catch (err) {
      alert("Failed to parse backup file: " + err.message);
      return;
    }

    /* An encrypted backup has to be opened before it can be validated. */
    if (typeof backupIsEncrypted === "function" && backupIsEncrypted(data)) {
      var pass = window.prompt(
        "This backup is encrypted.\n\nEnter the backup passphrase to open it:", "");
      if (!pass) return;
      backupDecrypt(data, pass).then(function (plain) {
        _importDecoded(plain);
      }).catch(function (err) {
        alert((err && err.message) || "Could not open this backup file.\n\nYour current records are untouched.");
      });
      return;
    }
    _importDecoded(data);
  };
  reader.readAsText(file);
}

/* An ARCHIVE file is not a backup: it holds old visits to merge back, and
   must never replace anything. It used to be refused here as "not an Entopic
   backup", which left archive files with no way back in at all. */
function _importArchive(data) {
  if (typeof archiveRestore !== "function") { alert("Archive restore is unavailable in this build."); return; }
  var n = Array.isArray(data.visits) ? data.visits.length : 0;
  if (!window.confirm("This is an Entopic ARCHIVE file (" + n + " visit(s)" +
      (data.created ? ", made " + String(data.created).slice(0, 10) : "") + ").\n\n" +
      "Restore those visits into the matching patients' charts?\n\n" +
      "Nothing is replaced: only the archive markers in each chart are filled back in, " +
      "and a visit that is already live is left as it is.")) return;
  var r = archiveRestore(data);
  alert(r.ok
    ? (r.restored + " visit(s) restored from the archive." + (r.reason ? "\n\n" + r.reason : ""))
    : "Nothing was restored: " + r.reason);
  if (r.ok && typeof renderHome === "function") { try { renderHome(); } catch (e) {} }
}

function _importDecoded(data) {
    if (data && typeof data === "object" && data.__entopic_archive) { _importArchive(data); return; }
    var check = validateBackup(data);
    if (!check.ok) {
      alert("This file was NOT restored:\n\n• " + check.errors.join("\n• ") +
            "\n\nYour current records are untouched.");
      return;
    }

    var current = { patients: loadPatients().length, visits: loadVisits().length };
    var msg =
      "RESTORE FROM BACKUP\n\n" +
      "Replacing:  " + current.patients + " patients, " + current.visits + " visits (on this device now)\n" +
      "With:       " + check.counts.patients + " patients, " + check.counts.visits + " visits (from the file)\n" +
      (check.warnings.length ? "\nNote:\n• " + check.warnings.join("\n• ") + "\n" : "") +
      "\nA safety copy of the CURRENT data will be downloaded first so this can be undone.\n\nContinue?";
    if (!confirm(msg)) return;

  /* Safety snapshot before anything is overwritten (audit H-1). If the snapshot
     cannot be produced, stop — an un-undoable replace is exactly the failure
     this guards against.

     When the record vault is on, this snapshot must NOT be written in the
     clear: it holds the same patient data the vault exists to protect, and it
     lands in the Downloads folder. It is encrypted with the device's own vault
     key, so the clinic can open it with the vault passphrase or the recovery
     code — the file is an undo for THIS device, which is exactly its purpose. */
  function takeSafetySnapshot() {
    var vaultOn = (typeof vaultEnabled === "function" && vaultEnabled() &&
                   typeof vaultUnlocked === "function" && vaultUnlocked() &&
                   typeof vaultEncryptValue === "function");
    if (!vaultOn) {
      exportAllData();
      return Promise.resolve("plain");
    }
    return vaultEncryptValue(buildBackupPayload()).then(function (env) {
      downloadBackupFile({
        __backup_vault: true,
        note: "Entopic safety snapshot, encrypted with this device's vault key. " +
              "Open it on this device (or one restored from it) with the clinic passphrase or the recovery code.",
        exported: new Date().toISOString(),
        payload: env
      }, "-safety-encrypted");
      return "encrypted";
    });
  }

  takeSafetySnapshot().then(function (mode) {
    /* ── THE CORE RECORDS: ALL OR NOTHING ──
       Accounts, patients, visits, settings and the audit trail are written
       as a unit. The restore used to ignore every write result: on a full
       device it announced "Restored 3,000 patients" having written none, and
       a failure between patients and visits left this device holding the
       backup's patients beside its own visits. Now a failed write puts the
       previous records back, and says so. */
    var before = {
      users: loadUsers(), patients: loadPatients(), visits: loadVisits(),
      settings: loadSettings(), audit: (typeof loadAudit === "function") ? loadAudit() : null
    };
    var failedCore = [];
    /* Records from ANOTHER clinic's server carry "already sent" stamps that are
       not true here, so they would never be backed up in this clinic. Within
       the same clinic the stamps stay: they stop an old backup from being sent
       over newer versions. Either way the next pull starts from the beginning. */
    var here = (typeof CLOUD !== "undefined" && CLOUD && CLOUD.clinicId) || "";
    if (data.cloud_clinic && here && data.cloud_clinic !== here) {
      data.patients.concat(data.visits).forEach(function (r) { if (r) { delete r._cloud_updated; delete r._cloud_local; delete r._cloud_clinic; } });
    }
    if (typeof cloudCursorReset === "function") cloudCursorReset();
    function core(label, ok) { if (ok === false) failedCore.push(label); return ok !== false; }
    if (!data.users || core("accounts", saveUsers(data.users))) {
      if (core("patients", savePatients(data.patients)) &&
          core("visits", saveVisits(data.visits)) &&
          (!data.settings || core("settings", saveSettings(data.settings)))) {
        /* Restore the audit trail too — losing the access history on restore
           would break the record the clinic may have to produce. */
        if (Array.isArray(data.audit) && typeof saveAudit === "function") core("audit trail", saveAudit(data.audit));
      }
    }
    if (failedCore.length) {
      var why = (typeof storageWriteFailure === "function" && storageWriteFailure())
        ? storageWriteFailure().reason : "the device refused the write";
      var back = saveUsers(before.users) !== false && savePatients(before.patients) !== false &&
                 saveVisits(before.visits) !== false;
      saveSettings(before.settings);
      if (before.audit && typeof saveAudit === "function") saveAudit(before.audit);
      if (typeof logAudit === "function") {
        try { logAudit("data_restore_failed", "Restore NOT completed: writing " + failedCore.join(", ") +
          " failed (" + why + "); previous records " + (back ? "put back" : "COULD NOT be put back"), {}); } catch (e0) {}
      }
      alert("The backup was NOT restored.\n\nWriting the " + failedCore.join(", ") + " failed (" + why + ").\n\n" +
        (back ? "Your previous records were put back as they were."
              : "Putting your previous records back ALSO failed. Restore the safety copy that was just downloaded to recover them.") +
        "\n\nThe page will now reload.");
      location.reload();
      return;
    }

    /* ── EVERYTHING ELSE: each part on its own ──
       These are merged or replaced one by one below. A malformed entry in
       any of them (a null in the overlay list, say) used to throw into the
       catch at the end, which then announced "NOTHING was replaced — your
       records are untouched" AFTER the patients and visits had been
       replaced. Each part now succeeds or fails alone, and a failure is
       reported by name; the device keeps its own copy of that part. */
    var failedExtra = [];
    function part(label, fn) {
      try { if (fn() === false) failedExtra.push(label); }
      catch (e) { failedExtra.push(label); }
    }

    /* A write inside one part that the device refuses fails THAT part. */
    function _put(k, v) {
      var ok = saveStore(k, v);
      if (ok === false) throw new Error("write refused: " + k);
      return ok;
    }

    /* Clinical sign-offs. MERGED, not replaced: a restore must never destroy
       verification work done on this device since the backup was taken. Older
       backups have no kb_signoffs key at all, which is why this is guarded. */
    part("clinical sign-offs", function () {
      if (data.kb_signoffs && typeof data.kb_signoffs === "object") {
        var incoming = data.kb_signoffs;
        var have = loadStore("kb_signoffs") || {};
        for (var sn in incoming) {
          if (!Object.prototype.hasOwnProperty.call(incoming, sn)) continue;
          var mine = have[sn];
          if (!incoming[sn] || typeof incoming[sn] !== "object") continue;
          if (!mine || String(incoming[sn].on || "") > String(mine.on || "")) have[sn] = incoming[sn];
        }
        _put("kb_signoffs", have);
      }
    });

    /* Consents, the research corpus and its salt, and feedback.
       These are REPLACED rather than merged, which is the honest choice for
       three of the four and a deliberate compromise for the fourth:

         consents        A restore rewinds the clinic to the backup's moment.
                         Merging a consent ledger means guessing whether a
                         later withdrawal or a later grant is the true state,
                         and guessing wrong in the permissive direction would
                         mean processing data the patient had withdrawn. If it
                         has to be wrong, it must be wrong in the direction
                         that processes LESS.
         research_salt   Must match the corpus it is restored with, or every
                         pseudonym in that corpus becomes unlinkable. Only
                         written when the file actually carries one.
         research_corpus Replaced alongside its salt, for the same reason —
                         a corpus and a salt from different eras do not
                         reconcile.
         feedback        Replaced. Losing a few local reports is recoverable;
                         a merge would need stable IDs across devices, which
                         feedback entries do not yet have.

       All four are guarded: backups taken before this release carry none of
       these keys, and an absent key must leave the device's own data alone
       rather than wipe it. */
    /* Age-bracket overrides. MERGED like sign-offs, and for the same reason:
       it is the founder's clinical judgement, one condition at a time, and a
       restore must not throw away decisions made since the backup. Where both
       sides have a value the LOCAL one wins, because it is the more recent
       decision by the same person. */
    part("age-bracket decisions", function () {
      if (data.age_brackets && typeof data.age_brackets === "object") {
        var ab = loadStore("age_brackets", {}) || {};
        for (var abn in data.age_brackets) {
          if (!Object.prototype.hasOwnProperty.call(data.age_brackets, abn)) continue;
          if (!ab[abn]) ab[abn] = data.age_brackets[abn];
        }
        _put("age_brackets", ab);
      }
    });

    /* Migration ledger — UNION of applied ids, never a replace.

       Restoring records without it makes the device look unmigrated, so the
       next boot re-runs every migration over already-migrated data. Replacing
       it outright is the opposite hazard: a backup taken before a migration
       would erase the record that the migration ran, on a device where it did.

       The union is the only safe answer — an id present on either side means
       that shape change HAS been applied to the data now on this device, and
       a migration that was genuinely never run is simply absent from both.
       The version string takes the higher of the two for the same reason. */
    /* Backup bookkeeping. Take the OLDER export stamp of the two: a restore
       must never make a device look better protected than it is. */
    part("backup bookkeeping", function () {
      if (data.autobackup && typeof data.autobackup === "object") {
        var abHave = loadStore("autobackup", null) || { snapshots: [], last_export: null };
        var mine = abHave.last_export ? Date.parse(abHave.last_export) : 0;
        var theirs = data.autobackup.last_export ? Date.parse(data.autobackup.last_export) : 0;
        _put("autobackup", {
          /* snapshots are per-device blobs; the restored list would point at
             IndexedDB entries this device does not have. Keep our own. */
          snapshots: abHave.snapshots || [],
          last_export: (mine && theirs) ? (mine < theirs ? abHave.last_export : data.autobackup.last_export)
                     : (abHave.last_export || data.autobackup.last_export || null)
        });
      }
    });

    /* Automatic-archive bookkeeping. Take the OLDER prompt stamp of the two,
       for the same reason the export stamp above takes the older one: a
       restore must never make a device look more recently attended-to than it
       is. Getting this backwards would suppress the "running out of room"
       warning for a week on a device that has never been warned at all.

       `enabled` is a deliberate choice by whoever set it, so the restored
       value wins — except that an absent value defaults to ON, because a clinic
       that never turns this on is exactly the clinic that hits the wall. */
    part("archive settings", function () {
      if (data.archive_auto && typeof data.archive_auto === "object") {
        var aaHave = loadStore("archive_auto", null) || { last_prompt: null, enabled: true };
        var aMine = aaHave.last_prompt ? Date.parse(aaHave.last_prompt) : 0;
        var aTheirs = data.archive_auto.last_prompt ? Date.parse(data.archive_auto.last_prompt) : 0;
        _put("archive_auto", {
          last_prompt: (aMine && aTheirs)
            ? (aMine < aTheirs ? aaHave.last_prompt : data.archive_auto.last_prompt)
            : (aaHave.last_prompt || data.archive_auto.last_prompt || null),
          enabled: data.archive_auto.enabled !== false
        });
      }
    });

    /* The archive index. UNION by id, and keep the higher retention floor —
       an index is a map from a stub in a chart to the file holding the rest of
       that visit. Dropping an entry does not lose records, but it loses the
       ability to find them, so a restore may only ever ADD to it. */
    part("archive list", function () {
      if (data.archives && typeof data.archives === "object") {
        var arHave = loadStore("archives", null) || { archives: [], years: 3 };
        var seenAr = {};
        (arHave.archives || []).forEach(function (a) { if (a && a.id) seenAr[a.id] = true; });
        var merged = (arHave.archives || []).slice();
        (Array.isArray(data.archives.archives) ? data.archives.archives : []).forEach(function (a) {
          if (a && a.id && !seenAr[a.id]) { seenAr[a.id] = true; merged.push(a); }
        });
        _put("archives", {
          archives: merged,
          years: Math.max(arHave.years || 0, data.archives.years || 0) ||
                 (typeof ARCHIVE_DEFAULT_YEARS !== "undefined" ? ARCHIVE_DEFAULT_YEARS : 3)
        });
      }
    });

    part("migration ledger", function () {
      if (data.migrations && typeof data.migrations === "object") {
        var mHave = loadStore("migrations", null) || { version: null, applied: [] };
        var mIn = data.migrations;
        var merged = (mHave.applied || []).slice();
        (Array.isArray(mIn.applied) ? mIn.applied : []).forEach(function (id) {
          if (merged.indexOf(id) < 0) merged.push(id);
        });
        var vHave = mHave.version || "", vIn = mIn.version || "";
        _put("migrations", {
          version: (compareStoreVersion(vIn, vHave) === 1) ? vIn : (vHave || vIn),
          applied: merged
        });
      }
    });

    /* Competency framework and evidence. The framework is REPLACED (it is the
       institution's, and one version is authoritative); the evidence log is
       MERGED by id, because a restore must never destroy a supervisor's
       sign-off recorded since the backup was taken. */
    /* Clinician-authored conditions. MERGED by id — a restore must never
       destroy a condition somebody wrote since the backup was taken. */
    part("personal conditions", function () {
      if (Array.isArray(data.kb_overlays)) {
        var haveOv = loadStore("kb_overlays", []) || [];
        var seenOv = Object.create(null);
        for (var ovi = 0; ovi < haveOv.length; ovi++) if (haveOv[ovi] && haveOv[ovi].id) seenOv[haveOv[ovi].id] = true;
        for (var ovj = 0; ovj < data.kb_overlays.length; ovj++) {
          var incOv = data.kb_overlays[ovj];
          if (incOv && incOv.id && !seenOv[incOv.id]) haveOv.push(incOv);
        }
        _put("kb_overlays", haveOv);
      }
    });

    part("competency framework", function () {
      if (data.competencies && typeof data.competencies === "object") {
        _put("competencies", data.competencies);
      }
    });
    /* The feedback axes the department assesses on. Restored BEFORE the log
       below, so that ratings arriving with the sign-offs refer to dimensions
       that already exist rather than reading as orphaned. */
    part("feedback dimensions", function () {
      if (Array.isArray(data.competency_feedback_dims) && data.competency_feedback_dims.length) {
        _put("competency_feedback_dims", data.competency_feedback_dims);
      }
    });
    /* The simulated-encounter rule, restored BEFORE the evidence it governs.
       An explicit typeof check, not a truthiness one: `false` is a real,
       deliberate setting here and the conservative default, so treating it as
       "absent" would silently re-score every restored logbook. */
    part("simulated-evidence rule", function () {
      if (typeof data.competency_sim_policy === "boolean") {
        _put("competency_sim_policy", data.competency_sim_policy);
      }
    });
    part("competency logbook", function () {
      if (Array.isArray(data.competency_log)) {
        var haveLog = loadStore("competency_log", []) || [];
        var seenIds = Object.create(null);
        for (var cli = 0; cli < haveLog.length; cli++) if (haveLog[cli] && haveLog[cli].id) seenIds[haveLog[cli].id] = true;
        for (var clj = 0; clj < data.competency_log.length; clj++) {
          var inc = data.competency_log[clj];
          if (inc && inc.id && !seenIds[inc.id]) haveLog.push(inc);
        }
        _put("competency_log", haveLog);
      }
    });

    /* Classes and imported reports (js/class-pack.js): merged, never replaced,
       so restoring an old backup cannot drop a class created since. A report
       already present is kept when it is the newer of the two. */
    part("classes", function () {
      if (Array.isArray(data.classes)) {
        var haveCls = loadStore("classes", []) || [];
        var clsIds = Object.create(null);
        for (var ci = 0; ci < haveCls.length; ci++) if (haveCls[ci] && haveCls[ci].id) clsIds[haveCls[ci].id] = true;
        for (var cj = 0; cj < data.classes.length; cj++) {
          var ic = data.classes[cj];
          if (ic && typeof ic === "object" && ic.id && !clsIds[ic.id]) { haveCls.push(ic); clsIds[ic.id] = true; }
        }
        _put("classes", haveCls);
      }
    });
    part("class reports", function () {
      if (Array.isArray(data.class_reports)) {
        var haveRep = loadStore("class_reports", []) || [];
        var repAt = Object.create(null);
        for (var ri = 0; ri < haveRep.length; ri++) {
          if (haveRep[ri] && haveRep[ri].class_id) repAt[haveRep[ri].class_id + "|" + haveRep[ri].key] = ri;
        }
        for (var rj = 0; rj < data.class_reports.length; rj++) {
          var ir = data.class_reports[rj];
          if (!ir || typeof ir !== "object" || !ir.class_id) continue;
          var rk = ir.class_id + "|" + ir.key;
          if (repAt[rk] === undefined) { repAt[rk] = haveRep.length; haveRep.push(ir); }
          else if (String(ir.generated_at || "") > String(haveRep[repAt[rk]].generated_at || "")) haveRep[repAt[rk]] = ir;
        }
        _put("class_reports", haveRep);
      }
    });

    /* Retention ledger (js/privacy.js). MERGED: a hold set on this device
       since the backup stays (local wins), and disposal records are a union,
       because a restore must never erase the evidence that a record was erased.
       NOTE: restoring a backup taken BEFORE an erasure brings that patient
       back. The retention review lists them again as due; see NEEDS_REVIEW. */
    part("retention ledger", function () {
      if (data.retention && typeof data.retention === "object") {
        var rl = loadStore("retention", null) || {};
        var rh = (rl.holds && typeof rl.holds === "object") ? rl.holds : {};
        var rd = Array.isArray(rl.disposals) ? rl.disposals.slice() : [];
        var ih = (data.retention.holds && typeof data.retention.holds === "object") ? data.retention.holds : {};
        for (var hk in ih) {
          if (!Object.prototype.hasOwnProperty.call(ih, hk) || hk === "__proto__") continue;
          if (!Object.prototype.hasOwnProperty.call(rh, hk) && ih[hk] && typeof ih[hk] === "object") rh[hk] = ih[hk];
        }
        var seenD = Object.create(null);
        for (var di = 0; di < rd.length; di++) if (rd[di]) seenD[rd[di].patient_id + "|" + rd[di].disposed_at] = true;
        var idd = Array.isArray(data.retention.disposals) ? data.retention.disposals : [];
        for (var dj = 0; dj < idd.length; dj++) {
          var d = idd[dj];
          if (!d || typeof d !== "object") continue;
          var dk = d.patient_id + "|" + d.disposed_at;
          if (!seenD[dk]) { seenD[dk] = true; rd.push(d); }
        }
        _put("retention", { holds: rh, disposals: rd });
      }
    });

    part("consents", function () { if (data.consents && typeof data.consents === "object") _put("consents", data.consents); });
    part("research key", function () {
      if (typeof data.research_salt === "string" && data.research_salt) {
        _put("research_salt", data.research_salt);
      }
    });
    part("research data", function () {
      if (data.research_corpus && typeof data.research_corpus === "object") {
        _put("research_corpus", data.research_corpus);
      }
    });
    part("feedback reports", function () { if (Array.isArray(data.feedback)) _put("feedback", data.feedback); });

    if (typeof logAudit === "function") {
      try {
        logAudit("data_restored",
          "Restored backup: " + check.counts.patients + " patients, " + check.counts.visits +
          " visits (replaced " + current.patients + "/" + current.visits + ")", {});
      } catch (e3) {}
    }

    if (failedExtra.length && typeof logAudit === "function") {
      try { logAudit("data_restore_partial", "Restored the records, but not: " + failedExtra.join(", ") +
        " (this device kept its own copy of those)", {}); } catch (e4) {}
    }
    alert("Restored " + check.counts.patients + " patients and " + check.counts.visits + " visits.\n\n" +
          (failedExtra.length ? "These could NOT be restored, so this device kept its own copy: " +
            failedExtra.join(", ") + ".\n\n" : "") +
          "A safety copy of your previous data was downloaded" +
          (mode === "encrypted" ? " (encrypted with this device's vault key)." : " (unencrypted — store it carefully).") +
          "\n\nThe page will now reload.");
    location.reload();
  }, function (err2) {
    /* ONLY the safety snapshot's failure lands here (the rejection handler of
       takeSafetySnapshot itself), so "nothing was replaced" is now true. A
       .catch() at the end of the chain also caught errors thrown AFTER the
       records had been replaced, and told the clinician the opposite. */
    alert("Could not save a safety copy of the current data, so NOTHING was replaced.\n\n(" +
          ((err2 && err2.message) || "unknown error") + ")\n\nYour records are untouched.");
  }).catch(function (err3) {
    if (typeof logAudit === "function") {
      try { logAudit("data_restore_error", "The restore stopped part-way: " + ((err3 && err3.message) || err3), {}); } catch (e5) {}
    }
    alert("The restore stopped part-way because of an unexpected error (" + ((err3 && err3.message) || "unknown") + ").\n\n" +
          "Some records may already have been replaced. The safety copy just downloaded holds your previous data — " +
          "restore THAT file to go back.");
  });
}

