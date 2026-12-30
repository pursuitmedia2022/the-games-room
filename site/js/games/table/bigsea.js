// Broadside for three to eight players: one big sea (Kevin 2026-12-25). Everybody hides a small fleet on the same map, so ships can lie on top
// of each other. Every captain aims on their phone at the same time, then all the guns fire together and everybody sees where the balls land.
// Three hits in a row loads a special shot, as in the duel. A captain whose ships are all gone haunts the sea and still fires every round,
// so nobody sits out. Online (net.on, lib/homes.js) the other captains are in other homes and you hide and aim on this screen: where the ships are, where
// everybody fires and the order the balls land in are the same in every home; the scenes and the chatter don't have to be. Last captain afloat finds the treasure. games/table/broadside.js has the lobby, the captains and the duel for two.
import { h, shuffle } from "../../lib/util.js";
import { finish } from "../../lib/ui.js";
import { earn } from "../../lib/trophies.js";
import { phoneWait } from "../../lib/party.js";
import { choose, wait } from "../../lib/tablegame.js";
import { coord } from "../../lib/classic3.js";
import { lookFelt } from "../../lib/looks.js";
import * as fx from "../../lib/bsfx2.js";
import { sfx } from "../../lib/sfx-classic.js";
import { play as sound, loop } from "../../lib/fx.js";
import { CAPTAIN } from "../../data/bscaptains.js";
import { areaOf, validLayout, randomLayout, fleetFrom, cpuAim, SPECIALS } from "./broadside.js";

const AIM_MS = 45_000, HIDE_MS = 60_000;
/** Three ships each for three or four players, two each for more, so the sea is always busy. */
const fleetFor = (n) => (n < 5 ? [["Frigate", 4], ["Brig", 3], ["Sloop", 2]] : [["Brig", 3], ["Sloop", 2]]);
const list = (names) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);
const pick = (a) => a[Math.floor(Math.random() * a.length)];

export async function bigSea({ life, ui, game, S, R, players, music, net, again }) {
  const FLEET = fleetFor(players.length), marks = new Map(), col = (p) => CAPTAIN[p.cap].col;
  players.forEach((p) => { p.score = 0; p.fleet = null; p.streak = 0; p.special = false; p.note = ""; });
  const afloat = (p) => (p.fleet ? p.fleet.filter((s) => !s.sunk).length : FLEET.length), who = (p, q) => ({ name: p.name, rival: (q || players.find((x) => x !== p)).name, foe: (q || players.find((x) => x !== p)).cap });
  const seaNow = () => ({ marks, seen: [], quiet: new Set(players.flatMap((p) => (p.fleet || []).filter((s) => s.sunk).flatMap((s) => s.cells))),
    ships: players.flatMap((p) => (p.fleet || []).filter((s) => s.sunk || s.sink).concat(p === net.me ? (p.fleet || []).filter((s) => !s.sunk && !s.sink) : []).map((s) => Object.assign(s, { side: p.cap, wreck: !!s.sunk, alpha: s.sunk ? .8 : 1 }))) }); // online your own ships show, to you alone
  const crew = () => S.crew(players.map((p) => ({ p, side: p.side, ready: p.ready, out: !afloat(p), loaded: p.special, note: p.note, ships: p.fleet || FLEET.map(([, len]) => ({ len, hits: 0 })) })));
  const ink = (t) => { S.ink.className = "b2-ink"; S.ink.textContent = t; };
  const end = () => S.off(), me = net.me, here = net.on && !me.remote;
  /** Resolves when their time is up; tick(seconds left). stop() ends it early. */
  const clock = (ms, tick) => { let left = Math.ceil(ms / 1000), over; const late = new Promise((r) => { over = r; }), t = setInterval(() => { if (!life.alive || --left <= 0) stop(); else tick(left); }, 1000), stop = () => { clearInterval(t); over(null); }; return { late, stop, left: () => left * 1000 }; };

  /* ---------- hiding the ships ---------- */
  players.forEach((p) => { p.ready = false; p.note = "Hiding ships"; }); crew();
  R.set("NEW BATTLE", "HIDE YOUR SHIPS", ""); ink("");
  S.title(h("div", { class: "b2-note many" }, here ? "One sea, everybody\u2019s ships" : "One sea, everybody\u2019s ships. Hide yours on your phone."));
  if (net.on) await hideOnline(); else   await Promise.all(players.map(async (p) => {
    const start = randomLayout(FLEET), r = await choose([p], null, { q: "Hide your ships", buttons: [{ id: "auto", label: "Place them for me" }], phone: () => ({ look: "bsfleet", side: p.cap, layout: start, fleet: FLEET }) });
    let lay = null; try { lay = JSON.parse(r.get(p.id)); } catch { /* the phone left: use the first layout */ }
    p.fleet = fleetFrom(validLayout(lay, FLEET) ? lay : start, FLEET); p.ready = true; p.note = "Ready";
    if (life.alive) { sfx("splash"); crew(); }
  }));
  if (!life.alive) return end();
  S.untitle();

  /** Your own ships: shuffle until you like them, or place them on your phone. The regulars and anybody too late get theirs dealt. */
  async function hideOnline() {
    let lay = randomLayout(FLEET), sent = null; const { late, stop } = clock(HIDE_MS, (s) => s <= 15 && R.set(null, null, `${s}s`));
    if (me.remote) { try { sent = JSON.parse((await choose([me], null, { until: () => late, q: "Hide your ships", buttons: [{ id: "auto", label: "Place them for me" }], phone: () => ({ look: "bsfleet", side: me.cap, layout: lay, fleet: FLEET }) })).get(me.id)); } catch { /* too late: use the first layout */ } }
    else { S.untitle(); ink("Only you can see your ships"); for (;;) {
      S.show({ ships: fleetFrom(lay, FLEET).map((s) => ({ ...s, side: me.cap })), marks: new Map(), seen: [] });
      const r = await Promise.race([choose([me], S.acts, { buttons: [{ id: "go", label: "Ready, set sail" }, { id: "shuffle", label: "Shuffle ships", style: "alt" }] }), late]);
      if (!life.alive) return; if (r?.get(me.id) !== "shuffle") break; sound("shuffletiles"); lay = randomLayout(FLEET);
    } S.acts.replaceChildren(); }
    stop(); if (!life.alive) return; me.ready = true; me.note = "Ready"; crew(); ink("Waiting for the other captains"); R.set(null, null, "");
    const { vals } = await net.step("fleets", validLayout(sent, FLEET) ? sent : lay, HIDE_MS + 15_000); if (!life.alive) return;
    net.luck("fleets", () => players.forEach((p) => { const own = randomLayout(FLEET), v = vals[p.seat]; p.fleet = fleetFrom(validLayout(v, FLEET) ? v : own, FLEET); p.ready = true; p.note = "Ready"; })); sfx("splash"); crew(); ink("");
  }
  /** One round online: where everybody fires, as "34" or "b:34" for each player's id. */
  async function aimOnline(prompt) {
    const all = players.flatMap((p) => p.fleet), said = (id) => { const p = players.find((x) => x.id === id); if (!life.alive || p.ready) return; p.ready = true; p.note = "Ready to fire"; sound("click"); crew(); };
    const bots = net.think(`v${round}`, players, 9000, (p) => { // a regular's aim: never at their own ships, and the better they are the less they guess
      const seen = new Map(marks); p.fleet.forEach((s) => s.cells.forEach((c) => seen.set(c, "m"))); const wild = Math.random() > .55 + p.skill * .45, open = [...Array(100).keys()].filter((i) => !seen.has(i));
      const i = !open.length ? 0 : wild ? pick(open) : cpuAim(seen, all); return (p.special && Math.random() < .5 ? pick(["b:", "c:"]) : "") + i;
    }, { onAnswer: said });
    const { late, stop, left } = clock(AIM_MS, (s) => s <= 15 && !me.ready && R.set(null, null, `${s}s`)); let v = null;
    if (me.remote) v = (await choose([me], null, { until: () => late, ...prompt })).get(me.id);
    else {
      let kind = ""; if (me.special) { const bs = ["b", "c"].map((id) => h("button", { type: "button", class: "b2-special", "aria-pressed": "false", title: SPECIALS[id][1], onclick: () => { kind = kind === id ? "" : id; sound("click"); bs.forEach((b, k) => b.setAttribute("aria-pressed", String(["b", "c"][k] === kind))); ink(kind ? SPECIALS[kind][1] : "Choose your shot"); S.ink.classList.add("up"); S.el.querySelector(".bs-cell")?.focus({ preventScroll: true }); } }, SPECIALS[id][0])); S.acts.replaceChildren(h("div", { class: "b2-specials" }, bs)); ink("Choose your shot"); S.ink.classList.add("up"); }
      const i = await Promise.race([S.pick({ free: (c) => !marks.has(c), area: (c) => areaOf(c, kind), label: "The sea" }), late]); S.acts.replaceChildren(); S.clearCells();
      if (i != null) { v = (kind ? kind + ":" : "") + i; if (life.alive) S.pins([{ cells: areaOf(i, kind), col: col(me) }]); }
    }
    const rest = left(); stop(); if (!life.alive) return new Map(); said(me.id); R.set(null, null, ""); ink(players.every((p) => p.ready) ? "" : "Waiting for the other captains");
    return new Map([...(await bots.done({ value: v, left: rest }))].map(([id, a]) => [id, a.value]));
  }

  /* ---------- the battle ---------- */
  const total = players.length * FLEET.length; let round = 0, winner = null, sunkSoFar = 0, stormy = null, lastSay = 0, lastFly = -1, stormDue = false;
  const other = (p) => pick(players.filter((x) => x !== p)); // somebody to be in the scene with them
  void S.scenery("start", "lost", "won", "storm", "last"); const ride = async (...who) => round > 1 && round - lastFly > 2 && (await S.flyBy(...who.map((p) => p.side))) && !!(lastFly = round); // somebody flies past, three rounds apart at least
  await S.cutscene("start", ...((a) => [a.side, other(a).side])(pick(players)), "The fleets are ready"); if (!life.alive) return end();
  while (life.alive && !winner) {
    round++;
    players.forEach((p) => { p.ready = false; p.note = afloat(p) ? "Taking aim" : "Haunting the sea"; });
    S.show(seaNow()); crew(); R.set(`ROUND ${round}`, "EVERYBODY TAKE AIM", ""); ink(here ? "Choose a square. All guns fire together." : "Aim on your phones. All guns fire together.");
    let shown = null;
    const wrecks = players.flatMap((p) => p.fleet.filter((s) => s.sunk).map((s) => [s.cells[0], s.len, s.vert ? 1 : 0, p.cap]));
    const prompt = { q: "Pick a square", buttons: [{ id: "auto", label: "Fire anywhere" }],
      phone: (p) => ({ look: "bsvolley", side: p.cap, special: p.special, ghost: !afloat(p), marks: [...marks], sunk: wrecks, mine: p.fleet.filter((s) => !s.sunk).map((s) => [s.cells[0], s.len, s.vert ? 1 : 0]) }) };
    const got = net.on ? await aimOnline(prompt) : await choose(players, null, { ms: AIM_MS, ...prompt,
      bar: { set: (f) => { const s = Math.ceil(f * AIM_MS / 1000); if (s !== shown && s <= 15) R.set(null, null, `${s}s`); shown = s; } },
      onIn: (p) => { if (!life.alive) return; p.ready = true; p.note = "Ready to fire"; sound("click"); crew(); } });
    if (!life.alive) return end();

    // where everybody aimed: somewhere at random for a captain who ran out of time (never their own ship)
    const free = [...Array(100).keys()].filter((i) => !marks.has(i));
    const shots = net.luck(`wild${round}`, () => players.map((p) => {
      const [, k = "", n] = /^(?:([bc]):)?(\d+)$/.exec(String(got.get(p.id))) || []; let i = Number(n), kind = p.special ? k : "";
      if (n == null || i > 99 || marks.has(i)) { const safe = free.filter((c) => !p.fleet.some((s) => s.cells.includes(c))); i = pick(safe.length ? safe : free); kind = ""; }
      if (kind) p.special = false;
      return { p, i, kind, cells: areaOf(i, kind).filter((c) => !marks.has(c)), hits: [], own: 0 };
    }));
    players.forEach((p) => { p.ready = false; p.note = afloat(p) ? "" : "Haunting the sea"; }); crew(); ink("");
    const big = shots.find((s) => s.kind === "b"); if (big && (await S.action("fire", big.p.side, "Broadside!", `${big.p.name} fires every gun at once`)) && !life.alive) return end();
    R.set(null, "FIRE!", ""); S.pins(shots.map((s) => ({ cells: s.cells, col: col(s.p) }))); sound("drum", { vol: .6 }); await S.hold(1100); if (!life.alive) return end();

    // all the guns, one after another like a drum roll
    const balls = shots.flatMap((s) => s.cells.map((c) => ({ s, c }))), gap = Math.max(110, Math.min(300, 2200 / balls.length)), down = [];
    const land = ({ s, c }) => {
      const at = S.at(c), first = !marks.has(c), struck = players.flatMap((p) => p.fleet.filter((x) => x.cells.includes(c)).map((x) => ({ t: p, x })));
      marks.set(c, struck.length ? "h" : "m");
      for (const { t, x } of struck) {
        if (first) { x.hits++; if (x.hits === x.len) down.push({ t, x, by: s.p }); }
        if (t === s.p) s.own++; else { s.hits.push({ t, x }); s.p.score += 10; }
      }
      if (struck.length) { fx.hit(at.x, at.y, at.s, "column", { scale: balls.length > 5 ? .62 : .8 }); S.shake(.7); sfx("hit"); } else { fx.miss(at.x, at.y, at.s, "column"); sfx("splash"); }
      S.show(seaNow()); if (struck.length) crew();
    };
    // smaller puffs than in the duel, or the smoke of all those guns hides the map
    const landed = []; // each ball waits for the one before it, so in every home the same captain gets the ship
    await Promise.all(balls.map((b, n) => (landed[n] = (async () => { await wait(n * gap); if (!life.alive) return; sound("cannon", { vol: .55 }); const at = S.at(b.c); await fx.fire(S.gun(b.s.p.side), at, at.s * (players.length > 4 ? .55 : .75), 1150); await landed[n - 1]; if (life.alive) land(b); })())));
    S.pins([]); if (!life.alive) return end();

    // what came of it
    const hitters = shots.filter((s) => s.hits.length), many = hitters.reduce((n, s) => n + s.hits.length, 0), rolls = [];
    for (const s of shots) { s.p.streak = s.hits.length ? s.p.streak + 1 : 0; if (s.p.streak && s.p.streak % 3 === 0) { s.p.special = true; rolls.push(s.p); } }
    for (const { by, t } of down) if (by !== t) by.score += 50;
    for (const s of shots) {
      const names = [...new Set(s.hits.map((x) => x.t.name))], sank = down.filter((d) => d.by === s.p && d.t !== s.p);
      phoneWait([sank.length ? `You sank ${list(sank.map((d) => `${d.t.name}\u2019s ${d.x.name}`))}!` : names.length ? `You hit ${list(names)}!` : s.own ? "You shot your own ship." : "Splash. You missed.", s.p.special ? "Your special shot is ready." : ""].join(" ").trim(), s.p.id);
    }
    R.set(null, down.length ? `${down.length} SHIP${down.length === 1 ? "" : "S"} SUNK` : many ? `${many} HIT${many === 1 ? "" : "S"}` : "ALL THAT NOISE AND NOBODY HIT A THING", ""); crew();
    await wait(1100); if (!life.alive) return end();

    const before = players.filter((p) => afloat(p) > 0);
    if (down.length) {
      S.more(); down.forEach(({ x }) => { x.sink = .01; }); S.show(seaNow()); setTimeout(() => life.alive && sfx("sunk"), 250);
      const gone = (p) => p.fleet.every((s) => s.sunk || s.sink), star = down.find((d) => gone(d.t)) || down[0], outs = before.filter(gone);
      const head = down.length === 1 ? `${star.t.name}\u2019s ${star.x.name} sunk!` : `${down.length} ships sunk!`;
      const sub = outs.length ? `${list(outs.map((p) => p.name))} ${outs.length === 1 ? "has" : "have"} no ships left` : down.length > 1 ? list(down.map((d) => `${d.t.name}\u2019s ${d.x.name}`)) : star.by === star.t ? `${star.t.name} did it to themselves` : `Sunk by ${star.by.name}`;
      const t0 = performance.now(), going = setInterval(() => down.forEach(({ x }) => { x.sink = Math.min(1, .01 + (performance.now() - t0) / 2600); }), 30);
      if (!S.can("down")) down.slice(0, 2).forEach(({ x }) => fx.burn(x.cells.map((c) => S.at(c)), S.at(x.cells[0]).s, "column"));
      const near = star.t.fleet.filter((s) => !s.sunk && s.hits < s.len).length === 1, mate1 = star.by === star.t ? other(star.t) : star.by, duo = near ? ["last", down.length > 1 ? `${star.t.name} is down to one ship` : `${head.replace(/!$/, "")}. One ship left.`] : !outs.length && Math.random() < .35 ? ["lost", head.replace(/!$/, "")] : null; // both captains in it now and then
      let told = !!(duo && (await S.cutscene(duo[0], star.t.side, mate1.side, duo[1]))); if (life.alive) told ||= await S.action("down", star.t.side, head, sub);
      if (!told && life.alive) { fx.call(document.body, head, { sub, kind: "sunk", ms: 2200 }); await wait(2900); }
      clearInterval(going); down.forEach(({ x }) => { delete x.sink; x.sunk = true; }); if (!life.alive) return end();
      sunkSoFar += down.length; S.show(seaNow()); crew(); const calmer = S.sky; S.weather(sunkSoFar >= total * .6 ? 2 : sunkSoFar >= total * .25 ? 1 : 0); if (S.sky === 2 && calmer !== 2) stormDue = true;
      if (S.sky === 2 && !stormy) { stormy = loop("rain", { vol: .8, fade: 3 }); addEventListener("gamesroom:leave", () => stormy?.(), { once: true }); addEventListener("hashchange", () => stormy?.(), { once: true }); }
      const left = players.filter((p) => afloat(p) > 0);
      if (left.length < 2) winner = left[0] || before.slice().sort((a, b) => b.score - a.score)[0]; // the last two sank each other: the better shot wins
      else if (told && (!stormDue || (await S.cutscene("storm", star.t.side, mate1.side, "A storm is coming")))) { if (!stormDue && life.alive && Math.random() < .5) await ride(...shuffle(left)); stormDue = false; lastSay = round; }
      else if (outs.length) { await S.say(outs[0].side, "I lost", who(outs[0], down.find((d) => d.t === outs[0]).by)); lastSay = round; }
      else { const d = star, mine = d.by !== d.t && Math.random() < .5, c = mine ? d.by : d.t, mate = d.by === d.t ? other(d.t) : d.by; lastSay = round;
        const scene = afloat(d.t) === 1 ? ["last", `${d.t.name} is down to one ship`] : stormDue ? ["storm", "A storm is coming"] : ["lost", down.length > 1 ? `${down.length} ships sunk` : `${d.t.name}\u2019s ${d.x.name} sunk`]; if (scene[0] === "storm") stormDue = false;
        if (!(scene[0] === "lost" && (lastFly < 0 || Math.random() < .5) && (await ride(d.by, d.t))) && life.alive && !(await S.cutscene(scene[0], d.t.side, mate.side, scene[1])) && life.alive && !(await ride(c)) && life.alive) await S.say(c.side, mine ? "I sank a ship" : afloat(d.t) === 1 ? "Down to my last ship" : "They sank my ship", who(c, mine ? d.t : d.by)); }
    } else if (rolls.length) {
      await fx.call(document.body, "Three in a row!", { sub: `${list(rolls.map((p) => p.name))} ${rolls.length === 1 ? "has" : "have"} a special shot`, ms: 1500 });
      if (life.alive && !(await S.cutscene("won", rolls[0].side, other(rolls[0]).side, "Three hits in a row")) && life.alive && !(await ride(...rolls)) && life.alive) await S.say(rolls[0].side, "Three hits in a row", who(rolls[0])); lastSay = round;
    } else if (Math.random() < .6 && (await ride(...shuffle(players)))) { lastSay = round;
    } else if (round - lastSay > 1 || Math.random() < .4) {
      const s = pick(hitters.length ? hitters : shots), hurt = s.hits[0]?.t, mine = !hurt || Math.random() < .5, c = mine ? s.p : hurt; lastSay = round;
      await S.say(c.side, hurt ? (mine ? "I hit them" : "They hit me") : "I missed", who(c, mine ? hurt : s.p));
    }
  }
  net.close(); if (!life.alive) return end();

  /* ---------- the treasure ---------- */
  winner.score += 500 + 50 * afloat(winner); sfx("fleetWin"); phoneWait(`${winner.name} wins!`);
  R.set("GAME OVER", `${winner.name.toUpperCase()} WINS THE BATTLE`, "");
  if (!(await S.treasure(winner.side, "I won", who(winner)))) await S.scene("win", winner.side, "I won", who(winner));
  if (!life.alive) return end();
  end(); stormy?.(); music(); R.el.remove(); lookFelt("sea");
  const n = afloat(winner);
  if (n === FLEET.length && net.mine(winner)) earn("cannon", winner);
  finish(ui.body, game, players, { online: net.me, end: { winners: players.filter((p) => p === winner) }, lines: [`${winner.name} is the last captain afloat${n ? `, with ${n} ship${n === 1 ? "" : "s"} left` : ""}, after ${round} rounds.`, "10 points a hit, 50 a sinking, 500 for the win plus 50 for every ship left."], onAgain: again });
}
