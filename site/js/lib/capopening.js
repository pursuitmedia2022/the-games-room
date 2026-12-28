// CAPITALISM's opening (Kevin 2026-12-28: "Lets go through and really polish up the opening scenes of the game to set it up for people").
// Five screens in black glass and gold: who will you be, welcome to Greedwich, how to get filthy rich, the contract, and the money.
// Nothing moves on until somebody presses the button, on the TV or on any phone (phone/capitalism.js capOpen), and everybody signs for themselves.
// Drawn on a 1920 x 1080 stage, or a 900 wide one on an upright screen. The looks are in css/capopening.css.
// Old TV browsers (Chromium 87) read this too: no :is(), :has(), aspect-ratio or `rotate:` in here.
import { h } from "./util.js";
import { play } from "./fx.js";
import { sfx } from "./sfx-classic.js";
import { navBar } from "./remote.js";
import { collect, isParty } from "./party.js";
import { preload } from "./capstage.js";
import { TYCOONS, TYCOON, tyPic, tyBig } from "../data/capcast.js";

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const opPic = (name) => `/brand/capitalism/opening/${name}.webp`;
const img = (src, cls = "") => h("img", { src, class: cls, alt: "", draggable: "false" });
const html = (cls, s) => { const d = h("div", { class: cls }); d.innerHTML = s; return d; };
/** What a player is called on the contract and the cards: their own first name, or the computer's tycoon. */
const first = (p) => (p.cpu ? TYCOON[p.ty].short.replace("The ", "") : p.name.split(" ")[0]);
/** "Mia rolls first", but "You roll first". */
export const rollsFirst = (name) => (/^you$/i.test(name) ? "You roll first" : `${name} rolls first`);
const button = (label, cls = "") => h("button", { type: "button", class: "capo-b " + cls }, label);
const jewel = (id, text) => h("div", { class: "capo-j", style: { backgroundImage: `url(${opPic("j-" + id)})` } }, h("span", {}, text));
/** Somebody standing on black glass: a pool of their colour, their reflection, and them. */
const stands = (id, col) => h("div", { class: "capo-chr", style: { "--c": col } }, h("i"), img(tyBig(id), "capo-mirror"), img(tyBig(id), "capo-body"));

/** The stage: scaled to whatever is left under the header. */
function stage(cls) {
  const inner = h("div", { class: "capo-stage" }), el = h("div", { class: "capo " + cls }, inner);
  const fit = () => {
    const head = document.querySelector("header.topbar"), top = head && head.offsetParent !== null ? Math.max(0, head.getBoundingClientRect().bottom) : 0;
    const W = innerWidth, H = innerHeight, tall = W < H * 1.05;
    // the design leaves the top 100 for the header; upright, the stage is as tall as the screen's shape
    const SW = tall ? 900 : 1920, SH = tall ? Math.max(1440, 900 * (H - top) / W) : 1080, room = tall ? SH : SH - 100, k = Math.min(W / SW, (H - top) / room);
    el.classList.toggle("tall", tall); el.classList.toggle("small", !tall && k < .52);
    inner.style.cssText = `width:${SW}px;height:${SH}px;transform:translate(${(W - SW * k) / 2}px,${tall ? top + (H - top - SH * k) / 2 : top - 100 * k + (H - top - room * k) / 2}px) scale(${k})`;
  };
  /** Up over the game, with the header on top of it, and away again. */
  const show = () => { document.body.append(el); document.body.classList.add("capo-on"); addEventListener("resize", fit); fit(); };
  const bye = () => { removeEventListener("resize", fit); el.classList.add("bye"); setTimeout(() => { el.remove(); if (!document.querySelector(".capo")) document.body.classList.remove("capo-on"); }, 420); };
  return { el, inner, show, bye };
}

/* ---------- 1. who will you be? ---------- */
/** Everybody chooses who to be. pick() waits for somebody at the TV; take() puts a player's name on a card (chosen on a phone). */
export function tycoonPicker(hint, party) {
  preload([...TYCOONS.flatMap((t) => [tyBig(t.id), opPic("j-" + t.id)]), ...["harbour", "sign", "shine-gold", "shine-dark"].map(opPic)]);
  const { inner, show: up, bye } = stage("capo-picker"), gone = {};
  let done = null, cur = null, was = null, tour = 0;
  const hero = h("div", { class: "capo-hero" }), free = () => TYCOONS.filter((t) => !gone[t.id]);
  const show = (id) => {
    if (cur === id) return; cur = id; const t = TYCOON[id];
    hero.replaceChildren(stands(id, t.col), jewel(id, t.name), h("p", {}, t.line));
    cards.forEach((c) => c.classList.toggle("on", c.dataset.id === id)); be.textContent = `I'm ${t.short}`;
  };
  const choose = (id) => { if (!done || !id || gone[id]) return; const d = done; done = null; d(id); };
  // a mouse or a remote is already showing them by the time it presses; a finger shows them first, then presses again or uses the button
  const cards = TYCOONS.map((t, i) => h("button", { type: "button", class: "ty-card capo-gl", "data-id": t.id, style: { "--c": t.col, "--i": i },
    onpointerenter: (e) => { if (e.pointerType === "mouse" && done && !gone[t.id]) show(t.id); }, onpointerdown: () => { was = cur; }, onfocus: () => { if (done && !gone[t.id]) show(t.id); },
    onclick: (e) => { if (!done || gone[t.id]) return; if (!e.detail || was === t.id) choose(t.id); else show(t.id); } },
    h("i"), img(tyBig(t.id)), h("em", {}), h("b", {}, h("span", {}, t.name), h("span", {}, t.short))));
  const be = button("", "capo-go"); be.addEventListener("click", () => choose(cur));
  inner.append(hero, h("div", { class: "capo-choose" }, h("h1", {}, "Who will you be?"), hint ? h("p", { class: "capo-hint" }, hint) : null, h("div", { class: "capo-grid" }, cards), be));
  be.hidden = true; show(TYCOONS[0].id);
  if (party) { let k = 0; tour = setInterval(() => { const f = free(); if (f.length) show(f[++k % f.length].id); }, 2600); } // while the phones choose, everybody still going takes a turn in front
  up();
  return {
    pick: () => new Promise((r) => { clearInterval(tour); done = r; be.hidden = false; const f = free()[0]; if (!f) return; show(f.id); cards.find((c) => c.dataset.id === f.id).focus({ preventScroll: true }); }),
    take(id, name) { gone[id] = name; show(id); const c = cards.find((x) => x.dataset.id === id); c.classList.add("got"); const em = c.querySelector("em"); em.textContent = name; if (name.length > 8) em.style.fontSize = `${Math.max(15, Math.round(222 / name.length))}px`; c.disabled = true; be.hidden = true; },
    close() { clearInterval(tour); bye(); },
  };
}

/* ---------- 2 to 5 ---------- */
export const OP_RULES = [["Buy", "Land on it, buy it. Can't pay?\nIt goes to auction."], ["Build", "Own a whole colour and build on it.\nHouses first, then a hotel."], ["Collect", "Anyone who lands there pays you.\nFriends, family, everyone."]];
export const OP_CLAUSES = [["The object", "is to own everything. Sharing is for communists."], ["Rent", "is charged on every street, every lap, forever."], ["Bribery", "is strictly forbidden, unless it's City Hall."], ["The Bank always wins.", "Pre-approved by a judge I own."]];
const TAG = '<svg viewBox="0 0 150 230"><path d="M20 10Q70 20 78 58" stroke="#f0c865" stroke-width="4" fill="none"/><g transform="rotate(-9 80 130)"><path d="M55 48H105L138 82V212Q138 222 128 222H32Q22 222 22 212V82Z" fill="#fff6de" stroke="#c99a3e" stroke-width="4"/><circle cx="80" cy="70" r="8" fill="#5a3c10" stroke="#e2b85c" stroke-width="4"/><text x="80" y="140" text-anchor="middle" font-family="Mr Dafoe" font-size="52" fill="#3c1a80">For</text><text x="80" y="190" text-anchor="middle" font-family="Mr Dafoe" font-size="52" fill="#3c1a80">Sale</text></g></svg>';
const SEAL = '<svg viewBox="-105 -105 210 210"><defs><radialGradient id="opwax" cx=".35" cy=".3"><stop offset="0" stop-color="#ea3b45"/><stop offset=".6" stop-color="#a3101a"/><stop offset="1" stop-color="#5c060c"/></radialGradient></defs><path d="M0-92Q34-98 56-72 90-56 86-20 104 12 78 42 70 80 30 84-2 104-34 84-74 80-80 42-104 14-88-20-90-60-54-72-32-98 0-92Z" transform="translate(4 9)" fill="rgba(0,0,0,.267)"/><path d="M0-92Q34-98 56-72 90-56 86-20 104 12 78 42 70 80 30 84-2 104-34 84-74 80-80 42-104 14-88-20-90-60-54-72-32-98 0-92Z" fill="url(#opwax)"/><circle r="62" fill="none" stroke="rgba(0,0,0,.267)" stroke-width="5"/><circle r="62" fill="none" stroke="rgba(255,255,255,.333)" stroke-width="1.5" transform="translate(1.5 2)"/><text text-anchor="middle" font-family="Marcellus" font-weight="700" font-size="25" fill="#ffd9c0"><tspan x="0" y="-3">NO</tspan><tspan x="0" y="25" font-size="21">REFUNDS</tspan></text></svg>';
/** A signature drawn on a phone: only ever moves and lines, inside a 300 x 100 box. */
const scrawl = (v) => (typeof v === "string" && v.length < 6000 && /^(M\d{1,3} \d{1,3}(L\d{1,3} \d{1,3})+)+$/.test(v) ? v : "");

const SLIDES = {
  city: () => [h("div", { class: "capo-bg" }, img(opPic("harbour"))), h("div", { class: "capo-fade" }),
    [h("h1", { class: "capo-sign" }, h("img", { src: opPic("sign"), alt: "Welcome to Greedwich" })), h("div", { class: "capo-bob" }, img(tyBig("banker"))),
      h("p", { class: "capo-say" }, "A charming little city where the rents are high, the morals are low and the council is very reasonably priced."), h("div", { class: "capo-bank" }, "The Bank")]],
  win: ({ long }) => {
    const pics = [[img(opPic("buy"), "capo-house"), html("capo-tag", TAG)], [h("i", { class: "capo-pool" }), img(opPic("h1"), "capo-h1"), img(opPic("h2"), "capo-h2"), img(opPic("hotel"), "capo-h3")],
      [h("i", { class: "capo-pool red" }), img(opPic("rent"), "capo-house"), h("div", { class: "capo-rent" }, "Rent", h("b", {}, "-$710K")), stands("duchess", "#a667ff")]];
    return [null, null, [h("h1", {}, "How to get filthy rich"), h("div", { class: "capo-cols" }, OP_RULES.map(([t, s], i) => h("div", { class: "capo-col", style: { "--i": i } }, h("div", { class: "capo-art" }, pics[i]), jewel(["duchess", "judy", "rex"][i], `${i + 1}. ${t}`), h("p", {}, s)))),
      h("div", { class: "capo-foot" }, img(tyBig("banker")), h("p", {}, long ? "Last one standing wins." : "Richest when the laps run out wins.", h("small", {}, "Everyone else becomes the help.")))]];
  },
  sign: ({ players }) => [null, null, [h("div", { class: "capo-paper" }, h("h2", {}, "The Greedwich Agreement"), h("p", { class: "capo-between" }, 'between THE BANK ("God") and the undersigned ("Assets")'),
    h("ol", {}, OP_CLAUSES.map(([a, b], i) => h("li", { style: { "--i": i } }, h("b", {}, a), " ", b))),
    h("div", { class: "capo-sigs" + (players.length > 4 ? " many" : "") }, players.map((p) => h("div", { class: "capo-sig", "data-pid": p.id }, h("em", {}, "sign here"), h("span", {}, img(tyPic(p.ty)), first(p))))), html("capo-seal", SEAL)),
    h("div", { class: "capo-side" }, h("p", {}, "Don't read it.", h("br"), "Nobody reads it."), stands("banker", "#c08a2c"))]],
  cards: ({ players, cash, each, roller }) => [null, null, [h("h1", {}, `Here's ${each} each`), h("p", { class: "capo-hint" }, "Don't get attached to it."),
    h("div", { class: "capo-cards n" + players.length }, players.map((p, i) => h("div", { class: "capo-card capo-gl" + (p === roller ? " on" : ""), style: { "--i": i } }, h("small", {}, "Greedwich Black"), h("i", {}), img(tyBig(p.ty)), h("strong", {}, cash), h("b", {}, first(p))))),
    h("div", { class: "capo-roll" }, img(opPic("dice")), h("span", {}, rollsFirst(first(roller))))]],
};
const GO = { city: "Move in", win: "Got it", sign: "Sign it", cards: "Let me at it" };

/**
 * Greedwich, the rules, the contract and the money. players: { id, name, ty, cpu, remote }; roller: who goes first; cash: what's on each card; each: the same in words;
 * long: the last one standing wins, there are no laps to run out. Resolves `done` when the game can begin; stop() clears it away at once.
 */
export function capOpening({ players, roller, cash, each, long = false, onBanker = () => {} }) {
  preload([...["harbour", "sign", "shine-gold", "shine-dark", "buy", "rent", "h1", "h2", "hotel", "dice", "j-duchess", "j-judy", "j-rex"].map(opPic), ...players.map((p) => tyBig(p.ty)), tyBig("banker"), tyBig("duchess")]);
  const { el, inner, show, bye } = stage("capo-show"), party = isParty(players), info = { players, roller, cash, each, long };
  let over = false, end; const done = new Promise((r) => { end = r; });
  const stop = () => { if (over) return; over = true; removeEventListener("keydown", key, true); bye(); end(); };
  let press = null; // what OK does right now
  const key = (e) => {
    if ((e.key !== "Enter" && e.key !== " ") || document.activeElement?.closest?.(".topbar, .capo-b.k")) return;
    e.preventDefault(); e.stopPropagation(); if (!e.repeat && press) press();
  };
  /** Put a screen up; the button (or buttons) come back so the screen's own story can use them. */
  const put = (id) => {
    const [bg, fade, kids] = SLIDES[id](info), go = button(GO[id], "capo-go"), old = el.querySelectorAll(".capo-slide, .capo-back");
    const back = h("div", { class: "capo-back" }, bg, fade), s = h("div", { class: "capo-slide sl-" + id }, kids, go);
    el.insertBefore(back, inner); inner.append(s);
    old.forEach((o) => { o.classList.add("out"); setTimeout(() => o.remove(), 420); });
    return { s, go };
  };
  const phoneAsk = (step, extra = {}) => (p) => ({ t: "capopen", game: "capitalism", step, ty: p.ty, name: p.name.split(" ")[0], long, each, roller: first(roller), mine: p === roller, ...extra });
  /** A screen that waits for one press from anybody. Resolves with what was pressed. */
  async function anybody(id) {
    const { s, go } = put(id), skip = id === "city" ? button("Skip", "k") : null;
    if (skip) go.after(skip);
    let hit, used = false; const pressed = new Promise((r) => { hit = r; }), use = (v) => { if (used) return; used = true; press = null; go.classList.add("hit"); play("start"); hit(v === "skip" ? "skip" : "go"); };
    if (party) collect(players, phoneAsk(id), { until: Promise.race([pressed, done]), onAnswer: (pid, v) => use(v) });
    const bar = party ? () => {} : navBar([{ id: "go", label: GO[id] }, ...(skip ? [{ id: "skip", label: "Skip" }] : [])], use);
    await Promise.race([wait(500), pressed, done]); // the press that got us here doesn't press this one as well
    if (over) return "skip";
    if (!used) { press = () => use("go"); go.addEventListener("click", press); skip?.addEventListener("click", () => use("skip")); go.focus({ preventScroll: true }); }
    const v = await Promise.race([pressed, done]); bar(); press = null; return v;
  }
  /** The contract: computers sign themselves, phones sign on the phone, and whoever is at the TV signs with the button. */
  async function contract() {
    const { s, go } = put("sign"), left = new Set(players.map((p) => p.id)); let all; const signed = new Promise((r) => { all = r; });
    const sign = (p, drawn) => {
      if (!left.delete(p.id)) return; const line = s.querySelector(`[data-pid="${CSS.escape(String(p.id))}"]`), d = scrawl(drawn), name = first(p);
      line.classList.add("done"); line.prepend(d ? html("capo-ink", `<svg viewBox="0 0 300 100"><path d="${d}"/></svg>`) : h("div", { class: "capo-ink", style: { fontSize: `${Math.min(46, Math.round(330 / name.length))}px` } }, name));
      sfx("capTip"); if (!left.size) all();
    };
    const here = players.filter((p) => !p.cpu && !p.remote), away = players.filter((p) => p.remote), bots = players.filter((p) => p.cpu);
    const signHere = () => { if (!here.some((p) => left.has(p.id))) return; press = null; go.classList.add("hit"); here.forEach((p, i) => setTimeout(() => sign(p), i * 350)); };
    if (away.length) collect(players, phoneAsk("sign"), { until: Promise.race([signed, done]), onAnswer: (pid, v) => sign(players.find((p) => p.id === pid), v) });
    go.hidden = !here.length;
    const bar = here.length && !party ? navBar([{ id: "go", label: GO.sign }], signHere) : () => {};
    await Promise.race([wait(900), done]); if (over) return;
    if (here.length) { press = signHere; go.addEventListener("click", signHere); go.focus({ preventScroll: true }); }
    bots.forEach((p, i) => setTimeout(() => !over && sign(p), 600 + i * 650));
    // a phone that has gone to sleep can't hold everybody up: after a while, somebody can sign for them
    let unbar = () => {};
    const slow = away.length ? setTimeout(() => {
      if (over || !left.size) return;
      const forge = button("Forge the rest"), rest = () => { press = null; forge.classList.add("hit"); [...left].forEach((id, i) => setTimeout(() => !over && sign(players.find((p) => p.id === id)), i * 350)); };
      go.replaceWith(forge); forge.classList.add("capo-go"); forge.addEventListener("click", rest); press = rest; forge.focus({ preventScroll: true }); unbar = navBar([{ id: "forge", label: "Forge the rest" }], rest);
    }, 20_000) : 0;
    await Promise.race([signed, done]); clearTimeout(slow); bar(); unbar(); press = null; if (over) return;
    await Promise.race([wait(700), done]); if (over) return;
    s.classList.add("sealed"); setTimeout(() => !over && sfx("capStamp"), 230);
    await Promise.race([wait(1900), done]);
  }
  (async () => {
    show(); addEventListener("keydown", key, true);
    setTimeout(() => !over && onBanker(), 300);
    if (await anybody("city") === "skip") return stop();
    await anybody("win"); if (over) return;
    await contract(); if (over) return;
    setTimeout(() => !over && sfx("capCoins"), 350);
    await anybody("cards"); stop();
  })();
  return { done, stop };
}
