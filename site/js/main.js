import { BRAND } from "./brand.js";
import { GAMES } from "./games/index.js";
import { h, getBest, getPref, setPref } from "./lib/util.js";
import { party } from "./lib/party.js";
import { lobbyPanel, roomBadge } from "./lib/lobby.js";

const app = document.getElementById("app");

/* Branding */
document.title = BRAND.name;
const brandEl = document.getElementById("brand");
if (BRAND.logo) brandEl.append(h("img", { class: "logo", src: BRAND.logo, alt: BRAND.name }));
else brandEl.append(h("img", { class: "mark", src: BRAND.icon, alt: "" }), h("span", {}, BRAND.name));

/* Light / dark */
const applyTheme = (t) => { if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme; };
applyTheme(getPref("theme", ""));
const isLight = () => document.documentElement.dataset.theme === "light" ||
  (!document.documentElement.dataset.theme && matchMedia("(prefers-color-scheme: light)").matches);
document.getElementById("theme-toggle").addEventListener("click", () => {
  const next = isLight() ? "dark" : "light";
  applyTheme(next); setPref("theme", next);
});

function card(g) {
  const best = getBest(g.id);
  return h("a", { class: "card", href: "#/" + g.id, style: { "--c": `var(${g.color})` } },
    g.logo
      ? h("div", { class: "card-logo" },
          h("img", { src: g.logo, alt: "", loading: "lazy" }),
          h("span", { class: "tag" }, g.group === "classic" ? "Classic" : "New"))
      : h("div", { class: "card-top" },
          h("div", { class: "icon-tile", "aria-hidden": "true" }, g.emoji),
          h("span", { class: "tag" }, g.group === "classic" ? "Classic" : "New")),
    h("h3", { class: g.logo ? "sr-only" : null }, g.name),
    h("p", {}, g.blurb),
    h("div", { class: "card-foot" },
      h("span", { class: "best" }, best ? `Best ${best.best.toLocaleString()}` : "Not played yet"),
      h("span", { class: "play", "aria-hidden": "true" }, "▶")));
}

function hub() {
  document.title = BRAND.name;
  const played = GAMES.reduce((n, g) => n + ((getBest(g.id) || {}).games || 0), 0);
  const surprise = () => { location.hash = "#/" + GAMES[Math.floor(Math.random() * GAMES.length)].id; };
  app.replaceChildren(
    h("section", { class: "hero" },
      h("div", { class: "hero-glow", "aria-hidden": "true" }),
      h("p", { class: "eyebrow" }, `${GAMES.length} games · history, science, music & more`),
      h("h1", {}, BRAND.name),
      h("p", { class: "lede" }, BRAND.tagline),
      h("div", { class: "btn-row" },
        h("button", { class: "btn", onclick: surprise }, "🎲 Surprise me"),
        played ? h("span", { class: "stat" }, `${played} game${played === 1 ? "" : "s"} played on this device`) : null)),
    lobbyPanel(),
    h("div", { class: "section-label" }, "Pick a game"),
    h("div", { class: "grid" }, GAMES.map(card)));
}

roomBadge(document.getElementById("room-badge"));
// Reopen the room after a reload so phones stay connected.
if (getPref("room", "")) party.start().then(() => window.dispatchEvent(new Event("party:change"))).catch(() => setPref("room", ""));

let session = 0;
async function route() {
  const id = location.hash.replace(/^#\/?/, "");
  const game = GAMES.find((g) => g.id === id);
  const mine = ++session;
  // Tell the running game to stop its timers.
  window.dispatchEvent(new Event("gamesroom:leave"));
  if (!game) return hub();
  document.title = `${game.name} · ${BRAND.name}`;
  const mod = await game.load();
  if (mine !== session) return;
  mod.default(app, game);
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);
route();

/* Remote / arrow-key navigation: arrows move focus to the nearest control in that direction.
   Games that use ← and → themselves (Double Bill, Lie Detector) handle those keys first. */
const DIRS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
window.addEventListener("keydown", (e) => {
  const d = DIRS[e.key];
  if (!d || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
  const active = document.activeElement;
  if (active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA")) return;
  if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && document.querySelector(".versus, .answers.big .answer:not(:disabled)")) return;
  const items = [...document.querySelectorAll("a[href], button:not(:disabled)")].filter((el) => el.offsetParent !== null);
  if (!items.length) return;
  e.preventDefault();
  if (!active || !items.includes(active)) { items.find((el) => el.closest("main"))?.focus(); return; }
  const a = active.getBoundingClientRect();
  const ax = a.left + a.width / 2, ay = a.top + a.height / 2;
  let best = null, bestScore = Infinity;
  for (const el of items) {
    if (el === active) continue;
    const r = el.getBoundingClientRect();
    const dx = r.left + r.width / 2 - ax, dy = r.top + r.height / 2 - ay;
    const along = dx * d[0] + dy * d[1];
    if (along <= 4) continue;
    const across = Math.abs(dx * d[1] + dy * d[0]);
    const score = along + across * 2;
    if (score < bestScore) { bestScore = score; best = el; }
  }
  if (best) { best.focus(); best.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
});
