/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — CLOUD PHI ENCRYPTION (client-side, zero-knowledge)     */
/*                                                                  */
/* THE GUARDRAIL THIS ENFORCES (CLAUDE.md, non-negotiable):         */
/*   "Never send PII to any third-party service without explicit    */
/*    consent and de-identification."                               */
/*                                                                  */
/* Before this file, cloud sync pushed the WHOLE patient/visit       */
/* object — name, MRN, DOB, phone — into Supabase in the clear.      */
/* Now:                                                             */
/*                                                                  */
/*   1. CONSENT GATE. No patient or visit record leaves the device  */
/*      until the clinic explicitly turns PHI sync on. Default OFF.  */
/*      (cloud-sync.js honours phiConsentGiven() as a hard gate.)    */
/*                                                                  */
/*   2. CLIENT-SIDE ENCRYPTION. When consent is on, the `data` blob  */
/*      is encrypted with AES-GCM-256 before it is sent. The server  */
/*      stores CIPHERTEXT. The key is derived from a clinic          */
/*      passphrase via PBKDF2 and NEVER leaves the device — the      */
/*      cloud is zero-knowledge with respect to PHI.                 */
/*                                                                  */
/* Only `data` is encrypted. The sync-metadata columns (id,          */
/* clinic_id, patient_id, updated_at, deleted) stay in clear — none  */
/* is PII (ids are client-generated random strings) and the sync     */
/* mechanics need them.                                             */
/*                                                                  */
/* ── THREAT MODEL, STATED HONESTLY ────────────────────────────────  */
/* This protects the CLOUD COPY and any exported/synced file: a      */
/* database dump, a leaked backup, or Supabase itself never sees     */
/* plaintext PHI or the key. It does NOT protect against someone     */
/* with physical access to an unlocked device — that is out of scope */
/* for a client-only app and is documented as such. The derived key  */
/* is cached on the device so an all-day clinical tool does not      */
/* demand the passphrase on every reload. Without the record vault   */
/* the local store is plaintext anyway, so the cached key adds no    */
/* exposure; with the vault on, the cached key is sealed by it like  */
/* the records (VAULT_MANAGED_SECRETS in js/vault-secrets.js).       */
/*                                                                  */
/* Same salt derivation on every device in a clinic (passphrase +    */
/* clinic id) means peers converge on the same key with no key       */
/* exchange — a joining device just needs the shared passphrase.     */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

var PHI_CONSENT_KEY = "entopic_cloud_phi_consent";
var PHI_KEY_CACHE   = "entopic_cloud_phi_keyhex";   /* derived key bytes, device-local */
/* Key version 2 (decision 37, 2026-12-24): 600,000 PBKDF2 rounds, as OWASP
   recommends and as the device vault and backup files already use. Version 1
   (150,000) is still derived beside it, only to OPEN what was locked before:
   records carry `kv: 2`, and a file starts with PHI_BYTES_MAGIC_V2. Nothing is
   ever written with a version 1 key again. */
var PHI_PBKDF2_ITERS = 600000;
var PHI_PBKDF2_ITERS_V1 = 150000;
var PHI_KEY_VERSION = 2;
var PHI_KEY_VER_KEY   = "entopic_cloud_phi_keyver";      /* "2" once the cache holds a v2 key */
var PHI_KEY_CACHE_V1  = "entopic_cloud_phi_keyhex_v1";   /* the v1 key, for reading old rows */
var PHI_ENVELOPE_TAG = "entopic-phi-aesgcm256-v1";       /* the envelope format; kv says the key */
var PHI_BYTES_MAGIC_V2 = [0x45, 0x50, 0x4b, 0x32];        /* "EPK2" before the iv of a v2 file */
var PHI_PASSPHRASE_MIN_NEW = 12;                         /* a NEW clinic's passphrase */
var PHI_PASSPHRASE_MIN = 8;                              /* joining a clinic made before */

/* in-memory CryptoKeys, rebuilt from the cached bytes on demand */
var _phiKey = null;
var _phiKeyV1 = null;

function phiHasWebCrypto() {
  return !!(typeof crypto !== "undefined" && crypto.subtle && crypto.getRandomValues);
}

/* ── Consent (C-2): the hard gate on PHI egress ──────────────────── */
/* Consent and the key belong to ONE clinic. They used to belong to the device,
   so a person who left clinic A's account and joined clinic B on the same
   laptop was already "consented", with A's key: B then received records locked
   so that nobody in B could open them. The clinic is now written down with
   the consent; in any other clinic both read as not given. */
var PHI_CLINIC_KEY = "entopic_cloud_phi_clinic";
function phiForThisClinic() {
  var c = "";
  try { c = localStorage.getItem(PHI_CLINIC_KEY) || ""; } catch (e) {}
  var now = (typeof CLOUD !== "undefined" && CLOUD && CLOUD.clinicId) || "";
  return !c || !now || c === now;
}
function phiConsentGiven() {
  try { return localStorage.getItem(PHI_CONSENT_KEY) === "yes" && phiForThisClinic(); }
  catch (e) { return false; }
}
function phiSetConsent(on) {
  try {
    if (on && !phiForThisClinic()) phiClearKey();       /* the other clinic's key */
    if (on) localStorage.setItem(PHI_CONSENT_KEY, "yes");
    else localStorage.removeItem(PHI_CONSENT_KEY);
    /* Revoking leaves the clinic written down, because the key stays cached:
       the marker is what stops that key being used in another clinic. */
    var now = (typeof CLOUD !== "undefined" && CLOUD && CLOUD.clinicId) || "";
    if (on && now) localStorage.setItem(PHI_CLINIC_KEY, now);
  } catch (e) {}
  if (typeof logAudit === "function") {
    logAudit("phi_consent_" + (on ? "granted" : "revoked"),
      "Cloud PHI sync " + (on ? "enabled" : "disabled") + " for this device", {});
  }
}

/* ── byte helpers ── */
function phiBytesToHex(bytes) {
  var out = "";
  for (var i = 0; i < bytes.length; i++) out += ("0" + bytes[i].toString(16)).slice(-2);
  return out;
}
function phiHexToBytes(hex) {
  hex = String(hex || "");
  var a = new Uint8Array(Math.floor(hex.length / 2));
  for (var i = 0; i < a.length; i++) a[i] = parseInt(hex.substr(i * 2, 2), 16);
  return a;
}
function phiB64FromBytes(bytes) {
  var s = "";
  for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return (typeof btoa === "function") ? btoa(s) : Buffer.from(bytes).toString("base64");
}
function phiBytesFromB64(b64) {
  var s = (typeof atob === "function") ? atob(b64) : Buffer.from(b64, "base64").toString("binary");
  var a = new Uint8Array(s.length);
  for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
  return a;
}

/* ── key derivation ──────────────────────────────────────────────
   Salt is derived deterministically from the clinic id, so every device
   in a clinic derives the SAME key from the shared passphrase with no key
   exchange. The clinic id is unique-per-tenant (a server uuid), which is
   exactly what a salt needs to do — stop one clinic's rainbow table helping
   against another. It is not itself secret; the passphrase is. */
function phiDeriveKey(passphrase, clinicId, iters) {
  if (!phiHasWebCrypto()) return Promise.reject(new Error("Web Crypto unavailable"));
  var enc = new TextEncoder();
  var saltStr = "entopic-phi-salt:" + String(clinicId || "no-clinic");
  return crypto.subtle
    .importKey("raw", enc.encode(String(passphrase)), "PBKDF2", false, ["deriveBits", "deriveKey"])
    .then(function (base) {
      return crypto.subtle.deriveKey(
        { name: "PBKDF2", salt: enc.encode(saltStr), iterations: iters || PHI_PBKDF2_ITERS, hash: "SHA-256" },
        base,
        { name: "AES-GCM", length: 256 },
        true,               /* extractable — so we can cache the raw bytes on-device */
        ["encrypt", "decrypt"]
      );
    });
}

/* ── Protecting the cached key itself ─────────────────────────────
   The derived key is cached on the device so an all-day clinical tool does
   not demand the passphrase on every reload. Before the record vault existed
   that cost nothing: the local records were plaintext anyway, so the key was
   no weaker than what it protected.

   That is no longer true. With the vault on, a stolen device gives up NOTHING
   locally — but a key sitting beside it in the clear would still let the thief
   decrypt the CLOUD copy. So when the vault is available the cached key is
   itself stored wrapped by the vault, closing that gap. Falls back to the plain
   hex cache when the vault is off, which is exactly the old behaviour. */
function phiVaultReady() {
  return typeof vaultEnabled === "function" && vaultEnabled() &&
         typeof vaultUnlocked === "function" && vaultUnlocked() &&
         typeof vaultEncryptValue === "function";
}

function phiStoreKeyHex(hex, slot) {
  slot = slot || PHI_KEY_CACHE;
  if (!phiVaultReady()) {
    try { localStorage.setItem(slot, hex); } catch (e) {}
    return Promise.resolve(true);
  }
  return vaultEncryptValue(hex).then(function (env) {
    try { localStorage.setItem(slot, JSON.stringify(env)); } catch (e) {}
    return true;
  }).catch(function () {
    try { localStorage.setItem(slot, hex); } catch (e) {}
    return true;
  });
}

/* Is the cached key a version 2 key? A key cached before decision 37 is a
   version 1 key: it can still OPEN old rows, but this device must not write
   with it, because devices that moved on could not read what it wrote. */
function phiCachedKeyIsCurrent() {
  try { return localStorage.getItem(PHI_KEY_VER_KEY) === String(PHI_KEY_VERSION); } catch (e) { return false; }
}

/* Read the cached key back, transparently handling both shapes. */
function phiReadKeyHex(slot) {
  var raw = "";
  try { raw = localStorage.getItem(slot || PHI_KEY_CACHE) || ""; } catch (e) {}
  if (!raw) return Promise.resolve("");
  if (raw.charAt(0) !== "{") return Promise.resolve(raw);        /* legacy plain hex */
  var env;
  try { env = JSON.parse(raw); } catch (e) { return Promise.resolve(""); }
  if (typeof vaultDecryptValue !== "function" || !phiVaultReady()) return Promise.resolve("");
  return vaultDecryptValue(env).then(function (hex) { return String(hex || ""); })
                               .catch(function () { return ""; });
}

/* Set the clinic passphrase: derive, cache on device, hold in memory. */
/* Both keys are derived and cached: version 2 to write and read, version 1 to
   read rows and files locked before decision 37. The minimum length is 8 here,
   so a device can still join a clinic whose passphrase was set before the
   12-character rule; cloudSetPassphrase asks for 12 for a NEW clinic. */
function phiSetPassphrase(passphrase, clinicId) {
  if (!passphrase || String(passphrase).length < PHI_PASSPHRASE_MIN) {
    return Promise.reject(new Error("Passphrase must be at least " + PHI_PASSPHRASE_MIN + " characters."));
  }
  return Promise.all([
    phiDeriveKey(passphrase, clinicId, PHI_PBKDF2_ITERS),
    phiDeriveKey(passphrase, clinicId, PHI_PBKDF2_ITERS_V1)
  ]).then(function (keys) {
    _phiKey = keys[0]; _phiKeyV1 = keys[1];
    if (clinicId) { try { localStorage.setItem(PHI_CLINIC_KEY, clinicId); } catch (e) {} }
    /* Rows that could not be read with the old key are asked for again. */
    if (typeof cloudCursorReset === "function") cloudCursorReset();
    return Promise.all([crypto.subtle.exportKey("raw", keys[0]), crypto.subtle.exportKey("raw", keys[1])]).then(function (raws) {
      return phiStoreKeyHex(phiBytesToHex(new Uint8Array(raws[0])), PHI_KEY_CACHE).then(function () {
        return phiStoreKeyHex(phiBytesToHex(new Uint8Array(raws[1])), PHI_KEY_CACHE_V1);
      }).then(function () {
        try { localStorage.setItem(PHI_KEY_VER_KEY, String(PHI_KEY_VERSION)); } catch (e) {}
        if (typeof logAudit === "function") logAudit("phi_key_set", "Clinic encryption passphrase set on this device", {});
        return true;
      });
    });
  });
}

/* Rebuild the in-memory key from the device cache, if present. */
function phiLoadKey() {
  if (_phiKey) return Promise.resolve(_phiKey);
  if (!phiHasWebCrypto()) return Promise.resolve(null);
  if (!phiCachedKeyIsCurrent()) return Promise.resolve(null);   /* a v1-only cache writes nothing */
  return phiReadKeyHex().then(function (hex) {
    if (!hex) return null;
    return crypto.subtle
      .importKey("raw", phiHexToBytes(hex), { name: "AES-GCM" }, false, ["encrypt", "decrypt"])
      .then(function (key) {
        _phiKey = key;
        /* Opportunistic upgrade: a key cached before the vault was turned on is
           still lying in the clear. Now that the vault is open, wrap it — and
           WAIT for that write, so we never report the key as ready while a
           plaintext copy is still sitting on disk. */
        var raw = "";
        try { raw = localStorage.getItem(PHI_KEY_CACHE) || ""; } catch (e) {}
        if (raw && raw.charAt(0) !== "{" && phiVaultReady()) {
          return phiStoreKeyHex(hex).then(function () { return key; });
        }
        return key;
      })
      .catch(function () { return null; });
  });
}

/* The version 1 key, for opening what was locked before decision 37. On a
   device set up before then, that is the key in the old cache slot. */
function phiLoadKeyV1() {
  if (_phiKeyV1) return Promise.resolve(_phiKeyV1);
  if (!phiHasWebCrypto()) return Promise.resolve(null);
  var slot = phiCachedKeyIsCurrent() ? PHI_KEY_CACHE_V1 : PHI_KEY_CACHE;
  return phiReadKeyHex(slot).then(function (hex) {
    if (!hex) return null;
    return crypto.subtle.importKey("raw", phiHexToBytes(hex), { name: "AES-GCM" }, false, ["decrypt"])
      .then(function (key) {
        _phiKeyV1 = key;
        /* As for the current key: a copy still in the clear is wrapped once the vault is open. */
        var raw = "";
        try { raw = localStorage.getItem(slot) || ""; } catch (e) {}
        if (raw && raw.charAt(0) !== "{" && phiVaultReady()) return phiStoreKeyHex(hex, slot).then(function () { return key; });
        return key;
      })
      .catch(function () { return null; });
  });
}

/* A device set up before decision 37 holds only a version 1 key. It shows as
   needing the passphrase, and waits, until someone enters it once more. */
function phiNeedsKeyUpgrade() {
  var raw = "";
  try { raw = localStorage.getItem(PHI_KEY_CACHE) || ""; } catch (e) {}
  return !!raw && !_phiKey && !phiCachedKeyIsCurrent();
}

function phiKeyReady() {
  if (!phiForThisClinic()) return false;
  if (_phiKey) return true;
  if (!phiCachedKeyIsCurrent()) return false;
  var raw = "";
  try { raw = localStorage.getItem(PHI_KEY_CACHE) || ""; } catch (e) { return false; }
  if (!raw) return false;
  /* A vault-wrapped key is only usable while the vault is open. Reporting
     "ready" on a locked device would let cloud-sync believe it can push and
     then fail mid-drain; saying not-ready makes it wait quietly instead. */
  if (raw.charAt(0) === "{" && !phiVaultReady()) return false;
  return true;
}

function phiClearKey() {
  _phiKey = null; _phiKeyV1 = null;
  try { localStorage.removeItem(PHI_KEY_CACHE); localStorage.removeItem(PHI_KEY_CACHE_V1); localStorage.removeItem(PHI_KEY_VER_KEY); } catch (e) {}
}

/* Is cloud PHI sync fully armed (consent + a usable key)? cloud-sync.js
   will not push a single record unless this is true. */
function phiArmed() {
  return phiConsentGiven() && phiKeyReady() && phiHasWebCrypto();
}

/* ── encrypt / decrypt one `data` object ─────────────────────────── */
function phiIsEnvelope(x) {
  return !!(x && typeof x === "object" && x.__phi === PHI_ENVELOPE_TAG && x.iv && x.ct);
}

function phiEncrypt(obj) {
  return phiLoadKey().then(function (key) {
    if (!key) throw new Error("No encryption key on this device.");
    var iv = new Uint8Array(12);
    crypto.getRandomValues(iv);
    var enc = new TextEncoder();
    var plaintext = enc.encode(JSON.stringify(obj));
    return crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, key, plaintext).then(function (ct) {
      return { __phi: PHI_ENVELOPE_TAG, kv: PHI_KEY_VERSION, iv: phiBytesToHex(iv), ct: phiB64FromBytes(new Uint8Array(ct)) };
    });
  });
}

function phiDecrypt(envelope) {
  if (!phiIsEnvelope(envelope)) return Promise.resolve(envelope); /* already plaintext */
  /* No kv: locked before decision 37, with the version 1 key. */
  var load = (envelope.kv === PHI_KEY_VERSION) ? phiLoadKey : phiLoadKeyV1;
  return load().then(function (key) {
    if (!key) throw new Error("No decryption key on this device.");
    var iv = phiHexToBytes(envelope.iv);
    var ct = phiBytesFromB64(envelope.ct);
    return crypto.subtle.decrypt({ name: "AES-GCM", iv: iv }, key, ct).then(function (pt) {
      return JSON.parse(new TextDecoder().decode(pt));
    });
  });
}

/* Bytes (an attachment) under the same clinic key: iv (12 bytes) followed by
   the AES-GCM ciphertext, as one Uint8Array ready to upload. */
function phiEncryptBytes(buf) {
  return phiLoadKey().then(function (key) {
    if (!key) throw new Error("No encryption key on this device.");
    var iv = new Uint8Array(12);
    crypto.getRandomValues(iv);
    return crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, key, buf).then(function (ct) {
      var m = PHI_BYTES_MAGIC_V2.length;
      var out = new Uint8Array(m + 12 + ct.byteLength);
      out.set(PHI_BYTES_MAGIC_V2, 0); out.set(iv, m); out.set(new Uint8Array(ct), m + 12);
      return out;
    });
  });
}

/* …and back. Rejects on a wrong key or altered bytes (AES-GCM checks both). */
/* A version 2 file starts with "EPK2"; a file made before decision 37 starts
   with its iv. A v1 iv that happens to begin with those four bytes (one in
   four billion) still opens: a failed version 2 attempt falls back to v1. */
function phiDecryptBytes(buf) {
  var b = new Uint8Array(buf);
  var m = PHI_BYTES_MAGIC_V2.length;
  var v2 = b.length >= m && PHI_BYTES_MAGIC_V2.every(function (x, i) { return b[i] === x; });
  function open(load, off) {
    return load().then(function (key) {
      if (!key) throw new Error("No decryption key on this device.");
      if (b.length < off + 29) throw new Error("This file is too short to be an Entopic file.");
      return crypto.subtle.decrypt({ name: "AES-GCM", iv: b.slice(off, off + 12) }, key, b.slice(off + 12));
    });
  }
  if (!v2) return open(phiLoadKeyV1, 0);
  return open(phiLoadKey, m).catch(function (err) {
    return open(phiLoadKeyV1, 0).catch(function () { throw err; });
  });
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    phiEncryptBytes: phiEncryptBytes, phiDecryptBytes: phiDecryptBytes,
    phiConsentGiven: phiConsentGiven, phiSetConsent: phiSetConsent,
    phiSetPassphrase: phiSetPassphrase, phiKeyReady: phiKeyReady,
    phiArmed: phiArmed, phiEncrypt: phiEncrypt, phiDecrypt: phiDecrypt,
    phiIsEnvelope: phiIsEnvelope, phiClearKey: phiClearKey,
    phiNeedsKeyUpgrade: phiNeedsKeyUpgrade
  };
}
