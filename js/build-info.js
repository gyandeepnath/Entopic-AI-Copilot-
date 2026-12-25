/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — BUILD IDENTITY                                        */
/*                                                                  */
/* WHY THIS EXISTS                                                  */
/*                                                                  */
/* Entopic ships as static files that a clinic loads and then runs  */
/* offline for days. There is no server to ask "which version is    */
/* this clinic on?" — the answer lives only on their device. Until  */
/* this file, the answer did not exist at all: nothing in the app   */
/* recorded which build it was, KB_VERSION was referenced in two    */
/* places and defined in none, and a support call began with an     */
/* unanswerable question.                                           */
/*                                                                  */
/* For a nationally deployed client-side app that is the single     */
/* most important operational fact. Every other diagnosis depends   */
/* on it: whether a clinic has the fix, whether two clinics         */
/* disagreeing are even running the same logic, whether a rollback  */
/* actually reached anyone.                                         */
/*                                                                  */
/* HOW IT IS MAINTAINED                                             */
/*                                                                  */
/* There is no build step (deliberately — it keeps the app openable */
/* from a file:// URL on a clinic laptop), so these values are      */
/* committed by hand and checked by CI:                             */
/*                                                                  */
/*   - APP_VERSION must change whenever js/ or index.html changes   */
/*   - KB_VERSION must change whenever knowledge/ changes           */
/*                                                                  */
/* Both are semver. KB_VERSION is separate because the knowledge    */
/* base can be updated independently of the application, and a      */
/* clinician needs to know which KB their sign-offs were made       */
/* against (see js/kb-signoffs.js).                                 */
/*                                                                  */
/* BUILD_COMMIT is filled in by the release process. It stays       */
/* "dev" in a working tree, which is itself useful information: a   */
/* clinic reporting "dev" is running an unreleased build.           */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

/* 1.5.0 / 1.3.1 (2026-08-01) stood unchanged through two full audits' worth of
   fixes, because CI enforces the bump only on pull requests and none were
   opened — so a clinic on August's build and one on today's reported the same
   version. Bumped 2026-10-27: 1.6.0 for the app; KB 1.4.0 for the engine-
   failure red-flag rules added to knowledge/red-flags.js on 2026-09-24 (no
   condition content changed, so no sign-off goes stale — staleness follows
   each condition's content fingerprint, not this number).
   1.7.0 / KB 1.4.1 (2026-10-27, engine audit): the differential changes for the
   same findings — exclusions demote instead of delete, the second-problem rule,
   gated conditions never cut. KB 1.4.1 for new rows in
   knowledge/clinical-thresholds.js only; no condition content changed.
   1.7.1 / KB 1.5.0 (2026-12-14): GCA age floor 50 (new age_over_50 token,
   used only by the two GCA entries). Condition content changed for those two
   entries, so their sign-offs go stale and need re-signing.
   1.7.2 / KB 1.6.0 (2026-12-14): older_age removed from the contradictions of
   Central Serous Chorioretinopathy (Chronic) and Corneal Hydrops (Acute); those
   two sign-offs go stale.
   1.7.3 / KB 1.7.0 (2026-12-14): thin definitions fixed for Traumatic Iritis,
   Diabetic Retinopathy, HZO (Corneal), Lens-induced Uveitis, Microbial
   Keratitis and Corneal Ulcer; new lid finding "Zoster rash (forehead / V1
   dermatome)". Those six sign-offs go stale.
   1.7.4 / KB 1.8.0 (2026-12-14): three look-alike pairs separated by new exam
   findings ("Punctal stenosis (narrowed / closed punctum)", "Iris hypoplasia
   (aniridia)", "Anterior polar opacity"), each now required by Punctal
   Stenosis, Aniridia and Anterior Polar Cataract. Those three sign-offs go
   stale.
   1.7.5 / KB 1.8.0 (2026-12-14): a condition with a recorded finding against
   it adds no second automatic urgent banner when a higher-scoring urgent
   condition already has one (keratitis banners on angle closure). Engine
   only; no knowledge-base change.
   1.7.5 / KB 1.9.0 (2026-12-14): thin definitions, second round: Herpetic
   Anterior Uveitis needs pain + photophobia; Posterior Uveitis needs vitreous
   cells; CRVO needs dilated tortuous veins + flame haemorrhages; Corneal Edema
   needs the corneal oedema finding. Acute Angle Closure Crisis kept on severe
   pain alone. Those four sign-offs go stale.
   1.7.5 / KB 1.13.0 (2026-12-14): AI review of the changed entries (Claude,
   not a clinical sign-off): dead exam tokens replaced in HZO, Lens-induced
   Uveitis, Microbial Keratitis, Corneal Ulcer and Corneal Edema; unilateral
   disc edema counts for both AION entries; DR counts hard exudates and cotton
   wool spots; Aniridia drops older age and redness as contradictions; Chronic
   CSC no longer requires stress; Punctal Stenosis duplicate removed. Those
   eleven sign-offs go stale.
   1.7.6 / KB 1.14.0 (2026-12-14): new exam findings for keratic precipitates
   (fine, stellate, mutton-fat), active focal retinochoroiditis and a
   chorioretinal scar; both disc edema findings also record disc_edema.
   Stellate KPs moved from Herpetic Anterior Uveitis to Fuchs Heterochromic
   Uveitis (SUN 2021); Toxoplasma Retinochoroiditis counts the lesion and the
   scar; both AION entries go back to the general disc_edema token. Those six
   sign-offs go stale.
   1.7.6 / KB 1.15.0 (2026-12-14): Fuchs Heterochromic Uveitis requires AC
   cells (heterochromia, iris atrophy supportive; stellate KPs a test), per SUN
   2021, instead of blur + chronic irritation. "Iris atrophy" and "Posterior
   synechiae" no longer record a past episode. Panuveitis's dead exam test
   replaced with the retinochoroiditis finding. Those two sign-offs go stale.
   1.7.7 / KB 1.15.0 (2026-12-14): an admin sign-in with the published default
   password now opens a required "Set a new admin password" step (no Cancel;
   save your own password or sign out) instead of a dismissable alert. The
   default password is no longer printed anywhere in the repo.
   1.7.7 / KB 1.16.0 (2026-12-14): Panuveitis is no longer flagged urgent, by
   the founder's decision; it moves from the urgent route to the anterior route
   with the other uveitis entries. Its sign-off goes stale.
   1.7.7 / KB 1.18.0 (2026-12-15): age groups proposed for the 17
     conditions that required young_age; two new groups (under 40, any age);
     newer age tokens counted as demographics. All NEEDS_CLINICAL_REVIEW.
   1.7.7 / KB 1.19.0 (2026-12-15): clinic expansion, 394 -> 818 conditions.
     424 new entries across 13 subspecialty batches, each with a PubMed
     source and all NEEDS_CLINICAL_REVIEW; about 260 new exam findings and
     90 new symptom and history chips. No existing condition loses its
     top-3 place or an alert on its own presentation.
   1.7.7 / KB 1.19.1 (2026-12-15): every condition entered through the
     app's own inputs reaches the top 3. Onset "Recurrent" now records a
     recurrent history (needed by 8 conditions, read by 62); two new exam
     findings for Conjunctival Lymphoma and Sclerochoroidal Calcification.
   1.7.7 / KB 1.17.0 (2026-12-15): four objective tests were spelled
   differently from the exam finding that records them, so recording the sign
   changed nothing. Allergic Conjunctivitis now takes "Papillae", evaporative
   dry eye (MGD) "Meibum quality poor — thick/paste", Chalazion "Meibomian
   gland plugging" and Bullous Keratopathy "Bullae / blisters". Those four
   sign-offs go stale.
   1.8.0 / KB 1.19.1 (2026-12-15): academic and student sections rebuilt for
     cohorts. Classes move set work out to students' own devices as a class
     file and bring progress back as report files, with a gradebook and CSV;
     a syllabus arranges the KB as nine modules in Core, Red flags and
     Extended stages; the Teaching tab moved out of app.js. No KB change.
   1.10.0 / KB 1.19.1 (2026-12-15): online classes. With the department's
     Supabase project connected, a tutor puts a class online; students join
     with a 12-character code, new work reaches them without a file, progress
     fills the gradebook live, and logbook claims are signed off by the tutor
     or a co-tutor at another site, checked and stamped by the server
     (db/migrations/007_education.sql). Students never become clinic members.
     Class files keep working offline. No KB change.
   1.11.0 / KB 1.19.1 (2026-12-15): Entopic's own server is built in, so
     people sign in without typing a server address or key. A practice can
     still use its own project or take a device fully offline, and patient
     records still need sign-in, consent and the clinic passphrase before
     anything leaves the device. No KB change.
   1.11.1 / KB 1.19.1 (2026-12-16): Sign In and Create Account now say
     "Signing in…" / "Creating account…" at once and ignore repeat taps
     while the password check runs. No KB change.
   1.11.2 / KB 1.19.1 (2026-12-16): the version is shown on the sign-in
     screen and beside the logo, and the sign-in screen has its own
     Admin sign-in button. No KB change.
   1.11.3 / KB 1.19.1 (2026-12-16): the admin password comes with a recovery
     code, and Admin sign-in has "Forgot admin password?". No KB change.
   1.11.4 / KB 1.19.1 (2026-12-16): on a fresh device the first Admin
     sign-in sets the admin password instead of using the default.
   1.11.4 / KB 1.19.2 (2026-12-16): the founder's sign-offs committed in
     knowledge/verified.js (817 conditions). Review flags only.
   1.12.0 / KB 1.19.2 (2026-12-16): ready to hand out. The web link installs
     as an app and works offline after the first visit (manifest.webmanifest,
     sw.js); the published default admin password no longer opens the Admin
     panel on a device that has no admin password.
   1.13.0 / KB 1.19.2 (2026-12-18): easy to try with nobody showing how. A
     device with no accounts opens on a short intro with "Look around first"
     (a guest session whose exams are practice records); new accounts get
     three first steps for their role; open tabs offer a reload when a new
     version is published; invite links for colleagues, classes and clinics;
     a practice dashboard (who is due back, unfinished exams, urgent cases,
     referrals, weekly volume); problem reports, crash notes and anonymous
     daily counts reach Entopic's server (db/migrations/008). No KB change.
   1.14.0 / KB 1.19.2 (2026-12-18): a new device opens on an introduction
     page (who Entopic is for, how it works, what is inside, how to install,
     questions people ask) instead of the sign-up form; an "i" beside each
     part opens a help panel, and Help lists every topic; text follows the
     screen size and each person can choose a text size; the first admin
     password is asked for twice; the backup warning waits until there are
     real records; the service worker revalidates every file so a release
     never runs old scripts beside a new page. No KB change.
   1.14.1 / KB 1.19.2 (2026-12-21): integration audit before the founder adds
     the server keys and Google sign-in. Class and clinic invite links are no
     longer swallowed by the Google return check; the founder's ordinary
     Google sign-in is an ordinary account; Google returns to the app folder
     with or without index.html; the voice functions are called with the
     public key, so an expired sign-in cannot switch Sarvam or AI sorting
     off; an expired sign-in is renewed with the public key; the Sarvam level
     meter is made inside the Voice tap and set aside if it hears only
     silence. No KB change.
   1.14.2 / KB 1.19.2 (2026-12-21): the complaint step crashed desktop
     Chromium (the on-device speech check, called on every draw); it is now
     asked only on Android when a dictation starts. Typed complaints read
     reduced vision, haloes, nausea and vomiting, and stringy discharge as
     mucus rather than pus. Browser checks run on GitHub. Token registry
     regenerated; no condition changed.
   1.14.3 / KB 1.19.2 (2026-12-21): the leukocoria alert gives the referral
     timeframe the founder confirmed (within 2 weeks, phone the eye unit) and
     the wider differential. No KB change.
   1.15.0 / KB 1.19.2 (2026-12-21): Arial throughout with no web fonts to
     load, a legible type scale, two complementary muted colours and one bold
     one, and a Continue with Google button that is always shown. No KB change.
   1.16.0 / KB 1.19.2 (2026-12-21): only what the clinician chose or wrote is
     printed as a diagnosis, on every document; choices and plan items can be
     added, worded, deleted and put back; a next-visit summary on the chart
     and at the start of a follow-up. Two stored visit fields added (dx_items,
     dx_removed). No KB change.
   1.17.0 / KB 1.19.2 (2026-12-21): the step list and every exam page show what
     was examined, part by part and eye by eye, counting only what the
     clinician did; prefilled words are dashed until confirmed; numbered
     titles, banded headings and framed key boxes. No KB change.
   1.17.1 / KB 1.19.3 (2026-12-21): the founder flagged eight clinic-expansion
     conditions urgent (eyelid SCC, eyelid Merkel cell carcinoma, eyelid and
     conjunctival Kaposi sarcoma, lacrimal sac tumour, PCV, RAP, myopic CNV),
     like eyelid BCC and wet AMD. Their sign-offs were cleared for re-signing.
   1.17.2 (2026-12-21): the open page's exam marks follow voice typing; the
   step list shows a result and what is missing on separate lines; boxes that
   only hold a starting value (a method) are dashed too. No change to the
   engine or the knowledge base.
   1.17.3 / KB 1.19.3 (2026-12-21): a page and scripts from two releases are
     noticed as the app opens and the page is fetched again; a letter states an
     urgency only when one was chosen; a visit without a refraction can be
     completed, and one left open on an earlier day completed from the chart.
     No KB change.
   1.17.4 (2026-12-21): the step list names the eye beside each value ("OD 6/9,
   OS 6/18"), a not-assessed reason has its own line, and refraction boxes line
   up under their headings. No KB change.
   1.17.5 / KB 1.19.3 (2026-12-21): a part of the app that does not arrive is
     fetched again and otherwise said in red (one load came up without the
     retina conditions, silently); a save survives the page closing at once.
     No KB change.
   1.17.6 (2026-12-21): on a phone the exam header keeps the patient's name and
   the way home on the screen; Normal and Not assessed stand under the step's
   title there. No KB change.
   1.18.0 (2026-12-21): new start page with live demos, new sign-in and home
     look, app icon and share picture. No KB change.
   1.18.1 (2026-12-21): the step list shows the whole of what a part-done step
     still needs; refraction boxes no longer touch. No KB change.
   1.18.2 (2026-12-21): in the step list a reminder is an outlined "!"; solid
     red is kept for urgent alerts. No KB change.
   1.18.3 (2026-12-22): history that was only ticked is printed on every
   document and in the chart; an allergy entered after a dictation is too; a
   visitor's finished practice exam stays in their list, and a visitor sees
   and downloads no patient saved on the device. No KB change.
   1.19.0 (2026-12-22): daily encrypted backup files and scans on the server,
   restore from the app, five Admin switches, and reports a clinic agrees to
   share with Entopic's owner; creating a clinic online works. No change to
   the engine or the knowledge base.
   1.19.1 (2026-12-22): the step list keeps the current step in view, and names
   what was copied from the last visit. No KB change.
   1.19.2 (2026-12-22): every screen opens at its top; sign-in, Create
     account and home tidied; the start page opens a practice patient. No KB change.
   1.19.3 (2026-12-22): a visitor without an account cannot restore a backup
   over the records on the device. No KB change.
   1.19.4 (2026-12-22): one patient's suggestions never show beside the next
   patient; the side panel names findings in words. No KB change.
   1.19.5 (2026-12-22): the start page keeps a reader's place while the app
     loads; its demos leave no trace in an open exam. No KB change.
   1.19.6 (2026-12-22): a diagnosis or plan item typed but not added is kept.
   No KB change.
   1.19.7 (2026-12-22): the full record and the view of a past visit show every
   field recorded, and no finding nobody made. No KB change.
   1.19.8 (2026-12-22): the full record is one page instead of a box that
   scrolls inside the page, and a visit holding only copied history says so.
   No KB change.
   1.19.9 / KB 1.19.3 (2026-12-22): a spoken history no longer files a medicine
     as an allergy ("taking metformin for sugar, no allergies" put metformin
     under Allergies), in English, Hindi, Bengali and Assamese; a medicine for
     sugar ticks diabetes; Hindi and Bengali "taking" said last goes with the
     medicine. No KB change.
   1.19.10 (2026-12-22): on a phone the box for writing a diagnosis takes the full
   width. No KB change.
   1.19.11 (2026-12-22): an archived visit keeps the clinician's diagnosis and
   Entopic's suggestion apart. No KB change.
   1.19.12 (2026-12-22): backups, scans and the switches are on for the live
   server; a switch reaches a signed-out device within the hour. No KB change.
   1.19.13 (2026-12-22): the first save of a new exam no longer says another
   window saved it when only one is open. No KB change.
   1.19.14 (2026-12-22): the reminder to dilate a diabetic patient stays until a
   dilated look, or a photograph or macular OCT of both eyes. No KB change.
   1.19.15 (2026-12-22): internal documents moved to a private repository; the
     website serves the app and its guides only. No KB change.
   1.19.16 (2026-12-22): the chart counts days on the calendar, so a visit late
   yesterday no longer reads "today". No KB change.
   1.19.17 / KB 1.19.4 (2026-12-22): founder decision 4: vitreous haemorrhage raises
     its own urgent alert, like sudden vision loss, so neither sign's early
     warning depends on how many conditions list it; both are listed again in
     13 clinic-expansion conditions where clinically true. The partial-match
     limit for condition-named banners stays at 5.
   1.19.18 / KB 1.19.5 (2026-12-22): founder decision: Chorioretinal Coloboma needs a
     recorded coloboma (a new Choroid finding) instead of any field defect, so
     ordinary glaucoma findings no longer list it second.
   1.19.19 (2026-12-22): founder decision: the slit-lamp, pupil, motility, fundus
     and Amsler boxes start empty instead of holding normal words. "✓ Normal"
     writes them all in one tap and Undo empties them again. Visits saved
     before this keep their words and their marks. No KB change.
   1.19.20 (2026-12-22): founder decision: an OCT no longer clears the reminder
     to dilate a diabetic patient. No KB change.
   1.19.21 (2026-12-22): founder decision: "✓ Normal" no longer writes 6/6,
     15 mmHg or a cup:disc of 0.3, which nobody had measured. Acuity and
     pressure have no such button now; the fundus one writes the words and
     leaves C/D to be entered. Saved visits keep their numbers, marked as
     not measured. No KB change.
   1.19.22 / KB 1.19.6 (2026-12-22): founder decision 6: every clinic-expansion
     condition carries a validated default ICD-10-CM code (424 added, 6 older
     codes corrected). A code from the ICD map is now confirmed separately
     from the sign-off on its condition, so the founder's sign-offs all hold
     and each new code shows as provisional until he confirms it.
   1.19.23 / KB 1.19.7 (2026-12-22): metastasis codes follow the ICD-10-CM Table of
     Neoplasms: choroidal and orbital metastasis C79.49, orbital metastatic
     neuroblastoma C79.51 (bone). All provisional. */
var APP_VERSION = "1.19.112";
var KB_VERSION = "1.19.44";
var BUILD_COMMIT = "dev";
var BUILD_DATE = "2026-12-15";

/* ONE knowledge-base version. knowledge/loader.js kept its own KB_META.version
   ("1.1.0", July) that nothing bumped, while KB_VERSION here moved on. The
   engine stamps KB_META.version into every visit's provenance, so every visit
   since July claimed KB 1.1.0 and a replay could never show that the KB had
   changed; and the cloud-update check compared a published bundle against
   1.1.0, so an OLDER bundle numbered 1.2.0 would have replaced this newer one
   (second full audit, 2026-10-27). KB_VERSION — the number CI makes us bump —
   is now the one in force, unless a cloud update has replaced the bundled KB. */
if (typeof KB_META !== "undefined" && KB_META && KB_META.source === "bundled") {
  KB_META.version = KB_VERSION;
  KB_META.date = BUILD_DATE;
}

/* One string for a support call, a bug report, or an error banner.
   Deliberately contains no patient data and no device identifier — it is
   safe to read aloud over the phone or paste into an e-mail. */
function buildLabel() {
  return "Entopic " + APP_VERSION + " · KB " + KB_VERSION +
         " · " + BUILD_COMMIT + " · " + BUILD_DATE;
}

/* Shows the version on the sign-in screen and beside the logo after sign-in,
   so anyone can tell which build they are on without opening the Admin tab. */
function buildShowVersion() {
  if (typeof document === "undefined" || !document.getElementById) return;
  var text = "Version " + APP_VERSION + " \u00b7 Knowledge base " + KB_VERSION;
  var a = document.getElementById("loginVersion");
  if (a) a.textContent = text;
  var b = document.getElementById("homeVersion");
  if (b) { b.textContent = "v" + APP_VERSION; b.title = text; }
}
if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", buildShowVersion);
  else buildShowVersion();
}

/* ── Offline + install from the web link (v1.12.0) ───────────────
   Registers sw.js when the app is served over https (or localhost), so the
   hosted link keeps working offline after the first visit and can be added
   to a phone's home screen or installed on a computer. Opened from a folder
   (file://) there is nothing to register and nothing changes. */
function buildRegisterServiceWorker() {
  if (typeof navigator === "undefined" || !navigator.serviceWorker) return false;
  if (typeof location === "undefined") return false;
  var secure = location.protocol === "https:" ||
    location.hostname === "localhost" || location.hostname === "127.0.0.1";
  if (!secure) return false;
  try {
    navigator.serviceWorker.register("sw.js", { scope: "./" }).catch(function () {});
    return true;
  } catch (e) { return false; }
}
if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
  window.addEventListener("load", buildRegisterServiceWorker);
}

/* ── Updates reach everyone (v1.13.0) ────────────────────────────
   Publishing a new version on the link updates every device: sw.js fetches
   from the network first. A tab left open for days would still run the old
   code, so the app checks the published build-info.js on load, every 30
   minutes and when the tab comes back, and offers a one-tap reload. */
function buildVersionNewer(a, b) {
  var x = String(a || "").split("."), y = String(b || "").split(".");
  for (var i = 0; i < 3; i++) {
    var d = (parseInt(x[i], 10) || 0) - (parseInt(y[i], 10) || 0);
    if (d) return d > 0;
  }
  return false;
}
function buildCheckForUpdate(fetchFn) {
  var f = fetchFn || (typeof fetch === "function" ? fetch : null);
  if (!f) return Promise.resolve(null);
  return f("js/build-info.js?check=" + Date.now(), { cache: "no-store" })
    .then(function (r) { return r && r.ok ? r.text() : ""; })
    .then(function (t) {
      var m = /var APP_VERSION = "([0-9.]+)"/.exec(t || "");
      return (m && buildVersionNewer(m[1], APP_VERSION)) ? m[1] : null;
    })
    .catch(function () { return null; });
}
function buildShowUpdateBar(v) {
  if (typeof document === "undefined" || !v || document.getElementById("updateBar")) return;
  var d = document.createElement("div");
  d.id = "updateBar"; d.className = "update-bar";
  d.innerHTML = '<span>Entopic ' + String(v).replace(/[^0-9.]/g, "") +
    ' is ready. Save what you are doing, then reload.</span>' +
    '<button class="btn btn-p" onclick="location.reload()">Reload</button>';
  document.body.appendChild(d);
}
function buildWatchForUpdates() {
  if (typeof location === "undefined" || !/^https?:$/.test(location.protocol)) return false;
  var run = function () { buildCheckForUpdate().then(buildShowUpdateBar); };
  setTimeout(run, 15000);
  setInterval(run, 30 * 60 * 1000);
  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", function () { if (!document.hidden) run(); });
  }
  return true;
}
if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
  window.addEventListener("load", buildWatchForUpdates);
}

/* ── The page and its scripts from one release (v1.17.1) ─────────
   For some minutes after a release the web host can hand out the OLD page
   beside the NEW scripts, whatever the service worker asks for: the host keeps
   its own copies. The page then lacks a script tag the new files rely on, and
   the step that needs it does not open (seen on the Diagnosis step minutes
   after 1.16.0). index.html carries its version (written by
   tools/sync-docs.js); when it is not the scripts' version, the page is
   fetched again under an address the host has no copy of. That happens as the
   page opens, before anything can be typed, and once for each version. */
function buildPageVersion() {
  if (typeof document === "undefined" || typeof document.querySelector !== "function") return APP_VERSION;
  var m = document.querySelector('meta[name="entopic-version"]');
  return m ? String(m.getAttribute("content") || "") : "";
}
function buildUrlWithout(href) {
  var cut = String(href).split("#"), hash = cut.length > 1 ? "#" + cut.slice(1).join("#") : "";
  var q = cut[0].split("?"), rest = q.slice(1).join("?").split("&").filter(function (p) {
    return p && p.indexOf("release=") !== 0;
  });
  return { base: q[0], query: rest, hash: hash };
}
/* The address to open instead, or null when the page is right, was already
   fetched again for this version, or is not served from the web. */
function buildFreshPageUrl(pageVersion, href, alreadyTried) {
  if (!/^https?:/.test(String(href)) || pageVersion === APP_VERSION || alreadyTried === APP_VERSION) return null;
  var u = buildUrlWithout(href);
  return u.base + "?" + u.query.concat("release=" + APP_VERSION).join("&") + u.hash;
}
function buildMatchPageToScripts() {
  if (typeof location === "undefined" || typeof sessionStorage === "undefined") return false;
  if (typeof navigator !== "undefined" && navigator.onLine === false) return false;
  var KEY = "entopic_page_release", page = buildPageVersion();
  try {
    if (page === APP_VERSION) {
      /* Tidy the address bar once the right page is here. */
      if (/[?&]release=/.test(location.href) && typeof history !== "undefined" && history.replaceState) {
        var u = buildUrlWithout(location.href);
        history.replaceState(null, "", u.base + (u.query.length ? "?" + u.query.join("&") : "") + u.hash);
      }
      return false;
    }
    var next = buildFreshPageUrl(page, location.href, sessionStorage.getItem(KEY));
    if (!next) return false;
    sessionStorage.setItem(KEY, APP_VERSION);
    location.replace(next);
    return true;
  } catch (e) { return false; }
}
buildMatchPageToScripts();

/* Structured form for the deployment panel and for diagnostics. */
function buildInfo() {
  return {
    app_version: APP_VERSION,
    kb_version: KB_VERSION,
    commit: BUILD_COMMIT,
    built: BUILD_DATE,
    released: BUILD_COMMIT !== "dev",
    /* What the browser is, without anything that identifies a person.
       Genuinely needed: half the failure reports in this app are
       browser-specific (IndexedDB absent, Web Crypto absent on http://). */
    ua: (typeof navigator !== "undefined" && navigator.userAgent)
      ? String(navigator.userAgent).slice(0, 160) : "",
    offline_capable: (typeof KNOWLEDGE_ALL !== "undefined" && KNOWLEDGE_ALL.length > 0),
    kb_conditions: (typeof KNOWLEDGE_ALL !== "undefined") ? KNOWLEDGE_ALL.length : 0
  };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    APP_VERSION: APP_VERSION, KB_VERSION: KB_VERSION,
    BUILD_COMMIT: BUILD_COMMIT, BUILD_DATE: BUILD_DATE,
    buildLabel: buildLabel, buildInfo: buildInfo, buildShowVersion: buildShowVersion,
    buildRegisterServiceWorker: buildRegisterServiceWorker,
    buildVersionNewer: buildVersionNewer, buildCheckForUpdate: buildCheckForUpdate,
    buildFreshPageUrl: buildFreshPageUrl, buildUrlWithout: buildUrlWithout
  };
}
