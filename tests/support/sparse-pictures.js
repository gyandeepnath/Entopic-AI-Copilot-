/* Common sparse clinic pictures: the few-finding visits clinics see most.
   Each condition's own cases (tools/lib/ui-presentation) never cover
   these, so a scoring change that halved an ordinary cataract picture
   (gradual blur + reduced vision, 76 -> 38) passed that check (decision 19,
   2026-12-24). engine-sparse-pictures.test.js holds them to a snapshot. */
const P = [];
const add = (label, symptoms, age, extra) => P.push({ label, visit: Object.assign({ symptoms }, extra || {}), patient: { age: String(age) } });
const ON = (o) => ({ temporal: { onset: o } });
for (const age of [8, 25, 45, 68]) {
  add("Reduced vision, age " + age, ["reduced_vision"], age);
  add("Gradual blur, age " + age, ["gradual_blur", "reduced_vision"], age, ON("gradual"));
  add("Sudden vision loss, age " + age, ["sudden_vision_loss", "reduced_vision"], age, ON("acute"));
  add("Painless gradual blur (distance), age " + age, ["distance_blur"], age, ON("gradual"));
  add("Near blur, age " + age, ["near_blur"], age);
}
for (const [k, s, ex] of [
  ["headache", ["headache"]], ["floaters", ["floaters"]], ["flashes", ["flashes"]], ["redness", ["redness"]],
  ["distortion", ["distortion"]], ["halos", ["halos"]], ["pain", ["pain"]], ["eye strain", ["eye_strain"]],
  ["field loss", ["field_loss"]], ["curtain", ["curtain_vision"]], ["dryness", ["dryness"]],
  ["diabetes history", [], { hxM: { dm: true } }], ["hypertension history", [], { hxM: { htn: true } }],
  ["family history of glaucoma", [], { hxF: { glaucoma: true } }], ["family history of AMD", [], { hxF: { amd: true } }]]) {
  add(k + " alone, age 60", s, 60, ex);
  add("Reduced vision + " + k + ", age 60", ["reduced_vision"].concat(s), 60, ex);
}
add("Floaters + flashes, age 60", ["floaters", "flashes"], 60, ON("acute"));
add("Floaters + flashes + curtain, age 60", ["floaters", "flashes", "curtain_vision"], 60, ON("acute"));
add("Sudden painless loss, hypertension, age 70", ["sudden_vision_loss", "reduced_vision"], 70, Object.assign(ON("acute"), { hxM: { htn: true } }));
add("Gradual blur, diabetes, age 60", ["gradual_blur", "reduced_vision"], 60, Object.assign(ON("gradual"), { hxM: { dm: true } }));
add("Distortion, age 75", ["distortion", "reduced_vision"], 75, ON("gradual"));
add("Halos + family history of glaucoma, age 55", ["halos"], 55, { hxF: { glaucoma: true } });
add("Distance blur + headache, age 20", ["distance_blur", "headache"], 20);
module.exports = P;
