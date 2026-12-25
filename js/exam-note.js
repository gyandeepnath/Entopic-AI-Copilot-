/* ═══════════════════════════════════════════════════════════════ */
/* THE WHOLE EXAM IN YOUR OWN WORDS (founder ask, 2026-12-25)        */
/* ═══════════════════════════════════════════════════════════════ */
/* Reads exam notes and shows a preview, eye by eye. Nothing is written
   until the clinician confirms it (examNoteApply), and then only into
   empty boxes.

   Its first versions wrote false normals and wrong eyes (v1.19.76 and
   v1.19.78, both taken off). The rules it now keeps:
   - A number is written only when it belongs to one eye: each eye word
     takes exactly one value, in one order ("RE 18 LE 20" or "18 RE, 20 LE").
     If any number in a sentence is left over, nothing from that sentence
     is written and the sentence is listed. Clock times, targets, dates
     and drug counts are not exam values and are set aside first.
   - A refraction is written whole (sphere, cylinder and axis) or not at
     all; a pinhole acuity goes to the pinhole box.
   - "right" and "left" count as eyes only as "right eye", "Right:" or
     before a value. Anywhere else ("patient left") the sentence is not read.
   - A normal is checked against the WHOLE note: any abnormal, uncertain or
     unread phrase about the same part of the eye, in the same eye or with
     no eye named, stops it. An unread phrase that names an eye and no part
     stops every normal for that eye. Family history does not stop one.
   - Only the clinician's own word is written ("Normal", "Clear", "0").
   tests/exam-note.test.js holds the rules and a generated set of notes. */

var EN_ALL = ["lens", "ac", "cornea", "angle", "disc", "mac", "periph", "pupil", "motility", "align", "colour", "amsler", "lids", "conj", "field"];
var EN_EYE_SRC = "\\b(?:(od|re(?!-\\w)|os|le|ou)\\b|(right|left|both)\\s+eyes?\\b|(right|left)(?=\\s*[:=]|\\s+-\\s|\\s*(?:[+-]?\\d|\\.\\d|cf\\b|hm\\b|pl\\b|plano\\b|npl\\b|nlp\\b)))";
function _enEyeOf(m) {
  var w = (m[1] || m[2] || m[3]).toLowerCase();
  return /^(od|re|right)$/.test(w) ? ["od"] : /^(os|le|left)$/.test(w) ? ["os"] : ["od", "os"];
}
function _enMarks(s) {
  var re = new RegExp(EN_EYE_SRC, "gi"), out = [], m;
  while ((m = re.exec(s))) out.push({ i: m.index, end: m.index + m[0].length, eyes: _enEyeOf(m) });
  return out;
}
function _enBlank(w, a, b) { return w.slice(0, a) + w.slice(a, b).replace(/[\s\S]/g, " ") + w.slice(b); }
var EN_FAMILY = /\b(mother|father|mum|mom|dad|parents?|sister|brother|siblings?|son|daughter|grand\w*|uncle|aunt|cousin|family|fh|f\/h)\b/i;
var EN_PAST = /\b(history of|h\/o|hx of|previous|previously|last visit|last time|prior|earlier|ago|old notes|not done|not checked|not tested|not assessed|not examined|deferred|declined|refused|to be done|will do|planned|pending|unable|could ?not|couldn'?t|can'?t|cannot)\b/i;
/* v1.19.97: a finding said to be gone ("arcuate defect resolved") is a past one. */
var EN_GONE = /\b(resolved|recovered|healed|cleared|no longer|disappeared|gone)\b/i;
var EN_UNSURE = /\?|\b(possible|possibly|probable|probably|suspect\w*|query|r\/o|rule out|likely|maybe|ques)\b/i;
var EN_BLOCK = /\b(except|but|apart from|other than|although|however|not|poor|hazy|limited|difficult|view|dense|cataract\w*|opacit\w*|drusen|haem\w*|hem\w*|exudat\w*|detach\w*|rd|tears?|hole|pale|pallor|swell\w*|swollen|edema\w*|oedema\w*|ulcer\w*|scar\w*|infiltrat\w*|kp|keratic|narrow|closed|closure|shallow|occlu\w*|lesion|mass|naevus|nevus|atroph\w*|cupp\w*|notch\w*|thin\w*|glaucoma|abnormal|irregular|raised|elevated|hypopyon|hyph\w*|kcs|sicca|cnv|erm|cme|cmo|pvd|lattice|dendrit\w*|abrasion|stain\w*|spk|pee|pek|papill\w*|fibrin|synech\w*|pas|iol|pciol|pseudophak\w*|aphak\w*|pco|rubeosis|nvi|nvd|nve|cws|dot|blot|bleed\w*|red|inflam\w*|injected|discharge|keratitis|uveitis|iritis|ns\d|psc|cortical|ptosis|chalaz\w*|ectropion|entropion|trichiasis|injection|papillae|follicl\w*|chemosis|pinguecul\w*|pterygium|restrict\w*|palsy|nystagmus|anisocoria|sluggish|fixed|metamorphopsia|scotoma|distortion|defective|deficien\w*|phoria|tropia|xp|ep|xt|et|blephar\w*|mgd|stye)\b|[0-9.]+\s*\+/i;
var EN_STRUCT = {
  lens: /\b(lens\w*|lenticular|cataract\w*|ns\d*|nuclear|psc|cortical|locs|iol|pciol|pseudophak\w*|aphak\w*|capsul\w*|pco)\b/i,
  ac: /\b(ac|anterior chamber|cells?|flare|hypopyon|hyph\w*|fibrin|kp|keratic|uveitis|iritis)\b/i,
  cornea: /\b(cornea\w*|kcs|sicca|kerat\w*|ulcer\w*|kp|epitheli\w*|stroma\w*|endotheli\w*|stain\w*|spk|pee|pek|dendrit\w*|abrasion|pannus|arcus|dystroph\w*|dry eyes?|tear film|tbut|fb|foreign body|edema\w*|oedema\w*|scar\w*|opacit\w*)\b/i,
  angle: /\b(angles?|gonio\w*|shaffer|pas|synech\w*|trabecul\w*|van herick|vh|glaucoma)\b/i,
  disc: /\b(discs?|disks?|optic nerve|onh|cup\w*|c\/d|cdr|pallor|pale|papill\w*|nrr|rim|isnt|fundus|fundi|view|glaucoma|dilat\w*|undilat\w*)\b/i,
  mac: /\b(macula\w*|fovea\w*|drusen|cnv|erm|cme|cmo|amd|armd|hole|maculopathy|exudat\w*|fundus|fundi|view|dilat\w*|undilat\w*)\b/i,
  periph: /\b(retina\w*|periph\w*|detach\w*|rd|breaks?|tears?|hole|lattice|haem\w*|hem\w*|exudat\w*|cws|cotton wool|vitre\w*|pvd|floaters?|vh|prp|laser|fundus|fundi|view|npdr|pdr|retinopathy|dilat\w*|undilat\w*)\b/i,
  /* v1.19.87: the rest of the exam. */
  pupil: /\b(pupils?|r?apd|marcus gunn|anisocoria|perrla?)\b/i,
  motility: /\b(eoms?|motility|ocular movements?|eye movements?|versions?|ductions?|abduct\w*|adduct\w*|upgaze|downgaze|nystagmus|diplopia|palsy)\b/i,
  align: /\b(cover test|ct|ortho|orthophori\w*|phoria|tropia|xp|ep|xt|et|squint|strabism\w*|exophori\w*|esophori\w*|exotropi\w*|esotropi\w*|deviation|prism)\b/i,
  colour: /\b(colou?r( vision)?|ishihara|d15)\b/i,
  amsler: /\b(amsler|metamorphops\w*|distort\w*|scotoma\w*|wavy)\b/i,
  lids: /\b(lids?|eyelids?|adnexa|ptosis|chalaz\w*|stye|hordeol\w*|blephar\w*|ectropion|entropion|trichiasis|lashes|meibom\w*|mgd)\b/i,
  field: /\b(vf|hvf|visual fields?|perimetry|scotoma\w*|arcuate|nasal step|hemianop\w*|quadrantanop\w*)\b/i,
  conj: /\b(conj\w*|injected|injection|redness|papillae|follicles?|chemosis|pinguecul\w*|pterygium|discharge)\b/i
};
function _enStructs(t) { return EN_ALL.filter(function (k) { return EN_STRUCT[k].test(t); }); }

/* Not exam values: clock times, targets, dates, doses and durations. */
var EN_IGNORE = [
  /\b\d{1,2}:\d{2}(?:\s*(?:am|pm|hrs?|h)\b)?/gi,
  /\b\d{1,2}(?:\.\d{2})?\s*(?:am|pm|hrs|o'?clock)\b/gi,
  /\b(?:target|goal|aim(?:ing)?)\b[^,.;\d]{0,24}\d{1,2}(?:\.\d)?\b/gi,
  /\b\d+(?:\.\d+)?\s*(?:%|mg|ml|mcg|drops?|gtts?|times|days?|weeks?|wks?|months?|mths?|years?|yrs?|y\/?o)(?![a-z])/gi,
  /\b\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}\b/g
];
var EN_MEAS = [
  { k: "va", key: /\b(bcva|ucva|bva|uva|va|visual acuity|vision|acuity)\b/gi,
    val: /(?:(?:6|20)\/\d{1,3}(?:\s?[+-]\s?\d|p)?(?![\d\/])|n\d{1,2}(?:\.\d)?\b|(?:cf|fc)(?:\s*(?:at\s*)?\d+(?:\.\d)?\s*(?:m|cm|ft|feet|metres?|meters?)\b)?|hm\b|plpr\b|npl\b|nlp\b|pl\b|lp\b)/iy },
  { k: "iop", key: /\b(iop|pressures?|tension|tonometry)\b/gi, val: /\d{1,2}(?:\.\d)?(?![\d.])/y, pair: true },
  { k: "cd", key: /\b(c\/d(?: ratio)?|cdr|cd ratio|cd|cup[-: ]?(?:to[- ])?disc(?: ratio)?)\b/gi, val: /(?:0?\.\d{1,2}|1\.0|0|1)(?![\d.])/y, pair: true },
  { k: "rx", key: /\b(rx|refraction|subjective)\b/gi,
    val: /((?:[+-]\s?\d{1,2}(?:\.\d{1,2})?|plano|pl)(?![\d.]))(?:\s*(?:ds|sph|d)\b)?(?:\s*\/?\s*([+-]\s?\d{1,2}(?:\.\d{1,2})?)(?![\d.])(?:\s*(?:dc|cyl|d)\b)?(?:\s*[x×@]\s*(\d{1,3})\b)?)?/iy },
  /* v1.19.87: tears, fields and OCT, each eye its own value. */
  { k: "tbut", key: /\b(tbut|nibut|tear break[- ]?up(?: time)?|break[- ]?up time)\b/gi, val: /\d{1,2}(?:\.\d)?(?![\d.])/y, path: function (e) { return "sl." + e + ".but"; }, lo: 0, hi: 60, label: "tear break-up time" },
  { k: "schirmer", key: /\bschirmer(?:'?s)?(?: test)?\b/gi, val: /\d{1,2}(?![\d.])/y, path: function (e) { return "sl." + e + ".schirmer"; }, lo: 0, hi: 40, label: "Schirmer" },
  { k: "md", key: /\b(vf md|md|mean deviation)\b/gi, val: /[+-]?\d{1,2}(?:\.\d{1,2})?(?![\d.])/y, path: function (e) { return "inv.vf_md_" + e; }, lo: -35, hi: 5, label: "visual field MD" },
  { k: "rnfl", key: /\b(rnfl|nfl|nerve fib(?:re|er) layer)\b/gi, val: /\d{2,3}(?![\d.])/y, path: function (e) { return "inv.oct_rnfl_" + e; }, lo: 30, hi: 200, label: "OCT RNFL" },
  { k: "cst", key: /\b(cst|cmt|central (?:subfield|macular) thickness)\b/gi, val: /\d{3}(?![\d.])/y, path: function (e) { return "inv.oct_cst_" + e; }, lo: 100, hi: 1000, label: "OCT central thickness" }
];
var EN_FILL = /(?:[\/&]|(?:mm\s?hg|mm|by|with|without|on|of|is|was|were|and|unaided|aided|uncorrected|corrected|best|glasses|specs|spectacles|cc|sc|gat|nct|icare|applanation|goldmann|today|measured|in|ratio|eyes?|at|distance|dist|s|sec|secs|seconds|db|um|µm|microns|thickness|time|test)(?![a-z0-9]))/iy;

/* One measurement from its key word: eye words and values in strict turn. */
function _enScan(w, me, from, keyAt) {
  var pos = from, end = from, items = [];
  var at = function (re) { re.lastIndex = pos; var m = re.exec(w); if (m) pos = re.lastIndex; return m; };
  for (;;) {
    at(/(?:\s|[,:=–()]|-(?![\d.]))+/y);
    if (pos >= w.length || keyAt[pos]) break;
    var m;
    if ((m = at(new RegExp(EN_EYE_SRC, "iy")))) { items.push({ t: "L", eyes: _enEyeOf(m) }); end = pos; continue; }
    if (me.k === "va" && at(/(?:ph|pinhole)\b\s*[:=]?\s*/iy)) {
      if (!(m = at(me.val))) return { fail: true };
      items.push({ t: "X", kind: "ph", v: m[0] }); end = pos; continue;
    }
    if (me.k === "rx" && at(/add\b\s*[:=]?\s*/iy)) {
      if (!(m = at(/\+?\s?\d{1,2}(?:\.\d{1,2})?(?![\d.])/y))) return { fail: true };
      items.push({ t: "X", kind: "add", v: m[0].replace(/\s/g, "") }); end = pos; continue;
    }
    if ((m = at(me.val))) { items.push({ t: "V", v: m[0], m: m, i: pos - m[0].length }); end = pos; continue; }
    if (at(EN_FILL)) { end = pos; continue; }
    break;
  }
  return { items: items, end: end };
}
/* "L V L V" or "V L V L"; a pinhole or add follows its value. Else null. */
function _enPair(items, me, w) {
  var seq = items, out = [], i = 0, seen = {};
  if (!seq.some(function (x) { return x.t === "L"; })) {
    var vs = seq.filter(function (x) { return x.t === "V"; });
    if (me.pair && vs.length === 2 && seq.length === 2 && /^\s*(?:\/|,|and|&)\s*$/i.test(w.slice(vs[0].i + vs[0].v.length, vs[1].i)))
      return [{ eyes: ["od"], v: vs[0] }, { eyes: ["os"], v: vs[1] }];
    return null;
  }
  var lead = seq[0].t;
  if (lead === "X") return null;
  while (i < seq.length) {
    var L, V;
    if (lead === "L") { L = seq[i++]; if (!seq[i] || seq[i].t !== "V") return null; V = seq[i++]; }
    else { V = seq[i++]; if (V.t !== "V") return null; }
    V.x = {};
    while (seq[i] && seq[i].t === "X") { if (V.x[seq[i].kind]) return null; V.x[seq[i].kind] = seq[i].v; i++; }
    if (lead === "V") { L = seq[i++]; if (!L || L.t !== "L") return null; }
    else if (L.t !== "L") return null;
    for (var e = 0; e < L.eyes.length; e++) { if (seen[L.eyes[e]]) return null; seen[L.eyes[e]] = 1; }
    out.push({ eyes: L.eyes, v: V });
  }
  return out;
}
function _enMeasPut(me, eye, V, ctx, put) {
  if (me.k === "va") {
    put("va." + eye + (ctx.best ? "_bva" : "_un"), V.v.toUpperCase().replace(/\s/g, ""), ctx.best ? "best-corrected acuity" : "unaided acuity");
    if (V.x.ph) put("va." + eye + "_ph", V.x.ph.toUpperCase().replace(/\s/g, ""), "pinhole acuity");
    return true;
  }
  if (me.k === "iop") { var n = parseFloat(V.v); if (!(n >= 3 && n <= 80)) return false; put("iop." + eye, V.v, "pressure"); return true; }
  if (me.path) { var x = parseFloat(V.v); if (!(x >= me.lo && x <= me.hi)) return false; put(me.path(eye), V.v, me.label); return true; }
  if (me.k === "cd") { var c = parseFloat(V.v); if (!(c >= 0 && c <= 1)) return false; put("fun." + eye + ".cd_v", (V.v.charAt(0) === "." ? "0" : "") + V.v, "cup:disc ratio"); return true; }
  var m = V.m, sph = m[1].replace(/\s/g, ""), cyl = m[2] && m[2].replace(/\s/g, ""), ax = m[3];
  if (cyl && !ax) return false;
  if (ax && !(+ax >= 0 && +ax <= 180)) return false;
  put("rx." + eye + "_sph", /^pl/i.test(sph) ? "plano" : sph, "refraction");
  if (cyl) { put("rx." + eye + "_cyl", cyl, "refraction"); put("rx." + eye + "_ax", ax, "refraction"); }
  if (V.x.add) put("rx." + eye + "_add", V.x.add.charAt(0) === "+" ? V.x.add : "+" + V.x.add, "reading add");
  return true;
}

/* Qualitative findings. `normal` ones are checked against the whole note;
   `grade` ones write the number the clinician wrote. */
var EN_QUAL = [
  { re: /\b(clear lens(es)?|lens(es)?\s*(?:is |are |:\s*|-\s*)?clear)\b/i, normal: true, structs: ["lens"], label: "lens clear (LOCS 0)",
    put: function (e) { return [["sl." + e + ".ns", "0"], ["sl." + e + ".c", "0"], ["sl." + e + ".psc", "0"]]; } },
  { re: /\b(?:ns|nuclear sclerosis|nuclear)\s*(?:grade\s*)?([0-6])\b/i, structs: ["lens"], label: "nuclear grade", put: function (e, m) { return [["sl." + e + ".ns", m[1]]]; } },
  { re: /\bpsc\s*(?:grade\s*)?([0-5])\b/i, structs: ["lens"], label: "PSC grade", put: function (e, m) { return [["sl." + e + ".psc", m[1]]]; } },
  { re: /\bcortical\s*(?:grade\s*)?([0-5])\b/i, structs: ["lens"], label: "cortical grade", put: function (e, m) { return [["sl." + e + ".c", m[1]]]; } },
  { re: /\b(ac\s*(?:is |:\s*|-\s*)?(?:deep\s*\+*\s*)?quiet|quiet ac|no (ac )?cells( or flare)?|cells\s*0(?![.\d]))/i, normal: true, structs: ["ac"], label: "no cells or flare",
    put: function (e) { return [["sl." + e + ".cells", "0"], ["sl." + e + ".flare", "0"]]; } },
  { re: /\bcells\s*(0\.5\+|[1-4]\+)/i, structs: ["ac"], label: "AC cells", put: function (e, m) { return [["sl." + e + ".cells", m[1]]]; } },
  { re: /\bflare\s*(0\.5\+|[1-4]\+)/i, structs: ["ac"], label: "AC flare", put: function (e, m) { return [["sl." + e + ".flare", m[1]]]; } },
  { re: /\b(cornea\s*(?:is |:\s*|-\s*)?(clear|normal)|clear cornea)\b/i, normal: true, structs: ["cornea"], label: "cornea clear", put: function (e) { return [["sl." + e + ".cornea", "Clear"]]; } },
  { re: /\b(angles?\s*(?:are |is |:\s*|-\s*)?open|open angles?)\b(?!\s*(angle\s*)?(closure\s*)?glaucoma)/i, normal: true, structs: ["angle"], label: "angles open",
    put: function (e) { return [["gon." + e + ".s", "Open"]]; } },
  { re: /\b(angles?\s*(?:are |is |:\s*|-\s*)?(narrow|closed)|(narrow|closed) angles?)\b(?!\s*glaucoma)/i, structs: ["angle"], label: "angles narrow or closed", abnormal: true,
    put: function (e, m) { return [["gon." + e + ".s", /closed/i.test(m[0]) ? "Closed" : "Narrow"]]; } },
  { re: /\b(fundus\s*(?:is |:\s*|-\s*)?(normal|healthy|wnl)|normal fundus)\b/i, normal: true, structs: ["disc", "mac", "periph"], label: "fundus normal",
    put: function (e) { return [["fun." + e + ".disc", "Normal"], ["fun." + e + ".mac", "Normal"], ["fun." + e + ".periph", "Normal"]]; } },
  { re: /\b(macula\s*(?:is |:\s*|-\s*)?(normal|healthy)|normal macula|good foveal reflex)\b/i, normal: true, structs: ["mac"], label: "macula normal", put: function (e) { return [["fun." + e + ".mac", "Normal"]]; } },
  { re: /\b(retina\s*(?:is |:\s*|-\s*)?flat|flat retina)\b/i, normal: true, structs: ["periph"], label: "retina flat", put: function (e) { return [["fun." + e + ".periph", "Flat"]]; } },
  { re: /\bno (retinal )?breaks\b/i, normal: true, structs: ["periph"], label: "no retinal breaks", put: function (e) { return [["fun." + e + ".periph", "No breaks"]]; } },
  /* v1.19.87: pupils, eye movements, cover test, colour, Amsler, lids and conjunctiva. */
  { re: /\b(no r?apd|r?apd\s*(?:is |:\s*)?(?:absent|negative|nil|-ve|none)|no afferent (?:pupil(?:lary)? )?defect)\b/i, normal: true, structs: ["pupil"], label: "no RAPD", shared: true, put: function () { return [["pupil.rapd", "None"]]; } },
  { re: /\b(?:r?apd\s*(?:\+|\+ve|positive|present|grade\s*[1-4]|[1-4]\+)|(?:positive|\+ve)\s*r?apd)(?![a-z])/i, structs: ["pupil"], label: "RAPD", abnormal: true, oneEye: true, put: function (e) { return [["pupil.rapd", e.toUpperCase()]]; } },
  /* v1.19.96: a bare "RAPD LE" (a "no RAPD" is read and taken out first). */
  { re: /\b(?:r?apd|marcus gunn(?: pupil)?)\b/i, structs: ["pupil"], label: "RAPD", abnormal: true, oneEye: true,
    guard: function (ph) { return !/\b(no|not|nil|absent|neg\w*|unable|deferred|check\w*|test\w*|rule out|r\/o|assess\w*|done|\?)/i.test(ph.replace(/\b(?:r?apd|marcus gunn|pupils?)\b/gi, " ")); }, put: function (e) { return [["pupil.rapd", e.toUpperCase()]]; } },
  { re: /\b(?:vf|hvf|visual fields?|fields?|perimetry)\b[^,;]*?\b(?:arcuate|nasal step|paracentral|altitudinal|bitemporal|homonymous|hemianop\w*|quadrantanop\w*|central scotoma|constrict\w*|generali[sz]ed depression|defect)\b(?:\s*(?:defect|scotoma|loss|hemianop\w*|quadrantanop\w*))*/i,
    structs: ["field"], label: "field defect", abnormal: true, oneBox: true,
    guard: function (ph) { return !/\b(no|nil|full|normal|not|unreliable)\b/i.test(ph); },
    put: function (e, m) {
      var d = m[0].replace(/^(?:vf|hvf|visual fields?|fields?|perimetry)\b[:\s-]*/i, "").replace(new RegExp(EN_EYE_SRC, "gi"), " ").replace(/\s+/g, " ").trim();
      return [["inv.vf_pattern", d.charAt(0).toUpperCase() + d.slice(1) + (e ? " (" + e.toUpperCase() + ")" : "")]]; } },
  { re: /\bperrla?\b/i, normal: true, structs: ["pupil"], label: "pupils react to light", put: function (e) { return [["pupil." + e + "_dir", "Brisk"], ["pupil." + e + "_cons", "Brisk"]]; } },
  { re: /\b((?:eoms?|motility|ocular movements?|eye movements?)\s*(?:are |is |:\s*|-\s*)?(?:full|normal)|full (?:eoms?|motility|ocular movements?|eye movements?))\b/i, normal: true, structs: ["motility"], label: "full eye movements", shared: true,
    put: function () { return [["mot.versions", "Full"], ["mot.ductions", "Full"]]; } },
  { re: /\b(ortho(?:phori\w*)?)\b(?:\s*(?:at\s*)?(distance|dist|near|d|n)\b)?/i, normal: true, structs: ["align"], label: "orthophoria", shared: true,
    put: function (e, m, ph) { var all = /\+/.test(ph), d = all || !/\bnear\b|\bn\b/i.test(ph) || /\bdist|\bd\b|both/i.test(ph), n = all || !/\bdist|\bd\b/i.test(ph) || /\bnear|\bn\b|both/i.test(ph);
      return [].concat(d ? [["bv.ct_type_d", "Orthophoria"]] : [], n ? [["bv.ct_type_n", "Orthophoria"]] : []); } },
  { re: /\b(ishihara\s*(?:plates?\s*)?(?:full|normal|(\d{1,2})\s*\/\s*(\d{1,2}))|colou?r vision\s*(?:is |:\s*|-\s*)?(?:normal|full))\b/i, normal: true, structs: ["colour"], label: "normal colour vision", shared: true,
    ok: function (m) { return !m[2] || m[2] === m[3]; }, put: function () { return [["neuro.cv.status", "Normal"]]; } },
  { re: /\bamsler\s*(?:grid\s*)?(?:is |:\s*|-\s*)?(?:normal|clear|no distortion)\b/i, normal: true, structs: ["amsler"], label: "normal Amsler grid", shared: true, put: function () { return [["neuro.amsler", "Normal"]]; } },
  /* v1.19.97: a one-eye eye-movement deficit, a squint and an abnormal Amsler grid. */
  { re: /\b(?:(abduction|adduction|elevation|depression|upgaze|downgaze|abd|add)\s*(deficit|deficiency|limitation|limited|restricted|restriction|weak(?:ness)?|underaction|reduced|-\s*[1-4])|(limited|restricted|reduced|deficient|weak)\s*(abduction|adduction|elevation|depression|upgaze|downgaze))\b/i,
    structs: ["motility"], label: "eye movement deficit", abnormal: true, oneBox: true,
    guard: function (ph) { return !/\b(no|nil|not|full|normal|without)\b/i.test(ph); },
    put: function (e, m) {
      var w = { abd: "abduction", add: "adduction" }, mv = (m[1] || m[4]).toLowerCase(); mv = w[mv] || mv;
      var how = /^-/.test(m[2] || "") ? "limited " + m[2].replace(/\s+/g, "") : "deficit";
      return [["mot.ductions", "Limited"], ["mot.notes", mv.charAt(0).toUpperCase() + mv.slice(1) + " " + how + (e ? " (" + e.toUpperCase() + ")" : "")]]; } },
  { re: /\b(?:(constant|intermittent|alternating|manifest)\s+)?(?:(?:right|left)\s+)?(eso|exo|hyper|hypo)tropia\b(?:\s*(?:re|le|od|os|ou)\b)?(?:\s*(?:of\s*)?(\d{1,2})\s*(?:pd|Δ|prism dioptres?|prism diopters?|\^)?)?(?:\s*(?:at\s*)?(distance|dist|near))?/i,
    structs: ["align"], label: "squint", abnormal: true, oneEye: function (ph) { return !/alternat/i.test(ph); }, oneBox: true,
    guard: function (ph) { return !/\b(no|nil|not|without)\b/i.test(ph.replace(/\bno\s+(?:diplopia|double vision)\b/gi, " ")); },
    put: function (e, m) {
      var dir = m[2].toLowerCase(), near = /near/i.test(m[4] || ""), k = near ? "n" : "d";
      var val = m[3] && (dir === "eso" || dir === "exo") ? m[3] + " " + dir : dir.charAt(0).toUpperCase() + dir.slice(1) + "tropia" + (m[3] ? " " + m[3] + " PD" : "");
      var out = [["bv.ct_" + k, val], ["bv.ct_lat", e === "od" ? "Right eye" : e === "os" ? "Left eye" : "Alternating"]];
      if (/constant|manifest/i.test(m[1] || "")) out.push(["bv.ct_type_" + k, "Constant tropia"]);
      if (/intermittent/i.test(m[1] || "")) out.push(["bv.ct_type_" + k, "Intermittent tropia"]);
      return out; } },
  { re: /\b(?:amsler\s*(?:grid\s*)?(?:is |:\s*|-\s*)?[^,;]*?)?(distort\w*|metamorphops\w*|wavy(?: lines?)?|scotoma\w*|abnormal)\b/i,
    structs: ["amsler"], label: "abnormal Amsler grid", abnormal: true, oneBox: true,
    guard: function (ph, sent) { return /amsler/i.test(sent || ph) && !/\b(no|nil|not|without|normal)\b/i.test(ph); },
    put: function (e, m) {
      var sc = /scotoma/i.test(m[1]);
      return [["neuro.amsler", sc ? "Scotoma" : "Distortion"], ["neuro.notes", "Amsler grid: " + (sc ? "scotoma" : "distortion") + (e ? " (" + e.toUpperCase() + ")" : "")]]; } },
  { re: /\b((?:lids?|eyelids?|adnexa)\s*(?:are |is |:\s*|-\s*)?(?:normal|healthy|nad|wnl))\b/i, normal: true, structs: ["lids"], label: "lids normal", put: function (e) { return [["sl." + e + ".lids", "Normal"]]; } },
  { re: /\b((?:conj\w*)\s*(?:are |is |:\s*|-\s*)?(?:white\s*\+*\s*)?(?:quiet|white|normal|clear))\b/i, normal: true, structs: ["conj"], label: "conjunctiva quiet", put: function (e) { return [["sl." + e + ".conj", "Quiet"]]; } }
];
var EN_CUT = /,|;|\b(?:and|but|while|whereas|except|however|although)\b/gi;

function _enSentence(s, sid, measOnly) {
  /* v1.19.97: "left esotropia" names the eye the way "LE esotropia" does.
     v1.19.101: so does "left abduction deficit" or "left abduction limited". */
  s = s.replace(/\b(right|left)\s+((?:eso|exo|hyper|hypo)tropia)\b/gi, function (x, a, b) { return b + " " + (/^r/i.test(a) ? "RE" : "LE"); });
  s = s.replace(/\b(right|left)\s+((?:abduction|adduction|elevation|depression|upgaze|downgaze)(?:\s+(?:deficit|deficiency|limitation|limited|restricted|restriction|weak(?:ness)?|underaction|reduced))?)\b/gi, function (x, a, b) { return b + " " + (/^r/i.test(a) ? "RE" : "LE"); });
  var r = { fills: [], cands: [], unread: [], blocks: [] }, w = s;
  var put = function (path, v, label) { r.fills.push({ path: path, value: String(v).trim(), from: s, label: label }); };
  var marks0 = _enMarks(s);
  var sentEyes = marks0.length ? marks0.reduce(function (a, k) { return a.concat(k.eyes.filter(function (e) { return a.indexOf(e) < 0; })); }, []) : null;
  var fail = function (why, block) {
    var structs = _enStructs(s);
    if (block !== false && structs.length) r.blocks.push({ eyes: sentEyes, structs: structs, text: s, id: sid });
    return { fills: [], cands: [], unread: [{ text: s, why: why }], blocks: r.blocks };
  };
  /* v1.19.87: a heading says where the words go. Diagnosis lines also speak
     against a normal (structs and eyes); complaint and plan lines do not. */
  var hd = /^\s*(dx|diagnos[ie]s|impression|imp|assessment|plan|mx|management|advice|f\/u|follow[- ]?up|review|hx|history|c\/o|cc|complaint|chief complaint|complains of|handover|note for (?:the )?next (?:clinician|visit|doctor|department)|for (?:the )?next (?:clinician|visit))\s*[:\-–]?\s+(.+)$/i.exec(s);
  if (!measOnly && hd && (/[:\-–]/.test(s.slice(hd[1].length, hd[1].length + 3)) || /^c\/o|^complains of/i.test(hd[1]))) {
    var kind = hd[1].toLowerCase(), body = hd[2].trim();
    if (/^(dx|diagnos|impression|imp|assessment)/.test(kind)) {
      body.split(/\s*[;,]\s*|\s+and\s+/i).filter(Boolean).forEach(function (d, k) { r.fills.push({ path: "dx:" + sid + "." + k, value: d, from: s, label: "diagnosis" }); });
      var st = _enStructs(body);
      if (st.length) r.blocks.push({ eyes: sentEyes, structs: st, text: s, id: sid });
    } else if (/^(plan|mx|management|advice)/.test(kind)) r.fills.push({ path: "plan.mgmt", value: body, from: s, label: "plan" });
    else if (/^(f\/u|follow|review)/.test(kind)) r.fills.push({ path: "plan.followup", value: body, from: s, label: "follow-up" });
    else if (/^(handover|note for|for )/.test(kind)) r.fills.push({ path: "plan.handover", value: body, from: s, label: "note for the next clinician" });
    else r.fills.push({ path: "cc", value: body, from: s, label: "complaint" });
    return r;
  }
  /* v1.19.91: "uncooperative for dilated fundus", "poor fixation on fields":
     the founder's example of a remark for the next clinician. It goes to the
     note for the next clinician, and the part it names is marked unreliable;
     no normal for that part is written from the same note. */
  var coop = /\b(un-?co-?operative|not co-?operative|poor(?:ly)? co-?operat\w*|non-?co-?operative|refused|declined|could not (?:be )?(?:dilat\w*|assess\w*|examin\w*|done)|couldn'?t (?:dilat\w*|assess\w*|examin\w*)|not possible|poor fixation|unreliable|poor view|hazy view|small pupils?|crying|language barrier)\b/i.exec(s);
  if (coop && !measOnly) {
    var reason = /fixation/i.test(coop[1]) ? "Poor fixation" : /unreliable/i.test(coop[1]) ? "Responses varied" : /view|pupil/i.test(coop[1]) ? "Poor view" : /language/i.test(coop[1]) ? "Language or understanding" : "Poor cooperation";
    var where = [[/fund|dilat|retin|disc|macul|periph|view/i, "fundus"], [/field|perimet/i, "investigations"], [/acuity|\bva\b|vision|snellen/i, "va"], [/\biop\b|tonomet|pressure/i, "iop"], [/refract|retinoscop/i, "refraction"], [/slit|lamp/i, "slit_lamp"], [/gonio|angle/i, "gonioscopy"], [/cover test|motility|eom/i, "motility"], [/colou?r|ishihara|amsler/i, "neuro"], [/\bpupils?\b(?!.*\bview)/i, "pupil"]];
    r.fills.push({ path: "plan.handover", value: s, from: s, label: "note for the next clinician" });
    var nd = /refused|declined/i.test(coop[1]) ? "Patient declined" : /co-?operat/i.test(coop[1]) ? "Unable to cooperate" : "";
    where.forEach(function (w) { if (w[0].test(s)) r.fills.push({ path: "rel:" + w[1], value: reason, from: s, label: "marked unreliable", notDone: nd }); });
    var stc = _enStructs(s); if (stc.length) r.blocks.push({ eyes: sentEyes, structs: stc, text: s, id: sid });
    /* v1.19.101: the readings in the same sentence are still written ("IOP
       30/28 unreliable"), so a high pressure still raises its alert; the part
       stays marked unreliable, so a normal reading never counts as normal.
       Only measurements are taken from such a sentence, never a normal. */
    var bare = s.replace(new RegExp(/\b(un-?co-?operative|not co-?operative|poor(?:ly)? co-?operat\w*|non-?co-?operative|refused|declined|could not (?:be )?(?:dilat\w*|assess\w*|examin\w*|done)|couldn'?t (?:dilat\w*|assess\w*|examin\w*)|not possible|poor fixation|unreliable|poor view|hazy view|small pupils?|crying|language barrier|patient|pt)\b/.source, "gi"), " ").replace(/[()]/g, " ");
    var sub = _enSentence(bare, sid, true);
    sub.fills.forEach(function (f) { f.from = s; r.fills.push(f); });
    sub.unread.forEach(function (u) { r.unread.push({ text: s, why: u.why }); });
    return r;
  }
  if (EN_FAMILY.test(s)) return fail("about family history, not this patient", false);
  if (EN_PAST.test(s) || EN_GONE.test(s) || (/\bold\b/i.test(s) && !/\b(?:years?|yrs?|yr|y|months?|mo|weeks?|wks?|days?)[\s-]*old\b/i.test(s))) return fail("about the past or a test not done today");
  var amb = /\b(right|left)\b/gi, am;
  while ((am = amb.exec(s))) { var ai = am.index; if (!marks0.some(function (k) { return ai >= k.i && ai < k.end; })) return fail("uses right or left in a way that may not mean an eye"); }
  EN_IGNORE.forEach(function (re) { re.lastIndex = 0; w = w.replace(re, function (x) { return x.replace(/[\s\S]/g, " "); }); });
  /* "distance and near", "white and quiet", "deep and quiet" are one finding, not two (v1.19.87). */
  w = w.replace(/\b(distance|dist|d|white|deep|clear|equal|round)(\s+and\s+|\s*&\s*)(near|n|quiet|clear|reactive|white)\b/gi, function (m0, a, b, c) { return a + b.replace(/and/i, "+++").replace("&", "+") + c; });
  /* Measurements, each from its own key word. */
  var keys = [], keyAt = {};
  EN_MEAS.forEach(function (me) { me.key.lastIndex = 0; var m; while ((m = me.key.exec(w))) { keys.push({ i: m.index, end: m.index + m[0].length, me: me, word: m[0].toLowerCase() }); keyAt[m.index] = 1; } });
  keys.sort(function (a, b) { return a.i - b.i; });
  var lc = s.toLowerCase();
  for (var k = 0; k < keys.length; k++) {
    var key = keys[k], sc = _enScan(w, key.me, key.end, keyAt);
    if (sc.fail) return fail("a value it could not place to one eye");
    if (!sc.items.some(function (x) { return x.t === "V" || x.t === "X"; })) continue;
    var pairs = _enPair(sc.items, key.me, w);
    if (!pairs) return fail(key.me.k === "va" && !sc.items.some(function (x) { return x.t === "L"; }) ? "acuity with no eye named" : "a value it could not place to one eye");
    var ctx = { best: /^(bcva|bva)$/.test(key.word) || (!/^(ucva|uva)$/.test(key.word) && /\b(best[- ]corrected|with (glasses|correction|specs)|corrected|cc)\b/.test(lc) && !/\b(uncorrected|unaided)\b/.test(lc)) };
    for (var p = 0; p < pairs.length; p++) for (var e = 0; e < pairs[p].eyes.length; e++)
      if (!_enMeasPut(key.me, pairs[p].eyes[e], pairs[p].v, ctx, put)) return fail(key.me.k === "rx" ? "a refraction it could not read whole (a cylinder needs its axis)" : "a value outside the usual range");
    w = _enBlank(w, key.i, sc.end);
  }
  if (measOnly) return r;
  /* Qualitative phrases, each with its own eye. */
  var head = new RegExp("^\\s*" + EN_EYE_SRC + "\\s*[:\\-–]", "i").exec(s);
  var dflt = head ? _enEyeOf(head) : null;
  var onlyOU = marks0.length && marks0.every(function (x) { return x.eyes.length === 2; });
  var segs = [], last = 0, cm;
  EN_CUT.lastIndex = 0;
  while ((cm = EN_CUT.exec(w))) { segs.push([last, cm.index]); last = cm.index + cm[0].length; }
  segs.push([last, w.length]);
  var phrases = [];
  segs.forEach(function (sg) {
    var at = _enMarks(w.slice(sg[0], sg[1])).map(function (x) { return { i: x.i + sg[0], end: x.end + sg[0] }; });
    if (at.length < 2) { phrases.push(sg); return; }
    var before = !w.slice(sg[0], at[0].i).trim(), start = sg[0];
    var cuts = before ? at.slice(1).map(function (a) { return a.i; }) : at.slice(0, -1).map(function (a) { return a.end; });
    cuts.forEach(function (c) { phrases.push([start, c]); start = c; });
    phrases.push([start, sg[1]]);
  });
  var hasExcept = /\b(except|but|apart from|other than|although|however)\b/i.test(s);
  phrases.forEach(function (pr, pi) {
    var pw = w.slice(pr[0], pr[1]), po = s.slice(pr[0], pr[1]).trim(), id = sid + "." + pi;
    var own = _enMarks(pw);
    if (!/[a-z]{2,}/i.test(pw.replace(new RegExp(EN_EYE_SRC, "gi"), " ").replace(/\b(and|with|in|of|on|at)\b/gi, " "))) return;
    var eyes = own.length ? own.reduce(function (a, x) { return a.concat(x.eyes.filter(function (y) { return a.indexOf(y) < 0; })); }, [])
      : dflt ? dflt : onlyOU ? ["od", "os"] : marks0.length ? null : ["od", "os"];
    var unsure = EN_UNSURE.test(po), hit = false, structs = _enStructs(pw), local = pw;
    EN_QUAL.forEach(function (q) {
      var m = q.re.exec(local);
      if (!m) return;
      hit = true;
      var a = pr[0] + m.index;
      w = _enBlank(w, a, a + m[0].length); local = _enBlank(local, m.index, m.index + m[0].length);
      var rest = pw.slice(0, m.index) + " " + pw.slice(m.index + m[0].length);
      if (!eyes) { r.unread.push({ text: po, why: "no eye named in this part" }); r.blocks.push({ eyes: null, structs: q.structs, text: po, id: id }); return; }
      if (unsure) { r.unread.push({ text: po, why: "written as uncertain" }); r.blocks.push({ eyes: eyes, structs: q.structs, text: po, id: id }); return; }
      if (q.normal) {
        if (hasExcept || EN_BLOCK.test(rest) || /\bno\b[^,]*\bview\b/i.test(pw)) {
          r.unread.push({ text: po, why: "a normal next to an abnormal or unclear word" }); r.blocks.push({ eyes: eyes, structs: q.structs, text: po, id: id }); return;
        }
        if (q.ok && !q.ok(m)) { r.unread.push({ text: po, why: "not a full normal result" }); r.blocks.push({ eyes: eyes, structs: q.structs, text: po, id: id }); return; }
        r.cands.push({ eyes: eyes, q: q, m: m, ph: pw, text: po, id: id }); return;
      }
      if (q.guard && !q.guard(pw, s)) { r.unread.push({ text: po, why: "not read; please enter it in its box" }); r.blocks.push({ eyes: eyes, structs: q.structs, text: po, id: id }); return; }
      if ((typeof q.oneEye === "function" ? q.oneEye(pw) : q.oneEye) && eyes.length !== 1) { r.unread.push({ text: po, why: "needs one eye named" }); r.blocks.push({ eyes: null, structs: q.structs, text: po, id: id }); return; }
      /* v1.19.97: a one-box finding with no eye named anywhere says no eye, not OU. */
      var noEye = !own.length && !dflt;   /* an eye named elsewhere in the sentence is not this part's */
      (q.oneBox ? [noEye ? "" : eyes.length === 2 ? "ou" : eyes[0]] : eyes).forEach(function (e) { q.put(e, m, pw).forEach(function (pv) { put(pv[0], pv[1], q.label); }); });
      if (q.abnormal || (m[1] && m[1] !== "0")) r.blocks.push({ eyes: eyes, structs: q.structs, text: po, id: id });
    });
    var restWords = local.replace(new RegExp(EN_EYE_SRC, "gi"), " ");
    var leftover = /[a-z]{3,}/i.test(restWords.replace(/\b(and|with|the|in|of|on|at|is|are|seen|noted|both)\b/gi, " "));
    if (!hit || (EN_BLOCK.test(restWords) && leftover)) {
      var shown = local.replace(/\s+/g, " ").trim() || po;
      if (!hit || !r.unread.some(function (u) { return u.text === po; })) r.unread.push({ text: shown, why: "not read; please enter it in its box" });
      var bs = structs.length ? structs : own.length ? EN_ALL : [];
      if (bs.length) r.blocks.push({ eyes: own.length || dflt || structs.length ? eyes : null, structs: bs, text: shown, id: id });
    }
  });
  if (/\d/.test(w)) return fail("a number it could not place to one eye");
  return r;
}

function examNoteParse(text, visit) {
  var fills = [], unread = [], cands = [], blocks = [];
  String(text || "").split(/[\n;]+|\.(?=\s|$)/).map(function (c) { return c.trim(); }).filter(Boolean).forEach(function (s, i) {
    var r = _enSentence(s, "s" + i);
    fills = fills.concat(r.fills); unread = unread.concat(r.unread); cands = cands.concat(r.cands); blocks = blocks.concat(r.blocks);
  });
  /* A normal is written for an eye only if nothing in the note speaks
     against that part of that eye. */
  cands.forEach(function (c) {
    /* v1.19.96: a box with one value for both eyes (RAPD, eye movements,
       cover test, colour status, Amsler) takes a normal only when the note
       gives it for both eyes or names no eye, and nothing in the note speaks
       against that part in either eye. A normal for one eye never fills it. */
    if (c.q.shared) {
      if (c.eyes.indexOf("od") < 0 || c.eyes.indexOf("os") < 0) { unread.push({ text: c.text, why: "said for one eye only, and this box is one for both eyes" }); return; }
      var sb = blocks.filter(function (b) { return b.id !== c.id && b.structs.some(function (x) { return c.q.structs.indexOf(x) >= 0; }); })[0];
      if (sb) { unread.push({ text: c.text, why: "not written: the note also says “" + sb.text + "”" }); return; }
      var sg = c.q.put("od", c.m, c.ph || "");
      var sh = visit && sg.filter(function (pv) { var cur = _enGet(visit, pv[0]); return cur != null && String(cur).trim() !== "" && String(cur) !== pv[1]; })[0];
      if (sh) { unread.push({ text: c.text, why: "not written: that box already says “" + _enGet(visit, sh[0]) + "”" }); return; }
      sg.forEach(function (pv) { fills.push({ path: pv[0], value: pv[1], from: c.text, label: c.q.label, grp: c.id + ":ou" }); });
      return;
    }
    c.eyes.forEach(function (e) {
      var by = blocks.filter(function (b) {
        return b.id !== c.id && (!b.eyes || b.eyes.indexOf(e) >= 0) && b.structs.some(function (x) { return c.q.structs.indexOf(x) >= 0; });
      })[0];
      if (by) { unread.push({ text: c.text, why: "not written for the " + (e === "od" ? "right" : "left") + " eye: the note also says “" + by.text + "”" }); return; }
      var grp = c.q.put(e, c.m, c.ph || "");
      /* A normal is written whole or not at all: if a box it fills already
         holds something else, none of it is written. */
      var held = visit && grp.filter(function (pv) { var cur = _enGet(visit, pv[0]); return cur != null && String(cur).trim() !== "" && String(cur) !== pv[1]; })[0];
      if (held) { unread.push({ text: c.text, why: "not written for the " + (e === "od" ? "right" : "left") + " eye: that box already says “" + _enGet(visit, held[0]) + "”" }); return; }
      grp.forEach(function (pv) { fills.push({ path: pv[0], value: pv[1], from: c.text, label: c.q.label, grp: c.id + ":" + e, eye: e }); });
    });
  });
  /* Values against a normal disc: a cup:disc ratio at or above the engine's
     "increased" threshold, or the larger of two that differ by more than
     its asymmetry threshold, whether from this note or already entered.
     The whole normal for that eye is then not written. */
  var hi = (typeof clinThreshold === "function") ? clinThreshold("cd_increased", 0.6) : 0.6;
  var asym = (typeof clinThreshold === "function") ? clinThreshold("cd_asymmetry", 0.2) : 0.2;
  var cd = {};
  ["od", "os"].forEach(function (e) {
    var f = fills.filter(function (x) { return x.path === "fun." + e + ".cd_v"; })[0];
    var v = parseFloat(f ? f.value : visit ? _enGet(visit, "fun." + e + ".cd_v") : NaN);
    if (isFinite(v)) cd[e] = v;
  });
  ["od", "os"].forEach(function (e) {
    var o = e === "od" ? "os" : "od", why = null;
    if (cd[e] >= hi) why = "a cup:disc ratio of " + cd[e];
    else if (cd[o] != null && cd[e] != null && cd[e] - cd[o] > asym + 1e-9) why = "cup:disc " + cd[e] + " against " + cd[o] + " in the other eye";
    if (!why) return;
    var grps = {};
    fills.forEach(function (f) { if (f.grp && f.eye === e && f.path === "fun." + e + ".disc") grps[f.grp] = f.from; });
    Object.keys(grps).forEach(function (g) {
      fills = fills.filter(function (f) { return f.grp !== g; });
      unread.push({ text: grps[g], why: "not written for the " + (e === "od" ? "right" : "left") + " eye: " + why });
    });
  });
  /* Two writes to one box from the same note disagree: write neither. */
  var byPath = {}, clean = [];
  fills.forEach(function (f) { (byPath[f.path] = byPath[f.path] || []).push(f); });
  Object.keys(byPath).forEach(function (p) {
    var vs = byPath[p].map(function (f) { return f.value; });
    if (vs.every(function (v) { return v === vs[0]; })) clean.push(byPath[p][0]);
    else if (/^(plan\.handover|plan\.mgmt|cc)$/.test(p)) clean.push({ path: p, value: vs.filter(function (v, i) { return vs.indexOf(v) === i; }).join(". "), from: byPath[p][0].from, label: byPath[p][0].label });
    else if (vs.every(function (v) { return !/\d/.test(v); })) clean.push({ path: p, value: vs.filter(function (v, i) { return vs.indexOf(v) === i; }).join(", "), from: byPath[p][0].from, label: byPath[p][0].label });
    else unread.push({ text: byPath[p].map(function (f) { return f.from; }).join(" / "), why: "two different values for one box" });
  });
  return { fills: clean, unread: unread };
}

function _enGet(o, path) { return path.split(".").reduce(function (x, k) { return x && x[k]; }, o); }
function _enSet(o, path, v) {
  var at = path.split("."), k = at.pop();
  var t = at.reduce(function (x, n) { if (!x[n] || typeof x[n] !== "object") x[n] = {}; return x[n]; }, o);
  t[k] = v;
}
/* The preview: what would be written, eye by eye, and what was not read. */
function examNotePreview(visit, text) {
  var r = examNoteParse(text, visit), will = [], kept = [];
  /* v1.19.92: a part that holds nothing and that the patient would not let
     you do is "not assessed", with the reason, not "unreliable". */
  var ROOT = { va: "va", iop: "iop", fundus: "fun", gonioscopy: "gon", slit_lamp: "sl", investigations: "inv", refraction: "rx", pupil: "pupil", motility: "mot", neuro: "neuro" };
  r.fills = r.fills.map(function (f) {
    if (!/^rel:/.test(f.path) || !f.notDone || !visit) return f;
    var st = f.path.slice(4), root = ROOT[st];
    var empty = typeof sectionStatus === "function" && !sectionStatus(visit, st) && !r.fills.some(function (g) { return root && g.path.split(".")[0] === root; });
    return empty ? { path: "nd:" + st, value: f.notDone, from: f.from, label: "not assessed" } : f;
  });
  r.fills.forEach(function (f) {
    var cur = !visit ? "" : /^rel:/.test(f.path) ? ((visit.sectionReliability || {})[f.path.slice(4)] || {}).reason : /^nd:/.test(f.path) ? ((visit.sectionStatus || {})[f.path.slice(3)] || {}).reason : _enGet(visit, f.path);
    if (cur !== undefined && cur !== null && String(cur).trim() !== "") { if (String(cur) !== f.value) kept.push(f); return; }
    will.push(f);
  });
  return { will: will, kept: kept, unread: r.unread };
}
/* Write the confirmed preview: empty boxes only. Complaint only on request. */
function examNoteApply(visit, text, opts) {
  if (!visit) return { put: [], kept: [], unread: [] };
  var pv = examNotePreview(visit, text), put = [];
  pv.will.forEach(function (f) {
    if (/^dx:/.test(f.path)) {
      /* A short form or name Entopic knows becomes that condition, with its eye. */
      var eyeM = new RegExp(EN_EYE_SRC, "i").exec(f.value), bare = f.value.replace(new RegExp(EN_EYE_SRC, "gi"), " ").replace(/\s+/g, " ").trim();
      var kb = (typeof dxKbMatch === "function" && dxKbMatch(bare)) || ((typeof dxKbSearch === "function") ? dxKbSearch(bare, 1).filter(function (h) { return h.score >= 90; })[0] : null);
      var want = (kb ? kb.n : f.value).toLowerCase(), had = (typeof dxChosen === "function") && dxChosen(visit).some(function (x) { return x.text.toLowerCase() === want || (x.engine || "").toLowerCase() === want; });
      if (had) { pv.kept.push(f); return; }   /* already on the list: left alone, and undo leaves it too */
      var it = (typeof dxPut === "function") ? dxPut(visit, "dx", kb ? kb.n : f.value, kb ? { n: kb.n, icd: kb.icd, src: "own" } : null) : null;
      if (it && eyeM && typeof dxSet === "function") { var ey = _enEyeOf(eyeM); dxSet(visit, it.id, "eye", ey.length === 2 ? "OU" : ey[0].toUpperCase()); }
      if (it) f = { path: f.path, value: it.text };
      put.push(f); return;
    }
    if (/^nd:/.test(f.path)) {
      if (!visit.sectionStatus) visit.sectionStatus = {};
      visit.sectionStatus[f.path.slice(3)] = { state: "not_done", reason: f.value, by: (typeof CU !== "undefined" && CU) ? (CU.name || CU.username || "") : "", at: new Date().toISOString(), from_note: true };
      put.push(f); return;
    }
    if (/^rel:/.test(f.path)) {
      if (!visit.sectionReliability) visit.sectionReliability = {};
      visit.sectionReliability[f.path.slice(4)] = { reason: f.value, by: (typeof CU !== "undefined" && CU) ? (CU.name || CU.username || "") : "", at: new Date().toISOString(), from_note: true };
      put.push(f); return;
    }
    _enSet(visit, f.path, f.value); put.push(f);
    if (f.path === "plan.handover" && visit.plan && !visit.plan.handover_for) visit.plan.handover_for = "Next visit";   /* as the chips do (v1.19.94) */
  });
  var restUsed = false;
  if (opts && opts.complaint && pv.unread.length && !String(visit.cc || "").trim()) {
    visit.cc = pv.unread.map(function (u) { return u.text; }).join(". "); restUsed = true;
  }
  visit.exam_note = String(text || "");
  visit.exam_note_put = put.map(function (p) { return { path: p.path, value: p.value }; }).concat(restUsed ? [{ path: "cc", value: visit.cc }] : []);
  return { put: put, kept: pv.kept, unread: pv.unread, restUsed: restUsed };
}
/* Undo: empty again only what it wrote and nobody has changed since. */
function examNoteUndo(visit) {
  if (!visit || !Array.isArray(visit.exam_note_put)) return 0;
  var n = 0;
  visit.exam_note_put.forEach(function (p) {
    if (/^dx:/.test(p.path)) {
      var it = (typeof dxChosen === "function") ? dxChosen(visit).filter(function (x) { return x.text === p.value; })[0] : null;
      if (it && typeof dxTakeOut === "function") { dxTakeOut(visit, it.id); n++; }
      return;
    }
    if (/^nd:/.test(p.path)) { var ss = visit.sectionStatus || {}, q = p.path.slice(3); if (ss[q] && ss[q].from_note && ss[q].reason === p.value) { delete ss[q]; n++; } return; }
    if (/^rel:/.test(p.path)) { var sr = visit.sectionReliability || {}, k = p.path.slice(4); if (sr[k] && sr[k].from_note && sr[k].reason === p.value) { delete sr[k]; n++; } return; }
    if (String(_enGet(visit, p.path)) === String(p.value)) { _enSet(visit, p.path, ""); n++; }
  });
  visit.exam_note_put = [];
  return n;
}

var EN_LABEL = { "va": "Visual acuity", "iop": "Pressure", "fun": "Fundus", "rx": "Refraction", "sl": "Slit lamp", "gon": "Gonioscopy", "cc": "Complaint",
  "pupil": "Pupils", "mot": "Eye movements", "bv": "Cover test", "neuro": "Colour and Amsler", "inv": "Investigations", "plan": "Plan" };
/* Names a clinician reads in the check before writing (v1.19.89). */
var EN_FIELD = { "un": "Unaided VA", "bva": "Best corrected VA", "e_ph": "Pinhole VA", "iop.": "IOP (mmHg)", "iop.od": "IOP (mmHg)", "iop.os": "IOP (mmHg)",
  "cd_v": "Cup:disc (vertical)", "cells": "AC cells", "flare": "AC flare", "ns": "Lens nuclear grade", "c": "Lens cortical grade", "psc": "Lens PSC grade",
  "cornea": "Cornea", "lids": "Lids", "conj": "Conjunctiva", "but": "Tear break-up time (s)", "schirmer": "Schirmer (mm)",
  "gon.s": "Superior angle", "gon.n": "Nasal angle", "gon.i": "Inferior angle", "gon.t": "Temporal angle", "disc": "Disc", "mac": "Macula", "periph": "Periphery",
  "sph": "Sphere", "cyl": "Cylinder", "ax": "Axis", "rapd": "RAPD", "versions": "Versions", "ductions": "Ductions",
  "ct_type_d": "Cover test, distance", "ct_type_n": "Cover test, near", "status": "Colour vision", "amsler": "Amsler grid",
  "vf_md": "Field mean deviation (dB)", "oct_rnfl": "OCT RNFL (µm)", "oct_cst": "OCT central thickness (µm)", "mgmt": "Plan", "followup": "Follow-up", "cc": "Complaint", "handover": "Note for the next clinician" };
var EXAM_NOTE_OPEN = false, EXAM_NOTE_PREVIEW = null, EXAM_NOTE_RESULT = null;
/* A preview or result belongs to the visit it was read for: another
   patient's notes are never shown, or written, in this one. */
function _enMine(x) { return !!x && (typeof speechSameVisit !== "function" || speechSameVisit(x.visit)); }
function _enVisit() { return typeof speechVisitNow === "function" ? speechVisitNow() : null; }
function examNoteToggle() { EXAM_NOTE_OPEN = !EXAM_NOTE_OPEN; EXAM_NOTE_PREVIEW = null; if (typeof renderMain === "function") renderMain(); }
function _enPreviewHtml(pv) {
  var esc2 = (typeof escHtml === "function") ? escHtml : function (x) { return String(x); };
  var line = function (f) {
    if (/^dx:/.test(f.path)) return esc2("Diagnosis: " + f.value);
    if (/^nd:/.test(f.path)) return esc2("Not assessed: " + ((typeof sectionLabel === "function") ? sectionLabel(f.path.slice(3)) : f.path.slice(3)) + " (" + f.value + ")");
    if (/^rel:/.test(f.path)) return esc2("Marked unreliable: " + ((typeof sectionLabel === "function") ? sectionLabel(f.path.slice(4)) : f.path.slice(4)) + " (" + f.value + ")");
    var k = f.path.split(".").pop().replace(/^(od|os)_?|_(od|os)$/g, "");
    return esc2((EN_FIELD[f.path.split(".")[0] + "." + k] || EN_FIELD[k] || ((EN_LABEL[f.path.split(".")[0]] || "") + " " + k.replace(/_/g, " "))) + ": " + f.value);
  };
  var eyeOf = function (f) { return /(^|\.)(od|os)(\.|_|$)/.exec(f.path.replace(/^(dx|rel|nd):.*/, "")); };
  var h = '<div class="alert-box info" style="font-size:.6rem;line-height:1.5;margin-top:6px"><b>Check before anything is written</b>';
  ["od", "os"].forEach(function (e) {
    var rows = pv.will.filter(function (f) { var m = eyeOf(f); return m && m[2] === e; });
    h += '<div><b>' + (e === "od" ? "OD (right)" : "OS (left)") + ':</b> ' + (rows.length ? rows.map(line).join("; ") : "nothing") + '</div>';
  });
  var both = pv.will.filter(function (f) { return !eyeOf(f); });
  if (both.length) h += '<div><b>Not by eye:</b> ' + both.map(line).join("; ") + '</div>';
  if (pv.kept.length) h += '<div>Left as already entered: ' + pv.kept.map(line).join("; ") + '</div>';
  if (pv.unread.length) h += '<div><b>Not read, so not written:</b> ' + pv.unread.map(function (u) { return "“" + esc2(u.text) + "” (" + esc2(u.why) + ")"; }).join("; ") + '</div>';
  h += '<button class="btn btn-p" style="font-size:.6rem;margin-top:4px" onclick="examNoteConfirm(false)"' + (pv.will.length ? '' : ' disabled') + '>Write these in</button> ';
  if (pv.unread.length) h += '<button class="btn btn-s" style="font-size:.6rem;margin-top:4px" onclick="examNoteConfirm(true)">Write these in, and the unread words as the complaint</button>';
  return h + '</div>';
}
function examNoteToolHtml() {
  if (EXAM_NOTE_PREVIEW && !_enMine(EXAM_NOTE_PREVIEW)) EXAM_NOTE_PREVIEW = null;
  if (EXAM_NOTE_RESULT && !_enMine(EXAM_NOTE_RESULT)) EXAM_NOTE_RESULT = null;
  var esc2 = (typeof escHtml === "function") ? escHtml : function (x) { return String(x); };
  var h = '<div class="dv"><span>The whole exam in your own words — optional</span></div>' +
    '<button class="btn btn-s" style="font-size:.62rem" onclick="examNoteToggle()">' + (EXAM_NOTE_OPEN ? '▾ Hide' : '▸ Write the exam as notes') + '</button>';
  if (!EXAM_NOTE_OPEN) return h;
  h += '<div style="margin-top:6px"><textarea id="examNoteTA" rows="5" style="width:100%;box-sizing:border-box;display:block;margin-bottom:4px" placeholder="e.g. VA RE 6/12 LE 6/9. BCVA RE 6/6 LE 6/6. Rx RE -1.50/-0.50x180 LE -1.25 DS. IOP 16/18. AC quiet, clear lens OU. Angles open. CDR 0.3/0.3. Fundus normal.">' +
    esc2(EXAM_NOTE_PREVIEW ? EXAM_NOTE_PREVIEW.text : ((typeof V !== "undefined" && V && V.exam_note) || "")) + '</textarea>' +
    '<button class="btn btn-s" style="font-size:.62rem;margin-top:4px" onclick="examNoteRun()">Read it</button>' +
    ((typeof V !== "undefined" && V && V.exam_note_put && V.exam_note_put.length) ? ' <button class="btn btn-s" style="font-size:.62rem;margin-top:4px" onclick="examNoteUndoNow()">Undo</button>' : '') +
    '<div style="font-size:.54rem;color:var(--sv);margin-top:3px">Nothing is written until you check what it read. It fills only empty boxes, eye by eye, and lists every phrase it could not read.</div>';
  if (EXAM_NOTE_PREVIEW) h += _enPreviewHtml(EXAM_NOTE_PREVIEW.pv);
  else if (EXAM_NOTE_RESULT) h += '<div class="alert-box info" style="font-size:.6rem;line-height:1.5;margin-top:6px"><b>Written into ' + EXAM_NOTE_RESULT.n + ' boxes.</b> ' +
    (EXAM_NOTE_RESULT.alerts.length ? '<div><b>Urgent:</b> ' + EXAM_NOTE_RESULT.alerts.map(esc2).join("; ") + '</div>' : '') +
    '<div>Entopic now lists: ' + (EXAM_NOTE_RESULT.top.length ? EXAM_NOTE_RESULT.top.map(esc2).join("; ") : "nothing yet") + '.</div>' +
    (EXAM_NOTE_RESULT.next ? '<div>Next to check: ' + esc2(EXAM_NOTE_RESULT.next) + '</div>' : '') +
    (EXAM_NOTE_RESULT.rx && EXAM_NOTE_RESULT.rx.length ? '<div>From the refraction: ' + EXAM_NOTE_RESULT.rx.map(esc2).join("; ") + ' (add them on the Diagnosis step)</div>' : '') +
    (EXAM_NOTE_RESULT.blur ? '<div>' + esc2(EXAM_NOTE_RESULT.blur) + '</div>' : '') + '</div>';
  return h + '</div>';
}
function examNoteRun() {
  EXAM_NOTE_RESULT = null;
  var el = (typeof document !== "undefined") ? document.getElementById("examNoteTA") : null;
  if (!el || typeof V === "undefined") return;
  EXAM_NOTE_PREVIEW = { text: el.value, pv: examNotePreview(V, el.value), visit: _enVisit() };
  if (typeof renderMain === "function") renderMain();
}
function examNoteConfirm(withComplaint) {
  if (!EXAM_NOTE_PREVIEW || typeof V === "undefined" || !_enMine(EXAM_NOTE_PREVIEW)) { EXAM_NOTE_PREVIEW = null; return; }
  var r = examNoteApply(V, EXAM_NOTE_PREVIEW.text, { complaint: !!withComplaint });
  EXAM_NOTE_PREVIEW = null;
  if (typeof runDiagnosticEngine === "function") runDiagnosticEngine();
  /* What Entopic now makes of it (v1.19.87). */
  /* The list the panel shows, not every condition with any match (live check). */
  var res = (V.dxList || []).filter(function (x) { return x && x.n; });
  EXAM_NOTE_RESULT = { n: r.put.length, top: res.slice(0, 3).map(function (d) { return d.n + " (match " + Math.round((d.prob || 0) * 100) + "%)"; }),
    next: (V.nextTests && V.nextTests[0]) ? V.nextTests[0].label : "",
    blur: (typeof normalExamNote === "function") ? normalExamNote(V) : "",
    rx: (typeof rxDxSuggestions === "function") ? rxDxSuggestions().map(function (d) { return d.name; }) : [],
    /* The urgent alerts the panel shows, not every urgent condition with any match (live check, v1.19.87). */
    alerts: (V.alerts || []).filter(function (a) { return a && a.l === "urgent"; }).map(function (a) { return a.m; }), visit: _enVisit() };
  if (typeof toast === "function") toast(r.put.length ? "Written into " + r.put.length + " boxes. Each step shows them." : "Nothing written.");
  if (typeof renderMain === "function") renderMain();
  if (typeof renderAdvisory === "function") renderAdvisory();
}
function examNoteUndoNow() {
  if (typeof V === "undefined") return;
  var n = examNoteUndo(V);
  if (typeof runDiagnosticEngine === "function") runDiagnosticEngine();
  if (typeof toast === "function") toast(n ? "Emptied the " + n + " boxes it had filled." : "Nothing to undo.");
  if (typeof renderMain === "function") renderMain();
}
