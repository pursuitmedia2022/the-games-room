// BALLS DEEP (Kevin 2026-12-09): beer pong on the TV with trash-talking chip characters. Two teams, six cups a side.
// Each round the Ref deals three challenges, the player who got sunk last picks one, and the two players face off
// on their phones (or the TV). The loser sips, the winner gets one throw at the other team's rack. Sunk cups cost
// the other player sips (Mild 1, Spicy 2, Wild 3). First rack cleared, or most cups standing after 10 rounds, wins.
import { h, lifecycle, shuffle } from "../../lib/util.js";
import { shell, intro, finish } from "../../lib/ui.js";
import { gamePlayers, isParty, collect, phoneWait } from "../../lib/party.js";
import { choose, cpuPlayer, howMany, wait } from "../../lib/tablegame.js";
import { drinkLobby, sips, softMode, SAFE } from "../../lib/drinks.js";
import { chipEl } from "../../lib/players.js";
import { rail } from "../../lib/rail.js";
import { bank } from "../../data/questions.js";
import { DARES } from "../../data/bplines.js";
import { CHALLENGES, challenge, runChallenge, cpuValue, resultText, hitCup, cpuThrow, aimRack, RACK } from "../../lib/bpgames.js";
import { tableSvg, cupsSvg, flyBall } from "../../lib/bptable.js";
import { say, line } from "../../lib/bpcast.js";
import { play as sound } from "../../lib/fx.js";

const ROUNDS = 10;
const CUP_SIPS = { mild: 1, spicy: 2, wild: 3 };
const WORST = 1e6;

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  const opts = drinkLobby({ levels: true, key: "balls-deep" });
  await intro(ui.body, game, { extra: opts,
    rules: ["Two teams, six cups each. Play alone and you take on The House.",
      "Each round the Ref deals three challenges. Whoever got sunk last picks one, then two players face off on their phones.",
      "Lose the challenge, take a sip. Win it, and you get a throw at their cups: flick the ball on your phone.",
      "Get sunk and you drink: 1 sip on Mild, 2 on Spicy, 3 on Wild. Clear their rack, or have the most cups after 10 rounds, to win."] });
  if (!life.alive) return;
  let players = gamePlayers();
  if (!isParty(players)) {
    const local = await howMany(ui.body, { min: 1, max: 8, q: "How many are playing?" });
    if (!life.alive) return;
    if (local.length > 1) players = local;
  }
  const cupSips = CUP_SIPS[opts.level()] || 1;
  const house = cpuPlayer(0, "The House");
  const red = { side: -1, name: "Team Red", ps: [], left: [0, 1, 2, 3, 4, 5], turn: 0 };
  const blue = { side: 1, name: "Team Blue", ps: [], left: [0, 1, 2, 3, 4, 5], turn: 0 };
  if (players.length === 1) { red.ps.push(players[0]); red.name = players[0].name; blue.ps.push(house); blue.name = "The House"; }
  else players.forEach((p, i) => (i % 2 ? blue : red).ps.push(p));
  const teamOf = (p) => (red.ps.includes(p) ? red : blue);

  /* ---------- The TV: a 1920x1080 frame scaled to the screen ---------- */
  const frame = h("div", { class: "bp-frame" });
  frame.innerHTML = `<svg class="bp-svg" viewBox="0 0 1920 1080" aria-hidden="true">${tableSvg()}<g class="bp-cups"></g><g class="bp-fly"></g></svg>`;
  const svg = frame.firstChild;
  const cupsG = svg.querySelector(".bp-cups");
  const cols = { [-1]: h("div", { class: "bp-team left" }), 1: h("div", { class: "bp-team right" }) };
  const stage = h("div", { class: "bp-stage", "aria-live": "polite" });
  frame.append(cols[-1], cols[1], stage);
  ui.body.replaceChildren(frame);
  document.body.classList.add("bp-on"); // hides the quiz Leaders ladder: the team columns sit there
  const fit = () => frame.style.setProperty("--bps", String(Math.min(innerWidth / 1920, innerHeight / 1080)));
  fit();
  addEventListener("resize", fit);
  addEventListener("gamesroom:leave", () => { removeEventListener("resize", fit); mid("", ""); document.body.classList.remove("bp-on"); }, { once: true });

  let glow = null;
  const drawCups = () => { cupsG.innerHTML = cupsSvg({ [-1]: red.left, 1: blue.left }, glow); };
  const drawTeams = (up = []) => {
    for (const t of [red, blue]) {
      cols[t.side].replaceChildren(
        h("span", { class: "bp-cupsn" }, String(t.left.length), h("small", {}, t.left.length === 1 ? "CUP LEFT" : "CUPS LEFT")),
        ...t.ps.map((p) => h("span", { class: "bp-seat" + (up.includes(p) ? " up" : ""), style: { "--c": `var(${p.color})` } }, chipEl(p), p.name)));
    }
  };
  const mid = (icon, text) => {
    const r = rail();
    if (!r) return;
    const m = r.querySelector(".grail-m");
    m.dataset.subject = "";
    if (!text) { delete m.dataset.own; m.replaceChildren(); return; }
    m.dataset.own = "1";
    m.replaceChildren(h("span", { class: "bp-ic" }, icon), h("span", {}, text));
  };
  const hud = (r, thrower) => {
    ui.clearHud();
    ui.hud("Round", `${r} of ${ROUNDS}`);
    ui.hud("Cups", `${red.left.length} v ${blue.left.length}`);
    if (thrower) ui.hud("Throwing", thrower);
  };
  // "You win" / "Kev wins"; teams of more than one (and The House) take "win".
  const wins = (name, many = false) => `${name} ${many || name === "You" || name.startsWith("The ") ? "win" : "wins"}`;
  const show = (...kids) => { stage.replaceChildren(...kids.flat().filter(Boolean)); stage.classList.toggle("on", !!stage.childElementCount); };
  drawCups(); drawTeams();

  /* ---------- Pick a challenge ---------- */
  async function pickChallenge(picker, deal) {
    // On the TV the cards themselves are the buttons (remote: left/right + OK); a phone picker taps them on the phone.
    const tv = !picker.cpu && !picker.remote;
    let pickTv = null;
    const picked = tv ? new Promise((r) => { pickTv = r; }) : null;
    const cards = h("div", { class: "bp-cards" }, deal.map((c) => h(tv ? "button" : "div", { class: "bp-card", type: tv ? "button" : null, "data-id": c.id, onclick: tv ? () => pickTv(c.id) : null },
      h("i", {}, c.icon), h("b", {}, c.name), h("small", {}, c.how))));
    show(h("div", { class: "bp-h" }, "Pick your poison"), h("div", { class: "bp-sub" }, picker.name === "You" ? "You choose" : `${picker.name} chooses`), cards);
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
    mid(c.icon, `${c.name} · ${a.name} v ${b.name}`);
    const host = h("div", { class: "bp-play" });
    const status = h("div", { class: "bp-sub" });
    show(h("div", { class: "bp-h" }, `${c.icon} ${c.name}`), h("div", { class: "bp-vs" }, a.name, h("small", {}, "v"), b.name), h("div", { class: "bp-how" }, c.how), host, status);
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
    const tick = setInterval(() => { const w = waitingOn(); if (!host.childElementCount) status.textContent = w.length ? `Playing on ${w.length > 1 ? "their phones" : w[0].endsWith("House") ? "the house's dime" : "their phone"}: ${w.join(" and ")}` : ""; }, 300);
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
    const row = (p, v) => h("div", { class: "bp-res" + (p === win ? " win" : p === lose ? " lose" : "") }, h("b", {}, p.name), h("span", {}, resultText(id, v)));
    show(h("div", { class: "bp-h" }, win ? wins(win.name) : "Dead heat!"), h("div", { class: "bp-results" }, row(a, va), row(b, vb)),
      h("div", { class: "bp-sip" }, win ? sips(1, lose.name) : sips(1, `${a.name} and ${b.name}`)));
    if (lose && lose.remote) phoneWait(`You lost the ${c.name}. ${sips(1)}.`, lose.id);
    if (win && win.remote) phoneWait(`You won the ${c.name}! Get ready to throw.`, win.id);
    await wait(2600);
    if (win) {
      win.score += 10;
      const said = id === "dare" && lose && res.get(lose.id) >= 10000 ? line("chicken", { name: lose.name }) : id === "quick" && lose && res.get(lose.id) === 9000 ? line("early", { name: lose.name }) : line("win", { name: win.name, other: lose.name });
      show();
      await say(frame, said, { ms: 3400 });
    }
    return win ? { win, lose } : null;
  }

  /* ---------- The throw ---------- */
  async function tvAim(left) {
    const aim = aimRack(left);
    const acts = h("div", { class: "bp-acts" });
    const note = h("div", { class: "bp-sub" }, "Stop the line across the cups you want");
    show(h("div", { class: "bp-h" }, "Line it up"), aim.el, note, acts);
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
    mid("🏓", `${thrower.name} to throw`);
    if (Math.random() < 0.45) await say(frame, line("throw", { name: thrower.name }), { ms: 3000 });
    let shot;
    if (thrower.cpu) {
      show(h("div", { class: "bp-sub big" }, `${thrower.name} is lining it up…`));
      await wait(1400);
      shot = cpuThrow(target.left);
    } else if (thrower.remote) {
      show(h("div", { class: "bp-h" }, `${thrower.name}, throw!`), h("div", { class: "bp-sub" }, "Flick the ball on your phone"));
      const got = await collect([thrower], { kind: "bp", look: "bpthrow", left: target.left, team: target.name }, { ms: 40_000 });
      const v = got.get(thrower.id)?.value;
      shot = v && typeof v.x === "number" ? v : { x: (Math.random() - 0.5) * 0.8, p: 0.2 + Math.random() * 0.6 };
    } else shot = await tvAim(target.left);
    if (!life.alive) return false;
    show();
    const { cup, at } = hitCup(shot.x, shot.p, target.left, 0.12);
    if (cup >= 0) { glow = { side: target.side, cup }; drawCups(); }
    sound("swipe");
    await flyBall(svg, from.side, cup >= 0 ? RACK[cup] : at, cup >= 0);
    sound("ball"); sound(cup >= 0 ? "applause" : "awww", { delay: .25 });
    glow = null;
    if (cup < 0) {
      drawCups();
      await say(frame, line("miss", { name: thrower.name }), { ms: 3000 });
      return false;
    }
    target.left = target.left.filter((i) => i !== cup);
    drawCups(); drawTeams([thrower, drinker]);
    thrower.score += 30;
    // The SUNK! moment, inside the app's top bar and bottom rail.
    const n = cupSips;
    const sunk = h("div", { class: "bp-sunk" },
      h("div", { class: "bp-sunkcup", html: `<svg viewBox="0 0 120 150" aria-hidden="true"><defs><linearGradient id="bpsg" x1="0" x2="1"><stop offset="0" stop-color="#7a0d14"/><stop offset=".28" stop-color="#e0303a"/><stop offset=".42" stop-color="#ff6a6e"/><stop offset=".6" stop-color="#c71f2a"/><stop offset="1" stop-color="#5a080e"/></linearGradient></defs><ellipse cx="60" cy="144" rx="40" ry="6" fill="rgba(0,0,0,.5)"/><path d="M6 22 L24 140 Q60 148 96 140 L114 22 Z" fill="url(#bpsg)"/><path d="M12 62 Q60 72 108 62 M15 82 Q60 92 105 82" stroke="rgba(0,0,0,.28)" stroke-width="3" fill="none"/><ellipse cx="60" cy="22" rx="54" ry="11" fill="#f6f1e6"/><ellipse cx="60" cy="23" rx="47" ry="8" fill="#b81c26"/><ellipse cx="60" cy="25" rx="42" ry="6" fill="#e9a531"/><circle class="b" cx="62" cy="18" r="12" fill="#fffaf0"/></svg>` }),
      h("h2", {}, "SUNK!"),
      h("div", { class: "bp-sunkwho" }, h("b", {}, drinker.name), drinker.name === "You" ? " drink " : " drinks ", h("span", {}, sips(n).replace(/^\S+ Take /, "").replace(/^(\S+) /, "$1 "))));
    sunk.querySelector(".bp-sunkwho span").textContent = `${softMode() ? "🥤" : "🍺"} ${n === 1 ? "1 sip" : n + " sips"}`;
    frame.append(sunk);
    if (drinker.remote) phoneWait(`You got sunk! ${sips(n)}.`, drinker.id);
    if (thrower.remote) phoneWait("SUNK! Balls deep. Nice.", thrower.id);
    await say(frame, line("sunk", { name: thrower.name, other: drinker.name, sips: n === 1 ? "1 sip" : `${n} sips` }), { ms: 3800 });
    sunk.classList.add("out");
    await wait(350);
    sunk.remove();
    drawTeams();
    if (target.left.length === 1) await say(frame, line("last", { team: target.name }), { ms: 3000 });
    return true;
  }

  /* ---------- Rounds ---------- */
  let lastSunk = null;
  const recent = [];
  for (let r = 1; r <= ROUNDS && life.alive && red.left.length && blue.left.length; r++) {
    const a = red.ps[red.turn++ % red.ps.length], b = blue.ps[blue.turn++ % blue.ps.length];
    hud(r);
    drawTeams([a, b]);
    if (r === 1) { mid("🍺", "Balls Deep"); await say(frame, line("open"), { ms: 4200 }); }
    else if (Math.random() < 0.2) await say(frame, line("random"), { ms: 3200 });
    if (!life.alive) return;
    const deal = shuffle(CHALLENGES.filter((c) => !recent.includes(c.id))).slice(0, 3);
    const picker = lastSunk === red ? a : lastSunk === blue ? b : (b.cpu ? a : Math.random() < 0.5 ? a : b);
    mid("🎲", picker.name === "You" ? "You pick the challenge" : `${picker.name} picks the challenge`);
    if (Math.random() < 0.6 && picker.name !== "You") await say(frame, line("pick", { name: picker.name }), { ms: 2800 });
    const id = await pickChallenge(picker, deal);
    if (!life.alive) return;
    recent.push(id); if (recent.length > 4) recent.shift();
    const out = await faceOff(id, a, b);
    if (!life.alive) return;
    if (!out) { show(); await wait(600); continue; }
    const from = teamOf(out.win), target = from === red ? blue : red;
    hud(r, out.win.name);
    const sunk = await throwAt(out.win, from, target, out.lose);
    if (!life.alive) return;
    if (sunk) lastSunk = target;
    hud(r);
  }
  if (!life.alive) return;

  /* ---------- Game over ---------- */
  const winner = red.left.length === blue.left.length ? null : red.left.length > blue.left.length ? red : blue;
  if (winner) for (const p of winner.ps) p.score += 50;
  mid("🏆", winner ? wins(winner.name, winner.ps.length > 1) : "It's a draw");
  show(h("div", { class: "bp-h big" }, winner ? wins(winner.name, winner.ps.length > 1) + "!" : "Dead even!"),
    h("div", { class: "bp-sub" }, winner ? `${red.left.length} cups to ${blue.left.length}. Losers, finish your drinks.` : "Everyone drinks. Obviously."));
  await say(frame, line("over", { team: winner ? winner.name : "Nobody" }), { ms: 4200 });
  if (!life.alive) return;
  mid("", "");
  removeEventListener("resize", fit);
  document.body.classList.remove("bp-on");
  const humans = players.filter((p) => !p.cpu);
  finish(ui.body, game, humans, { lines: [winner ? `${winner.name} took it, ${Math.max(red.left.length, blue.left.length)} cups to ${Math.min(red.left.length, blue.left.length)}.` : "A draw. Everybody drinks.", "10 points a challenge, 30 a cup sunk, 50 for the winning team.", SAFE], onAgain: () => play(root, game) });
}
