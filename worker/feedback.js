// Feedback (Kevin 2026-12-07): the Feedback button in the top bar / phone menu posts here, and the Worker emails it to Kevin.
//  - POST /api/feedback { about, aboutLabel, message, page, screen } from a signed-in user (the username comes from the login cookie).
//  - Every message is kept in KV ("feedback:<time>-<rand>") first, so nothing is lost if the email can't go out.
//  - The email goes through Cloudflare Email Routing's send_email binding FEEDBACK_EMAIL (wrangler.toml), which may only
//    send to the verified destination address set there. Without the binding (local dev) the message is just stored.
//  - GET /api/admin/feedback (setup token) lists the stored messages, newest first.

export const FEEDBACK_TO = "kevin@pursuitmedia.com.au";
const FROM = { email: "feedback@thegamesroom.online", name: "The Games Room" };
const PER_HOUR = 20; // per user, to stop a stuck remote or a script flooding Kevin's inbox

const json = (obj, status = 200) => new Response(JSON.stringify(obj), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
});
const clean = (s, n) => String(s ?? "").normalize("NFC").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim().slice(0, n);

export async function apiFeedback(req, env, user) {
  if (req.method !== "POST") return json({ ok: false, error: "Method not allowed" }, 405);
  let body = {};
  try { body = await req.json(); } catch { return json({ ok: false, error: "Bad request" }, 400); }
  const message = clean(body.message, 4000);
  if (message.length < 2) return json({ ok: false, error: "Please write a message first." }, 400);
  const about = /^[a-z0-9-]{1,40}$/.test(body.about) ? body.about : "other";
  const aboutLabel = clean(body.aboutLabel, 60) || about;
  const page = clean(body.page, 200) || "/";
  const screen = clean(body.screen, 40);
  const who = user || "guest";
  const ua = clean(req.headers.get("user-agent"), 300);
  const at = Date.now();

  // Rate limit (best effort; KV is eventually consistent, which is fine here).
  if (env.USERS) {
    const rk = `fbrate:${who}:${Math.floor(at / 3600e3)}`;
    const n = Number(await env.USERS.get(rk)) || 0;
    if (n >= PER_HOUR) return json({ ok: false, error: "That's a lot of feedback in one hour. Please try again later." }, 429);
    await env.USERS.put(rk, String(n + 1), { expirationTtl: 7200 });
  }

  const rec = { at, user: who, about, aboutLabel, message, page, screen, ua, emailed: false };
  const key = `feedback:${new Date(at).toISOString()}-${crypto.randomUUID().slice(0, 8)}`;
  if (env.USERS) await env.USERS.put(key, JSON.stringify(rec));

  let emailed = false;
  if (env.FEEDBACK_EMAIL) {
    const when = new Date(at).toLocaleString("en-AU", { timeZone: "Australia/Sydney", dateStyle: "medium", timeStyle: "short" });
    const host = new URL(req.url).host;
    const text = [
      message, "",
      "----------------------------------------",
      `From:    ${who}`,
      `About:   ${aboutLabel}`,
      `Page:    https://${host}${page.startsWith("/") ? "" : "/"}${page}`,
      screen ? `Screen:  ${screen}` : null,
      `Device:  ${ua}`,
      `Sent:    ${when} (Sydney)`,
    ].filter((x) => x != null).join("\n");
    try {
      await env.FEEDBACK_EMAIL.send({
        from: FROM, to: FEEDBACK_TO,
        subject: `Games Room feedback from ${who}: ${aboutLabel}`,
        text,
      });
      emailed = true;
      if (env.USERS) await env.USERS.put(key, JSON.stringify({ ...rec, emailed }));
    } catch (e) {
      console.error("feedback email failed:", e?.message || e);
    }
  }
  return json({ ok: true, emailed });
}

export async function listFeedback(env) {
  const out = [];
  let cursor;
  do {
    const l = await env.USERS.list({ prefix: "feedback:", cursor });
    for (const k of l.keys) { const v = await env.USERS.get(k.name); if (v) out.push({ id: k.name, ...JSON.parse(v) }); }
    cursor = l.list_complete ? null : l.cursor;
  } while (cursor && out.length < 1000);
  return out.reverse();
}
