// DON'T COUNT YOUR CHICKENS (Kevin 2026-12-27 asked for "a deal or no deal style game" and picked the henhouse). Twenty-four eggs, each with a price
// inside, from one dollar to a million. Everybody keeps an egg without knowing what's in it, then they take turns cracking the others. Seven times the
// fox makes an offer, the same for everybody, and each player says in secret: sell it, or sit on it. Whoever sells sees what they gave away and
// chooses the next egg to crack. The most money wins. One person on their own plays three computer players (lib/rivals.js).
// The sums: lib/henhouse.js. The fox: lib/foxshow.js. Phones: phone/chickens.js. The stage is 1600 x 900 units, scaled to the screen (css/chickens.css).
import { h, shuffle, countdown, lifecycle, timerBar } from "../lib/util.js";
import { shell, intro, finish } from "../lib/ui.js";
import { earn } from "../lib/trophies.js";
import { gamePlayers, isParty, collect, party, phoneWait } from "../lib/party.js";
import { chipEl } from "../lib/players.js";
import { lookFelt } from "../lib/looks.js";
import { soundSet } from "../lib/fx.js";
import { themeSong, musicStart } from "../lib/music.js";
import { playFilm, warm as warmFilm } from "../lib/film.js";
import { EGG, barnDance } from "../lib/henfilm.js";
import { brief } from "../lib/brief.js";
import { withRivals, think } from "../lib/rivals.js";
import { foxSays, foxPic, warmFox } from "../lib/foxshow.js";
import { LOW, HIGH, EGGS, OFFERS, cash, rounds, offer, sting } from "../lib/henhouse.js";
import { QUIPS } from "../data/henquips.js";

const PICK_MS = 25_000, CRACK_MS = 20_000, SELL_MS = 25_000;
const NEST = [142, 386, 631, 876, 1124, 1369, 1615, 1860], NK = 1632 / 2048; // the middle of each nesting box in the painting, and how much smaller it's drawn
const MIDDLE = [3, 4, 2, 5, 1, 6, 0, 7]; // fewer than eight players sit in the middle boxes
const names = (l) => (l.length < 2 ? l[0] || "" : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`);
const NUM = ["No", "One", "Two", "Three", "Four", "Five", "Six"];
const DIR = "/brand/chickens/";
const warm = () => Promise.all(["barn", "nests", "egg", "open"].map((n) => { const i = new Image(); i.src = `${DIR}${n}.webp`; return i.decode().catch(() => {}); }));
const sfx = soundSet({ pick: "join", turn: "turn", crack: "g-crunch", open: "chess", cheer: [["right", 0, .7]], ouch: "awww", million: [["boom", 0], ["awww", .3]], tick: "lockin", offer: "register", sold: [["register"], ["applause", .2, .6]], sit: "stamp", drum: "drum", win: "applause", swap: "swipe" });

let filmShown = false; // "The Million Dollar Egg" plays before the first game only

export default async function play(root, game) {
  const life = lifecycle();
  delete document.body.dataset.felt; // the lobby keeps its usual look
  const loading = warm(), ui = shell(root, game);
  warmFox("welcome", "goose");
  const film = !filmShown; if (film) warmFilm(EGG); else themeSong("chickensong", "hoedown"); // sung on the start screen, unless the film is about to play
  await intro(ui.body, game, { rules: ["24 eggs, and a price inside each one: from $1 to $1,000,000.", "Keep one egg. Nobody knows what’s in it, not even you.", "Take turns cracking the others. Every price you see is one you haven’t got.",
    "The fox makes seven offers. In secret, sell him your egg or sit on it.", "Sell and you see what you gave away, and you choose the next egg to crack.", "The most money wins."] });
  if (!life.alive) return;
  ui.body.querySelector(".lobby3")?.remove(); // the lounge music plays for as long as a lobby is on the page
  lookFelt("hens");
  if (film) { filmShown = true; if (isParty(gamePlayers())) phoneWait("Eyes on the TV. She’s nearly there!"); await playFilm(EGG, gamePlayers()); if (!life.alive) return; }
  musicStart("hoedown"); warmFilm(barnDance());
  await brief(game); if (!life.alive) return;
  await loading; if (!life.alive) return;

  const players = withRivals(gamePlayers().slice(0, 8)), remote = isParty(players), n = players.length, plan = rounds(n);
  const prices = shuffle([...LOW, ...HIGH]), eggs = prices.map((price, i) => ({ no: i + 1, price, open: false, own: null }));
  const shelf = () => eggs.filter((e) => !e.own && !e.open), hidden = () => eggs.filter((e) => !e.open), sitting = () => players.filter((p) => !p.sold);
  players.forEach((p) => { p.score = 0; p.sold = false; p.egg = null; });
  const tell = (p, msg, keep = true) => p.remote && party.room?.to(p.id, { t: "ck", ...msg }, keep), tellAll = (msg) => players.forEach((p) => tell(p, typeof msg === "function" ? msg(p) : msg));
  const here = (p) => !p.remote || party.online().some((x) => x.pid === p.id);

  /* ---------- the henhouse ---------- */
  const tick = timerBar(), left = h("i"), time = h("div", { class: "hh-time" }, left), count = h("div", { class: "hh-count" });
  const bar = { el: tick.el, set(f) { tick.set(f); left.style.width = f * 100 + "%"; time.classList.toggle("on", f > 0); time.classList.toggle("low", f > 0 && f < .25); } };
  const lay = h("div", { class: "hh-eggs" }), text = h("div", { class: "hh-text", "aria-live": "polite" }), fox = h("img", { class: "hh-fox", src: foxPic("host"), alt: "", draggable: "false" });
  const price = new Map(), board = (list, x) => h("div", { class: "hh-board", style: { left: x + "px" } }, list.map((v) => { const d = h("div", {}, h("span", {}, cash(v))); price.set(v, d); return d; }));
  const main = h("div", { class: "hh-main" }, board(LOW, 62), board(HIGH, 1290), lay, count, fox, text);
  const seats = MIDDLE.slice(0, n).sort((a, b) => a - b), nest = h("div", { class: "hh-nests" }), fronts = [];
  players.forEach((p, i) => {
    const x = NEST[seats[i]] * NK * 1.024 - 16;
    p.chip = chipEl(p, "hh-chip"); p.nest = h("div", { class: "hh-own" }); p.state = h("b", {}, "");
    p.box = h("div", { class: "hh-seat", style: { left: x + "px" } }, p.chip, p.nest); p.name2 = h("div", { class: "hh-name", style: { left: x + "px" } }, h("span", { style: { fontSize: `${Math.max(17, Math.min(28, Math.floor(330 / p.name.length)))}px` } }, p.name), p.state);
    nest.append(p.box); fronts.push(p.name2);
  });
  nest.append(h("div", { class: "hh-front" }), time, ...fronts);
  const stage = h("div", { class: "hh-stage", id: "hh" }, h("div", { class: "hh-bg" }), main, nest);
  let placed = false;
  const place = () => {
    if (!stage.isConnected && placed) { window.removeEventListener("resize", place); return; }
    const x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0, k = Math.min(w / 1600, innerHeight / 900), tall = innerHeight / k;
    stage.style.transform = `translate(${x0 + w / 2 - 800 * k}px, 0) scale(${k})`; stage.style.height = tall + "px"; stage.style.setProperty("--dy", `${(tall - 900) / 2}px`);
  };
  ui.body.replaceChildren(bar.el, stage); place(); placed = true; window.addEventListener("resize", place);

  const hold = (ms, skip = false) => new Promise((done) => {
    const t = life.track(countdown(ms, null, () => end())), key = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); end(); } };
    function end() { t.stop(); window.removeEventListener("keydown", key); stage.removeEventListener("click", end); window.removeEventListener("gamesroom:leave", end); done(); }
    window.addEventListener("gamesroom:leave", end);
    if (skip) setTimeout(() => { window.addEventListener("keydown", key); stage.addEventListener("click", end); }, 400);
  });
  /** What stands beside the fox: a line of his, a line under it, or a big price, and any buttons. */
  const say = (top, under = "", big = "", mood = "host", ...more) => {
    if (!fox.src.endsWith(foxPic(mood))) fox.src = foxPic(mood);
    fox.classList.remove("hop"); void fox.offsetWidth; fox.classList.add("hop");
    text.replaceChildren(...[top && h("p", { class: "hh-say" }, top), big && h("div", { class: "hh-cash" }, big), under && h("p", { class: "hh-sub" }, under), ...more].filter(Boolean));
  };
  const state = (p, t = "", cls = "") => { p.state.textContent = t; p.name2.className = `hh-name ${cls}`; };
  const rest = () => players.forEach((p) => { if (p.sold) state(p, `Sold ${cash(p.score)}`, "sold"); else state(p, p.egg ? "Sitting" : ""); p.box.classList.remove("on"); });

  // Two shelves. When the eggs that are kept have gone, the others spread out along them.
  const put = () => {
    const list = eggs.filter((e) => !e.own), per = Math.ceil(list.length / 2), step = 856 / per, w = Math.min(98, step * .95);
    list.forEach((e, i) => { const r = i < per ? 0 : 1, len = r ? list.length - per : per; Object.assign(e.el.style, { left: `${804 + ((i % per) - (len - 1) / 2) * step - w / 2}px`, top: `${(r ? 406 : 212)}px`, "--w": 0 }); e.el.style.setProperty("--w", w + "px"); });
  };
  const eggPic = (e, own) => h("div", { class: "hh-egg" }, h("img", { src: `${DIR}egg.webp`, alt: "", draggable: "false" }), h("b", {}, e.no));
  eggs.forEach((e) => { e.el = h("button", { type: "button", class: "hh-spot", disabled: true, "aria-label": `Egg ${e.no}` }, eggPic(e)); lay.append(e.el); });
  put();

  // The arrows stay on the shelves (left and right go along the eggs, up and down change shelf) or on the two buttons. Only up from the top goes to the
  // back button, so nobody throws a game away by pressing right and OK once too often.
  const arrows = (e) => {
    if (!stage.isConnected) { window.removeEventListener("keydown", arrows, true); return; }
    const at = document.activeElement, way = e.key.startsWith("Arrow") ? e.key.slice(5) : "";
    if (!way || document.querySelector(".set-sheet, .csh") || (at !== document.body && !stage.contains(at))) return;
    const all = [...stage.querySelectorAll("button:not(:disabled)")], k = all.indexOf(at); let to = null;
    if (!all.length) { if (way === "Up") return; }
    else if (k < 0) to = all[0];
    else if (way === "Left") to = all[(k + all.length - 1) % all.length];
    else if (way === "Right") to = all[(k + 1) % all.length];
    else {
      const a = at.getBoundingClientRect(), far = (b) => Math.abs(b.getBoundingClientRect().left - a.left);
      const rows = all.filter((b) => { const d = b.getBoundingClientRect().top - a.top; return way === "Up" ? d < -20 : d > 20; });
      to = rows.sort((x, y) => far(x) - far(y))[0]; if (!to && way === "Up") return;
    }
    e.preventDefault(); e.stopPropagation(); to?.focus({ preventScroll: true });
  };
  window.addEventListener("keydown", arrows, true); window.addEventListener("gamesroom:leave", () => window.removeEventListener("keydown", arrows, true), { once: true });
  /** Somebody picks an egg: on the TV with the remote, or on their phone. Never waits for ever: after ms, or when a phone has gone, it's any egg. */
  const chooseEgg = (p, from, ms, msg) => p.cpu ? hold(1500).then(() => (life.alive ? from[Math.floor(Math.random() * from.length)] : null)) : new Promise((done) => {
    const id = Math.random().toString(36).slice(2, 9), any = () => from[Math.floor(Math.random() * from.length)]; let over = false;
    const t = life.track(countdown(ms, (l) => { bar.set(l / ms); if (ms - l > 2500 && !here(p)) end(any()); }, () => end(any())));
    const on = (e) => { const { pid, msg: m } = e.detail; if (pid !== p.id || m?.t !== "answer" || m.id !== id) return; const egg = from.find((x) => x.no === +m.value); if (egg) end(egg); };
    const bye = () => end(null);
    function end(egg) { if (over) return; over = true; t.stop(); bar.set(0); party.room?.removeEventListener("from", on); window.removeEventListener("gamesroom:leave", bye); eggs.forEach((e) => { e.el.disabled = true; e.el.onclick = null; }); stage.classList.remove("choosing"); done(egg); }
    window.addEventListener("gamesroom:leave", bye);
    if (p.remote) { party.room?.addEventListener("from", on); tell(p, { id, ms, eggs: from.map((e) => e.no), ...msg }); }
    else { stage.classList.add("choosing"); from.forEach((e) => { e.el.disabled = false; e.el.onclick = (ev) => { ev.stopPropagation(); end(e); }; }); from[Math.floor(from.length / 4)].el.focus({ preventScroll: true }); }
  });
  /** An egg goes into its owner's nesting box. */
  const keep = (p, e) => { e.own = p.id; p.egg = e; e.el.classList.add("gone"); p.nest.replaceChildren(eggPic(e)); p.nest.classList.add("in"); state(p, `Egg ${e.no}`); sfx("pick"); };

  /** Open one egg, wherever it is. */
  async function crack(e, slow = false) {
    const spot = e.own ? players.find((p) => p.id === e.own).nest : e.el, d = price.get(e.price), kind = sting(e.price);
    spot.classList.add(slow ? "slow" : "shake"); if (slow) sfx("drum"); await hold(slow ? 1700 : 650); if (!life.alive) return kind;
    e.open = true; spot.classList.remove("shake", "slow"); spot.classList.add("open"); sfx("crack");
    spot.replaceChildren(h("div", { class: "hh-egg" }, h("img", { src: `${DIR}open.webp`, alt: "", draggable: "false" })), h("i", { class: kind === "million" || kind === "ouch" ? "hot" : "" }, e.own || e.price < 100_000 ? cash(e.price) : e.price === 1_000_000 ? "$1M" : `$${e.price / 1000}K`)); // short on the shelf, where twelve sit side by side
    d.className = "hit"; setTimeout(() => { d.className = "gone"; }, 900);
    return kind;
  }
  const decks = {}, quip = (kind, p) => { // the lines with a name in them are only for somebody who has one
    const named = !!p; if (!decks[kind]?.length) decks[kind] = shuffle(QUIPS[kind].filter((l) => named || !l.includes("{name}"))); return decks[kind].pop().replaceAll("{name}", named ? p.name : "you"); };
  const told = new Set(), fox1 = async (id, opts) => { told.add(id); await foxSays(ui.body, life, id, opts); };
  /** The fox has something to say about some prices, once a game each. True if he took over the screen. */
  async function react(e, kind) {
    const id = kind === "million" ? "million" : kind === "ouch" && !told.has("tail") ? "tail" : kind === "dollar" ? "dollar" : kind === "tiny" && !told.has("peanuts") && Math.random() < .4 ? "peanuts" : "";
    if (!id || told.has(id)) return false;
    tellAll({ step: "watch" }); await fox1(id); return true;
  }

  /* ---------- everybody keeps an egg ---------- */
  say("Settle down, settle down.", "");
  tellAll({ step: "watch", big: "Welcome to the henhouse", text: "Eyes on the TV." });
  await hold(1300); if (!life.alive) return;
  await fox1("welcome"); if (!life.alive) return;
  if (!remote) {
    say("Pick an egg to keep.", "You won’t see what’s in it until the end."); const e = await chooseEgg(players[0], shelf(), 60_000); if (!e || !life.alive) return; keep(players[0], e);
    for (const p of players) if (p.cpu) { await hold(450); if (!life.alive) return; keep(p, shuffle(shelf())[0]); }
  } else {
    say("Everybody pick an egg to keep.", "It’s on your phone. First in gets it."); players.forEach((p) => state(p, "Choosing"));
    await new Promise((done) => { // all at once: whoever is first gets the egg, and it goes from the other phones
      const id = Math.random().toString(36).slice(2, 9), left = () => players.filter((p) => !p.egg);
      const t = life.track(countdown(PICK_MS, (l) => bar.set(l / PICK_MS), () => end()));
      const on = (ev) => { const { pid, msg: m } = ev.detail; if (m?.t !== "answer" || m.id !== id) return; const p = players.find((x) => x.id === pid), e = eggs[+m.value - 1]; if (!p || p.egg || !e) return;
        if (e.own) { tell(p, { step: "taken", eggs: [e.no] }, false); return; }
        keep(p, e); tell(p, { step: "mine", egg: e.no }); left().forEach((q) => tell(q, { step: "taken", eggs: [e.no] }, false)); if (!left().length) end(); };
      const bots = think(players, PICK_MS, () => true, { from: .1, to: .35, onAnswer: (pid) => on({ detail: { pid, msg: { t: "answer", id, value: shuffle(shelf())[0].no } } }) });
      function end() { t.stop(); bots.stop(); bar.set(0); party.room?.removeEventListener("from", on); window.removeEventListener("gamesroom:leave", end); done(); }
      party.room?.addEventListener("from", on); window.addEventListener("gamesroom:leave", end);
      players.forEach((p) => tell(p, { step: "pick", id, ms: PICK_MS, eggs: eggs.map((e) => e.no) }));
    });
    if (!life.alive) return;
    for (const p of players) if (!p.egg) { const e = shuffle(shelf())[0]; keep(p, e); tell(p, { step: "mine", egg: e.no, late: true }); }
  }
  await hold(700); put(); say("Lovely choices. Terrible, but lovely.", ""); await hold(1900); if (!life.alive) return;

  /* ---------- crack some eggs, hear an offer, seven times ---------- */
  let turn = 0; const first = []; // whoever has just sold goes first
  const offers = shuffle(["goose", "wallet", "face", "cash", "mother", "hens"]);
  for (let r = 0; r < OFFERS && life.alive; r++) {
    for (let k = plan[r]; k > 0; k--) {
      const p = first.shift() || players[turn++ % n]; rest(); p.box.classList.add("on"); state(p, p.remote || p.cpu ? "Cracking" : "Your turn", "on");
      say(`${p.name}, crack an egg.`, k === 1 ? "Then you’ll hear my offer." : `${NUM[k]} more before my offer.`); sfx("turn");
      const from = shelf();
      players.forEach((q) => q !== p && tell(q, { step: "wait", big: `${p.name} is choosing`, text: "Hope for something small.", egg: q.sold ? 0 : q.egg.no, won: q.sold ? q.score : 0 }));
      const e = await chooseEgg(p, from, !remote ? 90_000 : CRACK_MS, { step: "crack", left: k, own: p.sold ? 0 : p.egg.no }); if (!e || !life.alive) return;
      if (p.remote) tell(p, { step: "watch", big: `Egg ${e.no}`, text: "Here it goes." });
      const kind = await crack(e); if (!life.alive) return;
      sfx(kind === "million" ? "million" : kind === "ouch" ? "ouch" : kind === "dear" ? "" : "cheer");
      say(quip(kind === "dollar" ? "tiny" : kind, p), "", cash(e.price), kind === "million" || kind === "ouch" ? "cry" : kind === "tiny" || kind === "dollar" ? "peg" : "host");
      await hold(kind === "million" || kind === "ouch" ? 2300 : 1900, true); if (!life.alive) return;
      await react(e, kind); if (!life.alive) return;
    }
    /* the offer */
    rest(); count.textContent = `Offer ${r + 1} of ${OFFERS}`;
    const amount = offer(hidden().map((e) => e.price), r, Math.random()), inn = sitting(), id = r === OFFERS - 1 ? "final" : offers[r];
    warmFox("sold", offers[r + 1] || "two");
    tellAll({ step: "watch", big: "The fox is on the phone", text: "Here comes an offer." });
    await fox1(id); if (!life.alive) return;
    sfx("offer");
    // the computer players: happier to sell late in the game, and when the offer is close to what an egg is worth on average
    const worth = hidden().reduce((t, e) => t + e.price, 0) / hidden().length, cpu = (p) => (Math.random() < (r / OFFERS) * Math.min(1.2, amount / worth) * (1.1 - p.skill * .8) ? "sell" : "sit"), locked = (pid) => { state(players.find((x) => x.id === pid), "Locked in", "lock"); sfx("tick"); };
    const secret = (p) => { if (!p.sold && p.cpu) state(p, "Thinking"); };
    let sellers = [];
    if (!remote) {
      const p = players[0], bots = think(inn, SELL_MS, cpu, { onAnswer: locked, from: .1, to: .3 }); players.forEach(secret); let mine = [];
      if (p.sold) { say("For any egg I’ll pay", "Sell it or sit on it? It’s a secret.", cash(amount), "phone"); await hold(3000, true); }
      else mine = await new Promise((done) => {
        const end = (v) => { window.removeEventListener("gamesroom:leave", bye); done(v ? [p] : []); }, bye = () => end(false);
        const b = (cls, t, v) => h("button", { type: "button", class: `hh-btn ${cls}`, onclick: (e) => { e.stopPropagation(); end(v); } }, t), sit = b("sit", "Sit on it", false);
        window.addEventListener("gamesroom:leave", bye);
        say(`For egg ${p.egg.no} I’ll give you`, "", cash(amount), "phone", h("div", { class: "hh-btns" }, b("sell", "Sell it", true), sit)); sit.focus({ preventScroll: true });
      });
      const said = bots.done(); sellers = inn.filter((q) => mine.includes(q) || said.get(q.id)?.value === "sell");
    } else {
      say(inn.length > 1 ? "For any egg I’ll pay" : `For egg ${inn[0].egg.no} I’ll pay`, "Sell it or sit on it? It’s a secret.", cash(amount), "phone");
      players.forEach((p) => { if (!p.sold) state(p, "Thinking"); else tell(p, { step: "wait", big: cash(amount), text: `That’s his offer. You sold for ${cash(p.score)}.` }); });
      const got = await collect(inn, (p) => ({ kind: "buttons", look: "hens", skin: "lk-hens", amount, egg: p.egg.no, last: r === OFFERS - 1, best: Math.max(...hidden().map((e) => e.price)), left: hidden().length, buttons: [{ id: "sell", label: "Sell it" }, { id: "sit", label: "Sit on it" }] }),
        { ms: SELL_MS, bar, cpu, onAnswer: locked });
      sellers = inn.filter((p) => got.get(p.id)?.value === "sell");
    }
    if (!life.alive) return; bar.set(0);
    if (!sellers.length) {
      rest(); sfx("sit");
      if (!told.has("nobody") && r > 0 && r < OFFERS - 1) await fox1("nobody"); else { say(quip("sit", inn[0]), r < OFFERS - 1 ? "Back to the eggs." : "", "", "peg"); await hold(2000, true); }
      if (!life.alive) return; continue;
    }
    sellers.forEach((p) => { p.sold = true; p.score = amount; }); rest(); sfx("sold");
    if (!told.has("sold")) await fox1("sold");
    else { say(`Sold! Thank you, ${names(sellers.map((p) => p.name))}.`, "", cash(amount), "smug"); await hold(2200, true); }
    if (!life.alive) return;
    for (const p of sellers) { // what did they give away?
      say(`So what was in ${p.name}’s egg?`, "", "", "smug"); p.box.classList.add("on"); await hold(900); const kind = await crack(p.egg, true); if (!life.alive) return;
      const good = amount >= p.egg.price; sfx(good ? "cheer" : "ouch"); p.box.classList.remove("on");
      say(quip(good ? "goodsale" : "badsale", p), "", cash(p.egg.price), good ? "cry" : "smug"); tell(p, { step: "sold", won: amount, egg: p.egg.price, next: r < OFFERS - 1 && sitting().length > 0 });
      await hold(2700, true); if (!life.alive) return; if (kind === "million") { await react(p.egg, kind); if (!life.alive) return; }
      first.push(p);
    }
    if (!sitting().length) break;
  }
  if (!life.alive) return;

  /* ---------- whoever is still sitting opens their egg ---------- */
  let inn = sitting(); const last = shelf()[0]; rest();
  if (inn.length) {
    tellAll({ step: "watch", big: "This is it", text: "Eyes on the TV." });
    if (inn.length === 1 && last) { // two eggs left: theirs, and one on the shelf
      const p = inn[0]; await fox1("two"); if (!life.alive) return;
      let swap = false; p.box.classList.add("on"); state(p, "Deciding", "on");
      if (p.remote) { say(`${p.name}, swap your egg?`, `Keep egg ${p.egg.no}, or swap it for egg ${last.no}.`, "", "hen"); const got = await collect([p], { kind: "buttons", look: "hens", skin: "lk-hens", swap: last.no, egg: p.egg.no, buttons: [{ id: "swap", label: `Swap for egg ${last.no}` }, { id: "keep", label: `Keep egg ${p.egg.no}` }] }, { ms: SELL_MS, bar }); swap = got.get(p.id)?.value === "swap"; }
      else if (p.cpu) { say(`${p.name}, swap your egg?`, `Keep egg ${p.egg.no}, or swap it for egg ${last.no}.`, "", "hen"); await hold(2600); swap = Math.random() < .5; }
      else swap = await new Promise((done) => {
        const end = (v) => { window.removeEventListener("gamesroom:leave", bye); done(v); }, bye = () => end(false), b = (cls, t, v) => h("button", { type: "button", class: `hh-btn ${cls}`, onclick: (e) => { e.stopPropagation(); end(v); } }, t), k = b("sit", `Keep egg ${p.egg.no}`, false);
        window.addEventListener("gamesroom:leave", bye); say("Want to swap your egg?", "One of these is worth more than the other.", "", "hen", h("div", { class: "hh-btns" }, b("sell", `Swap for egg ${last.no}`, true), k)); k.focus({ preventScroll: true });
      });
      if (!life.alive) return; bar.set(0);
      if (swap) { const old = p.egg; old.own = null; old.el.classList.remove("gone"); keep(p, last); sfx("swap"); put(); }
      say(swap ? "Swapped! No going back." : "Keeping it. Fair enough.", "", "", "hen"); await hold(1700); if (!life.alive) return; p.box.classList.remove("on");
    }
    const middle = shelf()[0]; // everybody is glad if this one is small
    if (middle && inn.length > 1) { say("First, the egg nobody wanted.", "", "", "host"); await hold(1100); const kind = await crack(middle); if (!life.alive) return; sfx(kind === "million" || kind === "ouch" ? "ouch" : "cheer"); say(quip(kind === "dollar" ? "tiny" : kind), "", cash(middle.price), kind === "million" ? "cry" : "host"); await hold(2100, true); if (!life.alive) return; if (kind === "million") { await react(middle, kind); if (!life.alive) return; } }
    inn = [...inn].sort((a, b) => a.egg.price - b.egg.price);
    for (const p of inn) {
      p.box.classList.add("on"); say(`${p.name}’s egg is worth…`, "", "", "hen"); await hold(900); await crack(p.egg, true); if (!life.alive) return;
      p.score = p.egg.price; state(p, cash(p.score), "sold"); const good = p.score >= 50_000; sfx(good ? "win" : p.score < 5000 ? "ouch" : "cheer");
      say(quip(p.score === 1_000_000 ? "jackpot" : good ? "rich" : "poor", p), "", cash(p.score), good ? "cry" : "smug"); tell(p, { step: "opened", won: p.score }); await hold(3000, true); if (!life.alive) return; p.box.classList.remove("on");
    }
  }

  /* ---------- the money ---------- */
  const top = Math.max(...players.map((p) => p.score)), best = players.filter((p) => p.score === top), who = names(best.map((p) => p.name));
  best.forEach((p) => p.box.classList.add("win")); sfx("win");
  tellAll((p) => ({ step: best.includes(p) ? "won" : "over", won: p.score, who, top }));
  await foxSays(ui.body, life, { scene: "stage", fox: top >= 50_000 ? "host" : "smug", rows: [`*${best.length < 4 ? who : `${best.length} players`} ${best.length > 1 ? "win" : "wins"}`, "*" + cash(top) + "!", best.length > 1 ? "Each. I need to lie down." : top >= 100_000 ? "I need to lie down." : "The rest of you, sweep up."] }, { hold: 1.2 });
  if (!life.alive) return;
  if (isParty(players)) phoneWait("Eyes on the TV. It’s a barn dance!");
  await playFilm(barnDance({ winners: best, cash: cash(top) }), players); if (!life.alive) return;
  window.removeEventListener("resize", place);
  players.forEach((p) => p.score === 1_000_000 && earn("egg", p));
  finish(ui.body, game, players, { lines: [`${who} went home with ${cash(top)}${best.length > 1 ? " each" : ""}.`], onAgain: () => play(root, game), end: { winners: best } });
}
