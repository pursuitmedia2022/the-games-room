// Settings > Who's on (Kevin 2026-12-26): who is online now, what they're playing and when everybody was last on. The tab only
// shows on the owner's login, and the server refuses everybody else (worker/presence.js). Looks again every 20 seconds.
import { h } from "./util.js";
import { GAMES } from "../games/index.js";

const EVERY = 20e3;
const title = (u) => u.charAt(0).toUpperCase() + u.slice(1);
const gameName = (id) => (GAMES.find((g) => g.id === id) || {}).name || "";

/** "Just now", "12 min ago", "Today, 3:12 pm", "Yesterday, 9:05 pm", "24 Dec, 7:40 pm" */
export function when(at, now = Date.now()) {
  const min = Math.floor((now - at) / 60e3);
  if (min < 1) return "Just now";
  if (min < 60) return `${min} min ago`;
  const d = new Date(at), n = new Date(now), t = d.toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit" });
  const days = Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5);
  if (days < 2) return `${days ? "Yesterday" : "Today"}, ${t}`;
  return d.toLocaleDateString("en-AU", { day: "numeric", month: "short", ...(d.getFullYear() !== n.getFullYear() ? { year: "numeric" } : {}) }) + `, ${t}`;
}
const doing = (s) => {
  const g = gameName(s.game);
  const what = s.phone ? (g ? `Playing ${g} on a phone` : "On a phone, waiting for a game") : g ? `Playing ${g}` : "Looking at the menus";
  return s.idle ? (g ? `Left open on ${g}` : "Left open on the menus") : what;
};

export function whosOnTab() {
  const live = h("div", { class: "wo-now", role: "status" }), rest = h("div", { class: "wo-rest" });
  const list = h("div", { class: "set-list wo" }, h("h3", {}, "On now"), live, h("h3", { class: "wo-h2" }, "Last on"), rest,
    h("p", { class: "set-note" }, "Counted since 26 December 2026. Guests who join from a phone without logging in aren't listed."));
  const row = (cls, name, sub) => h("div", { class: "set-row static " + cls }, h("span", {}, name, h("small", {}, sub)));
  let users = null, timer = 0;

  function paint(d) {
    const by = new Map();
    for (const s of d.screens) by.set(s.user, [...(by.get(s.user) || []), s]);
    const name = (u) => title(u) + (u === d.me ? " (you)" : "");
    // Somebody really there comes before a page left open; you come last.
    const on = [...by].map(([u, ss]) => ({ u, ss: ss.sort((a, b) => a.idle - b.idle), idle: ss.every((s) => s.idle) }))
      .sort((a, b) => (a.u === d.me) - (b.u === d.me) || a.idle - b.idle || a.u.localeCompare(b.u));
    live.replaceChildren(...on.map((x) => row(x.idle ? "wo-idle" : "wo-on", name(x.u), [...new Set(x.ss.map(doing))].join(" · "))),
      ...(on.some((x) => x.u !== d.me) ? [] : [h("p", { class: "wo-none" }, "Nobody else is on right now.")]));
    const seen = new Map(d.seen.map((s) => [s.user, s.at]));
    const off = [...new Set([...seen.keys(), ...(users || [])])].filter((u) => !by.has(u))
      .sort((a, b) => (seen.get(b) || 0) - (seen.get(a) || 0) || a.localeCompare(b));
    rest.replaceChildren(...off.map((u) => row(seen.has(u) ? "" : "wo-never", name(u), seen.has(u) ? when(seen.get(u), d.now) : "Not yet")));
  }
  async function look() {
    try {
      const r = await fetch("/api/whoson" + (users ? "" : "?all=1"), { credentials: "same-origin" });
      const d = await r.json();
      if (!d.ok) throw 0;
      if (d.users) users = d.users;
      paint(d);
    } catch { if (!users) live.replaceChildren(h("p", { class: "wo-none" }, "Couldn't check just now. Trying again.")); }
  }
  look();
  timer = setInterval(() => { if (!list.isConnected) return clearInterval(timer); if (!document.hidden) look(); }, EVERY);
  return list;
}
