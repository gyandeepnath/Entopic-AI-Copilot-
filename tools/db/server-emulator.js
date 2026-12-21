/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC'S SERVER, ON THIS COMPUTER                               */
/*                                                                  */
/* A stand-in for the Supabase project that runs every request      */
/* against a REAL PostgreSQL holding the REAL migrations, as the    */
/* role and user the request came from, so row-level security, the  */
/* switches and the owner's rules are the ones that will run live.  */
/* Only the HTTP layer is imitated: the part of PostgREST, Auth and */
/* Storage that js/cloud-*.js uses. Files are kept in memory;       */
/* whether a file may be stored, read or removed is asked of        */
/* storage.objects, as the real Storage service does.               */
/*                                                                  */
/* Used by tools/db/backup-restore.js and tools/e2e/backups.js.     */
/* Made-up patients only.                                           */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "..", "..");

function run(db, sql) {
  try {
    return { ok: true, out: execFileSync("psql", ["-X", "-q", "-tA", "-v", "ON_ERROR_STOP=1", "-v", "VERBOSITY=verbose", "-d", db, "-f", "-"],
      { input: sql, encoding: "utf8", stdio: ["pipe", "pipe", "pipe"], maxBuffer: 256 * 1048576 }).trim() };
  } catch (e) { return { ok: false, out: String(e.stderr || e.message || "").trim() }; }
}
const reachable = () => run("postgres", "select 1").ok;

/* Any text as an SQL literal that nothing inside it can end. */
let tagN = 0;
function lit(s) {
  s = String(s);
  let t;
  do { t = "$q" + (++tagN) + "$"; } while (s.indexOf(t) >= 0);
  return t + s + t;
}
const name = (s) => { if (!/^[a-z_][a-z0-9_]*$/.test(s)) throw new Error("odd name: " + s); return '"' + s + '"'; };

function start(dbName) {
  const DB = dbName || "entopic_emulator";
  run("postgres", `drop database if exists ${DB};`);
  let r = run("postgres", `create database ${DB};`);
  if (!r.ok) throw new Error(r.out);
  const files = [path.join(__dirname, "supabase-shim.sql")].concat(
    fs.readdirSync(path.join(ROOT, "db", "migrations")).filter((f) => f.endsWith(".sql")).sort().map((f) => path.join(ROOT, "db", "migrations", f)));
  for (const f of files) { r = run(DB, fs.readFileSync(f, "utf8")); if (!r.ok) throw new Error(path.basename(f) + ": " + r.out); }

  const bytes = new Map();                 /* "bucket/path" -> Buffer */
  const log = [];                          /* what each request was, for counting */
  const state = { down: false };

  /* As the signed-in user the token names, or as a visitor. */
  function as(user, sql) {
    return run(DB, "begin;\n" + (user ? `set local role authenticated; select set_config('request.jwt.claim.sub', ${lit(user)}, true) \\g /dev/null\n` : "set local role anon;\n") + sql + "\ncommit;");
  }
  function answer(r, okStatus) {
    if (r.ok) return { status: okStatus || 200, type: "application/json", body: r.out || "null" };
    const m = /ERROR:\s+(\w{5}):\s+(.*)/.exec(r.out) || [null, "XX000", r.out];
    return { status: m[1] === "42501" ? 403 : m[1] === "42P01" || m[1] === "42883" ? 404 : m[1] === "23505" ? 409 : 400, type: "application/json", body: JSON.stringify({ code: m[1], message: m[2] }) };
  }
  const denied = (msg) => ({ status: 400, type: "application/json", body: JSON.stringify({ statusCode: "403", message: msg || "new row violates row-level security policy" }) });

  function where(q) {
    const out = [];
    q.forEach((v, k) => {
      if (["select", "order", "limit", "on_conflict", "offset"].includes(k)) return;
      const m = /^(eq|gt|gte|lt|lte|in|is)\.(.*)$/s.exec(v);
      if (!m) throw new Error("filter not imitated: " + k + "=" + v);
      const op = { eq: "=", gt: ">", gte: ">=", lt: "<", lte: "<=" }[m[1]];
      out.push(op ? `${name(k)} ${op} ${lit(m[2])}` : m[1] === "is" ? `${name(k)} is ${m[2] === "null" ? "null" : m[2] === "true"}`
        : `${name(k)}::text in (${m[2].replace(/^\(|\)$/g, "").split(",").map(lit).join(",")})`);
    });
    return out.length ? " where " + out.join(" and ") : "";
  }
  const cols = (q) => (q.get("select") || "*") === "*" ? "*" : q.get("select").split(",").map((c) => name(c.trim())).join(",");

  function rest(method, table, q, body, user, prefer) {
    if (method === "GET") {
      const order = (q.get("order") || "").split(",").filter(Boolean).map((o) => { const [c, d] = o.split("."); return name(c) + (d === "desc" ? " desc" : " asc"); }).join(",");
      return answer(as(user, `select coalesce(json_agg(t), '[]') from (select ${cols(q)} from public.${name(table)}${where(q)}${order ? " order by " + order : ""}${q.get("limit") ? " limit " + Number(q.get("limit")) : ""}) t;`));
    }
    if (method === "DELETE") return answer(as(user, `delete from public.${name(table)}${where(q)};`), 204);
    if (method !== "POST") return { status: 405, type: "text/plain", body: "" };
    const rows = Array.isArray(body) ? body : [body];
    const keys = Array.from(new Set(rows.flatMap((r) => Object.keys(r)))), list = keys.map(name).join(",");
    const conflict = /merge-duplicates/.test(prefer) && q.get("on_conflict");
    const upd = keys.filter((k) => k !== conflict).map((k) => `${name(k)}=excluded.${name(k)}`).join(",");
    const back = /return=representation/.test(prefer);
    const ins = `insert into public.${name(table)} (${list}) select ${list} from json_populate_recordset(null::public.${name(table)}, ${lit(JSON.stringify(rows))}::json)` +
      (conflict ? ` on conflict (${name(conflict)}) do ${upd ? "update set " + upd : "nothing"}` : "");
    return answer(as(user, back ? `with t as (${ins} returning ${cols(q)}) select coalesce(json_agg(t), '[]') from t;` : ins + ";"), 201);
  }
  function rpc(fn, body, user) {
    const args = Object.keys(body || {}).map((k) => { const v = body[k]; return `${name(k)} => ${v === null ? "null" : typeof v === "object" ? lit(JSON.stringify(v)) + "::jsonb" : typeof v === "number" || typeof v === "boolean" ? v : lit(v)}`; });
    return answer(as(user, `select to_json(public.${name(fn)}(${args.join(", ")}));`));
  }

  function storage(method, p, body, raw, user) {
    let m;
    if (method === "POST" && (m = /^object\/list\/([a-z-]+)$/.exec(p))) {
      const pre = String(body.prefix || "").replace(/\/?$/, "/");
      return answer(as(user, `select coalesce(json_agg(t), '[]') from (select substr(name, ${pre.length + 1}) as name from storage.objects where bucket_id = ${lit(m[1])} and starts_with(name, ${lit(pre)}) order by name limit ${Number(body.limit) || 100} offset ${Number(body.offset) || 0}) t;`));
    }
    if (method === "POST" && (m = /^object\/([a-z-]+)\/(.+)$/.exec(p))) {
      const file = decodeURIComponent(m[2]);
      if (!raw || !raw.length || raw.length > 52428800) return denied("The object exceeded the maximum allowed size");
      const r = as(user, `insert into storage.objects (bucket_id, name, owner_id, metadata) values (${lit(m[1])}, ${lit(file)}, ${user ? lit(user) : "null"}, json_build_object('size', ${raw.length}));`);
      if (!r.ok) return /23505/.test(r.out) ? { status: 400, type: "application/json", body: JSON.stringify({ statusCode: "409", error: "Duplicate", message: "The resource already exists" }) } : denied();
      bytes.set(m[1] + "/" + file, Buffer.from(raw));
      return { status: 200, type: "application/json", body: JSON.stringify({ Key: m[1] + "/" + file }) };
    }
    if (method === "GET" && (m = /^object\/authenticated\/([a-z-]+)\/(.+)$/.exec(p))) {
      const file = decodeURIComponent(m[2]);
      const seen = as(user, `select count(*) from storage.objects where bucket_id = ${lit(m[1])} and name = ${lit(file)};`);
      if (!seen.ok || seen.out !== "1") return { status: 400, type: "application/json", body: JSON.stringify({ statusCode: "404", message: "Object not found" }) };
      return { status: 200, type: "application/octet-stream", body: bytes.get(m[1] + "/" + file) };
    }
    if (method === "DELETE" && (m = /^object\/([a-z-]+)$/.exec(p))) {
      const r = as(user, `with d as (delete from storage.objects where bucket_id = ${lit(m[1])} and name in (${body.prefixes.map(lit).join(",")}) returning name) select coalesce(json_agg(d), '[]') from d;`);
      if (r.ok) JSON.parse(r.out).forEach((o) => bytes.delete(m[1] + "/" + o.name));
      return answer(r);
    }
    return { status: 404, type: "application/json", body: '{"message":"not imitated"}' };
  }

  /* req: { method, url, headers (lower-case), body (string or Buffer) } */
  function handle(req) {
    if (state.down) return null;                         /* the caller fails the request, as offline */
    const u = new URL(req.url), q = u.searchParams, raw = req.body == null ? null : Buffer.from(req.body);
    const h = req.headers || {}, tok = /^Bearer user:([0-9a-f-]{36})$/.exec(h.authorization || ""), user = tok ? tok[1] : null;
    let body = null;
    if (raw && /json/.test(h["content-type"] || "")) { try { body = JSON.parse(raw.toString("utf8")); } catch (e) { return { status: 400, type: "application/json", body: '{"message":"bad json"}' }; } }
    let m, out;
    if ((m = /^\/rest\/v1\/rpc\/([a-z0-9_]+)$/.exec(u.pathname))) out = rpc(m[1], body, user);
    else if ((m = /^\/rest\/v1\/([a-z0-9_]+)$/.exec(u.pathname))) out = rest(req.method, m[1], q, body, user, h.prefer || "");
    else if ((m = /^\/storage\/v1\/(.+)$/.exec(u.pathname))) out = storage(req.method, m[1], body, raw, user);
    else if (u.pathname === "/auth/v1/settings") out = { status: 200, type: "application/json", body: '{"external":{"google":false}}' };
    else if (u.pathname === "/auth/v1/logout") out = { status: 204, type: "application/json", body: "" };
    else out = { status: 404, type: "application/json", body: '{"message":"not imitated"}' };
    log.push({ method: req.method, path: u.pathname, status: out.status, sent: raw ? raw.length : 0, got: out.body ? out.body.length : 0 });
    return out;
  }

  /* A fetch() for one Node device. */
  const fetchFor = () => async (url, init) => {
    init = init || {};
    const headers = {};
    Object.keys(init.headers || {}).forEach((k) => { headers[k.toLowerCase()] = init.headers[k]; });
    let b = init.body;
    if (b && typeof b.arrayBuffer === "function") b = Buffer.from(await b.arrayBuffer());
    const r = handle({ method: init.method || "GET", url: String(url), headers, body: b });
    if (!r) throw new TypeError("fetch failed (offline)");
    return new Response(r.status === 204 ? null : r.body, { status: r.status, headers: { "content-type": r.type } });
  };

  /* The same over HTTPS, for a real browser: tools/e2e/backups.js points the
     server's own name at this port, so the app, its address and its security
     policy are exactly the live ones. */
  function listen() {
    const dir = fs.mkdtempSync(path.join(require("node:os").tmpdir(), "entopic-emu-"));
    execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "2", "-subj", "/CN=entopic-emulator", "-keyout", path.join(dir, "k.pem"), "-out", path.join(dir, "c.pem")], { stdio: "ignore" });
    const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*, authorization, apikey, content-type, prefer", "access-control-allow-methods": "GET,POST,PATCH,DELETE,OPTIONS" };
    const srv = require("node:https").createServer({ key: fs.readFileSync(path.join(dir, "k.pem")), cert: fs.readFileSync(path.join(dir, "c.pem")) }, (q, res) => {
      const parts = [];
      q.on("data", (d) => parts.push(d));
      q.on("end", () => {
        if (q.method === "OPTIONS") { res.writeHead(204, cors); res.end(); return; }
        const r = handle({ method: q.method, url: "https://" + q.headers.host + q.url, headers: q.headers, body: parts.length ? Buffer.concat(parts) : null });
        if (!r) { q.socket.destroy(); return; }
        res.writeHead(r.status, Object.assign({ "content-type": r.type }, cors));
        res.end(r.body || "");
      });
    });
    return new Promise((ok) => srv.listen(0, "127.0.0.1", () => ok({ port: srv.address().port, close: () => srv.close() })));
  }

  return { handle, fetchFor, listen, bytes, log, state, sql: (s) => run(DB, s), as, stop: () => run("postgres", `drop database if exists ${DB};`) };
}

module.exports = { start, reachable, lit };
