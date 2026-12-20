/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — CLOUD CONFIG                                          */
/*                                                                  */
/* Entopic is offline-first: the exam, engine and knowledge base    */
/* run entirely on the device and NEVER depend on the network.      */
/*                                                                  */
/* BUILT-IN SERVER (v1.11.0). The founder asked on 2026-12-15 for   */
/* Entopic's own Supabase project to be built in, so people only    */
/* sign in instead of typing a server address and key. Being        */
/* pointed at a server sends nothing by itself: clinic records sync */
/* only after sign-in AND the explicit patient-data consent AND the */
/* clinic passphrase (records are encrypted on the device first).   */
/* The knowledge-update check (kb-remote.js) reads published KB     */
/* versions anonymously and sends no clinical data.                 */
/*                                                                  */
/* A practice can still point the device at ITS OWN project         */
/* (configureCloud), or go fully offline (disconnectCloud); both    */
/* choices are kept on the device and survive reloads.              */
/* (docs/BACKEND_OWNERSHIP.md has the history and the setup.)       */
/*                                                                  */
/* (The anon key is a PUBLIC client credential by design; access is */
/* enforced by Row-Level Security in the database, not by hiding    */
/* the key. Never put a service_role key here.)                     */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

/* Entopic's own server. Public client values only (see above). */
var ENTOPIC_SERVER = {
  url: "https://wguxwhovwgpbvhbxrfyg.supabase.co",
  anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndndXh3aG92d2dwYnZoYnhyZnlnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMyMjU3NDUsImV4cCI6MjA5ODgwMTc0NX0.ej0dzTkxYy5rMWdyl2wkoJxdJ3Chxnv7zBP0kBug8Cw"
};

/* Who runs Entopic and its server, for the privacy notice and the help
   panel (v1.14.0). Given by the founder on 2026-12-20. */
var ENTOPIC_OPERATOR = { name: "Gyandeep", email: "gyandeepnath46@gmail.com" };

var CLOUD_CONFIG = {
  enabled: false,
  url: "",
  anonKey: ""
};

function _cloudCfgSet(url, key) {
  CLOUD_CONFIG.url = url || "";
  CLOUD_CONFIG.anonKey = key || "";
  CLOUD_CONFIG.enabled = !!(CLOUD_CONFIG.url && CLOUD_CONFIG.anonKey);
}

/* Which server this device uses: the practice's own project if one was
   connected, nothing if the device was taken offline, else Entopic's server. */
(function applyCloudOverrides() {
  var url = "", key = "", off = false;
  if (typeof localStorage !== "undefined") {
    try {
      url = localStorage.getItem("entopic_cloud_url") ||
            localStorage.getItem("entopic_cloud_url_override") || "";
      key = localStorage.getItem("entopic_cloud_key") || "";
      off = localStorage.getItem("entopic_cloud_off") === "1";
    } catch (e) { /* unreadable storage → behave as a fresh device */ }
  }
  if (off) { _cloudCfgSet("", ""); return; }
  if (url && key) { _cloudCfgSet(url, key); return; }
  _cloudCfgSet(ENTOPIC_SERVER.url, ENTOPIC_SERVER.anonKey);
})();

/* Connect this device to YOUR Supabase project. Stored locally only. */
function configureCloud(url, anonKey) {
  url = String(url || "").trim();
  anonKey = String(anonKey || "").trim();
  if (!/^https:\/\/.+\.supabase\.co/.test(url) || anonKey.length < 20) return false;
  try {
    localStorage.setItem("entopic_cloud_url", url);
    localStorage.setItem("entopic_cloud_key", anonKey);
    localStorage.removeItem("entopic_cloud_off");
  } catch (e) { return false; }
  _cloudCfgSet(url, anonKey);
  return true;
}

function cloudConfigured() { return !!(CLOUD_CONFIG.url && CLOUD_CONFIG.anonKey); }

/* True when the device is on Entopic's built-in server. */
function cloudIsBuiltIn() {
  return cloudConfigured() &&
    CLOUD_CONFIG.url.replace(/\/+$/, "") === ENTOPIC_SERVER.url;
}

/* Take the device fully offline: forget any project, and do not fall back to
   the built-in server on the next load. */
function disconnectCloud() {
  try {
    localStorage.removeItem("entopic_cloud_url");
    localStorage.removeItem("entopic_cloud_url_override");
    localStorage.removeItem("entopic_cloud_key");
    localStorage.setItem("entopic_cloud_off", "1");
  } catch (e) {}
  _cloudCfgSet("", "");
}

/* Go back to Entopic's built-in server (forgets a practice's own project). */
function cloudUseBuiltIn() {
  try {
    localStorage.removeItem("entopic_cloud_url");
    localStorage.removeItem("entopic_cloud_url_override");
    localStorage.removeItem("entopic_cloud_key");
    localStorage.removeItem("entopic_cloud_off");
  } catch (e) {}
  _cloudCfgSet(ENTOPIC_SERVER.url, ENTOPIC_SERVER.anonKey);
  return true;
}
