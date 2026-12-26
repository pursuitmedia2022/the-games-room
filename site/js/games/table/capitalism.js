// CAPITALISM (Classic hub, Kevin 2026-12-06): a cheeky, slightly dark property game set in the city of Greedwich.
// Roll two dice round a 32-space ring road. Buy streets and Big Industries, or throw them to a live bidding war.
// Own a whole district and its rent doubles; gentrify it with luxury floors and a tower. Scandal cards are read out
// on the TV, Insider Tips stay secret on your phone. Taxes go into the Tax Haven pot. Land on Under Audit
// (or get caught) and you're stuck till you lawyer up or roll a double. Run out of money and you're bust.
// The richest tycoon when the laps run out wins (or the last one standing). Solo: you against two computer tycoons.
// TV (Kevin): no bottom rail; the board fills the screen with even padding, lap/dice/timer sit top right.
// All the game lives in one plain object S, so it can be saved and resumed.
import { isLandPhone } from "../../lib/landscape.js";
import { h, lifecycle, shuffle } from "../../lib/util.js";
import { shell, finish } from "../../lib/ui.js";
import { gamePlayers, isParty, phoneWait, phoneTell } from "../../lib/party.js";
import { choose, wait, cpuPlayer, optionRow } from "../../lib/tablegame.js";
import { tableTheme } from "../../lib/classic3.js";
import { sfx, crowdStart, ambStart } from "../../lib/sfx-classic.js";
import { musicStart, pageMusic, themeSong } from "../../lib/music.js";
// each event page plays its own tune (Kevin 2026-12-07); the Bigs get theirs on their For Sale / Rent pages
const BIG_TUNE = { "Big Oil": "oil", "Big Tobacco": "tobacco", "Big Pharma": "pharma", "Big Tech": "tech" };
const PAGE_TUNE = { haven: "haven", hall: "hall", jail: "audit", scandal: "gazette", tip: "tip", payday: "payday" };
import { lobbyWithSave, saver } from "../../lib/save.js";
import { playFilm, warm } from "../../lib/film.js";
import { TOWN_FILM } from "../../lib/capfilm.js";
import { winFilm } from "../../lib/capwinfilm.js";
import {
  SPACES, N, JAIL, DISTRICTS, inDistrict, BIGS, rents, floorCost, BIG_RENT, money, SCANDALS, TIPS, TIP_DECK,
  START_CASH, PAYDAY, LAWYER, BRIBE, FLOOR_LABEL, glassBoard, boardPics, deedSvg, scandalSvg, tipSvg, dieSvg, spot, stand, setBoardShape, RECTS, BW, BH,
} from "../../lib/capart.js";
import { TYCOONS, TYCOON, place, scenePic, tyBig, namePic, gemPic } from "../../data/capcast.js";
import { stagePage, tycoonPicker, tyEl, gem, sash, preload, preloadCast } from "../../lib/capstage.js";
import { bankerIntro, bankerJingle, bankerPreload, bankLine, hasLines, roastEl } from "../../lib/capbanker.js";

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
  const saved = await lobbyWithSave(ui.body, game, {
    extra: h("div", { class: "tg-opts cap-opts" }, len),
    rules: ["Roll round Greedwich. Buy what you land on, or throw it to a bidding war.", "Own a whole district and the rent doubles. Then gentrify: three luxury floors and a tower.", "Scandals hit everyone, Insider Tips stay secret. Go bust and you're out. Richest tycoon wins."],
  });
  if (!life.alive) return;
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
      const P1 = tycoonPicker(party ? "Pick on your phone. One of each, first in gets them." : "Tap the tycoon you want to be"), stop = () => P1.close();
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

  /* ---------- the TV ---------- */
  const bsvg = h("div", { class: "cap-bsvg" });
  const center = h("div", { class: "cap-center" });
  const pieces = h("div", { class: "cap-pieces" });
  // Phones (Kevin): the board stays in the top half, so a camera zooms in on the moving piece (cap-cam) and back out.
  // Kevin: the welcome sign / logo in the middle zooms with the board (it's inside the camera, under the pieces)
  // Bug (Kevin, phones): scaling the whole board as one layer made phones drop patches of it under the moving chip.
  // Now the board zooms by changing its SVG viewBox (drawn sharp at every zoom, no giant layer), and only the light
  // layer on top (welcome sign + pieces) is moved with a CSS transform.
  const camTop = h("div", { class: "cap-camtop" }, center, pieces);
  const cam = h("div", { class: "cap-cam" }, bsvg, camTop);
  const boardEl = h("div", { class: "cap-board" }, cam);
  const rolled = h("span", { class: "cap-cap" }), diceEl = h("span", { class: "cap-dice" });
  const acts = h("div", { class: "tg-actbar cap-acts" });
  const worthEl = h("div", { class: "cap-worth" });
  const note = h("div", { class: "cap-note", "aria-live": "polite" });
  const side = h("div", { class: "cap-side" },
    h("div", { class: "cap-turn" }, rolled, diceEl),
    acts, h("div", { class: "cap-lbl" }, "Net worth"), worthEl, note);
  const wrapEl = h("div", { class: "cap-wrap" }, boardEl, side);
  ui.body.replaceChildren(wrapEl);
  // Fit the board to the screen's shape: as wide as the room beside the side column allows, as tall as the screen
  // allows with the same padding at the bottom as on the left; the tiles stretch to the shape (setBoardShape).
  function fit() {
    const W = window.innerWidth, H = window.innerHeight;
    // Phones (Kevin: "shockingly bad"): portrait stacks a TALL board over the turn box; landscape puts a slim side column
    // beside a board that fits the screen height.
    const stack = W <= 1100 && W < H * 1.15, sideW = W > 1100 ? 360 : 250, gap = W > 1100 ? 36 : 16;
    wrapEl.classList.toggle("cap-stack", stack); wrapEl.classList.toggle("cap-land", !stack && W <= 1100);
    if (!wrapEl.isConnected) return;
    if (stack) {
      const w = wrapEl.getBoundingClientRect().width - 16, hh = Math.max(200, H - 270 - boardEl.getBoundingClientRect().top - window.scrollY); // Kevin: player cards now one small row, so the board gets the room (the turn box + buttons + cards + note need ~250px)
      const ar = setBoardShape(Math.max(w / hh, .8), .8), bh = w / ar;
      wrapEl.style.setProperty("--bh", bh + "px"); wrapEl.style.setProperty("--bw", w + "px"); boardEl.style.aspectRatio = String(ar);
      // the rest of the screen holds the turn box, buttons and net worth, scrolling on its own so the board never moves
      wrapEl.style.setProperty("--sideh", Math.max(150, H - (boardEl.getBoundingClientRect().top + window.scrollY) - bh - 20 - 84) + "px"); // 84 = the player cards along the bottom edge
      return;
    }
    const r = wrapEl.getBoundingClientRect(), pad = Math.max(W > 1100 ? 24 : 10, r.left);
    // Sideways phones: the side rail already takes the left edge, so the board runs from the rail to the side column.
    const w = (isLandPhone() ? r.width - 12 : Math.min(r.width, W - 2 * pad)) - sideW - gap, hh = H - (boardEl.getBoundingClientRect().top + window.scrollY) - (W > 1100 ? pad : 8);
    const ar = setBoardShape(w / hh);
    const bh = Math.min(hh, w / ar);
    wrapEl.style.setProperty("--bh", bh + "px"); wrapEl.style.setProperty("--bw", bh * ar + "px"); boardEl.style.aspectRatio = String(ar);
  }
  let fitT = 0;
  const onResize = () => { clearTimeout(fitT); fitT = setTimeout(() => { fit(); drawBoard(); drawPieces(); }, 120); };
  window.addEventListener("resize", onResize);
  window.addEventListener("gamesroom:leave", () => window.removeEventListener("resize", onResize), { once: true });
  window.addEventListener("hashchange", () => window.removeEventListener("resize", onResize), { once: true });
  const chips = new Map(players.map((p) => { const c = h("span", { class: "cap-piece", title: p.name }, chipEl(p)); pieces.append(c); return [p.id, c]; }));

  let hot = -1, pick = null;
  let camS = { tx: 0, ty: 0, z: 1 }, camRaf = 0;
  function applyCam(st) {
    camTop.style.transform = st.z === 1 && !st.tx && !st.ty ? "" : `translate(${st.tx}%, ${st.ty}%) scale(${st.z})`;
    const sv = bsvg.querySelector("svg"); if (!sv) return;
    if (!sv.dataset.vb) sv.dataset.vb = sv.getAttribute("viewBox");
    const [x, y, w, hh] = sv.dataset.vb.split(/[\s,]+/).map(Number);
    sv.setAttribute("viewBox", st.z === 1 && !st.tx && !st.ty ? sv.dataset.vb : `${x - st.tx / st.z / 100 * w} ${y - st.ty / st.z / 100 * hh} ${w / st.z} ${hh / st.z}`);
  }
  function camTo(to, ms = 600) {
    cancelAnimationFrame(camRaf);
    const from = { ...camS }, t0 = performance.now(), ease = (k) => 1 - Math.pow(1 - k, 3);
    const step = (now) => {
      const k = Math.min(1, (now - t0) / ms), e = ease(k);
      camS = { tx: from.tx + (to.tx - from.tx) * e, ty: from.ty + (to.ty - from.ty) * e, z: from.z + (to.z - from.z) * e };
      if (k >= 1) camS = { ...to };
      applyCam(camS);
      if (k < 1) camRaf = requestAnimationFrame(step);
    };
    camRaf = requestAnimationFrame(step);
  }
  const drawBoard = () => { bsvg.innerHTML = glassBoard({ own: S.own, colorOf, hot, pick }); applyCam(camS); requestAnimationFrame(alignCards); };
  // Kevin: the top of the black card lines up with the top of the board's tiles (the tiles sit a little inside the svg)
  function alignCards() {
    if (wrapEl.classList.contains("cap-stack")) { side.style.paddingTop = side.style.paddingBottom = ""; return; }
    if (camS.z > 1) return; // camera zoomed in: measure again later
    let y = Infinity, yb = -Infinity;
    for (const r of bsvg.querySelectorAll(".cap-sp image")) { const b = r.getBoundingClientRect(); if (b.width > 20 && b.height > 20) { if (b.top < y) y = b.top; if (b.bottom > yb) yb = b.bottom; } }
    if (!isFinite(y)) return;
    // ...and the bottom of the roll button lines up with the bottom of the board's tiles (Kevin)
    side.style.paddingBottom = Math.max(0, Math.round(side.getBoundingClientRect().bottom - yb)) + "px";
    const lastBtn = [...acts.querySelectorAll(".tg-btn")].pop();
    if (lastBtn) { const d = Math.round(lastBtn.getBoundingClientRect().bottom - yb); if (d) side.style.paddingBottom = Math.max(0, (parseFloat(side.style.paddingBottom) || 0) + d) + "px"; }
    const cur = parseFloat(side.style.paddingTop) || 0;
    const cardTop = worthEl.getBoundingClientRect().top + parseFloat(getComputedStyle(worthEl).paddingTop) - cur;
    side.style.paddingTop = Math.max(0, Math.round(y - cardTop)) + "px";
  }

  function drawPieces(lead = null) {
    const at = {};
    alive().forEach((p) => (at[P(p).pos] ||= []).push(p));
    players.forEach((p) => {
      const c = chips.get(p.id);
      if (P(p).out) { c.hidden = true; return; }
      const here = at[P(p).pos], s = stand(P(p).pos, here.indexOf(p), here.length);
      c.hidden = false; c.style.left = s.left + "%"; c.style.top = s.top + "%"; c.style.height = s.h + "%"; c.style.zIndex = s.z + (p === lead ? 2000 : 0);
      c.classList.toggle("lead", p === lead); c.classList.toggle("jail", !!P(p).jail);
    });
  }
  // the turn box: "KELSI'S TURN" until they roll, then "KELSI ROLLED" + the dice
  // long names ("THE DUCHESS ROLLED") close up, then shrink, so the dice never cut them off
  function turnText(t) {
    rolled.textContent = t; rolled.style.letterSpacing = rolled.style.fontSize = "";
    const over = () => rolled.scrollWidth > rolled.clientWidth;
    if (over()) rolled.style.letterSpacing = ".1em";
    if (over()) rolled.style.fontSize = Math.max(11, Math.floor(parseFloat(getComputedStyle(rolled).fontSize) * rolled.clientWidth / rolled.scrollWidth)) + "px";
  }
  function drawLap(p) { if (!p) return; diceEl.replaceChildren(); turnText(p.name === "You" ? "YOUR TURN" : `${short(p)}'S TURN`); }
  // Player panel (Kevin picked "black cards"): every player is a black credit card. Whose turn it is sits on top of
  // the pile as a full card; everyone else peeks out behind, next up nearest the top. Same on TV and phones.
  let topId = null, viewId = null, lastCur = null;
  function drawWorth(cur = null) {
    // upright phones (Kevin): one row; whose turn it is in front, the rest peek off the right edge. Swipe or tap a peeking
    // card to bring it to the front; tap the front card to see that player's empire (your own on your turn = manage).
    const row = wrapEl.classList.contains("cap-stack");
    if (cur !== lastCur) viewId = null;
    lastCur = cur;
    const turnTop = cur && !P(cur).out ? cur : (alive()[0] || players[0]);
    const top = row && viewId && byId(viewId) ? byId(viewId) : turnTop;
    const k = players.indexOf(top), n = players.length;
    // Kevin: the pile hangs DOWN from the top card. Under it, the same-shaped cards (a little smaller each time) peek out
    // the bottom showing their names: next up first, then the rest in turn order; bust players last.
    const behind = [];
    for (let j = 1; j < n; j++) behind.push(players[(k + j) % n]);
    if (!row) behind.sort((a, b) => (P(a).out ? 1 : 0) - (P(b).out ? 1 : 0));
    const dotsOf = (p) => {
      const ds = owned(p).map((i) => SPACES[i]).sort((a, b) => a.i - b.i);
      return h("div", { class: "cap-dots" }, ds.map((s, j) => h("span", { class: s.kind === "big" ? "big" : "st", style: { "--j": j, ...(s.kind === "st" ? { background: DISTRICTS[s.d].c } : {}) }, title: s.name })), P(p).tips.length ? h("span", { class: "tipn", title: "Insider Tips" }, `✉ ${P(p).tips.length}`) : null);
    };
    const cash = (p) => h("span", {}, P(p).out ? "BUST" : money(P(p).cash));
    const card = (p, i) => {
      const isTop = p === top;
      const base = { "data-pid": p.id, style: { "--c": TYCOON[p.ty].col, "--k": i, "z-index": 10 - i, "--tilt": isTop ? "0deg" : (i % 2 ? "-1deg" : "1deg") },
        onclick: () => {
          const b = acts.querySelector(".cap-hidden");
          if (row && p !== top) { viewId = p.id; drawWorth(cur); return; }
          if (p === cur && b) b.click(); else if (row) viewEmpire(p);
        } };
      // phone carousel: the next player peeks in on the right, the previous one on the left, anyone else waits off screen
      const pos = isTop ? "" : i === 1 ? " nx" : i === n - 1 && n > 2 ? " pv" : " far";
      const cls = "cap-pl cap-card" + (P(p).out ? " out" : "") + (p === cur ? " cap-on" : "") + pos;
      if (!isTop) return h("div", { ...base, class: cls + " peek" },
        h("div", { class: "cap-peekbar" }, chipEl(p), h("b", { class: "cap-pln" }, p.cpu ? TYCOON[p.ty].short : p.name), dotsOf(p), h("div", { class: "cap-plr" }, cash(p))));
      return h("div", { ...base, class: cls + " top" + (topId !== p.id ? " flip" : "") },
        h("div", { class: "cap-cardhd" }, h("span", { class: "cap-brand" }, "Greedwich Black"), chipEl(p)),
        h("i", { class: "cap-emv" }),
        h("div", { class: "cap-plr" }, cash(p)),
        h("div", { class: "cap-cardft" }, h("b", { class: "cap-pln" }, p.name), dotsOf(p)));
    };
    worthEl.replaceChildren(card(top, 0), ...behind.map((p, j) => card(p, j + 1)));
    topId = top.id;
  }
  // swipe the phone card row to cycle through the players
  let swX = null;
  worthEl.addEventListener("touchstart", (e) => { swX = e.touches[0].clientX; }, { passive: true });
  worthEl.addEventListener("touchend", (e) => {
    if (swX == null || !wrapEl.classList.contains("cap-stack")) return;
    const dx = e.changedTouches[0].clientX - swX; swX = null;
    if (Math.abs(dx) < 40) return;
    const list = players.filter((q) => !P(q).out), at = Math.max(0, list.findIndex((q) => q.id === (viewId || (lastCur && lastCur.id) || list[0].id)));
    viewId = list[(at + (dx < 0 ? 1 : -1) + list.length) % list.length].id; drawWorth(lastCur);
  });
  // look at anyone's empire (read only)
  function viewEmpire(p) { if (document.querySelector(".cap-emp")) return; const pg = empirePage(p, true); pg.pick().then(() => pg.close()); }
  const short = (p) => (p.cpu && TYCOON[p.ty] ? TYCOON[p.ty].short : p.name.split(" ")[0]).toUpperCase(); // Crude Judy is JUDY, not CRUDE
  const poss = (p) => (p.name === "You" ? "Your" : p.name + "'s");
  // solo, the human is called "You": fix the verbs ("You is bust" -> "You are bust")
  const VERB = { is: "are", pays: "pay", has: "have", gets: "get", walks: "walk", bids: "bid", stays: "stay", looks: "look", takes: "take", visits: "visit", buys: "buy" };
  const you = (t) => t.replace(/<b>You<\/b> (\w+)/g, (m, v) => `<b>You</b> ${VERB[v] || v}`).replace(/<b>You<\/b>'s/g, "<b>Your</b>");
  const say = (html) => { note.innerHTML = you(html); };
  const B = (t) => `<b>${String(t).replace(/</g, "&lt;")}</b>`;
  // Landing on a street or Big industry: its logo fades in where the welcome sign sits, deed under it (Kevin).
  const logoEl = (name) => h("div", { class: "cap-logo" }, h("b", {}, name));
  const showCards = (cards, cap = "", logo = null) => {
    if (center.classList.contains("roasting")) { roastTok++; center.classList.remove("roasting"); center.style.opacity = "1"; }
    center.classList.toggle("has-logo", !!logo);
    center.replaceChildren(logo ? logoEl(logo) : h("div", { class: "cap-welcome" }, h("div", { class: "cap-script" }, h("span", {}, "Welcome to"), " ", h("span", {}, "Greedwich")), h("div", { class: "cap-pop" }, h("span", {}, "POPULATION: FALLING"), h("i", {}, " · "), h("span", {}, "RENTS: RISING"))),
      h("div", { class: "cap-stage" }, cards.map((c) => { const d = h("div", { class: "cap-cardbox" }); d.innerHTML = c; return d; })),
      ...(cap ? [h("div", { class: "cap-caption" }, cap)] : []));
  };
  /* ---------- the banker (Kevin 2026-12-07): roasts pop up inside the board's centre square (the welcome sign fades,
     he has his say, it fades back). Moments queue a roast with a chance; the best one shows at the next quiet moment,
     at most one per turn unless it's big news (bust, audit, three doubles, the win). ---------- */
  const PRI = { win: 9, bust: 8, audit: 7, doubles: 7, district: 6, trade_yes: 5, trade_no: 5, auction_win: 5, cpu: 5, rent_pay: 4, rent_collect: 4, audit_out: 3, haven: 3, bribe: 3, tax: 3, pledge: 3, gentrify: 3 };
  const YOU = { is: "are", has: "have", wins: "win", owns: "own", pays: "pay", gets: "get", needs: "need", looks: "look", does: "do", was: "were", "isn't": "aren't", "doesn't": "don't", "hasn't": "haven't" };
  const fixYou = (line, p) => (p && p.name === "You" ? line.replace(/\bYou (\S+)/g, (m, v) => `You ${YOU[v] || v}`).replace(/\bYou's\b/g, "Your") : line);
  let roastQ = null, roastTurn = -1, roastTok = 0;
  function roast(key, p, ctx = {}, chance = 1, sub = "") {
    if (Math.random() > chance || !hasLines(key)) return;
    const pr = PRI[key] || 2;
    if (!roastQ || pr > roastQ.pr) roastQ = { key, p, ctx, pr, sub };
  }
  async function flushRoast() {
    const q = roastQ; roastQ = null;
    if (!q || !life.alive || (roastTurn === S.turn && q.pr < 7)) return;
    roastTurn = S.turn;
    await roastShow(q.key, q.p, q.ctx, q.sub);
  }
  async function roastShow(key, p, ctx = {}, sub = "", ms = 5400) {
    const line = fixYou(bankLine(key, { name: p ? p.name : "", ...ctx }), p); if (!line) return;
    const tok = ++roastTok;
    center.style.opacity = "0"; await wait(300);
    if (tok !== roastTok || !life.alive) return;
    const r = roastEl(line, { chip: p ? chipEl(p).outerHTML : "", sub });
    center.classList.add("roasting"); center.append(r); center.style.opacity = "1"; bankerJingle();
    await wait(ms);
    if (tok !== roastTok) return;
    center.style.opacity = "0"; await wait(300);
    if (tok !== roastTok) return;
    r.remove(); center.classList.remove("roasting"); center.style.opacity = "1";
  }
  /* ---------- tap or click any street / Big on the board to see its deed bigger, in the middle of the board (Kevin
     2026-12-07: phones, touchscreens, mouse). It shows who owns it and what's built; tap again, tap the card or wait
     to close it. */
  let peekEl = null, peekT = 0, peekI = -1;
  const PEEK_WHO = new URLSearchParams(location.search).get("peekwho") === "1"; // concept: owner line under the deed
  function closePeek() { clearTimeout(peekT); boardEl.classList.remove("peeking"); if (peekEl) { const e = peekEl; e.classList.add("bye"); setTimeout(() => e.remove(), 250); } peekEl = null; peekI = -1; }
  function peek(i) {
    const s = SPACES[i]; if (!s || (s.kind !== "st" && s.kind !== "big")) { closePeek(); return; }
    if (peekI === i) { closePeek(); return; }
    closePeek();
    const o = S.own[i], owner = o && byId(o.by);
    const row = !o ? -1 : s.kind === "st" ? o.floors : BIGS.filter((j) => S.own[j] && S.own[j].by === o.by && !S.own[j].pledged).length - 1;
    const card = h("div", { class: "cap-peekcard" }); card.innerHTML = deedSvg(i, { rentOn: row, own: o });
    const who = !o ? h("div", { class: "cap-peekwho" }, "For sale · ", h("b", {}, money(s.price)))
      : h("div", { class: "cap-peekwho", style: { "--c": colorOf(o.by) } }, chipEl(owner), h("span", {}, h("b", {}, owner.name), o.pledged ? " · pledged to the bank" : s.kind === "st" ? ` · ${o.floors === 4 ? "a tower" : o.floors ? `${o.floors} luxury floor${o.floors > 1 ? "s" : ""}` : "bare land"}` : ""));
    // Kevin: the street's logo on the left, its deed beside it, in the board's middle square (the welcome sign steps aside)
    const lg = logoEl(s.name);
    peekEl = h("div", { class: "cap-peek" + (boardEl.classList.contains("zoomed") ? " dim" : ""), onclick: closePeek, role: "dialog", "aria-label": s.name },
      h("div", { class: "cap-peekrow" }, lg, h("div", { class: "cap-peekcol" }, card, PEEK_WHO ? who : null)));
    boardEl.append(peekEl); boardEl.classList.add("peeking"); peekI = i;
    peekT = setTimeout(closePeek, 9000);
  }
  bsvg.addEventListener("click", (e) => { const g = e.target.closest(".cap-sp"); if (g) peek(Number(g.dataset.i)); else closePeek(); });
  window.addEventListener("keydown", (e) => { if (e.key === "Escape") closePeek(); });
  const cleanBanker = () => document.querySelectorAll(".bk-ov").forEach((e) => e.remove());
  window.addEventListener("gamesroom:leave", cleanBanker, { once: true });
  window.addEventListener("hashchange", cleanBanker, { once: true });
  function setDice(a, b, who) { diceEl.innerHTML = dieSvg(a) + dieSvg(b); turnText(`${who} ROLLED`); }
  async function rollAnim(who) {
    diceEl.innerHTML = dieSvg(1) + dieSvg(1); turnText(`${who} ROLLING`); sfx("capDice");
    for (let k = 0; k < 10; k++) { diceEl.innerHTML = dieSvg(1 + Math.floor(Math.random() * 6)) + dieSvg(1 + Math.floor(Math.random() * 6)); await wait(85); }
    const a = 1 + Math.floor(Math.random() * 6), b = 1 + Math.floor(Math.random() * 6);
    setDice(a, b, who); return [a, b];
  }
  const redraw = (cur) => { drawBoard(); drawPieces(cur); drawWorth(cur); };

  /* ---------- phones ---------- */
  const empire = (p) => owned(p).sort((a, b) => a - b).map((i) => ({ i, f: S.own[i].floors, pl: !!S.own[i].pledged }));
  const phoneState = (p) => ({ look: "cap", ty: p.ty, cash: P(p).cash, empire: empire(p), tips: P(p).tips.slice(), pos: P(p).pos });
  const idle = (p, text) => { if (p.remote) phoneTell(p.id, { t: "cap", text, ...phoneState(p) }); };
  const idleAll = (text) => { if (party) players.forEach((p) => idle(p, text)); };
  async function ask(p, q, buttons, extra = {}, ms = 0) {
    if (p.cpu) return null;
    if (!acts.closest(".cap-ev")) side.scrollTop = 0; // phones: show the question, not the net worth list
    const slow = extra.step === "turn" ? setTimeout(() => { if (life.alive && !document.querySelector(".cap-ev")) roastShow("slow", p, {}, `${p.name} · still thinking`); }, 25000) : 0;
    const pr = choose([p], acts, { q, buttons: buttons.map((b) => ({ ...b, style: ((b.style || "") + " mq").trim() })), ms, phone: () => ({ ...phoneState(p), ...extra }) });
    // phones + TV (Kevin picked A): "KEVIN'S TURN" moves into the roll button, label on the left, dice on the right
    const phoneRoll = extra.step === "turn" && [...acts.querySelectorAll(".tg-btn")].find((b) => b.textContent === "Roll the dice");
    if (phoneRoll) {
      phoneRoll.classList.add("cap-rollbtn");
      phoneRoll.replaceChildren(h("span", { class: "cap-rolll" }, h("span", {}, "Roll the dice")), h("span", { class: "cap-rolld" }));
      phoneRoll.lastChild.innerHTML = dieSvg(5) + dieSvg(6);
      wrapEl.classList.add("cap-asking"); requestAnimationFrame(alignCards);
    }
    const r = await pr;
    wrapEl.classList.remove("cap-asking");
    clearTimeout(slow);
    acts.replaceChildren();
    return r.get(p.id);
  }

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
    if (st.cash !== before + 0 && st.cash > before) say(`${B(p.name)} sold floors and pledged streets to raise cash.`);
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
      showCards([tipSvg("parachute")], `${p.name} floats away on a Golden Parachute`);
      await wait(2600 * PACE); return true;
    }
    st.cash = 0; st.out = true; st.bust = S.turn; st.jail = 0;
    for (const i of owned(p)) { if (to && to !== "pot") S.own[i] = { ...S.own[i], by: to.id, floors: 0 }; else delete S.own[i]; }
    sfx("capBust");
    say(`${B(p.name)} is ${B("bust")}! ${to && to !== "pot" ? `${B(to.name)} takes the lot.` : "The bank takes the lot."}`);
    showCards([], `${p.name} has gone bust`);
    idle(p, "You've gone bust. Watch the others fight over the scraps.");
    const tune = pageMusic("bust"); redraw(); await wait(500); await bustPage(p, to && to !== "pot" ? to : null); tune();
    return false;
  }
  const gain = (p, amount) => { P(p).cash += amount; sfx("capKaching"); };

  /* ---------- what a player can do before rolling ---------- */
  function manageOptions(p) {
    const st = P(p), out = [];
    for (const d of Object.keys(DISTRICTS)) {
      if (!hasSet(p, d)) continue;
      const set = inDistrict(d);
      if (set.some((i) => S.own[i].pledged)) continue;
      for (const i of set) { const o = S.own[i], c = floorCost(SPACES[i].price); if (o.floors < 4) out.push({ id: `up:${i}`, label: `${o.floors === 3 ? "Tower on" : "Floor on"} ${SPACES[i].name} · ${money(c)}`, cost: c, i, kind: "up", disabled: st.cash < c }); }
    }
    // Kevin (My Empire): sell a floor back to the bank for half what it cost
    for (const i of owned(p)) { const o = S.own[i], s = SPACES[i]; if (s.kind === "st" && o.floors > 0) out.push({ id: `down:${i}`, label: `Sell ${o.floors === 4 ? "the tower" : "a floor"} on ${s.name} · +${money(floorCost(s.price) / 2)}`, i, kind: "down" }); }
    for (const i of owned(p)) { const o = S.own[i], s = SPACES[i]; if (o.pledged) { const c = Math.round(s.price * .55); out.push({ id: `back:${i}`, label: `Buy back ${s.name} · ${money(c)}`, cost: c, i, kind: "back", disabled: st.cash < c }); } }
    for (const i of owned(p)) { const o = S.own[i], s = SPACES[i]; const dev = s.kind === "st" && inDistrict(s.d).some((j) => S.own[j] && S.own[j].floors); if (!o.pledged && !dev) out.push({ id: `pledge:${i}`, label: `Pledge ${s.name} · +${money(s.price / 2)}`, i, kind: "pledge" }); }
    if (st.tips.includes("takeover")) for (const i of Object.keys(S.own).map(Number)) { const o = S.own[i], s = SPACES[i]; if (o.by !== p.id && s.kind === "st" && !o.floors && !o.pledged && !P(byId(o.by)).out) { const c = Math.round(s.price * 1.5); out.push({ id: `take:${i}`, label: `Take over ${s.name} from ${byId(o.by).name} · ${money(c)}`, cost: c, i, kind: "take", disabled: st.cash < c }); } }
    if (alive().some((q) => q !== p && (tradable(q).length || tradable(p).length))) out.unshift({ id: "trade:0", label: "Make a trade ⇄", kind: "trade" });
    return out;
  }
  async function doManage(p, id, quick = false) {
    const [k, v] = id.split(":"), i = Number(v), s = SPACES[i], st = P(p), o = S.own[i];
    if (k === "trade") { await runTrade(p); redraw(p); return; }
    if (k === "up" && o && o.by === p.id && o.floors < 4) {
      const free = st.tips.indexOf("permit");
      if (free >= 0) { st.tips.splice(free, 1); say(`${B(p.name)} used ${B("Planning Permission")}: a free floor on ${B(s.name)}.`); }
      else { const c = floorCost(s.price); if (st.cash < c) return; st.cash -= c; say(`${B(p.name)} gentrified ${B(s.name)}. The tenants are thrilled.`); }
      roast("gentrify", p, { street: s.name }, .4, `${p.name} · ${o.floors === 3 ? "a tower" : "a luxury floor"} on ${s.name}`);
      o.floors++; sfx(o.floors === 4 ? "capTower" : "capStamp"); drawBoard();
      if (o.floors === 4) await towerPage(i);
      if (!quick) showCards([deedSvg(i, { rentOn: o.floors, own: o })], o.floors === 4 ? `A tower rises on ${s.name}` : `${s.name} now has ${o.floors} luxury floor${o.floors > 1 ? "s" : ""}`, s.name);
    } else if (k === "down" && o && o.by === p.id && o.floors > 0) {
      const back = floorCost(s.price) / 2; o.floors--; st.cash += back; sfx("capCoins");
      say(`${B(p.name)} sold ${o.floors === 3 ? "the tower" : "a floor"} on ${B(s.name)} back to the bank for ${money(back)}.`);
    } else if (k === "back" && o && o.pledged) { const c = Math.round(s.price * .55); if (st.cash < c) return; st.cash -= c; o.pledged = false; sfx("capStamp"); say(`${B(p.name)} bought back ${B(s.name)} from the bank.`); }
    else if (k === "pledge" && o && !o.pledged) { o.pledged = true; st.cash += s.price / 2; sfx("capCoins"); roast("pledge", p, { street: s.name }, .6, `${p.name} · pledged ${s.name}`); say(`${B(p.name)} pledged ${B(s.name)} to the bank for ${money(s.price / 2)}.`); }
    else if (k === "take" && o && o.by !== p.id) {
      const c = Math.round(s.price * 1.5), from = byId(o.by); if (st.cash < c) return;
      st.tips.splice(st.tips.indexOf("takeover"), 1); st.cash -= c; P(from).cash += c; o.by = p.id; sfx("capGavel");
      say(`${B("Hostile takeover!")} ${B(p.name)} buys ${B(s.name)} off ${B(from.name)} for ${money(c)}. No refusing.`);
      showCards([tipSvg("takeover"), deedSvg(i)], `${p.name} takes ${s.name}`, s.name);
    }
    redraw(p); await wait((quick ? 250 : 900) * PACE);
  }
  /* ---------- MY EMPIRE (Kevin 2026-12-07, concept C "statement"): tap your black card on your turn. A full page with
     the Federo title + a vault whose handle turns, one line per property (floors, rent, value, buttons) and your black
     card with cash + net worth in the auction font. Phones: grouped by district on one flat see-through black. ---------- */
  // Kevin: no vault icon on the empire title any more
  const VAULT_UNUSED = `<svg class="cap-vault" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="50" cy="50" r="35" fill="none" stroke="currentColor" stroke-width="2.5" opacity=".6"/><g class="cap-vwheel"><circle cx="50" cy="50" r="19" fill="none" stroke="currentColor" stroke-width="4"/><path d="M50 26v48M26 50h48M33 33l34 34M67 33L33 67" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><circle cx="50" cy="50" r="6" fill="currentColor"/></g></svg>`;
  function empirePage(p, view = false) {
    let done = null, tab = null;
    const pick = (id) => { if (done) { const d = done; done = null; d(id); } };
    const el = h("div", { class: "cap-ev cap-emp" });
    const hd = document.querySelector("header.topbar"), top = hd && hd.offsetParent !== null ? Math.max(0, hd.getBoundingClientRect().bottom) : 0;
    el.style.setProperty("--top", top + "px");
    el.classList.toggle("ph", window.innerWidth <= 1100);
    const rentNow = (i) => { const o = S.own[i], s = SPACES[i]; if (o.pledged) return 0; if (s.kind === "big") return BIG_RENT[BIGS.filter((j) => S.own[j] && S.own[j].by === o.by && !S.own[j].pledged).length]; const r = rents(s.price)[o.floors]; return o.floors === 0 && hasSet(p, s.d) ? r * 2 : r; };
    const value = (i) => { const o = S.own[i], s = SPACES[i]; return (o.pledged ? s.price / 2 : s.price) + (s.kind === "st" ? o.floors * floorCost(s.price) : 0); };
    const colr = (i) => SPACES[i].kind === "big" ? "#e2c07f" : DISTRICTS[SPACES[i].d].c;
    const dname = (i) => SPACES[i].kind === "big" ? "Big Industry" : DISTRICTS[SPACES[i].d].n;
    const pips = (i) => { const o = S.own[i];
      if (o.pledged) return h("span", { class: "cap-etag red" }, "Pledged");
      if (SPACES[i].kind === "big") return h("span", { class: "cap-etag" }, "Big");
      return h("span", { class: "cap-pips", style: { "--c": colr(i) } }, [0, 1, 2].map((k) => h("i", { class: k < o.floors ? "on" : "" })), h("i", { class: "t" + (o.floors === 4 ? " on" : "") })); };
    const SHORT = { up: (o) => (S.own[o.i].floors === 3 ? "Tower" : "+ Floor"), down: (o) => (S.own[o.i].floors === 4 ? "Sell tower" : "Sell floor"), pledge: () => "Pledge", back: () => "Buy back" };
    const btn = (o) => h("button", { class: "cap-ebtn" + (o.kind === "up" || o.kind === "back" ? " main" : ""), disabled: !!o.disabled || p.remote, onclick: () => pick(o.id) },
      SHORT[o.kind] ? SHORT[o.kind](o) : o.label, o.kind === "pledge" || o.kind === "down" ? h("span", {}, " · +" + money(o.kind === "down" ? floorCost(SPACES[o.i].price) / 2 : SPACES[o.i].price / 2)) : o.cost ? h("span", {}, " · " + money(o.cost)) : null);
    function draw() {
      const opts = view ? [] : manageOptions(p), mine = owned(p).sort((a, b) => a - b), ph = el.classList.contains("ph");
      const by = (i) => opts.filter((o) => o.i === i && o.kind !== "take");
      const title = h("div", { class: "cap-etitle" }, h("div", { class: "cap-etw" }, h("span", {}, view && p.name !== "You" ? `${short(p)}'S EMPIRE` : "MY EMPIRE")), h("div", { class: "cap-esub" }, "Statement · Bank of Greedwich"));
      const card = h("div", { class: "cap-ecard" }, h("div", { class: "cap-ecardhd" }, h("span", { class: "cap-brand" }, "Greedwich Black"), chipEl(p)), h("i", { class: "cap-emv" }),
        h("div", { class: "cap-ecash" }, h("div", {}, h("small", {}, "Cash"), h("b", {}, money(P(p).cash))), h("div", {}, h("small", {}, "Net worth"), h("b", { class: "nw" }, money(worth(p))))),
        h("div", { class: "cap-ecardnm" }, p.name));
      const line = (i) => h("div", { class: "cap-eline" + (S.own[i].pledged ? " pl" : ""), style: { "--c": colr(i) } }, h("i", { class: "cap-estrip" }),
        h("div", { class: "cap-ename" }, h("b", {}, SPACES[i].name), ph ? h("div", { class: "cap-emeta" }, pips(i), h("span", {}, "Rent ", h("b", {}, money(rentNow(i))))) : h("small", {}, dname(i))),
        ...(ph ? [] : [h("div", {}, pips(i)), h("div", { class: "cap-eamt" }, money(rentNow(i))), h("div", { class: "cap-eval" }, money(value(i)))]),
        h("div", { class: "cap-ebtns" }, by(i).map(btn)));
      let list;
      if (!mine.length) list = h("div", { class: "cap-epanel cap-eempty" }, "No property yet. Buy something.");
      else if (!ph) list = h("div", { class: "cap-epanel" }, h("div", { class: "cap-ehead" }, h("span"), h("span", {}, "Property"), h("span", {}, "Floors"), h("span", {}, "Rent"), h("span", {}, "Value"), h("span")), mine.map(line));
      else if (view) list = h("div", { class: "cap-egroups" }, h("div", { class: "cap-epanel" }, mine.map((i) => h("div", { class: "cap-eline" + (S.own[i].pledged ? " pl" : ""), style: { "--c": colr(i) } }, h("i", { class: "cap-estrip" }),
        h("div", { class: "cap-ename" }, h("b", {}, SPACES[i].name), h("div", { class: "cap-emeta" }, pips(i), h("span", {}, "Rent ", h("b", {}, money(rentNow(i))))))))));
      else {
        // phones (Kevin picked layout 5): tabs, so you only see the buttons for what you want to do
        const TABS = [["build", "Build", ["up"]], ["cash", "Raise cash", ["down", "pledge"]], ["back", "Buy back", ["back"]]];
        const has = (t) => opts.some((o) => t[2].includes(o.kind));
        if (!tab || !has(TABS.find((t) => t[0] === tab))) tab = (TABS.find(has) || TABS[1])[0];
        const T = TABS.find((t) => t[0] === tab);
        const rows = mine.filter((i) => opts.some((o) => o.i === i && T[2].includes(o.kind)));
        const EMPTY = { build: "Own a whole district (with nothing pledged) to build.", cash: "Nothing to sell or pledge.", back: "Nothing pledged." };
        list = h("div", { class: "cap-egroups" },
          h("div", { class: "cap-etabs" }, TABS.map((t) => h("button", { class: t[0] === tab ? "on" : "", disabled: !has(t), onclick: () => { tab = t[0]; draw(); } }, t[1]))),
          h("div", { class: "cap-epanel" }, rows.length ? rows.map((i) => h("div", { class: "cap-eline" + (S.own[i].pledged ? " pl" : ""), style: { "--c": colr(i) } }, h("i", { class: "cap-estrip" }),
            h("div", { class: "cap-ename" }, h("b", {}, SPACES[i].name), h("div", { class: "cap-emeta" }, pips(i), h("span", {}, "Rent ", h("b", {}, money(rentNow(i)))))),
            h("div", { class: "cap-ebtns" }, opts.filter((o) => o.i === i && T[2].includes(o.kind)).map(btn)))) : h("div", { class: "cap-eempty" }, EMPTY[tab]))); }
      const extra = opts.filter((o) => o.kind === "take" || o.kind === "trade");
      const foot = h("div", { class: "cap-efoot" }, extra.map((o) => h("button", { class: "btn tg-btn mq", disabled: p.remote, onclick: () => pick(o.id) }, o.label)),
        p.remote && !view ? acts : h("button", { class: "btn tg-btn mq alt", onclick: () => pick("done") }, view ? "Close" : "Done"));
      const totals = h("div", { class: "cap-etot" }, [["Cash", money(P(p).cash)], ["Property", money(worth(p) - P(p).cash)], ["Net worth", money(worth(p))]].map(([a, b]) => h("div", {}, h("span", {}, a), h("b", {}, b))));
      el.replaceChildren(h("div", { class: "cap-egrid" }, title, h("div", { class: "cap-eleft" }, list), h("div", { class: "cap-eright" }, card, ph ? null : totals, foot)));
    }
    draw(); document.body.append(el);
    return {
      draw,
      pick: () => new Promise((res) => { done = res; }),
      close() { el.classList.add("bye"); setTimeout(() => el.remove(), 380); if (!view && acts.closest(".cap-emp")) side.insertBefore(acts, side.children[1]); },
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
    const status = h("span", { class: "cap-evst" }, ""), ringEl = h("span", { class: "cap-evring" });
    const col = (p) => h("div", { class: "cap-trcol" });
    const L = col(), R = col();
    const head = h("div", { class: "cap-trhead" }, h("div", { class: "cap-lbl" }, "Trade offer"), h("div", { class: "cap-trnames" }));
    const foot = h("div", { class: "cap-trfoot" }, h("div", { class: "cap-evgo" }, ringEl, status), acts);
    const el = h("div", { class: "cap-ev cap-tr" }, h("div", { class: "cap-trgrid" }, head, h("div", { class: "cap-trbody" }, L, h("div", { class: "cap-trx" }, "⇄"), R), foot));
    const hd = document.querySelector("header.topbar"), top = hd && hd.offsetParent !== null ? Math.max(0, hd.getBoundingClientRect().bottom) : 0;
    el.style.setProperty("--top", top + "px");
    document.body.append(el);
    const tune = pageMusic("trade");
    let ringT = 0;
    const ringSvg = (f) => `<svg viewBox="0 0 76 76"><circle cx="38" cy="38" r="32" fill="rgba(0,0,0,.25)" stroke="rgba(226,192,127,.25)" stroke-width="4"/><circle cx="38" cy="38" r="32" fill="none" stroke="#e2c07f" stroke-width="4" stroke-dasharray="${(201 * f).toFixed(1)} 201" transform="rotate(-90 38 38)"/></svg>`;
    const side = (p, streets, cash, other) => {
      const items = streets.slice(0, 3).map((i) => { return h("div", { class: "cap-trlogo", style: { "--c": SPACES[i].kind === "st" ? DISTRICTS[SPACES[i].d].c : "#e2c07f" } }, h("i"), h("b", {}, SPACES[i].name), h("small", {}, money(SPACES[i].price))); });
      const more = streets.length > 3 ? h("div", { class: "cap-trmore" }, `+ ${streets.slice(3).map((i) => SPACES[i].name).join(", ")}`) : null;
      return [h("img", { class: "cap-trbig", src: tyBig(p.ty), alt: "" }), h("div", { class: "cap-evp" + (p === o.from ? " on" : "") }, h("div", {}, h("b", {}, p.name), h("small", {}, money(P(p).cash)))),
        h("div", { class: "cap-trside" }, h("div", { class: "cap-lbl" }, `${p.name === "You" ? "You give" : (p.cpu ? TYCOON[p.ty].short : p.name) + " gives"}`),
        h("div", { class: "cap-tritems" }, ...items, more, cash ? h("div", { class: "cap-trcash" }, `${streets.length ? "+ " : ""}${money(cash)}`) : null,
          !streets.length && !cash ? h("div", { class: "cap-trnone" }, "Nothing yet") : null))];
    };
    const api = {
      draw(msg = "") {
        head.lastChild.textContent = `${short(o.from)} ⇄ ${o.to ? short(o.to) : "?"}`;
        L.replaceChildren(...side(o.from, o.give, o.giveCash, o.to));
        R.replaceChildren(...(o.to ? side(o.to, o.get, o.getCash, o.from) : [h("div", { class: "cap-trnone" }, "Who with?")]));
        status.textContent = msg;
      },
      ring(ms) {
        clearInterval(ringT); ringEl.innerHTML = ""; if (!ms) return;
        const t0 = Date.now(); ringEl.innerHTML = ringSvg(1);
        ringT = setInterval(() => { const f = Math.max(0, 1 - (Date.now() - t0) / ms); ringEl.innerHTML = ringSvg(f); if (!f || !el.isConnected) clearInterval(ringT); }, 250);
      },
      async stamp(ok) { clearInterval(ringT); ringEl.innerHTML = ""; const st = sash(ok ? "Deal" : "No deal", ok ? "fin" : "strip"); el.append(st); await wait(1600 * PACE); },
      close() { clearInterval(ringT); tune(); el.remove(); side0.insertBefore(acts, side0.children[1]); },
    };
    api.draw();
    return api;
  }
  const side0 = side;
  // who builds the offer: their picks show live on the TV
  async function buildOffer(from, to, ev, o) {
    const ex = { step: "trade" };
    if (!to) {
      const others = alive().filter((q) => q !== from);
      const r = await ask(from, "Trade with who?", [...others.map((q) => ({ id: q.id, label: q.name })), { id: "cancel", label: "Cancel", style: "alt" }], ex);
      if (!r || r === "cancel") return null;
      o.to = to = byId(r); ev.draw(`${short(from)} ${from.name === "You" ? "ARE" : "IS"} DEALING`);
    }
    const pickSet = async (q, pool, key) => {
      for (let k = 0; k < 40 && life.alive; k++) {
        const sel = o[key];
        const r = await ask(from, q, [...pool.map((i) => ({ id: String(i), label: `${sel.includes(i) ? "✓ " : ""}${SPACES[i].name}`, style: sel.includes(i) ? "" : "alt" })), { id: "next", label: "Next" }, { id: "cancel", label: "Cancel", style: "alt" }], ex);
        if (!r || r === "cancel") return false;
        if (r === "next") return true;
        const i = Number(r); o[key] = sel.includes(i) ? sel.filter((x) => x !== i) : [...sel, i].sort((a, b) => a - b); ev.draw(`${short(from)} ${from.name === "You" ? "ARE" : "IS"} DEALING`);
      }
      return true;
    };
    const pickCash = async (q, max, key) => {
      const r = await ask(from, q, [...CASH_STEPS.filter((c) => c <= max).map((c) => ({ id: String(c), label: c ? money(c) : "No cash" })), { id: "cancel", label: "Cancel", style: "alt" }], ex);
      if (!r || r === "cancel") return false;
      o[key] = Number(r); ev.draw(`${short(from)} ${from.name === "You" ? "ARE" : "IS"} DEALING`); return true;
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
    if (to.cpu) { ev.draw(`${short(to)} ${to.name === "You" ? "ARE" : "IS"} THINKING`); await wait(1400 * PACE); r = tradeValue(to, o.give, o.get, o.giveCash - o.getCash) > 30 ? "yes" : "no"; }
    else {
      ev.draw(`${short(to)} ${to.name === "You" ? "ARE" : "IS"} DECIDING`); ev.ring(30000);
      const list = (ii, c) => [...ii.map((i) => SPACES[i].name), ...(c ? [money(c)] : [])].join(", ") || "nothing";
      const sum = `${from.name} gives: ${list(o.give, o.giveCash)}. You give: ${list(o.get, o.getCash)}.`;
      r = await ask(to, `${from.name} offers you a trade`, [{ id: "yes", label: "Accept" }, ...(canCounter ? [{ id: "counter", label: "Counter" }] : []), { id: "no", label: "Decline", style: "alt" }], { step: "trade", sum }, 30000);
      ev.ring(0);
    }
    if (r === "counter") {
      Object.assign(o, { from: to, to: from, give: [], giveCash: 0, get: [], getCash: 0 });
      ev.draw(`${short(to)} ${to.name === "You" ? "ARE" : "IS"} COUNTERING`);
      const back = await buildOffer(to, from, ev, o);
      if (!back) { await ev.stamp(false); say(`${B(to.name)} walked away from the deal.`); return false; }
      return answerTrade(o, ev, false);
    }
    if (r !== "yes") { await ev.stamp(false); say(`${B(to.name)} said no to ${B(from.name)}'s deal.`); roast("trade_no", to, { other: from.name }, .8, `${to.name} · said no to ${from.name}`); return false; }
    // still valid? (cash and streets can't have changed mid-offer, but be safe)
    if (P(from).cash < o.giveCash || P(to).cash < o.getCash || o.give.some((i) => S.own[i]?.by !== from.id) || o.get.some((i) => S.own[i]?.by !== to.id)) { await ev.stamp(false); return false; }
    P(from).cash += o.getCash - o.giveCash; P(to).cash += o.giveCash - o.getCash;
    o.give.forEach((i) => { S.own[i].by = to.id; }); o.get.forEach((i) => { S.own[i].by = from.id; });
    sfx("capHammer"); await ev.stamp(true);
    say(`${B("Deal!")} ${B(from.name)} and ${B(to.name)} shook on it.`);
    roast("trade_yes", from, { other: to.name }, .8, `${from.name} · deal done with ${to.name}`);
    return true;
  }
  async function runTrade(p, preset = null) {
    const o = preset || emptyOffer(p, null);
    const ev = evTrade(o);
    try {
      ev.draw(preset ? "" : `${short(p)} ${p.name === "You" ? "ARE" : "IS"} DEALING`);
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
  const hasSetIf = (p, i) => { const d = SPACES[i].d; return inDistrict(d).every((j) => j === i || (S.own[j] && S.own[j].by === p.id)); };

  /* ---------- landing ---------- */
  /* ---------- bidding war screen (Kevin): street logo in the middle, top bid on an ivory auction paddle that springs up
     from the bottom and drops + pops back with each new top bid, bidders down the right with a timer ring. ---------- */
  function evAuction(i, bidders) {
    const s = SPACES[i];
    const ringEl = h("span", { class: "cap-evring" }), status = h("span", { class: "cap-evst" }, "HIGHEST BIDDER");
    const listEl = h("div", { class: "cap-evlist" });
    const amt = h("div", { class: "cap-padamt" }, "$0"), chip = h("div", { class: "cap-padchip" });
    const pad = h("div", { class: "cap-pad" }, h("div", { class: "cap-padsway" },
      h("div", { class: "cap-padsvg" }), h("div", { class: "cap-padin" }, h("div", { class: "cap-padlbl" }, "TOP BID"), amt, chip)));
    const PW = 380, PH = 470, HH = 330, R = 28, NW = 58;
    pad.querySelector(".cap-padsvg").innerHTML = `<svg viewBox="0 0 ${PW} ${PH}"><defs><linearGradient id="capivp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbf5e6"/><stop offset=".6" stop-color="#f1e6cb"/><stop offset="1" stop-color="#e4d5b2"/></linearGradient></defs><path d="M${R} 0 H${PW - R} Q${PW} 0 ${PW} ${R} V${HH - R} Q${PW} ${HH} ${PW - R} ${HH} H${PW / 2 + NW / 2 + 34} Q${PW / 2 + NW / 2} ${HH} ${PW / 2 + NW / 2} ${HH + 40} V${PH + 40} H${PW / 2 - NW / 2} V${HH + 40} Q${PW / 2 - NW / 2} ${HH} ${PW / 2 - NW / 2 - 34} ${HH} H${R} Q0 ${HH} 0 ${HH - R} V${R} Q0 0 ${R} 0 Z" fill="url(#capivp)"/></svg>`;
    const where = place(i), right = h("div", { class: "cap-evright" }, gem("Bidding war", where.gem), h("div", { class: "cap-evgo" }, status, ringEl), listEl);
    const art = h("div", { class: "st-art" }, h("img", { class: "st-pic", src: scenePic(where.pic), alt: "" }), h("img", { class: "st-name", src: namePic(where.pic), alt: "" }), pad);
    const el = h("div", { class: "cap-ev st cap-evauc" }, h("div", { class: "st-box" }, art, right));
    const hd = document.querySelector("header.topbar"), top = hd && hd.offsetParent !== null ? Math.max(0, hd.getBoundingClientRect().bottom) : 0;
    el.style.setProperty("--top", top + "px"); // keep the top bar (quit, sound) visible over the bidding war
    document.body.append(el);
    right.append(acts);
    let up = false, ringT = 0;
    const spring = () => pad.animate([{ transform: "translateY(110%)" }, { transform: "translateY(-5%)", offset: .7 }, { transform: "translateY(1.5%)", offset: .87 }, { transform: "none" }], { duration: 900, easing: "cubic-bezier(.25,.9,.35,1)", fill: "both" }).finished;
    const drop = () => pad.animate([{ transform: "none" }, { transform: "translateY(-3%)", offset: .25 }, { transform: "translateY(110%)" }], { duration: 300, easing: "ease-in", fill: "both" }).finished;
    pad.style.transform = "translateY(110%)";
    const ringSvg = (f) => `<svg viewBox="0 0 76 76"><circle cx="38" cy="38" r="32" fill="rgba(0,0,0,.25)" stroke="rgba(226,192,127,.25)" stroke-width="4"/><circle cx="38" cy="38" r="32" fill="none" stroke="#e2c07f" stroke-width="4" stroke-dasharray="${(201 * f).toFixed(1)} 201" transform="rotate(-90 38 38)"/></svg>`;
    return {
      list(inn, lead, top, q) {
        status.textContent = q ? `${short(q)} TO BID` : "HIGHEST BIDDER";
        listEl.replaceChildren(...bidders.map((p) => h("div", { class: "cap-evp" + (p === lead ? " on" : "") + (!inn.has(p) ? " out" : "") + (p === q ? " ask" : "") },
          chipEl(p), h("div", {}, h("b", {}, p.name), h("small", {}, !inn.has(p) ? "Out" : p === lead ? `${money(top)} · leading` : p === q ? "Deciding…" : "In")))));
      },
      ring(ms) {
        clearInterval(ringT); ringEl.innerHTML = "";
        if (!ms) return;
        const t0 = Date.now(); ringEl.innerHTML = ringSvg(1);
        ringT = setInterval(() => { const f = Math.max(0, 1 - (Date.now() - t0) / ms); ringEl.innerHTML = ringSvg(f); if (!f || !el.isConnected) clearInterval(ringT); }, 250);
      },
      async bid(p, top) {
        if (up) await drop();
        amt.textContent = money(top); chip.replaceChildren(chipEl(p));
        up = true; spring();
      },
      async sold() {
        clearInterval(ringT); ringEl.innerHTML = "";
        for (const w of ["GOING ONCE…", "GOING TWICE…", "SOLD!"]) { status.textContent = w; await wait(480 * PACE); }
        art.append(sash("Sold")); await wait(1700 * PACE);
      },
      close() { clearInterval(ringT); el.classList.add("bye"); setTimeout(() => el.remove(), 400); side.insertBefore(acts, side.children[1]); },
    };
  }
  async function auction(i, from) {
    const s = SPACES[i];
    let top = 0, lead = null;
    const inn = new Set(alive());
    const order = alive(); const start = order.indexOf(from);
    const ring = order.slice(start + 1).concat(order.slice(0, start + 1));
    const cap = (p) => P(p).cash;
    const want = (p) => { const d = s.kind === "st" ? s.d : null; const mineIn = d ? inDistrict(d).filter((j) => S.own[j] && S.own[j].by === p.id).length : BIGS.filter((j) => S.own[j] && S.own[j].by === p.id).length; const v = s.price * (hasSetIf(p, i) && d ? 1.6 : mineIn ? 1.2 : .85) * (.85 + Math.random() * .3); return Math.min(v, cap(p) - 60); };
    const limits = new Map(players.map((p) => [p.id, want(p)]));
    sfx("capGavel");
    const tune = pageMusic("bidding"); const hush = crowdStart(); // the room chatters for the whole bidding war (Kevin)
    try { return await bidding(); } finally { hush(); tune(); document.querySelector(".cap-ev")?.remove(); if (!acts.parentNode || acts.closest(".cap-ev") || !side.contains(acts)) side.insertBefore(acts, side.children[1]); }
    async function bidding() {
    const ev = evAuction(i, alive());
    const view = (msg, q = null) => { ev.list(inn, lead, top, q); say(msg); };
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
        if (r === "out") { inn.delete(q); view(`${B(q.name)} is out.`); }
        else { top += Number(r); lead = q; sfx("capBid"); view(`${B(q.name)} bids ${B(money(top))}.`); await ev.bid(q, top); drawPieces(lead); }
      }
    }
    if (!lead) { say(`Nobody wanted ${B(s.name)}. It stays with the bank.`); await wait(1400 * PACE); ev.close(); return; }
    P(lead).cash -= top; S.own[i] = { by: lead.id, floors: 0, pledged: false };
    sfx("capHammer"); redraw(lead); // bang, bang, BANG
    view(`${B("Sold!")} ${B(lead.name)} gets ${B(s.name)} for ${B(money(top))}.`);
    await ev.sold(); ev.close();
    showCards([deedSvg(i)], `SOLD to ${lead.name} for ${money(top)}`, s.name);
    if (lead.cpu && Math.random() < .4) roast("cpu", lead, {}, 1, `${lead.name} · won ${s.name} for ${money(top)}`);
    else roast("auction_win", lead, { street: s.name, amount: money(top) }, .6, `${lead.name} · won ${s.name} for ${money(top)}`);
    say(`${B("Sold!")} ${B(lead.name)} gets ${B(s.name)} for ${B(money(top))}.`);
    await wait(2400 * PACE);
    }
  }

  /* ---------- the full screens (Kevin 2026-12-26: the big tile, things piled round it, a cut jewel for the label).
     evPage = a street or Big that's for sale or costs rent, evEvent = every other square. Look: lib/capstage.js. ---------- */
  const first = (p) => (p.cpu && TYCOON[p.ty] ? TYCOON[p.ty].short : p.name.split(" ")[0]), esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const DROP = { green: "fin", blue: "old", "": "strip" };
  // who pays whom, with what each of them has left
  function payLine(who, to) {
    const side1 = (el, name) => { const b = h("small", {}); return [h("div", { class: "st-side" }, el, h("span", {}, h("b", {}, name), b)), b]; };
    const [a, ab] = side1(chipEl(who), first(who)), [c, cb] = side1(to.id ? chipEl(to) : gem("$", to.gem, "coin"), to.id ? first(to) : to.name);
    const bal = () => { ab.textContent = P(who).out ? "Bust" : money(P(who).cash); cb.textContent = to.id ? money(P(to).cash) : to.bal ? to.bal() : ""; }; bal();
    return { el: h("div", { class: "st-pay" }, a, h("i", {}, "\u2192"), c), bal };
  }
  function wrapPage(pg, tune, pay = null, hush = null) {
    let open = true; pg.acts.append(acts);
    return { ...pg, cash() { pay && pay.bal(); },
      async stamp(text, cls = "") { if (!open) return; pay && pay.bal(); pg.drop(text, DROP[cls] || "strip"); await wait(1500 * PACE); },
      close() { if (!open) return; open = false; hush && hush(); tune(); if (acts.closest(".cap-ev")) side.insertBefore(acts, side.children[1]); pg.close(); } };
  }
  const saleWords = (i) => { const s = SPACES[i], w = place(i), st = s.kind === "st";
    return { gem: ["For sale", w.gem], sub: w.line, big: money(s.price), rowsHead: st ? "Rent you charge" : "Rent grows with every Big you own",
      rows: st ? rents(s.price).map((v, j) => [FLOOR_LABEL[j], money(v)]) : ["1 Big", "2 Bigs", "3 Bigs", "All 4 Bigs"].map((l, j) => [l, money(BIG_RENT[j + 1])]) }; };
  function evPage(i, kind, { who, owner = null, amount = 0, why = "", intro = "" } = {}) {
    const s = SPACES[i], w = place(i), tune = pageMusic(BIG_TUNE[s.name]);
    if (kind === "sale") {
      const pg = stagePage({ pic: w.pic, name: w.pic, who: intro ? "banker" : who.ty, cls: intro ? "intro" : "", words: intro ? { line: intro + '<div class="bk-sig">The Bank</div>' } : saleWords(i) });
      // the first time anyone lands here the Banker introduces the place, then steps aside for the player (Kevin)
      return { ...wrapPage(pg, tune), offer() { pg.el.classList.remove("intro"); pg.who(who.ty); pg.words(saleWords(i)); } };
    }
    const x = payLine(who, owner);
    return wrapPage(stagePage({ pic: s.kind === "st" && S.own[i].floors === 4 ? "tower_" + s.d : w.pic, name: w.pic, who: owner.ty, cls: "rent", words: { gem: ["Pay up", w.gem], sub: `${owner.name === "You" ? "You own" : owner.name + " owns"} this one: ${why}.`, big: money(amount), extra: x.el } }), tune, x);
  }
  function evEvent(key, c = {}) {
    const who = c.who, i = c.space ? c.space.i : { haven: 9, hall: 16, jail: JAIL, scandal: 2, tip: 11 }[key], w = place(i), x = c.space ? payLine(who, { name: "The pot", gem: "teal", bal: () => money(S.pot) }) : key === "hall" ? payLine(who, { name: "The Mayor", gem: "strip" }) : null;
    const W = {
      haven: () => ({ gem: ["Collect the pot", w.gem], sub: c.amount ? w.line + " It's all yours now." : w.line + " Somebody already emptied it.", big: money(c.amount || 0) }),
      hall: () => ({ gem: ["Free floor", w.gem], sub: w.line, big: money(BRIBE), extra: x.el }),
      jail: () => ({ gem: ["You're stuck here", w.gem], sub: `${w.line} ${c.why || "Getting caught"}${/[.!?]$/.test(c.why || "") ? "" : "."} Pay a lawyer to make it go away, or roll a double to walk free.`, big: money(LAWYER) }),
      scandal: () => ({ gem: ["Scandal", w.gem], title: c.card.head.join(" "), sub: c.card.body.join(" ") }),
      tip: () => ({ gem: ["Insider tip", w.gem], title: c.secret ? "Top secret" : c.tip.title, sub: c.secret ? `Only ${first(who)} knows what it says. Look at your phone.` : c.tip.body.join(" ") + "." }),
      tax: () => ({ gem: [c.space.pct ? "It's over" : "Tax time", w.gem], sub: w.line, big: money(c.amount || 0), extra: x.el }),
    }[key]();
    const tune = pageMusic(key === "tax" ? (c.space.pct ? "divorce" : "stealth") : PAGE_TUNE[key]), hush = ambStart(key); // the page's own background sound (Kevin): waves, building site, gasps...
    const by = key === "hall" ? "mayor" : key === "jail" ? "audrey" : key === "tax" && !c.space.pct ? "banker" : who.ty;
    return wrapPage(stagePage({ pic: w.pic, name: w.pic, who: by, cls: "ev-" + key, words: W }), tune, x, hush);
  }
  // a tower goes up: its own screen, with the owner beside it
  async function towerPage(i) {
    const s = SPACES[i], p = byId(S.own[i].by), pg = stagePage({ pic: "tower_" + s.d, name: place(i).pic, who: p.ty, cls: "tower", words: { gem: ["Tower built", s.d], sub: `Taller than the last one. That was the point. Anyone who lands here now pays ${p.name === "You" ? "you" : p.name}:`, big: money(rents(s.price)[4]) } });
    await wait(3000 * PACE); pg.close();
  }
  // somebody goes bust: the Banker has the whole screen, with the loser tipped over beside him (Kevin, "Looks greaat")
  async function bustPage(p, owner) {
    const line = bankLine("bust", { name: first(p), owner: owner ? first(owner) : "" }) || "", pg = stagePage({ who: "banker", cls: "bust", words: { gem: ["Gone bust", "strip"], line: fixYou(line, p) + '<div class="bk-sig">The Bank</div>' } });
    pg.art.append(h("div", { class: "st-fell w-" + p.ty }, chipEl(p, "big"))); bankerJingle();
    await wait(4200 * PACE); pg.close();
  }
  // a money change as a stamp: +$100K green, -$150K red
  const deltaStamp = (pg, d, bust = false) => pg.stamp(bust ? "BUST" : d > 0 ? `+${money(d)}` : d < 0 ? money(d) : "UNSCATHED", bust || d < 0 ? "" : "green");
  async function buyOrAuction(p, i) {
    const s = SPACES[i], st = P(p);
    // Kevin: no flash of the logo + deed in the board's centre first; the banker / For Sale page shows it
    say(`${B(p.name)} landed on ${B(s.name)}. Nobody owns it yet.`);
    let intro = "";
    if (!S.seen[i] && hasLines(s.name)) { S.seen[i] = 1; intro = bankLine(s.name, { name: first(p) }); }
    const pg = evPage(i, "sale", { who: p, intro: fixYou(intro, p) });
    if (intro) { bankerJingle(); await wait(5600); if (!life.alive) { pg.close(); return; } pg.offer(); }
    let buy = false;
    try {
    await wait(700 * PACE);
    if (st.cash >= s.price) {
      if (p.cpu) { await wait(900 * PACE); const ownsSome = s.kind === "st" ? inDistrict(s.d).some((j) => S.own[j] && S.own[j].by === p.id) : true; buy = st.cash - s.price >= 120 || (ownsSome && st.cash - s.price >= 0 && hasSetIf(p, i)); }
      else buy = (await ask(p, `${s.name} is for sale`, [{ id: "buy", label: `Buy it · ${money(s.price)}` }, { id: "auction", label: "Auction it", style: "alt" }], { step: "buy", i })) === "buy";
    }
    if (!life.alive) return;
    if (buy) { sfx("capStamp"); await pg.stamp("SOLD"); }
    else await wait(st.cash >= s.price ? 200 : 1400);
    } finally { pg.close(); }
    if (buy) {
      st.cash -= s.price; S.own[i] = { by: p.id, floors: 0, pledged: false };
      say(`${B(p.name)} bought ${B(s.name)} for ${B(money(s.price))}.${s.kind === "st" && hasSet(p, s.d) ? ` That's all of ${B(DISTRICTS[s.d].n)}. Rents double!` : ""}`);
      if (s.kind === "st" && hasSet(p, s.d)) roast("district", p, { district: DISTRICTS[s.d].n }, 1, `${p.name} · owns all of ${DISTRICTS[s.d].n}`);
      else roast("buy", p, { street: s.name }, .35, `${p.name} · bought ${s.name} for ${money(s.price)}`);
      redraw(p); await wait(1500 * PACE);
    } else { roast("pass_buy", p, { street: s.name }, .4, `${p.name} · passed on ${s.name}`); await auction(i, p); }
  }
  function rentDue(i, roll) {
    const s = SPACES[i], o = S.own[i];
    if (s.kind === "big") return BIG_RENT[BIGS.filter((j) => S.own[j] && S.own[j].by === o.by && !S.own[j].pledged).length];
    const r = rents(s.price)[o.floors];
    return o.floors === 0 && hasSet(byId(o.by), s.d) ? r * 2 : r;
    void roll;
  }
  async function scandal(p) {
    if (!S.scandals.length) S.scandals = shuffle(SCANDALS.map((_, i) => i));
    const c = SCANDALS[S.scandals.pop()], fx = c.fx, st = P(p);
    sfx("capScandal"); roast("scandal", p, {}, .4, `${p.name} · in the papers`);
    showCards([scandalSvg(c)], `${p.name} is in the papers`);
    say(`${B("SCANDAL!")} ${B(p.name)}: ${c.head.join(" ")}. ${c.body.join(" ")}`);
    idleAll(`Scandal for ${p.name}: ${c.head.join(" ")}!`);
    const pg = evEvent("scandal", { who: p, card: c });
    try {
      await wait(3400 * PACE);
      if (fx.jail || fx.goto != null) { pg.close(); await wait(350 * PACE); return await scandalFx(p, c); }
      const before = st.cash, r = await scandalFx(p, c);
      if (fx.tip) await pg.stamp("KEEP IT", "blue"); else await deltaStamp(pg, P(p).cash - before, r === false);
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
    sfx("capTip"); roast("tip", p, {}, .4, `${p.name} · Insider Tip`);
    const secret = party && t.keep;
    showCards([tipSvg(id, { hidden: secret })], secret ? `${p.name} got an Insider Tip` : `${p.name}: ${t.title}`);
    say(secret ? `${B(p.name)} picked up an ${B("Insider Tip")}. Only they know what it says.` : `${B("Insider Tip")} for ${B(p.name)}: ${B(t.title)}.`);
    if (p.remote) idle(p, `Insider Tip: ${t.title}. ${t.body.join(" ")}`);
    const pg = evEvent("tip", { who: p, tip: t, secret, cardSvg: tipSvg(id, { hidden: secret }) });
    try {
      await wait(2800 * PACE);
      const before = st.cash;
      if (t.get) gain(p, t.get);
      else if (t.getEach) { for (const q of alive()) if (q !== p) await pay(q, t.getEach, p); }
      else st.tips.push(id);
      if (t.get || t.getEach) await deltaStamp(pg, st.cash - before); else await pg.stamp(secret ? "TOP SECRET" : "KEEP IT", "blue");
    } finally { pg.close(); }
    return true;
  }
  async function toJail(p, why = "") {
    const st = P(p); st.pos = JAIL; st.jail = 1; sfx("capSiren"); roast("audit", p, {}, 1, `${p.name} · Under Audit`);
    say(`${B(p.name)} is ${B("Under Audit")}. Lawyer up or roll a double to get out.`);
    drawPieces(p);
    const pg = evEvent("jail", { who: p, why: why || "Getting caught" });
    try { await wait(1500 * PACE); await pg.stamp("AUDITED"); } finally { pg.close(); }
  }
  // Kevin: pieces bounce tile to tile, with a wooden clack as they land
  const hop = (p) => chips.get(p.id)?.firstChild?.animate([{ transform: "translateY(0) scale(1)" }, { transform: "translateY(-38%) scale(1.06)", offset: .45, easing: "ease-in" }, { transform: "translateY(0) scale(1.06, .92)", offset: .9 }, { transform: "translateY(0) scale(1)" }], { duration: 400, easing: "ease-out" });
  // Kevin: the camera runs on every screen; phones zoom in closer.
  const phoneCam = () => true;
  let camT = 0;
  function zoomOn(p, z = window.innerWidth <= 1100 ? 2.1 : 1.8) {
    clearTimeout(camT); boardEl.classList.add("cam-on");
    if (!phoneCam()) return;
    const s = spot(P(p).pos), cl = (v) => Math.min(4, Math.max((1 - z) * 100 - 4, v));
    camTo({ tx: cl(50 - s.left * z), ty: cl(50 - s.top * z), z });
    boardEl.classList.add("zoomed");
  }
  function zoomOut() { camTo({ tx: 0, ty: 0, z: 1 }); boardEl.classList.remove("zoomed"); camT = setTimeout(() => boardEl.classList.remove("cam-on"), 500); }
  /* ---------- passing Payday (Kevin 2026-12-07): a cash-register ticket pops up from the bottom row over the welcome
     sign, big notes fly slowly from the Payday tile into the player's badge while the cash counts up, then the
     player's chip spins twice with an evil laugh. The cash is added up front so nothing is lost if the game ends. */
  const NOTE_SVG = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="112" viewBox="0 0 240 112"><rect x="2" y="2" width="236" height="108" rx="8" fill="#cfe5c4"/><rect x="10" y="10" width="220" height="92" rx="5" fill="none" stroke="#2f7d55" stroke-width="3"/><ellipse cx="120" cy="56" rx="34" ry="36" fill="#2f7d55"/><text x="120" y="74" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="52" fill="#cfe5c4">$</text><text x="22" y="40" font-family="Arial" font-weight="700" font-size="24" fill="#2f7d55">200</text><text x="218" y="92" text-anchor="end" font-family="Arial" font-weight="700" font-size="24" fill="#2f7d55">200</text><path d="M30 84 h50 M160 28 h50" stroke="#2f7d55" stroke-width="3" opacity=".5"/></svg>`);
  const easeOut = (k) => 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 3);
  const frames = (ms, fn) => new Promise((done) => { const t0 = performance.now(); const tick = () => { const k = (performance.now() - t0) / ms; fn(Math.min(1, k)); if (k < 1 && life.alive) requestAnimationFrame(tick); else done(); }; requestAnimationFrame(tick); });
  async function paydayFx(p) {
    roast("payday", p, {}, .3, `${p.name} · passed Payday`);
    const st = P(p), before = st.cash;
    st.cash += PAYDAY; say(`${B(p.name)} passed ${B("Payday")}: +${money(PAYDAY)}.`);
    drawWorth(p);
    const cashEl = () => worthEl.querySelector(`.cap-pl[data-pid="${p.id}"] .cap-plr > span`);
    const show = (v, on) => { const c = cashEl(); if (c) { c.textContent = money(v); c.classList.toggle("cap-up", on); } };
    show(before, false);
    if (!life.alive) return;
    zoomOut(); showCards([]); await wait(380);
    // the inside of the board (between the rows of tiles), in % of the board
    const W = BW + 16, Hh = BH + 16, c0 = RECTS[0], cb = RECTS.find((r) => r[4] === "bottom");
    const L = (c0[0] + c0[2] + 8) / W, T = (c0[1] + c0[3] + 8) / Hh, Bt = (cb[1] + 8) / Hh;
    const box = h("div", { class: "cap-pfx", style: { left: L * 100 + "%", right: L * 100 + "%", top: T * 100 + "%", bottom: (1 - Bt) * 100 + "%" } });
    // Kevin: an old cash-register tab (rounded shoulders, little point on top), rising straight out of the bottom tiles
    const tkt = h("div", { class: "cap-tkt" }, h("div", { class: "cap-tktt" }), h("div", { class: "cap-tkth" }, "PAYDAY"), h("div", { class: "cap-tktb" }, money(PAYDAY)), h("div", { class: "cap-tktl" }, ...[["SALARY", money(PAYDAY)], ["TAX", "$0"], ["CONSCIENCE", "NIL"]].map(([a, b]) => h("div", {}, h("span", {}, a), h("i"), h("span", {}, b)))));
    const kach = h("div", { class: "cap-kach" }, "KA-CHING!");
    box.append(tkt, kach); boardEl.append(box); boardEl.classList.add("pfx-on");
    const br = box.getBoundingClientRect(), tw = Math.min(br.width * .6, br.height * 1.1), u = tw / 500;
    tkt.style.setProperty("--u", u + "px"); kach.style.setProperty("--u", u + "px");
    const tkH = Math.min(430 * u, br.height * .8), Hu = tkH / u + 20; tkt.style.height = tkH + "px";
    // Kevin: a dotted line that follows the tab's shape just inside the edge
    tkt.insertAdjacentHTML("beforeend", `<svg class="cap-tktd" viewBox="0 0 420 ${Hu}"><path d="M13 ${Hu}V65Q13 43 47 41L182 37Q200 35 210 15Q220 35 238 37L373 41Q407 43 407 65V${Hu}" fill="none" stroke="#1a130a" stroke-width="3" stroke-dasharray="0.1 9" stroke-linecap="round"/></svg>`);
    const down = "translate(-50%, 110%)", up = "translate(-50%, 0)";
    sfx("capTicket");
    tkt.animate([{ transform: down }, { transform: up }], { duration: 480, easing: "cubic-bezier(.3,1.4,.6,1)", fill: "forwards" });
    kach.animate([{ opacity: 0, transform: "translate(-50%, 0)" }, { opacity: 1, offset: .2 }, { opacity: 0, transform: "translate(-50%, -30px)" }], { duration: 900, delay: 350, fill: "both" });
    await wait(700);
    // the Payday tile flashes and the notes fly from it to the badge
    const bb = boardEl.getBoundingClientRect(), s0 = spot(0);
    const flash = h("div", { class: "cap-pflash", style: { left: (c0[0] + 8) / W * 100 + "%", top: (c0[1] + 8) / Hh * 100 + "%", width: c0[2] / W * 100 + "%", height: c0[3] / Hh * 100 + "%" } });
    boardEl.append(flash); setTimeout(() => flash.remove(), 1300);
    const badge = worthEl.querySelector(`.cap-pl[data-pid="${p.id}"] .pchip`);
    const tr = badge ? badge.getBoundingClientRect() : { left: bb.right, top: bb.top, width: 0, height: 0 };
    const from = { x: bb.left + bb.width * s0.left / 100, y: bb.top + bb.height * s0.top / 100 }, to = { x: tr.left + tr.width / 2, y: tr.top + tr.height / 2 };
    const layer = h("div", { class: "cap-notes" }); document.body.append(layer);
    const nw = bb.width * .135, n = 16, dur = 1900, gap = 100;
    const notes = Array.from({ length: n }, (_, i) => { const im = h("img", { src: NOTE_SVG, alt: "" }); im.style.width = nw + "px"; im.style.opacity = 0; layer.append(im);
      const a = -.9 + ((i * 37) % 10) / 10 * 1.1; return { im, d: i * gap, cx: bb.left + bb.width * (.43 + Math.cos(a) * .15), cy: bb.top + bb.height * (.72 + ((i * 53) % 7) * .03), r0: (i % 5) * .7 }; });
    sfx("capCoins");
    let pinged = 0;
    const flight = frames(dur + gap * (n - 1), (K) => {
      const ms = K * (dur + gap * (n - 1));
      for (const o of notes) { const k = (ms - o.d) / dur; if (k < 0) continue; if (k >= 1) { o.im.style.opacity = 0; continue; }
        const e = easeOut(k * .9 + k * k * .1), u = 1 - e;
        const x = u * u * from.x + 2 * u * e * o.cx + e * e * to.x, y = u * u * from.y + 2 * u * e * o.cy + e * e * to.y;
        o.im.style.opacity = k > .93 ? (1 - k) * 14 : 1;
        o.im.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${o.r0 + k * 4}rad) scale(${1 - .53 * e}, ${(1 - .53 * e) * Math.cos(k * 9)})`; }
      // the cash counts up as the notes land
      const got = Math.max(0, Math.min(1, (ms - dur * .93) / (gap * (n - 1) + dur * .07)));
      if (got > 0) { show(before + Math.round(PAYDAY * easeOut(got)), got < 1); if (got * n > pinged + 3) { pinged += 4; sfx("capKaching"); } }
    });
    await flight; layer.remove(); show(st.cash, false);
    // +$200K beside the badge, then the chip spins twice and laughs
    const pl = worthEl.querySelector(`.cap-pl[data-pid="${p.id}"]`), chip = pl?.querySelector(".pchip");
    if (pl) { const plus = h("div", { class: "cap-plus" }, "+" + money(PAYDAY)); pl.append(plus); setTimeout(() => plus.remove(), 2600); }
    if (chip && life.alive) {
      // Kevin: no laugh (sound or "mwah ha ha" text), the chip just spins
      chip.animate([{ transform: "perspective(400px) rotateY(0) scale(1)", filter: "drop-shadow(0 0 0 #f6dc9c)" },
        { transform: "perspective(400px) rotateY(360deg) scale(1.18) translateY(-6%)", filter: "drop-shadow(0 0 14px #f6dc9c)", offset: .5 },
        { transform: "perspective(400px) rotateY(720deg) scale(1)", filter: "drop-shadow(0 0 0 #f6dc9c)" }], { duration: 1400, easing: "cubic-bezier(.4,0,.2,1)" });
    }
    await wait(1500);
    tkt.animate([{ transform: up }, { transform: down }], { duration: 450, easing: "cubic-bezier(.5,0,.75,0)", fill: "forwards" });
    await wait(480); box.remove(); boardEl.classList.remove("pfx-on");
    if (life.alive) zoomOn(p);
  }
  async function moveTo(p, dest) {
    const st = P(p);
    if (phoneCam()) { side.scrollTop = 0; zoomOn(p); await wait(350 * PACE); }
    while (st.pos !== dest && life.alive) { st.pos = (st.pos + 1) % N; drawPieces(p); zoomOn(p); hop(p); await wait(380); sfx("capStep"); await wait(120); if (st.pos === 0) { const tune = pageMusic("payday"); try { await paydayFx(p); } finally { tune(); } } }
    if (phoneCam()) { await wait(650 * PACE); zoomOut(); await wait(300 * PACE); }
  }
  // resolve the space p is on. Returns false if p went bust, "jail" if p ended up under audit.
  async function land(p, roll) {
    const st = P(p), i = st.pos, s = SPACES[i];
    hot = i; drawBoard();
    if (s.kind === "st" || s.kind === "big") {
      const o = S.own[i];
      if (!o) { await buyOrAuction(p, i); return true; }
      if (o.by === p.id) { showCards([deedSvg(i, { rentOn: s.kind === "st" ? o.floors : -1, own: o })], `${s.name}: home sweet home`, s.name); say(`${B(p.name)} is home on ${B(s.name)}.`); roast("land_own", p, { street: s.name }, .5, `${p.name} · home on ${s.name}`); await wait(1200 * PACE); return true; }
      const owner = byId(o.by);
      if (o.pledged || P(owner).out) { showCards([deedSvg(i, { own: o })], `${s.name} is pledged. No rent.`, s.name); say(`${B(s.name)} is pledged to the bank. No rent today.`); await wait(1400 * PACE); return true; }
      if (P(owner).jail) { /* still collects: crime pays */ }
      const due = rentDue(i, roll);
      const why = s.kind === "big" ? `${BIGS.filter((j) => S.own[j] && S.own[j].by === o.by && !S.own[j].pledged).length} of the Bigs owned` : o.floors === 4 ? "with a tower" : o.floors ? `${o.floors} luxury floor${o.floors > 1 ? "s" : ""}` : hasSet(owner, s.d) ? "whole district: rent doubled" : "bare land";
      const pg = evPage(i, "rent", { who: p, owner, amount: due, why });
      try {
        await wait(1300 * PACE);
        const fz = st.tips.indexOf("freeze");
        if (fz >= 0) { st.tips.splice(fz, 1); sfx("capTip"); say(`${B(p.name)} landed on ${B(owner.name)}'s ${B(s.name)} but used a ${B("Rent Freeze")}. Pays nothing!`); await pg.stamp("FROZEN", "blue"); return true; }
        say(`${B(p.name)} landed on ${B(s.name)}.${s.kind === "st" && o.floors ? ` ${B(owner.name)}'s got ${o.floors === 4 ? "a tower" : `${o.floors} luxury floor${o.floors > 1 ? "s" : ""}`} on it.` : ""}<br><span class="cap-due">${B(p.name)} pays ${B(owner.name)} ${money(due)}</span>`);
        await wait(900 * PACE);
        const ok = await pay(p, due, owner, `${owner.name}'s rent`);
        if (ok) { const big = due >= 100, k = Math.random() < .55 ? "rent_pay" : "rent_collect", who = k === "rent_pay" ? p : owner;
          roast(k, who, { owner: owner.name, other: p.name, street: s.name, amount: money(due) }, big ? .75 : .2, `${p.name} paid ${owner.name} ${money(due)} for ${s.name}`); }
        await pg.stamp(ok ? "PAID" : "BUST", ok ? "green" : "");
        redraw(p); return ok;
      } finally { pg.close(); }
    }
    if (s.kind === "tax") {
      const amt = s.pct ? Math.round(st.cash * s.pct / 100 / 10) * 10 : s.amount;
      const lh = st.tips.indexOf("loophole");
      const pg = evEvent("tax", { who: p, space: s, amount: amt });
      try {
        if (lh >= 0) { st.tips.splice(lh, 1); sfx("capTip"); showCards([tipSvg("loophole")], `${p.name} found a loophole`); say(`${B(s.name)}? ${B(p.name)} found a ${B("Tax Loophole")}. Pays nothing.`); await wait(1400 * PACE); await pg.stamp("LOOPHOLE", "blue"); return true; }
        showCards([], `${s.name}: ${money(amt)} into the Tax Haven pot`);
        say(`${B(s.name)}! ${B(p.name)} pays ${B(money(amt))} into the Tax Haven pot.`);
        roast("tax", p, { amount: money(amt) }, .55, `${p.name} · ${s.name} · ${money(amt)}`);
        await wait(1300 * PACE); const ok = await pay(p, amt, "pot", s.name); redraw(p); await pg.stamp(ok ? "PAID" : "BUST", ok ? "green" : ""); return ok;
      } finally { pg.close(); }
    }
    if (s.kind === "scandal") { const r = await scandal(p); redraw(p); return r; }
    if (s.kind === "tip") { await insiderTip(p); redraw(p); return true; }
    if (s.what === "haven") {
      const got = S.pot;
      const pg = evEvent("haven", { who: p, amount: got }); roast("haven", p, { amount: money(got) }, .55, `${p.name} · Tax Haven`);
      try {
        await wait(1400 * PACE);
        if (got > 0) { S.pot = 0; gain(p, got); showCards([], `${p.name} empties the Tax Haven: ${money(got)}`); say(`${B(p.name)} found the ${B("Tax Haven")} and helped themselves to ${B(money(got))}.`); }
        else { showCards([], "The Tax Haven is empty"); say(`${B(p.name)} reached the ${B("Tax Haven")}. Somebody already emptied it.`); }
        redraw(p); await pg.stamp(got > 0 ? "EMPTIED" : "EMPTY", got > 0 ? "green" : "");
      } finally { pg.close(); }
      return true;
    }
    if (s.what === "hall") {
      const opts = manageOptions(p).filter((o) => o.kind === "up");
      const pg = evEvent("hall", { who: p }); roast("bribe", p, {}, .5, `${p.name} · City Hall`);
      try { return await hall(pg, opts); } finally { pg.close(); }
    }
    async function hall(pg, opts) {
      await wait(900 * PACE);
      if (!opts.length || st.cash < BRIBE) { showCards([], "City Hall: nothing to bribe for"); say(`${B(p.name)} visits ${B("City Hall")}. Nothing worth bribing for yet.`); await wait(600 * PACE); await pg.stamp("NO DEAL"); return true; }
      let pickI = null;
      if (p.cpu) { await wait(800 * PACE); pickI = opts.sort((a, b) => b.cost - a.cost)[0].i; }
      else { const r = await ask(p, `Bribe City Hall: ${money(BRIBE)} for a free floor?`, [...opts.map((o) => ({ id: String(o.i), label: `Floor on ${SPACES[o.i].name}` })), { id: "no", label: "No thanks", style: "alt" }], { step: "hall", opts: opts.map((o) => o.i) }); if (r && r !== "no") pickI = Number(r); }
      if (pickI != null && S.own[pickI] && S.own[pickI].floors < 4) {
        st.cash -= BRIBE; S.pot += BRIBE; S.own[pickI].floors++; sfx("capStamp");
        say(`${B(p.name)} slipped City Hall ${money(BRIBE)}. A free floor appears on ${B(SPACES[pickI].name)}.`);
        showCards([deedSvg(pickI, { rentOn: S.own[pickI].floors, own: S.own[pickI] })], "Planning approved. Don't ask.");
        redraw(p); await pg.stamp("APPROVED", "green"); if (S.own[pickI].floors === 4) { pg.close(); sfx("capTower"); await towerPage(pickI); }
      } else await pg.stamp("NO DEAL");
      return true;
    }
    if (s.what === "jail") { await toJail(p, "Wandered in. Bold."); return "jail"; }
    if (s.what === "payday") {
      showCards([], `${p.name} is on Payday`); // Kevin: no Payday page, the pass effect covers it
      return true;
    }
    return true;
  }

  /* ---------- one player's turn ---------- */
  async function turnOf(p) {
    const st = P(p);
    st.turns++;
    drawLap(p); redraw(p);
    hot = st.pos; drawBoard();
    showCards([], "");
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
      if (how === "judge") { st.tips.splice(st.tips.indexOf("judge"), 1); st.jail = 0; sfx("capTip"); showCards([tipSvg("judge")], `${p.name} walks free`); say(`${B(p.name)} bribed the judge. Case dismissed!`); roast("audit_out", p, {}, .6, `${p.name} · free to go`); await wait(1800 * PACE); }
      else if (how === "pay") { if (!(await pay(p, LAWYER, "pot", "the lawyer"))) return; st.jail = 0; say(`${B(p.name)} lawyered up for ${money(LAWYER)}. Free to go.`); roast("audit_out", p, {}, .6, `${p.name} · lawyered up`); await wait(1200 * PACE); }
      else {
        const [a, b] = await rollAnim(short(p));
        if (a === b) { st.jail = 0; sfx("capKaching"); say(`A double! ${B(p.name)} walks free.`); roast("audit_out", p, {}, .5, `${p.name} · rolled a double`); await wait(900 * PACE); await moveTo(p, (st.pos + a + b) % N); await land(p, a + b); redraw(p); await flushRoast(); return; }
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
          worthEl.querySelector(`[data-pid="${p.id}"]`)?.classList.toggle("can", opts.length > 0 && !p.remote);
          const r = await ask(p, `${p.name}, your turn`, [{ id: "roll", label: "Roll the dice" }, ...(opts.length ? [{ id: "manage", label: "My empire", style: "cap-hidden" }] : [])], { step: "turn", canManage: opts.length > 0 });
          if (!life.alive) return;
          worthEl.querySelectorAll(".can").forEach((x) => x.classList.remove("can"));
          if (r !== "manage") break;
          const pg = empirePage(p);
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
      await flushRoast(); // trades, pledges, floors before the roll
      const [a, b] = await rollAnim(short(p));
      if (a === b) doubles++;
      if (doubles === 3) { roast("doubles", p, {}, 1, `${p.name} · three doubles`); say(`Three doubles in a row? ${B(p.name)} looks suspicious.`); await wait(1000 * PACE); await toJail(p, "Suspiciously lucky dice"); break; }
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
  fit(); drawLap(players[S.turn % players.length]); redraw(); showCards([], "");
  requestAnimationFrame(onResize); setTimeout(onResize, 600); // again once the page has settled
  say(`Everyone starts with ${B(money(START_CASH))}. Greed is good. Probably.`);
  bankerPreload(); preload([...boardPics(), ...SPACES.flatMap((s) => [scenePic(place(s.i).pic), namePic(place(s.i).pic)]), ...new Set(SPACES.map((s) => gemPic(place(s.i).gem)))]);
  // a new game opens with the banker's intro (Kevin): money rain, Welcome to Greedwich, his cards, the contract
  if (!saved) {
    await wait(800); if (!life.alive) return;
    idleAll("The Bank is explaining the game on the TV.");
    const sc = center.querySelector(".cap-script"), pop = center.querySelector(".cap-pop");
    const r1 = sc && sc.getBoundingClientRect(), r2 = pop && pop.getBoundingClientRect();
    const target = r1 && r1.width ? { cx: r1.left + r1.width / 2, cy: r1.top + r1.height / 2, w: r1.width, tw: r2 ? r2.width : r1.width * .7, tcy: r2 ? r2.top + r2.height / 2 : null, wrap: wrapEl.classList.contains("cap-stack") } : null; // upright phones: the board's sign is on two lines
    const intro = bankerIntro({ signers: players.map((p) => ({ name: p.name.split(" ")[0], chip: chipEl(p).outerHTML })), target, onBanker: () => bankerJingle() });
    const stopIntro = () => intro.stop();
    window.addEventListener("gamesroom:leave", stopIntro, { once: true });
    await intro.done;
    window.removeEventListener("gamesroom:leave", stopIntro);
    if (!life.alive) return;
  }
  await wait(1200);
  /** The gold statue goes up for whoever is first in line (Kevin 2026-12-26: "We also need a video for the winner!"). */
  const statueFor = (line) => winFilm({ ty: line[0].ty, name: line[0].name }, line.slice(1).map((p) => p.ty));
  while (life.alive && alive().length > 1 && alive().some((p) => !p.cpu) && S.lap <= S.laps) {
    const p = players[S.turn % players.length];
    store.save(S);
    if (!P(p).out) await turnOf(p);
    if (!life.alive) return;
    await flushRoast();
    S.turn++;
    if (S.turn % players.length === 0) {
      S.lap++;
      if (S.lap >= S.laps) statueFor(alive().sort((a, b) => worth(b) - worth(a)).concat(players.filter((q) => P(q).out))).load(); // its pictures, ready for the end
      // every 4 laps the banker has a word with the poorest (or richest) player
      if (S.lap > 1 && S.lap % 4 === 1 && S.lap <= S.laps && alive().length > 1) {
        const rk = alive().sort((a, b) => worth(a) - worth(b)), low = Math.floor(S.lap / 4) % 2 === 1, q = low ? rk[0] : rk[rk.length - 1];
        roastTurn = S.turn; await roastShow(low ? "poorest" : "richest", q, { amount: money(worth(q)) }, `${q.name} · ${low ? "last place" : "top of the pile"} · ${money(worth(q))}`);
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
  showCards([], `${winner.name} wins Greedwich`);
  say(`${B(winner.name)} is the richest tycoon in Greedwich with ${B(money(worth(winner)))}.`);
  acts.replaceChildren(h("div", { class: "feedback tg-verdict " + (winner.cpu ? "bad" : "good") }, `${winner.name}${winner.cpu ? " (computer)" : ""} wins with ${money(worth(winner))}!`));
  phoneWait(`${winner.name} wins Greedwich with ${money(worth(winner))}.`);
  await roastShow("win", winner, { amount: money(worth(winner)) }, `${winner.name} · wins with ${money(worth(winner))}`, 5000);
  if (!life.alive) return;
  if (party) phoneWait("Eyes on the TV...");
  await playFilm(statueFor(ranked), players); if (!life.alive) return;
  const scored = humans.map((hp) => { const p = players.find((x) => x.id === hp.id); hp.score = p ? p.score : 0; hp.ty = p?.ty; return hp; });
  music();
  finish(ui.body, game, scored, { end: { winners: scored.filter((p) => p.id === winner.id) }, lines: [`${winner.name}${winner.cpu ? " (computer)" : ""} finished richest with ${money(worth(winner))}.`, "Your score is your net worth: cash, streets and floors."], onAgain: () => play(root, game) });
}
