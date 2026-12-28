// CAPITALISM (Classic hub, Kevin 2026-12-06): a cheeky, slightly dark property game set in the city of Greedwich.
// Roll two dice round 40 spaces. Buy streets and Big Industries, or throw them to a live bidding war.
// Own a whole colour and its rent doubles; then build houses, a complex and a hotel. Scandals are read out on the TV,
// Insider Tips stay secret on your phone. Taxes go into the Tax Haven pot. Land on Under Audit (or get caught) and
// you're stuck till you lawyer up or roll a double. Run out of money and you're bust.
// The richest tycoon when the laps run out wins (or the last one standing). Solo: you against two computer tycoons.
// The board is lib/capisle.js, the pages lib/cappages.js, the flying comments lib/capfly.js, Payday lib/capday.js, the look css/capcity.css.
// All the game lives in one plain object S, so it can be saved and resumed.
import { isLandPhone } from "../../lib/landscape.js";
import { h, lifecycle, shuffle } from "../../lib/util.js";
import { shell, finish } from "../../lib/ui.js";
import { earn } from "../../lib/trophies.js";
import { gamePlayers, isParty, phoneWait, phoneTell } from "../../lib/party.js";
import { choose, wait, cpuPlayer, optionRow } from "../../lib/tablegame.js";
import { tableTheme } from "../../lib/classic3.js";
import { sfx, crowdStart, ambStart } from "../../lib/sfx-classic.js";
import { musicStart, pageMusic, themeSong } from "../../lib/music.js";
// each event page plays its own tune (Kevin 2026-12-07); the Bigs get theirs on their For Sale / Rent pages
const BIG_TUNE = { "Big Oil": "oil", "Big Tobacco": "tobacco", "Big Pharma": "pharma", "Big Tech": "tech", "Power Grab": "oil", "Tap Water Co": "pharma" };
const PAGE_TUNE = { haven: "haven", hall: "hall", audit: "audit", scandal: "gazette", tip: "tip", payday: "payday" };
import { lobbyWithSave, saver } from "../../lib/save.js";
import { playFilm, warm } from "../../lib/film.js";
import { TOWN_FILM } from "../../lib/capfilm.js";
import { winFilm } from "../../lib/capwinfilm.js";
import {
  SPACES, N, JAIL, DISTRICTS, inDistrict, BIGS, rents, floorCost, BIG_RENT, money, SCANDALS, TIPS, TIP_DECK,
  START_CASH, PAYDAY, LAWYER, BRIBE, NEXT_LABEL, A_LABEL,
} from "../../lib/capart.js";
import { isle, isleBoard, homePics, islePic, isleSign, setIsle, pct, inside, tileBox, spot, seat, plates, pieceEl } from "../../lib/capisle.js";
import { propertyPage, auctionPage, rentPage, taxPage, bustPage, scenePage, tradePage, empirePage, pagesIn, pagePics } from "../../lib/cappages.js";
import { flyPast, flyPics } from "../../lib/capfly.js";
import { payday } from "../../lib/capday.js";
import { TYCOONS, TYCOON, place, cityPic } from "../../data/capcast.js";
import { cutScene, cutFiles } from "../../lib/capcuts.js";
import { tyEl, preload, preloadCast } from "../../lib/capstage.js";
import { tycoonPicker, capOpening } from "../../lib/capopening.js";
import { bankerJingle, bankerPreload, bankLine, hasLines } from "../../lib/capbanker.js";

const LENGTHS = { quick: 12, std: 20, long: 999 };

let filmShown = false; // the intro film plays once per opening of the app

export default async function play(root, game) {
  const life = lifecycle();
  // Kevin 2026-12-07: the game moved too briskly, so every pause on the pages, auction and landings is stretched by PACE.
  const PACE = 1.5;
  const ui = shell(root, game);
  tableTheme("money");
  const len = optionRow("Game length", [{ id: "quick", label: "Quick · 12 laps" }, { id: "std", label: "Standard · 20 laps" }, { id: "long", label: "Last one standing" }], "cap:len", "quick");
  const film = !filmShown;
  if (film) warm(TOWN_FILM); else themeSong("greedwich", "capitalism"); // Kevin 2026-12-26: "Darling, Sit Down", sung once on the start screen; the first time it is in the film, and nothing else plays before it
  const kept = await lobbyWithSave(ui.body, game, {
    extra: h("div", { class: "tg-opts cap-opts" }, len),
    rules: ["Roll round Greedwich. Buy what you land on, or throw it to a bidding war.", "Own a whole colour and the rent doubles. Then build: houses first, then a hotel.", "Scandals hit everyone, Insider Tips stay secret. Go bust and you're out. Richest tycoon wins."],
  });
  if (!life.alive) return;
  const saved = kept && kept.v === 40 ? kept : null;
  if (film && !saved) { filmShown = true; const watching = gamePlayers().slice(0, 8); if (isParty(watching)) phoneWait("Eyes on the TV..."); await playFilm(TOWN_FILM, watching); if (!life.alive) return; }
  tableTheme("capglass"); // Kevin 2026-12-26: black glass behind the whole game (his own exception to "no black screens"); the lobby keeps its felt
  const music = musicStart("capitalism"); // Penthouse Hours loops quietly under the game (Kevin 2026-12-26)
  const humans = gamePlayers().slice(0, 8);
  const party = isParty(humans);
  const players = humans.map((p) => ({ ...p }));
  let ci = 0;
  while (players.length < 3) players.push(cpuPlayer(ci++, "")); // the computers are whichever tycoons are left (named in cast())
  const me = party ? null : players[0];

  /* ---------- the whole game state ---------- */
  const S = {
    v: 40, // spaces on the board: a game saved on the old 32-space board can't be carried on
    laps: +new URLSearchParams(location.search).get("laps") || LENGTHS[len.value()] || 12, // ?laps=2 = a short game for the tests
    lap: 1, turn: 0, pot: 0,
    own: {}, // space -> { by, floors, pledged }
    seen: {}, // streets the banker has already introduced (first landing)
    scandals: shuffle(SCANDALS.map((_, i) => i)), tips: shuffle(TIP_DECK.slice()),
    p: players.map((p) => ({ id: p.id, cash: START_CASH, pos: 0, out: false, jail: 0, tips: [], turns: 0, bust: 0 })),
  };
  if (saved && saved.p && saved.p.length === players.length) {
    // the human may come back with a new id: re-point their streets at today's ids
    const ids = new Map(saved.p.map((q, k) => [q.id, players[k].id]));
    Object.assign(S, saved);
    S.p.forEach((q, k) => { q.id = players[k].id; });
    for (const o of Object.values(S.own)) o.by = ids.get(o.by) || o.by;
    S.seen ||= {};
  }
  const store = saver(game, !party);
  /* ---------- everybody is one of the eight tycoons (Kevin 2026-12-26: "I love the characters!") ---------- */
  const setTy = (p, id) => { p.ty = id; if (p.cpu) p.name = TYCOON[id].name; };
  const chipEl = (p, cls) => tyEl(p.ty, cls); // the tycoon stands wherever a player's chip used to be
  async function cast() {
    const known = saved && S.ty && S.ty.length === players.length ? S.ty : null;
    if (known) players.forEach((p, k) => setTy(p, known[k]));
    else {
      const gone = {}, spare = () => shuffle(TYCOONS.map((t) => t.id).filter((id) => !gone[id]))[0], people = players.filter((p) => !p.cpu);
      const P1 = tycoonPicker(party ? "Pick on your phone. One of each, first in gets them." : "", party), stop = () => P1.close();
      addEventListener("gamesroom:leave", stop, { once: true }); addEventListener("hashchange", stop, { once: true });
      const got = (p, id) => { gone[id] = p.name; setTy(p, id); P1.take(id, p.name); sfx("capStamp"); };
      await Promise.all(people.map(async (p) => {
        if (!p.remote) return;
        for (let beaten = ""; !p.ty && life.alive;) {
          const m = await choose([p], null, { q: "Who will you be?", buttons: [{ id: "auto", label: "Surprise me" }], phone: () => ({ look: "capty", taken: { ...gone }, beaten }) });
          if (!life.alive) return;
          const a = m.get(p.id), id = TYCOON[a] ? a : spare(); if (gone[id]) { beaten = id; continue; }
          got(p, id); players.forEach((q) => q !== p && !q.ty && q.remote && phoneTell(q.id, { t: "bscaps", taken: { ...gone } }));
          phoneWait(`You're ${TYCOON[id].name}. Watch the TV!`, p.id);
        }
      }));
      for (const p of people) if (!p.ty && life.alive) got(p, await P1.pick());
      if (!life.alive) return;
      for (const p of players) if (!p.ty) { const id = spare(); setTy(p, id); gone[id] = p.name; }
      await wait(party ? 1800 : 700); removeEventListener("gamesroom:leave", stop); removeEventListener("hashchange", stop); stop();
    }
    S.ty = players.map((p) => p.ty); preloadCast(S.ty);
  }
  await cast();
  if (!life.alive) return;
  const P = (p) => S.p[players.indexOf(p)];
  const byId = (id) => players.find((p) => p.id === id);
  const alive = () => players.filter((p) => !P(p).out);
  const owned = (p) => Object.keys(S.own).map(Number).filter((i) => S.own[i].by === p.id);
  const hasSet = (p, d) => inDistrict(d).every((i) => S.own[i] && S.own[i].by === p.id);
  const worth = (p) => P(p).cash + owned(p).reduce((t, i) => { const s = SPACES[i], o = S.own[i]; return t + (o.pledged ? s.price / 2 : s.price) + (s.kind === "st" ? o.floors * floorCost(s.price) : 0); }, 0);
  const colorOf = (id) => TYCOON[byId(id)?.ty]?.col || "#e2c07f";

  /* ---------- the TV: the board, the side menu (everybody's card, then the ROLL button) and whatever page is open over the board ---------- */
  const bsvg = h("div", { class: "cc-svg" }), sign = h("img", { class: "cc-sign", src: isleSign, alt: "Welcome to Greedwich" }), paint = h("img", { alt: "" });
  const platesEl = h("div", { class: "cc-plates" }), pieces = h("div", { class: "cc-pieces" });
  const under = h("div", { class: "cc-under" }, paint), over = h("div", { class: "cc-over" }, sign, platesEl, pieces);
  const mapEl = h("div", { class: "cc-map" }, under, bsvg, over);
  const rolled = h("span", {}), diceEl = h("div", { class: "cc-dice" }), acts = h("div", { class: "tg-actbar cap-acts" }), note = h("div", { class: "cc-note", "aria-live": "polite" });
  const cardsEl = h("div", { class: "cc-cards" });
  const side = h("div", { class: "cc-side" }, cardsEl, h("div", { class: "cc-foot" }, note, h("div", { class: "cc-roll" }, rolled, diceEl), acts));
  const wrapEl = h("div", { class: "cc" }, mapEl, h("div", { class: "cc-shade" }), h("div", { class: "cc-veil" }), side);
  ui.body.replaceChildren(wrapEl); pagesIn(wrapEl);
  wrapEl.addEventListener("scroll", () => wrapEl.scrollTo(0, 0)); // a browser bringing a button into view may slide the whole board along
  // Fit it all to the screen. TVs, computers and sideways phones: the board on the left and the side menu on the right. Upright screens: a tall
  // island with the cards and buttons under it. --us is the side menu's pixel: on small screens it stays bigger than the board's.
  const GIVE = 1.12, G = { x: 0, y: 0, w: 1570, h: 1080, k: 1 }; // the board's part of the screen, and one pixel of the design there
  let M = { x: 0, y: 0, w: 1920, h: 1080 }; // where the whole picture lies
  function fit() {
    if (!wrapEl.isConnected) return;
    const W = window.innerWidth, H = window.innerHeight, tall = W <= 1100 && W < H * 1.15, set = (k, v) => wrapEl.style.setProperty(k, v.toFixed(2) + "px"), n = players.length;
    const hd = document.querySelector("header.topbar"), top = hd && hd.offsetParent !== null ? Math.max(0, hd.getBoundingClientRect().bottom) : 0, left = isLandPhone() ? Math.max(0, ui.body.getBoundingClientRect().left) : 0;
    setIsle(tall ? "tall" : "wide"); wrapEl.classList.toggle("cc-tall", tall);
    const [bx, by, bw, bh] = isle().box, u = Math.min((W - left) / 1920, H / 1080), small = !tall && H < 620; let us, sb, st;
    wrapEl.classList.toggle("cc-small", small); set("--top", top); set("--u", tall ? W / 1080 : u);
    if (tall) { us = Math.min(W / 760, H / 1250); sb = 20 * us; st = top; Object.assign(G, { x: 0, y: top, w: W, h: H - top - 380 * us - sb }); }
    else { us = Math.max(u, Math.min(.62, H / 640)); sb = (small ? 16 : 52) * us; st = top + (small ? 8 : 16) * us; const sideW = 372 * us; Object.assign(G, { x: left, y: top, w: W - left - sideW, h: H - top }); }
    set("--us", us); set("--sb", sb); set("--st", st); set("--sr", 0);
    // the cards: the one on top keeps its size, the rest close up when there are a lot of them on a short screen
    const th = (small ? 116 : 197) * us, room = H - st - sb - (small ? 112 : 214) * us, ph = Math.min(77 * us, (room - th) / Math.max(1, n - 1)); set("--th", th); set("--ph", ph); wrapEl.classList.toggle("tight", !tall && ph < 58 * us);
    // the board: as big as it goes, stretched a little to use a wider or taller screen
    const pad = tall ? 10 : small ? 10 : 40 * u, gap = tall ? 8 : (small ? 6 : 16 * u), bot = tall ? 8 : small ? 8 : 34 * u, rw = G.w - pad * 2, rh = G.h - gap - bot, s = Math.min(rw / bw, rh / bh), kx = Math.min(rw / bw, s * GIVE), ky = Math.min(rh / bh, s * GIVE);
    M = { w: isle().w * kx, h: isle().h * ky, x: G.x + G.w / 2 - (bx + bw / 2) * kx, y: G.y + gap + rh / 2 - (by + bh / 2) * ky };
    set("--mx", M.x); set("--my", M.y); set("--mw", M.w); set("--mh", M.h);
    // the pages' stage. On a small screen the empty margin round it goes
    if (tall) { G.k = Math.min(G.w / 660, G.h / 1110); set("--px", G.x + (G.w - 640 * G.k) / 2); set("--py", G.y + (G.h - 1100 * G.k) / 2); }
    else { const [cx, cw, cy, ch] = small ? [785, 1430, 573, 860] : [785, 1540, 580, 970]; G.k = Math.min(G.w / cw, G.h / ch); set("--px", G.x + G.w / 2 - cx * G.k); set("--py", G.y + G.h / 2 - cy * G.k); }
    wrapEl.style.setProperty("--ps", G.k.toFixed(4)); wrapEl.style.setProperty("--pk", G.k.toFixed(4) + "px");
    if (!paint.src.endsWith(islePic())) paint.src = islePic();
    const g = pct(isle().sign); Object.assign(sign.style, { left: g.left + "%", top: g.top + "%", width: g.width + "%", height: g.height + "%" });
  }
  let fitT = 0;
  const onResize = () => { clearTimeout(fitT); fitT = setTimeout(() => { fit(); drawBoard(); drawPieces(); drawWorth(lastCur); }, 120); };
  window.addEventListener("resize", onResize);
  window.addEventListener("gamesroom:leave", () => window.removeEventListener("resize", onResize), { once: true });
  window.addEventListener("hashchange", () => window.removeEventListener("resize", onResize), { once: true });
  const chips = new Map(players.map((p) => { const c = pieceEl(p.ty); c.title = p.name; pieces.append(c); return [p.id, c]; }));

  // The camera: the tiles are drawn again at every zoom by changing their viewBox (scaling them as one giant layer made phones drop patches),
  // and only the picture and the pieces are moved.
  // On a TV or computer that was the clunky part (Kevin 2026-12-28, "a bit clunky at times"): 40 tiles drawn again for every frame of every hop.
  // There the whole map glides as one picture instead: it is drawn once when the camera goes in and once when it comes out.
  const glides = () => !wrapEl.classList.contains("cc-tall") && !wrapEl.classList.contains("cc-small") && window.innerWidth > 1100;
  let hot = -1, lastBoard = "", camS = { tx: 0, ty: 0, z: 1 }, camRaf = 0, camEnd = 0;
  function applyCam(st) {
    if (glides()) return;
    const home = st.z === 1 && !st.tx && !st.ty; under.style.transform = over.style.transform = home ? "" : `translate(${st.tx}%, ${st.ty}%) scale(${st.z})`;
    const sv = bsvg.querySelector("svg"); if (!sv) return; const { w, h: hh } = isle();
    sv.setAttribute("viewBox", home ? `0 0 ${w} ${hh}` : `${-st.tx / st.z / 100 * w} ${-st.ty / st.z / 100 * hh} ${w / st.z} ${hh / st.z}`);
  }
  function camTo(to, ms = 600) {
    cancelAnimationFrame(camRaf); clearTimeout(camEnd);
    if (glides()) {
      const home = to.z === 1; camS = { ...to }; mapEl.style.transition = `transform ${ms}ms cubic-bezier(.22,.7,.3,1)`; mapEl.style.transform = `translate(${to.tx}%, ${to.ty}%) scale(${to.z})`;
      if (home) camEnd = setTimeout(() => { mapEl.style.transition = mapEl.style.transform = ""; }, ms + 60);
      return;
    }
    const from = { ...camS }, t0 = performance.now(), ease = (k) => 1 - Math.pow(1 - k, 3);
    const step = (now) => {
      const k = Math.min(1, (now - t0) / ms), e = ease(k);
      camS = k >= 1 ? { ...to } : { tx: from.tx + (to.tx - from.tx) * e, ty: from.ty + (to.ty - from.ty) * e, z: from.z + (to.z - from.z) * e };
      applyCam(camS); if (k < 1) camRaf = requestAnimationFrame(step);
    };
    camRaf = requestAnimationFrame(step);
  }
  const drawBoard = () => { const b = isleBoard({ own: S.own, colorOf, tyOf: (id) => byId(id)?.ty, hot }); if (b !== lastBoard) bsvg.innerHTML = lastBoard = b; applyCam(camS); };

  function drawPieces(lead = null) {
    const at = {}, px = M.w / isle().w, py = M.h / isle().h; // the picture may be stretched a little; the pieces keep their shape
    alive().forEach((p) => (at[P(p).pos] ||= []).push(p));
    players.forEach((p) => { chips.get(p.id).hidden = !!P(p).out; });
    for (const [i, list] of Object.entries(at)) seat(Number(i), list.map((p) => p.ty)).forEach((s, j) => {
      const p = list[j], c = chips.get(p.id), k = Math.min(px, py), go = p === lead, [sh, body] = c.children, w = s.w * k;
      c.style.transform = `translate(${s.x * px}px, ${s.y * py}px)`; c.style.zIndex = Math.round(s.y) + s.z + (go ? 5000 : 0);
      Object.assign(body.style, { left: s.dx * k + "px", top: s.dy * k + "px", width: s.pw * k + "px" });
      Object.assign(sh.style, { left: -w * (go ? .75 : .5) + "px", top: -w * (go ? .34 : .16) + "px", width: w * (go ? 1.5 : 1) + "px", height: w * (go ? .56 : .26) + "px" });
      c.classList.toggle("lead", go); c.classList.toggle("jail", !!P(p).jail);
    });
    platesEl.innerHTML = plates(Object.keys(at).map(Number));
  }
  // names longer than the row holds are set smaller rather than cut off
  const nameEl = (t, room) => h("b", { class: "cc-n", style: `--nk:${Math.max(.6, Math.min(1, room / t.length)).toFixed(2)}` }, t);
  // under the cards: "JUDY'S TURN", then "JUDY ROLLED" and the dice. Long names shrink so the dice are never cut off
  function turnText(t) {
    rolled.textContent = t; rolled.style.fontSize = "";
    if (rolled.scrollWidth > rolled.clientWidth) rolled.style.fontSize = Math.max(9, Math.floor(parseFloat(getComputedStyle(rolled).fontSize) * rolled.clientWidth / rolled.scrollWidth)) + "px";
  }
  function drawLap(p) { if (!p) return; diceEl.replaceChildren(); turnText(p.name === "You" ? "YOUR TURN" : `${short(p)}'S TURN`); }
  // The cards (Kevin 2026-12-28, "bring back my credit card design"): whoever's turn it is on top, the rest tucked in behind it going down in turn order.
  // In a bidding war they show the bids: bids = Map(id -> amount, or "out"), lead = who's winning.
  let topId = null, lastCur = null;
  function drawWorth(cur = null, war = null) {
    lastCur = cur;
    const top = cur && !P(cur).out ? cur : (byId(topId) && !P(byId(topId)).out ? byId(topId) : alive()[0] || players[0]), k = players.indexOf(top), n = players.length;
    cardsEl.replaceChildren(...players.map((_, j) => players[(k + j) % n]).map((p, j) => {
      const first = j === 0, ds = owned(p).map((i) => SPACES[i]).sort((a, b) => a.i - b.i), bid = war && war.bids.get(p.id), tips = P(p).tips.length;
      const cash = P(p).out ? "Bust" : war && !first ? (bid === "out" ? "Out" : bid ? money(bid) : "") : money(P(p).cash);
      return h("div", { class: "cc-card" + (first ? " top" + (topId !== p.id ? " flip" : "") : "") + (P(p).out || bid === "out" ? " out" : "") + (war && war.lead === p ? " lit" : ""), "data-pid": p.id,
        style: { "z-index": 20 - j, "--col": Math.floor((j - 1) / 4), "--row": (j - 1) % 4, ...(first ? {} : { top: `calc(var(--th) + ${j - 1} * var(--ph) - 24 * var(--us))` }) },
        onclick: () => { const b = p === cur && acts.querySelector(".cap-hidden"); if (b) b.click(); else viewEmpire(p); } },
        first ? h("span", { class: "cc-brand" }, "Greedwich Black") : null, first ? h("i", { class: "cc-chip" }) : null, chipEl(p), h("div", { class: "cc-m" }, cash),
        nameEl(first ? p.name : (p.cpu ? TYCOON[p.ty].short : p.name).replace(/^The /, ""), first ? 13 : 8),
        h("div", { class: "cc-dots" }, ds.map((s) => h("i", { class: s.kind === "big" ? "big" : "", style: s.kind === "st" ? { background: DISTRICTS[s.d].c } : {}, title: s.name }))),
        tips && !war ? h("span", { class: "cc-t", title: "Insider Tips" }, `✉ ${tips}`) : null);
    }));
    topId = top.id;
  }
  // look at anyone's empire (read only)
  async function viewEmpire(p) {
    if (wrapEl.querySelector(".cp:not(.bye)") || acts.querySelector(".tg-actions:not(.held)") && !acts.querySelector(".cap-rollbtn")) return;
    const held = acts.firstElementChild; held?.remove(); // whoever is about to roll gets their button back afterwards
    const pg = openEmpire(p, true); pg.draw(); await pg.pick(); pg.close(); if (held) { acts.replaceChildren(held); wrapEl.classList.add("asking"); held.querySelector("button")?.focus({ preventScroll: true }); }
  }
  const short = (p) => (p.cpu && TYCOON[p.ty] ? TYCOON[p.ty].short : p.name.split(" ")[0]).toUpperCase(); // Crude Judy is JUDY, not CRUDE
  const poss = (p) => (p.name === "You" ? "Your" : p.name + "'s");
  // solo, the human is called "You": fix the verbs ("You is bust" -> "You are bust")
  const VERB = { is: "are", pays: "pay", has: "have", gets: "get", walks: "walk", bids: "bid", stays: "stay", looks: "look", takes: "take", visits: "visit", buys: "buy" };
  const you = (t) => t.replace(/<b>You<\/b> (\w+)/g, (m, v) => `<b>You</b> ${VERB[v] || v}`).replace(/<b>You<\/b>'s/g, "<b>Your</b>");
  const say = (html) => { note.innerHTML = you(html); note.classList.toggle("long", note.textContent.length > 58); }; // a long one is set a little smaller, so none of it is cut off
  const B = (t) => `<b>${String(t).replace(/</g, "&lt;")}</b>`;
  /* ---------- the Banker's comments fly past (Kevin 2026-12-28): a plane, a blimp, a balloon and a helicopter take turns. Moments queue a
     comment with a chance; the best one shows at the next quiet moment, at most one per turn unless it's big news. ---------- */
  const PRI = { win: 9, bust: 8, audit: 7, doubles: 7, district: 6, trade_yes: 5, trade_no: 5, auction_win: 5, cpu: 5, rent_pay: 4, rent_collect: 4, audit_out: 3, haven: 3, bribe: 3, tax: 3, pledge: 3, gentrify: 3 };
  let roastQ = null, roastTurn = -1;
  function roast(key, p, ctx = {}, chance = 1) {
    if (Math.random() > chance || !hasLines(key)) return;
    const pr = PRI[key] || 2;
    if (!roastQ || pr > roastQ.pr) roastQ = { key, p, ctx, pr };
  }
  /* ---------- cut scenes for the big moments (Kevin 2026-12-28, lib/capcuts.js). They wait for the same quiet moment as the comments. So they
     stay special: one that has been on stays away for a while, and the smaller a moment is, the longer it is since the last scene of any kind.
     [size, turns it stays away]. 3 = always worth it, 2 = big, 1 = everyday. If two want the same moment, the bigger one gets it ---------- */
  const CUT = { pool: [3, 6], bar: [3, 12], jet: [3, 12], divorce: [3, 12], tub: [3, Infinity], wedding: [3, 12], gallery: [3, 20], car: [3, 20], board: [3, Infinity], yacht: [3, Infinity], b_balloon: [3, Infinity],
    space: [2, Infinity], jewel: [2, 20], ski: [2, 25], wreck: [2, 20], opera: [2, 25], bus: [2, 25], cell: [2, 25], beam: [2, 25], dishes: [2, 20], b_bar: [2, 20], b_throne: [2, 25], b_pool: [2, 30], b_bbq: [2, 30], steak: [2, 25],
    auction: [1, 30], golf: [1, 25], sauna: [1, 25], court: [1, 25], limo: [1, 25], races: [1, 25], bed: [1, 40], pawn: [1, 30], carriage: [1, 40], island: [1, 30], b_coins: [1, 40], b_bath: [1, 30], b_fire: [1, 30], b_jet: [1, 40], b_spa: [1, 40] },
    CUT_GAP = [0, Math.max(5, players.length + 1), Math.max(4, Math.ceil(players.length * .75)), 0], COLOUR = { gut: "purple", skid: "orange", cool: "light blue", strip: "red", inf: "pink", fin: "green", old: "blue", bill: "gold" };
  const cutName = (p) => (p.name === "You" || p.cpu ? TYCOON[p.ty].short : p.name.split(" ")[0]);
  let cutQ = null;
  function cutFor(key, p, o = {}) { // is this moment worth a scene? If so it is played at the next quiet moment
    S.cuts ||= {}; const last = S.cuts[key], [size, rest] = CUT[key]; if (last != null && S.turn - last < rest || S.turn - (S.cutTurn ?? -99) < CUT_GAP[size]) return false;
    if (cutQ && CUT[cutQ.key][0] >= size) return false;
    cutQ = { key, p, ...o }; return true;
  }
  const cutAny = (keys, p, o) => shuffle(keys.slice()).some((k) => cutFor(k, p, o)); // several scenes suit this moment: whichever hasn't been on lately
  // after every turn: has somebody passed $3 million, taken the lead, dropped to last, run out of money? Or has nothing happened for ages?
  function cutStandings(p) {
    const rk = alive().sort((a, b) => worth(b) - worth(a)), lead = rk[0], last = rk[rk.length - 1], was = S.standing || {}; if (rk.length < 2) return;
    S.standing = { lead: lead.id, last: last.id, rich: was.rich || worth(lead) >= 3000 };
    if (!was.rich && worth(lead) >= 3000) cutFor("yacht", lead);
    if (S.lap > 3) {
      if (worth(lead) >= worth(rk[1]) * 2) cutFor("space", lead);
      if (was.lead && was.lead !== lead.id) cutFor("opera", lead);
      if (rk.length > 2 && was.last && was.last !== last.id) cutFor("bus", last);
    }
    if (!P(p).out && P(p).cash <= 40) cutFor("b_pool", p);
    if (S.lap > 2 && S.turn - (S.cutTurn ?? 0) >= players.length * 3) cutFor("b_spa", p);
  }
  async function playCut(q) {
    S.cuts ||= {}; S.cuts[q.key] = S.cutTurn = roastTurn = S.turn;
    const o = q.other || shuffle(alive().filter((x) => x !== q.p))[0];
    return cutScene(wrapEl, q.key, { me: { ty: q.p.ty, name: cutName(q.p) }, other: o && { ty: o.ty, name: cutName(o) }, x: q.x || "", amount: q.amount || "" });
  }
  async function flushRoast() {
    if (cutQ) { const q = cutQ; cutQ = null; roastQ = null; if (life.alive) await playCut(q); return; }
    const q = roastQ; roastQ = null;
    if (!q || !life.alive || (roastTurn === S.turn && q.pr < 7)) return;
    roastTurn = S.turn;
    await roastShow(q.key, q.p, q.ctx);
  }
  const FLEET = shuffle(["plane", "blimp", "balloon", "heli"]); let flown = 0;
  async function comment(line) {
    if (!line || !life.alive) return;
    const tall = wrapEl.classList.contains("cc-tall"); let craft = FLEET[flown++ % 4]; if (tall && craft === "plane") craft = FLEET[flown++ % 4]; // its long banner doesn't fit an upright screen
    bankerJingle(); await flyPast(wrapEl, { text: line, box: { ...G, y: G.y }, craft, narrow: tall });
  }
  const named = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v === "You" && me ? TYCOON[me.ty].short : v])); // "You" makes a mess of his grammar, so at home he uses your tycoon's name
  const bankSays = (key, ctx) => bankLine(key, named(ctx));
  const roastShow = (key, p, ctx = {}) => comment(bankSays(key, { name: p ? p.name : "", ...ctx }));
  /* ---------- tap or click any street on the board to see its card (Kevin 2026-12-07). Tap again or wait to close it ---------- */
  let peekPg = null, peekT = 0;
  const bigsOf = (id) => BIGS.filter((j) => S.own[j] && S.own[j].by === id && !S.own[j].pledged).length;
  const rowOf = (i) => { const o = S.own[i]; return !o || o.pledged ? -1 : SPACES[i].kind === "st" ? o.floors : bigsOf(o.by) - 1; };
  const lookAt = (i) => { const o = S.own[i]; return propertyPage(i, o ? { owner: byId(o.by), on: rowOf(i), note: o.pledged ? `${byId(o.by).name}, pledged` : "" } : { tag: "sale" }); };
  function closePeek() { clearTimeout(peekT); peekPg?.close(); peekPg = null; }
  bsvg.addEventListener("click", (e) => {
    const g = e.target.closest(".cap-sp"), i = g ? Number(g.dataset.i) : -1; if (!g || !["st", "big"].includes(SPACES[i].kind) || wrapEl.querySelector(".cp:not(.bye)")) return;
    const pg = peekPg = lookAt(i); pg.el.addEventListener("click", closePeek); peekT = setTimeout(closePeek, 9000);
  });
  const onKey = (e) => { if (e.key === "Escape") closePeek(); }; window.addEventListener("keydown", onKey); window.addEventListener("gamesroom:leave", () => window.removeEventListener("keydown", onKey), { once: true });
  const dice = (...n) => diceEl.replaceChildren(...n.map((d) => h("img", { src: cityPic("die" + d), alt: String(d) }))), d6 = () => 1 + Math.floor(Math.random() * 6);
  async function rollAnim(who) {
    who = who.replace(/^THE /, ""); note.innerHTML = ""; diceEl.classList.add("tumble"); // nothing from the last roll stays up beside dice that are still tumbling
    dice(1, 1); turnText(`${who}\n${who === "YOU" ? "ROLL" : "ROLLS"}`); sfx("capDice");
    for (let k = 0; k < 10; k++) { dice(d6(), d6()); await wait(85); }
    const a = d6(), b = d6(); diceEl.classList.remove("tumble"); dice(a, b); turnText(`${who}\nROLLED`); return [a, b];
  }
  const redraw = (cur) => { drawBoard(); drawPieces(cur); drawWorth(cur); };

  /* ---------- phones ---------- */
  const empire = (p) => owned(p).sort((a, b) => a - b).map((i) => ({ i, f: S.own[i].floors, pl: !!S.own[i].pledged, r: S.own[i].pledged ? 0 : rentDue(i) })); // r: what landing there costs right now
  const phoneState = (p) => ({ look: "cap", ty: p.ty, cash: P(p).cash, empire: empire(p), tips: P(p).tips.slice(), pos: P(p).pos });
  const idle = (p, text) => { if (p.remote) phoneTell(p.id, { t: "cap", text, ...phoneState(p) }); };
  const idleAll = (text) => { if (party) players.forEach((p) => idle(p, text)); };
  async function ask(p, q, buttons, extra = {}, ms = 0) {
    if (p.cpu) return null;
    closePeek();
    const slow = extra.step === "turn" ? setTimeout(() => { if (life.alive && !wrapEl.querySelector(".cp")) roastShow("slow", p); }, 25000) : 0;
    const pr = choose([p], acts, { q, buttons, ms, phone: () => ({ ...phoneState(p), ...extra }) });
    // on the TV: gold for the main button, black for the rest, and the ROLL button with its two dice
    const row = acts.querySelector(".tg-actions"), list = row ? [...row.querySelectorAll(".tg-btn:not(.cap-hidden)")] : [];
    list.forEach((b, i) => {
      if (extra.step === "turn") { b.classList.add("cap-rollbtn", "go"); b.replaceChildren(h("span", {}, "Roll"), h("span", { class: "cap-rolld" }, h("img", { src: cityPic("dice"), alt: "" }))); return; }
      if (extra.step === "bid") { b.classList.add("half"); b.textContent = b.textContent.replace("Bid ", ""); }
      const n = b.textContent.length; b.classList.toggle("go", i === 0 && !b.classList.contains("alt")); b.classList.toggle("xlong", n > 21 && list.length > 0); b.classList.toggle("long", n > 15 && n <= 21);
    });
    wrapEl.classList.toggle("asking", !!row); wrapEl.classList.toggle("many", list.length > 4);
    const r = await pr;
    wrapEl.classList.remove("asking", "many"); clearTimeout(slow); acts.replaceChildren(); closePeek();
    return r.get(p.id);
  }
  /** Buttons that aren't a question to anybody's phone (closing a page). */
  function buttonsFor(list) { wrapEl.classList.toggle("asking", !!list.length); acts.replaceChildren(h("div", { class: "tg-actions" }, list.map(([label, onclick, go], i) => h("button", { type: "button", class: "btn tg-btn" + (go ? " go" : "") + (label.length > 21 ? " xlong" : label.length > 15 ? " long" : ""), onclick }, label)))); acts.querySelector("button")?.focus({ preventScroll: true }); }

  /* ---------- money ---------- */
  // Raise cash by selling floors (half back) then pledging (half price), cheapest first. Returns true if covered.
  function raise(p, need) {
    const st = P(p);
    if (st.cash >= need) return true;
    const mine = owned(p).sort((a, b) => SPACES[a].price - SPACES[b].price);
    for (const i of mine) { const o = S.own[i], s = SPACES[i]; while (o.floors > 0 && st.cash < need) { o.floors--; st.cash += floorCost(s.price) / 2; } }
    for (const i of mine) { const o = S.own[i], s = SPACES[i]; if (st.cash >= need) break; const dev = s.kind === "st" && inDistrict(s.d).some((j) => S.own[j] && S.own[j].floors); if (!o.pledged && !dev) { o.pledged = true; st.cash += s.price / 2; } }
    return st.cash >= need;
  }
  // p pays amount to a player, "pot" or the bank (null). Returns false if p went bust.
  async function pay(p, amount, to = null, why = "") {
    if (amount <= 0) return true;
    const st = P(p), before = st.cash;
    const ok = raise(p, amount);
    if (st.cash !== before + 0 && st.cash > before) say(`${B(p.name)} sold buildings and pledged streets to raise cash.`);
    if (ok && st.cash > before) { if (to && to !== "pot") cutAny(["dishes", "b_bar"], p, { other: to, amount: money(amount) }); else cutFor("b_throne", p); }
    if (ok) {
      st.cash -= amount;
      if (to === "pot") S.pot += amount; else if (to) P(to).cash += amount;
      sfx("capCoins");
      return true;
    }
    // can't pay
    const got = Math.max(0, st.cash);
    if (to === "pot") S.pot += got; else if (to) P(to).cash += got;
    const pi = st.tips.indexOf("parachute");
    if (pi >= 0) {
      st.tips.splice(pi, 1); st.cash = 200; sfx("capKaching");
      say(`${B(p.name)} couldn't pay${why ? " " + why : ""}, but pulled the ${B("Golden Parachute")}. Walks away with $200K.`);
      const pg = tipScene("parachute", p); await wait(2600 * PACE); pg.close(); return true;
    }
    st.cash = 0; st.out = true; st.bust = S.turn; st.jail = 0;
    for (const i of owned(p)) { if (to && to !== "pot") S.own[i] = { ...S.own[i], by: to.id, floors: 0 }; else delete S.own[i]; }
    sfx("capBust");
    say(`${B(p.name)} is ${B("bust")}! ${to && to !== "pot" ? `${B(to.name)} takes the lot.` : "The bank takes the lot."}`);
    idle(p, "You've gone bust. Watch the others fight over the scraps.");
    const tune = pageMusic("bust"); redraw(); await wait(500); await goneBust(p, to && to !== "pot" ? to : null, amount); tune();
    return false;
  }
  const gain = (p, amount) => { P(p).cash += amount; sfx("capKaching"); };

  /* ---------- what a player can do before rolling ---------- */
  const LAST = ["", "the house", "a house", "the complex", "the hotel"]; // the newest thing built, by how much is there
  function manageOptions(p) {
    const st = P(p), out = [];
    for (const d of Object.keys(DISTRICTS)) {
      if (!hasSet(p, d)) continue;
      const set = inDistrict(d);
      if (set.some((i) => S.own[i].pledged)) continue;
      for (const i of set) { const o = S.own[i], c = floorCost(SPACES[i].price); if (o.floors < 4) out.push({ id: `up:${i}`, label: `${NEXT_LABEL[o.floors]} on ${SPACES[i].name} · ${money(c)}`, cost: c, i, kind: "up", disabled: st.cash < c }); }
    }
    // Kevin (My Empire): sell a building back to the bank for half what it cost
    for (const i of owned(p)) { const o = S.own[i], s = SPACES[i]; if (s.kind === "st" && o.floors > 0) out.push({ id: `down:${i}`, label: `Sell ${LAST[o.floors]} on ${s.name} · +${money(floorCost(s.price) / 2)}`, i, kind: "down" }); }
    for (const i of owned(p)) { const o = S.own[i], s = SPACES[i]; if (o.pledged) { const c = Math.round(s.price * .55); out.push({ id: `back:${i}`, label: `Buy back ${s.name} · ${money(c)}`, cost: c, i, kind: "back", disabled: st.cash < c }); } }
    for (const i of owned(p)) { const o = S.own[i], s = SPACES[i]; const dev = s.kind === "st" && inDistrict(s.d).some((j) => S.own[j] && S.own[j].floors); if (!o.pledged && !dev) out.push({ id: `pledge:${i}`, label: `Pledge ${s.name} · +${money(s.price / 2)}`, i, kind: "pledge" }); }
    if (st.tips.includes("takeover")) for (const i of Object.keys(S.own).map(Number)) { const o = S.own[i], s = SPACES[i]; if (o.by !== p.id && s.kind === "st" && !o.floors && !o.pledged && !P(byId(o.by)).out) { const c = Math.round(s.price * 1.5); out.push({ id: `take:${i}`, label: `Take over ${s.name} from ${byId(o.by).name} · ${money(c)}`, cost: c, i, kind: "take", disabled: st.cash < c }); } }
    if (alive().some((q) => q !== p && (tradable(q).length || tradable(p).length))) out.unshift({ id: "trade:0", label: "Make a trade ⇄", kind: "trade" });
    return out;
  }
  let built = []; // houses put up this turn
  async function doManage(p, id, quick = false) {
    const [k, v] = id.split(":"), i = Number(v), s = SPACES[i], st = P(p), o = S.own[i];
    if (k === "trade") { await runTrade(p); redraw(p); return; }
    if (k === "up" && o && o.by === p.id && o.floors < 4) {
      const free = st.tips.indexOf("permit");
      if (free >= 0) { st.tips.splice(free, 1); say(`${B(p.name)} used ${B("Planning Permission")}: ${A_LABEL[o.floors + 1]} on ${B(s.name)}, free.`); }
      else { const c = floorCost(s.price); if (st.cash < c) return; st.cash -= c; say(`${B(p.name)} built ${A_LABEL[o.floors + 1]} on ${B(s.name)}. The tenants are thrilled.`); }
      roast("gentrify", p, { street: s.name }, .4);
      o.floors++; sfx(o.floors === 4 ? "capTower" : "capStamp"); drawBoard(); if (o.floors < 4 && built.push(i) === 3) cutFor("beam", p);
      redraw(p); if (o.floors === 4) await hotelPage(i);
    } else if (k === "down" && o && o.by === p.id && o.floors > 0) {
      const back = floorCost(s.price) / 2; o.floors--; st.cash += back; sfx("capCoins");
      say(`${B(p.name)} sold ${LAST[o.floors + 1]} on ${B(s.name)} back to the bank for ${money(back)}.`);
      if (!owned(p).some((j) => S.own[j].floors)) cutFor("b_bbq", p);
    } else if (k === "back" && o && o.pledged) { const c = Math.round(s.price * .55); if (st.cash < c) return; st.cash -= c; o.pledged = false; sfx("capStamp"); cutFor("b_jet", p, { amount: money(c) }); say(`${B(p.name)} bought back ${B(s.name)} from the bank.`); }
    else if (k === "pledge" && o && !o.pledged) { o.pledged = true; st.cash += s.price / 2; sfx("capCoins"); cutAny(["pawn", "b_bath", "b_fire"], p, { amount: money(s.price / 2) }); roast("pledge", p, { street: s.name }, .6); say(`${B(p.name)} pledged ${B(s.name)} to the bank for ${money(s.price / 2)}.`); }
    else if (k === "take" && o && o.by !== p.id) {
      const c = Math.round(s.price * 1.5), from = byId(o.by); if (st.cash < c) return;
      st.tips.splice(st.tips.indexOf("takeover"), 1); st.cash -= c; P(from).cash += c; o.by = p.id; sfx("capGavel");
      say(`${B("Hostile takeover!")} ${B(p.name)} buys ${B(s.name)} off ${B(from.name)} for ${money(c)}. No refusing.`);
    }
    redraw(p); await wait((quick ? 250 : 900) * PACE);
  }
  /* ---------- MY EMPIRE: tap your card on your turn. A line for each property with its buttons, and your money along the bottom ---------- */
  const rentNow = (i) => { const o = S.own[i]; return o.pledged ? 0 : rentDue(i); };
  function openEmpire(p, view = false) {
    let done = null; const pg = empirePage(), pick = (id) => { if (done) { const d = done; done = null; d(id); } };
    const LABEL = { up: (o) => `${NEXT_LABEL[S.own[o.i].floors]} ${money(o.cost)}`, down: (o) => `Sell ${["", "house", "house", "complex", "hotel"][S.own[o.i].floors]} +${money(floorCost(SPACES[o.i].price) / 2)}`, pledge: (o) => `Pledge +${money(SPACES[o.i].price / 2)}`, back: (o) => `Buy back ${money(o.cost)}` };
    return {
      draw() {
        const opts = view ? [] : manageOptions(p), mine = owned(p).sort((a, b) => a - b), full = Object.keys(DISTRICTS).filter((d) => hasSet(p, d)).length;
        pg.draw({ title: p.name === "You" || !view ? "My empire" : `${short(p)}'s empire`, sub: full ? `${full} whole colour${full > 1 ? "s" : ""}` : `${mine.length} propert${mine.length === 1 ? "y" : "ies"}`,
          lines: mine.map((i) => ({ i, floors: S.own[i].floors, pledged: S.own[i].pledged, rent: rentNow(i), ty: p.ty, buttons: opts.filter((o) => o.i === i && LABEL[o.kind]).map((o) => ({ label: LABEL[o.kind](o), main: o.kind === "up" || o.kind === "back", off: !!o.disabled || p.remote, go: () => pick(o.id) })) })),
          sums: [["Cash", money(P(p).cash)], ["Property", money(worth(p) - P(p).cash)], ["Net worth", money(worth(p))]] });
        if (view || !p.remote) buttonsFor([...opts.filter((o) => (o.kind === "take" || o.kind === "trade") && !o.disabled).slice(0, 3).map((o) => [o.kind === "trade" ? "Make a trade" : `Take ${SPACES[o.i].name} ${money(o.cost)}`, () => pick(o.id), o.kind === "trade"]), [view ? "Close" : "Done", () => pick("done"), view]]);
      },
      pick: () => new Promise((res) => { done = res; }),
      close() { pg.close(); if (view || !p.remote) { buttonsFor([]); } },
    };
  }
  // CPU housekeeping before rolling: buy back, gentrify, take over.
  async function cpuManage(p) {
    await cpuTrade(p);
    for (let n = 0; n < 8; n++) {
      const st = P(p), opts = manageOptions(p).filter((o) => !o.disabled);
      const take = opts.find((o) => o.kind === "take" && hasSetIf(p, o.i));
      const back = opts.filter((o) => o.kind === "back" && st.cash > o.cost + 300)[0];
      const up = opts.filter((o) => o.kind === "up" && (st.cash > o.cost + 260 || st.tips.includes("permit"))).sort((a, b) => S.own[a.i].floors - S.own[b.i].floors || a.cost - b.cost)[0];
      const go = take || back || up;
      if (!go) return;
      await doManage(p, go.id);
    }
  }

  /* ---------- trading (Kevin 2026-12-06): before rolling, from your badge (TV) or wallet (phone). Pick who, what you
     give (streets with no floors in their district, plus cash) and what you want. They accept, counter once, or decline.
     The TV shows the offer full screen: "Ann gives" / "Bea gives" with each street's logo. ---------- */
  const tradable = (p) => owned(p).filter((i) => { const s = SPACES[i]; return !(s.kind === "st" && inDistrict(s.d).some((j) => S.own[j] && S.own[j].floors)); }).sort((a, b) => a - b);
  const CASH_STEPS = [0, 20, 50, 100, 200, 300, 500];
  const emptyOffer = (from, to) => ({ from, to, give: [], giveCash: 0, get: [], getCash: 0 });
  function evTrade(o) {
    const pg = tradePage(), tune = pageMusic("trade");
    return {
      draw(msg = "") { pg.draw({ ...o, from: who(o.from), to: o.to && who(o.to) }, msg); },
      async stamp(ok) { pg.stamp(ok ? "Deal" : "No deal"); await wait(1600 * PACE); },
      close() { tune(); pg.close(); },
    };
  }
  const is = (p, doing) => `${p.name === "You" ? "You are" : p.name + " is"} ${doing}`;
  // who builds the offer: their picks show live on the TV
  async function buildOffer(from, to, ev, o) {
    const ex = { step: "trade" };
    if (!to) {
      const others = alive().filter((q) => q !== from);
      const r = await ask(from, "Trade with who?", [...others.map((q) => ({ id: q.id, label: q.name })), { id: "cancel", label: "Cancel", style: "alt" }], ex);
      if (!r || r === "cancel") return null;
      o.to = to = byId(r); ev.draw(is(from, "putting a deal together"));
    }
    const pickSet = async (q, pool, key) => {
      for (let k = 0; k < 40 && life.alive; k++) {
        const sel = o[key];
        const r = await ask(from, q, [...pool.map((i) => ({ id: String(i), label: `${sel.includes(i) ? "✓ " : ""}${SPACES[i].name}`, style: sel.includes(i) ? "" : "alt" })), { id: "next", label: "Next" }, { id: "cancel", label: "Cancel", style: "alt" }], ex);
        if (!r || r === "cancel") return false;
        if (r === "next") return true;
        const i = Number(r); o[key] = sel.includes(i) ? sel.filter((x) => x !== i) : [...sel, i].sort((a, b) => a - b); ev.draw(is(from, "putting a deal together"));
      }
      return true;
    };
    const pickCash = async (q, max, key) => {
      const r = await ask(from, q, [...CASH_STEPS.filter((c) => c <= max).map((c) => ({ id: String(c), label: c ? money(c) : "No cash" })), { id: "cancel", label: "Cancel", style: "alt" }], ex);
      if (!r || r === "cancel") return false;
      o[key] = Number(r); ev.draw(is(from, "putting a deal together")); return true;
    };
    if (tradable(from).length && !(await pickSet("What will you give?", tradable(from), "give"))) return null;
    if (!(await pickCash("Add some cash?", P(from).cash, "giveCash"))) return null;
    if (tradable(to).length && !(await pickSet(`What do you want from ${to.name}?`, tradable(to), "get"))) return null;
    if (!(await pickCash(`Ask ${to.name} for cash?`, P(to).cash, "getCash"))) return null;
    if (!o.give.length && !o.get.length && !o.giveCash && !o.getCash) return null;
    const go = await ask(from, `Send this offer to ${to.name}?`, [{ id: "send", label: "Send the offer" }, { id: "cancel", label: "Cancel", style: "alt" }], ex);
    return go === "send" ? o : null;
  }
  // how much p would gain from an offer (CPU judgement): completing a district is worth a lot, breaking one costs a lot
  function tradeValue(p, gets, gives, cashIn) {
    const val = (i, mine) => { const s = SPACES[i]; if (s.kind === "big") return s.price * (1 + .25 * BIGS.filter((j) => S.own[j] && S.own[j].by === p.id).length);
      const have = inDistrict(s.d).filter((j) => S.own[j] && S.own[j].by === p.id && j !== i).length, all = inDistrict(s.d).length - 1;
      return s.price * (have === all ? 2.2 : have ? 1.3 : 1) * (mine ? 1 : 1); };
    return gets.reduce((t, i) => t + val(i, false), 0) - gives.reduce((t, i) => t + val(i, true), 0) + cashIn;
  }
  async function answerTrade(o, ev, canCounter = true) {
    const { from, to } = o;
    let r;
    if (to.cpu) { ev.draw(is(to, "thinking about it")); await wait(1400 * PACE); r = tradeValue(to, o.give, o.get, o.giveCash - o.getCash) > 30 ? "yes" : "no"; }
    else {
      ev.draw(is(to, "deciding")); 
      const list = (ii, c) => [...ii.map((i) => SPACES[i].name), ...(c ? [money(c)] : [])].join(", ") || "nothing";
      const sum = `${from.name} gives: ${list(o.give, o.giveCash)}. You give: ${list(o.get, o.getCash)}.`;
      r = await ask(to, `${from.name} offers you a trade`, [{ id: "yes", label: "Accept" }, ...(canCounter ? [{ id: "counter", label: "Counter" }] : []), { id: "no", label: "Decline", style: "alt" }], { step: "trade", sum }, 30000);
    }
    if (r === "counter") {
      Object.assign(o, { from: to, to: from, give: [], giveCash: 0, get: [], getCash: 0 });
      ev.draw(is(to, "making a counter offer"));
      const back = await buildOffer(to, from, ev, o);
      if (!back) { await ev.stamp(false); say(`${B(to.name)} walked away from the deal.`); return false; }
      return answerTrade(o, ev, false);
    }
    if (r !== "yes") { await ev.stamp(false); say(`${B(to.name)} said no to ${B(from.name)}'s deal.`); cutFor("sauna", to, { other: from }); roast("trade_no", to, { other: from.name }, .8, `${to.name} · said no to ${from.name}`); return false; }
    // still valid? (cash and streets can't have changed mid-offer, but be safe)
    if (P(from).cash < o.giveCash || P(to).cash < o.getCash || o.give.some((i) => S.own[i]?.by !== from.id) || o.get.some((i) => S.own[i]?.by !== to.id)) { await ev.stamp(false); return false; }
    P(from).cash += o.getCash - o.giveCash; P(to).cash += o.giveCash - o.getCash;
    o.give.forEach((i) => { S.own[i].by = to.id; }); o.get.forEach((i) => { S.own[i].by = from.id; });
    sfx("capHammer"); await ev.stamp(true);
    say(`${B("Deal!")} ${B(from.name)} and ${B(to.name)} shook on it.`);
    for (const [p, q, got] of [[from, to, o.get], [to, from, o.give]]) { const i = got.find((j) => SPACES[j].kind === "st" && hasSet(p, SPACES[j].d)), x = i !== undefined && COLOUR[SPACES[i].d]; if (x && (cutFor("wedding", p, { other: q, x }) || cutFor("pool", p, { x }))) break; cutBigs(p, got); }
    cutFor("golf", from, { other: to });
    roast("trade_yes", from, { other: to.name }, .8, `${from.name} · deal done with ${to.name}`);
    return true;
  }
  async function runTrade(p, preset = null) {
    const o = preset || emptyOffer(p, null); redraw(p);
    const ev = evTrade(o);
    try {
      ev.draw(preset ? "" : is(p, "putting a deal together"));
      const offer = preset || (await buildOffer(p, null, ev, o));
      if (!offer || !life.alive) return;
      await answerTrade(offer, ev);
    } finally { ev.close(); }
  }
  // CPUs sometimes try to buy the last street they need for a district (one try per turn)
  async function cpuTrade(p) {
    if (Math.random() > .4) return;
    for (const d of Object.keys(DISTRICTS)) {
      const set = inDistrict(d), mine = set.filter((j) => S.own[j] && S.own[j].by === p.id);
      if (mine.length !== set.length - 1) continue;
      const need = set.find((j) => !mine.includes(j)), o = S.own[need];
      if (!o || o.floors || P(byId(o.by)).out || o.by === p.id) continue;
      const q = byId(o.by), cash = Math.round(SPACES[need].price * 1.6 / 10) * 10;
      if (P(p).cash < cash + 150 || q.cpu && Math.random() < .5) continue;
      const offer = { ...emptyOffer(p, q), giveCash: cash, get: [need] };
      say(`${B(p.name)} wants to make ${B(q.name)} an offer.`);
      await runTrade(p, offer); return;
    }
  }
  const cutBigs = (p, got) => { const n = BIGS.filter((j) => S.own[j]?.by === p.id).length; if (n >= 4 && got.some((j) => SPACES[j].kind === "big")) cutFor("board", p, { x: n === BIGS.length ? "all" : n === 5 ? "five of" : "four of" }); };
  const hasSetIf = (p, i) => { const d = SPACES[i].d; return inDistrict(d).every((j) => j === i || (S.own[j] && S.own[j].by === p.id)); };

  /* ---------- landing ---------- */
  // the bidding war: the card with the top bid on it, a clock for whoever is thinking, and everybody's bids on their own cards at the side
  function evAuction(i) {
    const pg = auctionPage(i), bids = new Map(); let clock = 0;
    const ring = (ms) => { clearInterval(clock); pg.clock(ms ? 1 : null); if (!ms) return; const t0 = Date.now(); clock = setInterval(() => { const f = Math.max(0, 1 - (Date.now() - t0) / ms); pg.clock(f); if (!f || !pg.el.isConnected) clearInterval(clock); }, 100); };
    return {
      ring, list(q, lead) { drawWorth(q || lead, { bids, lead }); },
      out(p) { bids.set(p.id, "out"); },
      bid(p, top) { bids.set(p.id, top); pg.bid(top, `${p.name === "You" ? "You are" : (p.cpu ? TYCOON[p.ty].short : p.name) + " is"} winning`); },
      async sold(line) { ring(0); pg.stamp("", "sold"); pg.q(".cp-mid p").textContent = line; await wait(2600 * PACE); },
      close() { ring(0); pg.close(); },
    };
  }
  async function auction(i, from) {
    const s = SPACES[i];
    let top = 0, lead = null, rival = null;
    const inn = new Set(alive());
    const order = alive(); const start = order.indexOf(from);
    const ring = order.slice(start + 1).concat(order.slice(0, start + 1));
    const cap = (p) => P(p).cash;
    const want = (p) => { const d = s.kind === "st" ? s.d : null; const mineIn = d ? inDistrict(d).filter((j) => S.own[j] && S.own[j].by === p.id).length : BIGS.filter((j) => S.own[j] && S.own[j].by === p.id).length; const v = s.price * (hasSetIf(p, i) && d ? 1.6 : mineIn ? 1.2 : .85) * (.85 + Math.random() * .3); return Math.min(v, cap(p) - 60); };
    const limits = new Map(players.map((p) => [p.id, want(p)]));
    sfx("capGavel");
    const tune = pageMusic("bidding"); const hush = crowdStart(); // the room chatters for the whole bidding war (Kevin)
    try { return await bidding(); } finally { hush(); tune(); wrapEl.querySelectorAll(".cp:not(.bye)").forEach((e) => e.remove()); }
    async function bidding() {
    const ev = evAuction(i);
    const view = (msg, q = null) => { ev.list(q, lead); say(msg); };
    view(`${B(s.name)} goes to a ${B("bidding war")}. Start your bids.`);
    idleAll(`Bidding war for ${s.name}! Watch your phone.`);
    for (let guard = 0; guard < 80 && inn.size && !(lead && inn.size === 1); guard++) {
      for (const q of ring) {
        if (!life.alive) return;
        if (!inn.has(q) || q === lead) continue;
        if (lead && inn.size === 1) break;
        const incs = [10, 50, 100].filter((x) => top + x <= cap(q));
        let r;
        view(`${B(q.name)} to bid.`, q); ev.ring(q.cpu ? 0 : 20000);
        if (q.cpu) { await wait(500 * PACE); r = incs.length && top + 10 <= limits.get(q.id) ? (top + 50 <= limits.get(q.id) && Math.random() < .35 ? "50" : "10") : "out"; }
        else {
          r = await ask(q, `Bidding war: ${s.name}. Top bid ${top ? money(top) : "none"}`, [...incs.map((x) => ({ id: String(x), label: `Bid ${money(top + x)}` })), { id: "out", label: "I'm out", style: "alt" }],
            { step: "bid", i, top, lead: lead ? lead.name : "", incs }, 20000);
          if (!r || !incs.includes(Number(r))) r = "out";
        }
        ev.ring(0);
        if (r === "out") { inn.delete(q); ev.out(q); view(`${B(q.name)} is out.`); }
        else { top += Number(r); rival = lead || rival; lead = q; sfx("capBid"); ev.bid(q, top); view(`${B(q.name)} bids ${B(money(top))}.`); drawPieces(lead); await wait(450 * PACE); }
      }
    }
    if (!lead) { say(`Nobody wanted ${B(s.name)}. It stays with the bank.`); await wait(1400 * PACE); ev.close(); return; }
    P(lead).cash -= top; S.own[i] = { by: lead.id, floors: 0, pledged: false };
    sfx("capHammer"); drawBoard(); drawPieces(lead); // bang, bang, BANG
    view(`${B("Sold!")} ${B(lead.name)} gets ${B(s.name)} for ${B(money(top))}.`);
    await ev.sold(`${lead.name === "You" ? "It's yours" : `${first(lead)} gets it`} for ${money(top)}`); ev.close(); redraw(lead);
    if (s.kind === "st" && hasSet(lead, s.d)) cutFor("pool", lead, { x: COLOUR[s.d] }); else cutBigs(lead, [i]);
    const rv = rival && rival !== lead ? { other: rival } : null, paid = money(top); if (top >= s.price * 1.5 && top >= 200) cutFor("gallery", lead, { ...rv, amount: paid }); else if (rv && top >= 100) cutFor("auction", lead, { ...rv, amount: paid });
    if (lead.cpu && Math.random() < .4) roast("cpu", lead, {}, 1);
    else roast("auction_win", lead, { street: s.name, amount: money(top) }, .6);
    say(`${B("Sold!")} ${B(lead.name)} gets ${B(s.name)} for ${B(money(top))}.`);
    await wait(500 * PACE);
    }
  }

  /* ---------- the pages: each plays its own tune while it's open (lib/cappages.js) ---------- */
  const first = (p) => (p.cpu && TYCOON[p.ty] ? TYCOON[p.ty].short : p.name.split(" ")[0]);
  const who = (p) => ({ ty: p.ty, name: p.name, short: first(p) }); // what a page needs to know about somebody
  function withTune(pg, tune, hush = null) {
    let open = true;
    return { ...pg, async stamp(text, tag) { if (!open) return; pg.stamp(text, tag); await wait(1500 * PACE); }, close() { if (!open) return; open = false; hush && hush(); tune(); pg.close(); } };
  }
  const salePage = (i) => withTune(propertyPage(i, { tag: "sale" }), pageMusic(BIG_TUNE[SPACES[i].name]));
  const tipScene = (id, p, secret = false) => { const t = TIPS[id]; return scenePage("tip", { title: "Insider tip", headline: secret ? "Top secret" : t.title, small: secret ? "Eyes off, everybody" : t.body.join(" "), line: secret ? `Only ${first(p)} knows what it says. Look at your phone.` : t.keep ? "Keep it up your sleeve until you need it." : "Act on it before anybody asks." }); };
  function eventPage(key, p, c = {}) {
    const fx = c.card?.fx, W = {
      haven: () => ({ title: "Tax haven", amount: money(c.amount), line: c.amount ? "Everybody else's taxes. All yours." : "Somebody already emptied it." }),
      hall: () => ({ title: "Bribe City Hall", amount: money(BRIBE), line: "Buys you a free building. No questions asked." }),
      audit: () => ({ title: "Under audit", who: who(p), headline: me && p === me ? TYCOON[p.ty].short : first(p), line: `${c.why || "Getting caught"}${/[.!?]$/.test(c.why || "") ? "" : "."} Lawyer up for ${money(LAWYER)}, or roll a double to walk free.` }),
      scandal: () => ({ title: "Scandal", who: who(p), headline: c.card.head.join(" "), amount: fx.pay || fx.get ? money(fx.pay || fx.get) : "", line: c.card.body.join(" ") }),
    }[key]();
    return withTune(scenePage(key, W), pageMusic(PAGE_TUNE[key]), ambStart(key === "audit" ? "jail" : key)); // and the page's own background sound (Kevin): waves, building site, gasps...
  }
  // a hotel goes up: its street's card with the hotel lit
  async function hotelPage(i) {
    if (S.cuts?.tub == null && await playCut({ key: "tub", p: byId(S.own[i].by) })) return; // the first hotel of the game, straight away
    const pg = propertyPage(i, { owner: who(byId(S.own[i].by)), on: 4 }); await wait(700 * PACE); pg.stamp("Hotel built"); await wait(2200 * PACE); pg.close();
  }
  // somebody goes bust, and the Banker has a word about it
  async function goneBust(p, owner, owed) {
    const pg = bustPage(who(p), owner && who(owner), owed); await wait(3600 * PACE); pg.close(); if (!life.alive) return;
    if (await playCut({ key: S.cuts?.bust != null && players.filter((x) => P(x).out).length % 2 === 0 ? "b_opera" : "bust", p, amount: "$0" })) return; // the second one down gets the Banker in the opera box
    roastTurn = S.turn; await comment(bankSays("bust", { name: first(p), owner: owner ? first(owner) : "" }));
  }
  const deltaStamp = (pg, d, bust = false) => pg.stamp(bust ? "Bust" : d > 0 ? `+${money(d)}` : d < 0 ? money(d) : "Unscathed");
  async function buyOrAuction(p, i) {
    const s = SPACES[i], st = P(p);
    say(`${B(p.name)} landed on ${B(s.name)}. Nobody owns it yet.`);
    // the first time anyone lands here the Banker may have a word about the place first
    if (!S.seen[i] && hasLines(s.name)) { S.seen[i] = 1; if (roastTurn !== S.turn && Math.random() < .5) { roastTurn = S.turn; await comment(bankSays(s.name, { name: first(p) })); if (!life.alive) return; } }
    const pg = salePage(i);
    let buy = false;
    try {
    await wait(700 * PACE);
    if (st.cash >= s.price) {
      if (p.cpu) { await wait(900 * PACE); const ownsSome = s.kind === "st" ? inDistrict(s.d).some((j) => S.own[j] && S.own[j].by === p.id) : true; buy = st.cash - s.price >= 120 || (ownsSome && st.cash - s.price >= 0 && hasSetIf(p, i)); }
      else buy = (await ask(p, `${s.name} is for sale`, [{ id: "buy", label: `Buy it · ${money(s.price)}` }, { id: "auction", label: "Auction it", style: "alt" }], { step: "buy", i })) === "buy";
    }
    if (!life.alive) return;
    if (buy) { sfx("capStamp"); await pg.stamp("", "sold"); }
    else await wait(st.cash >= s.price ? 200 : 1400);
    } finally { pg.close(); }
    if (buy) {
      st.cash -= s.price; S.own[i] = { by: p.id, floors: 0, pledged: false };
      say(`${B(p.name)} bought ${B(s.name)} for ${B(money(s.price))}.${s.kind === "st" && hasSet(p, s.d) ? ` That's all of ${B(DISTRICTS[s.d].n)}. Rents double!` : ""}`);
      if (s.kind === "st" && hasSet(p, s.d) && !cutFor("pool", p, { x: COLOUR[s.d] })) roast("district", p, { district: DISTRICTS[s.d].n }, 1);
      else if (s.d === "bill" && cutFor("jewel", p, { amount: money(s.price) })) { /* a gold street, straight from the jeweller */ }
      else roast("buy", p, { street: s.name }, .35);
      cutBigs(p, [i]); redraw(p); await wait(1500 * PACE);
    } else { roast("pass_buy", p, { street: s.name }, .4); await auction(i, p); }
  }
  function rentDue(i) {
    const s = SPACES[i], o = S.own[i];
    if (s.kind === "big") return BIG_RENT[BIGS.filter((j) => S.own[j] && S.own[j].by === o.by && !S.own[j].pledged).length];
    const r = rents(s.price)[o.floors];
    return o.floors === 0 && hasSet(byId(o.by), s.d) ? r * 2 : r;
  }
  async function scandal(p) {
    if (!S.scandals.length) S.scandals = shuffle(SCANDALS.map((_, i) => i));
    const c = SCANDALS[S.scandals.pop()], fx = c.fx, st = P(p);
    sfx("capScandal"); roast("scandal", p, {}, .4);
    say(`${B("SCANDAL!")} ${B(p.name)}: ${c.head.join(" ")}. ${c.body.join(" ")}`);
    idleAll(`Scandal for ${p.name}: ${c.head.join(" ")}!`);
    const pg = eventPage("scandal", p, { card: c });
    try {
      await wait(3400 * PACE);
      if (fx.jail || fx.goto != null) { pg.close(); await wait(350 * PACE); return await scandalFx(p, c); }
      const before = st.cash, r = await scandalFx(p, c);
      const lost = before - P(p).cash; if (r !== false && lost > 0) { const x = c.head.join(" ").match(/yacht sinks|exchange vanishes/)?.[0]; if (x) cutFor("wreck", p, { x: x.replace("exchange", "crypto"), amount: "–" + money(lost) }); else cutFor("court", p, { amount: "–" + money(lost) }); }
      if (fx.tip) await pg.stamp("Keep it"); else await deltaStamp(pg, P(p).cash - before, r === false);
      return r;
    } finally { pg.close(); }
  }
  async function scandalFx(p, c) {
    const fx = c.fx, st = P(p);
    if (fx.pay) return pay(p, fx.pay, "pot", "the bill");
    if (fx.get) { gain(p, fx.get); if (fx.othersPay) for (const q of alive()) if (q !== p) await pay(q, fx.othersPay, "pot"); return true; }
    if (fx.payEach) { for (const q of alive()) if (q !== p) { if (!(await pay(p, fx.payEach, q))) return false; } return true; }
    if (fx.getEach) { for (const q of alive()) if (q !== p) await pay(q, fx.getEach, p); return true; }
    if (fx.losePct) { const amt = Math.round(st.cash * fx.losePct / 100 / 10) * 10; if (amt) { st.cash -= amt; if (fx.toPot) S.pot += amt; sfx("capCoins"); } return true; }
    if (fx.jail) { await toJail(p, "Leaked emails"); return "jail"; }
    if (fx.tip) { st.tips.push(fx.tip); return true; }
    if (fx.repairs) { const [f, t] = fx.repairs; const bill = owned(p).reduce((a, i) => a + (S.own[i].floors === 4 ? t : S.own[i].floors * f), 0); return bill ? pay(p, bill, "pot", "the union") : true; }
    if (fx.goto != null) { await moveTo(p, fx.goto); return land(p, 0); }
    return true;
  }
  async function insiderTip(p) {
    if (!S.tips.length) S.tips = shuffle(TIP_DECK.slice());
    const id = S.tips.pop(), t = TIPS[id], st = P(p);
    sfx("capTip"); roast("tip", p, {}, .4);
    const secret = party && t.keep;
    say(secret ? `${B(p.name)} picked up an ${B("Insider Tip")}. Only they know what it says.` : `${B("Insider Tip")} for ${B(p.name)}: ${B(t.title)}.`);
    if (p.remote) idle(p, `Insider Tip: ${t.title}. ${t.body.join(" ")}`);
    const pg = withTune(tipScene(id, p, secret), pageMusic("tip"), ambStart("tip"));
    try {
      await wait(2800 * PACE);
      const before = st.cash;
      if (t.get) gain(p, t.get);
      else if (t.getEach) { for (const q of alive()) if (q !== p) await pay(q, t.getEach, p); }
      else st.tips.push(id);
      if (t.get || t.getEach) { cutFor("races", p, { amount: money(st.cash - before) }); await deltaStamp(pg, st.cash - before); } else await pg.stamp(secret ? "Shh" : "Keep it");
    } finally { pg.close(); }
    return true;
  }
  async function toJail(p, why = "") {
    const st = P(p); st.pos = JAIL; st.jail = 1; sfx("capSiren"); roast("audit", p, {}, 1); cutFor("cell", p);
    say(`${B(p.name)} is ${B("Under Audit")}. Lawyer up or roll a double to get out.`);
    drawPieces(p);
    const pg = eventPage("audit", p, { why });
    try { await wait(1500 * PACE); await pg.stamp("Audited"); } finally { pg.close(); }
  }
  // Kevin: pieces bounce tile to tile, with a wooden clack as they land
  const hop = (p) => chips.get(p.id)?.lastChild?.animate([{ transform: "translateY(0) scale(1)" }, { transform: "translateY(-38%) scale(1.06)", offset: .45, easing: "ease-in" }, { transform: "translateY(0) scale(1.06, .92)", offset: .9 }, { transform: "translateY(0) scale(1)" }], { duration: 400, easing: "ease-out" });
  // Kevin: the camera runs on every screen; phones zoom in closer. The piece stays in the middle of the board's part of the screen.
  function zoomOn(p, z = window.innerWidth <= 1100 ? 2.1 : 1.35) {
    const [x, y] = spot(P(p).pos), at = (v, all, from, len, mid) => Math.min(-from / len * 100, Math.max((mid * 2 - from) / len * 100 - z * 100, (mid - from) / len * 100 - v / all * z * 100)); // never past the picture's edge
    camTo({ tx: at(x, isle().w, M.x, M.w, G.x + G.w / 2), ty: at(y, isle().h, M.y, M.h, window.innerHeight / 2), z });
  }
  const zoomOut = () => camTo({ tx: 0, ty: 0, z: 1 });
  /* ---------- passing Payday: the ticket and the notes (lib/capday.js). The cash is added up front so nothing is lost if the game ends ---------- */
  async function paydayFx(p) {
    roast("payday", p, {}, .3);
    const st = P(p), before = st.cash; st.cash += PAYDAY; say(`${B(p.name)} passed ${B("Payday")}: +${money(PAYDAY)}.`); drawWorth(p);
    const cashEl = () => cardsEl.querySelector(".cc-card.top .cc-m"), show = (v, on) => { const c = cashEl(); if (c) { c.textContent = money(v); c.classList.toggle("up", on); } };
    show(before, false); zoomOut(); sign.style.opacity = 0; await wait(380); if (!life.alive) return; sfx("capTicket");
    const R = wrapEl.getBoundingClientRect(), box = ([x, y, w, hh]) => ({ x: M.x + x / isle().w * M.w, y: M.y + y / isle().h * M.h, w: w / isle().w * M.w, h: hh / isle().h * M.h }), c = cardsEl.querySelector(".cc-card.top").getBoundingClientRect();
    setTimeout(() => life.alive && sfx("capCoins"), 2000);
    await payday(wrapEl, { room: box(inside()), tile: box(tileBox(0)), card: { x: c.left - R.left, y: c.top - R.top, w: c.width, h: c.height }, amount: PAYDAY, cash: (k) => show(before + Math.round(PAYDAY * k), k > 0 && k < 1), ping: () => sfx("capKaching") });
    if (Math.random() < .3) cutFor("bed", p, { amount: money(PAYDAY) });
    sign.style.opacity = ""; if (life.alive) zoomOn(p);
  }
  async function moveTo(p, dest) {
    const st = P(p);
    zoomOn(p); await wait(350 * PACE);
    while (st.pos !== dest && life.alive) { st.pos = (st.pos + 1) % N; drawPieces(p); zoomOn(p); hop(p); await wait(380); sfx("capStep"); await wait(120); if (st.pos === 0) { const tune = pageMusic("payday"); try { await paydayFx(p); } finally { tune(); } } }
    await wait(650 * PACE); zoomOut(); await wait(300 * PACE);
  }
  // resolve the space p is on. Returns false if p went bust, "jail" if p ended up under audit.
  async function land(p, roll) {
    const st = P(p), i = st.pos, s = SPACES[i];
    hot = i; drawBoard();
    if (s.kind === "st" || s.kind === "big") {
      const o = S.own[i];
      if (!o) { await buyOrAuction(p, i); return true; }
      if (o.by === p.id) { say(`${B(p.name)} is home on ${B(s.name)}.`); cutFor("carriage", p); roast("land_own", p, { street: s.name }, .5); await wait(1200 * PACE); return true; }
      const owner = byId(o.by);
      if (o.pledged || P(owner).out) { say(`${B(s.name)} is pledged to the bank. No rent today.`); await wait(1400 * PACE); return true; }
      if (P(owner).jail) { /* still collects: crime pays */ }
      const due = rentDue(i);
      const why = s.kind === "big" ? `${bigsOf(o.by)} of the Bigs owned` : o.floors ? ["", "1 house", "2 houses", "Complex", "Hotel"][o.floors] : hasSet(owner, s.d) ? "Whole colour owned, rent doubled" : "Bare land";
      const pg = withTune(rentPage(i, { who: who(p), owner: who(owner), amount: due, floors: o.floors, why }), pageMusic(BIG_TUNE[s.name]));
      try {
        await wait(1300 * PACE);
        const fz = st.tips.indexOf("freeze");
        if (fz >= 0) { st.tips.splice(fz, 1); sfx("capTip"); say(`${B(p.name)} landed on ${B(owner.name)}'s ${B(s.name)} but used a ${B("Rent Freeze")}. Pays nothing!`); await pg.stamp("Rent freeze"); return true; }
        say(`${B(p.name)} landed on ${B(s.name)} and pays ${B(owner.name)} ${B(money(due))}.`);
        await wait(900 * PACE);
        const ok = await pay(p, due, owner, `${owner.name}'s rent`);
        if (ok) { const run = S.rents = S.rents && S.rents.by === owner.id ? { by: owner.id, n: S.rents.n + 1, sum: S.rents.sum + due } : { by: owner.id, n: 1, sum: due }; // rents in a row to the same person
          if (run.n === 3) { if (run.sum >= 100) cutFor("ski", owner, { other: p, amount: money(run.sum) }); S.rents = null; }
          const big = due >= 100, k = Math.random() < .55 ? "rent_pay" : "rent_collect", to = k === "rent_pay" ? p : owner;
          if (due < 400 || !cutFor("bar", owner, { other: p, amount: money(due) })) roast(k, to, { owner: owner.name, other: p.name, street: s.name, amount: money(due) }, big ? .75 : .2); }
        await pg.stamp(ok ? "Paid" : "Bust");
        redraw(p); return ok;
      } finally { pg.close(); }
    }
    if (s.kind === "tax") {
      const amt = s.pct ? Math.round(st.cash * s.pct / 100 / 10) * 10 : s.amount;
      const lh = st.tips.indexOf("loophole");
      const pg = withTune(taxPage(s, amt, s.pct ? "Till death, or a better offer." : "Straight into the Tax Haven pot."), pageMusic(s.pct ? "divorce" : "stealth"), ambStart("tax"));
      try {
        if (lh >= 0) { st.tips.splice(lh, 1); sfx("capTip"); say(`${B(s.name)}? ${B(p.name)} found a ${B("Tax Loophole")}. Pays nothing.`); await wait(1400 * PACE); await pg.stamp("Loophole"); return true; }
        say(`${B(s.name)}! ${B(p.name)} pays ${B(money(amt))} into the Tax Haven pot.`);
        roast("tax", p, { amount: money(amt) }, .55);
        await wait(1300 * PACE); const ok = await pay(p, amt, "pot", s.name); if (ok && s.pct && amt >= 100) cutFor("divorce", p, { amount: "–" + money(amt) }); else if (ok && S.pot >= 300) cutFor("b_coins", p, { amount: money(S.pot) }); if (ok && !s.pct) cutFor("island", p, { amount: money(amt) }); redraw(p); await pg.stamp(ok ? "Paid" : "Bust"); return ok;
      } finally { pg.close(); }
    }
    if (s.kind === "scandal") { const r = await scandal(p); redraw(p); return r; }
    if (s.kind === "tip") { await insiderTip(p); redraw(p); return true; }
    if (s.what === "haven") {
      const got = S.pot;
      const pg = eventPage("haven", p, { amount: got }); roast("haven", p, { amount: money(got) }, .55);
      try {
        await wait(1400 * PACE);
        if (got > 0) { S.pot = 0; gain(p, got); if (got >= 200) cutFor("jet", p, { amount: money(got) }); say(`${B(p.name)} found the ${B("Tax Haven")} and helped themselves to ${B(money(got))}.`); }
        else { say(`${B(p.name)} reached the ${B("Tax Haven")}. Somebody already emptied it.`); }
        redraw(p); await pg.stamp(got > 0 ? "All yours" : "Empty");
      } finally { pg.close(); }
      return true;
    }
    if (s.what === "hall") {
      const opts = manageOptions(p).filter((o) => o.kind === "up");
      const pg = eventPage("hall", p); roast("bribe", p, {}, .5);
      try { return await hall(pg, opts); } finally { pg.close(); }
    }
    async function hall(pg, opts) {
      await wait(900 * PACE);
      if (!opts.length || st.cash < BRIBE) { say(`${B(p.name)} visits ${B("City Hall")}. Nothing worth bribing for yet.`); await wait(600 * PACE); await pg.stamp("No deal"); return true; }
      let pickI = null;
      if (p.cpu) { await wait(800 * PACE); pickI = opts.sort((a, b) => b.cost - a.cost)[0].i; }
      else { const r = await ask(p, `Bribe City Hall: ${money(BRIBE)} for a free building?`, [...opts.map((o) => ({ id: String(o.i), label: `${NEXT_LABEL[S.own[o.i].floors]} on ${SPACES[o.i].name}` })), { id: "no", label: "No thanks", style: "alt" }], { step: "hall", opts: opts.map((o) => o.i) }); if (r && r !== "no") pickI = Number(r); }
      if (pickI != null && S.own[pickI] && S.own[pickI].floors < 4) {
        st.cash -= BRIBE; S.pot += BRIBE; S.own[pickI].floors++; sfx("capStamp");
        say(`${B(p.name)} slipped City Hall ${money(BRIBE)}. ${B(SPACES[pickI].name)} now has ${A_LABEL[S.own[pickI].floors]}.`);
        cutFor("steak", p, { amount: money(BRIBE) }); redraw(p); await pg.stamp("Approved"); if (S.own[pickI].floors === 4) { pg.close(); sfx("capTower"); await hotelPage(pickI); }
      } else await pg.stamp("No deal");
      return true;
    }
    if (s.what === "jail") { await toJail(p, "Wandered in. Bold."); return "jail"; }
    return true;
  }

  /* ---------- one player's turn ---------- */
  async function turnOf(p) {
    const st = P(p);
    st.turns++; built = [];
    drawLap(p); redraw(p);
    hot = st.pos; drawBoard();
    if (st.jail) say(`${B(p.name)} is still ${B("under audit")}.`);
    idleAll(`${p.name}'s turn.`);
    if (!p.cpu && !st.jail && Math.random() < .06 && roastTurn !== S.turn) { roastTurn = S.turn; await roastShow("start_lap", null); }
    // under audit?
    if (st.jail) {
      let how;
      const judge = st.tips.includes("judge");
      if (p.cpu) { await wait(700 * PACE); how = judge ? "judge" : (st.cash > 350 && S.lap < 8) || st.jail >= 3 ? "pay" : "roll"; }
      else {
        const b = [{ id: "roll", label: st.jail >= 3 ? "Last try: roll for a double" : "Roll for a double" }, { id: "pay", label: `Lawyer up · ${money(LAWYER)}`, disabled: st.cash < LAWYER }];
        if (judge) b.unshift({ id: "judge", label: "Use Bribe the Judge" });
        how = await ask(p, "You're under audit", b, { step: "jail", judge, tries: st.jail });
      }
      if (!life.alive) return;
      if (how === "judge") { st.tips.splice(st.tips.indexOf("judge"), 1); st.jail = 0; sfx("capTip"); say(`${B(p.name)} bribed the judge. Case dismissed!`); cutFor("limo", p); roast("audit_out", p, {}, .6); await wait(1800 * PACE); }
      else if (how === "pay") { if (!(await pay(p, LAWYER, "pot", "the lawyer"))) return; st.jail = 0; say(`${B(p.name)} lawyered up for ${money(LAWYER)}. Free to go.`); cutFor("limo", p, { amount: money(LAWYER) }); roast("audit_out", p, {}, .6); await wait(1200 * PACE); }
      else {
        const [a, b] = await rollAnim(short(p));
        if (a === b) { st.jail = 0; sfx("capKaching"); say(`A double! ${B(p.name)} walks free.`); roast("audit_out", p, {}, .5); await wait(900 * PACE); await moveTo(p, (st.pos + a + b) % N); await land(p, a + b); redraw(p); await flushRoast(); return; }
        if (st.jail >= 3) { say(`No double. ${B(p.name)} has to pay the lawyer.`); await wait(900 * PACE); if (!(await pay(p, LAWYER, "pot", "the lawyer"))) return; st.jail = 0; await moveTo(p, (st.pos + a + b) % N); await land(p, a + b); redraw(p); await flushRoast(); return; }
        st.jail++; say(`No double. ${B(p.name)} stays under audit.`); await wait(1400 * PACE); return;
      }
    }
    let doubles = 0;
    for (let go = 0; go < 3 && life.alive && !st.out; go++) {
      // before rolling: gentrify, pledge, buy back, takeovers
      if (p.cpu) await cpuManage(p);
      else {
        for (let n = 0; n < 30 && life.alive; n++) {
          const opts = manageOptions(p);
          cardsEl.querySelector(`[data-pid="${p.id}"]`)?.classList.toggle("can", opts.length > 0 && !p.remote);
          const r = await ask(p, `${p.name}, your turn`, [{ id: "roll", label: "Roll the dice" }, ...(opts.length ? [{ id: "manage", label: "My empire", style: "cap-hidden" }] : [])], { step: "turn", canManage: opts.length > 0 });
          if (!life.alive) return;
          cardsEl.querySelectorAll(".can").forEach((x) => x.classList.remove("can"));
          if (r !== "manage") break;
          const pg = openEmpire(p);
          try {
            for (let k = 0; k < 40 && life.alive; k++) {
              pg.draw();
              const o2 = manageOptions(p);
              // phone players still pick on their phone; the TV shows the page. Local players tap the page itself.
              const pickM = p.remote ? await ask(p, "Your empire", [...o2.map((o) => ({ id: o.id, label: o.label, disabled: o.disabled })), { id: "done", label: "Done", style: "alt" }], { step: "manage", opts: o2.map(({ id, label, disabled, kind, i, cost }) => ({ id, label, disabled: !!disabled, kind, i, cost })) }) : await pg.pick();
              if (!pickM || pickM === "done") break;
              if (pickM.startsWith("trade") || pickM.startsWith("take")) { pg.close(); await doManage(p, pickM); break; }
              await doManage(p, pickM, true);
            }
          } finally { pg.close(); }
        }
      }
      if (!life.alive) return;
      await flushRoast(); // trades, pledges, buildings before the roll
      const [a, b] = await rollAnim(short(p));
      if (a === b) doubles++;
      if (doubles === 3) { cutFor("car", p); roast("doubles", p, {}, 1); say(`Three doubles in a row? ${B(p.name)} looks suspicious.`); await wait(1000 * PACE); await toJail(p, "Suspiciously lucky dice"); break; }
      await wait(400 * PACE);
      await moveTo(p, (st.pos + a + b) % N);
      const r = await land(p, a + b);
      redraw(p);
      await flushRoast();
      if (!r || r === "jail" || st.out || st.jail) break;
      if (a !== b) break;
      say(`${B(p.name)} rolled a double. Go again!`); await wait(1000 * PACE);
    }
  }

  /* ---------- the game ---------- */
  // phones: the lobby's Start sits below the fold, so the game would open scrolled down (board cut off at the top)
  window.scrollTo(0, 0);
  fit(); drawLap(players[S.turn % players.length]); redraw();
  requestAnimationFrame(onResize); setTimeout(onResize, 600); // again once the page has settled
  say(`Everyone starts with ${B(money(START_CASH))}. Greed is good. Probably.`);
  bankerPreload(); preload([islePic(), isleSign, ...homePics(S.ty), ...pagePics()]); flyPics(); setTimeout(() => life.alive && cutFiles(S.ty, "", () => life.alive), 20000); // the scenes, once everything else is in
  if (!saved) cutFiles(S.ty, "b_play"); // but the Banker's welcome comes right after the opening
  // a new game opens with Greedwich, the rules, the contract and the money, each waiting for a press (Kevin 2026-12-28, lib/capopening.js)
  if (!saved) {
    const opening = capOpening({ players, roller: players[S.turn % players.length], cash: money(START_CASH), each: "$1.5 million", long: S.laps === LENGTHS.long, onBanker: () => bankerJingle() });
    window.addEventListener("gamesroom:leave", opening.stop, { once: true }); window.addEventListener("hashchange", opening.stop, { once: true });
    await opening.done;
    window.removeEventListener("gamesroom:leave", opening.stop); window.removeEventListener("hashchange", opening.stop);
    if (!life.alive) return;
    idleAll("Eyes on the TV.");
    await playCut({ key: "b_play", p: players[0] }); if (!life.alive) return;
  }
  await wait(1200);
  /** The gold statue goes up for whoever is first in line (Kevin 2026-12-26: "We also need a video for the winner!"). */
  const statueFor = (line) => winFilm({ ty: line[0].ty, name: line[0].name }, line.slice(1).map((p) => p.ty));
  while (life.alive && alive().length > 1 && alive().some((p) => !p.cpu) && S.lap <= S.laps) {
    const p = players[S.turn % players.length];
    store.save(S);
    if (!P(p).out) await turnOf(p);
    if (!life.alive) return;
    cutStandings(p);
    await flushRoast();
    S.turn++;
    if (S.turn % players.length === 0) {
      S.lap++;
      if (S.laps >= 6 && S.lap === Math.floor(S.laps / 2) + 1 && S.laps !== LENGTHS.long && alive().length > 1) await playCut({ key: "b_balloon", p }); if (!life.alive) return;
      if (S.lap >= S.laps) warm(statueFor(alive().sort((a, b) => worth(b) - worth(a)).concat(players.filter((q) => P(q).out)))); // its pictures, ready for the end
      // every 4 laps the banker has a word with the poorest (or richest) player
      if (S.lap > 1 && S.lap % 4 === 1 && S.lap <= S.laps && alive().length > 1) {
        const rk = alive().sort((a, b) => worth(a) - worth(b)), low = Math.floor(S.lap / 4) % 2 === 1, q = low ? rk[0] : rk[rk.length - 1];
        roastTurn = S.turn; await roastShow(low ? "poorest" : "richest", q, { amount: money(worth(q)) });
        if (!life.alive) return;
      }
    }
    hot = -1;
  }
  if (!life.alive) return;
  store.done();

  /* ---------- the end ---------- */
  const ranked = players.slice().sort((a, b) => (P(a).out ? -1e9 + P(a).bust : worth(a)) < (P(b).out ? -1e9 + P(b).bust : worth(b)) ? 1 : -1);
  const winner = ranked[0];
  players.forEach((p) => { p.score = Math.max(0, Math.round(worth(p))); });
  sfx("capWin");
  rolled.textContent = `${short(winner)} WINS`; diceEl.replaceChildren(); redraw(winner);
  say(`${B(winner.name)} is the richest tycoon in Greedwich with ${B(money(worth(winner)))}.`);
  phoneWait(`${winner.name} wins Greedwich with ${money(worth(winner))}.`);
  await roastShow("win", winner, { amount: money(worth(winner)) });
  if (!life.alive) return;
  if (party) phoneWait("Eyes on the TV...");
  await playFilm(statueFor(ranked), players); if (!life.alive) return;
  const scored = humans.map((hp) => { const p = players.find((x) => x.id === hp.id); hp.score = p ? p.score : 0; hp.ty = p?.ty; return hp; });
  music();
  if (players.every((p) => p === winner || P(p).out)) earn("greedwich", winner);
  finish(ui.body, game, scored, { end: { winners: scored.filter((p) => p.id === winner.id) }, lines: [`${winner.name}${winner.cpu ? " (computer)" : ""} finished richest with ${money(worth(winner))}.`, "Your score is your net worth: cash, streets and buildings."], onAgain: () => play(root, game) });
}
