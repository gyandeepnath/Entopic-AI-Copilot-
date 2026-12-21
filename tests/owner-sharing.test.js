/* ═══════════════════════════════════════════════════════════════ */
/* READABLE REPORTS FOR ENTOPIC'S OWNER: WHAT MAY LEAVE, AND WHEN   */
/*                                                                  */
/* The server's half (no agreement, no copy; every opening logged)  */
/* is checked on a real PostgreSQL by tools/db/verify-migrations.js */
/* and end to end by tools/db/backup-restore.js.                    */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const { webcrypto } = require("node:crypto");
const { Device } = require("../tools/lib/node-device");

async function clinic(share) {
  const d = await new Device().boot();
  d.run('CLOUD.session = { access_token: "t" }; CLOUD.clinicId = "k1";');
  if (share) d.run('_osReset("k1"); ownerShareState().agreement = { id: "ag1", agreed_name: "Dr Test", agreed_at: "2026-12-22T00:00:00Z", notice_version: "v" };');
  d.call = (js) => d.run("(async function () { " + js + " })()");
  return d;
}
const PT = '{ id: "p1", mrn: "MRN-T1", first_name: "Meera", last_name: "Nair-Test", age: "44", sex: "Female", dob: "1982-03-01", occupation: "Teacher", phone: "+91 90000 10001", email: "m@example.test", address: "House 1", referred_by: "Dr X", created: "2026-01-01T00:00:00Z", attachments: [{ id: "f_1234", store: "idb" }] }';

test("a patient is sent only when told under the present agreement, and has not said no", async () => {
  const d = await clinic(false);
  d.run("pt = " + PT + "; privacyMarkNoticeGiven(pt);");
  assert.strictEqual(d.run("ownerShareMaySend(pt)"), false, "no agreement");
  d.run('_osReset("k1"); ownerShareState().agreement = { id: "ag1" };');
  assert.strictEqual(d.run("ownerShareMaySend(pt)"), false, "told before the clinic agreed: the notice said nothing about it");
  assert.strictEqual(d.run("privacyNoticeIsCurrent(pt)"), false, "so the Registration step asks for the notice again");
  d.run("privacyMarkNoticeGiven(pt)");
  assert.strictEqual(d.run("ownerShareMaySend(pt)"), true);
  d.run("pt.practice = true"); assert.strictEqual(d.run("ownerShareMaySend(pt)"), false, "a practice case is nobody's record");
  d.run("pt.practice = false; ownerShareSetPatient(pt, false)"); assert.strictEqual(d.run("ownerShareMaySend(pt)"), false, "said no");
  d.run("ownerShareSetPatient(pt, true)"); assert.strictEqual(d.run("ownerShareMaySend(pt)"), true);
  d.run('ownerShareState().agreement = { id: "ag2" }');
  assert.strictEqual(d.run("ownerShareMaySend(pt)"), false, "withdrawn and agreed anew: told anew");
  d.run('ownerShareState().agreement = { id: "ag1" }; pt._cloud_clinic = "k0"'); assert.strictEqual(d.run("ownerShareMaySend(pt)"), false, "another clinic's patient, still on this device");
});

test("a practice on its own server shares nothing with Entopic's owner", async () => {
  const d = await clinic(true);
  assert.ok(d.run("ownerShareAgreement()"));
  d.run('_cloudCfgSet("https://own.supabase.co", "k")');
  assert.strictEqual(d.run("ownerShareAgreement()"), null);
});

test("what is sent: the name and the whole record; not contact details, scans or pictures", async () => {
  const d = await clinic(true);
  d.run("pt = " + PT + '; V1 = blankVisit(); V1.cc = "Gritty"; V1.final_dx = "Dry eye disease"; V1.inv.attachments = [{ id: "f_9999", dataUrl: "data:x" }]; V1.photo = "data:image/png;base64," + "A".repeat(400);' +
    'vs = [{ id: "v1", patient_id: "p1", date: "2026-02-01T00:00:00Z", status: "completed", data: V1, conflicts: [{ data: { cc: "older" } }], _cloud_updated: "x" }];');
  const r = JSON.parse(d.run("JSON.stringify(ownerReportBuild(pt, vs))"));
  assert.deepStrictEqual([r.patient.first_name, r.patient.last_name, r.patient.mrn, r.patient.age], ["Meera", "Nair-Test", "MRN-T1", "44"]);
  assert.ok(r.report[0].sections.some((s) => s.label === "Clinician's diagnosis" && s.value === "Dry eye disease"));
  assert.strictEqual(r.visits[0].data.cc, "Gritty");
  assert.doesNotMatch(JSON.stringify(r), /90000|example\.test|House 1|Dr X|attachments|f_9999|AAAA|conflicts|_cloud_/);
});

test("the notice names what is sent; nothing is sent that it does not name", async () => {
  const d = await clinic(true);
  const text = JSON.stringify(d.run("privacyNoticeSections(privacyContext())"));
  ["name, record number, date of birth or age, sex and occupation", "earlier visits included", "does not hold your phone number, email or postal address, or your scans", "You can say no"].forEach((s) => assert.ok(text.includes(s), s));
  const sent = Object.keys(JSON.parse(d.run("JSON.stringify(ownerReportBuild(Object.assign(blankPatient('p', 'm'), " + PT + "), []))")).patient).sort();
  assert.deepStrictEqual(sent, ["age", "created", "dob", "first_name", "id", "last_name", "mrn", "occupation", "sex"], "a new field on the patient record is not sent until the notice, the agreement and this list say so");
});

test("a sealed report opens only with the owner's key, and only as the patient it was made for", async () => {
  const d = await clinic(true);
  d.c.pair = await webcrypto.subtle.generateKey({ name: "RSA-OAEP", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["encrypt", "decrypt"]);
  d.c.other = await webcrypto.subtle.generateKey({ name: "RSA-OAEP", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["encrypt", "decrypt"]);
  d.c.jwk = await webcrypto.subtle.exportKey("jwk", d.c.pair.publicKey);
  const sealed = await d.call('return (_s = await ownerSeal({ patient: { first_name: "Meera" } }, jwk, "k1", "p1"));');
  assert.doesNotMatch(JSON.stringify(sealed), /Meera/);
  assert.strictEqual((await d.call('return ownerUnseal(_s, pair.privateKey, "k1", "p1");')).patient.first_name, "Meera");
  await assert.rejects(d.call('return ownerUnseal(_s, other.privateKey, "k1", "p1");'));
  await assert.rejects(d.call('return ownerUnseal(_s, pair.privateKey, "k1", "p2");'), "one patient's report must not open as another's");
});

test("a record too large for the server loses its drawings first, and says so", async () => {
  const d = await clinic(true);
  const pair = await webcrypto.subtle.generateKey({ name: "RSA-OAEP", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["encrypt", "decrypt"]);
  d.c.jwk = await webcrypto.subtle.exportKey("jwk", pair.publicKey);
  d.run("OWNER_SEALED_MAX = 3000");
  const r = await d.call('var rep = { visits: [{ data: { cc: "kept", drawings: Array.from({ length: 4000 }, Math.random) } }] }; await ownerSealFit(rep, jwk, "k1", "p1"); return rep;');
  assert.deepStrictEqual([r.trimmed, r.visits[0].data.cc, r.visits[0].data.drawings], ["drawings", "kept", undefined]);
});

test("nothing goes before this device has heard from the clinic's others", async () => {
  const d = await clinic(true);
  d.run("phiArmed = function () { return true; }");
  assert.match((await d.call("return ownerShareDrain();")).stopped, /first sync/);
});

test("the research file: only patients who agreed, no name, number, date or free text", async () => {
  const d = await clinic(true);
  d.c.reps = [["granted", "p1"], ["no", "p2"]].map(([research, id]) => ({ research, patient_id: id, patient: { first_name: "Meera", last_name: "Nair-Test", mrn: "MRN-T1", age: "44", sex: "Female" },
    visits: [{ id: "v1", date: "2026-02-11T00:00:00Z", data: { cc: "says her cousin has it", symptoms: ["typed by hand"], dxList: [{ n: "Dry eye disease", prob: 0.7, icd: "H04.12" }] } }] }));
  const rows = JSON.parse(d.run("JSON.stringify(ownerResearchRows(reps))"));
  assert.strictEqual(rows.length, 1);
  assert.strictEqual(rows[0].month, "2026-02");
  assert.doesNotMatch(JSON.stringify(rows), /Meera|Nair|MRN|cousin|typed by hand|2026-02-11|"p1"/);
});

test("the owner's screens need the Google sign-in; the device's admin password is not enough", async () => {
  const d = await clinic(false);
  d.run('CU = { username: "entopic-admin" }'); assert.strictEqual(d.run("ownerSignedIn()"), false);
  d.run("CU.google = true"); assert.strictEqual(d.run("ownerSignedIn()"), true);
  d.run("isAdmin = function () { return false; }"); assert.strictEqual(d.run("ownerSignedIn()"), false);
});

test("the agreement a clinic reads covers who, what, whose, why, how and how to stop", async () => {
  const d = await clinic(false);
  const t = JSON.parse(d.run("JSON.stringify(ownerShareTerms())"));
  assert.deepStrictEqual(t.map((x) => x.h), ["Who", "What they can read", "Whose", "What it is for", "How it is protected", "Changing your mind", "Your part"]);
  assert.match(t[5].p, /cannot take back what was already read/);
  assert.match(t[6].p, /a lawyer has not checked/);
});
