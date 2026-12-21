/* One clinic device in Node: Entopic's real storage, sync, backup and sharing
   files, over a localStorage and an IndexedDB that outlive a "reload".
   new Device({ fetch }) is a clean device; .boot() is opening the app. */
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { webcrypto } = require("node:crypto");
const fakeIndexedDB = require("./fake-idb");

const ROOT = path.resolve(__dirname, "..", "..");
/* In index.html's order, without the screens. */
const FILES = ["dom-escape", "build-info", "browser-io", "data-classification", "events", "record-store", "data-model", "clinician-dx", "storage-mirror",
  "local-vault", "vault-secrets", "backup-crypto", "cloud-config", "cloud-crypto", "cloud-sync", "cloud-replication", "clinical-record", "consent",
  "research-corpus", "feedback", "storage", "visit-store", "storage-backup", "storage-migrations", "storage-autobackup", "cloud-backup", "cloud-owner",
  "ui-backups", "audit-clinical", "storage-archive", "privacy", "clinic-mode", "file-store", "investigations"];
const SCRIPTS = FILES.map((f) => new vm.Script(fs.readFileSync(path.join(ROOT, "js", f + ".js"), "utf8"), { filename: "js/" + f + ".js" }));

class Device {
  constructor(opts) {
    this.opts = opts || {};
    this.local = new Map();
    this.idb = fakeIndexedDB();
    this.said = [];                 /* alerts and confirms, in order */
    this.saved = [];                /* files offered for download */
  }
  async boot() {
    const me = this, ls = this.local;
    this.reloaded = false;
    const localStorage = {
      getItem: (k) => (ls.has(String(k)) ? ls.get(String(k)) : null), setItem: (k, v) => { ls.set(String(k), String(v)); },
      removeItem: (k) => { ls.delete(String(k)); }, clear: () => ls.clear(), key: (i) => Array.from(ls.keys())[i] ?? null, get length() { return ls.size; }
    };
    const c = {
      console: { log() {}, info() {}, warn() {}, error() {} }, localStorage, sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
      indexedDB: this.idb, crypto: webcrypto, fetch: this.opts.fetch || (async () => { throw new TypeError("offline"); }),
      Blob, Response, TextEncoder, TextDecoder, CompressionStream, DecompressionStream, URL, btoa, atob, structuredClone, performance,
      /* Short waits are shortened; the long ones (a daily tick, an hour's lock) never come. */
      setTimeout: (f, ms) => (ms >= 30000 ? 0 : setTimeout(f, Math.min(ms || 0, 5))), clearTimeout, setInterval: () => 0, clearInterval() {},
      navigator: { userAgent: this.opts.ua || "Mozilla/5.0 (Windows NT 10.0) Chrome/140", onLine: true },
      alert: (m) => { me.said.push(String(m)); }, confirm: (m) => { me.said.push(String(m)); return true; }, prompt: () => null,
      location: { reload: () => { me.reloaded = true; }, href: "https://example.test/", origin: "https://example.test", pathname: "/" },
      CV: null, CP: null, P: null, V: null, CU: null
    };
    c.window = undefined;
    vm.createContext(c);
    this.c = c;
    this.run = (e) => vm.runInContext(e, c);
    for (const s of SCRIPTS) s.runInContext(c);
    c.dlSaveAs = (name, text) => { me.saved.push({ name, text }); return true; };
    c.isAdmin = () => me.opts.admin !== false;
    if (typeof c.recordStoreOpen === "function") await c.recordStoreOpen();
    if (typeof c.migrationsRun === "function") c.migrationsRun();
    if (typeof c.visitStoreSplitNow === "function") c.visitStoreSplitNow();      /* js/app.js does this at every start */
    return this;
  }
  /* Wait until nothing has reached the server for a moment. */
  async quiet(log, ms) {
    let n = -1;
    while (n !== log.length) { n = log.length; await new Promise((r) => setTimeout(r, ms || 60)); }
  }
}
module.exports = { Device };
