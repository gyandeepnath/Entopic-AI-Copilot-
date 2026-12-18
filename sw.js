/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — SERVICE WORKER (v1.12.0)                               */
/*                                                                  */
/* Makes the hosted app work offline after the first visit and lets */
/* phones and computers install it as an app. Entopic was already   */
/* offline-first when index.html was opened from a folder; opened   */
/* from the web link it needed the network every time.              */
/*                                                                  */
/* Strategy: NETWORK FIRST, cache as fallback, same-origin GETs     */
/* only. Online, every file comes fresh from the server, so a new   */
/* release is never hidden behind an old cache. Offline, the copy   */
/* saved on the last good load is served. Nothing from another host */
/* is touched: Supabase sync, the Claude API and web fonts go to the*/
/* network exactly as before, and no patient data is ever cached    */
/* here (it lives in IndexedDB / localStorage, not in responses).   */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

/* v2 (1.14.0): every file is fetched with cache "no-cache", which asks the
   server whether the browser's own copy is still current. Without it, the
   browser's HTTP cache (GitHub Pages allows ten minutes) could hand back an
   OLD script beside a NEW page right after a release: the page then ran
   half one version and half the other. A check costs a tiny "not
   modified" reply when nothing changed. */
var SW_CACHE = "entopic-shell-v2";

self.addEventListener("install", function (event) {
  /* Save the page itself at once, so even a visit that ends early can
     reopen offline. Every script is saved as the page loads it. */
  event.waitUntil(
    caches.open(SW_CACHE)
      .then(function (c) { return c.addAll(["./", "./index.html"]); })
      .catch(function () {})
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k.indexOf("entopic-shell-") === 0 && k !== SW_CACHE) return caches.delete(k);
        return null;
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(req, { cache: "no-cache" }).then(function (res) {
      if (res && res.ok && res.type === "basic") {
        var copy = res.clone();
        caches.open(SW_CACHE).then(function (c) { c.put(req, copy); }).catch(function () {});
      }
      return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (hit) {
        if (hit) return hit;
        if (req.mode === "navigate") return caches.match("./index.html");
        return Response.error();
      });
    })
  );
});
