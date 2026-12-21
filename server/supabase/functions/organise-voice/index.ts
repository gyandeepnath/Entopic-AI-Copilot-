// Entopic: organise a dictated case history with Claude (v1.14.0).
//
// A Supabase Edge Function on Entopic's own server. The app sends the words
// a clinician dictated (already de-identified on the device by llmScrubPII)
// and the list of symptom names the app knows. This function sends them to
// Claude with a FIXED instruction and returns the history sorted into the
// exam's sections. It never diagnoses, and it is not a general relay: the
// instruction is set here, the input is capped, and calls are capped per
// device, per network address and in total each day, so a leaked address
// cannot run up the bill.
//
// Setup (the founder's step): add the secret ANTHROPIC_API_KEY under
// Edge Functions > Secrets in the Supabase dashboard. Until then the
// function answers { ok: false, reason: "not_set_up" } and the app keeps its
// offline organiser.
//
// Two kinds of call. "final" (after Stop) uses claude-opus-5-5. "live"
// (every 20 to 30 seconds while recording, so the steps and the engine
// update during the conversation) uses the much cheaper and faster
// claude-haiku-5-5; the final call then redoes the sorting carefully.
//
// Optional secrets: ENTOPIC_AI_LIMIT_TOTAL (final calls per day, all
// devices, default 200), ENTOPIC_AI_LIMIT_DEVICE (per device, default 30),
// ENTOPIC_AI_LIMIT_IP (per network address, default 60), and for live calls
// ENTOPIC_AI_LIVE_TOTAL (2000), ENTOPIC_AI_LIVE_DEVICE (300),
// ENTOPIC_AI_LIVE_IP (600).
import Anthropic from "npm:@anthropic-ai/sdk@1.23.0";

const MODEL = "claude-opus-5-5";
const MODEL_LIVE = "claude-haiku-5-5";
const MAX_TEXT = 4000;
const ALLOWED_ORIGINS = [
  "https://gyandeepnath.github.io",
  "http://localhost",
  "http://127.0.0.1",
];

const SECTIONS = ["complaint", "ocular", "medical", "medications", "allergies", "family", "social"] as const;

const SYSTEM = `You organise a dictated eye-clinic case history for an optometrist.

The text is what was said aloud in the consulting room: the patient's own words, sometimes with the clinician's questions mixed in, sometimes as one run-on sentence with no punctuation. Speech recognition may have misheard words; read them in context.

It may be in English, Hindi, Bengali or Assamese, including regional dialects (for example Sylheti, Kamrupi, Goalpariya, Rajbanshi or Kamtapuri), written in Devanagari, Bengali-Assamese script or Roman letters, and often mixed with English within a sentence. In these languages a "no" usually comes after the word it denies ("ব্যথা নেই", "दर्द नहीं", "বিষ নাই" mean no pain), and a bare "no" or "yes" usually answers the question just asked. Understand it as a clinician fluent in these languages would, and write every note in English. If a word's meaning is genuinely unclear, keep the original word in quotes rather than guess.

Patients rarely use clinical words. They say cobwebs, threads, insects or mosquitoes (floaters), lightning or sparks (flashes), a curtain or shadow coming down, smoke or fog (hazy vision), rings around lights (haloes), the light hurts (photophobia), sand or burning, gum or eyes stuck in the morning, holding the mobile far, cannot see the bus number, lines look bent, and the same ideas in Hindi, Bengali and Assamese (जाला, धुआँ, ধোঁয়া, কুঁৱলী, পৰ্দা, जलन, খচখচ). A parent may describe their child, who is then the patient. Map such descriptions to the symptom names when the meaning is clear, write the note in clinical terms and keep the patient's own phrase in quotes after it, for example: Floaters ("cobwebs") OD for 3 days. When a description fits no symptom, keep it in quotes in the complaint and do not guess.

Sort what was said into these sections. Each section is a list of short notes written the way a clinician documents a history: third person, standard clinical terms (diabetes mellitus, hypertension, photopsia, epiphora), figures as digits, eyes as OD, OS or OU, a denial written as "Denies ...", one fact per note. Never quote the patient's first-person words:
- complaint: the reason for the visit and the eye symptoms, with when they started, how long, which eye, how they changed, what makes them better or worse.
- ocular: past eye history (glasses, contact lenses, eye surgery, injuries, past eye conditions, eye drops used before).
- medical: general health conditions (diabetes, blood pressure, thyroid, asthma, migraine and others), with how long if said.
- medications: medicines and eye drops taken now, with dose if said.
- allergies: allergies, or "No known drug allergies" when the patient says they have none.
- family: eye or general conditions in the family, naming the relative.
- social: work, smoking, alcohol, screen time, driving, hobbies.

Rules:
- Use only what was said. Never add a fact, a cause, a diagnosis or advice. If something was not said, leave it out.
- Keep negatives that were said ("No diabetes", "Does not smoke").
- Drop the clinician's questions, greetings and filler; keep the answers.
- Keep numbers as said (ages, years, doses, hours).
- "symptoms": names from the given list only, and only for symptoms the patient clearly described. Leave the list empty if unsure.
- "foldarq": short phrases for frequency (F), onset (O), location (L), duration (D), associated symptoms (A), relieving or worsening factors (R), severity (S). Empty string for any not said.
- "chief_complaint": one plain sentence summing up the complaint in the patient's terms, without diagnosis words.
- "documented_hpi": the history of presenting illness as a clinician would write it in the record, in one to three sentences: symptoms, eye, onset, duration, course, associated and relieving factors, then what was denied (for example "Sudden onset blurred vision OD for 2 days with multiple floaters. Denies photopsia and ocular pain."). Only what was said; no diagnosis, no advice.
- "age_said": the patient's age in years as a number in a string, only if the patient or the person with them stated it; "" otherwise. Never estimate it.
- Write everything in English, whatever language was spoken.`;

function schema() {
  const list = { type: "array", items: { type: "string" } };
  const sections: Record<string, unknown> = {};
  for (const s of SECTIONS) sections[s] = list;
  const fq: Record<string, unknown> = {};
  for (const k of ["F", "O", "L", "D", "A", "R", "S"]) fq[k] = { type: "string" };
  return {
    type: "object",
    additionalProperties: false,
    required: ["chief_complaint", "documented_hpi", "age_said", "sections", "symptoms", "foldarq"],
    properties: {
      chief_complaint: { type: "string" },
      documented_hpi: { type: "string" },
      age_said: { type: "string" },
      sections: { type: "object", additionalProperties: false, required: [...SECTIONS], properties: sections },
      symptoms: list,
      foldarq: { type: "object", additionalProperties: false, required: Object.keys(fq), properties: fq },
    },
  };
}

function cors(origin: string | null): Record<string, string> {
  const ok = origin && ALLOWED_ORIGINS.some((o) => origin === o || origin.startsWith(o + ":"));
  return {
    "Access-Control-Allow-Origin": ok ? origin! : ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}

function reply(body: unknown, origin: string | null, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors(origin), "Content-Type": "application/json" },
  });
}

function limit(name: string, fallback: number): number {
  const n = parseInt(Deno.env.get(name) ?? "", 10);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

async function sha(text: string): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(d)).slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function rpc(name: string, args: unknown): Promise<unknown> {
  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) throw new Error("server settings missing");
  const r = await fetch(`${url}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(args),
  });
  if (!r.ok) throw new Error(`${name} ${r.status}`);
  return r.json();
}

Deno.serve(async (req) => {
  const origin = req.headers.get("Origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(origin) });
  if (req.method !== "POST") return reply({ ok: false, reason: "method" }, origin, 405);
  if (origin && !ALLOWED_ORIGINS.some((o) => origin === o || origin.startsWith(o + ":"))) {
    return reply({ ok: false, reason: "origin" }, origin, 403);
  }

  let input: { text?: unknown; symptoms?: unknown; install_id?: unknown; mode?: unknown };
  try { input = await req.json(); } catch { return reply({ ok: false, reason: "bad_request" }, origin, 400); }
  const text = typeof input.text === "string" ? input.text.trim().slice(0, MAX_TEXT) : "";
  if (text.length < 10) return reply({ ok: false, reason: "too_short" }, origin, 400);
  const known = Array.isArray(input.symptoms)
    ? input.symptoms.filter((s): s is string => typeof s === "string" && /^[a-z0-9_]{2,40}$/.test(s)).slice(0, 400)
    : [];
  const device = typeof input.install_id === "string" && /^[a-z0-9]{16,40}$/.test(input.install_id)
    ? input.install_id : "unknown";
  const live = input.mode === "live";
  const pre = live ? "live:" : "";

  const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
  if (!apiKey) return reply({ ok: false, reason: "not_set_up" }, origin);

  // Daily caps: the whole server, this device, this network address.
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();
  try {
    const allowed = await rpc("ai_take_quota", {
      p_buckets: [pre + "all", pre + "dev:" + device, pre + "ip:" + (await sha(ip || "none"))],
      p_limits: live
        ? [limit("ENTOPIC_AI_LIVE_TOTAL", 2000), limit("ENTOPIC_AI_LIVE_DEVICE", 300), limit("ENTOPIC_AI_LIVE_IP", 600)]
        : [limit("ENTOPIC_AI_LIMIT_TOTAL", 200), limit("ENTOPIC_AI_LIMIT_DEVICE", 30), limit("ENTOPIC_AI_LIMIT_IP", 60)],
    });
    if (allowed !== true) return reply({ ok: false, reason: "daily_limit" }, origin);
    if (Math.random() < 0.02) rpc("ai_usage_prune", {}).catch(() => {});
  } catch (e) {
    console.error("quota", e);
    return reply({ ok: false, reason: "server" }, origin);
  }

  const client = new Anthropic({ apiKey, timeout: 60_000, maxRetries: 1 });
  try {
    const content = "Symptom names you may use: " + (known.join(", ") || "(none)") +
      (live ? "\n\nThe conversation is still going on; sort what has been said so far." : "") +
      "\n\nWhat was said:\n<dictation>\n" + text + "\n</dictation>";
    const format = { type: "json_schema" as const, schema: schema() };
    const msg = live
      ? await client.messages.create({
          model: MODEL_LIVE,
          max_tokens: 3000,
          system: SYSTEM,
          output_config: { effort: "low", format },
          messages: [{ role: "user", content }],
        })
      : await client.beta.messages.create({
          model: MODEL,
          max_tokens: 4000,
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default",
          system: SYSTEM,
          output_config: { effort: "low", format },
          messages: [{ role: "user", content }],
        });
    rpc("ai_add_tokens_to", { p_bucket: pre + "all", p_in: msg.usage.input_tokens, p_out: msg.usage.output_tokens })
      .catch((e) => console.error("tokens", e));
    if (msg.stop_reason === "refusal") return reply({ ok: false, reason: "declined" }, origin);
    if (msg.stop_reason === "max_tokens") return reply({ ok: false, reason: "too_long" }, origin);
    let out = "";
    for (const b of msg.content) if (b.type === "text") out += b.text;
    const result = JSON.parse(out);
    return reply({ ok: true, model: msg.model, result }, origin);
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) {
      console.error("key rejected");
      return reply({ ok: false, reason: "key_rejected" }, origin);
    }
    if (e instanceof Anthropic.RateLimitError) return reply({ ok: false, reason: "busy" }, origin);
    if (e instanceof Anthropic.APIError) {
      console.error("anthropic", e.status, e.message);
      return reply({ ok: false, reason: e.status === 400 && /credit/i.test(e.message) ? "no_credit" : "ai_error" }, origin);
    }
    console.error("organise", e);
    return reply({ ok: false, reason: "ai_error" }, origin);
  }
});
