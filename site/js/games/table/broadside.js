// Broadside: hide five sailing ships on a 10x10 sea chart, take turns firing, first to sink the other fleet wins.
// Solo: you against the computer (your fleet shows on your own chart). Party: the first two phones play each other
// (a computer joins if you're alone). Ships are placed and aimed on the phones, so the TV only ever shows shots,
// hits and the ships that have gone down. Sounds: cannon, whistle, splash, explosion, a ship going down, victory.
// Shot effects (cannonball, fire, smoke, spray, sinking, gold calls): lib/bsfx2.js, mock site/_broadside-fx.html.
import { h, lifecycle } from "../../lib/util.js";
import { shell, intro, finish, nextOrAuto } from "../../lib/ui.js";
import { gamePlayers, isParty, phoneWait } from "../../lib/party.js";
import { choose, wait, cpuPlayer } from "../../lib/tablegame.js";
import { badge } from "../../lib/players.js";
import { tableTheme, rail, FLEET, chartSvg, fleetRow, coord, shipSvg } from "../../lib/classic3.js";
import * as fx from "../../lib/bsfx2.js";
import { sfx } from "../../lib/sfx-classic.js";
import { lobbyWithSave, saver } from "../../lib/save.js";

const N = 10, PAD = 26; // PAD = chartSvg label pad
/** A ship's cells from its first square and direction, or null if it doesn't fit. */
export function cellsOf(start, len, vert) {
  const r = Math.floor(start / N), c = start % N;
  if (vert ? r + len > N : c + len > N) return null;
  return Array.from({ length: len }, (_, k) => (vert ? start + k * N : start + k));
}
/** Is a layout legal? layout: [[start, vert], ...] in FLEET order. Ships may not touch end to end or overlap. */
export function validLayout(layout) {
  if (!Array.isArray(layout) || layout.length !== FLEET.length) return false;
  const used = new Set();
  for (let i = 0; i < FLEET.length; i++) {
    const [st, v] = layout[i] || [];
    if (!Number.isInteger(st) || st < 0 || st >= N * N) return false;
    const cells = cellsOf(st, FLEET[i][1], !!v);
    if (!cells || cells.some((x) => used.has(x))) return false;
    cells.forEach((x) => used.add(x));
  }
  return true;
}
export function randomLayout() {
  for (;;) {
    const out = [], used = new Set();
    let ok = true;
    for (const [, len] of FLEET) {
      let placed = false;
      for (let t = 0; t < 200 && !placed; t++) {
        const v = Math.random() < 0.5, st = Math.floor(Math.random() * N * N), cells = cellsOf(st, len, v);
        // keep a one-square gap round each ship so fleets don't clump
        if (!cells || cells.some((x) => [x, x - 1, x + 1, x - N, x + N].some((y) => used.has(y) && Math.abs((y % N) - (x % N)) <= 1))) continue;
        cells.forEach((x) => used.add(x)); out.push([st, v ? 1 : 0]); placed = true;
      }
      if (!placed) { ok = false; break; }
    }
    if (ok) return out;
  }
}
const fleetFrom = (layout) => layout.map(([st, v], i) => ({ name: FLEET[i][0], len: FLEET[i][1], vert: !!v, cells: cellsOf(st, FLEET[i][1], !!v), hits: 0 }));

/** The computer's aim: finish off a wounded ship along its line, otherwise hunt on a checkerboard. */
export function cpuAim(shots, ships) {
  const free = (i) => i >= 0 && i < N * N && !shots.has(i);
  const wounded = [...shots.entries()].filter(([i, k]) => k === "h" && !ships.some((s) => s.sunk && s.cells.includes(i))).map(([i]) => i);
  if (wounded.length) {
    const opts = [];
    for (const i of wounded) {
      const r = Math.floor(i / N), c = i % N;
      const line = wounded.filter((j) => j !== i && (Math.floor(j / N) === r || j % N === c));
      const dirs = line.length ? (Math.floor(line[0] / N) === r ? [[0, -1], [0, 1]] : [[-1, 0], [1, 0]]) : [[0, -1], [0, 1], [-1, 0], [1, 0]];
      for (const [dr, dc] of dirs) {
        let rr = r + dr, cc = c + dc;
        while (rr >= 0 && rr < N && cc >= 0 && cc < N && shots.get(rr * N + cc) === "h") { rr += dr; cc += dc; }
        if (rr >= 0 && rr < N && cc >= 0 && cc < N && free(rr * N + cc)) opts.push({ i: rr * N + cc, w: line.length ? 3 : 1 });
      }
    }
    if (opts.length) { const best = Math.max(...opts.map((o) => o.w)); const pool = opts.filter((o) => o.w === best); return pool[Math.floor(Math.random() * pool.length)].i; }
  }
  const all = [...Array(N * N).keys()].filter(free);
  const even = all.filter((i) => (Math.floor(i / N) + i) % 2 === 0);
  const pool = even.length ? even : all;
  return pool[Math.floor(Math.random() * pool.length)];
}

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  tableTheme("navy");
  const saved = await lobbyWithSave(ui.body, game, {
    rules: ["Hide your five ships on the sea chart: a Galleon, a Frigate, a Brig, a Schooner and a Sloop.", "Take turns firing at a square on the other fleet's chart. White is a miss, red is a hit.", "Hit every square of a ship to sink it. Sink the whole fleet to win."],
  });
  if (!life.alive) return;
  const humans = gamePlayers();
  const party = isParty(humans);
  const A = humans[0], B = humans[1] || cpuPlayer(0, "The Computer");
  const players = [A, B];
  players.forEach((p) => { p.score = 0; p.shots = new Map(); p.fleet = null; });
  for (const p of humans.slice(2)) if (p.remote) phoneWait(`${A.name} and ${B.name} are at sea. Watch the TV!`, p.id);
  const opp = (p) => (p === A ? B : A);
  const poss = (p) => (p.name === "You" ? "Your" : p.name + "'s");
  const showOwn = (p) => !party && !p.cpu; // solo: your own ships show on your chart

  const R = rail();
  const boards = h("div", { class: "bs-boards" });
  const acts = h("div", { class: "tg-actbar bs-acts" });
  ui.body.replaceChildren(h("div", { class: "bs-wrap" }, boards, acts), R.el);

  /* ---------- placing the fleets ---------- */
  // solo games save after every shot (lib/save.js); a resumed game skips straight to the battle
  const store = saver(game, !party);
  if (saved) players.forEach((p, k) => { const q = saved.players[k]; p.fleet = q.fleet.map((x) => ({ ...x, sunk: x.sunk || x.hits >= x.len })); p.shots = new Map(q.shots); p.score = q.score; p.streak = q.streak; });
  if (!saved) R.set("PLACE YOUR SHIPS", "", "");
  const jobs = saved ? [] : players.map(async (p) => {
    if (p.cpu) { p.fleet = fleetFrom(randomLayout()); return; }
    if (p.remote) {
      const start = randomLayout();
      const r = await choose([p], acts, { q: "Place your fleet", buttons: [{ id: "auto", label: "Place them for me" }],
        phone: () => ({ look: "bsfleet", layout: start, fleet: FLEET }) });
      let lay = null;
      try { lay = JSON.parse(r.get(p.id)); } catch {}
      p.fleet = fleetFrom(validLayout(lay) ? lay : start);
      return;
    }
    // On the TV: shuffle until you like it, then sail.
    let lay = randomLayout();
    for (;;) {
      drawPlace(p, lay);
      const r = await choose([p], acts, { buttons: [{ id: "go", label: "Ready, set sail" }, { id: "shuffle", label: "Shuffle ships", style: "alt" }] });
      if (!life.alive) return;
      if (r.get(p.id) !== "shuffle") break;
      lay = randomLayout();
    }
    p.fleet = fleetFrom(lay);
  });
  function drawPlace(p, lay) {
    const f = fleetFrom(lay);
    const c = chartSvg(chartCell(), { ships: f.map((s) => ({ ...s, style: { fill: "rgba(246,220,156,.22)" } })) });
    const box = h("div", { class: "bs-side" }, h("div", { class: "bs-head" }, badge(p), h("span", { class: "bs-afloat" }, "YOUR FLEET")), h("div", { class: "bs-chart" }));
    box.lastChild.innerHTML = c.svg;
    boards.replaceChildren(box);
  }
  if (party && !saved) boards.replaceChildren(h("p", { class: "question center bs-waitq" }, "Captains, place your ships on your phones."));
  await Promise.all(jobs);
  if (!life.alive) return;

  /* ---------- battle ---------- */
  const afloat = (p) => p.fleet.filter((s) => !s.sunk).length;
  function chartCell() { return Math.max(26, Math.min(Math.floor(window.innerHeight * 0.047), Math.floor(window.innerWidth * 0.03))); }
  function draw(shooter, aim, pick) {
    const s = chartCell();
    boards.replaceChildren(...players.map((p) => {
      const target = shooter && opp(shooter) === p; // this chart is being fired at
      const ships = p.fleet.filter((x) => !x.sinking && (x.sunk || showOwn(p))).map((x) => ({ ...x, style: x.sunk ? null : { fill: "rgba(246,220,156,.16)" } }));
      const c = chartSvg(s, { marks: opp(p).shots, ships, cross: target ? aim : null });
      const chart = h("div", { class: "bs-chart" + (target ? " target" : "") });
      chart.innerHTML = c.svg;
      if (target && pick) {
        const grid = h("div", { class: "bs-grid", role: "grid", "aria-label": `${p.name}'s waters`, style: { left: c.pad + "px", top: c.pad + "px", width: s * 10 + "px", height: s * 10 + "px" } },
          [...Array(100).keys()].map((i) => opp(p).shots.has(i) ? h("span") : h("button", { type: "button", class: "bs-cell", "data-i": i, "aria-label": coord(i), onclick: () => pick(i),
            onfocus: () => { chart.querySelector(".c3-cross")?.remove(); } })));
        grid.addEventListener("keydown", (e) => {
          const cur = Number(document.activeElement?.dataset?.i); if (Number.isNaN(cur)) return;
          const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -10, ArrowDown: 10 }[e.key]; if (!d) return;
          e.preventDefault();
          for (let j = cur + d, k = 0; j >= 0 && j < 100 && k < 10; j += d, k++) { if (Math.abs(d) === 1 && Math.floor(j / 10) !== Math.floor(cur / 10)) break; const b = grid.querySelector(`[data-i="${j}"]`); if (b) { b.focus(); return; } }
        });
        chart.append(grid);
      }
      return h("div", { class: "bs-side" + (target ? " aimed" : "") },
        h("div", { class: "bs-head" + (shooter && shooter !== p && !target ? "" : "") }, badge(p), h("span", { class: "bs-afloat" }, `${afloat(p)} SHIP${afloat(p) === 1 ? "" : "S"} AFLOAT`)),
        fleetRow(p.fleet.map((x, i) => (x.sunk ? i : -1)).filter((i) => i >= 0)),
        chart, h("div", { class: "bs-print" }, target && shooter ? `${poss(p)} waters · ${shooter.name} aiming` : `${poss(p)} waters`));
    }));
    if (pick) boards.querySelector(".bs-cell")?.focus({ preventScroll: true });
  }

  let turn = saved ? saved.turn : 0, shotNo = saved ? saved.shotNo : 0, winner = null;
  const saveNow = () => store.save({ turn, shotNo, players: players.map((p) => ({ fleet: p.fleet.map(({ sinking, ...x }) => x), shots: [...p.shots], score: p.score, streak: p.streak || 0 })) });
  while (life.alive && !winner) {
    saveNow();
    const p = players[turn % 2], t = opp(p);
    shotNo++;
    R.set(`SHOT ${shotNo}`, `${p.name.toUpperCase()} TO FIRE`, "");
    acts.replaceChildren();
    let i;
    if (p.cpu) { draw(p, null); await wait(700); i = cpuAim(p.shots, t.fleet); }
    else if (p.remote) {
      draw(p, null);
      if (party) phoneWait(`${p.name} is taking aim…`, t.remote ? t.id : "*");
      const r = await choose([p], acts, { q: `Fire at ${t.name}'s fleet`, buttons: [{ id: "auto", label: "Fire anywhere" }],
        phone: () => ({ look: "bsfire", shots: [...p.shots], sunk: t.fleet.filter((x) => x.sunk).map((x) => [x.cells[0], x.len, x.vert ? 1 : 0]),
          mine: p.fleet.map((x) => [x.cells[0], x.len, x.vert ? 1 : 0, x.sunk ? 1 : 0]), hitsOnMe: [...t.shots], foe: t.name }) });
      i = Number(r.get(p.id));
      if (!Number.isInteger(i) || i < 0 || i >= 100 || p.shots.has(i)) i = cpuAim(p.shots, t.fleet);
    } else {
      i = await new Promise((resolve) => { draw(p, null, resolve); window.addEventListener("gamesroom:leave", () => resolve(null), { once: true }); });
    }
    if (!life.alive || i == null) return;
    // fire! (Kevin 2026-12-06: realistic effects, lib/bsfx2.js) The cannon fires from the shooter's chart with a cloud
    // of gunsmoke, the ball arcs across the table while the camera pushes in on the target square, then a fireball
    // and black smoke rise out of a hit, or a water plume out of a miss. A sinking burns along the hull and goes under.
    R.set(null, `${p.name === "You" ? "YOU FIRE" : p.name.toUpperCase() + " FIRES"} AT ${coord(i)}`, null);
    acts.replaceChildren();
    draw(null, i);
    const sideOf = (x) => boards.querySelectorAll(".bs-side")[players.indexOf(x)], chartOf = (x) => sideOf(x)?.querySelector(".bs-chart");
    sideOf(t)?.classList.add("aimed");
    const s = chartCell(), here = fx.cellPage(chartOf(t), i, s, PAD);
    const fromBox = chartOf(p).getBoundingClientRect(), right = fromBox.left < chartOf(t).getBoundingClientRect().left;
    const origin = (() => { const b = sideOf(t).getBoundingClientRect(); return `${here.x - b.left}px ${here.y - b.top}px`; })();
    fx.pushIn(sideOf(t), here, true);
    sfx("cannon"); setTimeout(() => life.alive && sfx("incoming"), 650);
    await fx.fire({ x: right ? fromBox.right - 6 : fromBox.left + 6, y: fromBox.top + fromBox.height * .55 }, fx.cellPage(chartOf(t), i, s, PAD), s, 1500);
    if (!life.alive) return;
    const ship = t.fleet.find((x) => x.cells.includes(i));
    p.shots.set(i, ship ? "h" : "m");
    const sunkNow = !!ship && ship.hits + 1 === ship.len;
    const at = fx.cellPage(chartOf(t), i, s, PAD);
    let msg;
    if (ship) {
      ship.hits++; p.score += 10; p.streak = (p.streak || 0) + 1;
      fx.hit(at.x, at.y, at.s, "column"); fx.shake(boards, sunkNow ? 2 : 1.2);
      if (sunkNow) { p.score += 50; msg = `SANK THE ${ship.name.toUpperCase()}!`; sfx("sunk"); } else { msg = "HIT!"; sfx("hit"); }
    } else { p.streak = 0; msg = "MISS"; sfx("splash"); fx.miss(at.x, at.y, at.s, "column"); }
    await wait(ship ? 200 : 350);
    R.set(null, msg, null);
    draw(null, null); // marks go down under the smoke; keep the camera pushed in on the new chart
    const keep = () => { const el = sideOf(t); if (el) { el.style.transformOrigin = origin; el.style.transform = "scale(1.12)"; } return el; };
    keep();
    if (sunkNow) {
      // the hull shows, catches fire along its length, lists and slips under; then the sunk outline stays as before
      await wait(450);
      ship.sinking = true; draw(null, null); keep();
      const ch = chartOf(t), r0 = Math.floor(ship.cells[0] / 10), c0 = ship.cells[0] % 10, w = ship.vert ? s : s * ship.len, hh = ship.vert ? s * ship.len : s;
      const hull = h("div", { class: "bs-hull", style: { left: PAD + c0 * s + "px", top: PAD + r0 * s + "px", width: w + "px", height: hh + "px" } });
      hull.innerHTML = `<svg width="${w}" height="${hh}" style="overflow:visible">${shipSvg(ship.len, s, { vert: ship.vert, stroke: "#c9a46a", fill: "rgba(30,18,10,.85)" })}</svg>`;
      ch?.append(hull);
      fx.burn(ship.cells.map((ci) => fx.cellPage(ch, ci, s, PAD)), at.s, "column");
      hull.animate([{ opacity: 1, transform: "rotate(0deg) scale(1)", filter: "brightness(1)" }, { opacity: 1, transform: `rotate(${ship.vert ? -4 : 4}deg) scale(.97)`, filter: "brightness(.6)", offset: .45 },
        { opacity: 0, transform: `rotate(${ship.vert ? -9 : 9}deg) scale(.86)`, filter: "brightness(.3)" }], { duration: 2600, delay: 400, easing: "cubic-bezier(.5,0,.8,.6)", fill: "forwards" });
      setTimeout(() => life.alive && fx.call(boards, `${ship.name} sunk!`, { sub: `${afloat(t) - 1 > 0 ? `${afloat(t) - 1} ship${afloat(t) - 1 === 1 ? "" : "s"} left` : "the fleet is gone"}`, kind: "sunk", ms: 2200 }), 900);
      await wait(3400);
      ship.sunk = true; ship.sinking = false;
      draw(null, null); keep();
    } else if (ship && p.streak >= 2) {
      await wait(350);
      fx.call(boards, p.streak === 2 ? "Two in a row" : p.streak === 3 ? "Three in a row" : `${p.streak} in a row`, { sub: p.name === "You" ? "" : p.name, ms: 1400 });
      await wait(1700);
    } else await wait(ship ? 1500 : 1200);
    if (!life.alive) return;
    const back = keep(); if (back) { back.style.transform = ""; await fx.pushIn(back, here, false); back.getAnimations().forEach((a) => a.cancel()); }
    if (!afloat(t)) winner = p;
    turn++;
  }
  if (!life.alive) return;
  store.done();
  winner.score += 500 + 50 * afloat(winner);
  sfx("fleetWin");
  R.set("", `${winner.name.toUpperCase()} WINS THE BATTLE`, "");
  draw(null, null);
  players.forEach((p) => p.fleet.forEach((x) => (x.sunk = x.sunk || false)));
  // reveal the winner's remaining ships too
  boards.querySelectorAll(".bs-side").forEach((el) => el.classList.remove("aimed"));
  const mine = party ? (winner.cpu ? "" : "good") : winner === A ? "good" : "bad";
  acts.replaceChildren(h("div", { class: "feedback tg-verdict " + mine }, `${winner.name} sank the whole fleet in ${shotNo} shots!`));
  phoneWait(`${winner.name} wins!`);
  await nextOrAuto(acts, humans, "Final scores", 6000);
  finish(ui.body, game, humans.slice(0, 2), { lines: [`${winner.name} wins${winner.cpu ? " (computer)" : ""} with ${afloat(winner)} ship${afloat(winner) === 1 ? "" : "s"} still afloat.`, "10 points a hit, 50 a sinking, 500 for the win plus 50 for every ship left."], onAgain: () => play(root, game) });
}
