/* ═══════════════════════════════════════════════════════════════ */
/* DENIALS, TIME AND WHOSE (v1.19.109)                              */
/*                                                                  */
/* A typed complaint said "doesn't have pain" and the engine read   */
/* pain; "sudden vision loss 10 years ago" raised today's urgent    */
/* alert; "lost sight this morning" raised none. Each urgent chip's */
/* everyday forms (tests/support/urgent-chip-words.js) are run      */
/* through every kind of denial, past and present wording.          */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const { createEngine } = require("../tools/lib/load-engine");
const W = require("./support/urgent-chip-words");
const eng = createEngine();
const C = eng.context;
const p = (x) => Array.from(C.parseComplaintText(x));
const urg = (V, age) => new Set(Array.from(eng.runCase(V, { age: String(age) }).alerts).filter((a) => a.l === "urgent").map((a) => String(a.m).split(" — ")[0]));
const ageOf = (k) => (k === "proptosis" ? 8 : k === "painless_lid_nodule" ? 70 : 60);
const DENY = [(f) => "no " + f, (f) => "I don't have " + f, (f) => "doesn't have " + f, (f) => "doesn’t have " + f, (f) => "isn't having " + f,
  (f) => "does not have " + f, (f) => "denies " + f, (f) => "never had " + f, (f) => "without " + f];
const PAST = [(f) => f + " 10 years ago", (f) => "had " + f + " years ago", (f) => "history of " + f, (f) => "mother had " + f, (f) => "my father had " + f + " last year"];
const NOW = [(f) => f + " since this morning", (f) => f + " today", (f) => "woke up with " + f];

function forms() {
  const out = [];
  for (const k in W) {
    if (k === "brisk_pupils_poor_vision") continue;
    const want = urg({ symptoms: [k] }, ageOf(k));
    for (const f of W[k]) if ([...want].every((x) => urg({ cc: f }, ageOf(k)).has(x))) out.push({ k, f, want });
  }
  return out;
}
const FORMS = forms();

test("no denial of an urgent symptom raises its alert", () => {
  const bad = [];
  for (const { k, f, want } of FORMS) for (const d of DENY) if ([...want].some((x) => urg({ cc: d(f) }, ageOf(k)).has(x))) bad.push(d(f));
  assert.ok(FORMS.length >= 60);
  assert.deepStrictEqual(bad, []);
});

test("present wording keeps every alert", () => {
  const bad = [];
  for (const { k, f, want } of FORMS) for (const d of NOW) { const got = urg({ cc: d(f) }, ageOf(k)); if (![...want].every((x) => got.has(x))) bad.push(d(f)); }
  assert.deepStrictEqual(bad, []);
});

test("years ago, a history of, or a relative's illness raises no alert of today", () => {
  const bad = [];
  for (const { k, f, want } of FORMS) {
    if (/since morning/.test(f)) continue;   /* "since morning ... 10 years ago" contradicts itself; it stays urgent */
    for (const d of PAST) if ([...want].some((x) => urg({ cc: d(f) }, ageOf(k)).has(x))) bad.push(d(f));
  }
  assert.deepStrictEqual(bad, []);
  assert.ok(urg({ cc: "sudden vision loss 10 years ago, worse again today" }, 60).has("Sudden vision loss"), "new again is today's");
  assert.ok(urg({ cc: "mother had glaucoma, I have sudden loss of vision" }, 60).has("Sudden vision loss"), "the patient's own clause still counts");
  assert.ok(p("injury to the eye as a child").includes("trauma_history"));
});

test("every chip read from its own label is not read when denied", () => {
  const all = {}; for (const g in C.SYM_CATS) Object.assign(all, C.SYM_CATS[g]);
  let n = 0; const bad = [];
  for (const k in all) {
    const lab = String(all[k]).toLowerCase().replace(/\(.*?\)/g, "").trim();
    const tok = typeof C.canonicalToken === "function" ? C.canonicalToken(k) : k;
    if (!p(lab).includes(tok)) continue;
    n++;
    for (const d of DENY) if (p(d(lab)).includes(tok)) bad.push(k + ": " + d(lab));
  }
  assert.ok(n >= 40, n + " labels");
  assert.deepStrictEqual(bad, []);
});

test("seeing: a denial when a symptom follows, a loss of sight when nothing, an eye or a distance does", () => {
  assert.ok(!p("cannot see flashes").includes("flashes"));
  assert.ok(!p("not able to see flashes").includes("flashes"));
  for (const x of ["cannot see", "cannot see clearly", "cannot see from right eye", "not seeing well"]) assert.ok(p(x).includes("reduced_vision"), x);
  assert.ok(p("not able to see far").includes("distance_blur"));
});

test("a recent time word makes lost or gone sight sudden", () => {
  for (const x of ["lost sight in one eye this morning", "woke up and cannot see from right eye", "vision gone since yesterday"]) assert.ok(urg({ cc: x }, 55).has("Sudden vision loss"), x);
  assert.ok(!urg({ cc: "blurry since yesterday" }, 55).has("Sudden vision loss"), "blur is not loss of sight");
});

test("white pupil, an eye that will not open, eyes that close normally", () => {
  assert.ok(urg({ cc: "baby has white pupil" }, 1).has("Leukocoria (white pupil reflex)"));
  assert.ok(p("eye does not open").includes("ptosis") && p("not able to open eye").includes("ptosis"));
  assert.ok(p("cannot open my eyes in sunlight").includes("photophobia"));
  assert.deepStrictEqual(p("eyes close normally"), []);
});

test("an eye operation and contact lenses are read from plain words", () => {
  const s = p("redness and pain after cataract surgery last week");
  assert.ok(s.includes("post_surgery") && s.includes("recent_eye_surgery"));
  assert.ok(!p("cataract surgery 5 years ago").includes("recent_eye_surgery"));
  assert.ok(p("contact lens wearer with red painful eye").includes("contact_lens_use"));
});

test("proposed: after recent eye surgery, and in a contact lens wearer, a red painful eye raises a same-day alert", () => {
  const u = (V, age) => Array.from(eng.runCase(V, { age: String(age) }).alerts).filter((a) => a.l === "urgent").map((a) => String(a.m));
  assert.ok(u({ cc: "redness and pain after cataract surgery last week" }, 60).some((m) => /^Red, painful or blurred eye after recent eye surgery/.test(m)));
  assert.ok(u({ symptoms: ["redness", "pain"], hxO: { surgeries: "cataract surgery 5 days ago", flags: [] } }, 60).some((m) => /after recent eye surgery/.test(m)));
  assert.ok(!u({ cc: "cataract surgery 5 years ago, red eye" }, 60).some((m) => /after recent eye surgery/.test(m)));
  assert.ok(u({ cc: "contact lens wearer with red painful eye" }, 25).some((m) => /^Painful red eye in a contact lens wearer/.test(m)));
  assert.ok(!u({ cc: "contact lens wearer, eyes a bit dry" }, 25).some((m) => /contact lens wearer/.test(m)));
});

test("a time phrase belongs to its own part: today's symptom stays beside a past event", () => {
  const W = require("./support/urgent-chip-words.js");
  const urg = (cc, age) => new Set(Array.from(eng.runCase({ cc }, { age: String(age) }).alerts).filter((a) => a.l === "urgent").map((a) => String(a.m).split(" — ")[0]));
  const PASTS = ["had stroke 2 years ago", "had cataract surgery 5 years ago", "injured the eye as a child", "sudden vision loss 10 years ago"];
  const JOIN = [(a, b) => a + ", " + b, (a, b) => a + " and " + b, (a, b) => a + ". " + b, (a, b) => a + " " + b];
  let n = 0; const bad = [];
  for (const k in W) {
    if (k === "brisk_pupils_poor_vision") continue;
    const age = k === "proptosis" ? 8 : k === "painless_lid_nodule" ? 70 : 60;
    for (const f of W[k]) {
      const cur = f + " since 3 days", want = urg(cur, age);
      if (!want.size) continue;
      for (const p of PASTS) for (const j of JOIN) for (const s of [j(cur, p), j(p, cur)]) {
        n++; const g = urg(s, age); if (![...want].every((x) => g.has(x))) bad.push(s);
      }
    }
  }
  assert.ok(n > 1500, "forms tried: " + n);
  assert.deepEqual(bad, []);
  assert.ok(eng.runCase({ cc: "double vision since 3 days, had stroke 2 years ago" }, { age: "60" }).tokens.includes("diplopia"));
  assert.ok(!eng.runCase({ cc: "sudden vision loss, 10 years ago" }, { age: "60" }).tokens.includes("sudden_vision_loss"));
  assert.ok(eng.runCase({ cc: "severe eye pain with vomiting, had migraine 2 years ago" }, { age: "60" }).tokens.includes("pain_severe"));
  assert.ok(eng.runCase({ cc: "sudden loss of vision had cataract surgery 3 years ago" }, { age: "60" }).tokens.includes("sudden_vision_loss"));
  assert.ok(eng.runCase({ cc: "had migraine in 2015 sudden loss of vision" }, { age: "60" }).tokens.includes("sudden_vision_loss"));
  assert.ok(!eng.runCase({ cc: "history of sudden vision loss" }, { age: "60" }).tokens.includes("sudden_vision_loss"));
});

test("a parent speaks for a child; an adult's son is a relative", () => {
  const t = (cc, age) => eng.runCase({ cc }, { age: String(age) }).tokens;
  assert.ok(t("my son has white pupil", 2).includes("leukocoria"));
  assert.ok(t("my daughter is rubbing her eye, red eye", 5).includes("redness"));
  assert.ok(!t("my son has glaucoma", 50).some((k) => /glaucoma/.test(k)));
  assert.ok(t("mother says child has white pupil", 2).includes("leukocoria"));
  assert.ok(t("my mother has sudden loss of vision", 70).includes("sudden_vision_loss"));
  assert.ok(t("mother has severe eye pain today", 70).includes("pain_severe"));
  assert.ok(!t("mother had facial droop", 40).includes("facial_weakness"));
  assert.ok(!t("mother has glaucoma", 40).includes("post_surgery"));
});

test("surgery: the time has to be the operation's, within six weeks, on the eye", () => {
  const recent = (cc) => eng.runCase({ cc }, { age: "60" }).tokens.includes("recent_eye_surgery");
  for (const cc of ["cataract surgery 10 days back, red eye", "lasik 3 weeks ago, pain", "redness after surgery 2 days ago",
    "operated last month, blurred vision", "cataract surgery 5 weeks ago, pain", "had eye surgery recently, red eye",
    "post op day 3 pain", "pain since cataract operation"]) assert.ok(recent(cc), cc);
  const ref = new Date(2026, 11, 25);
  assert.ok(C.parseComplaintText("cataract operation on 10 december, pain", 60, ref).includes("recent_eye_surgery"));
  assert.ok(!C.parseComplaintText("cataract operation on 10 august, pain", 60, ref).includes("recent_eye_surgery"));
  for (const cc of ["cataract surgery 5 years ago, red painful eye since yesterday", "knee surgery last week, red eye",
    "surgery next week, red painful eye", "cataract surgery 3 months ago, pain", "cataract surgery 7 weeks ago, pain"]) assert.ok(!recent(cc), cc);
  const u = (V) => Array.from(eng.runCase(V, { age: "60" }).alerts).some((a) => /after recent eye surgery/.test(a.m));
  assert.ok(u({ symptoms: ["pain"], hxO: { surgeries: "phaco 5 weeks ago", flags: [] } }));
  assert.ok(!u({ symptoms: ["pain"], hxO: { surgeries: "phaco 3 months ago", flags: [] } }));
});

test("past lens wear is history, unless the lenses came out in the last few days", () => {
  const t = (cc) => eng.runCase({ cc }, { age: "30" }).tokens;
  assert.ok(t("used to wear contact lens, red painful eye").includes("contact_lens_history"));
  assert.ok(!t("used to wear contact lens, red painful eye").includes("contact_lens_use"));
  assert.ok(t("stopped wearing contact lenses yesterday, red painful eye").includes("contact_lens_use"));
  assert.ok(t("slept with lenses on, eye pain and redness").includes("contact_lens_use"));
});

test("sight that dropped today is sudden; since yesterday or plain blur is not", () => {
  const t = (cc) => eng.runCase({ cc }, { age: "60" }).tokens;
  assert.ok(t("cannot see clearly since today").includes("sudden_vision_loss"));
  assert.ok(t("vision reduced since this morning").includes("sudden_vision_loss"));
  assert.ok(t("cannot see clearly since yesterday").includes("sudden_vision_loss"));
  assert.ok(t("vision reduced since yesterday").includes("sudden_vision_loss"));
  assert.ok(t("lost vision 2 days ago in right eye").includes("sudden_vision_loss"));
  assert.ok(t("lost vision last week").includes("sudden_vision_loss"));
  assert.ok(!t("lost vision 2 months ago").includes("sudden_vision_loss"));
  assert.ok(!t("blurry since today").includes("sudden_vision_loss"));
});

test("a relative's illness and a verb before 'ago' reach only their own words; a new line ends a clause", () => {
  const t = (cc, age) => eng.runCase({ cc }, { age: String(age || 60) }).tokens;
  assert.ok(t("severe eye pain with vomiting and mother had glaucoma").includes("pain_severe"));
  assert.ok(t("mother had glaucoma red painful eye").includes("pain"));
  assert.ok(t("acid fell in eye stopped smoking 2 years ago").includes("chemical_splash"));
  assert.ok(t("red painful eye\nmother had glaucoma").includes("redness"));
  assert.ok(t("sudden loss of vision - father died of stroke").includes("sudden_vision_loss"));
  assert.ok(!t("mother had facial droop").includes("facial_weakness"));
  const recent = (cc) => t(cc).includes("recent_eye_surgery");
  assert.ok(!recent("abdomen surgery 3 days ago, red eye"));
  assert.ok(!recent("delivery operation last week, blurred vision"));
});

test("symptom words bound a past event: unknown verbs, illnesses and made-up words keep today's symptom", () => {
  const t = (cc) => eng.runCase({ cc }, { age: "60" }).tokens;
  assert.ok(t("double vision fell down 3 years ago").includes("diplopia"));
  assert.ok(t("curtain over vision did chemotherapy in 2018").includes("curtain_vision"));
  assert.ok(t("curtain over vision blorped 3 years ago").includes("curtain_vision"));
  assert.ok(t("flashes and floaters last eye check up 2 years ago").includes("flashes"));
  assert.ok(t("family history of retinitis pigmentosa sudden loss of vision").includes("sudden_vision_loss"));
  assert.ok(t("mother also had same problem severe eye pain with vomiting").includes("pain_severe"));
  assert.ok(t("sister had kerfuffle disease cannot look to the left with both eyes").includes("horizontal_gaze_palsy"));
  assert.ok(!t("chemical fell in my eye 10 years ago").includes("chemical_splash"));
  assert.ok(!t("curtain coming down over my vision 10 years ago").includes("curtain_vision"));
});

test("a denial ends after the history it denies; a list of symptoms stays denied", () => {
  const p = (cc) => C.parseComplaintText(cc, 60);
  assert.ok(p("no h/o trauma sudden loss of vision").includes("sudden_vision_loss"));
  assert.ok(p("never had surgery and severe eye pain").includes("pain_severe"));
  assert.deepEqual(p("no pain, redness or discharge").filter((k) => /pain|redness|discharge/.test(k)), []);
  /* With "and", only the first is denied and the rest is today's (in doubt the symptom stays). */
  assert.ok(p("denies pain, redness and discharge").includes("redness"));
  assert.ok(p("no diabetes, flashes and floaters").includes("flashes"));
  assert.ok(p("no pain, flashes and floaters").includes("floaters"));
  assert.ok(p("never wore glasses sudden loss of vision").includes("sudden_vision_loss"));
  assert.deepEqual(p("no h/o pain"), []);
  assert.ok(!p("no history of trauma or sudden vision loss").includes("sudden_vision_loss"));
  assert.ok(p("no pain, blurred vision").includes("blur"));
});

test("a relative's symptom covers its first phrase only; a later symptom is today's (v1.19.110)", () => {
  const p = (cc) => C.parseComplaintText(cc, 60);
  assert.ok(p("maternal uncle had night blindness suddenly cannot see from left eye").includes("sudden_vision_loss"));
  assert.ok(p("mother had night blindness sudden loss of vision").includes("sudden_vision_loss"));
  assert.ok(p("uncle had redness sudden loss of vision").includes("sudden_vision_loss"));
  assert.ok(p("brother had eye pain a curtain over my eye").includes("curtain_vision"));
  /* In doubt the vision loss stays: a false alert costs less than a missed one. */
  assert.ok(p("mother had headache and sudden loss of vision").includes("sudden_vision_loss"));
  assert.ok(p("brother had dry eyes can't open my eye fully").includes("ptosis"));
  /* The relative's own symptom stays theirs. */
  assert.ok(!p("mother had night blindness sudden loss of vision").includes("night_blindness"));
  assert.deepEqual(p("mother had shadow coming across my vision like a curtain"), []);
  assert.deepEqual(p("mother had glaucoma"), []);
});
