import { BRAND } from "./brand.js";
import { GAMES } from "./games/index.js";
import { h, getBest, getPref, setPref } from "./lib/util.js";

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
    h("div", { class: "section-label" }, "Pick a game"),
    h("div", { class: "grid" }, GAMES.map(card)));
}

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
