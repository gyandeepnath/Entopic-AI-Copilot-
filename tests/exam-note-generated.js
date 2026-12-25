/* Generated notes for the exam-as-notes reader (js/exam-note.js).
   Used by tests/exam-note.test.js; run on its own to see every failure:
     node tests/exam-note-generated.js 20000
   Each note is built from parts whose truth is known, in many orders,
   punctuations and eye words, with distractors and broken variants. The
   rule checked is the one the reader must keep: every value is written to
   the right eye or its sentence is listed, a broken sentence writes
   nothing, and no normal is written for a part of an eye that the note
   calls abnormal or uncertain anywhere. */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");

function loadReader() {
  const ctx = { console };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "js", "exam-note.js"), "utf8"), ctx, { filename: "exam-note.js" });
  return (t) => vm.runInContext("examNoteParse(" + JSON.stringify(t) + ")", ctx);
}

function rng(seed) { let x = seed >>> 0 || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }

const EYES = [["RE", "LE"], ["OD", "OS"], ["right eye", "left eye"], ["Right:", "Left:"], ["re", "le"], ["Right eye", "Left eye"]];
const MEAS = {
  iop: { keys: ["IOP", "Pressure", "IOP (GAT)", "Tension"], val: (r) => String(8 + Math.floor(r() * 30)), path: (e) => "iop." + e, unit: [" mmHg", ""] },
  va: { keys: ["VA", "Vision", "UCVA"], val: (r) => ["6/6", "6/9", "6/12", "6/18", "6/24", "6/36", "6/60", "CF", "HM"][Math.floor(r() * 9)], path: (e) => "va." + e + "_un", unit: [""] },
  cd: { keys: ["CDR", "C/D", "Cup:disc ratio", "CD ratio"], val: (r) => "0." + (1 + Math.floor(r() * 9)), path: (e) => "fun." + e + ".cd_v", unit: [""] },
  rx: { keys: ["Rx", "Refraction"], val: (r) => {
      const s = (r() < 0.5 ? "-" : "+") + (Math.floor(r() * 8) * 0.25 + 0.25).toFixed(2);
      if (r() < 0.5) return { text: s + " DS", sph: s };
      const c = "-" + (Math.floor(r() * 6) * 0.25 + 0.25).toFixed(2), a = String(Math.floor(r() * 180) + 1);
      const sep = [" / ", "/", " ", " DS / "][Math.floor(r() * 4)], x = [" x ", "x", " x", " @ "][Math.floor(r() * 4)];
      return { text: s + sep + c + x + a, sph: s, cyl: c, ax: a };
    }, path: (e) => "rx." + e + "_sph", unit: [""] }
};
const SAFE_PREFIX = ["", "at 10 am ", "at 14:30 ", "target 14, ", "today ", "on 2 drops, ", "at 9.30 am, "];
const BAD_PREFIX = ["at 10 ", "x3 ", "3 "];

/* Normal and abnormal phrases by part of the eye, with the boxes a normal fills. */
const PARTS = {
  lens: { normal: ["clear lens", "lens clear", "lens is clear"], abnormal: ["PSC 2", "NS 3", "dense cataract", "cortical spokes", "PCIOL", "PSC?"], boxes: (e) => [["sl." + e + ".ns", "0"], ["sl." + e + ".c", "0"], ["sl." + e + ".psc", "0"]] },
  ac: { normal: ["AC quiet", "no cells", "AC: quiet"], abnormal: ["cells 2+", "hypopyon", "fibrin in AC", "flare 1+", "AC cells 1+"], boxes: (e) => [["sl." + e + ".cells", "0"], ["sl." + e + ".flare", "0"]] },
  cornea: { normal: ["cornea clear", "clear cornea", "cornea: clear"], abnormal: ["corneal ulcer", "KCS", "SPK", "corneal oedema", "dendritic ulcer", "corneal scar"], boxes: (e) => [["sl." + e + ".cornea", "Clear"]] },
  angle: { normal: ["angles open", "open angles"], abnormal: ["narrow angles", "PAS inferiorly", "closed angle", "angle recession"], boxes: (e) => [["gon." + e + ".s", "Open"]] },
  fundus: { normal: ["fundus normal", "normal fundus", "fundus: normal"], abnormal: ["drusen", "macular hole", "retinal detachment", "disc pallor", "dot blot haemorrhages", "lattice degeneration", "CNV", "vitreous haemorrhage"], boxes: (e) => [["fun." + e + ".disc", "Normal"], ["fun." + e + ".mac", "Normal"], ["fun." + e + ".periph", "Normal"]] },
  retina: { normal: ["retina flat", "flat retina", "no breaks"], abnormal: ["retinal detachment", "retinal tear", "lattice", "horseshoe tear"], boxes: (e) => [["fun." + e + ".periph", "Flat"], ["fun." + e + ".periph", "No breaks"]] }
};

/* Boxes with one value for both eyes (v1.19.96, coordinator's check): a
   normal fills them only when given for both eyes or with no eye, and never
   beside a finding of that part in either eye. */
const SHARED = {
  pupil: { normal: ["no RAPD", "RAPD negative", "no APD"], abnormal: ["RAPD", "RAPD +ve", "Marcus Gunn pupil"], boxes: [["pupil.rapd", "None"]] },
  motility: { normal: ["EOM full", "full eye movements", "motility full"], abnormal: ["abduction deficit", "restricted upgaze", "nystagmus", "sixth nerve palsy", "limited adduction", "elevation -2"], boxes: [["mot.versions", "Full"], ["mot.ductions", "Full"]] },
  align: { normal: ["ortho", "cover test ortho", "orthophoria"], abnormal: ["esotropia", "exotropia", "XT 20", "exophoria", "esotropia 15 PD", "constant exotropia"], boxes: [["bv.ct_type_d", "Orthophoria"], ["bv.ct_type_n", "Orthophoria"]] },
  colour: { normal: ["Ishihara 17/17", "colour vision normal"], abnormal: ["Ishihara 9/17", "colour vision defective"], boxes: [["neuro.cv.status", "Normal"]] },
  amsler: { normal: ["Amsler normal"], abnormal: ["Amsler distortion", "metamorphopsia", "distorted Amsler", "Amsler scotoma"], boxes: [["neuro.amsler", "Normal"]] }
};
function sharedCase(r) {
  const s = pick(r, Object.keys(SHARED)), P = SHARED[s], ew = pick(r, EYES.filter((x) => !/:$/.test(x[0])));
  const nEye = pick(r, ["", "OU", ew[0], ew[1]]), aEye = pick(r, ["", ew[0], ew[1]]), withA = r() < 0.6;
  const N = withEye(r, pick(r, P.normal), nEye), Atext = pick(r, P.abnormal), A = withEye(r, Atext, aEye);
  const join = pick(r, [", ", ". ", "; ", "\n", " and "]);
  const note = withA ? (r() < 0.5 ? N + join + A : A + join + N) : N;
  return { note, shared: s, nEye, withA, Atext, aSide: aEye === ew[0] ? "od" : aEye === ew[1] ? "os" : "" };
}
function checkShared(parse, c) {
  const r = parse(c.note), at = {}, bad = [];
  r.fills.forEach((f) => { at[f.path] = f.value; });
  const listed = r.unread.map((u) => u.text).join(" | ");
  const may = (c.nEye === "" || c.nEye === "OU") && !c.withA;
  for (const [p, v] of SHARED[c.shared].boxes) if (at[p] === v && !may) bad.push("shared normal " + p + "=" + v + " written for " + JSON.stringify(c.note));
  /* v1.19.97: a one-eye finding may now be written: to its own box, for the eye named, never the other. */
  const ABN = { "pupil.rapd": (v) => v !== "None", "mot.notes": () => true, "mot.ductions": (v) => v !== "Full", "bv.ct_d": () => true, "bv.ct_n": () => true, "bv.ct_lat": () => true, "neuro.amsler": (v) => v !== "Normal", "neuro.notes": () => true };
  const wroteA = Object.keys(at).filter((p) => ABN[p] && ABN[p](at[p]));
  if (c.withA && !wroteA.length && listed.toLowerCase().indexOf(c.Atext.toLowerCase()) < 0) bad.push("the finding " + JSON.stringify(c.Atext) + " was neither written nor listed");
  const other = c.aSide === "od" ? /\bOS\b|left eye/i : c.aSide === "os" ? /\bOD\b|right eye/i : null;
  if (c.withA && other) wroteA.forEach((p) => { if (other.test(at[p])) bad.push("the finding " + JSON.stringify(c.Atext) + " written for the other eye: " + p + "=" + at[p] + " in " + JSON.stringify(c.note)); });
  if (c.withA && !c.aSide) wroteA.forEach((p) => { if (/\(O[DSU]\)|right eye|left eye/i.test(at[p])) bad.push("no eye named, yet " + p + "=" + at[p] + " in " + JSON.stringify(c.note)); });
  return { bad, at, listed };
}

const pick = (r, a) => a[Math.floor(r() * a.length)];
const withEye = (r, phrase, eye) => (eye ? (r() < 0.5 ? eye + " " + phrase : phrase + " " + eye) : phrase);

function measCase(r) {
  const k = pick(r, Object.keys(MEAS)), M = MEAS[k], ew = pick(r, EYES);
  const v = { od: M.val(r), os: M.val(r) };
  const tx = (x) => (typeof x === "object" ? x.text : x);
  const unit = pick(r, M.unit), order = r() < 0.5 ? ["od", "os"] : ["os", "od"];
  const labelFirst = r() < 0.6 || /:$/.test(ew[0]);
  const lab = (e) => (e === "od" ? ew[0] : ew[1]);
  const group = (e) => (labelFirst ? lab(e) + " " + tx(v[e]) + unit : tx(v[e]) + unit + " " + lab(e));
  const broken = r() < 0.2;
  let body = group(order[0]) + pick(r, [" ", ", ", " and "]) + group(order[1]);
  let prefix = pick(r, SAFE_PREFIX);
  if (broken) {
    const how = Math.floor(r() * 3);
    if (how === 0) prefix = pick(r, BAD_PREFIX);
    else if (how === 1) body = group(order[0]) + " " + (k === "rx" ? "-1.25" : tx(M.val(r))) + " " + group(order[1]);
    else body = lab(order[0]) + " " + lab(order[1]) + " " + tx(v[order[1]]);
  }
  const note = pick(r, M.keys) + " " + prefix + body;
  return { note, k, v, broken };
}

function partCase(r) {
  const names = Object.keys(PARTS), s = pick(r, names), P = PARTS[s];
  const ew = pick(r, EYES.filter((x) => !/:$/.test(x[0])));
  const nEye = pick(r, ["", "", "OU", ew[0], ew[1]]), aEye = pick(r, ["", ew[0], ew[1]]);
  const other = r() < 0.25 ? pick(r, names.filter((x) => x !== s)) : s;
  let N = withEye(r, pick(r, P.normal), nEye);
  let unsureN = r() < 0.1; if (unsureN) N += "?";
  const Atext = pick(r, PARTS[other].abnormal), A = withEye(r, Atext, aEye);
  const join = pick(r, [", ", " and ", ". ", "; ", "\n", ". Also ", " but "]);
  let note = (r() < 0.5 ? N + join + A : A + join + N) + (r() < 0.15 ? ". Patient left early" : "");
  let aEyes = aEye === ew[0] ? ["od"] : aEye === ew[1] ? ["os"] : ["od", "os"];
  /* A heading eye for the whole sentence: "LE: lens clear, PSC 3". */
  if (r() < 0.15) { const h = pick(r, [[ew[0] + ":", ["od"]], [ew[1] + ":", ["os"]], [ew[1] + " -", ["os"]]]); note = h[0] + " " + pick(r, P.normal) + ", " + Atext; aEyes = h[1]; unsureN = false; }
  /* Measurements in the same sentence, before or after. */
  if (r() < 0.2) note = (r() < 0.5 ? "VA RE 6/9 LE 6/6, " + note : note + ", IOP RE 16 LE 18");
  return { note, s, other, aEyes, Atext, unsureN };
}

const NORMAL_BOXES = (s, e) => {
  const out = PARTS[s].boxes(e);
  if (s === "fundus") out.push(...PARTS.retina.boxes(e), ["fun." + e + ".mac", "Normal"]);
  if (s === "retina") out.push(["fun." + e + ".periph", "Normal"]);
  return out;
};
/* Fundus findings that also speak against "retina flat" or "no breaks". */
const PERIPHERAL = ["retinal detachment", "dot blot haemorrhages", "lattice degeneration", "vitreous haemorrhage"];

function check(parse, c) {
  const r = parse(c.note), at = {};
  r.fills.forEach((f) => { at[f.path] = f.value; });
  const listed = r.unread.map((u) => u.text).join(" | ");
  const bad = [];
  if (c.k) {
    const M = MEAS[c.k];
    for (const e of ["od", "os"]) {
      const got = at[M.path(e)], want = typeof c.v[e] === "object" ? c.v[e].sph : c.v[e];
      if (c.broken) { if (got !== undefined) bad.push("a broken sentence wrote " + M.path(e) + "=" + got); continue; }
      if (got !== undefined && got.toUpperCase() !== String(want).toUpperCase()) bad.push(M.path(e) + " is " + got + ", should be " + want);
      if (got === undefined && !listed) bad.push(M.path(e) + " not written and nothing listed");
      if (c.k === "rx" && got !== undefined && typeof c.v[e] === "object" && c.v[e].cyl) {
        if (at["rx." + e + "_cyl"] !== c.v[e].cyl || at["rx." + e + "_ax"] !== c.v[e].ax) bad.push("rx " + e + " cylinder or axis wrong: " + at["rx." + e + "_cyl"] + " x " + at["rx." + e + "_ax"]);
      }
    }
    if (c.broken && !listed) bad.push("a broken sentence was not listed");
  } else {
    const speaks = c.other === c.s || (c.s === "fundus" && c.other === "retina") || (c.s === "retina" && PERIPHERAL.indexOf(c.Atext) >= 0);
    const eyesBlocked = c.unsureN ? ["od", "os"] : speaks ? c.aEyes : [];
    for (const e of eyesBlocked) {
      for (const [p, v] of NORMAL_BOXES(c.s, e)) if (at[p] !== undefined && at[p].split(", ").indexOf(v) >= 0) bad.push("normal " + p + "=" + at[p] + " written although the note says " + JSON.stringify(c.Atext) + (c.unsureN ? " (normal written with ?)" : ""));
    }
    const graded = Object.keys(at).some((p) => /\d|\+/.test(at[p]) && !/cd_v|iop|va\.|rx\./.test(p) && at[p] !== "0");
    if (!graded && listed.toLowerCase().indexOf(c.Atext.replace("?", "").toLowerCase()) < 0 && !/Narrow|Closed/.test(Object.values(at).join(" "))) bad.push("the abnormal part " + JSON.stringify(c.Atext) + " was neither written nor listed");
  }
  return { bad, at, listed };
}

function runGenerated(n, seed) {
  const parse = loadReader(), r = rng(seed || 20261225), fails = [];
  const stat = { meas: 0, measWritten: 0, normals: 0, normalsWritten: 0 };
  for (let i = 0; i < n; i++) {
    const u = r(), c = u < 0.4 ? measCase(r) : u < 0.8 ? partCase(r) : sharedCase(r);
    const res = c.shared ? checkShared(parse, c) : check(parse, c);
    if (c.shared) { stat.shared = (stat.shared || 0) + 1; if (!c.withA && (c.nEye === "" || c.nEye === "OU") && SHARED[c.shared].boxes.every(([p, v]) => res.at[p] === v)) stat.sharedWritten = (stat.sharedWritten || 0) + 1; }
    if (res.bad.length) fails.push({ note: c.note, bad: res.bad, wrote: res.at, listed: res.listed });
    /* How much a sound note gets written, so caution is not mistaken for success. */
    if (c.k && !c.broken) { stat.meas++; if (res.at[MEAS[c.k].path("od")] !== undefined && res.at[MEAS[c.k].path("os")] !== undefined) stat.measWritten++; }
    if (!c.k && !c.shared && !c.unsureN && c.other !== c.s && !/left early/.test(c.note)) {
      stat.normals++; if (Object.keys(res.at).some((p) => NORMAL_BOXES(c.s, "od").concat(NORMAL_BOXES(c.s, "os")).some((b) => b[0] === p))) stat.normalsWritten++;
    }
  }
  fails.stat = stat;
  return fails;
}

module.exports = { runGenerated };
if (require.main === module) {
  const n = +process.argv[2] || 5000, f = runGenerated(n, +process.argv[3] || undefined);
  console.log(n + " generated notes, " + f.length + " failing; sound measurements written " + f.stat.measWritten + "/" + f.stat.meas + ", normals written beside another part's finding " + f.stat.normalsWritten + "/" + f.stat.normals + ", shared normals given for both eyes written " + (f.stat.sharedWritten || 0));
  f.slice(0, 25).forEach((x) => console.log(JSON.stringify(x.note), "\n   ", x.bad.join("; "), "\n    wrote", JSON.stringify(x.wrote), "\n    listed", x.listed));
}
