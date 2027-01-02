// The "how to play" page before a game starts: the game's host tells everybody what's going on and how to win, and nothing begins until
// somebody presses the button, on the TV or on any phone (Kevin 2026-12-26). The words are in data/briefs.js, the looks in css/brief.css.
// Uphill Battle has its own, on the trail sign. `?nobrief` in the address skips them (the tests of the games themselves use it).
import { h } from "./util.js";
import { BRIEFS, rulesFor } from "../data/briefs.js";
import { collect, gamePlayers, isParty, phoneWait } from "./party.js";
import { curtainsOpen } from "./curtain.js";
import { navBar } from "./remote.js";
import { play } from "./fx.js";
import { stagePage, stagePics } from "./briefstage.js";

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const hostPic = (id) => `/brand/brief/${id}.webp`;
const off = () => new URLSearchParams(location.search).has("nobrief");

const say = (b) => [h("h2", { class: "br-title" }, b.title), b.say ? h("p", { class: "br-say" }, b.say) : null];
const rules = (b, solo) => rulesFor(b, solo).map(([what, how], i) => h("li", { style: { "--i": i } }, b.pics ? h("img", { class: "br-pic", src: `/brand/brief/${b.pics[i]}.webp`, alt: "", draggable: "false" }) : null, h("b", {}, what), " ", h("span", {}, how)));
export const briefHost = (id) => h("div", { class: "br-host" }, h("img", { src: hostPic(id), alt: "", draggable: "false" }), h("div", { class: "br-who" }, BRIEFS[id].who));
/** The plain card: host, joke, rules, button. The phones and upright screens show this one. */
export function briefCard(id, solo, go) {
  const b = BRIEFS[id];
  return [briefHost(id), h("div", { class: "br-card" }, say(b), h("ul", { class: "br-rules" }, rules(b, solo)), b.sign ? h("div", { class: "br-sign" }, b.sign) : null), go];
}
const talker = ([pic, name, text], i) => h("div", { class: "br-talk", style: { "--i": i } }, h("div", { class: "br-host" }, h("img", { src: `/brand/${pic}.webp`, alt: "", draggable: "false" }), h("div", { class: "br-who" }, name)), h("p", { class: "br-bub" }, text));
/** How each kind of page is put together on a wide screen. */
const WIDE = {
  screen: (id, b, solo, go) => [h("div", { class: "br-screen" }, say(b), h("ul", { class: "br-rules" }, rules(b, solo))), briefHost(id), go],
  bubbles: (id, b, solo, go) => [briefHost(id), h("div", { class: "br-side" }, h("h2", { class: "br-title br-bub" }, b.title), h("ul", { class: "br-rules" }, rules(b, solo)), go)],
  cuts: (id, b, solo, go) => [h("img", { class: "br-left", src: `/brand/${b.left}`, alt: "", draggable: "false" }), h("div", { class: "br-side" }, h("h2", { class: "br-title" }, b.title), h("ul", { class: "br-rules" }, rules(b, solo)), go)], // upright too
  chat: (id, b, solo, go) => [h("div", { class: "br-chat" }, b.lines.map(talker)), h("ul", { class: "br-rules" }, rules(b, solo)), go],
  steps: (id, b, solo, go) => b.stack ? [h("div", { class: "br-top" }, h("div", { class: "br-bub" }, say(b)), briefHost(id)), h("div", { class: "br-side" }, h("ul", { class: "br-rules" }, rules(b, solo)), go)]
    : [h("div", { class: "br-top" }, briefHost(id), h("div", { class: "br-bub" }, say(b))), h("ul", { class: "br-rules" }, rules(b, solo)), go],
  paper: (id, b, solo, go) => [briefHost(id), h("div", { class: "br-side" }, h("div", { class: "br-card" }, say(b), h("ul", { class: "br-rules" }, rules(b, solo)), b.sign ? h("div", { class: "br-sign" }, b.sign) : null), go)],
};

/** Get the pictures while people are still in the lobby. */
export function warmBrief(id) {
  const b = BRIEFS[id]; if (!b || off()) return;
  for (const src of [hostPic(id), b.bg && `/brand/${b.bg}`, b.left && `/brand/${b.left}`, ...(b.pics || []).map((p) => `/brand/brief/${p}.webp`), ...stagePics(id)]) if (src) new Image().src = src;
}

/** Show it to these players. Resolves when somebody starts the game, or leaves it.
 *  limit: it starts by itself after this many ms, counted on the button, because people in other homes are waiting (lib/online.js).
 *  page(b, rules, button): a game's own page for wide screens, { el, fit() }. */
export async function brief(game, players = gamePlayers(), { limit = 0, page = null } = {}) {
  const b = BRIEFS[game.id];
  if (!b || off()) return;
  let over = false, finish; const done = new Promise((r) => { finish = () => { if (!over) { over = true; r(); } }; });
  window.addEventListener("gamesroom:leave", finish);
  const solo = players.length === 1;
  const go = h("button", { type: "button", class: "br-go" }, b.go);
  const start = () => { if (over) return; go.classList.add("hit"); play("start"); finish(); };
  go.addEventListener("click", start);
  const inner = h("div", { class: "br-in" }), bg = h("div", { class: "br-bg" }), pic = b.bg ? Object.assign(new Image(), { src: `/brand/${b.bg}`, alt: "" }) : null;
  if (pic) bg.append(pic);
  const el = h("div", { class: `brf br-${game.id}${b.right ? " right" : ""}`, role: "dialog", "aria-label": `How to play ${game.name}` }, bg, inner);
  let tall = null, own = null;
  const fit = () => {
    const was = tall; tall = innerWidth < innerHeight * 1.05;
    if (tall !== was) { el.classList.toggle("tall", tall); for (const c of ["k-" + b.kind, b.stack && "stack"]) if (c) el.classList.toggle(c, !tall || b.kind === "cuts"); own = tall ? null : page ? page(b, rules(b, solo), go) : stagePage(game.id, b, go); inner.replaceChildren(...(own ? [own.el] : tall && b.kind !== "cuts" ? briefCard(game.id, solo, go) : (WIDE[b.kind] || WIDE.bubbles)(game.id, b, solo, go))); }
    if (own) { inner.style.cssText = ""; return own.fit(); }
    const top = document.querySelector(".topbar")?.getBoundingClientRect().bottom || 0, W = innerWidth, H = innerHeight - top;
    if (pic && b.screen && !tall) return onScreen(W, H, top);
    if (pic) pic.style.cssText = "";
    const w = inner.offsetWidth, hh = inner.offsetHeight, k = Math.min((W * (tall ? .92 : .88)) / w, (H * (tall ? .95 : .88)) / hh);
    inner.style.cssText = `transform: translate(${(W - w * k) / 2}px, ${top + (H - hh * k) / 2}px) scale(${k})`;
  };
  /** The words go on something in the picture, so the picture is zoomed and moved until that is big and in the middle. */
  const onScreen = (W, H, top) => {
    const [x, y, w, hh] = b.screen, nw = pic.naturalWidth || 1600, nh = pic.naturalHeight || 900;
    let z = Math.min((W * .62) / (w * nw), (H * .62) / (hh * nh)); z = Math.max(z, W / nw, innerHeight / nh);
    const left = Math.min(0, Math.max(W - nw * z, W / 2 - (x + w / 2) * nw * z)), up = Math.min(0, Math.max(innerHeight - nh * z, top + H * .43 - (y + hh / 2) * nh * z));
    pic.style.cssText = `width: ${nw * z}px; height: ${nh * z}px; left: ${left}px; top: ${up}px; object-fit: fill`;
    const sw = w * nw * z, sh = hh * nh * z, k = Math.min(sw / 900, W / 1500, H / 780), box = inner.querySelector(".br-screen");
    inner.style.cssText = `left: ${left + x * nw * z}px; top: ${up + y * nh * z}px; width: ${sw / k}px; height: ${sh / k}px; transform: scale(${k})`;
    inner.style.setProperty("--dy", `${(top + H * .965 - (up + (y + hh) * nh * z)) / k}px`); // from the bottom of the screen in the picture to the bottom of ours
    inner.style.setProperty("--dx", `${(b.right ? W * .97 - (left + (x + w) * nw * z) : left + x * nw * z - W * .03) / k}px`);
    let s = 1; box.style.setProperty("--s", s); while (s > .5 && (box.scrollHeight > box.clientHeight + 1 || box.scrollWidth > box.clientWidth + 1)) box.style.setProperty("--s", s -= .03);
  };
  const pics = Promise.all([pic, ...[b.left ? `/brand/${b.left}` : hostPic(game.id), ...(b.pics || []).map((p) => `/brand/brief/${p}.webp`), ...(b.lines || []).map(([p]) => `/brand/${p}.webp`), ...stagePics(game.id)].map((src) => Object.assign(new Image(), { src }))].filter(Boolean).map((i) => i.decode().catch(() => {})));
  await Promise.race([pics, wait(4000), done]);
  if (!over) {
    document.querySelector(".lobby3")?.remove(); // the lounge music plays for as long as a lobby is on the page
    document.body.append(el); document.body.classList.add("briefing");
    fit(); window.addEventListener("resize", fit); document.fonts?.ready.then(() => el.isConnected && fit());
    await Promise.race([curtainsOpen(), done]);
  }
  if (!over) {
    const key = (e) => { if ((e.key !== "Enter" && e.key !== " ") || document.activeElement?.closest?.(".topbar")) return; e.preventDefault(); e.stopPropagation(); if (!e.repeat) start(); };
    const phones = isParty(players), offBar = phones ? () => {} : navBar([{ id: "start", label: b.go }], start);
    if (phones) collect(players, { t: "brief", game: game.id, solo }, { until: done, onAnswer: start });
    await Promise.race([wait(350), done]); // the press that skipped the film doesn't start the game as well
    window.addEventListener("keydown", key, true);
    if (!over) go.focus({ preventScroll: true });
    let left = Math.ceil(limit / 1000); const count = () => { go.textContent = `${b.go} (${left})`; if (left-- <= 0) finish(); };
    const ticking = limit ? setInterval(count, 1000) : 0; if (limit) count();
    await done; clearInterval(ticking);
    window.removeEventListener("keydown", key, true); offBar();
    if (phones) phoneWait("Here we go! Eyes on the TV.");
  }
  window.removeEventListener("gamesroom:leave", finish); window.removeEventListener("resize", fit);
  document.body.classList.remove("briefing");
  el.classList.add("out"); setTimeout(() => el.remove(), 320);
}
