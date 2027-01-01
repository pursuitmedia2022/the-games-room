// Membership and the Cashier (Kevin 2026-12-26: "simple $3.99/month subscription fee, maybe give first hour free", no casino
// games, no coins or chips; look = "A + C: window and black card"). Only the host pays; phones that join a room are free.
//
// THE SWITCH: nothing here shows to anybody until SWITCH says so. on: everyone. testers: only these logins (they pay with
// pretend money until a Stripe key is set). REAL_PAYMENTS must also be true before a live Stripe key is ever used.
// Local tests turn it on with --var MEMBERSHIP:on --var PRETEND_PAY:on (npm run dev:cashier).
//
// Each login has a Member Durable Object: { used (free seconds played), last, plan, until, ends, since, mode, card,
// customer, sub, gift, receipts, checkout }. A DO, not KV, because the minutes are written often and must not be lost.
//
//   GET  /api/cashier                     -> status (also with ?k=<pay link>, for a phone that isn't signed in)
//   POST /api/play { sec }                -> adds play time to the free hour (never more than really passed)
//   POST /api/cashier/link                -> { k } for the QR code on the TV: lets a phone pay for this login, nothing else
//   POST /api/cashier/pay { plan, k? }    -> { url } Stripe's payment page, or { pretend: true }
//   POST /api/cashier/pretend { plan, k? }-> pretend payment (only while the pay mode is "pretend")
//   POST /api/cashier/confirm { session, k? } -> back from Stripe: read the result straight away
//   POST /api/cashier/cancel | resume | plan { plan }     GET /api/cashier/receipts     (signed in only)
//   POST /api/stripe/webhook              -> Stripe tells us about renewals, failed cards and cancellations
//   GET|POST /api/admin/membership        -> look at / give free memberships { users: [..], gift: true|false, used? }
// Secrets for real use (Cloudflare dashboard, never in the repo): STRIPE_SECRET, STRIPE_WEBHOOK_SECRET.
import { DurableObject } from "cloudflare:workers";
import { blank, gameDone } from "../site/js/data/trophyrules.js";

const SWITCH = { on: false, testers: ["kevin"] };
const REAL_PAYMENTS = false;
// Whether membership also puts the casino games away. Kevin hasn't settled it (2026-12-26), so they stay.
const HIDE_CASINO = false;

export const FREE_SECONDS = 3600;
// Kevin 2026-12-28: "Everyone needs another free hour added to their accounts". One extra hour, once, for every login that
// existed when he asked (the copied logins have no created date, so they count as old). Later sign-ups get the usual hour.
// Kevin 2027-01-01: "Reset everyones timers to 2 hours please": the date moved up to then, and time played before it no longer counts.
const RESET_AT = "2027-01-01T13:15:05Z"; // local tests: --var RESET_AT:<time>
const EXTRA_SECONDS = 3600, EXTRA_BEFORE = "2027-01-01T13:15:05Z"; // local tests: --var EXTRA_BEFORE:2100-01-01
async function freeSeconds(env, H, user) {
  const rec = await H.getUser(env, user);
  return FREE_SECONDS + (rec && Date.parse(rec.created || 0) < Date.parse(env.EXTRA_BEFORE || EXTRA_BEFORE) ? EXTRA_SECONDS : 0);
}
const PLANS = {
  monthly: { cents: 399, every: "month", label: "Monthly" },
  yearly: { cents: 2999, every: "year", label: "Yearly" },
};
const CURRENCY = "aud";
const LINK_TTL = 30 * 60e3; // the QR code on the TV
const GRACE = 3 * 864e5; // a renewal can be a few days late (failed card retries) before play stops

const dollars = (c) => "$" + (c / 100).toFixed(2);
const isPlan = (p) => Object.hasOwn(PLANS, p);
const stub = (env, user) => env.MEMBERS.get(env.MEMBERS.idFromName(user));
async function readBody(req) { try { return (await req.json()) || {}; } catch { return {}; } }
function addPeriod(from, plan) {
  const d = new Date(from), day = d.getUTCDate();
  if (plan === "yearly") d.setUTCFullYear(d.getUTCFullYear() + 1); else d.setUTCMonth(d.getUTCMonth() + 1);
  if (d.getUTCDate() !== day) d.setUTCDate(0); // 31 January + a month = the end of February
  return d.getTime();
}

const isTester = (user) => SWITCH.testers.includes(user);
const isOn = (env, user) => !!env.MEMBERS && (SWITCH.on || env.MEMBERSHIP === "on" || isTester(user));
/** "live", "test" or "" (no Stripe key we may use). */
function stripeKey(env) {
  const kind = /^(sk|rk)_(test|live)_/.exec(env.STRIPE_SECRET || "")?.[2] || "";
  return kind === "live" && !REAL_PAYMENTS ? "" : kind;
}
function payMode(env, user) {
  const key = stripeKey(env);
  // Anybody can "pay" a Stripe test key with the 4242 card, so only testers ever get to.
  if (key === "live" || (key === "test" && (isTester(user) || env.MEMBERSHIP === "on"))) return "stripe";
  return env.PRETEND_PAY === "on" || isTester(user) ? "pretend" : "none";
}

/* ---------------- one per login ---------------- */
export class Member extends DurableObject {
  async get() {
    const m = (await this.ctx.storage.get("m")) || { used: 0 };
    return m.last && m.last < Date.parse(this.env.RESET_AT || RESET_AT) ? { ...m, used: 0 } : m;
  }
  async patch(p) { const m = { ...(await this.get()), ...p }; await this.ctx.storage.put("m", m); return m; }
  async play(sec, total) {
    const m = await this.get(), now = Date.now();
    // Two screens at once, or a made-up number, can't use the hour faster than the clock on the wall.
    const passed = m.last ? (now - m.last) / 1000 + 2 : 90;
    const add = Math.max(0, Math.min(Number(sec) || 0, 90, passed));
    return this.patch({ used: Math.min(total, Math.round(m.used + add)), last: now });
  }
  // The vault (worker/trophies.js).
  async trophies() { return (await this.ctx.storage.get("trophies")) || blank(); }
  async gameDone(r) { const t = await this.trophies(), fresh = gameDone(t, r, Date.now()); await this.ctx.storage.put("trophies", t); return { won: t.won, games: t.games, fresh }; }
  async wipe() { await this.ctx.storage.deleteAll(); }
}

// Stripe's test and live sides don't know each other's customers, so what one of them wrote is nothing to the other.
const STRIPE_BLANK = { mode: "", sub: "", customer: "", checkout: "", plan: "", until: 0, ends: false, late: false, card: "", since: 0 };
const otherSide = (env, m) => m.mode === "stripe" && !!m.live !== (stripeKey(env) === "live");
async function record(env, user) { const m = await stub(env, user).get(); return otherSide(env, m) ? { ...m, ...STRIPE_BLANK } : m; }
const isMember = (m, mode) => !!m.gift || (!!m.plan && m.mode === mode && m.until + (m.ends || mode === "pretend" ? 0 : GRACE) > Date.now());

/* ---------------- Stripe ---------------- */
const STRIPE_VERSION = "2026-12-16.endive"; // pinned, so a change of the account's own version can't alter the answers we read
async function stripe(env, path, form, method = form ? "POST" : "GET") {
  const r = await fetch((env.STRIPE_API || "https://api.stripe.com") + "/v1/" + path, {
    method, headers: { authorization: "Bearer " + env.STRIPE_SECRET, "stripe-version": STRIPE_VERSION, ...(form ? { "content-type": "application/x-www-form-urlencoded" } : {}) },
    body: form ? new URLSearchParams(form) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error?.message || "Stripe said no");
  return j;
}
const LIVE_SUB = new Set(["active", "trialing", "past_due"]);
/** Copy a Stripe subscription onto the login it was bought for. Always read fresh from Stripe, so late or repeated messages do no harm. */
async function syncSub(env, H, subId) {
  const s = await stripe(env, "subscriptions/" + encodeURIComponent(subId) + "?expand[]=default_payment_method");
  const user = s.metadata?.user;
  const rec = user && (await H.getUser(env, user));
  if (!rec || (s.metadata.created || "") !== (rec.created || "")) return null; // the account was deleted (or its name reused) since
  const m = await record(env, user);
  const live = LIVE_SUB.has(s.status);
  if (m.sub && m.sub !== s.id && !live) return m; // an old subscription ending says nothing about the current one
  const item = s.items?.data?.[0] || {}, c = s.default_payment_method?.card;
  const until = 1000 * (item.current_period_end || s.current_period_end || 0);
  return stub(env, user).patch({
    mode: "stripe", live: !!s.livemode, sub: s.id, customer: typeof s.customer === "string" ? s.customer : s.customer?.id,
    plan: item.price?.recurring?.interval === "year" ? "yearly" : "monthly",
    until: live ? until : 0, ends: !!(s.cancel_at_period_end || s.cancel_at), since: m.since || 1000 * (s.start_date || s.created || 0),
    late: s.status === "past_due", card: c ? `${c.brand[0].toUpperCase()}${c.brand.slice(1)} ending ${c.last4}` : m.card || "",
  });
}
async function webhook(req, env, H) {
  if (!env.STRIPE_WEBHOOK_SECRET || !stripeKey(env)) return H.json({ ok: false }, 404);
  const raw = await req.text();
  const parts = (req.headers.get("stripe-signature") || "").split(",").map((x) => x.trim().split("="));
  const t = parts.find(([k]) => k === "t")?.[1], sigs = parts.filter(([k]) => k === "v1").map(([, v]) => v);
  const key = await crypto.subtle.importKey("raw", H.enc.encode(env.STRIPE_WEBHOOK_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const want = [...new Uint8Array(await crypto.subtle.sign("HMAC", key, H.enc.encode(`${t}.${raw}`)))].map((b) => b.toString(16).padStart(2, "0")).join("");
  if (!t || Math.abs(Date.now() / 1000 - Number(t)) > 300 || !sigs.some((s) => H.safeEq(s, want))) return H.json({ ok: false }, 400);
  const ev = JSON.parse(raw), o = ev.data?.object || {};
  const id = o.object === "subscription" ? o.id : o.subscription || o.parent?.subscription_details?.subscription;
  if (id && /^(customer\.subscription|checkout\.session\.completed|invoice\.)/.test(ev.type || "")) await syncSub(env, H, typeof id === "string" ? id : id.id);
  return H.json({ ok: true });
}
async function checkout(env, H, url, user, plan, k) {
  const rec = await H.getUser(env, user), m = await record(env, user), p = PLANS[plan];
  // (A pretend or other-side membership is wiped below: it must not turn into a paid one.)
  // One open payment page at a time, so nobody pays twice from two screens.
  if (m.checkout) await stripe(env, `checkout/sessions/${m.checkout}/expire`, {}).catch(() => {});
  const back = url.origin + "/cashier?" + (k ? "k=" + encodeURIComponent(k) + "&" : "");
  const f = {
    mode: "subscription", client_reference_id: user,
    "line_items[0][quantity]": "1", "line_items[0][price_data][currency]": CURRENCY, "line_items[0][price_data][unit_amount]": String(p.cents),
    "line_items[0][price_data][recurring][interval]": p.every, "line_items[0][price_data][product_data][name]": "The Games Room membership",
    "subscription_data[metadata][user]": user, "subscription_data[metadata][created]": rec.created || "",
    success_url: back + "session={CHECKOUT_SESSION_ID}", cancel_url: back + "plan=" + plan,
  };
  if (m.customer) f.customer = m.customer; else if (rec.email) f.customer_email = rec.email;
  const s = await stripe(env, "checkout/sessions", f);
  await stub(env, user).patch({ ...(m.mode === "stripe" ? m : STRIPE_BLANK), mode: "stripe", live: stripeKey(env) === "live", checkout: s.id });
  return s.url;
}

/* ---------------- the QR code's pay link: <login>.<ends>.<signature> ---------------- */
async function linkSig(env, H, head) { return H.b64u(await crypto.subtle.sign("HMAC", await H.hmacKey(env), H.enc.encode("pay." + head))).slice(0, 22); }
async function makeLink(env, H, user) {
  const head = H.b64u(H.enc.encode(user)) + "." + Math.floor((Date.now() + LINK_TTL) / 1000).toString(36);
  return head + "." + (await linkSig(env, H, head));
}
async function readLink(env, H, k) {
  const [u, exp, sig] = String(k || "").split(".");
  if (!u || !exp || !sig || !H.safeEq(sig, await linkSig(env, H, u + "." + exp)) || parseInt(exp, 36) * 1000 < Date.now()) return "";
  const user = H.dec.decode(H.unb64u(u));
  return (await H.getUser(env, user)) ? user : "";
}

/* ---------------- what the page needs to know ---------------- */
async function status(env, H, user, viaLink = false) {
  const on = isOn(env, user);
  if (!on) return { ok: true, on: false };
  const mode = payMode(env, user);
  let m = await record(env, user);
  // A renewal we never heard about: ask Stripe once the paid time has run out.
  if (mode === "stripe" && m.sub && m.until && m.until < Date.now() && !(m.asked > Date.now() - 36e5)) {
    await stub(env, user).patch({ asked: Date.now() });
    m = (await syncSub(env, H, m.sub).catch(() => null)) || m;
  }
  const member = isMember(m, mode), paid = member && !!m.plan && m.mode === mode;
  const prof = JSON.parse((await env.USERS.get("profile:" + user)) || "null") || {};
  const total = await freeSeconds(env, H, user);
  const out = {
    ok: true, on, casino: !(HIDE_CASINO || env.HIDE_CASINO === "on"), pay: mode, name: prof.name || H.titleCase(user), icon: prof.icon || "", color: prof.color || "", member,
    free: { total, used: m.used || 0 }, test: mode === "stripe" && stripeKey(env) === "test",
    blocked: !member && mode !== "none" && (m.used || 0) >= total, // never lock anyone out while there's no way to pay
    prices: Object.fromEntries(Object.entries(PLANS).map(([k, p]) => [k, dollars(p.cents)])),
  };
  if (member) Object.assign(out, { gift: !!m.gift && !paid, plan: paid ? m.plan : "", since: m.since || 0, until: paid ? m.until : 0, ends: paid && !!m.ends, late: paid && !!m.late });
  if (member && !viaLink) out.card = paid ? m.card || "" : "";
  return out;
}

async function pretend(env, user, plan) {
  const m = await record(env, user), now = Date.now();
  await stub(env, user).patch({ mode: "pretend", plan, since: m.since || now, until: addPeriod(now, plan), ends: false, late: false, card: "Practice card ending 4242",
    receipts: [{ at: now, amount: dollars(PLANS[plan].cents), plan }, ...(m.receipts || [])].slice(0, 24) });
}

/** Returns a Response for the routes above, or null. */
export async function membershipRoutes(req, env, url, H) {
  const p = url.pathname, post = req.method === "POST";
  if (p === "/api/stripe/webhook" && post) return webhook(req, env, H);
  if (p !== "/api/play" && p !== "/api/cashier" && !p.startsWith("/api/cashier/")) return null;
  const b = post ? await readBody(req) : {};
  const k = post ? b.k : url.searchParams.get("k");
  const open = ["/api/cashier", "/api/cashier/pay", "/api/cashier/pretend", "/api/cashier/confirm"].includes(p);
  let user = "", viaLink = false;
  if (k && open) { // a phone that scanned the TV's code pays for the TV's login, whoever the phone is signed in as
    user = await readLink(env, H, k); viaLink = true;
    if (!user) return H.json({ ok: false, expired: true, error: "That code has run out. Scan the TV again." }, 401);
  } else user = (await H.readSession(req, env, true))?.u || "";
  if (!user) return H.json({ ok: false, error: "Please log in again." }, 401);
  if (!isOn(env, user)) return H.json({ ok: true, on: false });
  const me = stub(env, user), mode = payMode(env, user);
  const fresh = async (extra = {}) => H.json({ ...(await status(env, H, user, viaLink)), ...extra });

  if (p === "/api/cashier" && !post) return fresh();
  if (p === "/api/cashier/receipts" && !post) {
    const m = await record(env, user);
    if (mode === "stripe" && m.customer) {
      const l = await stripe(env, "invoices?limit=24&customer=" + encodeURIComponent(m.customer)).catch(() => null);
      if (!l) return H.json({ ok: false, error: "Couldn't fetch your receipts. Try again." }, 502);
      return H.json({ ok: true, receipts: l.data.filter((i) => i.amount_paid > 0).map((i) => ({ at: i.created * 1000, amount: dollars(i.amount_paid), url: i.hosted_invoice_url || "" })) });
    }
    return H.json({ ok: true, receipts: mode === "pretend" && m.mode === mode ? m.receipts || [] : [] });
  }
  if (!post) return H.json({ ok: false }, 405);
  if (p === "/api/play") {
    if (!isMember(await record(env, user), mode)) await me.play(b.sec, await freeSeconds(env, H, user));
    return fresh();
  }
  if (p === "/api/cashier/link") return H.json({ ok: true, k: await makeLink(env, H, user) });

  try {
    const m = await record(env, user), paid = isMember(m, mode) && !!m.plan && m.mode === mode;
    if (p === "/api/cashier/pay" || p === "/api/cashier/pretend") {
      if (!isPlan(b.plan)) return H.json({ ok: false, error: "Pick monthly or yearly." }, 400);
      if (paid) return H.json({ ok: false, error: "You're already a member." }, 409);
      if (mode === "none") return H.json({ ok: false, error: "The Cashier isn't taking payments yet." }, 409);
      if (p === "/api/cashier/pay") return H.json(mode === "stripe" ? { ok: true, url: await checkout(env, H, url, user, b.plan, viaLink ? k : "") } : { ok: true, pretend: true });
      if (mode !== "pretend") return H.json({ ok: false }, 404);
      await pretend(env, user, b.plan);
      return fresh();
    }
    if (p === "/api/cashier/confirm") {
      if (mode !== "stripe" || !/^cs_[A-Za-z0-9_]+$/.test(b.session || "")) return H.json({ ok: false }, 400);
      const s = await stripe(env, "checkout/sessions/" + b.session);
      if (s.client_reference_id === user && s.subscription) await syncSub(env, H, typeof s.subscription === "string" ? s.subscription : s.subscription.id);
      return fresh();
    }
    if (!paid) return H.json({ ok: false, error: "There's no paid membership on this login." }, 409);
    if (p === "/api/cashier/cancel" || p === "/api/cashier/resume") {
      const ends = p.endsWith("cancel");
      if (mode === "stripe") { await stripe(env, "subscriptions/" + m.sub, { cancel_at_period_end: String(ends) }); await syncSub(env, H, m.sub); }
      else await me.patch({ ends });
      return fresh();
    }
    if (p === "/api/cashier/plan") {
      if (!isPlan(b.plan) || b.plan === m.plan) return H.json({ ok: false, error: "You're already on that plan." }, 400);
      if (mode === "stripe") { // Stripe takes off what's left of the old plan
        const s = await stripe(env, "subscriptions/" + m.sub), it = s.items.data[0], n = PLANS[b.plan];
        await stripe(env, "subscriptions/" + m.sub, { cancel_at_period_end: "false", proration_behavior: "always_invoice", payment_behavior: "error_if_incomplete",
          "items[0][id]": it.id, "items[0][price_data][currency]": CURRENCY, "items[0][price_data][product]": typeof it.price.product === "string" ? it.price.product : it.price.product.id,
          "items[0][price_data][unit_amount]": String(n.cents), "items[0][price_data][recurring][interval]": n.every });
        await syncSub(env, H, m.sub);
      } else await pretend(env, user, b.plan);
      return fresh();
    }
  } catch (e) {
    console.error("cashier", p, e.message);
    return H.json({ ok: false, error: "The payment service didn't answer. Nothing has been charged. Try again." }, 502);
  }
  return H.json({ ok: false, error: "Not found" }, 404);
}

/** Before an account is deleted: stop its payments for good, then forget its membership. Throws if Stripe can't be reached. */
export async function endMembership(env, user) {
  if (!env.MEMBERS) return;
  const m = await stub(env, user).get();
  if (m.live && m.until && otherSide(env, m)) throw new Error("a real membership can't be stopped without the live Stripe key");
  if (m.sub && m.until && stripeKey(env) && !otherSide(env, m)) await stripe(env, "subscriptions/" + m.sub, null, "DELETE");
  await stub(env, user).wipe();
}

export async function adminMembership(req, env, H, url) {
  if (req.method === "GET") {
    const u = H.normUser(url.searchParams.get("user"));
    return H.json({ ok: true, user: u, ...(await stub(env, u).get()) });
  }
  if (req.method !== "POST") return H.json({ ok: false }, 405);
  const b = await readBody(req), done = [];
  for (const raw of [].concat(b.users || [])) {
    const u = H.normUser(raw);
    if (!(await H.getUser(env, u))) return H.json({ ok: false, error: "Unknown user: " + u, done }, 400);
    const p = {};
    if (typeof b.gift === "boolean") { p.gift = b.gift; if (b.gift) p.since = (await stub(env, u).get()).since || Date.now(); }
    if (Number.isFinite(b.used)) p.used = Math.max(0, Math.min(await freeSeconds(env, H, u), Math.round(b.used)));
    await stub(env, u).patch(p);
    done.push(u);
  }
  return H.json({ ok: true, done });
}
