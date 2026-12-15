/* ═══════════════════════════════════════════════════════════════ */
/* A SMALL IN-MEMORY IndexedDB FOR TESTS                            */
/*                                                                  */
/* Node has no IndexedDB, and CI installs no dependencies, so the   */
/* record-store tests bring their own. It implements only what      */
/* js/record-store.js uses — open/upgrade, readwrite and readonly   */
/* transactions, put/get/delete/getAll/clear on keyPath stores —    */
/* with the behaviour that matters for losing data:                 */
/*                                                                  */
/*   · callbacks fire asynchronously, as in a browser               */
/*   · a transaction commits ALL of its writes or NONE of them      */
/*   · a transaction can be made to fail (quota, abort) on demand   */
/*   · what is read back can be made to differ from what was put,   */
/*     to prove the one-time copy checks rather than trusts          */
/*                                                                  */
/* Values are deep-copied in and out (structuredClone), so a test   */
/* cannot pass because two parts of the code share one object.     */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

function later(fn) { setImmediate(fn); }

function domError(name) {
  const e = new Error(name);
  e.name = name;
  return e;
}

function createFakeIndexedDB() {
  const databases = new Map();   /* name -> { version, stores: Map(name -> {keyPath, data: Map}) } */
  const control = {
    txCount: 0,
    failTx: null,          /* (info) => error name | null : make a readwrite tx abort */
    tamperRead: null,      /* (storeName, value) => value : alter what getAll returns */
    failOpen: null,        /* error name: make indexedDB.open fail */
    databases
  };

  function makeDb(name, entry) {
    const db = {
      name,
      get version() { return entry.version; },
      objectStoreNames: { contains: (s) => entry.stores.has(s) },
      onversionchange: null,
      closed: false,
      createObjectStore(s, opts) {
        if (!db._upgrading) throw domError("InvalidStateError");
        entry.stores.set(s, { keyPath: (opts && opts.keyPath) || "k", data: new Map() });
        return {};
      },
      close() { db.closed = true; },
      transaction(names, mode) {
        if (db.closed) throw domError("InvalidStateError");
        names = Array.isArray(names) ? names : [names];
        names.forEach((s) => { if (!entry.stores.has(s)) throw domError("NotFoundError"); });
        return makeTx(entry, names, mode || "readonly");
      }
    };
    return db;
  }

  function makeTx(entry, names, mode) {
    control.txCount++;
    const staging = new Map();
    names.forEach((s) => staging.set(s, new Map(entry.stores.get(s).data)));
    const queue = [];
    let finished = false;
    const touched = new Set();
    const tx = {
      mode, error: null, oncomplete: null, onabort: null, onerror: null,
      objectStore(s) {
        if (!staging.has(s)) throw domError("NotFoundError");
        const data = staging.get(s);
        const keyPath = entry.stores.get(s).keyPath;
        function req(run) {
          if (finished) throw domError("TransactionInactiveError");
          const r = { result: undefined, error: null, onsuccess: null, onerror: null };
          queue.push(() => { r.result = run(); if (r.onsuccess) r.onsuccess({ target: r }); });
          return r;
        }
        function writable() { if (mode !== "readwrite") throw domError("ReadOnlyError"); touched.add(s); }
        return {
          put(v) { writable(); const c = structuredClone(v); return req(() => { data.set(c[keyPath], c); return c[keyPath]; }); },
          delete(k) { writable(); return req(() => { data.delete(k); }); },
          clear() { writable(); return req(() => { data.clear(); }); },
          get(k) {
            return req(() => {
              const v = data.has(k) ? structuredClone(data.get(k)) : undefined;
              return v === undefined || !control.tamperRead ? v : control.tamperRead(s, v);
            });
          },
          getAll() {
            return req(() => [...data.values()].map((v) => {
              v = structuredClone(v);
              return control.tamperRead ? control.tamperRead(s, v) : v;
            }));
          }
        };
      }
    };
    function step() {
      if (queue.length) {
        const op = queue.shift();
        try { op(); } catch (e) { return abort(e.name ? e : domError("UnknownError")); }
        return later(step);
      }
      /* Commit. */
      if (mode === "readwrite" && control.failTx) {
        const name = control.failTx({ stores: names, touched: [...touched], staging });
        if (name) return abort(domError(name));
      }
      finished = true;
      if (mode === "readwrite") touched.forEach((s) => { entry.stores.get(s).data = staging.get(s); });
      if (tx.oncomplete) tx.oncomplete({ target: tx });
    }
    function abort(err) {
      finished = true;
      tx.error = err;
      if (tx.onerror) tx.onerror({ target: tx });
      if (tx.onabort) tx.onabort({ target: tx });
    }
    later(step);
    return tx;
  }

  const indexedDB = {
    _control: control,
    open(name, version) {
      const r = { result: null, error: null, onsuccess: null, onerror: null, onupgradeneeded: null, onblocked: null };
      later(() => {
        if (control.failOpen) {
          r.error = domError(control.failOpen);
          if (r.onerror) r.onerror({ target: r });
          return;
        }
        let entry = databases.get(name);
        const fresh = !entry;
        if (!entry) { entry = { version: 0, stores: new Map() }; databases.set(name, entry); }
        const want = version || Math.max(1, entry.version);
        if (want < entry.version) {
          r.error = domError("VersionError");
          if (r.onerror) r.onerror({ target: r });
          return;
        }
        const db = makeDb(name, entry);
        r.result = db;
        if (want > entry.version || fresh) {
          entry.version = want;
          db._upgrading = true;
          if (r.onupgradeneeded) r.onupgradeneeded({ target: r, oldVersion: 0, newVersion: want });
          db._upgrading = false;
        }
        if (r.onsuccess) r.onsuccess({ target: r });
      });
      return r;
    },
    deleteDatabase(name) {
      databases.delete(name);
      const r = { onsuccess: null };
      later(() => { if (r.onsuccess) r.onsuccess({ target: r }); });
      return r;
    }
  };
  return indexedDB;
}

module.exports = { createFakeIndexedDB };
