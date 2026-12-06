// Broadside: hide five sailing ships on a 10x10 sea chart, take turns firing, first to sink the other fleet wins.
// Solo: you against the computer (your fleet shows on your own chart). Party: the first two phones play each other
// (a computer joins if you're alone). Ships are placed and aimed on the phones, so the TV only ever shows shots,
// hits and the ships that have gone down. Sounds: cannon, whistle, splash, explosion, a ship going down, victory.
import { h, lifecycle } from "../../lib/util.js";
import { shell, intro, finish, nextOrAuto } from "../../lib/ui.js";
import { gamePlayers, isParty, phoneWait } from "../../lib/party.js";
import { choose, wait, cpuPlayer } from "../../lib/tablegame.js";
import { badge } from "../../lib/players.js";
import { tableTheme, rail, FLEET, chartSvg, fleetRow, coord } from "../../lib/classic3.js";
import { sfx } from "../../lib/sfx-classic.js";

const N = 10;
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
  await intro(ui.body, game, {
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
  R.set("PLACE YOUR SHIPS", "", "");
  const jobs = players.map(async (p) => {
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
  if (party) boards.replaceChildren(h("p", { class: "question center bs-waitq" }, "Captains, place your ships on your phones."));
  await Promise.all(jobs);
  if (!life.alive) return;

  /* ---------- battle ---------- */
  const afloat = (p) => p.fleet.filter((s) => !s.sunk).length;
  function chartCell() { return Math.max(26, Math.min(Math.floor(window.innerHeight * 0.047), Math.floor(window.innerWidth * 0.03))); }
  function draw(shooter, aim, pick) {
    const s = chartCell();
    boards.replaceChildren(...players.map((p) => {
      const target = shooter && opp(shooter) === p; // this chart is being fired at
      const ships = p.fleet.filter((x) => x.sunk || showOwn(p)).map((x) => ({ ...x, style: x.sunk ? null : { fill: "rgba(246,220,156,.16)" } }));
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

  let turn = 0, shotNo = 0, winner = null;
  while (life.alive && !winner) {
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
    // fire!
    R.set(null, `${p.name.toUpperCase()} FIRES AT ${coord(i)}`, null);
    draw(null, i);
    boards.querySelectorAll(".bs-side")[players.indexOf(t)]?.classList.add("aimed");
    sfx("cannon"); await wait(650); sfx("incoming"); await wait(950);
    const ship = t.fleet.find((x) => x.cells.includes(i));
    p.shots.set(i, ship ? "h" : "m");
    let msg;
    if (ship) {
      ship.hits++; p.score += 10;
      if (ship.hits === ship.len) { ship.sunk = true; p.score += 50; msg = `SANK THE ${ship.name.toUpperCase()}!`; sfx("sunk"); }
      else { msg = "HIT!"; sfx("hit"); }
    } else { msg = "MISS"; sfx("splash"); }
    R.set(null, msg, null);
    draw(null, null);
    const side = boards.querySelectorAll(".bs-side")[players.indexOf(t)];
    side?.classList.add(ship ? "shake" : "ripple");
    if (!afloat(t)) winner = p;
    await wait(ship && ship.sunk ? 2200 : ship ? 1400 : 1000);
    turn++;
  }
  if (!life.alive) return;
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
