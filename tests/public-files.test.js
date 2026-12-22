/* ═══════════════════════════════════════════════════════════════ */
/* WHAT THE PUBLIC CAN READ                                         */
/*                                                                  */
/* On 2026-12-22 the founder had Entopic's internal documents moved */
/* to a private repository, and the rest kept off the website. This */
/* fails when one comes back, or when a new file would be published */
/* without anyone deciding that it should be.                       */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const excluded = read("_config.yml").split("\n").map((l) => /^ {2}- (\S+)$/.exec(l)).filter(Boolean).map((m) => m[1]);

/* Every top-level file and folder that the website serves. */
const PUBLISHED = ["LICENSE", "START-HERE.md", "css", "docs", "icons", "index.html", "js", "knowledge", "manifest.webmanifest", "sw.js"];
/* Guides written for the people who use Entopic. */
const GUIDES = ["DPDP_BREACH_RESPONSE_PLAN.md", "EDUCATION_DEPLOYMENT.md", "OWN_SERVER.md"];

test("the website serves the app and its guides, and nothing else", () => {
  const top = fs.readdirSync(ROOT).filter((f) => !f.startsWith(".") && f !== "_config.yml" && f !== "node_modules");
  assert.deepStrictEqual(top.filter((f) => !excluded.includes(f)).sort(), PUBLISHED.slice().sort(),
    "a new top-level file is published unless _config.yml leaves it out: decide which, and list it there or here");
  for (const f of excluded) assert.ok(fs.existsSync(path.join(ROOT, f)), "_config.yml names a file that is gone: " + f);
});

test("docs/ holds only guides for users, and the decision records the checks read", () => {
  assert.deepStrictEqual(fs.readdirSync(path.join(ROOT, "docs")).sort(), GUIDES.concat("adr").sort(),
    "internal documents belong in the private repository entopic-internal-docs (see CLAUDE.md)");
  assert.ok(excluded.includes("docs/adr"));
  for (const f of ["NEEDS_REVIEW.md", "CONTINUE_HERE.md"]) assert.ok(!fs.existsSync(path.join(ROOT, f)), f + " is internal");
});

test("every guide the app or another guide points to is there to open", () => {
  const files = ["START-HERE.md"].concat(GUIDES.map((g) => "docs/" + g));
  for (const f of files) {
    for (const m of read(f).matchAll(/\]\((?!https?:)([^)#]+)\)/g)) {
      const to = path.posix.join(path.posix.dirname(f), m[1]);
      assert.ok(fs.existsSync(path.join(ROOT, to)) && !excluded.some((x) => to === x || to.startsWith(x + "/")), f + " links to " + to);
    }
  }
  for (const f of ["js/app.js", "js/privacy.js", "js/ui-a11y.js"]) {
    const shown = read(f).replace(/\/\*[\s\S]*?\*\//g, "");
    for (const m of shown.matchAll(/(?:docs\/)?[A-Z][A-Z0-9_-]+\.md/g)) assert.ok(files.includes(m[0]), f + " sends people to " + m[0]);
  }
});
