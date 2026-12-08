// Wallet (Kevin 2026-12-08): every login has arcade coins (a go on a non-card game costs 2) and poker chips (the balance
// card and casino games play with). Kept in KV as "wallet:<user>" -> { coins, chips }. A new user starts with START.
// Kevin: NO automatic top-ups; balances only change by playing or when he adjusts them (admin API below).
//   GET  /api/wallet                       -> { coins, chips }
//   POST /api/wallet { coins: -2 }          -> spend / win (never below 0)
//   GET  /api/admin/wallet  (Bearer setup token) -> every user's balance
//   POST /api/admin/wallet  { users: ["kevin"] | "all", coins?, chips?, add? } -> set (or add to, with add: true) balances
export const START = { coins: 50, chips: 2000 };
const MAX = { coins: 1e6, chips: 1e9 };

const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const clean = (w) => ({ coins: Math.max(0, Math.trunc(w.coins)), chips: Math.max(0, Math.trunc(w.chips)) });

async function load(env, user) {
  const w = JSON.parse((await env.USERS.get("wallet:" + user)) || "null");
  return w ? clean(w) : { ...START };
}
const save = (env, user, w) => env.USERS.put("wallet:" + user, JSON.stringify(clean(w)));

export async function apiWallet(req, env, user) {
  const w = await load(env, user);
  if (req.method === "GET") return json({ ok: true, user, ...w });
  if (req.method !== "POST") return json({ ok: false }, 405);
  let body = {};
  try { body = await req.json(); } catch { /* empty */ }
  for (const k of ["coins", "chips"]) {
    const n = Math.trunc(Number(body[k]) || 0);
    if (!n) continue;
    if (w[k] + n < 0) return json({ ok: false, error: k === "coins" ? "Not enough arcade coins." : "Not enough poker chips.", ...w }, 409);
    w[k] = Math.min(MAX[k], w[k] + n);
  }
  await save(env, user, w);
  return json({ ok: true, user, ...w });
}

async function allUsers(env) {
  const users = [];
  let cursor;
  do {
    const l = await env.USERS.list({ prefix: "user:", cursor });
    for (const k of l.keys) users.push(k.name.slice(5));
    cursor = l.list_complete ? null : l.cursor;
  } while (cursor);
  return users;
}

export async function adminWallet(req, env) {
  if (req.method === "GET") {
    const users = await allUsers(env);
    const out = {};
    for (const u of users) out[u] = await load(env, u);
    return json({ ok: true, start: START, wallets: out });
  }
  if (req.method !== "POST") return json({ ok: false }, 405);
  let body = {};
  try { body = await req.json(); } catch { /* empty */ }
  const known = await allUsers(env);
  const list = body.users === "all" ? known : [].concat(body.users || body.user || []).map((u) => String(u).toLowerCase());
  const missing = list.filter((u) => !known.includes(u));
  if (!list.length || missing.length) return json({ ok: false, error: missing.length ? "Unknown users: " + missing.join(", ") : "Name some users." }, 400);
  const out = {};
  for (const u of list) {
    const w = await load(env, u);
    for (const k of ["coins", "chips"]) {
      if (body[k] === undefined) continue;
      const n = Math.trunc(Number(body[k]) || 0);
      w[k] = Math.min(MAX[k], Math.max(0, body.add ? w[k] + n : n));
    }
    await save(env, u, w);
    out[u] = w;
  }
  return json({ ok: true, wallets: out });
}
