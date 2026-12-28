// The vault's pages (Kevin 2026-12-28): one for each game, with "trophies in the middle..... stats on left, leaderboard on right", "all the different games along the bottom"
// as plain logos with no boxes round them, each trophy's name and how to win it above it inside its arch, only its outline until it is won, and the top prizes on a page of their own. Laid out on a 1920 x 1080 page; --u scales it (css/vault.css).
import { h } from "./util.js";
import { fxLogo } from "./logofx.js";
import { crackleLogo } from "./crackle.js";
import { TROPHIES } from "../data/trophies.js";
import { HUBS } from "../games/hubs.js";
import { GAMES } from "../games/index.js";
import { getBoard } from "./scores.js";

const u = (n) => `calc(var(--u) * ${n})`, ROWS = 10, SPOTS = [0, 366, 660, 960]; // how far from the middle the logo one, two, three games along stands
/** A trophy's name, a word to a line (Kevin), and never more than two lines: "Up and" / "Away". */
const lines = (name) => { const w = name.replace(/-/g, "\u2011").split(" "), last = w.pop(); return w.length ? [w.join(" "), last] : [last]; };
const pct = (a, b) => `${b ? Math.round((100 * a) / b) : 0}%`;

/** won = the ids of the trophies this login has, games = its record in each game (data/trophyrules.js), me = its name. Returns the page and how to turn it: go(i, way), pick(slot). */
export function trophyWall({ won, games }, me = "") {
  const pages = [...HUBS.filter((x) => !x.adult).flatMap((x) => x.games).filter((id) => TROPHIES.some((t) => t.game === id)).map((id) => { const g = GAMES.find((x) => x.id === id); return { id, name: g.name, logo: g.logo }; }), { id: "top", name: "Top Prizes", logo: "/brand/the-vault.webp" }];
  const N = pages.length, wrap = (i) => (i + N) % N, view = h("div", { class: "tv-view" }), row = h("div", { class: "tv-games", role: "group", "aria-label": "Games" });
  const el = h("div", { class: "tv-wall" }, view, row);
  let at = 0, page = null;

  const logos = pages.map((p, i) => h("button", { type: "button", class: "tv-game", tabindex: "-1", "data-page": p.id, "aria-label": p.name, onclick: () => W.onlogo?.(i) }, h("img", { alt: "", draggable: "false" })));
  row.append(...logos);
  /** The chosen game's logo moves as it does on the menus (Kevin: "the logo should be dynamic"); one with no movement of its own sways, with the lobby's gleam. The still one stays until the pieces are here. */
  const move = async (b, src) => {
    if (b.querySelector(".tv-live")) return;
    const still = b.firstChild, el = h("span", { class: "tv-live lgx-lobby", "aria-hidden": "true" }); b.append(el);
    await still.decode?.().catch(() => {}); if (!el.isConnected) return;
    const own = fxLogo(src), fit = (x) => `<span class="lgx-fit"><span class="tv-fit lgx-plain${crackleLogo(src) ? "" : " sway"}" style="--r:${still.naturalWidth / still.naturalHeight || 1.6}">${x}</span></span>`;
    el.innerHTML = own || fit(crackleLogo(src) || `<img src="${src}" alt=""><span class="lgx-shine" style="-webkit-mask-image:url(${src});mask-image:url(${src})"><i></i></span>`);
    await Promise.all([...el.querySelectorAll("img")].map((x) => x.decode().catch(() => {}))); if (el.isConnected) b.classList.add("live");
  };
  const line = () => logos.forEach((b, i) => { // the logos slide along: the nearest way round
    let d = wrap(i - at); if (d > N / 2) d -= N; const a = Math.min(3, Math.abs(d)), img = b.firstChild;
    if (a < 3 && !img.src) img.src = pages[i].logo;
    b.style.transform = `translateX(${u(Math.sign(d) * SPOTS[a])}) scale(${d ? .66 : 1})`; b.style.opacity = d ? (a < 3 ? .5 : 0) : 1; b.style.visibility = a < 3 ? "" : "hidden"; b.classList.toggle("on", !d);
    if (d) { b.classList.remove("live"); b.querySelector(".tv-live")?.remove(); } else move(b, pages[i].logo);
  });

  const gem = (cls, label, n) => h("div", { class: "tv-gem " + cls }, h("b", {}, n), h("span", {}, label));
  const record = (id) => { // the record, each number in a jewel of its own on glass shelves (Kevin: "jewels on glass shelves for the 6 points with the writing in them")
    const { p = 0, w = 0, l = 0, s = 0, b = 0 } = games[id] || {}, shelf = (...x) => h("div", { class: "tv-shelf" }, x);
    return h("section", { class: "tv-panel l" }, h("h2", {}, "Your", h("br"), "record"), shelf(gem("g1", "Played", p), gem("g2", "Won", w)), shelf(gem("g3", "Lost", l), gem("g4", "Win rate", pct(w, w + l))), shelf(gem("g5", "Streak", s), gem("g6", "Best streak", b)));
  };
  const boards = new Map();
  const scores = (id) => {
    const box = h("div", { class: "tv-scores" }); let mine = false;
    if (!boards.has(id)) boards.set(id, getBoard(id));
    boards.get(id).then(({ scores: list }) => box.replaceChildren(list.length ? h("table", {}, list.slice(0, ROWS).map((r, i) => { const hit = !mine && me && r.name.trim().toLowerCase() === me.trim().toLowerCase(); if (hit) mine = true; return h("tr", { class: hit ? "me" : "" }, h("td", {}, i + 1), h("td", {}, r.name), h("td", {}, r.score.toLocaleString())); })) : h("p", {}, "Nobody’s on the board yet. Be the first!")));
    return h("section", { class: "tv-panel r" }, h("h2", {}, "High", h("br"), "scores"), box);
  };
  const make = (p) => {
    const mine = TROPHIES.filter((t) => (p.id === "top" ? t.sec === "top" : t.game === p.id)), cols = p.id === "top" ? 5 : 3;
    const slots = mine.map((t) => h("button", { type: "button", class: "tv-slot" + (won.has(t.id) ? " won" : ""), "data-id": t.id, "aria-label": `${t.name}. ${t.how}. ${won.has(t.id) ? "Won" : "Not won yet"}` }, h("div", { class: "tv-text" }, h("b", {}, lines(t.name).flatMap((x, i) => (i ? [h("br"), x] : [x]))), h("span", {}, t.how)), h("img", { src: `/brand/trophies/${t.id}.webp?v=5`, alt: "", draggable: "false" }), h("i", { class: "tv-block" })));
    return { ...p, cols, slots, el: h("section", { class: "tv-page", "data-page": p.id, "aria-label": p.name }, p.id === "top" ? null : record(p.id), h("div", { class: "tv-grid", style: { "--cols": cols } }, slots), p.id === "top" ? null : scores(p.id)) };
  };

  const W = {
    el, onlogo: null, get page() { return page; }, get at() { return at; }, pages,
    /** Turns to a page. way: 1 = the new one comes from the right, -1 = from the left, 0 = it is just there. */
    go(i, way = 0) {
      const old = page; at = wrap(i); page = make(pages[at]); view.append(page.el); line();
      if (!old) return page;
      if (!way || !page.el.animate) { old.el.remove(); return page; }
      const ease = { duration: 380, easing: "cubic-bezier(.3, 0, .15, 1)", fill: "backwards" };
      view.querySelectorAll(".tv-page.off").forEach((x) => x.remove()); old.el.classList.add("off"); old.el.inert = true;
      page.el.animate([{ transform: `translateX(${way * 34}%)`, opacity: 0 }, { transform: "none", opacity: 1 }], ease);
      old.el.animate([{ transform: "none", opacity: 1 }, { transform: `translateX(${way * -34}%)`, opacity: 0 }], ease).onfinish = () => old.el.remove();
      setTimeout(() => old.el.remove(), 600);
      return page;
    },
    /** Lights one slot, or none while the choice is down on the logos. */
    pick(b) { page.slots.forEach((x) => x.classList.toggle("sel", x === b)); row.classList.toggle("lit", !b); },
  };
  return W;
}
