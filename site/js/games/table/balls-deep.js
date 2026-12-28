// BALLS DEEP (Kevin 2026-12-09), since 2026-12-26 "The Parents Are Away": beer pong at a house party, with trash-talking chip characters. Two teams, six cups a side.
// Each round the Ref deals three challenges, the player who got sunk last picks one, and the two players face off
// on their phones (or the TV). The loser sips, the winner gets one throw at the other team's rack. Sunk cups cost
// the other player sips (Mild 1, Spicy 2, Wild 3), and break something in the front room. First rack cleared, or most cups standing when the parents get home
// after 10 rounds, wins. What it looks like is lib/bpparty.js; the challenges are lib/bpgames.js, the phones phone/ballsdeep.js.
import { h, lifecycle, shuffle } from "../../lib/util.js";
import { shell, intro, finish } from "../../lib/ui.js";
import { gamePlayers, isParty, collect, phoneWait } from "../../lib/party.js";
import { choose, cpuPlayer, howMany, wait } from "../../lib/tablegame.js";
import { drinkLobby, sips, softMode, SAFE } from "../../lib/drinks.js";
import { chipEl } from "../../lib/players.js";
import { bank } from "../../data/questions.js";
import { DARES } from "../../data/bplines.js";
import { CHALLENGES, challenge, runChallenge, cpuValue, resultText, hitCup, cpuThrow, aimRack, RACK } from "../../lib/bpgames.js";
import { partyStage, partyReady, AWAY } from "../../lib/bpparty.js";
import { lookFelt } from "../../lib/looks.js";
import { say, line } from "../../lib/bpcast.js";
import { play as sound } from "../../lib/fx.js";
import { musicStart, musicStop, themeSong } from "../../lib/music.js";
import { playFilm, warm } from "../../lib/film.js";
import { PARENTS_FILM, blastFilm } from "../../lib/bdfilm.js";
import { brief } from "../../lib/brief.js";

const ROUNDS = 10;
const CUP_SIPS = { mild: 1, spicy: 2, wild: 3 };
const WORST = 1e6;
let filmShown = false; // the intro film plays before the first game each time the app is opened

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  const film = !filmShown;
  if (film) warm(PARENTS_FILM); else themeSong("parentsaway", "actnormal"); // sung once on the start screen, unless the film is about to sing it
  const loading = partyReady(), opts = drinkLobby({ levels: true, key: "balls-deep" });
  await intro(ui.body, game, { extra: opts,
    rules: ["The parents are away and the good front room is yours. Two teams, six cups each. Play alone and you take on The House.",
      "Each round the Ref deals three challenges. Whoever got sunk last picks one, then two players face off on their phones.",
      "Lose the challenge, take a sip. Win it, and you get a throw at their cups: flick the ball on your phone.",
      "Get sunk and you drink: 1 sip on Mild, 2 on Spicy, 3 on Wild. Every cup breaks something in the room, too. Clear their rack, or have the most cups when the parents get home after 10 rounds, to win."] });
  if (!life.alive) return;
  if (film) musicStop(); else musicStart("actnormal");
  let players = gamePlayers();
  if (!isParty(players)) {
    const local = await howMany(ui.body, { min: 1, max: 8, q: "How many are playing?" });
    if (!life.alive) return;
    if (local.length > 1) players = local;
  }
  const cupSips = CUP_SIPS[opts.level()] || 1;
  const house = cpuPlayer(0, players, { name: "The House" });
  const red = { side: -1, name: "Team Red", ps: [], left: [0, 1, 2, 3, 4, 5], turn: 0 };
  const blue = { side: 1, name: "Team Blue", ps: [], left: [0, 1, 2, 3, 4, 5], turn: 0 };
  if (players.length === 1) { red.ps.push(players[0]); red.name = players[0].name; blue.ps.push(house); blue.name = "The House"; }
  else players.forEach((p, i) => (i % 2 ? blue : red).ps.push(p));
  const teamOf = (p) => (red.ps.includes(p) ? red : blue);

  /* ---------- The TV ---------- */
  if (film) {
    filmShown = true; if (isParty(players)) phoneWait("Eyes on the TV. The parents are away!");
    await playFilm(PARENTS_FILM, players); if (!life.alive) return;
    musicStart("actnormal");
  }
  await brief(game, players); if (!life.alive) return;
  await loading;
  if (!life.alive) return;
  lookFelt("party");
  const st = partyStage(red, blue), host = st.top;
  ui.body.replaceChildren(st.el); st.mount(); document.fonts?.ready.then(() => st.el.isConnected && st.names());
  // "You win" / "Kev wins"; teams of more than one (and The House) take "win".
  const wins = (name, many = false) => `${name} ${many || name === "You" || name.startsWith("The ") ? "win" : "wins"}`;
  /** The lid: the title and the players on the left, what is going on on the right. */
  const half = (title, left, right) => st.lid(h("div", { class: "bp-l" }, h("div", { class: "bp-h" }, title), left), h("div", { class: "bp-r" }, right));
  const face = (p) => h("div", { class: "bp-face" }, chipEl(p, "bp-chip"), h("span", {}, p.name));
  st.cups();

  /* ---------- Pick a challenge ---------- */
  async function pickChallenge(picker, deal) {
    // On the TV the cards themselves are the buttons (remote: left/right + OK); a phone picker taps them on the phone.
    const tv = !picker.cpu && !picker.remote;
    let pickTv = null;
    const picked = tv ? new Promise((r) => { pickTv = r; }) : null;
    const cards = h("div", { class: "bp-cards" }, deal.map((c) => h(tv ? "button" : "div", { class: "bp-card", type: tv ? "button" : null, "data-id": c.id, onclick: tv ? () => pickTv(c.id) : null },
      h("i", {}, c.icon), h("b", {}, c.name), h("small", {}, c.how))));
    st.lid(h("div", { class: "bp-all" }, h("div", { class: "bp-h" }, picker.name === "You" ? "Pick your poison" : `Pick your poison, ${picker.name}`), cards));
    phoneWait(`${picker.name} is picking the challenge…`);
    let id;
    if (picker.cpu) { await wait(1800); id = deal[Math.floor(Math.random() * deal.length)].id; }
    else if (tv) {
      cards.querySelector("button").focus({ preventScroll: true });
      const leave = new Promise((r) => addEventListener("gamesroom:leave", () => r(deal[0].id), { once: true }));
      id = await Promise.race([picked, leave]);
    } else {
      const got = await choose([picker], h("div"), { q: "Pick the challenge", buttons: deal.map((c) => ({ id: c.id, label: `${c.icon} ${c.name}` })),
        phone: () => ({ look: "bppick", cards: deal }), ms: 45_000 });
      id = got.get(picker.id) || deal[0].id;
    }
    cards.querySelectorAll("button").forEach((b) => { b.disabled = true; });
    cards.querySelectorAll(".bp-card").forEach((c) => c.classList.toggle(c.dataset.id === id ? "pick" : "drop", true));
    await wait(900);
    return id;
  }

  /* ---------- Face off ---------- */
  async function faceOff(id, a, b) {
    const c = challenge(id);
    const seed = Math.floor(Math.random() * 2 ** 31);
    let data = {};
    if (id === "trivia") { const q = shuffle(bank("general"))[0]; data = { q: q.q, a: q.a, opts: shuffle([q.a, ...q.w]) }; }
    if (id === "dare") data = { dare: DARES[Math.floor(Math.random() * DARES.length)] };
    st.say(`${a.name} v ${b.name}`, "Winner throws. Loser drinks.");
    const host = h("div", { class: "bp-play" }), status = h("div", { class: "bp-sub" });
    // what the room looks at while it is played on the phones
    const watch = h("div", { class: "bp-watch" }, h("i", {}, c.icon), data.q || data.dare ? h("p", { class: "bpg-q" }, data.q || data.dare) : null);
    half(c.name, [h("div", { class: "bp-vs" }, face(a), h("small", {}, "v"), face(b)), h("div", { class: "bp-how" }, c.how)], [watch, host, status]);
    const others = players.filter((p) => p !== a && p !== b);
    for (const p of others) phoneWait(`${a.name} v ${b.name}: ${c.name}. Eyes on the TV!`, p.id);
    const res = new Map();
    const remoteJob = (p) => collect([p], { kind: "bp", look: "bp", ch: id, seed, data, name: c.name, icon: c.icon, how: c.how, vs: p === a ? b.name : a.name }, { ms: 45_000 })
      .then((m) => { const v = m.get(p.id); res.set(p.id, v && typeof v.value === "number" ? v.value : WORST); });
    const cpuJob = (p) => wait(2600 + Math.random() * 2400).then(() => res.set(p.id, cpuValue(id)));
    const jobs = [];
    const locals = [];
    for (const p of [a, b]) {
      if (p.cpu) jobs.push(cpuJob(p));
      else if (p.remote) jobs.push(remoteJob(p));
      else locals.push(p);
    }
    const waitingOn = () => [a, b].filter((p) => !res.has(p.id) && (p.remote || p.cpu)).map((p) => p.name);
    const tick = setInterval(() => { const w = waitingOn(); if (!host.childElementCount) status.textContent = w.length ? `Playing on ${w.length > 1 ? "their phones" : w[0].endsWith("House") ? "Dad's laptop" : "their phone"}: ${w.join(" and ")}` : ""; }, 200);
    jobs.push((async () => {
      for (const p of locals) {
        if (!life.alive) return;
        if (locals.length > 1 || isParty(players)) {
          const go = h("div", { class: "bp-acts" });
          host.replaceChildren(h("div", { class: "bp-sub" }, `${p.name}, you're up. Grab the remote.`), go);
          await choose([p], go, { buttons: [{ id: "go", label: "I'm ready" }] });
        }
        status.textContent = "";
        res.set(p.id, await runChallenge(id, host, { seed, data }));
        host.replaceChildren();
      }
    })());
    await Promise.all(jobs);
    clearInterval(tick);
    if (!life.alive) return null;
    const va = res.get(a.id) ?? WORST, vb = res.get(b.id) ?? WORST;
    const win = va === vb ? null : va < vb ? a : b;
    const lose = win ? (win === a ? b : a) : null;
    const row = (p, v) => h("div", { class: "bp-res" + (p === win ? " win" : p === lose ? " lose" : "") }, face(p), h("b", {}, resultText(id, v)));
    st.lid(h("div", { class: "bp-all" }, h("div", { class: "bp-h" }, win ? wins(win.name) + "!" : "Dead heat!"), h("div", { class: "bp-results" }, row(a, va), row(b, vb)),
      h("div", { class: "bp-sip" }, win ? sips(1, lose.name) : sips(1, `${a.name} and ${b.name}`))));
    if (lose && lose.remote) phoneWait(`You lost the ${c.name}. ${sips(1)}.`, lose.id);
    if (win && win.remote) phoneWait(`You won the ${c.name}! Get ready to throw.`, win.id);
    await wait(2600);
    if (win) {
      win.score += 10;
      const said = id === "dare" && lose && res.get(lose.id) >= 10000 ? line("chicken", { name: lose.name }) : id === "quick" && lose && res.get(lose.id) === 9000 ? line("early", { name: lose.name }) : line("win", { name: win.name, other: lose.name });
      st.lid();
      await say(host, said, { ms: 3400 });
    }
    return win ? { win, lose } : null;
  }

  /* ---------- The throw ---------- */
  async function tvAim(left) {
    const aim = aimRack(left);
    const acts = h("div", { class: "bp-acts" });
    const note = h("div", { class: "bp-sub" }, "Stop the line across the cups you want");
    half("Line it up", [note, acts], aim.el);
    let x = 0, p = 0, phase = 0, raf = 0;
    const t0 = performance.now();
    const sweep = () => { const now = performance.now();
      const s = (now - t0) / 1000;
      const tri = (k) => { const f = k % 2; return f < 1 ? f : 2 - f; };
      if (phase === 0) { x = tri(s * 0.7) * 2.2 - 1.1; aim.mark(x, null); }
      else if (phase === 1) { p = tri((s - t1) * 0.75); aim.mark(x, p); }
      raf = requestAnimationFrame(sweep);
    };
    let t1 = 0;
    raf = requestAnimationFrame(sweep);
    await choose([{ id: "tv", remote: false }], acts, { buttons: [{ id: "aim", label: "Lock aim" }] });
    phase = 1; t1 = (performance.now() - t0) / 1000;
    note.textContent = "Now the power: stop the line on the row you want";
    await choose([{ id: "tv", remote: false }], acts, { buttons: [{ id: "go", label: "Throw!" }] });
    phase = 2; cancelAnimationFrame(raf);
    aim.ball(x, p);
    await wait(500);
    return { x, p };
  }

  async function throwAt(thrower, from, target, drinker) {
    st.up(thrower); st.say(`${thrower.name} to throw`, `${target.left.length === 1 ? "One cup" : `${target.left.length} cups`} left, and plenty to smash.`);
    if (Math.random() < 0.45) await say(host, line("throw", { name: thrower.name }), { ms: 3000 });
    let shot;
    if (thrower.cpu) {
      await wait(1400);
      shot = cpuThrow(target.left);
    } else if (thrower.remote) {
      st.say(`${thrower.name}, throw!`, "Flick the ball on your phone.");
      const got = await collect([thrower], { kind: "bp", look: "bpthrow", left: target.left, team: target.name }, { ms: 40_000 });
      const v = got.get(thrower.id)?.value;
      shot = v && typeof v.x === "number" ? v : { x: (Math.random() - 0.5) * 0.8, p: 0.2 + Math.random() * 0.6 };
    } else shot = await tvAim(target.left);
    if (!life.alive) return false;
    st.lid();
    const { cup, at } = hitCup(shot.x, shot.p, target.left, 0.12);
    await wait(350); // the lid is out of the way
    if (cup >= 0) st.cups({ side: target.side, cup });
    sound("swipe");
    await st.throwBall(thrower, target.side, cup >= 0 ? RACK[cup] : at, cup >= 0);
    sound("ball"); sound(cup >= 0 ? "applause" : "awww", { delay: .25 });
    if (cup < 0) {
      st.say("Missed!", "The furniture lives to see another round.");
      await say(host, line("miss", { name: thrower.name }), { ms: 3000 });
      return false;
    }
    target.left = target.left.filter((i) => i !== cup);
    st.cups();
    thrower.score += 30;
    // The SUNK! moment, over the whole screen.
    const n = cupSips, amount = n === 1 ? "1 sip" : `${n} sips`;
    const off = st.sunk(drinker.name, drinker.name === "You" || drinker.name.startsWith("The ") ? "drink" : "drinks", `${softMode() ? "🥤" : "🍺"} ${amount}`);
    if (drinker.remote) phoneWait(`You got sunk! ${sips(n)}.`, drinker.id);
    if (thrower.remote) phoneWait("SUNK! Balls deep. Nice.", thrower.id);
    await say(host, line("sunk", { name: thrower.name, other: drinker.name, sips: amount }), { ms: 3800 });
    await off();
    if (!life.alive) return true;
    await st.smash(target.side);
    if (target.left.length === 1) await say(host, line("last", { team: target.name }), { ms: 3000 });
    return true;
  }

  /* ---------- Rounds ---------- */
  let lastSunk = null;
  const recent = [];
  for (let r = 1; r <= ROUNDS && life.alive && red.left.length && blue.left.length; r++) {
    const a = red.ps[red.turn++ % red.ps.length], b = blue.ps[blue.turn++ % blue.ps.length];
    st.up(a, b); st.round(r, ROUNDS); st.say(`Round ${r}`, AWAY[r - 1]);
    if (r === 1) { await say(host, line("open"), { ms: 4200 }); }
    else if (Math.random() < 0.2) await say(host, line("random"), { ms: 3200 });
    else await wait(1600);
    if (!life.alive) return;
    const deal = shuffle(CHALLENGES.filter((c) => !recent.includes(c.id))).slice(0, 3);
    const picker = lastSunk === red ? a : lastSunk === blue ? b : (b.cpu ? a : Math.random() < 0.5 ? a : b);
    st.say(picker.name === "You" ? "You pick" : `${picker.name} picks`, AWAY[r - 1]);
    if (Math.random() < 0.6 && picker.name !== "You") {
      let said = line("pick", { name: picker.name }); while (!lastSunk && /sunk last/.test(said[1])) said = line("pick", { name: picker.name }); // nobody has been sunk yet
      await say(host, said, { ms: 2800 });
    }
    const id = await pickChallenge(picker, deal);
    if (!life.alive) return;
    recent.push(id); if (recent.length > 4) recent.shift();
    const out = await faceOff(id, a, b);
    if (!life.alive) return;
    if (!out) { st.lid(); await wait(600); continue; }
    const from = teamOf(out.win), target = from === red ? blue : red;
    const sunk = await throwAt(out.win, from, target, out.lose);
    if (!life.alive) return;
    if (sunk) lastSunk = target;
  }
  if (!life.alive) return;

  /* ---------- Game over ---------- */
  const winner = red.left.length === blue.left.length ? null : red.left.length > blue.left.length ? red : blue;
  if (winner) for (const p of winner.ps) p.score += 50;
  const result = winner ? wins(winner.name, winner.ps.length > 1) + "!" : "Dead even!";
  st.up(...(winner ? winner.ps : [])); st.say(result, winner ? "Losers, finish your drinks and find a broom." : "Everyone drinks. Obviously.");
  const off = await st.home(result, winner ? `${Math.max(red.left.length, blue.left.length)} cups to ${Math.min(red.left.length, blue.left.length)}. Losers, finish your drinks.` : "Everyone drinks. Obviously.");
  await say(host, line("over", { team: winner ? winner.name : "Nobody" }), { ms: 4600 });
  await off();
  if (!life.alive) return;
  st.destroy();
  const humans = players.filter((p) => !p.cpu), best = winner ? winner.ps.filter((p) => !p.cpu) : [];
  if (best.length) { if (isParty(players)) phoneWait("Eyes on the TV! The keg is about to blow."); await playFilm(blastFilm(best), humans); if (!life.alive) return; } // no ride for a draw, or for The House
  finish(ui.body, game, humans, { lines: [winner ? `${winner.name} took it, ${Math.max(red.left.length, blue.left.length)} cups to ${Math.min(red.left.length, blue.left.length)}.` : "A draw. Everybody drinks.", "10 points a challenge, 30 a cup sunk, 50 for the winning team.", SAFE], onAgain: () => play(root, game), end: { winners: best, title: best.length > 3 ? `${winner.name} wins the golden cup` : best.length ? undefined : winner ? `${winner.name} wins!` : "Dead even!" } });
}
