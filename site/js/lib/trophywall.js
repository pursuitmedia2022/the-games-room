// The vault's four sections (Kevin 2026-12-29): each has a page for every game, "with the games along the bottom and the relevant information on the screen above". Stats: eight jewels in
// arches. Challenges: four trophies a game. High scores: your own ten best. Global leaderboards: everybody's ten best, and where you stand. The games are plain logos with no boxes round them. Each trophy's name and how to win it above it inside its arch, only its outline until it is won, and the top prizes on a page of their own. Laid out on a 1920 x 1080 page; --u scales it (css/vault.css).
import { h } from "./util.js";
import { fxLogo } from "./logofx.js";
import { crackleLogo } from "./crackle.js";
import { TROPHIES } from "../data/trophies.js";
import { HUBS } from "../games/hubs.js";
import { GAMES } from "../games/index.js";
import { getStanding } from "./scores.js";
import { partName } from "./vaulthall.js";

const u = (n) => `calc(var(--u) * ${n})`, SPOTS = [0, 366, 660, 960]; // how far from the middle the logo one, two, three games along stands
/** A trophy's name, a word to a line (Kevin), and never more than two lines: "Up and" / "Away". */
const lines = (name) => { const w = name.replace(/-/g, "\u2011").split(" "), last = w.pop(); return w.length ? [w.join(" "), last] : [last]; };
const pct = (a, b) => `${b ? Math.round((100 * a) / b) : 0}%`;

/** won = the ids of the trophies this login has, games = its record in each game (data/trophyrules.js), me = its name. Returns the page and how to turn it: go(i, way), pick(slot). */
// Scores in a game's own money or measure, going by what its trophy asks for.
const MONEY = new Set(TROPHIES.filter((t) => t.score && t.how.includes("$")).map((t) => t.game));
const show = (id, n) => (n === null || n === undefined ? "–" : (MONEY.has(id) ? "$" : "") + Math.round(n).toLocaleString("en-AU") + (id === "mines-bigger" ? " m" : ""));
const nth = (n) => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
const day = (at, month = "short") => new Date(at).toLocaleDateString("en-AU", { day: "numeric", month });
/** This login's ten best, from its own record and from what the board has under its name (older than the record): the same score within ten minutes is the same game. */
const best = (g, board) => { const all = [...(g.hi || [])]; for (const x of board) if (!all.some((y) => y[0] === x[0] && Math.abs(y[1] - x[1]) < 6e5)) all.push(x); return all.sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, 10); };

export function trophyWall({ won, games }, me = "", part = "challenges", start = "") {
  const pages = [...HUBS.filter((x) => !x.adult).flatMap((x) => x.games).filter((id) => TROPHIES.some((t) => t.game === id)).map((id) => { const g = GAMES.find((x) => x.id === id); return { id, name: g.name, logo: g.logo }; }), ...(part === "challenges" ? [{ id: "top", name: "Top Prizes", logo: "/brand/the-vault.webp" }] : [])];
  const N = pages.length, wrap = (i) => (i + N) % N, view = h("div", { class: "tv-view" }), row = h("div", { class: "tv-games", role: "group", "aria-label": "Games" });
  const el = h("div", { class: "tv-wall", "data-part": part }, h("h2", { class: "tv-title" }, partName(part)), view, row);
  let at = Math.max(0, pages.findIndex((x) => x.id === start)), page = null;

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

  /** One number in a jewel, in an arch of its own with its name above (Kevin: "stat titles above the jewels", "just sitting inside the archway"). */
  const gem = (n, title, value) => { const t = String(value); return h("div", { class: "tv-one" }, h("h3", {}, h("span", {}, title.split("|").flatMap((x, i) => (i ? [h("br"), x] : [x])))), h("div", { class: `tv-gem g${n}` }, h("b", { class: t.length > 8 ? "s" : t.length > 5 ? "m" : "" }, t))); };
  const set = (cls, ...x) => h("div", { class: "tv-set " + cls }, x), row_ = (cls, ...x) => h("li", { class: cls }, x);
  const boards = new Map(), board = (id) => { if (!boards.has(id)) boards.set(id, getStanding(id, me)); return boards.get(id); };
  const INSIDE = {
    stats(id, b) {
      const g = games[id] || {}, { p = 0, w = 0, l = 0, s = 0, b: run = 0 } = g, top = best(g, b?.scores || [])[0];
      return [set("c4", gem(1, "Played", p), gem(2, "Won", w), gem(3, "Lost", l), gem(4, "Win rate", pct(w, w + l)), gem(5, "Streak", s), gem(6, "Best|streak", run), gem(7, "Best|score", show(id, top?.[0])), gem(8, "World|rank", b?.me ? nth(b.me.rank) : "–"))];
    },
    high(id, b) {
      const g = games[id] || {}, list = best(g, b?.scores || []), [top] = list, late = g.last || [...list].sort((x, y) => y[1] - x[1])[0];
      return [h("div", { class: "tv-list mine" }, h("h2", {}, "Your", h("br"), "top ten"), list.length ? h("ol", {}, list.map(([n, at], i) => row_(i ? "" : "me", h("i", {}, i + 1), h("b", {}, show(id, n)), h("span", { class: "d" }, day(at))))) : b && h("p", {}, "Nothing here yet. Play a game and your best scores go up on this wall.")),
        h("div", { class: "tv-best" }, h("h2", {}, "Your best"), h("b", {}, show(id, top?.[0])), h("small", {}, top ? day(top[1], "long") : "\u00a0"), h("img", { src: "/brand/vault/high.webp?v=2", alt: "" })),
        set("c1", gem(6, "Last|game", show(id, late?.[0])), gem(5, "Your|average", show(id, g.n ? g.sum / g.n : null)))];
    },
    global(id, b) {
      const mine = b?.me, mv = mine?.move, gap = mine ? (mine.rank === 1 ? (b.below === null ? null : mine.score - b.below) : Math.max(1, b.next - mine.score)) : b?.next ?? null;
      const move = (m) => (m === null ? h("span", { class: "tv-move new" }, "New") : h("span", { class: "tv-move " + (m > 0 ? "up" : m < 0 ? "dn" : ""), "aria-label": m ? `${m > 0 ? "Up" : "Down"} ${Math.abs(m)} this month` : "Same place as last month" }, m ? Math.abs(m) : ""));
      return [h("div", { class: "tv-list all" }, h("h2", {}, "Top ten"), b?.top.length ? h("ol", {}, b.top.map((r) => row_(mine?.rank === r.rank ? "me" : "", h("i", {}, r.rank), h("span", { class: "n" }, r.name), h("b", {}, show(id, r.score)), move(r.move)))) : b && h("p", {}, "Nobody’s on the board yet. Be the first!")),
        set("c2", gem(2, "Your|spot", mine ? nth(mine.rank) : "–"), gem(8, "This|month", !mine ? "–" : mv === null ? "New" : mv ? `${mv > 0 ? "Up" : "Down"} ${Math.abs(mv)}` : "Same"), gem(6, mine?.rank === 1 ? "Ahead|by" : mine ? `To reach|${nth(mine.rank - 1)}` : "Score|to beat", show(id, gap)), gem(3, "Players", b ? b.players : "–"))];
    },
  };
  const make = (p) => {
    if (part !== "challenges") { // drawn at once with what this login knows, and again when the board has answered
      const box = h("div", { class: "tv-row" }, INSIDE[part](p.id, null)); board(p.id).then((b) => box.replaceChildren(...INSIDE[part](p.id, b).filter(Boolean)));
      return { ...p, cols: 1, slots: [], el: h("section", { class: "tv-page", "data-page": p.id, "aria-label": p.name }, box) };
    }
    const mine = TROPHIES.filter((t) => (p.id === "top" ? t.sec === "top" : t.game === p.id)), cols = p.id === "top" ? 5 : 4;
    const slots = mine.map((t) => h("button", { type: "button", class: "tv-slot" + (won.has(t.id) ? " won" : ""), "data-id": t.id, "aria-label": `${t.name}. ${t.how}. ${won.has(t.id) ? "Won" : "Not won yet"}` }, h("div", { class: "tv-text" }, h("b", {}, lines(t.name).flatMap((x, i) => (i ? [h("br"), x] : [x]))), h("span", {}, t.how)), h("img", { src: `/brand/trophies/${t.id}.webp?v=5`, alt: "", draggable: "false" }), h("i", { class: "tv-block" })));
    return { ...p, cols, slots, el: h("section", { class: "tv-page", "data-page": p.id, "aria-label": p.name }, h("div", { class: "tv-grid", style: { "--cols": cols } }, slots)) };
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
