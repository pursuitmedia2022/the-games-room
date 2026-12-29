// GREEDY GUTS (Kevin 2026-12-28: "a super cool, fun version of Skip bo as a card game"; he picked the treasure piles, the sleeping dragon and the row of
// treasure chests). Everybody races to get rid of their own pile of cards. Each card adds a layer of gold bars to one of four piles, which go from 1 up to 12; the
// twelfth brings the pile down, wakes the dragon, and whoever did it gets to play a prank. One person on their own plays three computer players.
// The rules: lib/greedyrules.js. The gold bars: lib/hoard.js. Phones: phone/greedyguts.js. The stage is 1600 units wide, scaled to the screen (css/greedy.css).
import { h, shuffle, countdown, lifecycle, getPref, setPref } from "../lib/util.js";
import { shell, intro, finish } from "../lib/ui.js";
import { earn } from "../lib/trophies.js";
import { gamePlayers, isParty, party } from "../lib/party.js";
import { chipEl } from "../lib/players.js";
import { lookFelt } from "../lib/looks.js";
import { soundSet } from "../lib/fx.js";
import { musicStart } from "../lib/music.js";
import { brief } from "../lib/brief.js";
import { withRivals } from "../lib/rivals.js";
import { ANY, LENGTHS, PRANKS, bestSave, cardAt, choose, choosePrank, doPrank, givable, last, moves, newGame, now, playCard, pranks, saveCard, scoreOf, spots, startTurn } from "../lib/greedyrules.js";
import { PICS, tower } from "../lib/hoard.js";
import { GUTS } from "../data/guts.js";

const TURN_MS = 45_000, SPOT = [352, 652, 950, 1248], FLOOR = 588; // the middle of each stone in the painting, and where the treasure stands on it
const warm = () => Promise.all(PICS.map((src) => { const i = new Image(); i.src = src; return i.decode().catch(() => {}); }));
const sfx = soundSet({ card: "dealt", land: "coinstep", save: "swipe", turn: "turn", crash: [["glass"], ["m-smash", .05, .7], ["coins", .25, 1.6]], roar: [["g-erupt", 0, .8]], give: "slide", swap: "lc-swap", draw: "riffle", more: "bonus", win: "victory", own: "register" });
export const cardEl = (v, cls = "", as = 0) => (v === ANY ? h("div", { class: `gt-card any ${cls}` }, as ? h("b", {}, as) : null) : h("div", { class: `gt-card ${cls}` }, h("b", {}, v)));
const label = (v) => (v === ANY ? "Dragon, any number" : String(v)), cards = (n) => `${n} ${n === 1 ? "card" : "cards"}`;

export default async function play(root, game) {
  const life = lifecycle();
  delete document.body.dataset.felt; // the lobby keeps its usual look
  const loading = warm(), ui = shell(root, game);
  let length = +getPref("gg-len", "") || LENGTHS[1][0]; if (!LENGTHS.some(([n]) => n === length)) length = LENGTHS[1][0];
  const row = h("div", { class: "dd-mode", role: "group", "aria-label": "How many cards each?" }), paintRow = () => row.replaceChildren(...LENGTHS.map(([n, name]) =>
    h("button", { type: "button", class: "dd-mopt", "aria-pressed": String(length === n), onclick: () => { length = n; setPref("gg-len", String(n)); paintRow(); row.querySelector("[aria-pressed=true]").focus({ preventScroll: true }); } }, h("b", {}, name), h("small", {}, `${n} cards each`))));
  paintRow();
  await intro(ui.body, game, { rules: ["Everybody has a pile of cards. Only the top one shows. First to get rid of theirs wins.", "The four stacks of gold count up from 1 to 12. A card goes on when it’s the next number.",
    "Play as many as you like: from your hand, from your own pile, or from the cards you saved. A dragon card is any number.", "Can’t go, or don’t want to? Save a card from your hand for later. That ends your turn.",
    "Play a 12 and the pile comes down, the dragon wakes up, and you get to play a prank on somebody."], extra: h("div", {}, h("div", { class: "lbl" }, "How long a game?"), row) });
  if (!life.alive) return;
  ui.body.querySelector(".lobby3")?.remove(); // the lounge music plays for as long as a lobby is on the page
  lookFelt("greedy"); musicStart("greedyguts");
  await brief(game); if (!life.alive) return;
  await loading; if (!life.alive) return;

  const players = withRivals(gamePlayers().slice(0, 8)), me = players.find((p) => !p.remote && !p.cpu) || null, n = players.length, byId = Object.fromEntries(players.map((p) => [p.id, p]));
  const g = newGame(shuffle(players.map((p) => p.id)), length), order = g.who.map((w) => byId[w.id]), mine = me && g.who.find((w) => w.id === me.id);
  const here = (p) => !p.remote || party.online().some((x) => x.pid === p.id);
  if (me) { g.turn = g.who.indexOf(mine); while (g.who[0] !== mine) { g.who.push(g.who.shift()); order.push(order.shift()); } g.turn = 0; } // on the TV you sit on the left and go first

  /* ---------- the cave ---------- */
  const towers = SPOT.map(tower), plates = SPOT.map((x, i) => h("button", { type: "button", class: "gt-plate", "data-k": "t" + i, disabled: true, tabindex: "-1", style: { left: x + "px" } }, h("b"), h("i")));
  const awake = h("div", { class: "gt-awake" }), said = h("div", { class: "gt-say", "aria-live": "polite" }), big = h("div", { class: "gt-big" }), fly = h("div", { class: "gt-fly" });
  const main = h("div", { class: "gt-main" }, h("div", { class: "gt-cave" }), h("div", { class: "gt-cave up" }), h("div", { class: "gt-cave down" }), h("div", { class: "gt-cave left" }), h("div", { class: "gt-cave right" }), awake,
    h("div", { class: "gt-zzz" }, h("i", {}, "Z"), h("i", {}, "z"), h("i", {}, "z")), h("div", { class: "gt-piles", style: { top: FLOOR + "px" } }, towers.map((t) => t.el)), plates, said);
  const foot = h("div", { class: "gt-foot" }), hand = h("div", { class: "gt-hand" }), store = h("div", { class: "gt-store" }), hint = h("div", { class: "gt-hint" });
  const step = me ? 184 : Math.min(186, 1500 / n), x0 = me ? 122 : 800 - (n - 1) * step / 2;
  order.forEach((p, i) => {
    p.well = h("button", { type: "button", class: "gt-top", "data-k": p === me ? "pile" : "", disabled: true, tabindex: "-1" }); p.left = h("b"); p.clock = h("i");
    p.seat = h("div", { class: "gt-seat", style: { left: x0 + i * step + "px" } }, h("img", { class: "gt-back", src: "/brand/greedy/seat.webp", alt: "", draggable: "false" }), p.well, chipEl(p, "gt-chip"), h("img", { class: "gt-front", src: "/brand/greedy/seat-front.webp", alt: "", draggable: "false" }),
      h("div", { class: "gt-name" }, h("span", {}, p.name), p.left), h("div", { class: "gt-clock" }, p.clock));
    foot.append(p.seat);
  });
  if (me) foot.append(h("div", { class: "gt-mine" }, h("div", { class: "gt-col store" }, h("div", { class: "gt-lbl" }, "Saved for later"), store), h("div", { class: "gt-col" }, hint, hand)));
  const stage = h("div", { class: "gt-stage", id: "gt" }, main, foot, fly, big);
  let placed = false, k = 1;
  const place = () => {
    if (!stage.isConnected && placed) { window.removeEventListener("resize", place); return; }
    const pad = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - pad; k = Math.min(w / 1600, innerHeight / 900); const tall = innerHeight / k;
    stage.style.transform = `translate(${pad + w / 2 - 800 * k}px, 0) scale(${k})`; stage.style.height = tall + "px"; stage.style.setProperty("--dy", `${(tall - 900) / 2}px`);
  };
  ui.body.replaceChildren(stage); place(); placed = true; window.addEventListener("resize", place);
  const hold = (ms) => new Promise((done) => { const end = () => { t.stop(); window.removeEventListener("gamesroom:leave", end); done(); }, t = life.track(countdown(ms, null, () => end())); window.addEventListener("gamesroom:leave", end); });

  const decks = {}; let lineAt = 0;
  const line = (kind, v = {}) => { if (!decks[kind]?.length) decks[kind] = shuffle(GUTS[kind].slice()); return decks[kind].pop().replace(/\{(\w+)\}/g, (_, x) => v[x] ?? ""); };
  const say = (text, now_ = true) => { if (!now_ && performance.now() - lineAt < 5200) return; lineAt = performance.now(); const p = h("p", {}, `“${text}”`); said.replaceChildren(h("b", {}, turnText()), p); };
  const turnText = () => { const p = byId[now(g).id]; return g.winner ? "" : p === me ? "Your turn" : `${p.name}’s turn`; };
  const shout = (top, under = "", cls = "") => { big.className = `gt-big on ${cls}`; big.replaceChildren(h("b", { style: { fontSize: `${Math.min(112, Math.floor(2700 / top.length))}px` } }, top), ...(under ? [h("span", {}, under)] : [])); };
  const hush = () => { big.className = "gt-big"; big.replaceChildren(); };

  /* ---------- drawing it ---------- */
  let sel = null, myTurn = false, busy = false; // sel = the card picked up on the TV
  const target = (to) => sel && (typeof to === "number" ? spots(g, cardAt(mine, sel)).includes(to) : sel.from === "hand");
  const paint = () => {
    towers.forEach((t, i) => { const v = g.piles[i], b = plates[i]; b.querySelector("b").textContent = v || "0"; b.querySelector("i").textContent = `Needs ${v + 1}`; const on = myTurn && !busy && target(i); b.disabled = !on; b.tabIndex = on ? 0 : -1; b.classList.toggle("go", !!on); b.setAttribute("aria-label", `Gold pile ${i + 1}, needs ${v + 1}`); });
    g.who.forEach((w, i) => {
      const p = order[i], top = last(w.pile), key = `${top}/${w.pile.length}`; p.seat.classList.toggle("on", i === g.turn && !g.winner); p.left.textContent = `${w.pile.length} left`;
      if (p.shown !== key) { p.shown = key; p.well.replaceChildren(top === undefined ? "" : cardEl(top)); }
      if (p === me) { const on = myTurn && !busy && !g.prank && top !== undefined && (sel ? sel.from === "pile" : spots(g, top).length > 0); p.well.disabled = !on; p.well.tabIndex = on ? 0 : -1; p.well.classList.toggle("go", on && !sel); p.well.classList.toggle("sel", sel?.from === "pile"); p.well.setAttribute("aria-label", `The top of your pile, ${top === undefined ? "nothing" : label(top)}`); }
    });
    if (me) paintMine();
    const b = said.querySelector("b"); if (b) b.textContent = turnText();
  };
  const paintMine = () => {
    const was = document.activeElement?.dataset?.k, free = myTurn && !busy && !g.prank;
    hint.textContent = !free ? "Your cards" : sel ? (sel.from !== "hand" ? "Which pile?" : spots(g, cardAt(mine, sel)).length ? "Play it, or save it to end your turn" : "Save it to end your turn") : moves(g, mine).length ? "Pick a card" : "Pick a card to save";
    store.replaceChildren(...mine.saved.map((s, i) => {
      const top = last(s), into = free && sel?.from === "hand", out = free && !sel && top !== undefined && spots(g, top).length > 0, held = sel?.from === "saved" && sel.i === i;
      return h("button", { type: "button", class: `gt-slot${into || out ? " go" : ""}${held ? " sel" : ""}`, "data-k": "s" + i, disabled: !(into || out || (free && held)), "aria-label": `Saved pile ${i + 1}, ${top === undefined ? "empty" : label(top)}`, onclick: () => press(into ? { save: i } : { from: "saved", i }) }, s.length > 1 ? h("u", {}, s.length) : null, top === undefined ? null : cardEl(top));
    }));
    const wide = 392, gap = Math.min(76, (wide - 70) / Math.max(1, mine.hand.length - 1));
    hand.replaceChildren(...mine.hand.map((c, i) => {
      const held = sel?.from === "hand" && sel.i === i, on = free && (!sel || held), can = free && !sel && spots(g, c).length > 0;
      return h("button", { type: "button", class: `gt-hold${can ? " go" : ""}${held ? " sel" : ""}`, "data-k": "h" + i, disabled: !on, style: { left: `${wide / 2 + (i - (mine.hand.length - 1) / 2) * gap - 35}px`, zIndex: i }, "aria-label": label(c), onclick: () => press({ from: "hand", i }) }, cardEl(c));
    }));
    if (was) stage.querySelector(`[data-k="${was}"]:not(:disabled)`)?.focus({ preventScroll: true });
  };
  const focus = (...keys) => { for (const x of keys) { const b = stage.querySelector(`[data-k="${x}"]:not(:disabled)`); if (b) { b.focus({ preventScroll: true }); return; } } };
  /** Start on the best thing to press: your own pile if it goes, then a card that can be played, then any card. */
  const aim = () => { const can = moves(g, mine), m = can.find((x) => x.from === "pile") || can.find((x) => x.from === "hand") || can[0]; focus(!m ? "" : m.from === "pile" ? "pile" : m.from[0] + m.i, "h" + Math.max(0, bestSave(mine).i), "h0"); };

  /* ---------- the player at the TV ---------- */
  let give = null; // hands over what they decided
  const press = (what) => {
    if (!give || busy) return;
    if (what.to !== undefined) { if (sel && target(what.to)) { const m = { ...sel, to: what.to }; sel = null; give({ do: "play", ...m }); } return; }
    if (what.save !== undefined) { const i = sel.i; sel = null; give({ do: "save", i, to: what.save }); return; }
    if (sel) { sel = null; paint(); focus(what.from === "pile" ? "pile" : what.from[0] + what.i); return; } // pressed again: put it back
    const at = spots(g, cardAt(mine, what)); if (what.from !== "hand" && at.length === 1) { give({ do: "play", ...what, to: at[0] }); return; }
    sel = what; paint(); focus(...at.map((i) => "t" + i), "s" + (what.from === "hand" ? bestSave({ hand: [mine.hand[what.i]], saved: mine.saved }).to : 0));
  };
  plates.forEach((b, i) => { b.onclick = () => press({ to: i }); }); if (me) me.well.onclick = () => press({ from: "pile" });

  // The arrows stay on the cards and the piles. Only up from the top goes to the back button, so nobody leaves by pressing right once too often.
  const arrows = (e) => {
    if (!stage.isConnected) { window.removeEventListener("keydown", arrows, true); return; }
    const at = document.activeElement, way = e.key.startsWith("Arrow") ? e.key.slice(5) : ""; if (!way || document.querySelector(".set-sheet, .csh") || (at !== document.body && !stage.contains(at))) return;
    const list = [...stage.querySelectorAll(stage.querySelector(".gt-ask") ? ".gt-ask button" : "button:not(:disabled)")], mid = (b) => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    if (!list.length) { if (way === "Up" && me && !give) return; } else if (!list.includes(at)) list[0].focus({ preventScroll: true });
    else {
      const [ax, ay] = mid(at), side = way === "Left" || way === "Right", sign = way === "Left" || way === "Up" ? -1 : 1; let best = null, score = Infinity;
      for (const b of list) { if (b === at) continue; const [x, y] = mid(b), along = (side ? x - ax : y - ay) * sign, off = Math.abs(side ? y - ay : x - ax); if (along < 12 * k || (!side && along < 60 * k)) continue; const s = along + off * (side ? 2 : .6); if (s < score) { score = s; best = b; } }
      if (best) best.focus({ preventScroll: true }); else if (way === "Up") return;
    }
    e.preventDefault(); e.stopPropagation();
  };
  if (me) { window.addEventListener("keydown", arrows, true); window.addEventListener("gamesroom:leave", () => window.removeEventListener("keydown", arrows, true), { once: true }); }

  /* ---------- the phones ---------- */
  let ask = null; // { id, pid, ms, until } while a phone has something to decide
  const tell = (p, msg) => p.remote && party.room?.to(p.id, { t: "gg", ...msg });
  const push = () => g.who.forEach((w, i) => {
    const p = order[i]; if (!p.remote) return; const own = ask?.pid === p.id, q = byId[now(g).id];
    tell(p, { step: "table", id: own ? ask.id : "", ms: own ? Math.max(1000, ask.until - performance.now()) : 0, all: TURN_MS, mine: i === g.turn, who: q.name, piles: g.piles, top: last(w.pile), left: w.pile.length, hand: w.hand, saved: w.saved.map((s) => [last(s) ?? null, s.length]),
      prank: g.prank ? (own ? pranks(g) : []) : null, n: givable(w), others: g.who.filter((x) => x !== w).map((x) => ({ id: x.id, name: byId[x.id].name, top: last(x.pile), left: x.pile.length })) });
  });

  /** What this player does next: at the TV, on their phone, or worked out for a computer player. Never waits for ever. */
  async function decide(p, prank) {
    const auto = (skill) => (prank ? { do: "prank", ...choosePrank(g, skill) } : choose(g, skill));
    if (p.cpu) { await hold(prank ? 1300 : 750 + Math.random() * 450); return life.alive ? auto(p.skill) : null; }
    if (p.remote && !here(p)) { await hold(900); return life.alive ? auto(.5) : null; }
    return new Promise((done) => {
      const id = Math.random().toString(36).slice(2, 9), ms = p.remote ? TURN_MS : 0; let over = false, t = null;
      const end = (v) => { if (over) return; over = true; t?.stop(); give = null; ask = null; p.clock.style.width = "0"; p.seat.classList.remove("low"); party.room?.removeEventListener("from", on); window.removeEventListener("gamesroom:leave", bye); done(v); }, bye = () => end(null);
      const on = (e) => { const { pid, msg: m } = e.detail; if (pid === p.id && m?.t === "gg" && m.id === id && ok(m)) end({ do: m.do, from: m.from, i: m.i, to: m.to, what: m.what, at: m.at }); };
      const ok = (m) => (prank ? m.do === "prank" && pranks(g).includes(m.what) && (m.what === "draw" || g.who.some((w) => w.id === m.at && w.id !== p.id)) : m.do === "save" ? now(g).hand[m.i] !== undefined && m.to >= 0 && m.to < 4 : m.do === "play" && spots(g, cardAt(now(g), m)).includes(m.to));
      window.addEventListener("gamesroom:leave", bye);
      if (p.remote) {
        ask = { id, pid: p.id, until: performance.now() + ms }; party.room?.addEventListener("from", on); push();
        t = life.track(countdown(ms, (l) => { p.clock.style.width = `${l / ms * 100}%`; p.seat.classList.toggle("low", l < ms * .25); if (ms - l > 2500 && !here(p)) end(auto(.5)); }, () => end(prank ? auto(.5) : { do: "save", ...bestSave(now(g)) })));
      } else { give = end; if (prank) askPrank(end); else { myTurn = true; paint(); aim(); } }
    });
  }
  /** The player at the TV picks a prank, then who it's for. */
  function askPrank(end) {
    const box = h("div", { class: "gt-ask" }), show = (title, list) => { box.replaceChildren(h("b", {}, title), h("div", {}, list)); box.querySelector("button").focus({ preventScroll: true }); };
    const shut = (v) => { window.removeEventListener("gamesroom:leave", bye); box.remove(); end(v); }, bye = () => box.remove(); window.addEventListener("gamesroom:leave", bye, { once: true });
    const who = (what) => show(what === "give" ? `Who gets ${cards(givable(mine))}?` : "Swap with who?", g.who.filter((w) => w !== mine).map((w) => h("button", { type: "button", class: "gt-who", onclick: () => shut({ do: "prank", what, at: w.id }) }, chipEl(byId[w.id], "gt-chip"), what === "swap" ? cardEl(last(w.pile)) : null, h("span", {}, byId[w.id].name, h("small", {}, `${w.pile.length} left`)))));
    hush(); stage.append(box); show("Pick a prank", pranks(g).map((x) => h("button", { type: "button", onclick: () => (x === "draw" ? shut({ do: "prank", what: x }) : who(x)) }, h("strong", {}, PRANKS[x].name), h("small", {}, x === "give" && givable(mine) < 2 ? "Give 1 of your cards to somebody" : PRANKS[x].line))));
  }

  /* ---------- things that move ---------- */
  const spot = (el) => { const a = el.getBoundingClientRect(), s = stage.getBoundingClientRect(); return [(a.left + a.width / 2 - s.left) / k, (a.top + a.height / 2 - s.top) / k]; };
  const dy = () => parseFloat(stage.style.getPropertyValue("--dy")) || 0;
  /** A card flies from one place to another: [x, y] on the stage. */
  const send = async (el, [ax, ay], [bx, by], { ms = 480, from = 1, to = 1.25, end = 1 } = {}) => {
    if (document.hidden) return; fly.append(el); el.style.left = "-29px"; el.style.top = "-40px";
    const a = el.animate([{ transform: `translate(${ax}px, ${ay}px) scale(${from}) rotate(7deg)` }, { transform: `translate(${(ax + bx) / 2}px, ${Math.min(ay, by) - 40}px) scale(${to}) rotate(-6deg)`, offset: .55 }, { transform: `translate(${bx}px, ${by}px) scale(${end}) rotate(0deg)` }], { duration: ms, easing: "cubic-bezier(.4,.1,.4,1)", fill: "both" });
    await Promise.race([a.finished.catch(() => {}), hold(ms + 60)]); el.remove();
  };
  const placeOf = (p, m) => { // where a card starts from
    if (p !== me) return spot(m.from === "pile" ? p.well : p.seat.querySelector(".gt-chip")); return spot(stage.querySelector(`[data-k="${m.from === "pile" ? "pile" : m.from[0] + m.i}"]`) || p.seat); };
  const wake = (on) => stage.classList.toggle("awake", on);

  async function doPlay(p, m) {
    const from = placeOf(p, m), own = m.from === "pile", left0 = now(g).pile.length, r = playCard(g, m); if (!r) return; const t = towers[m.to];
    busy = true; sfx("card"); if (m.from !== "pile" || p.shown) paintSeats(); if (me) paintMine();
    await send(cardEl(r.card, "", r.value), from, [SPOT[m.to], dy() + FLOOR - t.next - 34], { end: .85 }); if (!life.alive) return;
    t.add(); sfx("land"); const v = { name: p.name, left: left0 - 1 };
    const b = plates[m.to]; b.querySelector("b").textContent = r.value; b.querySelector("i").textContent = r.full ? "Timber!" : `Needs ${r.value + 1}`; b.classList.remove("hop"); void b.offsetWidth; b.classList.add("hop");
    if (own) { sfx("own"); if (left0 - 1 > 0 && left0 < 4) say(line("close", v)); else say(line("own", v), !r.full); }
    else if (r.more) { sfx("more"); say(line("hand", v)); }
    else if (!r.full) say(line(r.value > 8 ? "high" : "low", v), false);
    await hold(r.full ? 520 : 260); if (!life.alive) return;
    if (r.full) { p.woke = true; await topple(m.to); }
    busy = false; if (life.alive) paint();
  }
  const paintSeats = () => { const b = myTurn; myTurn = false; paintTops(); myTurn = b; };
  const paintTops = () => g.who.forEach((w, i) => { const p = order[i], top = last(w.pile), key = `${top}/${w.pile.length}`; p.left.textContent = `${w.pile.length} left`; if (p.shown !== key) { p.shown = key; p.well.replaceChildren(top === undefined ? "" : cardEl(top)); } });
  /** The twelfth layer: down it all comes, and the dragon wakes up. */
  async function topple(i) {
    towers[i].fall(); sfx("crash"); stage.classList.add("quake"); await hold(420); if (!life.alive) return;
    wake(true); sfx("roar"); shout(line("roar"), "", "roar"); await hold(1900); if (!life.alive) return;
    stage.classList.remove("quake"); plates[i].querySelector("b").textContent = "0"; plates[i].querySelector("i").textContent = "Needs 1";
  }
  async function prank(p) {
    push(); paint(); shout(p === me ? "Pick a prank" : `${p.name} gets a prank`, p.remote ? "It’s on your phone" : ""); if (p.cpu) await hold(500);
    const a = await decide(p, true); if (!a || !life.alive) return; const q = a.at && byId[a.at], r = doPrank(g, a.what, a.at); if (!r) return;
    shout(PRANKS[a.what].name, line(a.what, { name: p.name, other: q?.name, n: r.n }).replace(/^./, (x) => x.toUpperCase())); sfx(a.what); push();
    const A = spot(p.well), B = q && spot(q.well);
    if (a.what === "give") for (const c of r.cards) { await send(cardEl(c), A, B, { ms: 520 }); if (!life.alive) return; }
    else if (a.what === "swap") await Promise.all([send(cardEl(r.cards[0]), A, B, { ms: 800, to: 1.7 }), send(cardEl(r.cards[1]), B, A, { ms: 800, to: 1.3 })]);
    paintTops(); if (me) paintMine(); await hold(1500); if (!life.alive) return;
    hush(); wake(false); say(line("sleep"));
  }

  /* ---------- the game ---------- */
  towers.forEach((t, i) => t.set(g.piles[i])); paint(); push(); say(line("start")); await hold(1500); if (!life.alive) return;
  let was = -1;
  while (!g.winner && life.alive) {
    const p = byId[now(g).id];
    if (g.turn !== was) { was = g.turn; startTurn(g); sfx("turn"); paint(); push(); await hold(p === me ? 150 : 350); if (!life.alive) return; }
    if (g.prank) { await prank(p); if (!life.alive) return; paint(); push(); continue; }
    const a = await decide(p, false); if (!a || !life.alive) return;
    if (a.do === "save") {
      const w = now(g), c = w.hand[a.i], from = placeOf(p, { from: "hand", i: a.i }), to = p === me ? spot(stage.querySelector(`[data-k="s${a.to}"]`)) : null;
      saveCard(g, a.i, a.to); myTurn = false; sfx("save"); paint(); push();
      if (to) await send(cardEl(c), from, to, { ms: 320, to: 1.1 }); else { say(line("save", { name: p.name }), false); await hold(420); }
      if (!life.alive) return; paint();
    } else { await doPlay(p, a); if (!life.alive) return; push(); if (p === me && !g.prank && !g.winner) paint(); }
    if (g.winner || g.prank) myTurn = false;
  }
  if (!life.alive) return;

  /* ---------- somebody's pile is gone ---------- */
  const win = byId[g.winner]; myTurn = false; g.who.forEach((w, i) => { order[i].score = scoreOf(g, w); });
  wake(true); win.seat.classList.add("win"); said.replaceChildren(); shout(win === me ? "You win!" : `${win.name} wins!`, "Not a card left. Greedy guts!"); sfx("win");
  order.forEach((p) => tell(p, { step: "end", won: p === win, who: win.name, left: g.who.find((w) => w.id === p.id).pile.length, score: p.score }));
  towers.forEach((t, i) => setTimeout(() => life.alive && t.fall(), 250 + i * 260)); setTimeout(() => life.alive && sfx("crash"), 260);
  await hold(4200); if (!life.alive) return;
  window.removeEventListener("resize", place);
  if (!win.woke) earn("dragon", win);
  finish(ui.body, game, players, { lines: [`${win.name} got rid of all ${length} cards.`], onAgain: () => play(root, game), end: { winners: [win] } });
}
