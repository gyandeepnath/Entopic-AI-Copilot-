/* ═══════════════════════════════════════════════════════════════ */
/* CREDENTIALS MUST BE PORTABLE BETWEEN BROWSERS                    */
/*                                                                  */
/* Promoted from tools/stress/crypto.js (V2), which found this:      */
/*                                                                  */
/* Verification always re-hashed with the strongest algorithm the    */
/* CURRENT browser offered. An account created on a device without   */
/* WebCrypto is stored under `fallback-v1`; open the same records in */
/* Chrome and verification used PBKDF2, the digests could not match, */
/* and the clinician was locked out of their own patient records     */
/* while typing the correct password.                                */
/*                                                                  */
/* The fix has to satisfy BOTH directions at once, which is why      */
/* both are pinned here:                                             */
/*   · a weak stored hash must still verify on a strong browser      */
/*     (portability), and                                            */
/*   · a weak hash must NEVER satisfy a strong stored credential     */
/*     (suppressing WebCrypto must not become a downgrade attack).   */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.resolve(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");

/* `webcrypto: false` presents the module with the browser an old or
   locked-down device gives it. Everything else is identical. */
function ctx(opts) {
  opts = opts || {};
  const store = {};
  const c = {
    console: { log() {}, warn() {}, error() {} },
    JSON, Math, String, Number, Array, Object, Date, RegExp,
    parseInt, parseFloat, isNaN, isFinite, Promise, Error,
    Uint8Array, TextEncoder, TextDecoder,
    module: { exports: {} },
    localStorage: {
      getItem: (k) => (Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: (k) => { delete store[k]; }
    },
    logAudit: () => {}
  };
  if (opts.webcrypto !== false) c.crypto = globalThis.crypto;
  vm.createContext(c);
  for (const f of (opts.files || ["js/auth-crypto.js"])) {
    vm.runInContext(read(f), c, { filename: f });
  }
  c.run = (e) => vm.runInContext(e, c);
  return c;
}

test("a browser WITH WebCrypto stores a real PBKDF2 credential", async () => {
  const c = ctx();
  assert.strictEqual(c.run("authHasWebCrypto()"), true, "sanity: WebCrypto present");
  const cred = await c.run(`authMakeCredentials("pw")`);
  assert.strictEqual(cred.pw_algo, "pbkdf2-sha256-v2");
});

test("a browser WITHOUT WebCrypto stores a fallback credential", async () => {
  const c = ctx({ webcrypto: false });
  assert.strictEqual(c.run("authHasWebCrypto()"), false, "sanity: WebCrypto absent");
  const cred = await c.run(`authMakeCredentials("pw")`);
  assert.strictEqual(cred.pw_algo, "fallback-v1");
});

test("an account created WITHOUT WebCrypto still opens WITH it", async () => {
  /* THE DEFECT. A correct password used to be rejected here, permanently
     locking the clinician out of their own records. */
  const weak = ctx({ webcrypto: false });
  const cred = await weak.run(`authMakeCredentials("portable-pass")`);
  assert.strictEqual(cred.pw_algo, "fallback-v1", "sanity: stored under the fallback");

  const strong = ctx();
  strong.__u = JSON.parse(JSON.stringify(cred));
  const res = await strong.run(`authVerifyUser(__u, "portable-pass")`);
  assert.strictEqual(res.ok, true,
    "a correct password was rejected because the browser is now stronger");
});

test("opening a fallback account on a capable browser UPGRADES it to PBKDF2", async () => {
  const weak = ctx({ webcrypto: false });
  const cred = await weak.run(`authMakeCredentials("upgrade-me")`);
  const strong = ctx();
  strong.__u = JSON.parse(JSON.stringify(cred));
  const res = await strong.run(`authVerifyUser(__u, "upgrade-me")`);

  assert.strictEqual(res.ok, true);
  assert.strictEqual(res.migrated, true, "the caller must be told to persist the upgrade");
  assert.strictEqual(strong.run("__u.pw_algo"), "pbkdf2-sha256-v2",
    "the record must be re-hashed, not left weak");
  assert.notStrictEqual(strong.run("__u.pw_hash"), cred.pw_hash,
    "the record claims PBKDF2 but still holds the fallback digest");
  /* And it must still verify after the upgrade. */
  const again = await strong.run(`authVerifyUser(__u, "upgrade-me")`);
  assert.strictEqual(again.ok, true, "the upgrade locked the account out of itself");
  const wrong = await strong.run(`authVerifyUser(__u, "upgrade-m")`);
  assert.strictEqual(wrong.ok, false, "after the upgrade a wrong password was accepted");
});

test("suppressing WebCrypto does NOT downgrade a PBKDF2 credential", async () => {
  /* The security direction. An attacker who can disable WebCrypto must not get
     the cheap fallback hash accepted against a strong stored credential. */
  const strong = ctx();
  const cred = await strong.run(`authMakeCredentials("downgrade-me")`);
  assert.strictEqual(cred.pw_algo, "pbkdf2-sha256-v2", "sanity");

  const weak = ctx({ webcrypto: false });
  weak.__u = JSON.parse(JSON.stringify(cred));
  const res = await weak.run(`authVerifyUser(__u, "downgrade-me")`);
  assert.strictEqual(res.ok, false,
    "a weak hash satisfied a strong stored credential — that is a downgrade attack");
});

test("a credential with no pw_algo is judged by the shape of its hash", async () => {
  /* Records written before pw_algo existed must not be sent down the wrong
     comparison. 64 hex = PBKDF2; a leading "w" = the fallback; otherwise
     assume the strong path, because guessing "fallback" would send a real
     credential down the weak comparison. */
  const c = ctx();
  assert.strictEqual(c.run(`authCredentialAlgo({ pw_hash: "${"a".repeat(64)}" })`),
    "pbkdf2-sha256-v1");
  assert.strictEqual(c.run(`authCredentialAlgo({ pw_hash: "wabc123" })`), "fallback-v1");
  assert.strictEqual(c.run(`authCredentialAlgo({ pw_hash: "" })`), "pbkdf2-sha256-v1");
  assert.strictEqual(c.run(`authCredentialAlgo({ pw_algo: "fallback-v1", pw_hash: "x" })`),
    "fallback-v1", "an explicit pw_algo wins over the shape guess");
});

test("a legacy no-algo PBKDF2 record still verifies", async () => {
  /* Everything written before pw_algo existed was v1 (120,000 iterations). */
  const c = ctx();
  const h = await c.run(`authHashPassword("legacy-noalgo", "salt-legacy", "pbkdf2-sha256-v1")`);
  c.__u = { pw_salt: "salt-legacy", pw_hash: h.hash };        /* no pw_algo at all */
  const res = await c.run(`authVerifyUser(__u, "legacy-noalgo")`);
  assert.strictEqual(res.ok, true, "a record predating pw_algo was locked out");
});

test("a v1 credential (120,000 iterations) verifies, then is re-hashed at the current strength", async () => {
  const c = ctx();
  const h = await c.run(`authHashPassword("old-account", "salt-v1", "pbkdf2-sha256-v1")`);
  c.__u = { pw_salt: "salt-v1", pw_hash: h.hash, pw_algo: "pbkdf2-sha256-v1" };
  const res = await c.run(`authVerifyUser(__u, "old-account")`);
  assert.strictEqual(res.ok, true, "raising the strength must not lock existing accounts out");
  assert.strictEqual(res.migrated, true, "the caller is told to persist the stronger hash");
  assert.strictEqual(c.run("__u.pw_algo"), "pbkdf2-sha256-v2");
  assert.strictEqual(c.run("AUTH_ITERS_BY_ALGO['pbkdf2-sha256-v2']"), 600000);
  const again = await c.run(`authVerifyUser(__u, "old-account")`);
  assert.strictEqual(again.ok, true);
  assert.strictEqual((await c.run(`authVerifyUser(__u, "old-accoun")`)).ok, false);
});

/* The real published default is deliberately not written in the repository.
   These tests swap in a test-only default by its hash; the real constant is
   pinned separately below so a typo in it cannot lock the founder out. */
const TEST_DEFAULT = "test-only-default-1";
function withTestDefault(c) {
  c.run(`ADMIN_PASS_HASH_DEFAULT = adminHash(${JSON.stringify(TEST_DEFAULT)});`);
  return c;
}

test("the default admin password stays flagged after its first use, until it is changed", async () => {
  /* The warning used to switch itself off at the first sign-in, because the
     default was stored as an ordinary PBKDF2 credential. */
  const c = withTestDefault(ctx({ files: ["js/auth-crypto.js", "js/roles.js"] }));
  /* A device that kept the default from an older version (v1.12.0 no longer
     accepts it where no admin credential exists). */
  await c.run(`adminSetPassword("${TEST_DEFAULT}", { isDefault: true, quiet: true })`);
  assert.strictEqual(await c.run(`adminVerify("entopic-admin", "${TEST_DEFAULT}")`), true);
  assert.strictEqual(c.run("adminUsingLegacyCredential()"), true, "still the published default");
  assert.strictEqual(await c.run(`adminVerify("entopic-admin", "${TEST_DEFAULT}")`), true);
  assert.strictEqual(c.run("adminUsingLegacyCredential()"), true, "and after a second sign-in");
  await assert.rejects(c.run(`adminSetPassword("${TEST_DEFAULT}")`), /published default/);
  await c.run(`adminSetPassword("a-real-new-password")`);
  assert.strictEqual(c.run("adminUsingLegacyCredential()"), false);
  assert.strictEqual(await c.run(`adminVerify("entopic-admin", "a-real-new-password")`), true);
});

test("the admin credential is verified under its own stored algorithm too", async () => {
  /* roles.js kept the same defect: adminSetPassword records `algo` and
     adminVerify ignored it, so an admin credential created without WebCrypto
     could never be verified on a browser with it. */
  const roles = read("js/roles.js");
  assert.match(roles, /authHashPasswordAs\(/,
    "adminVerify must hash under the credential's stored algorithm");
  assert.ok(!/return authHashPassword\(password, cred\.salt\)/.test(roles),
    "adminVerify is still re-hashing with the strongest available algorithm");
});

test("the published default no longer opens the panel where no admin password exists (v1.12.0)", async () => {
  /* Its djb2 hash is public and 32 bits, so a look-alike string opened the
     Admin panel on any device with accounts and no admin password, and the
     forced change then let that person lock the real admin out. */
  assert.match(read("js/roles.js"), /var ADMIN_PASS_HASH_DEFAULT = "h11mpz38";/,
    "the hash of the published default must not change (it is still refused by name)");
  const c = withTestDefault(ctx({ files: ["js/auth-crypto.js", "js/roles.js"] }));
  assert.strictEqual(await c.run(`adminVerify("entopic-admin", "${TEST_DEFAULT}")`), false);
  assert.strictEqual(c.run("adminStoredCred()"), null, "and nothing was stored");
});

test("a legacy admin password the admin chose on an older version still opens the panel, once upgraded", async () => {
  const c = withTestDefault(ctx({ files: ["js/auth-crypto.js", "js/roles.js"] }));
  c.run(`localStorage.setItem("entopic_adminhash", adminHash("my-old-chosen-pass"))`);
  assert.strictEqual(await c.run(`adminVerify("entopic-admin", "my-old-chosen-pass")`), true);
  assert.strictEqual(await c.run(`adminVerify("entopic-admin", "wrong")`), false);
  assert.strictEqual(await c.run(`adminVerify("someone-else", "my-old-chosen-pass")`), false,
    "the username must be checked too");
  assert.ok(c.run("adminStoredCred()"), "upgraded to a PBKDF2 credential");
});
