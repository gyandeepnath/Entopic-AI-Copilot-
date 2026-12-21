/* ═══════════════════════════════════════════════════════════════ */
/* INSTALL AS AN APP + OFFLINE FROM THE WEB LINK (v1.12.0)          */
/*                                                                  */
/* For distribution the hosted link has to install on a phone or    */
/* computer and keep working with no network after the first visit. */
/* These tests pin the manifest, the icons, the service worker's    */
/* rules (same-origin GETs only, network first) and the guard that  */
/* registers it only over https or localhost.                       */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.resolve(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");

test("the page links a valid manifest with installable icons", () => {
  const html = read("index.html");
  assert.match(html, /<link rel="manifest" href="manifest\.webmanifest">/);
  assert.match(html, /<link rel="apple-touch-icon" href="icons\/apple-touch-icon\.png">/);
  const m = JSON.parse(read("manifest.webmanifest"));
  assert.strictEqual(m.short_name, "Entopic");
  assert.strictEqual(m.display, "standalone");
  assert.strictEqual(m.start_url, "./index.html", "relative, so it works under the Pages sub-path");
  assert.strictEqual(m.scope, "./");
  assert.match(m.description, /Advisory only/, "the advisory framing travels with the install");
  const sizes = m.icons.map((i) => i.sizes);
  assert.ok(sizes.includes("192x192") && sizes.includes("512x512"), "192 and 512 icons");
  assert.ok(m.icons.some((i) => i.purpose === "maskable"), "a maskable icon for Android");
  for (const i of m.icons.concat([{ src: "icons/apple-touch-icon.png" }])) {
    const buf = fs.readFileSync(path.join(ROOT, i.src));
    assert.strictEqual(buf.slice(1, 4).toString(), "PNG", i.src + " is a PNG");
    if (i.sizes) {
      const [w, h] = i.sizes.split("x").map(Number);
      assert.strictEqual(buf.readUInt32BE(16), w, i.src + " width");
      assert.strictEqual(buf.readUInt32BE(20), h, i.src + " height");
    }
  }
});

function swHarness() {
  const handlers = {};
  const cache = new Map();
  const ctx = {
    self: {
      location: { origin: "https://example.github.io" },
      addEventListener: (t, fn) => { handlers[t] = fn; },
      skipWaiting: () => Promise.resolve(),
      clients: { claim: () => Promise.resolve() }
    },
    caches: {
      open: () => Promise.resolve({
        addAll: () => Promise.resolve(),
        put: (req, res) => { cache.set(req.url, res); return Promise.resolve(); }
      }),
      keys: () => Promise.resolve([]),
      match: (req) => Promise.resolve(cache.get(typeof req === "string" ? req : req.url) || null),
      delete: () => Promise.resolve(true)
    },
    URL, Promise,
    Response: { error: () => ({ error: true }) },
    fetch: null
  };
  vm.createContext(ctx);
  vm.runInContext(read("sw.js"), ctx, { filename: "sw.js" });
  return { ctx, handlers, cache };
}

function fetchEvent(url, method) {
  const ev = { request: { url, method: method || "GET", mode: "cors", clone() {} }, responded: null };
  ev.respondWith = (p) => { ev.responded = p; };
  return ev;
}

test("the service worker leaves other hosts and non-GET requests alone", () => {
  const h = swHarness();
  for (const [url, m] of [
    ["https://abc.supabase.co/rest/v1/patients", "GET"],
    ["https://api.anthropic.com/v1/messages", "POST"],
    ["https://fonts.gstatic.com/x.woff2", "GET"],
    ["https://example.github.io/Entopic-AI-Copilot-/index.html", "POST"]
  ]) {
    const ev = fetchEvent(url, m);
    h.handlers.fetch(ev);
    assert.strictEqual(ev.responded, null, url + " " + m + " must go straight to the network");
  }
});

test("online it serves the network copy and saves it; offline it serves the saved copy", async () => {
  const h = swHarness();
  const url = "https://example.github.io/Entopic-AI-Copilot-/js/engine.js";
  const fresh = { ok: true, type: "basic", body: "new", clone() { return { body: "new" }; } };
  h.ctx.fetch = () => Promise.resolve(fresh);
  let ev = fetchEvent(url);
  h.handlers.fetch(ev);
  assert.strictEqual(await ev.responded, fresh, "network first");
  await new Promise((r) => setImmediate(r));
  assert.deepStrictEqual(h.cache.get(url), { body: "new" }, "saved for offline");

  h.ctx.fetch = () => Promise.reject(new Error("offline"));
  ev = fetchEvent(url);
  h.handlers.fetch(ev);
  assert.deepStrictEqual(await ev.responded, { body: "new" }, "offline falls back to the saved copy");
});

test("a busy host is asked again, and then the saved copy is served rather than an error page", async () => {
  const h = swHarness();
  h.ctx.setTimeout = (fn) => { fn(); };
  const url = "https://example.github.io/Entopic-AI-Copilot-/knowledge/retina.js";
  const good = { ok: true, status: 200, type: "basic", clone() { return { body: "retina" }; } };
  const busy = { ok: false, status: 503, type: "basic" };
  let answers = [busy, good];
  h.ctx.fetch = () => Promise.resolve(answers.shift());
  let ev = fetchEvent(url);
  h.handlers.fetch(ev);
  assert.strictEqual(await ev.responded, good, "the second answer is used");
  await new Promise((r) => setImmediate(r));
  answers = [busy, busy];
  ev = fetchEvent(url);
  h.handlers.fetch(ev);
  assert.deepStrictEqual(await ev.responded, { body: "retina" }, "still busy: the copy from the last good load");
  answers = [{ ok: false, status: 404, type: "basic" }];
  ev = fetchEvent(url);
  h.handlers.fetch(ev);
  assert.strictEqual((await ev.responded).status, 404, "a file that is gone is reported as gone");
});

/* The loader skips a knowledge file that is not there, so a failed load left
   its conditions out of every suggestion and alert without a word. */
test("a part that did not load is retried twice and then said in red, on whatever page is open", () => {
  const src = /<script>\s*(\(function \(\) \{\s*var missing = window\.ENTOPIC_NOT_LOADED[\s\S]*?)<\/script>/.exec(read("index.html"))[1];
  assert.ok(read("index.html").indexOf("ENTOPIC_NOT_LOADED") < read("index.html").indexOf('<link rel="stylesheet"'),
    "it must be listening before the first file is asked for");
  const store = {};
  const load = (failed) => {
    const on = {}, added = []; let reloads = 0;
    const el = () => ({ style: {}, setAttribute(k, v) { this[k] = v; }, appendChild(c) { this.child = c; } });
    const w = { addEventListener: (t, fn) => { on[t] = fn; } };
    vm.runInNewContext(src, { window: w, setTimeout: (fn) => fn(), location: { reload: () => { reloads++; } },
      sessionStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; }, removeItem: (k) => { delete store[k]; } },
      document: { createElement: el, body: { appendChild: (d) => added.push(d) } }, Number, String });
    failed.forEach((f) => on.error({ target: { tagName: "SCRIPT", getAttribute: (a) => (a === "src" ? f : null) } }));
    on.error({ target: { tagName: "IMG", getAttribute: () => "x.png" } });
    on.load();
    return { reloads, added };
  };
  assert.deepStrictEqual([load([]).reloads, load([]).added.length], [0, 0], "a whole load, or a missing picture, changes nothing");
  assert.strictEqual(load(["knowledge/retina.js"]).reloads, 1);
  assert.strictEqual(load(["knowledge/retina.js"]).reloads, 1);
  const third = load(["knowledge/retina.js"]);
  assert.strictEqual(third.reloads, 0, "never in a loop");
  assert.match(third.added[0].textContent, /urgent alerts may be missing conditions/);
  assert.strictEqual(third.added[0].role, "alert");
  load([]);
  assert.strictEqual(load(["knowledge/retina.js"]).reloads, 1, "a whole load starts the count again");
});

test("the app registers the worker only over https or localhost, never from a folder", () => {
  const src = read("js/build-info.js");
  const run = (protocol, hostname) => {
    let registered = 0;
    const c = {
      navigator: { serviceWorker: { register: () => { registered++; return Promise.resolve(); } } },
      location: { protocol, hostname },
      module: { exports: {} }
    };
    vm.createContext(c);
    vm.runInContext(src, c, { filename: "build-info.js" });
    return { ret: c.buildRegisterServiceWorker(), registered };
  };
  assert.deepStrictEqual(run("https:", "gyandeepnath.github.io"), { ret: true, registered: 1 });
  assert.deepStrictEqual(run("http:", "localhost"), { ret: true, registered: 1 });
  assert.deepStrictEqual(run("file:", ""), { ret: false, registered: 0 });
  assert.deepStrictEqual(run("http:", "clinic.example"), { ret: false, registered: 0 });
});
