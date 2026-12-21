/* A small in-memory IndexedDB for the Node harnesses: the parts Entopic uses
   (open with an upgrade, put/get/getAll/delete/clear, a cursor), every answer
   asynchronous, values structured-cloned as a real one does. One Map of
   databases per device, so a "clean device" starts with none. */
"use strict";

function copy(v) {
  if (v === undefined || v === null || typeof v !== "object") return v;
  if (typeof Blob !== "undefined" && v instanceof Blob) return v;          /* blobs are immutable */
  return structuredClone(v);
}

module.exports = function fakeIndexedDB(later) {
  later = later || ((f) => setImmediate(f));
  const dbs = new Map();

  function transaction(db, names) {
    const tx = { error: null };
    let open = 0, over = false;
    const settle = () => { if (!open && !over) later(() => { if (!open && !over) { over = true; if (tx.oncomplete) tx.oncomplete(); } }); };
    const request = (work) => {
      const rq = {};
      open++;
      later(() => {
        try { rq.result = work(); if (rq.onsuccess) rq.onsuccess({ target: rq }); }
        catch (e) { rq.error = e; tx.error = e; if (rq.onerror) rq.onerror({ target: rq }); if (tx.onerror) tx.onerror({ target: tx }); }
        open--; settle();
      });
      return rq;
    };
    tx.abort = () => { over = true; if (tx.onabort) later(() => tx.onabort()); };
    tx.objectStore = (name) => {
      const s = db.stores.get(name);
      if (!s) throw new Error("no such store: " + name);
      return {
        put: (v, k) => { const c = copy(v); return request(() => { s.data.set(s.keyPath ? c[s.keyPath] : k, c); return k; }); },
        get: (k) => request(() => copy(s.data.get(k))),
        getAll: () => request(() => Array.from(s.data.values(), copy)),
        getAllKeys: () => request(() => Array.from(s.data.keys())),
        delete: (k) => request(() => { s.data.delete(k); }),
        clear: () => request(() => { s.data.clear(); }),
        openCursor: () => {
          const keys = Array.from(s.data.keys());
          let i = 0;
          const rq = {};
          const step = () => {
            open++;
            later(() => {
              rq.result = i < keys.length ? { key: keys[i], value: copy(s.data.get(keys[i])), continue: () => { i++; step(); } } : null;
              if (rq.onsuccess) rq.onsuccess({ target: rq });
              open--; settle();
            });
          };
          step();
          return rq;
        }
      };
    };
    settle();
    return tx;
  }

  return {
    _dbs: dbs,
    open(name, version) {
      const rq = {};
      later(() => {
        let db = dbs.get(name);
        const fresh = !db || db.version < (version || 1);
        if (!db) { db = { version: 0, stores: new Map() }; dbs.set(name, db); }
        const handle = {
          name, objectStoreNames: { contains: (n) => db.stores.has(n) },
          createObjectStore: (n, o) => { db.stores.set(n, { keyPath: o && o.keyPath, data: new Map() }); },
          transaction: (names) => transaction(db, names), close() {}
        };
        rq.result = handle;
        if (fresh) { db.version = version || 1; if (rq.onupgradeneeded) rq.onupgradeneeded({ target: rq, oldVersion: 0 }); }
        if (rq.onsuccess) rq.onsuccess({ target: rq });
      });
      return rq;
    },
    deleteDatabase(name) { const rq = {}; later(() => { dbs.delete(name); if (rq.onsuccess) rq.onsuccess({ target: rq }); }); return rq; }
  };
};
