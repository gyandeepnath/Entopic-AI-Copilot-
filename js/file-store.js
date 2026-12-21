/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — FILE STORE (offline-first binary storage + compression) */
/*                                                                  */
/* WHY: attachments used to be kept as base64 data URLs inside       */
/* localStorage, which is only ~5 MB for the WHOLE app — so files    */
/* over ~1.5 MB were rejected outright and a handful of scans could  */
/* exhaust the store. Clinical documentation needs to hold many      */
/* fundus photos, OCT printouts, VF charts and scanned reports.      */
/*                                                                  */
/* WHAT THIS DOES:                                                  */
/*   • Stores file BLOBS in IndexedDB (hundreds of MB, not 5 MB),    */
/*     leaving only a small record + thumbnail in the visit/patient. */
/*   • Compresses images before storing — downscale + re-encode at a */
/*     clinician-chosen quality profile, so a 6 MB phone photo of a  */
/*     report becomes a few hundred KB.                              */
/*   • Falls back to inline data URLs if IndexedDB is unavailable,   */
/*     so the app never loses the ability to attach something.       */
/*   • Marks each file for later cloud upload; the cloud leg only    */
/*     runs when the user has connected THEIR OWN project.           */
/*                                                                  */
/* HONESTY: image compression is LOSSY. The profiles below trade     */
/* size against detail and the UI says so; "Diagnostic" preserves    */
/* the most and is always available. Original files are never        */
/* silently degraded beyond the profile the clinician picked, and a  */
/* compressed result is discarded if it is not actually smaller.     */
/* PDFs and any non-image type are stored as-is (never re-encoded).  */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

var FS_DB_NAME = "entopic_files";
var FS_STORE = "blobs";
var FS_DB_VER = 1;

/* Size ceiling for the localStorage fallback path only. */
var FS_INLINE_MAX = 1.6 * 1024 * 1024;
/* Hard ceiling for any single file, even in IndexedDB (sanity guard). */
var FS_ABS_MAX = 40 * 1024 * 1024;

/* Compression profiles. maxDim = longest edge in pixels after downscale. */
var FS_PROFILES = {
  diagnostic: { maxDim: 2600, quality: 0.92, label: "Diagnostic — most detail, largest file" },
  standard:   { maxDim: 1800, quality: 0.82, label: "Standard — recommended for reports & scans" },
  compact:    { maxDim: 1200, quality: 0.70, label: "Compact — smallest, for reference only" }
};
var FS_DEFAULT_PROFILE = "standard";

function fsProfile(name) { return FS_PROFILES[name] || FS_PROFILES[FS_DEFAULT_PROFILE]; }

function fsHumanSize(b) {
  b = b || 0;
  if (b < 1024) return b + " B";
  if (b < 1048576) return (b / 1024).toFixed(0) + " KB";
  return (b / 1048576).toFixed(1) + " MB";
}

function fsIsImage(type) { return /^image\//i.test(type || ""); }


/* ── IndexedDB ──────────────────────────────────────────────────── */

function fsOpen() {
  return new Promise(function (resolve, reject) {
    if (typeof indexedDB === "undefined" || !indexedDB) { reject(new Error("no-indexeddb")); return; }
    var rq;
    try { rq = indexedDB.open(FS_DB_NAME, FS_DB_VER); }
    catch (e) { reject(e); return; }
    rq.onupgradeneeded = function () {
      var db = rq.result;
      if (!db.objectStoreNames.contains(FS_STORE)) db.createObjectStore(FS_STORE);
    };
    rq.onsuccess = function () { resolve(rq.result); };
    rq.onerror = function () { reject(rq.error || new Error("idb-open-failed")); };
  });
}

function fsTx(mode, fn) {
  return fsOpen().then(function (db) {
    return new Promise(function (resolve, reject) {
      var tx = db.transaction(FS_STORE, mode);
      var store = tx.objectStore(FS_STORE);
      var out;
      try { out = fn(store); } catch (e) { reject(e); return; }
      /* Unwrap the IDBRequest to its result.

         This used to read `out.result !== undefined ? out.result : out`, which
         is wrong for the one case that matters: a `get` for a key that is NOT
         THERE has result === undefined, so the whole REQUEST OBJECT was
         resolved instead — and a request object is truthy.

         Every "did we get the bytes back?" check downstream is `if (!blob)`,
         so a missing attachment sailed straight past all of them:
         fsCloudUpload would have posted a non-Blob as the request body rather
         than reporting "no-bytes", and fsResolveUrl was saved only by
         URL.createObjectURL throwing on a non-Blob and being caught.

         "result" in out distinguishes an IDBRequest from anything else, so a
         missing key now resolves to undefined, which is what it means. */
      tx.oncomplete = function () {
        db.close();
        resolve(out && typeof out === "object" && "result" in out ? out.result : out);
      };
      tx.onerror = function () { db.close(); reject(tx.error); };
      tx.onabort = function () { db.close(); reject(tx.error || new Error("idb-abort")); };
    });
  });
}

function fsPut(id, blob) { return fsTx("readwrite", function (s) { return s.put(blob, id); }); }
function fsGet(id) { return fsTx("readonly", function (s) { return s.get(id); }); }
function fsDelete(id) { return fsTx("readwrite", function (s) { return s.delete(id); }); }

/* Approximate on-device usage, when the browser exposes it. */
function fsUsage() {
  if (navigator.storage && navigator.storage.estimate) {
    return navigator.storage.estimate().then(function (e) {
      return { usage: e.usage || 0, quota: e.quota || 0 };
    });
  }
  return Promise.resolve(null);
}


/* ── Image compression ──────────────────────────────────────────── */

/* Draw an image file onto a canvas at a bounded size and re-encode as JPEG.
   Resolves { blob, w, h, ow, oh, type }. */
function fsCompressImage(file, profileName) {
  return new Promise(function (resolve, reject) {
    var p = fsProfile(profileName);
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () {
      var w = img.naturalWidth || img.width;
      var h = img.naturalHeight || img.height;
      if (!w || !h) { URL.revokeObjectURL(url); reject(new Error("bad-image")); return; }
      var scale = Math.min(1, p.maxDim / Math.max(w, h));
      var cw = Math.max(1, Math.round(w * scale));
      var ch = Math.max(1, Math.round(h * scale));
      var c = document.createElement("canvas");
      c.width = cw; c.height = ch;
      var ctx = c.getContext("2d");
      /* White matte: scans/printouts are on white, and JPEG has no alpha —
         without this, transparent PNG regions would encode as black. */
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, cw, ch);
      ctx.drawImage(img, 0, 0, cw, ch);
      URL.revokeObjectURL(url);
      c.toBlob(function (blob) {
        if (!blob) { reject(new Error("encode-failed")); return; }
        resolve({ blob: blob, w: cw, h: ch, ow: w, oh: h, type: "image/jpeg" });
      }, "image/jpeg", p.quality);
    };
    img.onerror = function () { URL.revokeObjectURL(url); reject(new Error("decode-failed")); };
    img.src = url;
  });
}

/* Small preview kept inline in the record so lists render instantly. */
function fsThumbnail(file, maxDim) {
  maxDim = maxDim || 200;
  return new Promise(function (resolve) {
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () {
      var w = img.naturalWidth || 1, h = img.naturalHeight || 1;
      var s = Math.min(1, maxDim / Math.max(w, h));
      var c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(w * s));
      c.height = Math.max(1, Math.round(h * s));
      var ctx = c.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      try { resolve(c.toDataURL("image/jpeg", 0.6)); } catch (e) { resolve(""); }
    };
    img.onerror = function () { URL.revokeObjectURL(url); resolve(""); };
    img.src = url;
  });
}


/* ── Ingest ─────────────────────────────────────────────────────── */

function fsBlobToDataUrl(blob) {
  return new Promise(function (resolve, reject) {
    var r = new FileReader();
    r.onload = function () { resolve(r.result); };
    r.onerror = function () { reject(r.error || new Error("read-failed")); };
    r.readAsDataURL(blob);
  });
}

/* Take a File, compress it if it is an image, store the bytes in IndexedDB
   (or inline as a last resort) and resolve the small record to keep with the
   clinical data.

   Resolves: {
     id, name, type, size, orig_size, w, h, thumb, store, dataUrl?,
     profile, added, added_by, cloud
   } */
/* ── ACCEPTED FILE TYPES  (security audit SEC-5) ──

   The file input carries accept="image/*,application/pdf". That is a UI HINT
   and nothing more: drag-and-drop ignores it, and so does anything that calls
   fsIngest directly. Measured — fsIngest checked size and emptiness and never
   looked at the type at all.

   What that risks is NOT code execution: attachments are stored as blobs and
   rendered through an object URL, never evaluated. It is (a) a clinic's
   storage filling with things that are not clinical documents, and (b) onward
   transmission — an attachment travels in a backup, to the cloud, and
   sometimes to a referral, and a clinical record should carry clinical
   documents.

   An ALLOW-LIST, not a deny-list. A deny-list of dangerous extensions is a
   list you are always one entry behind on. */
var FS_ALLOWED_TYPES = [
  "image/jpeg", "image/png", "image/gif", "image/webp", "image/bmp",
  "image/tiff", "image/heic", "image/heif",
  "application/pdf"
];

/* Extension is the fallback when a browser reports no MIME type at all —
   common for TIFF from imaging devices and for HEIC on some platforms. */
var FS_ALLOWED_EXT = /\.(jpe?g|png|gif|webp|bmp|tiff?|heic|heif|pdf)$/i;

function fsTypeAllowed(file) {
  var t = String((file && file.type) || "").toLowerCase().split(";")[0].trim();
  if (t) return FS_ALLOWED_TYPES.indexOf(t) >= 0;
  /* No reported type: fall back to the name, and refuse if there is neither. */
  return FS_ALLOWED_EXT.test(String((file && file.name) || ""));
}

/* Read the first bytes and check them against what the file CLAIMS to be.

   A renamed file passes an extension check and a MIME check — the browser
   derives `type` from the extension, so both are the uploader's word for it.
   The magic bytes are the file's own account of itself.

   Deliberately advisory-shaped: it resolves {ok, reason}, and only the formats
   with unambiguous signatures are checked. An unrecognised-but-allowed type is
   accepted rather than refused, because refusing a legitimate scan from an
   unusual device is a worse failure in a clinic than accepting an odd file. */
function fsSniff(file) {
  if (typeof FileReader === "undefined" || !file.slice) {
    return Promise.resolve({ ok: true, reason: "" });
  }
  return new Promise(function (resolve) {
    var r = new FileReader();
    r.onerror = function () { resolve({ ok: true, reason: "" }); };
    r.onload = function () {
      var b = new Uint8Array(r.result || new ArrayBuffer(0));
      if (b.length < 4) { resolve({ ok: true, reason: "" }); return; }
      var hex = "";
      for (var i = 0; i < Math.min(b.length, 12); i++) {
        hex += ("0" + b[i].toString(16)).slice(-2);
      }
      var sigs = {
        "application/pdf": /^25504446/,                 /* %PDF */
        "image/jpeg": /^ffd8ff/,
        "image/png": /^89504e47/,
        "image/gif": /^474946383[79]61/,
        "image/webp": /^52494646.{8}57454250/,
        "image/bmp": /^424d/
      };
      var claimed = String(file.type || "").toLowerCase().split(";")[0].trim();
      var sig = sigs[claimed];
      if (!sig) { resolve({ ok: true, reason: "" }); return; }   /* not one we can check */
      if (sig.test(hex)) { resolve({ ok: true, reason: "" }); return; }
      resolve({ ok: false, reason: "the contents do not match a " + claimed + " file" });
    };
    try { r.readAsArrayBuffer(file.slice(0, 16)); }
    catch (e) { resolve({ ok: true, reason: "" }); }
  });
}

function fsIngest(file, opts) {
  opts = opts || {};
  var profileName = opts.profile || FS_DEFAULT_PROFILE;
  var id = "f" + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);

  if (!fsTypeAllowed(file)) {
    return Promise.reject(new Error("“" + (file.name || "file") + "” is not a file type " +
      "Entopic accepts. A clinical record holds images and PDFs — scans, photographs, " +
      "OCT and field printouts. Convert it, or attach it as a PDF."));
  }

  if (file.size > FS_ABS_MAX) {
    return Promise.reject(new Error("“" + file.name + "” is " + fsHumanSize(file.size) +
      " — beyond the " + fsHumanSize(FS_ABS_MAX) + " per-file limit."));
  }

  /* A zero-byte file is what an interrupted scan, a failed export or a
     disconnected scanner leaves behind. Filing it would put an attachment on
     the record that opens to nothing — the clinician believes the OCT is on
     file, and there is no document. Refuse it while they are still standing
     at the scanner and can repeat it. */
  if (!file.size) {
    return Promise.reject(new Error("“" + (file.name || "file") + "” is empty (0 B). " +
      "Nothing was attached — check the scan or export and try again."));
  }

  var rec = {
    id: id,
    name: file.name || "file",
    type: file.type || "application/octet-stream",
    orig_size: file.size,
    size: file.size,
    w: 0, h: 0,
    thumb: "",
    store: "idb",
    profile: "",
    compressed: false,
    added: new Date().toISOString(),
    added_by: (typeof CU !== "undefined" && CU) ? (CU.username || "") : "",
    cloud: "pending"   /* pending | synced | local-only */
  };

  /* Content check before anything is stored. Refusing here means the file
     never reaches IndexedDB, the record, a backup or the cloud. */
  var gate = (opts.skipSniff ? Promise.resolve({ ok: true }) : fsSniff(file));

  var prep;
  if (fsIsImage(file.type) && opts.compress !== false) {
    prep = fsCompressImage(file, profileName).then(function (out) {
      /* Never accept a "compressed" result that is not actually smaller. */
      var useCompressed = out.blob.size < file.size;
      rec.w = out.w; rec.h = out.h;
      rec.profile = useCompressed ? profileName : "original";
      rec.compressed = useCompressed;
      rec.type = useCompressed ? out.type : rec.type;
      var blob = useCompressed ? out.blob : file;
      rec.size = blob.size;
      return fsThumbnail(file).then(function (t) { rec.thumb = t; return blob; });
    }).catch(function () {
      /* Undecodable image (HEIC, corrupt) — keep the original bytes. */
      rec.profile = "original";
      return file;
    });
  } else {
    prep = Promise.resolve(file);
  }

  return gate.then(function (sniff) {
    if (!sniff.ok) {
      throw new Error("“" + (file.name || "file") + "” was refused: " + sniff.reason +
        ". A file renamed to look like an image or a PDF is not one, and a clinical " +
        "record should not carry it.");
    }
    return prep;
  }).then(function (blob) {
    return fsSealForStore(blob).then(function (stored) {
      return fsPut(id, stored).then(function () { rec.sealed = (stored !== blob); });
    }).then(function () {
      rec.store = "idb";
      return rec;
    }).catch(function () {
      /* No IndexedDB — fall back to an inline data URL, with the old cap. */
      if (blob.size > FS_INLINE_MAX) {
        throw new Error("“" + rec.name + "” is " + fsHumanSize(blob.size) +
          " and this browser has no IndexedDB, so only files under " +
          fsHumanSize(FS_INLINE_MAX) + " can be stored on-device.");
      }
      return fsBlobToDataUrl(blob).then(function (u) {
        rec.store = "inline";
        rec.dataUrl = u;
        return rec;
      });
    });
  });
}

/* ── URLs read back from a RECORD ──

   `dataUrl` (inline storage) and `thumb` are strings on the attachment
   record, and a restored backup or a synced device can carry anything there.
   Both were written into src="…" raw and `dataUrl` was navigated to:
   `x" onerror="…"` or a `javascript:` URL ran code in the app's origin, with
   the whole record store in reach. Only what fsIngest itself could have
   produced is accepted — an allow-listed type, base64 — and anything else
   reads back as "" (the callers already treat that as "not available"). */
var FS_SAFE_DATA_URL = /^data:(image\/(jpeg|png|gif|webp|bmp|tiff|heic|heif)|application\/pdf|application\/octet-stream);base64,[A-Za-z0-9+\/=\s]*$/i;
var FS_SAFE_THUMB = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=\s]+$/i;

function fsSafeDataUrl(s) { return (typeof s === "string" && FS_SAFE_DATA_URL.test(s)) ? s : ""; }
function fsSafeThumb(s) { return (typeof s === "string" && FS_SAFE_THUMB.test(s)) ? s : ""; }

/* ── Attachments are sealed with the vault key when the vault is on ──
   (second full audit, 2026-10-27). Scans, photographs and PDFs — often
   bearing the patient's name — were stored in IndexedDB as raw files, so on a
   device whose owner had turned encryption on they were the one part of the
   record left readable. Stored now as { __fsSealed, env, type } where env is
   a vault byte envelope; inline (no-IndexedDB) attachments live inside the
   record and are already encrypted with it. */
function fsVaultSealing() {
  return typeof vaultEnabled === "function" && vaultEnabled() &&
         typeof vaultUnlocked === "function" && vaultUnlocked() &&
         typeof vaultEncryptBytes === "function";
}
function fsIsSealed(v) { return !!(v && typeof v === "object" && v.__fsSealed && v.env); }

function fsBlobBytes(blob) {
  if (blob && typeof blob.arrayBuffer === "function") return blob.arrayBuffer();
  return new Promise(function (resolve, reject) {
    var r = new FileReader();
    r.onload = function () { resolve(r.result); };
    r.onerror = function () { reject(r.error || new Error("read-failed")); };
    r.readAsArrayBuffer(blob);
  });
}

/* What to put in IndexedDB for this blob: the blob itself, or its sealed form. */
function fsSealForStore(blob, key) {
  if (!key && !fsVaultSealing()) return Promise.resolve(blob);
  return fsBlobBytes(blob).then(function (buf) { return vaultEncryptBytes(buf, key); })
    .then(function (env) { return { __fsSealed: 1, env: env, type: (blob && blob.type) || "" }; });
}

/* The blob for a stored value; null when it is sealed and the vault is shut. */
function fsOpenStored(v, key) {
  if (!fsIsSealed(v)) return Promise.resolve(v || null);
  if (!key && !(typeof vaultUnlocked === "function" && vaultUnlocked())) return Promise.resolve(null);
  return vaultDecryptBytes(v.env, key).then(function (buf) {
    return new Blob([buf], { type: v.type || "application/octet-stream" });
  });
}

/* Every stored value, as [id, value] pairs (one read-only pass). */
function fsAllEntries() {
  return fsOpen().then(function (db) {
    return new Promise(function (resolve, reject) {
      var out = [];
      var tx = db.transaction(FS_STORE, "readonly");
      var rq = tx.objectStore(FS_STORE).openCursor();
      rq.onsuccess = function () {
        var c = rq.result;
        if (c) { out.push([c.key, c.value]); c.continue(); }
      };
      tx.oncomplete = function () { db.close(); resolve(out); };
      tx.onerror = function () { db.close(); reject(tx.error); };
    });
  });
}

/* Seal every attachment still in the clear (vault just enabled or opened). */
function fsSealExisting() {
  if (!fsVaultSealing()) return Promise.resolve(0);
  return fsAllEntries().then(function (rows) {
    var n = 0, chain = Promise.resolve();
    rows.forEach(function (r) {
      if (fsIsSealed(r[1]) || !r[1]) return;
      chain = chain.then(function () {
        return fsSealForStore(r[1]).then(function (sealed) { return fsPut(r[0], sealed); })
          .then(function () { n++; }, function () { /* leave it as it was */ });
      });
    });
    return chain.then(function () { return n; });
  }).catch(function () { return 0; });
}

/* Unseal every attachment with `dek` — the vault is being turned OFF. */
function fsUnsealExisting(dek) {
  if (!dek) return Promise.resolve(0);
  return fsAllEntries().then(function (rows) {
    var n = 0, chain = Promise.resolve();
    rows.forEach(function (r) {
      if (!fsIsSealed(r[1])) return;
      chain = chain.then(function () {
        return fsOpenStored(r[1], dek).then(function (blob) { return fsPut(r[0], blob); })
          .then(function () { n++; }, function () { /* leave it as it was */ });
      });
    });
    return chain.then(function () { return n; });
  }).catch(function () { return 0; });
}

/* Resolve a stored record back to something the browser can open. Returns a
   Promise of an object URL (caller should revoke) or a data URL. */
function fsResolveUrl(rec) {
  if (!rec) return Promise.resolve("");
  if (rec.store === "inline" || rec.dataUrl) return Promise.resolve(fsSafeDataUrl(rec.dataUrl));
  return fsGet(rec.id).then(fsOpenStored).then(function (blob) {
    /* Added on another device: fetch the clinic's locked copy once, and keep it. */
    if (!blob && typeof cloudFilesReady === "function" && cloudFilesReady()) return cloudFileFetch(rec);
    return blob;
  }).then(function (blob) {
    if (!blob) return "";
    return URL.createObjectURL(blob);
  }).catch(function () { return ""; });
}

/* Remove the bytes for a record (the caller removes the record itself). */
function fsForget(rec) {
  if (rec && rec.id && typeof cloudEnqueueDelete === "function") cloudEnqueueDelete("files", rec.id);
  if (!rec || rec.store === "inline") return Promise.resolve();
  return fsDelete(rec.id).catch(function () { /* already gone */ });
}


/* ── Cloud leg (only when the user connected their OWN project) ──── */

/* Upload a stored file to the user's Supabase Storage bucket. No-ops unless a
   cloud project is configured and signed in — the cloud is never a runtime
   dependency for documenting an exam.

   ── SAME RULES AS A PATIENT RECORD (second full audit, 2026-10-27) ──
   This sent the file itself — a scan, a photograph, a referral PDF — in the
   clear, under a path containing its ORIGINAL FILENAME (often the patient's
   name), as soon as anyone was signed in. Patient records only ever leave the
   device after the clinic's explicit consent and encrypted with the clinic
   key (js/cloud-crypto.js), and the cloud panel promises "the cloud only ever
   stores ciphertext, never a name". Attachments now follow that rule:
   consent and a key are required (phiArmed), the bytes are encrypted with the
   clinic key, and the path is the opaque record id. */
function fsCloudUpload(rec) {
  if (typeof cloudConfigured !== "function" || !cloudConfigured()) {
    return Promise.resolve({ skipped: "cloud-not-configured" });
  }
  var s = (typeof CLOUD !== "undefined" && CLOUD) ? CLOUD.session : null;
  if (!s || !s.access_token) return Promise.resolve({ skipped: "signed-out" });
  if (typeof phiArmed !== "function" || !phiArmed() || typeof phiEncryptBytes !== "function") {
    return Promise.resolve({ skipped: "patient-data-sync-off" });
  }
  if (typeof syncSwitchOn === "function" && !syncSwitchOn("scan_copies")) return Promise.resolve({ skipped: "switched-off" });
  if (!CLOUD.clinicId || typeof cloudObjectPut !== "function") return Promise.resolve({ skipped: "no-clinic" });

  return fsGet(rec.id).then(fsOpenStored).then(function (blob) {
    if (!blob && rec.dataUrl) {
      var safe = fsSafeDataUrl(rec.dataUrl);
      return safe ? fetch(safe).then(function (r) { return r.blob(); }) : null;
    }
    return blob;
  }).then(function (blob) {
    if (!blob) return { skipped: "no-bytes" };
    return fsBlobBytes(blob).then(phiEncryptBytes).then(function (sealed) {
      /* The clinic's own folder (js/cloud-backup.js, migration 012): the
         server lets only that clinic's members in. Until 2026-12-21 this
         posted to a bucket nobody had created, so no scan ever arrived. */
      var path = cloudFilePath(rec.id);
      return cloudObjectPut(CLOUD_FILE_BUCKET, path, sealed).then(function () {
        rec.cloud = "synced";
        rec.cloud_path = CLOUD_FILE_BUCKET + "/" + path;
        rec.cloud_encrypted = true;
        return { ok: true, path: rec.cloud_path };
      });
    });
  }).catch(function (e) { return { error: String((e && e.message) || e) }; });
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    FS_PROFILES: FS_PROFILES, fsProfile: fsProfile,
    fsHumanSize: fsHumanSize, fsIsImage: fsIsImage,
    FS_ALLOWED_TYPES: FS_ALLOWED_TYPES, FS_ALLOWED_EXT: FS_ALLOWED_EXT,
    FS_ABS_MAX: FS_ABS_MAX,
    fsTypeAllowed: fsTypeAllowed, fsSniff: fsSniff,
    fsSafeDataUrl: fsSafeDataUrl, fsSafeThumb: fsSafeThumb, fsResolveUrl: fsResolveUrl,
    fsSealExisting: fsSealExisting, fsUnsealExisting: fsUnsealExisting, fsCloudUpload: fsCloudUpload
  };
}
