// Broadside (Kevin 2026-12-24): hide five ships on the sea, take turns firing, first to sink the other fleet wins. Everybody picks one of
// eight captains first and is that captain for the whole battle (Kevin 2026-12-25, data/bscaptains.js).
// One map on the captain's table shows the waters being fired at; the weather turns as ships go down; the captains joke all the way
// through (data/broadsidelines.js). Three hits in a row loads a special shot: a broadside, a spyglass or a chain shot.
// On your own you press Play and meet three captains from other homes on the big sea (bigsea.js, lib/homes.js, Kevin 2026-12-29); a duel saved before
// that can still be finished. Two phones play each other, three to eight share the big sea too. They place and aim on their phones, so the TV
// never shows where a ship is hiding. The stage, films and captains: lib/bstage.js. Fire and smoke: lib/bsfx2.js.
import { ordersPage } from "../../lib/bsorders.js";
import { h, lifecycle } from "../../lib/util.js";
import { shell, finish } from "../../lib/ui.js";
import { earn } from "../../lib/trophies.js";
import { gamePlayers, isParty, phoneWait, phoneTell } from "../../lib/party.js";
import { choose, wait, cpuPlayer } from "../../lib/tablegame.js";
import { rail, FLEET, coord } from "../../lib/classic3.js";
import { lookFelt } from "../../lib/looks.js";
import { stage } from "../../lib/bstage.js";
import * as fx from "../../lib/bsfx2.js";
import { sfx } from "../../lib/sfx-classic.js";
import { play as sound, loop } from "../../lib/fx.js";
import { musicStart } from "../../lib/music.js";
import { curtainsOpen } from "../../lib/curtain.js";
import { lobbyWithSave, saver } from "../../lib/save.js";
import { bigSea } from "./bigsea.js";
import { CAPTAIN, spare } from "../../data/bscaptains.js";
import { seatFinder } from "../../lib/homes.js";

const RULES = 1; // change this whenever the way the big sea is worked out changes (lib/homes.js)

const N = 10;
/** A ship's cells from its first square and direction, or null if it doesn't fit. */
export function cellsOf(start, len, vert) {
  const r = Math.floor(start / N), c = start % N;
  if (vert ? r + len > N : c + len > N) return null;
  return Array.from({ length: len }, (_, k) => (vert ? start + k * N : start + k));
}
/** Is a layout legal? layout: [[start, vert], ...] in fleet order. One player's ships may not overlap. */
export function validLayout(layout, fleet = FLEET) {
  if (!Array.isArray(layout) || layout.length !== fleet.length) return false;
  const used = new Set();
  for (let i = 0; i < fleet.length; i++) {
    const [st, v] = layout[i] || [];
    if (!Number.isInteger(st) || st < 0 || st >= N * N) return false;
    const cells = cellsOf(st, fleet[i][1], !!v);
    if (!cells || cells.some((x) => used.has(x))) return false;
    cells.forEach((x) => used.add(x));
  }
  return true;
}
export function randomLayout(fleet = FLEET) {
  for (;;) {
    const out = [], used = new Set();
    let ok = true;
    for (const [, len] of fleet) {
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
export const fleetFrom = (layout, fleet = FLEET) => layout.map(([st, v], i) => ({ name: fleet[i][0], len: fleet[i][1], vert: !!v, cells: cellsOf(st, fleet[i][1], !!v), hits: 0 }));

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


/** The squares a shot at i covers. b = broadside (four in a row), c = chain shot (two by two), s = spyglass (three by three). */
export function areaOf(i, kind) {
  const r = Math.floor(i / N), c = i % N, box = (r0, c0, hh, w) => Array.from({ length: hh * w }, (_, k) => (r0 + Math.floor(k / w)) * N + c0 + (k % w));
  if (kind === "b") return box(r, Math.max(0, Math.min(6, c - 1)), 1, 4);
  if (kind === "c") return box(Math.min(8, r), Math.min(8, c), 2, 2);
  if (kind === "s") return box(Math.max(0, Math.min(7, r - 1)), Math.max(0, Math.min(7, c - 1)), 3, 3);
  return [i];
}
export const SPECIALS = { b: ["Broadside", "Four squares in a row"], c: ["Chain shot", "A block of four squares"], s: ["Spyglass", "Peek at nine squares, then fire"] };

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  lookFelt("sea");
  const S = stage(); // starts fetching the films while the lobby is up
  S.el.hidden = true;
  const seat = seatFinder(game, RULES), saved = await lobbyWithSave(ui.body, game, {
    find: seat.find,
    rules: ["Choose your captain, then hide your five ships on the map: a Galleon, a Frigate, a Brig, a Schooner and a Sloop.", "Take turns firing at a square in the other captain's waters. Hit every square of a ship to sink it.", "Three hits in a row loads a special shot: a broadside, a spyglass or a chain shot.", "Sink the whole fleet to win.", "Three to eight players share one big sea: everybody aims at once, all the guns fire together, and the last captain afloat wins.", "On your own? Press Play and we find three captains to fight."],
  });
  if (!life.alive) return S.off();
  const music = musicStart("broadside");
  const net = seat.sit(gamePlayers), humans = net.players;
  const party = isParty(humans);
  const A = humans[0], B = humans[1] || cpuPlayer(0, humans, { icon: saved?.rival });
  const many = humans.length > 2, players = many ? humans.slice(0, 8) : [A, B];
  players.forEach((p, k) => { p.score = 0; p.shots = new Map(); p.fleet = null; p.streak = 0; p.special = false; p.seen = []; p.side = many ? `s${k}` : k ? "n" : "p"; });
  const opp = (p) => (p === A ? B : A), you = (p) => p.name === "You", poss = (p) => (you(p) ? "Your" : `${p.name}\u2019s`), who = (p) => ({ name: p.name, rival: opp(p).name, foe: opp(p).cap });
  const showOwn = (p) => !party && !p.cpu; // solo: your own ships show when the other captain is firing at them
  const afloat = (p) => p.fleet.filter((s) => !s.sunk).length;

  const R = rail();
  ui.body.replaceChildren(S.el, R.el); S.begin();
  document.body.dataset.felt = "lk-seaplay";
  const end = () => S.off();
  addEventListener("gamesroom:leave", end, { once: true }); addEventListener("hashchange", end, { once: true });
  const caps = (live) => S.capsules(players.map((p) => ({ p, side: p.side, loaded: p.special, ships: p.fleet || FLEET.map(([, len]) => ({ len })) })), live);
  const inkLine = (t, side) => { S.ink.className = `b2-ink ${side ? S.cls(side) : ""}`; S.ink.textContent = t; };

  /* ---------- the opening ---------- */
  await curtainsOpen(); if (!life.alive) return;
  // solo games save after every shot (lib/save.js); a resumed game skips straight to the battle
  const store = saver(game, !party);
  if (saved) players.forEach((p, k) => { const q = saved.players[k]; p.fleet = q.fleet.map((x) => ({ ...x, sunk: x.sunk || x.hits >= x.len })); p.shots = new Map(q.shots); p.score = q.score; p.streak = q.streak || 0; p.special = !!q.special; p.seen = q.seen || []; });
  if (saved) players.forEach((p, k) => { p.cap = saved.players[k].cap || ["dregs", "wigglesworth"][k]; });
  else { await net.brief(game, { page: ordersPage }); if (!life.alive) return; await pickCaptains(); if (!life.alive) return; }
  S.cast(Object.fromEntries(players.map((p, k) => [p.side, { id: p.cap, right: k % 2 === 1 }])));
  if (!many) caps(null);
  if (!saved) {
    R.set("NEW BATTLE", many ? "EVERY CAPTAIN FOR THEMSELVES" : `${A.name} VS ${B.name}`.toUpperCase(), "");
    players.forEach((p) => p.remote && phoneWait(many ? "Every captain for themselves. Watch the TV!" : `${CAPTAIN[A.cap].crew} against ${CAPTAIN[B.cap].crew.replace("The", "the")}. Watch the TV!`, p.id));
    await S.arrive("wide-sun", 1500);
    if (!life.alive) return;
    await S.theme(many ? S.allTitle("Every captain for themselves!", "Last one afloat gets the treasure") : S.versusTitle("p", "n", A.name, B.name));
    if (!life.alive) return;
  }
  if (many) return bigSea({ life, ui, game, S, R, players, music, net, again: () => play(root, game) });

  /** Everybody picks a captain. One of each: with phones, the first to press gets them. */
  async function pickCaptains() {
    const P = S.picker("Choose your captain", party ? "Pick on your phone. One of each, first in gets them." : net.me?.remote ? "Pick on your phone" : matchMedia("(pointer: coarse)").matches ? "Tap one to meet them, tap again to sail" : "Then sail with them for the whole battle"), gone = {}, stop = () => P.stop();
    addEventListener("gamesroom:leave", stop, { once: true }); addEventListener("hashchange", stop, { once: true });
    R.set("NEW BATTLE", "CHOOSE YOUR CAPTAIN", "");
    if (net.on) { // everybody chooses at the same time; when two want the same one, the first seat at the table gets them
      const me = net.me, late = new Promise((r) => { const t = setInterval(() => { if (!life.alive || --left <= 0) { clearInterval(t); r(null); } else if (left <= 10 && !mine) P.say("Choose your captain", `${left} second${left === 1 ? "" : "s"} left`); }, 1000); }); let left = 30, mine = null;
      if (me.remote) P.show(spare([]), false);
      mine = me.remote ? (await choose([me], null, { until: () => late, q: "Choose your captain", buttons: [{ id: "auto", label: "Surprise me" }], phone: () => ({ look: "bscap", taken: {}, beaten: "" }) })).get(me.id) : await Promise.race([P.pick(), late]);
      if (!life.alive) return; if (CAPTAIN[mine]) { sound("join"); P.show(mine); } mine ||= "any"; P.say(CAPTAIN[mine]?.name || "Choose your captain", "Waiting for the other captains");
      const { vals } = await net.step("captain", mine, 45_000); if (!life.alive) return;
      for (const p of players) if (CAPTAIN[vals[p.seat]] && !gone[vals[p.seat]]) { p.cap = vals[p.seat]; gone[p.cap] = p.name; }
      net.luck("captains", () => players.forEach((p) => { if (!p.cap) { p.cap = spare(Object.keys(gone)); gone[p.cap] = p.name; } }));
      players.forEach((p) => P.take(p.cap, p.name)); P.show(me.cap, me.cap !== mine); P.say(`You are ${CAPTAIN[me.cap].name}`, CAPTAIN[mine] && me.cap !== mine ? `${gone[mine]} got to ${CAPTAIN[mine].name} first` : "Every captain has a ship"); if (me.remote) phoneWait(`${CAPTAIN[me.cap].name} is all yours. Watch the TV!`, me.id); await S.hold(3000);
    } else if (!party) {
      A.cap = await P.pick(); if (!life.alive) return; P.take(A.cap, A.name); sound("join"); await S.hold(500);
      B.cap = spare([A.cap]); P.show(B.cap); P.take(B.cap, B.name); P.say(CAPTAIN[B.cap].name, `${B.name} will sail with ${CAPTAIN[B.cap].crew.replace("The", "the")}`); await S.hold(3200);
    } else {
      P.show(spare([]), false);
      await Promise.all(players.map(async (p) => {
        for (let beaten = ""; !p.cap && life.alive;) {
          const got = (await choose([p], null, { q: "Choose your captain", buttons: [{ id: "auto", label: "Surprise me" }], phone: () => ({ look: "bscap", taken: { ...gone }, beaten }) })).get(p.id);
          const id = CAPTAIN[got] ? got : spare(Object.keys(gone)); if (gone[id]) { beaten = id; continue; }
          gone[id] = p.name; p.cap = id; if (!life.alive) return;
          P.take(id, p.name); P.show(id); players.forEach((q) => q !== p && !q.cap && q.remote && phoneTell(q.id, { t: "bscaps", taken: gone }));
          p.remote && phoneWait(`${CAPTAIN[id].name} is all yours. Watch the TV!`, p.id);
        }
      }));
      if (life.alive) await S.hold(2600);
    }
    removeEventListener("gamesroom:leave", stop); removeEventListener("hashchange", stop);
    if (life.alive) await P.close();
  }

  /* ---------- placing the fleets ---------- */
  if (!saved) { R.set("", party ? "PLACE YOUR SHIPS" : "WHERE WILL YOU HIDE THE FLEET?", ""); inkLine(""); }
  const jobs = saved ? [] : players.map(async (p) => {
    if (p.cpu) { p.fleet = fleetFrom(randomLayout()); return; }
    if (p.remote) {
      const start = randomLayout();
      const r = await choose([p], null, { q: "Place your fleet", buttons: [{ id: "auto", label: "Place them for me" }],
        phone: () => ({ look: "bsfleet", side: p.cap, layout: start, fleet: FLEET }) });
      let lay = null;
      try { lay = JSON.parse(r.get(p.id)); } catch { /* the phone left: use the first layout */ }
      p.fleet = fleetFrom(validLayout(lay) ? lay : start);
      if (life.alive) { sfx("splash"); S.title(waitingFor()); }
      return;
    }
    // On the TV: shuffle until you like it, then sail.
    let lay = randomLayout();
    for (;;) {
      S.show({ ships: fleetFrom(lay).map((s) => ({ ...s, side: p.cap })), marks: new Map(), seen: [] });
      const r = await choose([p], S.acts, { buttons: [{ id: "go", label: "Ready, set sail" }, { id: "shuffle", label: "Shuffle ships", style: "alt" }] });
      if (!life.alive) return;
      if (r.get(p.id) !== "shuffle") break;
      sound("shuffletiles"); lay = randomLayout();
    }
    p.fleet = fleetFrom(lay);
  });
  const waitingFor = () => { const slow = players.filter((p) => !p.fleet); return h("div", { class: "b2-note" }, slow.length ? (slow.length > 1 ? "Captains, hide your ships on your phones" : `Waiting for ${slow[0].name} to hide the fleet`) : "All hands on deck!"); };
  if (party && !saved) S.title(waitingFor());
  await Promise.all(jobs);
  if (!life.alive) return;
  S.untitle();
  /* ---------- battle ---------- */
  const gone = () => players.reduce((n, p) => n + p.fleet.filter((s) => s.sunk).length, 0), skyNow = () => (gone() >= 5 ? 2 : gone() >= 2 ? 1 : 0);
  /** What lies on the map while p fires: their shots in the other captain's waters. */
  const waters = (p) => { const t = opp(p); return { marks: p.shots, seen: p.seen, quiet: new Set(t.fleet.filter((s) => s.sunk).flatMap((s) => s.cells)),
    ships: t.fleet.filter((s) => s.sunk || s.sink || showOwn(t)).map((s) => Object.assign(s, { side: t.cap, wreck: !!s.sunk, alpha: s.sunk ? .8 : 1 })) }; };
  let turn = saved ? saved.turn : 0, shotNo = saved ? saved.shotNo : 0, winner = null, lastSay = 0, lastFly = shotNo - 9, rode = 0, sinks = 0, seaOf = null, stormy = null;
  if (saved) S.more();
  void S.scenery(...(saved ? [] : ["start"]), "won", "lost", "storm", "last"); let stormDue = false;
  S.weather(skyNow());
  const saveNow = () => store.save({ rival: B.icon, turn, shotNo, players: players.map((p) => ({ fleet: p.fleet.map(({ sink, side, wreck, alpha, ...x }) => x), shots: [...p.shots], score: p.score, streak: p.streak, special: p.special, seen: p.seen, cap: p.cap })) });
  const free = (p) => (i) => !p.shots.has(i);
  saveNow();
  if (!saved) { // each captain has a word before the first shot
    players.forEach((p) => p.remote && phoneWait("Battle stations! Watch the TV.", p.id));
    const [one, two] = Math.random() < .5 ? [A, B] : [B, A]; // the first in a painted scene, the other from the corner of the map
    R.set("", "THE FLEETS ARE READY", ""); if (!(await S.cutscene("start", one.side, two.side, "The fleets are ready"))) { if (!life.alive) return; R.set("", `${poss(one)} captain`.toUpperCase(), ""); await S.say(one.side, "Before the battle", who(one)); } if (!life.alive) return;
    R.set("", `${poss(two)} captain`.toUpperCase(), ""); await S.say(two.side, "Before the battle", who(two)); if (!life.alive) return;
  }

  /** Where p fires next: { i, kind }. kind "" is an ordinary shot. */
  async function aimFor(p, t) {
    if (p.cpu) {
      await S.hold(900);
      let kind = "";
      if (p.special && (Math.random() < .5 || [...p.shots].length > 45)) kind = ["b", "c", "s"][Math.floor(Math.random() * 3)];
      const known = p.seen.filter((x) => !p.shots.has(x)), i = known.length && kind !== "s" ? known[Math.floor(Math.random() * known.length)] : cpuAim(p.shots, t.fleet);
      return { i, kind };
    }
    if (p.remote) {
      phoneWait(`${p.name} is taking aim\u2026`, t.remote ? t.id : "*");
      const r = await choose([p], null, { q: `Fire at ${t.name}'s fleet`, buttons: [{ id: "auto", label: "Fire anywhere" }],
        phone: () => ({ look: "bsfire", side: p.cap, foeCap: t.cap, special: p.special, seen: p.seen, shots: [...p.shots], sunk: t.fleet.filter((x) => x.sunk).map((x) => [x.cells[0], x.len, x.vert ? 1 : 0]),
          mine: p.fleet.map((x) => [x.cells[0], x.len, x.vert ? 1 : 0, x.sunk ? 1 : 0]), hitsOnMe: [...t.shots], foe: t.name }) });
      const [, k = "", n] = /^(?:([bcs]):)?(\d+)$/.exec(String(r.get(p.id))) || [], i = Number(n), kind = p.special ? k : "";
      return n == null || i >= 100 || p.shots.has(i) ? { i: cpuAim(p.shots, t.fleet), kind: "" } : { i, kind };
    }
    let kind = "";
    if (p.special) {
      const bs = Object.entries(SPECIALS).map(([id, [name, tip]]) => h("button", { type: "button", class: "b2-special", "aria-pressed": "false", onclick: () => { kind = kind === id ? "" : id; sound("click"); bs.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.k === kind))); S.ink.textContent = kind ? SPECIALS[kind][1] : "Choose your shot"; S.el.querySelector(".bs-cell")?.focus({ preventScroll: true }); }, "data-k": id, title: tip }, name));
      S.acts.replaceChildren(h("div", { class: "b2-specials" }, bs)); inkLine("Choose your shot", p.side); S.ink.classList.add("up");
    }
    return new Promise((resolve) => {
      S.pick({ free: free(p), area: (i) => areaOf(i, kind), label: `${t.name}'s waters` }).then((i) => { S.acts.replaceChildren(); resolve({ i, kind }); });
      addEventListener("gamesroom:leave", () => resolve(null), { once: true });
    });
  }

  /** One ball lands on square i. Returns the ship it hit. */
  function land(p, t, i, power = 1) {
    const at = S.at(i), ship = t.fleet.find((x) => x.cells.includes(i));
    p.shots.set(i, ship ? "h" : "m");
    if (ship) { ship.hits++; p.score += 10; fx.hit(at.x, at.y, at.s, "column", { scale: power }); S.shake(ship.hits === ship.len ? 1.6 : 1); sfx("hit"); }
    else { fx.miss(at.x, at.y, at.s, "column"); sfx("splash"); }
    return ship;
  }

  while (life.alive && !winner) {
    saveNow();
    const p = players[turn % 2], t = opp(p);
    shotNo++;
    R.set(`SHOT ${shotNo}`, `${p.name.toUpperCase()} TAKE${you(p) ? "" : "S"} AIM`, "");
    caps(p);
    const lay = () => { S.show(waters(p)); inkLine(`${poss(t)} waters`, t.side); };
    if (seaOf && seaOf !== t) await S.swap(lay); else lay();
    seaOf = t;
    // dither too long and the other captain has something to say about it
    let nags = 0; const nag = p.cpu ? 0 : setInterval(() => { if (life.alive && nags++ < 2) S.say(t.side, "Taking too long", who(t), undefined, true); }, 20_000);
    let shot = await aimFor(p, t);
    if (shot?.kind === "s" && life.alive) { // the spyglass: nine squares light up if there's a ship under them, then an ordinary shot
      const box = areaOf(shot.i, "s"), found = box.filter((i) => !p.shots.has(i) && t.fleet.some((s) => !s.sunk && s.cells.includes(i)));
      p.special = false; S.clearCells(); S.aim(box, false); sound("swipe"); caps(p); R.set(null, "THE SPYGLASS IS OUT", null);
      await S.hold(900); p.seen = [...new Set([...p.seen, ...found])]; S.aim([]); lay(); sound(found.length ? "ooh" : "awww");
      await fx.call(document.body, found.length ? "Ships ahoy!" : "Nothing but sea", { sub: found.length ? `${found.length} square${found.length === 1 ? " has" : "s have"} a ship` : "", ms: 1300 });
      if (life.alive) { saveNow(); shot = await aimFor(p, t); }
    }
    clearInterval(nag); S.hush();
    if (!life.alive || !shot || shot.i == null) return end();
    const { i, kind } = shot, cells = areaOf(i, kind).filter(free(p));
    if (kind) p.special = false;
    S.clearCells(); S.aim(cells); caps(p); inkLine("");

    // fire! The cannon goes off on the shooter's ship, the ball arcs across the table while the camera leans in on the square, then a
    // fireball and black smoke or a plume of water (Kevin 2026-12-06: realistic effects, lib/bsfx2.js).
    const hits = [], sunk = [];
    const count = (s) => { if (!s) return; hits.push(s); if (s.hits === s.len) sunk.push(s); };
    if (kind) {
      R.set(null, `${p.name.toUpperCase()} FIRE${you(p) ? "" : "S"} A ${SPECIALS[kind][0].toUpperCase()}`, null);
      if (kind === "b") { S.lean(null); await S.action("fire", p.side, "Broadside!", `${you(p) ? "You fire" : `${p.name} fires`} every gun at once`); }
      if (!life.alive) return end();
      const g = S.gun(p.side);
      for (const c of cells) { sound("cannon", { vol: .7 }); const at = S.at(c); fx.fire(g, at, at.s, 900).then(() => { if (!life.alive) return; count(land(p, t, c, .85)); S.aim([]); S.show(waters(p)); }); await wait(260); }
      await wait(1300);
    } else {
      R.set(null, `${you(p) ? "YOU FIRE" : p.name.toUpperCase() + " FIRES"} AT ${coord(i)}`, null);
      S.lean(i); const at = S.at(i);
      sfx("cannon"); setTimeout(() => life.alive && sfx("incoming"), 550);
      await fx.fire(S.gun(p.side), at, at.s, 1350);
      if (!life.alive) return end();
      count(land(p, t, i)); S.aim([]); S.show(waters(p));
    }
    p.seen = p.seen.filter(free(p));
    p.streak = hits.length ? p.streak + 1 : 0;
    const roll = p.streak && p.streak % 3 === 0;
    if (roll) p.special = true;
    R.set(null, sunk.length ? `${p.name.toUpperCase()} SINK${you(p) ? "" : "S"} THE ${sunk[0].name.toUpperCase()}` : kind ? `${hits.length} HIT${hits.length === 1 ? "" : "S"}` : hits.length ? `${p.name.toUpperCase()} HIT${you(p) ? "" : "S"} ${coord(i)}` : "MISS", hits.length ? `+${hits.length * 10 + sunk.length * 50}` : null);
    caps(p);

    let said = false;
    for (const s of sunk) {
      p.score += 50; sinks++; S.more(); await wait(650); if (!life.alive) return end();
      s.sink = .01; S.lean(null); S.show(waters(p));
      const left = t.fleet.filter((x) => x.hits < x.len).length, sub = left ? `${left} ship${left === 1 ? "" : "s"} left` : `The last one. ${poss(t)} whole fleet is gone.`;
      setTimeout(() => life.alive && sfx("sunk"), 250);
      // their own sinking scene, or now and then one with both captains in it
      const duo = left === 1 ? ["last", `${poss(t)} ${s.name} sunk. One ship left.`] : left && Math.random() < .35 ? ["lost", `${poss(t)} ${s.name} sunk`] : null;
      if (!S.can("down")) fx.burn(s.cells.map((c) => S.at(c)), S.at(s.cells[0]).s, "column");
      const t0 = performance.now(), going = setInterval(() => { s.sink = Math.min(1, .01 + (performance.now() - t0) / 2600); }, 30);
      said = true; if (!(duo && (await S.cutscene(duo[0], t.side, p.side, duo[1]))) && life.alive && !(await S.action("down", t.side, `${poss(t)} ${s.name} sunk!`, sub)) && life.alive) { said = false; fx.call(document.body, `${s.name} sunk!`, { sub, kind: "sunk", ms: 2200 }); await wait(2900); }
      clearInterval(going); delete s.sink; s.sunk = true;
      if (!life.alive) return end();
      S.show(waters(p)); caps(p); const calmer = S.sky; S.weather(skyNow()); if (S.sky === 2 && calmer !== 2) stormDue = true;
      if (S.sky === 2 && !stormy) { stormy = loop("rain", { vol: .8, fade: 3 }); addEventListener("gamesroom:leave", () => stormy?.(), { once: true }); addEventListener("hashchange", () => stormy?.(), { once: true }); }
      if (!left) { winner = p; break; }
    }
    if (!winner && sunk.length) {
      if (stormDue && (await S.cutscene("storm", t.side, p.side, "A storm is coming"))) said = true; stormDue = false; if (!life.alive) return end();
      if (!said) { const last = afloat(t) === 1, other = last || sinks % 2 === 0, c = other ? t : p; await S.say(c.side, last ? "Down to my last ship" : other ? "They sank my ship" : "I sank a ship", who(c)); said = true; }
    } else if (!winner && roll) {
      await wait(500); if (!life.alive) return end();
      await fx.call(document.body, "Three in a row!", { sub: "Special shot ready", ms: 1300 }); S.lean(null);
      if (life.alive && !(await S.cutscene("won", p.side, t.side, "Three hits in a row")) && life.alive) await S.say(p.side, "Three hits in a row", who(p)); said = true;
    } else await wait(hits.length ? 1300 : 1000);
    if (!life.alive) return end();
    S.lean(null);
    if (!winner && !said && rode < 4 && shotNo - lastFly > 11 && shotNo > 4 && Math.random() < .5 && (await S.flyBy(...(Math.random() < .5 ? [p.side, t.side] : [t.side, p.side])))) { rode++; lastFly = lastSay = shotNo; if (!life.alive) return end(); }
    else if (!winner && !said && shotNo - lastSay > 1 && Math.random() < (hits.length ? .5 : .32)) {
      const mine = Math.random() < .5, c = mine ? p : t; lastSay = shotNo;
      await S.say(c.side, hits.length ? (mine ? "I hit them" : "They hit me") : mine ? "I missed" : "They missed", who(c));
    } else { if (said) lastSay = shotNo; await wait(250); }
    turn++;
  }
  if (!life.alive) return end();
  store.done();
  const loser = opp(winner);
  winner.score += 500 + 50 * afloat(winner);
  sfx("fleetWin");
  phoneWait(`${winner.name} win${you(winner) ? "" : "s"}!`);
  caps(winner);
  R.set("GAME OVER", `${winner.name.toUpperCase()} WIN${you(winner) ? "" : "S"} THE BATTLE`, "");
  if (!(await S.treasure(winner.side, "I won", who(winner)))) await S.scene("win", winner.side, "I won", who(winner)); if (!life.alive) return end();
  await S.say(loser.side, "I lost", who(loser)); if (!life.alive) return end();
  end(); stormy?.(); music(); R.el.remove(); lookFelt("sea");
  if (afloat(winner) === FLEET.length) earn("cannon", winner);
  finish(ui.body, game, humans.slice(0, 2), { end: { winners: humans.filter((p) => p === winner) }, lines: [`${winner.name} win${you(winner) ? "" : "s"} with ${afloat(winner)} ship${afloat(winner) === 1 ? "" : "s"} still afloat, in ${shotNo} shots.`, "10 points a hit, 50 a sinking, 500 for the win plus 50 for every ship left."], onAgain: () => play(root, game) });
}
