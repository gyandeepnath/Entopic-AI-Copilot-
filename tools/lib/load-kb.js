/* ═══════════════════════════════════════════════════════════════ */
/* KB LOADER (Node)                                                */
/* Loads the browser-global knowledge base + token layers into a    */
/* sandboxed context so tooling/tests can inspect them in Node,      */
/* without a browser and without modifying any app source.          */
/*                                                                  */
/* The app assembles itself via ordered <script> tags that declare  */
/* `var KB_* = [...]` in global scope. We replicate that load order  */
/* inside a single vm context, then hand back the assembled globals. */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const REPO_ROOT = path.resolve(__dirname, "..", "..");
const KNOWLEDGE_DIR = path.join(REPO_ROOT, "knowledge");

/* Load order mirrors the <script> ordering in index.html:            */
/* domain files first, then the token layers, then loader.js which    */
/* assembles KNOWLEDGE_ALL and the derived indexes.                   */
const LOAD_ORDER = require("./kb-load-order").kbBaseNames();

function loadKnowledgeBase(options) {
  options = options || {};
  const sandbox = {};
  // loader.js logs a summary line; silence it unless caller wants it.
  sandbox.console = options.verbose ? console : { log() {}, warn() {}, error() {} };
  const context = vm.createContext(sandbox);

  for (const file of LOAD_ORDER) {
    const full = path.join(KNOWLEDGE_DIR, file);
    const src = fs.readFileSync(full, "utf8");
    vm.runInContext(src, context, { filename: full });
  }

  return sandbox;
}

/* The founder's sign-off state of one condition, as the app itself works it
   out at boot (js/kb-signoffs.js): "verified" only when knowledge/verified.js
   holds a sign-off whose content fingerprint still matches the condition.
   Tests use it so a condition the founder has signed off is not reported as
   missing its review flag, while any other condition still must carry it. */
function signoffStateOf(sandbox, cond) {
  if (typeof sandbox.signoffState !== "function") {
    const src = fs.readFileSync(path.join(REPO_ROOT, "js", "kb-signoffs.js"), "utf8");
    vm.runInContext(src, sandbox, { filename: "kb-signoffs.js" });
  }
  return sandbox.signoffState(cond).state;
}

module.exports = { loadKnowledgeBase, signoffStateOf, REPO_ROOT, KNOWLEDGE_DIR, LOAD_ORDER };
