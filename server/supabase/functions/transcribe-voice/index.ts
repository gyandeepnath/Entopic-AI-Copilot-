// Entopic: turn a short piece of dictated audio into text with Sarvam (v1.14.0).
//
// A Supabase Edge Function on Entopic's own server. The app records the
// consultation in pieces that end at the speaker's pauses (under 30 seconds
// each) and sends each piece here; this function passes it to Sarvam's
// speech-to-text (saaras:v4), which knows English, Hindi, Bengali, Assamese
// and speech that mixes them, and returns the text. The browser's own voice
// typing stays as the fallback whenever this is not set up or fails.
//
// Nothing is stored: not the audio, not the text. Only daily call counts are
// kept (all devices, this device, a hashed network address), so a leaked
// address cannot run up the bill.
//
// Setup (the founder's step): add the secret SARVAM_API_KEY under Edge
// Functions > Secrets in the Supabase dashboard. Until then a check answers
// { ready: false } and the app uses the browser's voice typing.
//
// Optional secrets: ENTOPIC_STT_TOTAL (pieces per day, all devices, default
// 3000), ENTOPIC_STT_DEVICE (per device, 600), ENTOPIC_STT_IP (per network
// address, 1200). A piece is usually 5 to 25 seconds, so 3000 pieces is at
// most about 20 hours of speech a day.

const SARVAM_URL = "https://api.sarvam.ai/speech-to-text";
const MAX_BYTES = 2_000_000;
const LANGS = ["en-IN", "hi-IN", "bn-IN", "as-IN"];
const ALLOWED_ORIGINS = [
  "https://gyandeepnath.github.io",
  "http://localhost",
  "http://127.0.0.1",
];
// Words an eye clinic says that a general model may mishear (saaras:v4 keyterms, at most 50).
const KEYTERMS = [
  "floaters", "flashes", "photophobia", "diplopia", "double vision", "blurred vision", "watering",
  "itching", "redness", "discharge", "glaucoma", "cataract", "conjunctivitis", "retina",
  "retinal detachment", "macula", "squint", "spectacles", "contact lens", "near vision",
  "distance vision", "presbyopia", "diabetes", "hypertension", "thyroid", "metformin",
  "insulin", "amlodipine", "telmisartan", "atorvastatin", "aspirin", "timolol", "latanoprost",
  "moxifloxacin", "carboxymethylcellulose", "eye drops", "cataract surgery", "LASIK",
  "headache", "eye strain", "dry eye", "burning", "halos", "night blindness", "OD", "OS", "OU",
];

function cors(origin: string | null): Record<string, string> {
  const ok = origin && ALLOWED_ORIGINS.some((o) => origin === o || origin.startsWith(o + ":"));
  return {
    "Access-Control-Allow-Origin": ok ? origin! : ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Vary": "Origin",
  };
}
function reply(body: unknown, origin: string | null, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { ...cors(origin), "Content-Type": "application/json" } });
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
function extFor(type: string): string {
  if (/webm/.test(type)) return "webm";
  if (/ogg/.test(type)) return "ogg";
  if (/mp4|m4a|aac/.test(type)) return "m4a";
  if (/wav/.test(type)) return "wav";
  return "webm";
}

Deno.serve(async (req) => {
  const origin = req.headers.get("Origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(origin) });
  if (origin && !ALLOWED_ORIGINS.some((o) => origin === o || origin.startsWith(o + ":"))) {
    return reply({ ok: false, reason: "origin" }, origin, 403);
  }
  const key = Deno.env.get("SARVAM_API_KEY");
  const url = new URL(req.url);
  // The app asks once whether this is set up, before offering it.
  if (req.method === "GET") return reply({ ok: true, ready: !!key }, origin);
  if (req.method !== "POST") return reply({ ok: false, reason: "method" }, origin, 405);
  if (!key) return reply({ ok: false, reason: "not_set_up" }, origin);

  const type = (req.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
  if (!/^audio\/|^video\/webm$|^application\/octet-stream$/.test(type)) return reply({ ok: false, reason: "bad_request" }, origin, 400);
  const audio = new Uint8Array(await req.arrayBuffer());
  if (audio.byteLength < 800) return reply({ ok: true, text: "" }, origin);
  if (audio.byteLength > MAX_BYTES) return reply({ ok: false, reason: "too_long" }, origin, 413);

  const lang = LANGS.includes(url.searchParams.get("lang") ?? "") ? url.searchParams.get("lang")! : "unknown";
  const devRaw = url.searchParams.get("dev") ?? "";
  const device = /^[a-z0-9]{16,40}$/.test(devRaw) ? devRaw : "unknown";
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();
  try {
    const allowed = await rpc("ai_take_quota", {
      p_buckets: ["stt:all", "stt:dev:" + device, "stt:ip:" + (await sha(ip || "none"))],
      p_limits: [limit("ENTOPIC_STT_TOTAL", 3000), limit("ENTOPIC_STT_DEVICE", 600), limit("ENTOPIC_STT_IP", 1200)],
    });
    if (allowed !== true) return reply({ ok: false, reason: "daily_limit" }, origin);
  } catch (e) {
    console.error("quota", e);
    return reply({ ok: false, reason: "server" }, origin);
  }

  const form = new FormData();
  form.append("file", new Blob([audio], { type: type === "application/octet-stream" ? "audio/webm" : type }), "piece." + extFor(type));
  form.append("model", "saaras:v4");
  // Indian languages keep English medical words in English letters; English is written as said.
  form.append("mode", lang === "en-IN" ? "transcribe" : "codemix");
  form.append("language_code", lang);
  form.append("keyterms", JSON.stringify(KEYTERMS));
  try {
    const r = await fetch(SARVAM_URL, { method: "POST", headers: { "api-subscription-key": key }, body: form, signal: AbortSignal.timeout(30_000) });
    const d = await r.json().catch(() => null) as { transcript?: string; language_code?: string; error?: { code?: string } } | null;
    if (!r.ok) {
      const code = d?.error?.code ?? "";
      console.error("sarvam", r.status, code);
      const reason = r.status === 401 || r.status === 403 || /api_key|authentication/.test(code) ? "key_rejected"
        : r.status === 402 || /quota/.test(code) ? "no_credit"
        : r.status === 429 ? "busy" : "stt_error";
      return reply({ ok: false, reason }, origin);
    }
    return reply({ ok: true, text: String(d?.transcript ?? "").trim(), lang: d?.language_code ?? lang }, origin);
  } catch (e) {
    console.error("sarvam call", (e as Error).name);
    return reply({ ok: false, reason: "stt_error" }, origin);
  }
});
