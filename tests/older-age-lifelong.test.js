"use strict";
/* Decision 44 (KB 1.19.42): older age no longer counts against 57 lifelong
   conditions still seen in older adults; it still counts against conditions
   of infancy or childhood, and against the ones held back for their own
   decision. */
const test = require("node:test");
const assert = require("node:assert");
const { createUiPresenter } = require("../tools/lib/ui-presentation");
const P = createUiPresenter();
const by = (n) => P.ALL.find((c) => c.name === n);
const against = (n) => (by(n).con || []).includes("older_age");

test("lifelong conditions do not count older age against them", () => {
  ["Duane Retraction Syndrome", "Optic Disc Coloboma", "Macular Corneal Dystrophy", "Ocular Albinism", "Strabismic Amblyopia", "Retinopathy of Prematurity (Cicatricial)"]
    .forEach((n) => assert.strictEqual(against(n), false, n));
});

test("conditions of infancy and childhood, and the ones held back, still do", () => {
  ["Active Retinopathy of Prematurity", "Retinoblastoma", "Ophthalmia Neonatorum", "Central Serous Chorioretinopathy",
   "Neuromyelitis Optica Spectrum Disorder (Optic Neuritis)", "Cone-Rod Dystrophy", "Optic Neuritis", "MOG Antibody-Associated Optic Neuritis"]
    .forEach((n) => assert.strictEqual(against(n), true, n));
});

test("at 70, a lifelong condition still leads on its own picture", () => {
  ["Duane Retraction Syndrome", "Optic Disc Coloboma"].forEach((n) => {
    const b = P.build(by(n)); b.P.age = "70";
    assert.strictEqual(Array.from(P.eng.runCase(b.V, b.P).dxList)[0].n, n);
  });
});

test("decision 45: five later-onset conditions no longer count older age against them", () => {
  ["Leber Hereditary Optic Neuropathy", "Retinal Dialysis", "Multifocal Choroiditis & Panuveitis", "Craniopharyngioma", "Functional (Non-Organic) Visual Loss"]
    .forEach((n) => assert.strictEqual(against(n), false, n));
});
