/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — SPECTACLE ADVISOR                                     */
/*                                                                  */
/* Recommends lens design, material, coatings based on:            */
/*   - Prescription (sphere, cylinder, add)                        */
/*   - Age                                                         */
/*   - Occupation / visual demands                                 */
/*   - Lifestyle factors                                           */
/*                                                                  */
/* Advisory only — clinician makes final recommendation            */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";


/* The refraction actually being dispensed: the FINAL prescription when the
   clinician has written one, otherwise the subjective/working refraction.
   (rxEffectiveStage lives in ui-pages.js; fall back safely if absent.) */
function saRx(eye, part) {
  var stage = (typeof rxEffectiveStage === "function") ? rxEffectiveStage() : "";
  var k = (stage ? stage + "_" : "") + eye + "_" + part;
  return V.rx[k];
}

/* Screen hours, read safely. `V.hxS` is present on every blankVisit(), but a
   visit that arrived from a restored backup or another device need not carry
   it — and `V.hxS.vdu` on an absent hxS threw, taking the whole advisor panel
   down with it (tools/stress/clinical.js, AD2). */
function saVdu() {
  var hxS = (typeof V !== "undefined" && V) ? V.hxS : null;
  return (hxS && hxS.vdu !== undefined) ? (parseFloat(hxS.vdu) || 0) : 0;
}

function saAge() {
  return (typeof P !== "undefined" && P) ? (parseInt(P.age, 10) || 0) : 0;
}

/* Occupation, lower-cased; "" when no patient is loaded (P.occupation on a
   null P threw and took the advisor panel with it). */
function saOccupation() {
  return (typeof P !== "undefined" && P && P.occupation) ? String(P.occupation).toLowerCase() : "";
}

/* The strongest meridian of one eye's prescription, in dioptres (absolute):
   max(|sph|, |sph + cyl|). "plano"/blank read as 0. */
function saMaxMeridian(eye) {
  var sph = parseFloat(saRx(eye, "sph")), cyl = parseFloat(saRx(eye, "cyl"));
  sph = isFinite(sph) ? sph : 0;
  cyl = isFinite(cyl) ? cyl : 0;
  return Math.max(Math.abs(sph), Math.abs(sph + cyl));
}

/* Is there any prescription to advise on? A pure astigmat is written with a
   blank sphere ("plano / -2.50 x 90"), and gating on the sphere alone told
   them to "enter refraction data" — the engine had the same gate and the
   same bug, fixed earlier. */
function saHasRx() {
  var parts = ["sph", "cyl", "add"];
  for (var e = 0; e < 2; e++) {
    for (var i = 0; i < parts.length; i++) {
      var v = saRx(e ? "os" : "od", parts[i]);
      if (v !== undefined && v !== null && String(v).trim() !== "") return true;
    }
  }
  return false;
}

/* ═══════════════════════════════════════════════════════════════ */
/* LENS INDEX RECOMMENDATION                                       */
/* Based on highest sphere + cylinder power                        */
/* ═══════════════════════════════════════════════════════════════ */

function recommendLensIndex() {
  /* Lens thickness is set by the STRONGEST MERIDIAN: |sph| and |sph + cyl|.
     This used |sph| + ½|cyl|, which throws the signs away — a mixed
     astigmat of +2.00 / −4.00 (meridians +2.00 and −2.00) counted as 4.00 D,
     and a −2.00 / −4.00 (strongest meridian −6.00) as only 4.00 D. */
  var maxPower = Math.max(saMaxMeridian("od"), saMaxMeridian("os"));

  if (maxPower <= 2.00) {
    return {
      index: "CR-39 (1.50) or Polycarbonate (1.59)",
      rationale: "Low prescription — standard index sufficient. Polycarbonate if impact resistance needed.",
      thickness: "Standard"
    };
  } else if (maxPower <= 4.00) {
    return {
      index: "Polycarbonate (1.59) or Trivex (1.53)",
      rationale: "Moderate power — mid-index for thinner profile. Trivex for superior optics.",
      thickness: "Moderate reduction"
    };
  } else if (maxPower <= 6.00) {
    return {
      index: "Hi-Index 1.60 or 1.67",
      rationale: "Higher power — high-index recommended for cosmetics and weight reduction.",
      thickness: "Significantly thinner"
    };
  } else if (maxPower <= 8.00) {
    return {
      index: "Hi-Index 1.67",
      rationale: "High power — 1.67 strongly recommended. Consider aspheric design.",
      thickness: "Much thinner"
    };
  } else {
    return {
      index: "Hi-Index 1.74",
      rationale: "Very high power — 1.74 essential for acceptable thickness and cosmetics. Aspheric mandatory.",
      thickness: "Maximum thinness"
    };
  }
}


/* ═══════════════════════════════════════════════════════════════ */
/* LENS DESIGN RECOMMENDATION                                     */
/* Based on add power, age and screen hours (occupation is used    */
/* only by the coating advice below)                               */
/* ═══════════════════════════════════════════════════════════════ */

function recommendLensDesign() {
  var age = saAge();
  var hasAdd = !!(saRx("od","add") || saRx("os","add"));
  var addVal = parseFloat(saRx("od","add")) || parseFloat(saRx("os","add")) || 0;
  var vdu = saVdu();

  var recommendations = [];

  /* Presbyopic */
  if (hasAdd || (age >= 40 && addVal === 0)) {

    if (addVal <= 1.00 && age < 50) {
      recommendations.push({
        design: "Anti-fatigue / relaxation lens",
        rationale: "Early presbyope — slight boost for near comfort without full progressive.",
        priority: "primary"
      });
      recommendations.push({
        design: "Progressive — freeform/digital",
        rationale: "If patient prefers a single pair for all distances.",
        priority: "alternative"
      });
    } else if (vdu >= 4) {
      recommendations.push({
        design: "Occupational / office progressive",
        rationale: "VDU " + vdu + "hrs/day — enhanced intermediate zone for screen distances.",
        priority: "primary"
      });
      recommendations.push({
        design: "Progressive — freeform/digital",
        rationale: "For general use in addition to occupational pair.",
        priority: "alternative"
      });
    } else if (addVal >= 2.50) {
      recommendations.push({
        design: "Progressive — freeform/digital",
        rationale: "High add — digital freeform for wider corridors and less swim.",
        priority: "primary"
      });
    } else {
      recommendations.push({
        design: "Progressive — standard or freeform",
        rationale: "Standard progressive suitable. Digital upgrade for better adaptation.",
        priority: "primary"
      });
    }

    /* Bifocal option */
    recommendations.push({
      design: "Bifocal — Flat Top D28",
      rationale: "If patient has difficulty adapting to progressives or prefers clear near segment.",
      priority: "alternative"
    });

  } else {
    /* Non-presbyopic */
    recommendations.push({
      design: "Single Vision — distance",
      rationale: "No add required — standard single vision correction.",
      priority: "primary"
    });

    /* Special cases */
    /* The rationale used to promise "digital strain reduction". For the
       blue-light half of that, the best available evidence says otherwise
       (see recommendCoatings below). NEEDS_CLINICAL_REVIEW — the founder to
       confirm the wording and whether this suggestion stays. */
    if (vdu >= 6 && age >= 25) {
      recommendations.push({
        design: "Anti-fatigue / blue light lens",
        rationale: "Heavy screen use (" + vdu + "hrs/day) — may be considered for comfort; benefit for eye strain is not established.",
        priority: "suggestion"
      });
    }
  }

  return recommendations;
}


/* ═══════════════════════════════════════════════════════════════ */
/* COATING RECOMMENDATIONS                                         */
/* ═══════════════════════════════════════════════════════════════ */

function recommendCoatings() {
  var coatings = [];
  var vdu = saVdu();
  var occ = saOccupation();

  /* MAR — always recommended */
  coatings.push({
    coating: "Anti-reflective (MAR/AR)",
    rationale: "Reduces reflections, improves clarity and cosmetics. Recommended for all prescriptions.",
    priority: "essential"
  });

  /* Blue light — for screen users.
     The rationale used to say it "reduces digital eye strain". A Cochrane
     systematic review (Singh S et al., Cochrane Database Syst Rev 2023;8:
     CD013244, doi:10.1002/14651858.CD013244.pub2 — retrieved and read via
     PubMed, 2026-09-24) found blue-light filtering lenses may NOT attenuate
     eye strain with computer use (low-certainty evidence) and no effect on
     acuity. So no efficacy claim, and "optional" rather than "recommended".
     NEEDS_CLINICAL_REVIEW — the founder to confirm the wording. */
  if (vdu >= 3) {
    coatings.push({
      coating: "Blue light filter",
      rationale: "VDU " + vdu + "hrs/day — optional if the patient prefers it; not shown to reduce digital eye strain.",
      priority: "optional"
    });
  }

  /* UV — always */
  coatings.push({
    coating: "UV 400 protection",
    rationale: "Blocks harmful UV. Usually included with AR coating.",
    priority: "essential"
  });

  /* Photochromic */
  if (occ.indexOf("outdoor") >= 0 || occ.indexOf("driv") >= 0 || occ.indexOf("field") >= 0) {
    coatings.push({
      coating: "Photochromic (Transitions)",
      rationale: "Outdoor exposure — adaptive tinting for comfort.",
      priority: "recommended"
    });
  }

  /* Scratch resistant */
  coatings.push({
    coating: "Scratch resistant (hard coat)",
    rationale: "Extends lens life. Essential for polycarbonate.",
    priority: "essential"
  });

  /* Hydrophobic */
  coatings.push({
    coating: "Hydrophobic + oleophobic",
    rationale: "Repels water and fingerprints. Easier cleaning.",
    priority: "recommended"
  });

  return coatings;
}


/* ═══════════════════════════════════════════════════════════════ */
/* RENDER SPECTACLE ADVISOR                                        */
/* Returns HTML with all recommendations                           */
/* ═══════════════════════════════════════════════════════════════ */

function renderSpectacleAdvisor() {
  /* Check if Rx data exists */
  if (!saHasRx()) {
    return '<div style="font-size:.62rem;color:var(--sv);padding:8px">Enter refraction data to generate lens recommendations.</div>';
  }

  var h = '';

  /* Lens Index */
  var indexRec = recommendLensIndex();
  h += '<div style="padding:8px;border:1px solid var(--fg);border-radius:var(--r);margin-bottom:8px;background:var(--sn)">';
  h += '<div style="font-weight:600;font-size:.7rem;margin-bottom:3px">Lens Material</div>';
  h += '<div style="font-size:.66rem;font-weight:500">' + indexRec.index + '</div>';
  h += '<div style="font-size:.56rem;color:var(--sl);margin-top:2px">' + indexRec.rationale + '</div>';
  h += '</div>';

  /* Lens Design */
  var designRecs = recommendLensDesign();
  h += '<div style="padding:8px;border:1px solid var(--fg);border-radius:var(--r);margin-bottom:8px;background:var(--sn)">';
  h += '<div style="font-weight:600;font-size:.7rem;margin-bottom:3px">Lens Design</div>';

  for (var di = 0; di < designRecs.length; di++) {
    var dr = designRecs[di];
    var priorityLabel = dr.priority === "primary" ? "★ PRIMARY" : dr.priority === "alternative" ? "ALTERNATIVE" : "SUGGESTION";
    var priorityColor = dr.priority === "primary" ? "var(--ink)" : "var(--sv)";

    h += '<div style="padding:4px 0;' + (di > 0 ? 'border-top:1px solid var(--fg);margin-top:4px;' : '') + '">';
    h += '<div style="display:flex;justify-content:space-between;align-items:center">';
    h += '<span style="font-size:.66rem;font-weight:500">' + dr.design + '</span>';
    h += '<span style="font-size:.46rem;font-weight:600;color:' + priorityColor + ';letter-spacing:.5px">' + priorityLabel + '</span>';
    h += '</div>';
    h += '<div style="font-size:.54rem;color:var(--sl);margin-top:1px">' + dr.rationale + '</div>';
    h += '</div>';
  }
  h += '</div>';

  /* Coatings */
  var coatingRecs = recommendCoatings();
  h += '<div style="padding:8px;border:1px solid var(--fg);border-radius:var(--r);margin-bottom:8px;background:var(--sn)">';
  h += '<div style="font-weight:600;font-size:.7rem;margin-bottom:3px">Coatings</div>';

  for (var ci = 0; ci < coatingRecs.length; ci++) {
    var cr = coatingRecs[ci];
    var cpLabel = cr.priority === "essential" ? "ESSENTIAL" : cr.priority === "optional" ? "OPTIONAL" : "RECOMMENDED";
    var cpColor = cr.priority === "essential" ? "var(--ink)" : cr.priority === "optional" ? "var(--sv)" : "var(--md)";

    h += '<div style="padding:2px 0;font-size:.62rem">';
    h += '<span style="font-weight:500">' + cr.coating + '</span>';
    h += ' <span style="font-size:.46rem;font-weight:600;color:' + cpColor + '">' + cpLabel + '</span>';
    h += '<div style="font-size:.52rem;color:var(--sl)">' + cr.rationale + '</div>';
    h += '</div>';
  }
  h += '</div>';

  /* Frame (founder ask, 2026-12-25) */
  var frame = recommendFrame();
  if (frame.length) {
    h += '<div style="padding:8px;border:1px solid var(--fg);border-radius:var(--r);margin-bottom:8px;background:var(--sn)">';
    h += '<div style="font-weight:600;font-size:.7rem;margin-bottom:3px">Frame</div>';
    for (var fi = 0; fi < frame.length; fi++) h += '<div style="font-size:.56rem;color:var(--sl);padding:1px 0">' + frame[fi] + '</div>';
    h += '</div>';
  }

  /* One tap into the prescription's lens boxes: blanks only, never over a choice. */
  var plan = saPrescriptionPicks();
  var fills = Object.keys(plan).filter(function (k) { return plan[k] && !(V.rx && V.rx[k]); });
  if (fills.length) {
    h += '<button class="btn btn-s" style="font-size:.6rem" onclick="saUsePicks()">Use these in the prescription (' +
      fills.map(function (k) { return plan[k]; }).join(", ") + ')</button>';
    h += '<div style="font-size:.5rem;color:var(--sv);margin-top:2px">Fills only the lens boxes you have not chosen yet; you can change each one in the prescription.</div>';
  }

  return h;
}

/* The advisor's picks, mapped onto the prescription's own option lists
   (RX_LENS_TYPES / _MATERIALS / _COATINGS in js/ui-report.js). */
function saPrescriptionPicks() {
  var pick = function (text, list) {
    if (!text || !Array.isArray(list)) return "";
    var t = String(text).toLowerCase(), best = "", at = 1e9;
    list.forEach(function (o) { if (!o) return; var i = t.indexOf(o.toLowerCase()); if (i >= 0 && i < at) { best = o; at = i; } });
    return best;
  };
  var out = { lens_type: "", lens_material: "", lens_coating: "" };
  var mats = (typeof RX_LENS_MATERIALS !== "undefined") ? RX_LENS_MATERIALS : [];
  var idx = recommendLensIndex();
  out.lens_material = pick(idx && idx.index, mats);
  if (!out.lens_material && idx && /1\.6[07]/.test(idx.index)) out.lens_material = pick("Hi-Index " + /1\.6[07]/.exec(idx.index)[0], mats);
  if (saAge() > 0 && saAge() < 16 && mats.indexOf("Polycarbonate (1.59)") >= 0) out.lens_material = "Polycarbonate (1.59)";
  var primary = (recommendLensDesign() || []).filter(function (d) { return d.priority === "primary"; })[0];
  var types = (typeof RX_LENS_TYPES !== "undefined") ? RX_LENS_TYPES : [];
  if (primary) {
    var d = String(primary.design).toLowerCase();
    out.lens_type = /occupational|office/.test(d) ? "Occupational / Office"
      : /digital|freeform/.test(d) ? "Progressive — Digital/Freeform"
      : /progressive/.test(d) ? "Progressive — Standard"
      : /bifocal/.test(d) ? "Bifocal — Flat Top D28"
      : /single vision/.test(d) ? "Single Vision" : "";
    if (types.indexOf(out.lens_type) < 0) out.lens_type = "";
  } else if (types.indexOf("Single Vision") >= 0) out.lens_type = "Single Vision";
  var essential = (recommendCoatings() || []).filter(function (c) { return c.priority === "essential"; })[0];
  out.lens_coating = essential ? pick(essential.coating.replace(/\/AR/, ""), (typeof RX_LENS_COATINGS !== "undefined") ? RX_LENS_COATINGS : []) : "";
  if (essential && !out.lens_coating && /anti-reflect/i.test(essential.coating)) out.lens_coating = "Anti-reflective (MAR)";
  /* Frame (v1.19.85), from the same optics as recommendFrame(). */
  var f = saFramePick();
  out.frame_type = f.type; out.frame_size = f.size;
  return out;
}

function saUsePicks() {
  if (typeof V === "undefined" || !V) return;
  if (!V.rx) V.rx = {};
  var plan = saPrescriptionPicks(), n = 0;
  Object.keys(plan).forEach(function (k) { if (plan[k] && !V.rx[k]) { V.rx[k] = plan[k]; n++; } });
  if (typeof doSave === "function") { try { doSave(); } catch (e) {} }
  if (typeof toast === "function") toast(n ? "Added to the prescription's lens boxes." : "The lens boxes are already chosen.");
  if (typeof renderMain === "function") renderMain();
}

function saFramePick() {
  var mer = function (e) { var sph = parseFloat(saRx(e, "sph")), cyl = parseFloat(saRx(e, "cyl")); sph = isFinite(sph) ? sph : 0; cyl = isFinite(cyl) ? cyl : 0; return [sph, sph + cyl]; };
  var all = mer("od").concat(mer("os")), minMer = Math.min.apply(null, all), maxMer = Math.max.apply(null, all);
  var hasAdd = !!(parseFloat(saRx("od", "add")) || parseFloat(saRx("os", "add"))), age = saAge();
  if (age > 0 && age < 16) return { type: "Children's, spring hinges", size: (minMer <= -6 || maxMer >= 4) ? "Small, round" : "" };
  if (minMer <= -6 || maxMer >= 4) return { type: "Full rim", size: "Small, round" };
  if (hasAdd) return { type: "", size: "Deep (for a reading zone)" };
  return { type: "", size: "" };
}

/* Frame advice from the prescription. Plain optics: edge (minus) and centre
   (plus) thickness grow with the lens's size, so a smaller, rounder frame
   keeps a strong lens thinner and lighter; a multifocal needs frame depth
   for its reading zone; children's lenses and frames are chosen for impact
   safety. Qualitative only: no fitting measurement is invented here. */
function recommendFrame() {
  var out = [];
  var mer = function (e) {
    var sph = parseFloat(saRx(e, "sph")), cyl = parseFloat(saRx(e, "cyl"));
    sph = isFinite(sph) ? sph : 0; cyl = isFinite(cyl) ? cyl : 0;
    return [sph, sph + cyl];
  };
  var all = mer("od").concat(mer("os"));
  var minMer = Math.min.apply(null, all), maxMer = Math.max.apply(null, all);
  if (minMer <= -6) out.push("Strong minus power: a smaller, rounder frame with a full rim hides the thick lens edges.");
  if (maxMer >= 4) out.push("Strong plus power: a small, round frame keeps the lens centre thinner and lighter.");
  var hasAdd = !!(parseFloat(saRx("od", "add")) || parseFloat(saRx("os", "add")));
  if (hasAdd) out.push("Bifocal or progressive: choose a frame deep enough for the reading zone, and check the fitting height the lens design needs.");
  var seOd = mer("od")[0] + (mer("od")[1] - mer("od")[0]) / 2, seOs = mer("os")[0] + (mer("os")[1] - mer("os")[0]) / 2;
  if (Math.abs(seOd - seOs) >= 2) out.push("Unequal powers: the same lens material in both eyes and a smaller frame keep the two lenses' thickness and weight closer.");
  var age = saAge();
  if (age > 0 && age < 16) out.push("Child: a sturdy frame with spring hinges, and polycarbonate or Trivex lenses for impact safety.");
  return out;
}

/* ═══════════════════════════════════════════════════════════════ */
/* AGE FOR THE NEAR ADD (v1.14.0)                                   */
/* The add depends on age, and the age on file is often a guess, a  */
/* registration typo or not what the patient says. The clinician    */
/* confirms it here; the confirmed age is printed in the            */
/* prescription's remarks, with the date, for the record.           */
/* ═══════════════════════════════════════════════════════════════ */
/* A guide only: usual reading adds by age for a ~40 cm working distance.
   NEEDS_CLINICAL_REVIEW: the clinician's own amplitude and working
   distance decide the add. */
var RX_USUAL_ADD = [[40, 0.75, 1.25], [45, 1.25, 1.75], [50, 1.75, 2.25], [55, 2.00, 2.50], [60, 2.25, 2.75]];
function rxUsualAdd(age) {
  var r = null;
  RX_USUAL_ADD.forEach(function (x) { if (age >= x[0]) r = x; });
  return r ? { min: r[1], max: r[2] } : null;
}
function _rxAgeEsc(x) { return typeof esc === "function" ? esc(x) : String(x == null ? "" : x).replace(/[&<>"']/g, ""); }
function rxAgeRemark() {
  if (typeof V === "undefined" || !V || !V.rx || !V.rx.age_confirmed) return "";
  return "Age confirmed by the clinician: " + V.rx.age_confirmed + " years" + (V.rx.age_confirmed_at ? " (" + V.rx.age_confirmed_at + ")" : "") + ".";
}
function rxAgeConfirmHtml() {
  if (typeof V === "undefined" || !V || !V.rx) return "";
  var reg = saAge(), said = parseInt(V.age_said, 10) || 0, conf = parseInt(V.rx.age_confirmed, 10) || 0;
  var adds = ["fin_od_add", "fin_os_add", "od_add", "os_add"].map(function (k) { return parseFloat(V.rx[k]); }).filter(function (x) { return isFinite(x) && x > 0; });
  var age = conf || said || reg;
  if (!adds.length && age < 38 && !conf) return "";
  var h = '<div class="rx-age" style="margin:8px 0;padding:8px 10px;border:1px solid var(--fg);border-radius:var(--r);background:var(--sn);font-size:.66rem">';
  if (conf) {
    h += '<b>Age confirmed for the near add: ' + conf + ' years</b>' + (V.rx.age_confirmed_at ? ' (' + _rxAgeEsc(V.rx.age_confirmed_at) + (V.rx.age_confirmed_by ? ', ' + _rxAgeEsc(V.rx.age_confirmed_by) : '') + ')' : '') +
      '. It prints in the prescription\'s remarks. <button class="btn btn-s" style="font-size:.56rem" onclick="rxAgeChange()">Change</button>';
  } else {
    h += '<b>Confirm the patient\'s age for the near add</b> ' +
      '<input id="rxAgeIn" type="number" min="1" max="110" value="' + (said || reg || "") + '" style="width:64px" aria-label="Confirmed age in years"> years ' +
      '<button class="btn btn-s" style="font-size:.56rem" onclick="rxConfirmAge(document.getElementById(\'rxAgeIn\').value)">Confirm age</button>';
  }
  var notes = [];
  if (reg) notes.push("The record says " + reg + ".");
  if (said && said !== reg) notes.push("The patient said " + said + " during the history.");
  if (conf && reg && conf !== reg) notes.push('<button class="btn btn-s" style="font-size:.56rem" onclick="rxAgeToRecord()">Update the record to ' + conf + '</button>');
  var u = age ? rxUsualAdd(age) : null;
  if (u) {
    notes.push("Usual add at " + age + ": about +" + u.min.toFixed(2) + " to +" + u.max.toFixed(2) + " (a guide; amplitude and working distance decide).");
    adds.forEach(function (a) { if (a > u.max + 0.5 || a < u.min - 0.5) notes.push('<span style="color:#8a2318">An add of +' + a.toFixed(2) + ' is outside that range: check the age and the working distance.</span>'); });
  }
  if (notes.length) h += '<div style="margin-top:4px;color:var(--sl)">' + notes.join(" ") + '</div>';
  return h + '</div>';
}
function rxConfirmAge(val) {
  var n = parseInt(val, 10);
  if (!(n >= 1 && n <= 110) || typeof V === "undefined" || !V || !V.rx) return;
  var d = new Date();
  V.rx.age_confirmed = String(n);
  V.rx.age_confirmed_at = d.getDate() + " " + ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d.getMonth()] + " " + d.getFullYear();
  V.rx.age_confirmed_by = (typeof CU !== "undefined" && CU && CU.name) ? String(CU.name) : "";
  if (typeof doSave === "function") { try { doSave(); } catch (e) {} }
  if (typeof renderMain === "function") renderMain();
}
function rxAgeChange() { if (V && V.rx) { V.rx.age_confirmed = ""; V.rx.age_confirmed_at = ""; V.rx.age_confirmed_by = ""; } if (typeof renderMain === "function") renderMain(); }
function rxAgeToRecord() {
  if (typeof P === "undefined" || !P || !V || !V.rx || !V.rx.age_confirmed) return;
  P.age = String(V.rx.age_confirmed);
  if (typeof doSave === "function") { try { doSave(); } catch (e) {} }
  if (typeof updateHdr === "function") updateHdr();
  if (typeof renderMain === "function") renderMain();
}

/* ═══════════════════════════════════════════════════════════════ */
/* REFRACTION ANALYSIS (founder ask, 2026-12-25)                    */
/* Names the refractive error from the subjective powers, eye by    */
/* eye: myopia / hyperopia, or simple, compound or mixed            */
/* astigmatism, with the axis read as with-the-rule (minus-cylinder */
/* axis 180 ± 30), against-the-rule (90 ± 30) or oblique, and the   */
/* spherical equivalent. It also says whether the refraction        */
/* corrects the eye to 6/6. Description only: the engine's own      */
/* refraction findings are unchanged. Definitions: the standard      */
/* principal-meridian classification of astigmatism (AAO Refractive */
/* Errors PPP, Ophthalmology 2023;130(3):P1-P60,                     */
/* doi 10.1016/j.ophtha.2022.10.031).                               */
/* ═══════════════════════════════════════════════════════════════ */
function rxClassify(sph, cyl, ax) {
  var s = parseFloat(sph), c = parseFloat(cyl), a = parseFloat(ax);
  var sOk = isFinite(s), cOk = isFinite(c);
  if (!sOk && !cOk) {
    if (/^\s*pl(ano)?\s*$/i.test(String(sph || ""))) { s = 0; sOk = true; } else return null;
  }
  s = sOk ? s : 0; c = cOk ? c : 0;
  var zero = function (p) { return Math.abs(p) < 0.125; };
  var p1 = s, p2 = s + c, se = Math.round((s + c / 2) * 100) / 100, out = { se: se, type: "", axis: "", key: "" };
  if (Math.abs(c) < 0.25) {
    if (s <= -0.25) { out.type = "Myopia"; out.key = "Myopia"; }
    else if (s >= 0.25) { out.type = "Hyperopia"; out.key = "Hyperopia"; }
    else { out.type = "No significant refractive error"; }
    return out;
  }
  out.key = "Astigmatism";
  if (zero(p1) || zero(p2)) out.type = ((zero(p1) ? p2 : p1) < 0) ? "Simple myopic astigmatism" : "Simple hyperopic astigmatism";
  else if (p1 < 0 && p2 < 0) out.type = "Compound myopic astigmatism";
  else if (p1 > 0 && p2 > 0) out.type = "Compound hyperopic astigmatism";
  else out.type = "Mixed astigmatism";
  if (isFinite(a) && a >= 0 && a <= 180) {
    var m = c < 0 ? a : (a + 90) % 180;   /* axis in minus-cylinder form */
    if (m === 0) m = 180;
    out.axis = (m <= 30 || m >= 150) ? "with-the-rule" : (m >= 60 && m <= 120) ? "against-the-rule" : "oblique";
  }
  return out;
}

function rxCorrection(eye) {
  if (typeof V === "undefined" || !V || typeof vaLogMAR !== "function") return "";
  var chart = V.va ? V.va.chart : "";
  var best = (V.rx && V.rx["sub_va_" + eye]) || (V.va && V.va[eye + "_bva"]) || "";
  var lm = best ? vaLogMAR(best, chart) : null;
  if (lm === null) return "";
  return lm <= 0.0 + 1e-9 ? "corrects to " + best + " (full)"
    : "corrects only to " + best + ": refraction alone does not explain the vision; check pinhole, amblyopia, media and macula";
}

function rxAnalysis() {
  if (typeof V === "undefined" || !V || !V.rx) return [];
  var out = [];
  ["od", "os"].forEach(function (e) {
    var r = rxClassify(V.rx[e + "_sph"], V.rx[e + "_cyl"], V.rx[e + "_ax"]);
    if (!r) return;
    out.push({ eye: e.toUpperCase(), type: r.type, axis: r.axis, se: r.se, key: r.key, correction: rxCorrection(e) });
  });
  return out;
}

/* Diagnoses the refraction points to, with their ICD-10-CM codes (FY2027
   set, checked 2026-12-25). Offered automatically; the clinician adds them.
   ICD-10-CM has no code for "compound" or "mixed": a compound myopic
   astigmatism is coded as myopia with regular astigmatism. Anisometropia at
   a spherical equivalent difference of 1.00 D or more, the level most
   strongly tied to amblyopia in Meng et al., Ophthalmic Res
   2021;64(2):280-289, doi 10.1159/000511264. NEEDS_CLINICAL_REVIEW. */
var RX_CODE = { myopia: ["H52.11", "H52.12", "H52.13"], hyperopia: ["H52.01", "H52.02", "H52.03"], astig: ["H52.221", "H52.222", "H52.223"] };
function _rxFamilies(type) {
  var f = [];
  if (/myopi/i.test(type) && !/mixed/i.test(type)) f.push("myopia");
  if (/hyperop/i.test(type) && !/mixed/i.test(type)) f.push("hyperopia");
  if (/astigmat/i.test(type)) f.push("astig");
  return f;
}
function rxDxSuggestions() {
  var rows = rxAnalysis(), out = [];
  if (!rows.length) return out;
  var by = {}; rows.forEach(function (r) { by[r.eye] = r; });
  var name = function (r) { return r.type + (r.axis ? ", " + r.axis : ""); };
  var codes = function (eyes) {
    var fam = {};
    eyes.forEach(function (e) { _rxFamilies(by[e].type).forEach(function (f) { (fam[f] = fam[f] || []).push(e); }); });
    var c = [];
    Object.keys(fam).forEach(function (f) { c.push(fam[f].length === 2 ? RX_CODE[f][2] : RX_CODE[f][fam[f][0] === "OD" ? 0 : 1]); });
    return c;
  };
  var both = by.OD && by.OS && by.OD.key && by.OS.key && name(by.OD) === name(by.OS);
  if (both) out.push({ name: name(by.OD) + " (both eyes)", eye: "OU", codes: codes(["OD", "OS"]) });
  else ["OD", "OS"].forEach(function (e) { if (by[e] && by[e].key) out.push({ name: name(by[e]) + (e === "OD" ? " (right eye)" : " (left eye)"), eye: e, codes: codes([e]) }); });
  if (by.OD && by.OS && Math.abs(by.OD.se - by.OS.se) >= 1 - 1e-9)
    out.push({ name: "Anisometropia (" + Math.abs(by.OD.se - by.OS.se).toFixed(2) + " D between the eyes)", eye: "OU", codes: ["H52.31"] });
  var add = Math.max(parseFloat(V.rx.od_add) || 0, parseFloat(V.rx.os_add) || 0);
  var age = (typeof P !== "undefined" && P && parseFloat(P.age)) || 0;
  if (add >= 0.75 && age >= 35) out.push({ name: "Presbyopia (reading add +" + add.toFixed(2) + ")", eye: "OU", codes: ["H52.4"] });
  return out;
}
/* When the refraction does not bring the eye to 6/6: what to do next. */
function rxNextSteps() {
  if (typeof V === "undefined" || !V || typeof vaLogMAR !== "function") return [];
  var chart = V.va ? V.va.chart : "", out = [], rows = rxAnalysis();
  var age = (typeof P !== "undefined" && P && parseFloat(P.age)) || 0;
  var aniso = rows.length === 2 && Math.abs(rows[0].se - rows[1].se) >= 1;
  ["od", "os"].forEach(function (e) {
    var best = (V.rx && V.rx["sub_va_" + e]) || (V.va && V.va[e + "_bva"]) || "";
    var lm = best ? vaLogMAR(best, chart) : null;
    if (lm === null || lm <= 1e-9) return;
    var eye = e === "od" ? "Right eye" : "Left eye", ph = V.va && V.va[e + "_ph"], lp = ph ? vaLogMAR(ph, chart) : null;
    var r = rows.filter(function (x) { return x.eye === e.toUpperCase(); })[0] || {};
    if (lp === null) out.push({ eye: eye, text: "Corrects only to " + best + ". Check pinhole acuity next.", step: "va" });
    else if (lp < lm - 0.05) out.push({ eye: eye, text: "Pinhole " + ph + " is better than the refraction (" + best + "). Re-check the refraction, and look for irregular astigmatism with keratometry or topography.", step: "investigations" });
    else out.push({ eye: eye, text: "Corrects only to " + best + " and pinhole does not help, so look for another cause: slit lamp for the media, a dilated fundus and a macular OCT.", step: "slit_lamp" });
    if ((age && age < 10) || aniso || Math.abs(r.se || 0) >= 5)
      out.push({ eye: eye, text: "Consider amblyopia: cycloplegic refraction and a cover test.", step: "bv" });
  });
  return out;
}
function rxAnalysisHtml() {
  var rows = rxAnalysis();
  if (!rows.length) return "";
  var esc2 = escHtml;
  var h = '<div class="alert-box info" style="font-size:.6rem;line-height:1.5;margin-top:6px"><b>Refraction analysis</b>';
  rows.forEach(function (r) {
    var name = r.type + (r.axis ? ", " + r.axis : "");
    h += '<div>' + r.eye + ': ' + esc2(name) + ' · spherical equivalent ' + (r.se > 0 ? "+" : "") + r.se.toFixed(2) + ' D' +
      (r.correction ? ' · ' + esc2(r.correction) : '') + '</div>';
  });
  h += rxDxSuggestHtml(true);
  var ns = rxNextSteps();
  if (ns.length) h += '<div style="margin-top:4px"><b>Next:</b>' + ns.map(function (n) {
    return '<div>' + esc2(n.eye + ": " + n.text) + ' <button class="btn btn-s" style="font-size:.5rem;padding:1px 5px" onclick="nav(\'' + n.step + '\')">Go</button></div>'; }).join("") + '</div>';
  return h + '</div>';
}
/* The suggestions, on the refraction step and on the Diagnosis step. */
function rxDxSuggestHtml(inner) {
  if (typeof V === "undefined" || !V || !V.rx) return "";
  var list = rxDxSuggestions(), have = (typeof dxChosen === "function") ? dxChosen(V).map(function (x) { return x.text.toLowerCase(); }) : [];
  if (!list.length) return "";
  var h = (inner ? '<div style="margin-top:4px">' : '<div class="alert-box info" style="font-size:.6rem;line-height:1.5">') + '<b>Diagnoses from the refraction:</b>';
  list.forEach(function (d, i) {
    var added = have.indexOf(d.name.toLowerCase()) >= 0;
    h += '<div>' + escHtml(d.name) + ' <span style="color:var(--sv)">' + escHtml(d.codes.join(", ")) + '</span> ' +
      (added ? '<span style="color:var(--sv)">· added</span>' : '<button class="btn btn-s" style="font-size:.5rem;padding:1px 5px" onclick="rxAddSuggestion(' + i + ')">Add</button>') + '</div>';
  });
  return h + '</div>';
}
function rxAddSuggestion(i) {
  if (typeof dxPut !== "function" || typeof V === "undefined") return;
  var d = rxDxSuggestions()[i];
  if (!d) return;
  var it = dxPut(V, "dx", d.name, null);
  if (it && typeof dxSet === "function") { dxSet(V, it.id, "eye", d.eye); dxSet(V, it.id, "code", d.codes.join(", ")); }
  if (typeof toast === "function") toast("Added to the diagnosis, with its code.");
  if (typeof renderMain === "function") renderMain();
}
function rxAddToDx(eye) {
  var list = rxDxSuggestions();
  for (var i = 0; i < list.length; i++) if (list[i].eye === eye || list[i].eye === "OU") { rxAddSuggestion(i); return; }
}

function rxAnalysisRefresh() {
  var el = (typeof document !== "undefined") ? document.getElementById("rxAnalysisBox") : null;
  if (el) el.innerHTML = rxAnalysisHtml();
}
