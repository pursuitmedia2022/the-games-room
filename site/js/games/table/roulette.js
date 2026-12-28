// Roulette: a single-zero wheel and the whole betting table on the TV (Kevin 2026-12-05).
// Everyone places as many chips as they like, on numbers, columns, dozens or the even-money boxes,
// and the chips show up on the table in each player's colour as they go down. Then the wheel spins.
// A wide screen gets the casino table seen from above (lib/roulettetable.js); small screens keep the plain wheel and layout.
// Numbers pay 35 to 1, columns and dozens 2 to 1, the rest evens. Play chips only.
import { h, lifecycle } from "../../lib/util.js";
import { shell, intro, finish, nextOrAuto } from "../../lib/ui.js";
import { gamePlayers, isParty, phoneWait, collect, party } from "../../lib/party.js";
import { wait } from "../../lib/tablegame.js";
import { chipEl } from "../../lib/cards.js";
import { badge } from "../../lib/players.js";
import { sitDown, inPlay, casinoHud, settle, casinoLines, ROUNDS, FREE } from "../../lib/casino.js";
import { SPOT, SPOTS, boardEl, colour, spotName, DEALER } from "../../lib/rboard.js";
import { lookFelt } from "../../lib/looks.js";
import { railOn } from "../../lib/rail.js";
import { rouletteTable, tableReady, callOf } from "../../lib/roulettetable.js";
import { play as sound } from "../../lib/fx.js";
import { musicStart, themeSong } from "../../lib/music.js";
import { playFilm, warm } from "../../lib/film.js";
import { HOME_FILM } from "../../lib/rlfilm.js";
import { gastonFilm } from "../../lib/rlwinfilm.js";
import { brief } from "../../lib/brief.js";
import { withRivals } from "../../lib/rivals.js";

export const WHEEL = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
export { colour };
const CHIPS = [10, 25, 50, 100];
const BET_MS = 60_000;
const SOLO_MS = 45_000; // the betting clock for somebody at the TV; press Spin to go early
const staked = (p) => [...p.bets.values()].reduce((a, b) => a + b, 0);

// The wheel, drawn with depth: a wooden bowl, shaded pockets with gold frets and a raised centre with a gold handle.
// It's drawn flat; CSS tilts the whole bowl so it looks like it's sitting on the table.
export function wheelSvg() {
  const seg = 360 / 37;
  const pt = (a, r) => [100 + r * Math.sin((a * Math.PI) / 180), 100 - r * Math.cos((a * Math.PI) / 180)];
  const f = (v) => Math.round(v * 100) / 100;
  let s = `<svg viewBox="0 0 200 200" aria-hidden="true"><defs>
   <radialGradient id="rwTrack" cx="50%" cy="50%" r="50%"><stop offset="86%" stop-color="#2a170a"/><stop offset="93%" stop-color="#7a4f2a"/><stop offset="98%" stop-color="#a87445"/><stop offset="100%" stop-color="#3a2210"/></radialGradient>
   <radialGradient id="rwNum" cx="50%" cy="50%" r="50%"><stop offset="62%" stop-color="#000" stop-opacity=".55"/><stop offset="72%" stop-color="#000" stop-opacity=".1"/><stop offset="88%" stop-color="#000" stop-opacity="0"/><stop offset="93%" stop-color="#000" stop-opacity=".35"/></radialGradient>
   <radialGradient id="rwCone" cx="42%" cy="38%" r="60%"><stop offset="0%" stop-color="#b98450"/><stop offset="45%" stop-color="#7a4f2a"/><stop offset="100%" stop-color="#2a170a"/></radialGradient>
   <radialGradient id="rwKnob" cx="38%" cy="32%" r="70%"><stop offset="0%" stop-color="#fff3d1"/><stop offset="40%" stop-color="#e2c07f"/><stop offset="100%" stop-color="#8a6a32"/></radialGradient>
   <linearGradient id="rwArm" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff0c8"/><stop offset="50%" stop-color="#c9a466"/><stop offset="100%" stop-color="#7a5a28"/></linearGradient>
  </defs><circle cx="100" cy="100" r="99" fill="url(#rwTrack)"/><circle cx="100" cy="100" r="98.5" fill="none" stroke="#e2c07f" stroke-width="1.2"/><circle cx="100" cy="100" r="86" fill="none" stroke="#c9a466" stroke-width=".8"/>`;
  const ring = (a0, a1, ro, ri, c) => { const [x0, y0] = pt(a0, ro), [x1, y1] = pt(a1, ro), [x2, y2] = pt(a1, ri), [x3, y3] = pt(a0, ri); return `<path d="M${f(x0)},${f(y0)} A${ro},${ro} 0 0 1 ${f(x1)},${f(y1)} L${f(x2)},${f(y2)} A${ri},${ri} 0 0 0 ${f(x3)},${f(y3)}Z" fill="${c}"/>`; };
  WHEEL.forEach((n, i) => {
    const a0 = i * seg - seg / 2, a1 = a0 + seg, c = colour(n);
    s += ring(a0, a1, 86, 70, c === "red" ? "#c8102e" : c === "black" ? "#151515" : "#1d7a43");
    s += ring(a0, a1, 70, 58, c === "red" ? "#8a0b20" : c === "black" ? "#0b0b0b" : "#125a30");
    const [fx0, fy0] = pt(a0, 70), [fx1, fy1] = pt(a0, 57);
    s += `<line x1="${f(fx0)}" y1="${f(fy0)}" x2="${f(fx1)}" y2="${f(fy1)}" stroke="url(#rwArm)" stroke-width="1.3"/>`;
    const [tx, ty] = pt(i * seg, 78.5);
    s += `<text x="${f(tx)}" y="${f(ty)}" fill="#fff" font-size="7" font-weight="700" font-family="Open Sans, sans-serif" text-anchor="middle" dominant-baseline="central" transform="rotate(${f(i * seg)} ${f(tx)} ${f(ty)})">${n}</text>`;
  });
  s += `<circle cx="100" cy="100" r="86" fill="url(#rwNum)"/><circle cx="100" cy="100" r="70" fill="none" stroke="#c9a466" stroke-width=".8"/><circle cx="100" cy="100" r="57.5" fill="none" stroke="#e2c07f" stroke-width="1.4"/>
   <circle cx="100" cy="100" r="57" fill="url(#rwCone)"/><circle cx="100" cy="100" r="40" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="6"/><circle cx="100" cy="100" r="22" fill="#000" fill-opacity=".25"/>`;
  return s + `</svg>`;
}

const LAST_MS = 10_000;

/** The cross handle on top of the turret, drawn flat; it's lifted above the wheel in 3D. */
const HANDLE = `<svg viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="rwArm2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff0c8"/><stop offset="50%" stop-color="#c9a466"/><stop offset="100%" stop-color="#7a5a28"/></linearGradient><radialGradient id="rwKnob2" cx="38%" cy="32%" r="70%"><stop offset="0%" stop-color="#fff3d1"/><stop offset="40%" stop-color="#e2c07f"/><stop offset="100%" stop-color="#8a6a32"/></radialGradient></defs>
  <path d="M100,62 V138 M62,100 H138" stroke="url(#rwArm2)" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="62" r="5" fill="url(#rwKnob2)"/><circle cx="100" cy="138" r="5" fill="url(#rwKnob2)"/><circle cx="62" cy="100" r="5" fill="url(#rwKnob2)"/><circle cx="138" cy="100" r="5" fill="url(#rwKnob2)"/><circle cx="100" cy="100" r="11" fill="url(#rwKnob2)"/><circle cx="97" cy="97" r="4" fill="#fff8e0" fill-opacity=".8"/></svg>`;
const IDLE_MS = 14_000; // one slow turn of the wheel while bets go down

/**
 * The bowl on the TV, built in real 3D (Kevin: "less flat"): a thick wooden body, a raised wooden lip round the
 * ball track, the pocket wheel, a stepped gold turret in the middle with the cross handle on top, and the ball on
 * its own orbit so it can run the other way and drop into a pocket. The whole bowl is tilted towards you.
 */
function bowlEl() {
  const disc = h("div", { class: "rl-disc" }); disc.innerHTML = wheelSvg();
  const handle = h("div", { class: "rl-handle" }); handle.innerHTML = HANDLE;
  const turret = h("div", { class: "rl-turret" }, ...Array.from({ length: 7 }, (_, k) => h("i", { style: { "--k": k } })), handle);
  const spinner = h("div", { class: "rl-spinner" }, disc, turret);
  const ball = h("div", { class: "rl-ball" });
  const orbit = h("div", { class: "rl-orbit" }, ball);
  const body = Array.from({ length: 9 }, (_, k) => h("i", { class: "rl-body", style: { "--k": k } }));
  const lip = Array.from({ length: 6 }, (_, k) => h("i", { class: "rl-lip", style: { "--k": k } }));
  const el = h("div", { class: "rl-bowl" }, ...body, h("div", { class: "rl-rim" }), ...lip, spinner, orbit, h("div", { class: "rl-shine" }));
  let wa = 0, ba = -60, idle = null;
  const put = () => { spinner.style.transform = `rotate(${wa}deg)`; orbit.style.transform = `rotate(${ba}deg)`; };
  const radius = (k) => `translate(-50%, -50%) translateY(${-(el.offsetWidth / 2) * k}px) translateZ(4px)`;
  const stopIdle = () => { if (!idle) return; wa += ((idle.currentTime || 0) / IDLE_MS) * 360; idle.cancel(); idle = null; put(); };
  put();
  return {
    el,
    /** The wheel keeps turning slowly while everyone bets; the ball is out of the wheel. */
    idle() {
      stopIdle(); ball.style.opacity = "0";
      idle = spinner.animate([{ transform: `rotate(${wa}deg)` }, { transform: `rotate(${wa + 360}deg)` }], { duration: IDLE_MS, iterations: Infinity });
    },
    /** Spin the wheel one way and the ball the other, landing the ball in pocket n. Resolves when it settles. */
    async spin(n, ms = 7000) {
      stopIdle();
      const seg = 360 / 37, i = WHEEL.indexOf(n);
      const w1 = wa + 360 * 2 + Math.random() * 360;
      const pocket = ((w1 + i * seg) % 360 + 360) % 360;
      const b1 = ba - 360 * 5 - (((ba - pocket) % 360) + 360) % 360;
      ball.style.opacity = "1";
      ball.style.transform = radius(0.925);
      const opts = { duration: ms, fill: "forwards" };
      const anims = [
        spinner.animate([{ transform: `rotate(${wa}deg)` }, { transform: `rotate(${w1}deg)` }], { ...opts, easing: "cubic-bezier(.2,.5,.3,1)" }),
        orbit.animate([{ transform: `rotate(${ba}deg)` }, { transform: `rotate(${b1}deg)` }], { ...opts, easing: "cubic-bezier(.12,.55,.2,1)" }),
        ball.animate([
          { transform: radius(0.925), offset: 0 }, { transform: radius(0.925), offset: 0.55 },
          { transform: radius(0.66), offset: 0.7, easing: "ease-out" }, { transform: radius(0.8), offset: 0.76, easing: "ease-in" },
          { transform: radius(0.65), offset: 0.83, easing: "ease-out" }, { transform: radius(0.71), offset: 0.88, easing: "ease-in" },
          { transform: radius(0.64), offset: 0.93 }, { transform: radius(0.64), offset: 1 },
        ], opts),
      ];
      await Promise.all(anims.map((a) => a.finished.catch(() => {})));
      wa = w1; ba = b1; put(); ball.style.transform = radius(0.64);
      anims.forEach((a) => a.cancel());
    },
  };
}

/** The dealer's speech panel: a gold DEALER label, the call, and a smaller line under it. */
function dealerEl() {
  const call = h("strong", { class: "rl-call" }), sub = h("small", {});
  const icon = h("span", { class: "rl-dicon" }); icon.innerHTML = DEALER;
  const el = h("div", { class: "rl-dealer", role: "status", "aria-live": "polite" }, icon, h("div", { class: "rl-bubble" }, h("span", { class: "rl-lb" }, "Dealer"), call, sub));
  return { el, say(main, small = "") { if (call.textContent === main && sub.textContent === small) return; call.textContent = main; sub.textContent = small; el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); } };
}

/** The countdown ring for party betting. */
function clockEl() {
  const C = 276.5;
  const el = h("div", { class: "rl-clock" });
  el.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" fill="rgba(0,0,0,.45)" stroke="rgba(255,255,255,.12)" stroke-width="8"/><circle class="arc" cx="50" cy="50" r="44" fill="none" stroke="#d4b07a" stroke-width="8" stroke-linecap="round" stroke-dasharray="${C} ${C}"/></svg><b></b><span>Seconds to bet</span>`;
  const arc = el.querySelector(".arc"), num = el.querySelector("b");
  return { el, set(left, total) { arc.setAttribute("stroke-dasharray", `${(C * Math.max(0, left)) / total} ${C}`); num.textContent = Math.max(0, Math.ceil(left / 1000)); el.classList.toggle("low", left <= LAST_MS); } };
}

const oneOf = (l) => l[Math.floor(Math.random() * l.length)];
/** Where a computer player's chips go (lib/rivals.js): the careful ones like even money, the wild ones like a number. */
function cpuBets(p) {
  const out = [], n = 1 + Math.floor(Math.random() * 3);
  for (let i = 0; i < n; i++) {
    const r = Math.random() + (p.skill - .5) * .6, spots = SPOTS.filter((s) => (r > .55 ? s.pays === 1 : r > .3 ? s.pays === 2 : s.pays > 2));
    out.push([oneOf(spots).id, oneOf(r > .55 ? [50, 100, 100] : r > .3 ? [25, 50] : [10, 25])]);
  }
  return out;
}

let filmShown = false; // the intro film plays once per opening of the app

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game), loading = tableReady();
  const film = !filmShown; if (film) warm(HOME_FILM); else themeSong("onemoretime", "riviera"); // the film has the song in it, and nothing else plays before it
  await intro(ui.body, game, {
    rules: ["Pick a chip, then put it on the table: a number, a column, a dozen, red or black, odd or even, high or low. Bet as many spots as you like.", "On phones, drag chips from your stacks onto the table before the dealer calls no more bets. Everyone's chips show on the TV in their colour.", "Numbers pay 35 to 1, columns and dozens 2 to 1, everything else evens. " + FREE],
  });
  if (!life.alive) return;
  await loading;
  if (!life.alive) return;
  lookFelt("roulette"); // the lobby keeps its usual look
  const players = withRivals(gamePlayers());
  if (film) { filmShown = true; if (isParty(players)) phoneWait("Eyes on the TV..."); await playFilm(HOME_FILM, players); if (!life.alive) return; }
  musicStart("riviera");
  await brief(game); if (!life.alive) return;
  const partyMode = isParty(players);
  sitDown(players);
  const history = [];
  let round = 0;
  const bowl = bowlEl();
  const dealer = dealerEl();
  const clock = clockEl();
  const hist = h("div", { class: "rl-hist", "aria-label": "Last numbers" });
  const boardBox = h("div", { class: "rl-board" });
  const acts = h("div", { class: "rl-acts" });
  const seats = h("div", { class: "rl-seats" });
  const room = h("div", { class: "rl-room" + (partyMode ? " party" : "") },
    h("div", { class: "rl-left" }, bowl.el, hist),
    h("div", { class: "rl-right" }, h("div", { class: "rl-top" }, dealer.el, clock.el), boardBox, acts),
    seats);

  let tv = null; // the casino table, on a wide screen

  while (round < ROUNDS && inPlay(players).some((p) => !p.cpu) && life.alive) {
    round++;
    casinoHud(ui, players, round);
    const table = inPlay(players);
    table.forEach((p) => { p.bets = new Map(); p.chip = 25; p.ready = false; });
    const me = partyMode ? null : players[0];
    let win = null;
    // checked every spin, in case the window changed
    if (railOn() && !document.documentElement.classList.contains("lphone")) { if (!tv?.live()) tv = rouletteTable(ui.body, players, { party: partyMode }); tv.open(table, round, ROUNDS); tv.history(history); }
    else { tv = null; hist.replaceChildren(...history.slice(-8).reverse().map((n) => h("span", { class: colour(n) }, n))); ui.body.replaceChildren(room); bowl.idle(); }
    const say = (main, small) => (tv || dealer).say(main, small), tick = (left, total) => (tv ? tv.clock(left, total) : clock.set(left, total)), clockOff = () => (tv ? tv.clockOff() : clock.el.classList.add("off"));
    const chipsOnTable = () => {
      const m = new Map();
      for (const p of table) for (const [id, amt] of p.bets) { if (!m.has(id)) m.set(id, []); m.get(id).push({ c: `var(${p.color})`, amt }); }
      return m;
    };
    const place = (p, id) => {
      if (!SPOT[id] || staked(p) + p.chip > p.score) return false;
      p.bets.set(id, (p.bets.get(id) || 0) + p.chip); sound("chips");
      return true;
    };
    const draw = (onSpot) => {
      if (tv) return tv.draw();
      const focused = document.activeElement?.closest?.(".rl-board") ? document.activeElement.getAttribute("data-id") : null;
      boardBox.replaceChildren(boardEl({ chips: chipsOnTable(), onSpot, win }));
      if (focused) boardBox.querySelector(`[data-id="${focused}"]`)?.focus({ preventScroll: true });
      seats.replaceChildren(...table.map((p) => {
        const bet = staked(p);
        return h("div", { class: "rl-seat" + (p.ready ? " ready" : "") }, badge(p),
          h("span", { class: "rl-line" }, h("b", {}, bet.toLocaleString()), ` bet · ${(p.score - bet).toLocaleString()} left`),
          partyMode ? h("span", { class: "rl-tick" + (p.ready ? "" : " wait"), "aria-label": p.ready ? "Ready" : "Still betting" }, p.ready ? "✓" : "") : null);
      }));
    };

    /** The computer players put their chips down over the first few seconds. Call the result to have the rest down at once. */
    const cpuSeats = () => {
      const todo = table.filter((p) => p.cpu).flatMap((p) => { const l = cpuBets(p); return l.map(([id, amt], i) => ({ p, id, amt, last: i === l.length - 1, timer: 0 })); });
      const down = (x) => { clearTimeout(x.timer); if (x.done) return; x.done = true; if (staked(x.p) + x.amt <= x.p.score) { x.p.bets.set(x.id, (x.p.bets.get(x.id) || 0) + x.amt); sound("chips"); } if (x.last) x.p.ready = true; };
      for (const x of todo) x.timer = setTimeout(() => { if (life.alive && !x.done) { down(x); redraw(); } }, 1500 + Math.random() * 7000 + (x.last ? 2000 : 0));
      return () => todo.forEach(down);
    };
    let redraw = () => draw(null);

    // ---- bets ----
    const flush = cpuSeats();
    say(tv ? "Place your bets!" : "Place your bets", partyMode ? "Drag your chips onto the table on your phone." : "Pick a chip, then tap the table.");
    if (me) {
      await new Promise((res) => {
        let resolve = res, buttons = null;
        if (tv) buttons = tv.solo(me, CHIPS, { onSpot: (id) => { if (place(me, id)) refresh(); }, onClear: () => { me.bets.clear(); refresh(); }, onSpin: () => { if (me.bets.size) resolve(); } });
        const chipRow = h("div", { class: "rl-chips", role: "group", "aria-label": "Chip value" });
        const spin = h("button", { class: "btn tg-btn", disabled: true, onclick: () => resolve() }, "Spin");
        const clear = h("button", { class: "btn tg-btn alt", onclick: () => { me.bets.clear(); refresh(); } }, "Clear bets");
        const paintChips = () => chipRow.replaceChildren(...CHIPS.map((v) => chipEl(v, { sel: v === me.chip, onPick: () => { me.chip = v; paintChips(); } })));
        const refresh = () => { draw((id) => { if (place(me, id)) refresh(); }); spin.disabled = !me.bets.size; buttons?.ready(me.bets.size > 0); };
        redraw = refresh;
        paintChips();
        acts.replaceChildren(chipRow, h("div", { class: "tg-actions" }, clear, spin));
        refresh();
        if (!tv) boardBox.querySelector(".rspot")?.focus({ preventScroll: true });
        // The same countdown and dealer calls as a party game; when the clock runs out the wheel spins anyway.
        clock.el.classList.remove("off");
        const t0 = performance.now();
        const iv = setInterval(() => {
          const left = SOLO_MS - (performance.now() - t0);
          tick(left, SOLO_MS);
          if (left <= LAST_MS) say("Last bets, please!", "Press Spin when you're ready, or the wheel goes anyway.");
          if (left <= 0 || !life.alive) resolve();
        }, 200);
        tick(SOLO_MS, SOLO_MS);
        const done = resolve;
        resolve = () => { clearInterval(iv); clockOff(); done(); };
        window.addEventListener("gamesroom:leave", () => resolve(), { once: true });
      });
    } else {
      draw(null);
      acts.replaceChildren();
      // Each phone sends its bets as they change, so the chips land on the TV's table straight away.
      const onLive = (e) => {
        const { pid, msg } = e.detail;
        const p = table.find((x) => x.id === pid);
        if (!p || !msg || msg.t !== "bets" || p.ready) return;
        const had = staked(p);
        p.bets = new Map();
        for (const [id, amt] of Object.entries(msg.bets || {})) if (SPOT[id] && amt > 0 && staked(p) + amt <= p.score) p.bets.set(id, Math.round(amt));
        if (staked(p) > had) sound("chips");
        draw(null);
      };
      party.room.addEventListener("from", onLive);
      clock.el.classList.remove("off");
      const t0 = performance.now();
      const count = () => {
        const left = BET_MS - (performance.now() - t0);
        tick(left, BET_MS);
        if (left <= LAST_MS && !table.every((p) => p.ready)) say("Last bets, please!", "A few seconds left. Lock your chips in on your phone.");
      };
      count();
      const iv = setInterval(count, 200);
      await Promise.all(table.filter((p) => p.remote).map((p) => collect([p], { kind: "rboard", q: "Place your bets", chips: CHIPS, score: p.score }, { ms: BET_MS, onAnswer: (pid, v) => {
        onLive({ detail: { pid, msg: { t: "bets", bets: v } } }); p.ready = true; draw(null);
      } })));
      clearInterval(iv);
      party.room.removeEventListener("from", onLive);
      clockOff();
    }
    flush(); if (!life.alive) return;
    draw(null);
    say("No more bets!", table.some((p) => p.bets.size) ? "Here goes the ball…" : "Nobody bet this spin. Let's watch anyway.");
    acts.replaceChildren();
    phoneWait("No more bets! Watch the wheel…");
    const n = WHEEL[Math.floor(Math.random() * 37)];
    const hush = sound("roulette"); sound("pocket", { delay: 6.1 });
    await (tv || bowl).spin(n);
    hush();
    if (!life.alive) return;
    history.push(n);
    hist.replaceChildren(...history.slice(-8).reverse().map((x) => h("span", { class: colour(x) }, x)));
    win = n;
    draw(null);
    const wins = new Map();
    for (const p of table) {
      let w = 0;
      for (const [id, amt] of p.bets) w += SPOT[id].hit(n) ? amt * SPOT[id].pays : -amt;
      if (p.bets.size) wins.set(p.id, w);
    }
    if ([...wins.values()].some((w) => w > 0)) sound("rake", { delay: tv ? 2.4 : .4 });
    if (tv) {
      say(callOf(n), "");
      phoneWait(callOf(n));
      await wait(1900); if (!life.alive) return;
      const plain = new Map(wins); settle(table, h("div"), wins); casinoHud(ui, players, round);
      await tv.win(n, plain); if (!life.alive) return;
      await nextOrAuto(tv.next, players, round < ROUNDS ? "Next spin" : "Final scores", 7000);
      if (!life.alive) return;
      continue;
    }
    const name = n === 0 ? "Zero, green" : `${n}, ${colour(n)}`;
    const big = [...wins].filter(([, w]) => w > 0).sort((x, y) => y[1] - x[1])[0];
    dealer.say(`${name}!`, big ? `${table.find((p) => p.id === big[0]).name} collects ${(big[1]).toLocaleString()} chips.` : wins.size ? "The house takes this one." : "");
    const hits = me ? [...me.bets.keys()].filter((id) => SPOT[id].hit(n)).map(spotName) : [];
    const mw = me ? wins.get(me.id) || 0 : 0;
    acts.replaceChildren();
    settle(table, acts, wins, partyMode ? "" : mw > 0 ? `${n} ${colour(n)}! ${hits.join(", ")} won. You're up ${mw.toLocaleString()} chips!` : mw < 0 ? `${n} ${colour(n)}.${hits.length ? ` ${hits.join(", ")} won, but` : ""} You're down ${(-mw).toLocaleString()} chips.` : `${n} ${colour(n)}. You broke even.`);
    casinoHud(ui, players, round);
    seats.replaceChildren();
    await nextOrAuto(acts, players, round < ROUNDS ? "Next spin" : "Final scores", 7000);
  }
  if (!life.alive) return;
  // the winner's film: whoever has the most
  const top = Math.max(...players.map((p) => p.score)), best = players.filter((p) => p.score === top && p.score > 0);
  if (best.length) { if (partyMode) phoneWait("Eyes on the TV. It\u2019s Gaston\u2019s turn."); await playFilm(gastonFilm(best), players); if (!life.alive) return; }
  finish(ui.body, game, players, { lines: casinoLines(players, round), onAgain: () => play(root, game) });
}
export { SPOTS };
