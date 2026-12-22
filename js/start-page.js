/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — START PAGE (the website part, #pgWelcome)              */
/*                                                                  */
/* A device with no accounts opens here. The idea of the page is an */
/* examiner's penlight: people swing the light between two eyes,    */
/* mark what they find on a red eye, play a history into the record */
/* and look at each of the 22 steps.                                */
/*                                                                  */
/* WHAT IS REAL. Nothing on the page is a picture of the app. The   */
/* list beside the red eye is the diagnostic engine running on the  */
/* findings the visitor ticks; the history is written by the voice  */
/* code; the step screens are drawn by the exam's own page          */
/* functions, filled with one made-up patient. So the page cannot   */
/* promise something the app no longer does.                        */
/*                                                                  */
/* WHAT IT LEAVES OUT, on purpose: scores and percentages, rules,   */
/* thresholds, limits that could be gamed, admin routes and server  */
/* details. Say what Entopic does for people, not how.              */
/*                                                                  */
/* SAFE BY CONSTRUCTION. Every demo swaps P and V for a made-up     */
/* record, reads the answer and puts the old ones back (spWith).    */
/* Nothing is saved and nothing leaves the device.                  */
/*                                                                  */
/* Load order: third, straight after dom-escape.js and              */
/* build-info.js, so the light can be moved while the rest of the   */
/* app is still arriving on a slow connection. Whatever needs the   */
/* app waits for startPageBoot(), which app.js calls.               */
/* Styles: css/start.css.                                           */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

/* ── Getting in ───────────────────────────────────────────────── */

function _spEl(id) { return (typeof document !== "undefined") ? document.getElementById(id) : null; }
function _spCalm() {
  try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; }
}
/* Someone already signed in goes to their own home, never into a guest session. */
function _spSignedIn() {
  return typeof CU !== "undefined" && !!CU && !(typeof isGuest === "function" && isGuest());
}

/* A press before the app has finished loading is kept, not lost. */
var _spUp = false, _spWait = null;
function _spLater(fn) {
  if (_spUp) return false;
  _spWait = fn;
  var pg = _spEl("pgWelcome");
  if (pg) pg.classList.add("sp-waiting");
  return true;
}
if (typeof gsiStart === "undefined") {
  /* js/google-signin.js replaces this when it arrives. */
  var gsiStart = function (asAdmin, btn) { _spLater(function () { gsiStart(asAdmin, btn); }); };
}
/* Called once by app.js, before it decides which page to show. Remembers
   whether this device has accounts, so the next visit paints the right page
   at once (the small script after the sign-in page in index.html). */
function startPageBoot() {
  /* On a slow line someone is already reading by now: keep their place. */
  var at = (typeof window !== "undefined" && window.pageYOffset) || 0;
  if (typeof showPage === "function") showPage("pgLogin");
  var known = true;
  try {
    known = loadUsers().length > 0 || (typeof vaultEnabled === "function" && vaultEnabled());
    if (known) localStorage.setItem("entopic_known", "1"); else localStorage.removeItem("entopic_known");
  } catch (e) {}
  _spUp = true;
  var fn = _spWait, pg = _spEl("pgWelcome");
  _spWait = null;
  if (pg) pg.classList.remove("sp-waiting");
  if (at) Promise.resolve().then(function () {   /* once app.js has chosen the page, before it is drawn */
    if (pg && pg.classList.contains("active")) window.scrollTo(0, at);
  });
  if (fn) setTimeout(fn, 0);
}

function _spTop() { if (typeof window !== "undefined" && window.scrollTo) window.scrollTo(0, 0); }
function welcomeShow() {
  if (typeof showPage === "function") showPage("pgWelcome");
  _spTop();
  startPageInit();
}
function welcomeGo(where) {
  if (_spLater(function () { welcomeGo(where); })) return;
  if (_spSignedIn()) { if (typeof showHomePage === "function") showHomePage(); return; }
  if (where === "guest") { if (typeof guestStart === "function") guestStart(); _spTop(); return; }
  if (typeof showPage === "function") showPage("pgLogin");
  if (typeof showView === "function") {
    if (where === "create") showView("setupView", "loginView");
    else showView("loginView", "setupView");
  }
  loginEyeDraw();
  if (where === "signin" && typeof loginIntroRefresh === "function") loginIntroRefresh();
  _spTop();
}
function welcomeBoot() {
  try { if (typeof loadUsers === "function" && loadUsers().length > 0) return false; } catch (e) { return false; }
  welcomeShow();
  return true;
}
/* Open one exam step in a practice record, with no account. */
function startTryStep(step) {
  if (_spLater(function () { startTryStep(step); })) return;
  if (_spSignedIn()) { if (typeof showHomePage === "function") showHomePage(); return; }
  if (typeof guestStart !== "function" || typeof newPatient !== "function") return;
  guestStart();
  newPatient();
  if (step && typeof nav === "function") nav(step);
  _spTop();
}
/* The closing band: a guided practice patient, ready to examine. */
function startPractice() {
  if (_spLater(startPractice)) return;
  if (_spSignedIn()) { if (typeof showHomePage === "function") showHomePage(); return; }
  if (typeof guestStart !== "function" || typeof simLaunch !== "function") return;
  guestStart();
  if (typeof simSetTier === "function") simSetTier("guided");
  simLaunch("common");
  _spTop();
}
function startTryRole(role) {
  if (_spLater(function () { startTryRole(role); })) return;
  if (_spSignedIn()) { if (typeof showHomePage === "function") showHomePage(); return; }
  if (typeof guestStart !== "function") return;
  try { localStorage.setItem("entopic_activeRole", role); } catch (e) {}
  guestStart();
  _spTop();
}
function startGoTo(id) {
  var el = _spEl(id);
  if (el && el.scrollIntoView) el.scrollIntoView({ behavior: _spCalm() ? "auto" : "smooth", block: "start" });
  return false;
}

/* ── One made-up record at a time ─────────────────────────────── */

/* The exam must never learn of these: its last list, its "what changed" and
   its log are put back too (js/engine-replay.js does that for replays). */
function spWith(p, v, fn) {
  if (typeof _replayIsolated === "function") return _replayIsolated(v, p, fn);
  var keepP = P, keepV = V;
  try { P = p; V = v; return fn(); } finally { P = keepP; V = keepV; }
}

/* ── Drawing an eye ───────────────────────────────────────────────
   The patient's right eye as the examiner sees it (nose to the right), in
   a 400 x 245 box. Drawn by code, so it costs no download and the signs can
   be switched on one by one. Iris 11.8 mm wide = 136 units, so 1 mm of
   pupil diameter is 5.8 units of radius. */
var SP_EYE = { cx: 200, cy: 113, r: 68, mm: 5.76 };
function _spRand(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
function _spBez(p, t) {
  var u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
  var x = a * p[0] + b * p[2] + c * p[4] + d * p[6], y = a * p[1] + b * p[3] + c * p[5] + d * p[7];
  var dx = 3 * u * u * (p[2] - p[0]) + 6 * u * t * (p[4] - p[2]) + 3 * t * t * (p[6] - p[4]);
  var dy = 3 * u * u * (p[3] - p[1]) + 6 * u * t * (p[5] - p[3]) + 3 * t * t * (p[7] - p[5]);
  var n = Math.sqrt(dx * dx + dy * dy) || 1;
  return { x: x, y: y, nx: dy / n, ny: -dx / n };
}
function spEye(o) {
  o = o || {};
  var id = o.id || "spe", r = _spRand(o.seed || 7), h = "", i, a;
  var cx = SP_EYE.cx, cy = SP_EYE.cy, R = SP_EYE.r, line = o.line || "#547683";
  var f = function (n) { return n.toFixed(1); };
  h += '<defs><clipPath id="' + id + 'o"><path d="M24,121 C76,74 140,54 206,54 C276,54 331,88 359,127 C365,131 371,134 377,139 C368,144 358,147 347,149 C305,169 250,178 190,177 C122,176 62,154 24,121 Z"/></clipPath>' +
    '<clipPath id="' + id + 'i"><circle cx="' + cx + '" cy="' + cy + '" r="' + R + '"/></clipPath></defs>';
  if (o.brow !== false) h += '<path d="M6,18 C70,-34 190,-48 318,-14 C332,-10 346,-2 352,8 C300,-10 180,-18 96,4 C60,12 30,20 6,18 Z" fill="#0a0a0a"/>';
  h += '<path d="M34,88 C88,40 150,24 212,25 C284,27 338,62 368,108" fill="none" stroke="' + line + '" stroke-width="4" stroke-linecap="round"/>';
  h += '<g clip-path="url(#' + id + 'o)"><rect x="0" y="30" width="400" height="170" fill="#fff"/>' +
    '<path d="M24,115 C62,148 122,170 190,171 C250,172 305,163 347,143 L377,133 L377,200 L0,200 Z" fill="#e3eaec"/>' +
    '<path d="M377,139 C366,129 352,127 345,135 C341,142 346,150 356,150 C366,149 372,145 377,139 Z" fill="#c9948a"/>';
  if (o.signs) {
    /* Vessels run from the corners toward the edge of the iris and thin out. */
    h += '<g class="sg sg-red"><circle cx="' + cx + '" cy="' + cy + '" r="' + (R + 16) + '" fill="#e58f86" opacity=".38"/><circle cx="' + cx + '" cy="' + cy + '" r="' + (R + 7) + '" fill="#d96a60" opacity=".32"/>';
    for (i = 0; i < 30; i++) {
      var L = i % 2 ? 1 : -1, y0 = cy + 4 + (r() - .42) * 78, x0 = cx + L * (150 + r() * 22), px = x0, py = y0;
      var d = "M" + f(px) + "," + f(py), n = 4 + Math.floor(r() * 2), ty = cy + (y0 - cy) * (1 + r() * .35), w0 = 1.1 + r() * 1.7, br = "";
      for (var k = 1; k <= n; k++) {
        var q = k / n, nx = x0 + (cx + L * (R + 5 + r() * 8) - x0) * q, ny = y0 + (ty - y0) * q + (r() - .5) * 13;
        d += " Q" + f((px + nx) / 2 + (r() - .5) * 10) + "," + f((py + ny) / 2 + (r() - .5) * 15) + " " + f(nx) + "," + f(ny);
        if (r() > .45 && k < n) br += '<path d="M' + f(nx) + "," + f(ny) + " q" + f(-L * 9) + "," + f((r() - .5) * 22) + " " + f(-L * (14 + r() * 16)) + "," + f((r() - .5) * 26) + '" fill="none" stroke="#c2413a" stroke-width="' + f(w0 * .5) + '" stroke-linecap="round"/>';
        px = nx; py = ny;
      }
      h += '<path d="' + d + '" fill="none" stroke="#b9342c" stroke-width="' + f(w0) + '" stroke-linecap="round" opacity="' + (.6 + r() * .4).toFixed(2) + '"/>' + br;
    }
    h += "</g>";
  }
  h += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="#6a3f2f"/><g clip-path="url(#' + id + 'i)">';
  for (i = 0; i < 150; i++) {
    a = i / 150 * Math.PI * 2 + (r() - .5) * .03;
    var r0 = 14 + r() * 6, r1 = R - 5 - r() * 12, w = 1 + r() * 2.4, col = ["#9b6450", "#b07a60", "#7d4d3a", "#c4917a", "#5a3427"][Math.floor(r() * 5)];
    h += '<path d="M' + f(cx + Math.cos(a) * r0) + "," + f(cy + Math.sin(a) * r0) + " L" + f(cx + Math.cos(a + (r() - .5) * .05) * r1) + "," + f(cy + Math.sin(a) * r1) + '" stroke="' + col + '" stroke-width="' + f(w) + '"/>';
  }
  h += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (R - 3) + '" fill="none" stroke="#2e1a13" stroke-width="7" opacity=".75"/></g>';
  h += '<circle class="sp-pupil" cx="' + cx + '" cy="' + cy + '" r="' + f(o.pupil || 24) + '" fill="#0a0a0a"/>';
  if (o.signs) {
    h += '<g class="sg sg-cells">';
    for (i = 0; i < 34; i++) { a = r() * 6.28; var qq = Math.sqrt(r()) * (R - 10); h += '<circle cx="' + f(cx + Math.cos(a) * qq) + '" cy="' + f(cy + Math.sin(a) * qq) + '" r="' + f(1 + r() * 1.2) + '" fill="#fff" opacity=".9"/>'; }
    h += '</g><g class="sg sg-hypo" clip-path="url(#' + id + 'i)"><rect x="' + (cx - R) + '" y="' + (cy + R - 26) + '" width="' + 2 * R + '" height="30" fill="#f1ead2"/><rect x="' + (cx - R) + '" y="' + (cy + R - 26) + '" width="' + 2 * R + '" height="3" fill="#fff"/></g>' +
      '<g class="sg sg-infil"><ellipse cx="' + (cx + 27) + '" cy="' + (cy + 20) + '" rx="17" ry="14" fill="#eef1ee" opacity=".55"/><ellipse cx="' + (cx + 27) + '" cy="' + (cy + 20) + '" rx="10" ry="8" fill="#fff" opacity=".95"/></g>';
  }
  h += '<circle class="sp-glint" cx="' + (cx + (o.glint === undefined ? 16 : o.glint)) + '" cy="' + (cy - 20) + '" r="8" fill="#fff"/>' +
    '<path d="M24,121 C76,74 140,54 206,54 C276,54 331,88 359,127 C334,100 276,70 206,70 C142,70 80,88 24,121 Z" fill="#203137" opacity=".2"/>';
  if (o.signs) h += '<g class="sg sg-water"><path d="M60,146 C110,172 150,178 190,178 C250,179 300,169 340,150 C300,163 250,170 190,169 C140,168 100,160 60,146 Z" fill="#bcccd2"/><path d="M60,146 C110,172 150,178 190,178 C250,179 300,169 340,150" fill="none" stroke="#fff" stroke-width="2"/></g>';
  h += "</g>";
  h += '<path d="M20,122 C74,70 140,49 206,49 C279,49 334,84 362,127 C333,92 276,60 206,60 C140,60 78,82 20,122 Z" fill="#0a0a0a"/>';
  /* Lashes grow out of the lid edge, longer toward the temple. */
  var up = [[20, 122, 74, 70, 140, 49, 206, 49], [206, 49, 279, 49, 334, 84, 362, 127]];
  for (i = 0; i < 27; i++) {
    var t = .04 + i / 26 * .82, seg = t < .5 ? 0 : 1, m = _spBez(up[seg], seg ? (t - .5) * 2 : t * 2);
    var lean = (m.x - 226) / 190, len = 9 + Math.abs(lean) * 8 + r() * 3;
    var tx = m.x + m.nx * len + lean * len * .75, tyy = m.y + m.ny * len, bx = -m.ny * 1.9, by = m.nx * 1.9, sx = m.x - m.nx * 2.5, sy = m.y - m.ny * 2.5;
    var mx = m.x + m.nx * len * .62 + lean * len * .12, my = m.y + m.ny * len * .62;
    h += '<path d="M' + f(sx - bx) + "," + f(sy - by) + " Q" + f(mx - bx * .6) + "," + f(my - by * .6) + " " + f(tx) + "," + f(tyy) + " Q" + f(mx + bx * .6) + "," + f(my + by * .6) + " " + f(sx + bx) + "," + f(sy + by) + ' Z" fill="#0a0a0a"/>';
  }
  if (o.signs) {
    h += '<g class="sg sg-sticky"><path d="M96,158 C132,176 172,182 214,180 C232,179 246,177 258,175 C238,186 214,189 190,189 C150,188 118,176 96,158 Z" fill="#d9c25e"/><path d="M340,150 C352,154 366,150 378,139 C380,152 366,164 350,161 C344,159 340,155 340,150 Z" fill="#d9c25e"/>';
    for (i = 0; i < 5; i++) h += '<circle cx="' + (112 + i * 34) + '" cy="' + (172 + Math.sin(i * .8) * 10).toFixed(0) + '" r="' + f(3 + r() * 3) + '" fill="#e6d584"/>';
    h += "</g>";
  }
  return h + '<path d="M52,150 C104,180 150,189 194,188 C252,187 306,177 346,157" fill="none" stroke="' + line + '" stroke-width="3" stroke-linecap="round" opacity=".8"/>';
}
function spEyeSvg(o) {
  return '<svg viewBox="' + (o.brow === false ? "0 16 400 182" : "0 -48 400 248") + '" class="sp-eye" aria-hidden="true" focusable="false">' +
    (o.left ? '<g transform="translate(400,0) scale(-1,1)">' : "<g>") + spEye(o) + "</g></svg>";
}

/* The eye beside the sign-in form. The light goes off, and the pupil opens,
   while a password is being typed (css/start.css). */
function loginEyeDraw() {
  var el = _spEl("loginEye");
  if (el && !el.firstChild) el.innerHTML = spEyeSvg({ id: "spG", seed: 11, pupil: 19 });
}

/* ── 1. The penlight ──────────────────────────────────────────────
   Both pupils always share one size, as they do in life: each optic nerve
   drives both. A damaged left nerve carries about a third of the light, so
   when the light swings to the left eye, both pupils grow. Timings follow
   the real reflex: a short delay, a fast constriction, a slow release. */
var SPL = { x: .27, y: .5, sick: false, mm: 6.2, touched: false, raf: 0, last: 0, seen: false, queue: [], hold: 0 };
function spPupilTarget(litR, litL, sick) {
  var drive = Math.min(1, litR + litL * (sick ? .34 : 1));
  return 6.2 - 3.2 * Math.pow(drive, .8);
}
function _spLit(px, ex, reach) { return Math.max(0, Math.min(1, (reach - Math.abs(px - ex)) / (reach * .5))); }
function spLightTick(now) {
  SPL.raf = 0;
  var st = _spEl("spStage");
  if (!st || !st.offsetParent) return;
  var dt = Math.min(.05, SPL.last ? (now - SPL.last) / 1000 : .016), calm = _spCalm();
  SPL.last = now;
  /* Until someone takes the light, it makes one slow swing by itself. */
  if (SPL.queue.length) {
    if (SPL.hold > 0) SPL.hold -= dt;
    else {
      var to = SPL.queue[0], step = dt * 1.35;
      if (calm || Math.abs(to - SPL.x) <= step) { SPL.x = to; SPL.queue.shift(); SPL.hold = 1.15; }
      else SPL.x += to > SPL.x ? step : -step;
    }
  }
  var litR = _spLit(SPL.x, .27, .2), litL = _spLit(SPL.x, .73, .2);
  var goal = spPupilTarget(litR, litL, SPL.sick);
  SPL.mm = calm ? goal : SPL.mm + (goal - SPL.mm) * (1 - Math.exp(-dt / (goal < SPL.mm ? .2 : .62)));
  var beam = _spEl("spBeam");
  if (beam) { beam.style.left = (SPL.x * 100) + "%"; beam.style.top = (SPL.y * 100) + "%"; }
  var ps = st.querySelectorAll(".sp-pupil"), out = SPL.mm.toFixed(1);
  for (var i = 0; i < ps.length; i++) ps[i].setAttribute("r", (SPL.mm * SP_EYE.mm).toFixed(1));
  var mm = _spEl("spMm");
  if (mm && mm.textContent !== out) mm.textContent = out;
  if (SPL.sick && litL > .6) SPL.found = true;
  spLightSay(litR, litL);
  if (SPL.queue.length || Math.abs(goal - SPL.mm) > .02) spLightRun();
  else SPL.last = 0;
}
function spLightRun() { if (!SPL.raf && typeof requestAnimationFrame === "function") SPL.raf = requestAnimationFrame(spLightTick); }
var _spSaid = "";
function spLightSay(litR, litL) {
  var el = _spEl("spLightSays"), key = !SPL.sick ? "ok" : SPL.found ? "found" : "swing";
  if (!el || key === _spSaid) return;
  _spSaid = key;
  if (key === "ok") el.innerHTML = "<p><b>Healthy.</b> Light in either eye makes both pupils small. There is nothing to flag.</p>";
  else if (key === "swing") el.innerHTML = "<p><b>Now swing the light to the left eye</b> and watch both pupils.</p>";
  else {
    var alert = spRapdAlert();
    el.innerHTML = "<p><b>Both pupils grow when the light reaches the left eye.</b>" + (alert ? " Record it, and this is what Entopic says:</p>" + alert : "</p>");
  }
}
/* The alert text is the app's own, asked for on the spot. */
function spRapdAlert() {
  var msg = "";
  try {
    msg = spWith(blankPatient("demo", "demo"), blankVisit(), function () {
      V.pupil.rapd = "OS"; runDiagnosticEngine();
      var a = (V.alerts || []).filter(function (x) { return x.l === "urgent" && /RAPD/.test(x.m); })[0];
      return a ? a.m : "";
    });
  } catch (e) { msg = ""; }
  return msg ? '<div class="sp-alert"><b>Urgent</b> ' + escHtml(msg) + "</div>" : "";
}
function spLightTo(x, y) {
  SPL.touched = true; SPL.queue = [];
  SPL.x = Math.max(.06, Math.min(.94, x));
  if (y !== undefined) SPL.y = Math.max(.3, Math.min(.7, y));
  spLightRun();
}
function spLightGo(side) { SPL.touched = true; SPL.y = .5; SPL.hold = 0; SPL.queue = [side === "R" ? .27 : .73]; spLightRun(); }
function spLightCase(sick) {
  SPL.sick = !!sick; SPL.found = false; _spSaid = "";
  spPress("spCase", sick ? "1" : "0");
  SPL.y = .5; SPL.hold = .5; SPL.queue = SPL.x > .5 ? [.27, .73] : [.73, .27, .73];
  spLightRun();
}
/* One of a row of buttons is on. */
function spPress(groupId, val) {
  var g = _spEl(groupId), b = g ? g.querySelectorAll("[data-v]") : [];
  for (var i = 0; i < b.length; i++) b[i].setAttribute("aria-pressed", b[i].getAttribute("data-v") === String(val) ? "true" : "false");
}
function spStageInit() {
  var st = _spEl("spStage");
  if (!st) return;
  _spEl("spEyes").innerHTML = spEyeSvg({ id: "spR", seed: 11, pupil: 35 }) + spEyeSvg({ id: "spL", seed: 23, pupil: 35, left: true, glint: -16 });
  var at = function (e) {
    var b = st.getBoundingClientRect();
    spLightTo((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height);
  };
  /* A mouse carries the light; a finger drags it. */
  st.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse" || e.buttons) at(e); });
  st.addEventListener("pointerdown", at);
  var go = function () { if (!SPL.touched && !SPL.seen) { SPL.seen = true; SPL.hold = .7; SPL.queue = _spCalm() ? [] : [.73, .27]; spLightRun(); } };
  if (typeof IntersectionObserver === "function") {
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { go(); io.disconnect(); } }, { threshold: .35 });
    io.observe(st);
  } else go();
  spLightRun();
}

/* ── 2. One red eye ───────────────────────────────────────────── */

var SP_FINDS = [
  { id: "redness",  who: "say", label: "Redness",                 sym: "redness", tok: /^redness$/, sign: "red" },
  { id: "pain",     who: "say", label: "Pain",                    sym: "pain", tok: /^pain/ },
  { id: "light",    who: "say", label: "Light hurts", as: "light sensitivity", sym: "photophobia", tok: /^photophobia/ },
  { id: "itch",     who: "say", label: "Itching",                 sym: "itching_dominant", tok: /^itch/ },
  { id: "blur",     who: "say", label: "Blurred vision",          sym: "reduced_vision", tok: /^reduced_vision/ },
  { id: "water",    who: "see", label: "Watering",                sym: "watery_discharge", tok: /^water/, sign: "water" },
  { id: "sticky",   who: "see", label: "Sticky yellow discharge", sym: "purulent_discharge", tok: /^purulent/, sign: "sticky" },
  { id: "cells",    who: "see", label: "Cells in the anterior chamber", cells: true, tok: /^(cells|flare)/, sign: "cells" },
  { id: "infil",    who: "see", label: "White spot on the cornea", find: "Stromal infiltrate", tok: /^stromal_infiltrate/, sign: "infil" },
  { id: "hypo",     who: "see", label: "Hypopyon",                find: "Hypopyon", tok: /^hypopyon/, sign: "hypo" }
];
var SP_NEXT = {
  cells_present: "Look for cells in the anterior chamber.",
  epithelial_defect: "Stain the cornea with fluorescein.",
  keratic_precipitates: "Look for deposits on the back of the cornea.",
  very_high_iop: "Measure the eye pressure."
};
var SPB = { on: { redness: 1, pain: 1, light: 1 }, open: 0 };

/* The real engine on the ticked findings. Returns what the page shows. */
function spBenchRun(on) {
  return spWith(blankPatient("demo", "demo"), blankVisit(), function () {
    P.age = 34;
    SP_FINDS.forEach(function (f) {
      if (!on[f.id]) return;
      if (f.sym) V.symptoms.push(f.sym);
      if (f.find) V.sl.findings.push(f.find);
      if (f.cells) { V.sl.od.cells = "2+"; V.sl.od.flare = "1+"; }
    });
    runDiagnosticEngine();
    var urgent = (V.alerts || []).filter(function (a) { return a.l === "urgent"; });
    var next = (V.nextTests || []).filter(function (t) { return t.isTest && SP_NEXT[t.token]; })[0];
    return {
      list: (V.dxList || []).filter(function (d) { return d.prob >= .25; }).slice(0, 4).map(function (d) {
        var m = (d.evidence && d.evidence.matched) || [];
        return { name: d.n, bar: d.prob, urgent: !!d.urgent, from: SP_FINDS.filter(function (f) {
          return on[f.id] && m.some(function (t) { return f.tok.test(t); });
        }).map(function (f) { return f.as || f.label.toLowerCase(); }) };
      }),
      alert: urgent.length ? String(urgent[0].m).replace(/\s*\(match[^)]*\)/, "").replace(/\s+—\s+/, ": ") : "",
      more: Math.max(0, urgent.length - 1),
      next: next ? SP_NEXT[next.token] : ""
    };
  });
}
function _spList(a) { return a.length < 2 ? (a[0] || "") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]; }
function spBenchDraw() {
  var out = _spEl("spBenchOut"), eye = _spEl("spBenchEye"), n = 0, r = null;
  if (!out) return;
  SP_FINDS.forEach(function (f) {
    if (SPB.on[f.id]) n++;
    if (f.sign && eye) eye.classList.toggle("has-" + f.sign, !!SPB.on[f.id]);
    var b = document.querySelector('#spFinds [data-f="' + f.id + '"]');
    if (b) b.setAttribute("aria-pressed", SPB.on[f.id] ? "true" : "false");
  });
  if (!_spUp) { out.innerHTML = '<p class="sp-dx-none">Opening the list</p>'; return; }
  try { r = spBenchRun(SPB.on); } catch (e) { r = null; }
  if (!r) { out.innerHTML = '<p class="sp-dx-none">The list could not be drawn here. It works inside the exam.</p>'; return; }
  var h = r.alert ? '<div class="sp-alert"><b>Urgent</b> ' + escHtml(r.alert) + (r.more ? '<span>and ' + r.more + " more</span>" : "") + "</div>" : "";
  if (!r.list.length) {
    h += '<p class="sp-dx-none">' + (n ? "Not enough to go on yet. Add what else you find." : "Tap a finding to begin.") + "</p>";
  } else {
    if (SPB.open >= r.list.length) SPB.open = 0;
    h += '<ol class="sp-dx">' + r.list.map(function (d, i) {
      var op = i === SPB.open;
      return '<li class="' + (d.urgent ? "is-urgent" : "") + '"><button type="button" aria-expanded="' + op + '" onclick="spBenchOpen(' + i + ')">' +
        '<span class="sp-dx-n">' + escHtml(d.name) + (d.urgent ? " <em>Urgent</em>" : "") + '</span><span class="sp-dx-b"><i style="width:' + Math.round(d.bar * 100) + '%"></i></span></button>' +
        (op && d.from.length ? "<p>Points to it: " + escHtml(_spList(d.from)) + ".</p>" : "") + "</li>";
    }).join("") + "</ol>";
  }
  if (r.next) h += '<p class="sp-dx-next"><b>Check next</b> ' + escHtml(r.next) + "</p>";
  out.innerHTML = h;
}
function spBenchTap(id) { SPB.on[id] = SPB.on[id] ? 0 : 1; SPB.open = 0; spBenchDraw(); }
function spBenchOpen(i) { SPB.open = SPB.open === i ? -1 : i; spBenchDraw(); }
function spBenchClear() { SPB.on = {}; spBenchDraw(); }
function spBenchInit() {
  var eye = _spEl("spBenchEye"), box = _spEl("spFinds");
  if (!eye || !box) return;
  eye.innerHTML = spEyeSvg({ id: "spB", seed: 9, pupil: 22, signs: true, brow: false });
  var row = function (who, title) {
    return '<div class="sp-finds-r"><h3>' + title + "</h3><div>" + SP_FINDS.filter(function (f) { return f.who === who; }).map(function (f) {
      return '<button type="button" class="sp-chip" data-f="' + f.id + '" aria-pressed="false" onclick="spBenchTap(\'' + f.id + '\')">' + f.label + "</button>";
    }).join("") + "</div></div>";
  };
  box.innerHTML = row("say", "The patient tells you") + row("see", "You see");
  spBenchDraw();
}

/* ── 3. The history, spoken ───────────────────────────────────── */

var SP_VOICE = {
  en: { label: "English", text: "my right eye became blurry suddenly two days back and I am seeing black threads and cobwebs. no pain. I have sugar for eight years. my father had glaucoma" },
  hi: { label: "हिन्दी", text: "मेरी दाईं आँख में दो दिन से धुंधला दिख रहा है और काले धब्बे तैरते हैं दर्द नहीं है मुझे शुगर है आठ साल से" },
  bn: { label: "বাংলা", text: "আমার ডান চোখে হঠাৎ দুই দিন ধরে ঝাপসা দেখছি আর মাছির মতো কিছু উড়ছে আলোর ঝলকানি নেই ব্যথা নেই আমার সুগার আছে আট বছর ধরে" },
  as: { label: "অসমীয়া", text: "মোৰ সোঁ চকুত তিনি দিনৰ পৰা বিষ আৰু ৰঙা হৈছে চকুপানী ওলাইছে চুগাৰ নাই" }
};
var SPV = { lang: "en", t: 0 };
/* What the app's own voice code writes for these words. */
function spVoiceWrite(text) {
  return spWith(blankPatient("demo", "demo"), blankVisit(), function () {
    V.cc = text; V.cc_dictation = text;
    speechAutoFill(speechIsForeign(text) ? speechGist(text) : text);
    speechFillHistory(speechOrganise(text));
    runDiagnosticEngine();
    var note = String(speechDocNote() || "").split("\n").map(function (l) {
      var i = l.indexOf(": ");
      return i > 0 ? [l.slice(0, i).replace(/^HPI$/, "Present complaint"), l.slice(i + 2)] : null;
    }).filter(Boolean);
    var ask = speechAskNext(text, 5).filter(function (q) { return !/^(reduced_vision|sudden)/.test(q.token); }).map(function (q) {
      var a = speechAskPlain(q.token);
      return a && a.en;
    }).filter(Boolean).slice(0, 3);
    return { note: note, ask: ask };
  });
}
function spVoicePick(lang) {
  clearInterval(SPV.t); SPV.t = 0; SPV.lang = lang; spPress("spLangs", lang);
  var w = _spEl("spWords"), o = _spEl("spNote");
  if (w) { w.textContent = SP_VOICE[lang].text; w.setAttribute("lang", lang); w.className = "sp-words"; }
  if (o) o.innerHTML = '<p class="sp-note-none">Press Play. The record fills in here.</p>';
}
function spVoicePlay() {
  if (_spLater(spVoicePlay)) return;
  var v = SP_VOICE[SPV.lang], w = _spEl("spWords"), words = v.text.split(" "), n = 0;
  if (!w) return;
  clearInterval(SPV.t);
  _spEl("spNote").innerHTML = '<p class="sp-note-none">Listening</p>';
  w.className = "sp-words is-live";
  var end = function () { clearInterval(SPV.t); SPV.t = 0; w.className = "sp-words is-done"; w.textContent = v.text; spVoiceShow(v.text); };
  if (_spCalm()) { end(); return; }
  w.innerHTML = words.map(function (x) { return "<span>" + escHtml(x) + "</span>"; }).join(" ");
  SPV.t = setInterval(function () {
    if (n < words.length) { w.children[n].className = "on"; n++; } else end();
  }, 95);
}
function spVoiceShow(text) {
  var o = _spEl("spNote"), r = null;
  try { r = spVoiceWrite(text); } catch (e) { r = null; }
  if (!o) return;
  if (!r || !r.note.length) { o.innerHTML = '<p class="sp-note-none">The record could not be drawn here. It works inside the exam.</p>'; return; }
  o.innerHTML = "<dl>" + r.note.map(function (x) { return "<div><dt>" + escHtml(x[0]) + "</dt><dd>" + escHtml(x[1]) + "</dd></div>"; }).join("") + "</dl>" +
    (r.ask.length ? '<div class="sp-ask"><b>Ask next</b><ul>' + r.ask.map(function (q) { return "<li>" + escHtml(q) + "</li>"; }).join("") + "</ul></div>" : "");
}
function spVoiceInit() {
  var g = _spEl("spLangs");
  if (!g) return;
  g.innerHTML = Object.keys(SP_VOICE).map(function (k) {
    return '<button type="button" data-v="' + k + '" lang="' + k + '" aria-pressed="false" onclick="spVoicePick(\'' + k + '\')">' + SP_VOICE[k].label + "</button>";
  }).join("");
  spVoicePick("en");
}

/* ── 4. The 22 steps ──────────────────────────────────────────────
   Each screen is drawn by the exam's own page function for one made-up
   patient, then made inert: ids and handlers come off so it can never be
   mistaken for, or clash with, the live exam. */
var SP_STEP_SAYS = {
  demographics: "Name, age and contact. Entopic warns if the patient may already be on file.",
  chief_complaint: "Type it, tap it or say it. Symptoms, onset and duration are picked out for you.",
  hx_ocular: "Past eye problems, surgery, glasses, lenses and drops.",
  hx_medical: "General health, medicines and allergies.",
  hx_family: "Family eye disease, screen time, smoking and work.",
  va: "Distance and near, unaided, corrected and through a pinhole.",
  refraction: "Current glasses, objective, subjective and the final prescription, side by side.",
  dilation: "Which drop, when and in which eye.",
  slit_lamp: "Lids to lens for each eye, with cells, flare and cataract grading, and a place to draw.",
  iop: "Pressure, method and time, with corneal thickness.",
  pupil: "Size in light and dark, reactions, and the swinging light test.",
  motility: "Eye movements, saccades, pursuits and nystagmus.",
  bv: "Alignment, fusion, vergence and accommodation, with the analysis worked out.",
  gonioscopy: "The angle in four quadrants, each eye.",
  fundus: "Disc, macula, vessels and periphery, with a place to draw.",
  neuro: "Colour vision, visual fields and Amsler.",
  investigations: "OCT, visual field, topography and pachymetry, with the reports attached.",
  diagnosis: "What fits and why. You choose the diagnosis; nothing is chosen for you.",
  plan: "Treatment, follow-up, advice for the patient and the referral letter.",
  coding: "ICD-10 codes for the diagnosis you chose.",
  report: "The examination on one organised page, ready to print or share.",
  prescription: "The spectacle prescription, ready to print."
};
var SP_STEP_FN = {
  demographics: "pgDemo", chief_complaint: "pgCC", hx_ocular: "pgHxO", hx_medical: "pgHxM", hx_family: "pgHxF", va: "pgVA", refraction: "pgRx",
  dilation: "pgDil", slit_lamp: "pgSL", iop: "pgIOP", pupil: "pgPup", motility: "pgMot", bv: "pgBV", gonioscopy: "pgGon", fundus: "pgFun", neuro: "pgNeu",
  investigations: "pgInv", diagnosis: "pgDx", plan: "pgPlan", coding: "pgCode", report: "pgRpt", prescription: "pgRxP"
};
var SPS = { step: "", p: null, v: null };
function spSamplePatient() {
  var p = blankPatient("demo", "EP-DEMO"), v = blankVisit(), put = function (o, x) { for (var k in x) o[k] = x[k]; };
  put(p, { first_name: "Asha", last_name: "(made-up patient)", age: 34, sex: "Female", occupation: "Teacher" });
  v.cc = "Right eye red and painful for three days. Light hurts.";
  v.symptoms = ["redness", "pain", "photophobia"];
  put(v.temporal, { onset: "acute", duration: "days" });
  put(v.hxO, { glasses_rx: "Single vision, 2 years", last_exam: "2 years ago" });
  put(v.hxM, { conditions: "None", medications: "None", allergies: "None known" });
  put(v.hxF, { details: "None known" });
  put(v.hxS, { occupation: "Teacher", smoking: "Never" });
  put(v.va, { od_un: "6/24", os_un: "6/18", od_aid: "6/9", os_aid: "6/6", od_near: "N6", os_near: "N6" });
  put(v.rx, { od_sph: "-1.25", od_cyl: "-0.50", od_ax: "180", os_sph: "-1.00", os_cyl: "-0.50", os_ax: "175",
    fin_od_sph: "-1.25", fin_od_cyl: "-0.50", fin_od_ax: "180", fin_os_sph: "-1.00", fin_os_cyl: "-0.50", fin_os_ax: "175", sub_va_od: "6/9", sub_va_os: "6/6" });
  put(v.sl.od, { conj: "Injected", cells: "2+", flare: "1+" });
  v.sl.findings = ["Ciliary flush"];
  put(v.iop, { od: "12", os: "15", time: "10:05" });
  put(v.pupil, { od_l: "2", os_l: "3", od_dk: "4", os_dk: "6" });
  ["od", "os"].forEach(function (e) { put(v.gon[e], { s: "4", n: "4", i: "4", t: "4" }); put(v.fun[e], { cd_v: "0.3", cd_h: "0.3" }); });
  put(v.dil, { drug: "Tropicamide 1%", time: "10:20" });
  put(v.plan, { mgmt: "Steroid drops and a dilating drop, as prescribed", followup: "2 days", education: "Come back at once if the vision drops or the pain gets worse" });
  ["pupil", "motility"].forEach(function (k) { wnlFill(k, Object.keys(EXAM_NORMALS), v); });
  v.sectionStatus = { pupil: { state: "normal", reason: "" }, motility: { state: "normal", reason: "" } };
  ["bv", "neuro", "investigations"].forEach(function (k) { v.sectionStatus[k] = { state: "not_done", reason: "Not clinically indicated" }; });
  return { p: p, v: v };
}
function spStepHtml(step) {
  if (!SPS.p) {
    var s = spSamplePatient();
    SPS.p = s.p; SPS.v = s.v;
    spWith(s.p, s.v, function () {
      runDiagnosticEngine();
      var top = (V.dxList || [])[0];
      if (top && typeof dxPut === "function") dxPut(V, "dx", top.n, top);
    });
  }
  return spWith(SPS.p, SPS.v, function () {
    V.step = step;
    var fn = (typeof window !== "undefined" ? window : globalThis)[SP_STEP_FN[step]];
    return typeof fn === "function" ? fn() : "";
  });
}
function spStepPick(step) {
  var list = (typeof STEPS !== "undefined") ? STEPS : [], s = null, i;
  for (i = 0; i < list.length; i++) if (list[i].id === step) s = list[i];
  var box = _spEl("spScreen"), html = "";
  if (!s || !box) return;
  SPS.step = step;
  var bs = document.querySelectorAll("#spRail button");
  for (i = 0; i < bs.length; i++) {
    var on = bs[i].getAttribute("data-s") === step;
    bs[i].setAttribute("aria-current", on ? "step" : "false");
    if (on && bs[i].parentNode.scrollTo && bs[i].parentNode.scrollWidth > bs[i].parentNode.clientWidth) bs[i].parentNode.scrollTo({ left: bs[i].offsetLeft - 20, behavior: _spCalm() ? "auto" : "smooth" });
  }
  _spEl("spStepT").textContent = Number(s.n) + ". " + s.l;
  _spEl("spStepD").textContent = SP_STEP_SAYS[step] || "";
  try { html = spStepHtml(step); } catch (e) { html = ""; }
  var tmp = document.createElement("div");
  tmp.innerHTML = html;
  var all = tmp.querySelectorAll("*");
  for (i = 0; i < all.length; i++) {
    var at = all[i].attributes;
    for (var k = at.length - 1; k >= 0; k--) if (/^(on|id$|for$|name$|data-help$|autofocus$)/i.test(at[k].name)) all[i].removeAttribute(at[k].name);
    if (/^(INPUT|SELECT|TEXTAREA|BUTTON|A)$/.test(all[i].tagName)) all[i].setAttribute("tabindex", "-1");
  }
  box.innerHTML = "";
  box.setAttribute("inert", "");
  while (tmp.firstChild) box.appendChild(tmp.firstChild);
}
function spStepsInit() {
  var rail = _spEl("spRail"), last = "";
  if (!rail || typeof STEPS === "undefined") return;
  rail.innerHTML = STEPS.filter(function (s) { return SP_STEP_FN[s.id]; }).map(function (s) {
    var gap = last && s.c !== last ? ' class="sp-gap"' : "";
    last = s.c;
    return '<button type="button"' + gap + ' data-s="' + s.id + '" onclick="spStepPick(\'' + s.id + '\')"><i>' + Number(s.n) + "</i> " + escHtml(s.l) + "</button>";
  }).join("");
  spStepPick("slit_lamp");
}

/* ── 5. Who it is for ─────────────────────────────────────────── */

var SP_ROLES = [
  { id: "clinician", t: "Clinicians", go: "Look around as a clinician",
    says: ["One exam, from the history to the printed prescription.", "What fits the findings, the reasons, and what to check next.", "Last visit in short when the patient comes back.", "Who is due for review, and who has missed it."] },
  { id: "student", t: "Students", go: "Look around as a student",
    says: ["Made-up patients to examine. Findings stay hidden until you look for them.", "Your answer against the case, and what you missed.", "Quizzes and a syllabus.", "Everything for learning is free."] },
  { id: "faculty", t: "Teachers", go: "Look around as a teacher",
    says: ["Classes that students join with a code or a link.", "Cases to teach from and to set as work.", "A gradebook and a logbook to sign.", "What each student has done, and what is still due."] },
  { id: "researcher", t: "Researchers", go: "Look around as a researcher",
    says: ["Counts and patterns across records, with no names.", "Exports that a spreadsheet or a statistics package can open.", "Structured findings, so nothing has to be typed again."] },
  { id: "technician", t: "Investigation units", go: "Look around as an investigation unit",
    says: ["The tests each clinician asked for, in one list.", "Values and report files go back into the patient's record.", "The clinician sees them in the exam, where they are needed."] }
];
function spRolePick(id) {
  spPress("spRoles", id);
  var r = SP_ROLES.filter(function (x) { return x.id === id; })[0], o = _spEl("spRole");
  if (!r || !o) return;
  o.innerHTML = "<ul>" + r.says.map(function (s) { return "<li>" + escHtml(s) + "</li>"; }).join("") + "</ul>" +
    '<button type="button" class="sp-btn sp-btn-line" onclick="startTryRole(\'' + r.id + '\')">' + r.go + "</button>";
}
function spRolesInit() {
  var g = _spEl("spRoles");
  if (!g) return;
  g.innerHTML = SP_ROLES.map(function (r) { return '<button type="button" data-v="' + r.id + '" aria-pressed="false" onclick="spRolePick(\'' + r.id + '\')">' + r.t + "</button>"; }).join("");
  spRolePick("clinician");
}

/* ── 6. Installing ────────────────────────────────────────────── */

var _spPrompt = null;
var SP_INSTALL = {
  android: ["Open this page in Chrome.", "Open the menu at the top right.", "Tap Install app, or Add to Home screen."],
  iphone:  ["Open this page in Safari.", "Tap Share.", "Tap Add to Home Screen."],
  computer: ["Open this page in Chrome or Edge.", "Click the install icon at the right of the address bar.", "Entopic opens in its own window from then on."]
};
function spDevice(ua) {
  ua = String(ua || "");
  return /iPhone|iPad|iPod/.test(ua) ? "iphone" : /Android/.test(ua) ? "android" : "computer";
}
function spInstallPick(d) {
  spPress("spDevices", d);
  var o = _spEl("spInstall");
  if (o) o.innerHTML = "<ol>" + SP_INSTALL[d].map(function (s) { return "<li>" + s + "</li>"; }).join("") + "</ol>" +
    (_spPrompt ? '<button type="button" class="sp-btn sp-btn-main" onclick="spInstallNow()">Install Entopic</button>' : "");
}
function spInstallNow() {
  if (!_spPrompt) return;
  var p = _spPrompt; _spPrompt = null;
  try { p.prompt(); } catch (e) {}
  spInstallPick(spDevice(navigator.userAgent));
}
if (typeof window !== "undefined" && window.addEventListener) {
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); _spPrompt = e; if (_spReady) spInstallPick(spDevice(navigator.userAgent)); });
}

/* ── An invite opens on this page ─────────────────────────────── */

function spInviteDraw() {
  var el = _spEl("spInvite"), inv = null;
  try { inv = typeof invitePending === "function" ? invitePending() : null; } catch (e) { inv = null; }
  if (!el) return;
  el.style.display = inv && inv.join ? "" : "none";
  if (inv && inv.join) el.firstElementChild.textContent = "You have been invited to join a " + (inv.join === "class" ? "class" : "clinic") + ". Create your account and the code is filled in for you.";
}

/* ── Start ────────────────────────────────────────────────────── */

var _spReady = false, _spFull = false;
/* One part failing must not take the way in with it. */
function _spTry(list) {
  list.forEach(function (f) {
    try { f(); } catch (e) { if (typeof console !== "undefined") console.error("Entopic start page:", e); }
  });
}
/* What needs no other file: runs as soon as this one has loaded. */
function startPageEarly() {
  if (_spReady || !_spEl("spStage")) return;
  _spReady = true;
  _spTry([spStageInit, spBenchInit, spVoiceInit, spRolesInit, function () { spInstallPick(spDevice(navigator.userAgent)); }]);
}
function startPageInit() {
  if (typeof document === "undefined" || !_spEl("spStage")) return;
  startPageEarly();
  spInviteDraw();
  if (_spFull) { spLightRun(); return; }
  _spFull = true;
  _spSaid = "";
  _spTry([spBenchDraw, spLightRun, function () {
    var c = _spEl("spKbCount");
    if (c && typeof KNOWLEDGE_ALL !== "undefined" && KNOWLEDGE_ALL.length) c.textContent = String(KNOWLEDGE_ALL.length);
  }]);
  /* The step screens are the heaviest part; draw them when they are near. */
  var st = _spEl("spSteps");
  if (st && typeof IntersectionObserver === "function") {
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); spStepsInit(); } }, { rootMargin: "600px 0px" });
    io.observe(st);
  } else if (st) spStepsInit();
}
if (typeof document !== "undefined" && document.addEventListener) {
  loginEyeDraw();
  if (_spEl("pgWelcome") && _spEl("pgWelcome").classList.contains("active")) startPageEarly();
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { welcomeBoot: welcomeBoot, spPupilTarget: spPupilTarget, spDevice: spDevice, SP_FINDS: SP_FINDS, SP_STEP_FN: SP_STEP_FN, SP_STEP_SAYS: SP_STEP_SAYS };
}
