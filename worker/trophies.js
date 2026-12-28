// The vault: which trophies a login has won (site/js/data/trophyrules.js decides). Kept in the login's Member Durable Object, so it goes when the account does.
//   GET  /api/trophies                 -> { ok, won: { id: when } }
//   POST /api/trophies { game, won, .. } -> a finished game: { ok, won, fresh: [ids that are new] }
const list = (x) => (Array.isArray(x) ? x.filter((v) => typeof v === "string").slice(0, 12) : []);

export async function trophyRoutes(req, env, url, H) {
  if (url.pathname !== "/api/trophies") return null;
  const user = (await H.readSession(req, env, true))?.u || "";
  if (!user) return H.json({ ok: false, error: "Please log in again." }, 401);
  if (!env.MEMBERS) return H.json({ ok: false, nologin: true });
  const me = env.MEMBERS.get(env.MEMBERS.idFromName(user));
  if (req.method === "GET") return H.json({ ok: true, won: (await me.trophies()).won });
  if (req.method !== "POST") return H.json({ ok: false }, 405);
  const b = (await req.json().catch(() => null)) || {};
  return H.json({ ok: true, ...(await me.gameDone({ game: String(b.game || ""), won: b.won === true, single: b.single === true, online: b.online === true, pct: Math.min(100, Math.max(0, Number(b.pct) || 0)), got: list(b.got), marks: list(b.marks) })) });
}
