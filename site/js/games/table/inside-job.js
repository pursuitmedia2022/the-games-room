// Inside Job (Party hub, Kevin 2026-12-06): a mafia hidden-role game. Most players are the Family; a few are Rats,
// secretly led by the Inside Man, an undercover cop. Each round the Boss picks a Right Hand and everyone votes Trust
// or No Trust. If the pair is trusted, the Boss draws three cards, burns one and slides two across; the Right Hand
// plays one onto the table. Five Business cards and the Family wins. Six Evidence cards and the Feds raid the club.
// Once three Evidence cards are down, making the Inside Man Right Hand also wins it for the Rats; taking the Inside
// Man for a ride wins it for the Family. Evidence cards give the Boss powers: Stakeout (3), Check the Books (4),
// Take a Ride (5, and Walk Away unlocks). Three failed votes in a row and the top card plays itself.
// Party: roles and every secret choice live on the phones, the TV only shows what everyone may see.
// Solo: you and four computer players, your secrets shown on the TV. Sounds: lib/sfx-insidejob.js.
import { h, lifecycle, shuffle } from "../../lib/util.js";
import { shell, intro, finish, nextOrAuto } from "../../lib/ui.js";
import { gamePlayers, isParty, phoneTell } from "../../lib/party.js";
import { choose as chooseT, wait, cpuPlayer } from "../../lib/tablegame.js";
// TV buttons are the gold-bar buttons (lib/marquee.js look, class "mq")
const choose = (pl, cont, o = {}) => chooseT(pl, cont, { ...o, buttons: o.buttons && o.buttons.map((b) => ({ ...b, style: ((b.style || "") + " mq").trim() })) });
import { badge, iconFor } from "../../lib/players.js";
import { tableTheme } from "../../lib/classic3.js";
import { icon, card, back, voteCard, HATS, roleCard, ROLE, KIND, POWERS } from "../../lib/ijart.js";
import { comment, bigEvent, randomLine, cardLine, eventLine } from "../../lib/ijcast.js";
import { sfx } from "../../lib/sfx-insidejob.js";
import { themeSong, musicStart } from "../../lib/music.js";

const CPU_NAMES = ["Big Sal", "Lucky Tony", "Vera", "Mickey", "Dolores", "Fingers", "Rosa"];
export const WIN_B = 5, WIN_E = 6;
/** Rats (not counting the Inside Man) for n players. */
export const ratsFor = (n) => (n <= 6 ? 1 : 2);
/** What happens when the n-th Evidence card goes down. */
export const powerAt = (n) => ({ 3: "peek", 4: "check", 5: "ride" }[n] || null);
/** Deal roles to n players: one Inside Man, some Rats, the rest Family. */
export function dealRoles(n) { return shuffle(["I", ...Array(ratsFor(n)).fill("R"), ...Array(n - 1 - ratsFor(n)).fill("F")]); }
export const newDeck = () => shuffle([..."BBBBBB", ..."EEEEEEEEEEE"]);
const bad = (p) => p.role !== "F";

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  tableTheme("mob");
  themeSong("ratfamily", "insidejob");
  await intro(ui.body, game, {
    rules: ["Most of you are the Family. A few are Rats, led in secret by the Inside Man, an undercover cop. Your role is on your phone.",
      "Each round the Boss picks a Right Hand and everyone votes. Trusted? The Boss burns one of three cards and passes two; the Right Hand plays one.",
      "Five Business cards and the Family wins. Six Evidence cards, or the Inside Man made Right Hand after three, and the Rats win."],
  });
  if (!life.alive) return;
  const music = musicStart("insidejob");
  const humans = gamePlayers();
  const party = isParty(humans);
  const players = humans.slice(0, 8);
  let ci = 0;
  while (players.length < 5) players.push(cpuPlayer(ci, CPU_NAMES[ci++]));
  const roles = dealRoles(players.length);
  players.forEach((p, i) => { p.score = 0; p.role = roles[i]; p.alive = true; p.sus = new Map(); p.knows = new Map(); });
  const insideMan = players.find((p) => p.role === "I");
  // who knows whom: Rats know each other and the Inside Man; the Inside Man knows the Rats only in small games
  for (const p of players) for (const q of players) if (p !== q && bad(p) && bad(q) && (p.role === "R" || players.length <= 6)) p.knows.set(q.id, q.role);
  const me = party ? null : players[0];

  /* ---------- the table (Kevin 2026-12-09, layout A) ----------
     The board runs across the top, the scene (what's happening, your cards to tap, the characters' comment square)
     sits in the middle, and the players sit along the bottom in equal capsules. Each player's vote card is tucked
     behind their capsule; on a vote they rise and turn over one by one. The Boss and Right Hand wear hats on their chips. */
  document.body.classList.add("ij-on");
  const offOn = () => document.body.classList.remove("ij-on");
  window.addEventListener("gamesroom:leave", offOn, { once: true }); window.addEventListener("hashchange", offOn, { once: true });
  const trackB = h("div", { class: "ij-track" }), trackE = h("div", { class: "ij-track" });
  const tracker = h("div", { class: "ij-tracker" }), warn = h("div", { class: "ij-warn" });
  const eye = h("div", { class: "ij-eye", "aria-live": "polite" });
  const stage = h("div", { class: "ij-stage", "aria-live": "polite" });
  const talk = h("div", { class: "ij-talk" });
  const pile = h("div", { class: "ij-pile" });
  const seats = h("div", { class: "ij-seats" });
  const acts = h("div", { class: "tg-actbar ij-acts" });
  const board = h("div", { class: "ij-board" },
    h("div", { class: "ij-row" }, h("div", { class: "ij-lab b" }, h("b", {}, "BUSINESS"), h("small", {}, `${WIN_B} and the Family wins`)), trackB, pile),
    h("div", { class: "ij-row" }, h("div", { class: "ij-lab e" }, h("b", {}, "EVIDENCE"), h("small", {}, `${WIN_E} and the Feds raid the club`)), trackE),
    h("div", { class: "ij-row t" }, h("div", { class: "ij-lab" }), tracker, warn));
  ui.body.replaceChildren(h("div", { class: "ij-wrap" }, board, h("div", { class: "ij-mid" }, h("div", { class: "ij-scene" }, stage), talk), seats));
  // the old rail's three captions now read as one gold eyebrow line above the scene
  const R = { set(l, m) { eye.textContent = [l, m].filter(Boolean).join(" · ").replace(/\bYou IS\b/gi, "You're").replace(/\bYou HAS\b/gi, "You have"); } };

  let B = 0, E = 0, fails = 0, deck = newDeck(), burned = [], walkAway = false, winner = null, why = "", round = 0;
  let lastBoss = null, lastRH = null, boss = null, rh = null;
  const marks = {};
  const alive = () => players.filter((p) => p.alive);

  function drawTracks(lit = null) {
    trackB.replaceChildren(...Array.from({ length: WIN_B }, (_, i) => (i < B ? card("B", { size: 112, lit: lit === "B" && i === B - 1 }) : h("div", { class: "ij-slot" }, h("span", { class: "n" }, String(i + 1))))));
    trackE.replaceChildren(...Array.from({ length: WIN_E }, (_, i) => {
      if (i < E) return card("E", { size: 112, lit: lit === "E" && i === E - 1 });
      const pw = powerAt(i + 1);
      return h("div", { class: "ij-slot" }, pw ? [icon(POWERS[pw][0], 40, 3, "rgba(226,192,127,.6)"), h("small", {}, POWERS[pw][1] + (pw === "ride" ? " + Walk Away" : ""))] : i + 1 === WIN_E ? [icon("badge", 40, 3, "rgba(226,192,127,.6)"), h("small", {}, "Raided")] : h("span", { class: "n" }, String(i + 1)));
    }));
    tracker.replaceChildren(...[1, 2, 3].map((i) => h("span", { class: "ij-dot" + (i <= fails ? " on" : "") })), h("small", {}, "3 failed votes in a row and the top card plays itself"));
    warn.replaceChildren(...(E >= 3 ? [icon("insider", 26, 4, "#8dc4ff"), h("span", {}, "Three Evidence cards are down. If the Inside Man is made Right Hand, the Rats win.")] : []));
    pile.replaceChildren(h("div", { class: "ij-deck" }, h("div", { class: "ij-stack" }, back(84)), h("small", {}, `DECK · ${deck.length}`)), h("div", { class: "ij-deck" }, h("div", { class: "ij-slot sm" }, h("span", { class: "n" }, String(burned.length))), h("small", {}, "BURNED")));
  }
  // one seat per player, kept between redraws so the vote cards can animate
  const seatEls = new Map();
  function seatOf(p) {
    let st = seatEls.get(p.id);
    if (!st) {
      const fin = h("div", { class: "ij-fin" }, back(96), h("div", { class: "ij-fr" }));
      st = { root: h("div", { class: "ij-seat" }), flip: h("div", { class: "ij-flip" }, fin), front: fin.lastChild, cap: h("div", { class: "ij-capw" }) };
      st.root.append(st.flip, st.cap);
      seatEls.set(p.id, st);
    }
    return st;
  }
  function drawSeats(roleTags = false) {
    seats.replaceChildren(...players.map((p) => {
      const st = seatOf(p);
      const mine = roleTags ? ROLE[p.role].short : me && p !== me && me.knows.has(p.id) ? ROLE[me.knows.get(p.id)].short : me && p === me ? ROLE[me.role].short : "";
      const b = badge(p, marks[p.id] || "", mine);
      const hat = !roleTags && p.alive && (p === boss ? "boss" : p === rh ? "rh" : "");
      if (hat) { const t = h("span", { class: "ij-hat " + hat, title: hat === "boss" ? "Boss" : "Right Hand" }); t.innerHTML = HATS[hat]; b.querySelector(".pchip")?.append(t); }
      st.cap.replaceChildren(b);
      st.root.className = "ij-seat" + (p.alive ? "" : " out") + (hat ? " on" : "");
      return st.root;
    }));
  }
  // vote cards: tucked (hidden) -> voted (peeking above the capsule) -> up (fully above) -> shown (turned over)
  const flips = (fn) => players.forEach((p) => fn(seatOf(p).flip, p));
  async function revealVotes(votes, live) {
    flips((f, p) => { f.classList.remove("up", "shown"); f.classList.toggle("voted", live.includes(p)); });
    for (const p of live) seatOf(p).front.replaceChildren(voteCard(votes.get(p.id), { size: 96 }));
    await wait(450);
    flips((f, p) => live.includes(p) && f.classList.add("up"));
    await wait(650);
    for (const p of live) { seatOf(p).flip.classList.add("shown"); await wait(230); }
  }
  const tuckVotes = () => flips((f) => f.classList.remove("up", "shown", "voted"));
  // a local (TV) player taps one of the cards shown in the scene; resolves with its id
  const tapPick = (pairs) => new Promise((res) => { for (const [id, el] of pairs) el.addEventListener("click", () => res(id), { once: true }); window.addEventListener("gamesroom:leave", () => res(null), { once: true }); });
  const hand = (els) => h("div", { class: "ij-cards ij-hand" }, els);
  const vars = () => { const live = alive(); return { name: shuffle(live)[0]?.name, boss: boss?.name, rh: rh?.name }; };
  const say2 = (k, v) => comment(talk, eventLine(k, v || vars()));
  const clean = (kids) => kids.flat().filter((k) => k != null && k !== false && k !== "");
  // the scene in the middle of the table (the board stays up all the time now)
  // Two columns (Kevin 2026-12-09, "a bit crowded"): words and buttons on the left, cards and icons on the right.
  const VIS = /\b(ij-cards|ij-ic|ij-role|ij-card)\b/;
  const say = (...kids) => {
    const all = clean(kids), vis = all.filter((k) => k.nodeType === 1 && VIS.test(k.className)), txt = all.filter((k) => !vis.includes(k));
    stage.classList.toggle("solo", !vis.length);
    stage.replaceChildren(...[h("div", { class: "ij-tcol" }, eye, ...txt, acts), vis.length ? h("div", { class: "ij-vcol" }, ...vis) : null].filter(Boolean));
    stage.classList.remove("in"); void stage.offsetWidth; stage.classList.add("in");
  };
  const boardView = say;
  const line = (t, cls = "") => h("p", { class: "ij-say " + cls }, String(t).replace(/\b(to|with|on) You\b/g, "$1 you"));
  const people = (list) => list.map((q) => ({ id: q.id, name: q.name, icon: q.icon || iconFor(q), color: q.color }));
  // Each phone keeps a waiting screen with its secret role behind a hold-to-peek card.
  const secret = (p) => ({ role: p.role, team: [...p.knows].map(([id, r]) => ({ name: players.find((q) => q.id === id).name, role: r })), alive: p.alive });
  const tellAll = (text) => { if (party) for (const p of players) if (p.remote) phoneTell(p.id, { t: "ij", text, b: B, e: E, ...secret(p) }); };
  const show = (state, mid, right = "") => { R.set(`ROUND ${round}`, mid, right); drawSeats(); };

  /* ---------- asking someone ---------- */
  async function ask(p, { q, buttons, step, extra = {}, tv = null }) {
    if (p.remote) return (await choose([p], acts, { q, buttons, phone: () => ({ look: "ij", step, ...secret(p), b: B, e: E, ...extra }) })).get(p.id);
    if (tv) say(...tv);
    return (await choose([p], acts, { buttons })).get(p.id);
  }

  /* ---------- the computer players ---------- */
  const susOf = (p, q) => (p.knows.has(q.id) ? (p.role === "F" ? (p.knows.get(q.id) === "F" ? -9 : 9) : 0) : p.sus.get(q.id) || 0);
  const leastSus = (p, list) => shuffle(list).sort((a, b) => susOf(p, a) - susOf(p, b))[0];
  const mostSus = (p, list) => shuffle(list).sort((a, b) => susOf(p, b) - susOf(p, a))[0];
  const teammate = (p, q) => p.knows.has(q.id) && bad(p);
  function cpuNominate(p, list) {
    if (bad(p)) {
      if (E >= 3 && list.includes(insideMan) && p !== insideMan) return insideMan;
      const mates = list.filter((q) => teammate(p, q));
      if (mates.length && Math.random() < .5) return shuffle(mates)[0];
    }
    return leastSus(p, list.filter((q) => !teammate(p, q))) || shuffle(list)[0];
  }
  function cpuVote(p) {
    if (bad(p)) { if (E >= 3 && rh === insideMan) return true; if (teammate(p, boss) || teammate(p, rh) || p === boss || p === rh) return true; return Math.random() < .5; }
    if (p === boss || p === rh) return true;
    if (fails === 2) return true;
    return susOf(p, boss) + susOf(p, rh) * 1.3 < 1.6 + Math.random() * .6;
  }
  const cpuBurn = (p, three) => { const want = bad(p) ? "B" : "E"; const i = three.indexOf(want); return i >= 0 ? i : 0; };
  function cpuPlay(p, two) {
    if (bad(p)) { const sneaky = (p === insideMan ? E < 3 && Math.random() < .6 : E < 2 && Math.random() < .3); const want = sneaky ? "B" : "E"; return two.includes(want) ? two.indexOf(want) : 0; }
    return two.includes("B") ? two.indexOf("B") : 0;
  }
  function learn(c, b0, r0) {
    for (const p of players) if (p.cpu && p.role === "F") for (const q of [b0, r0]) if (q && q !== p) p.sus.set(q.id, (p.sus.get(q.id) || 0) + (c === "E" ? (q === r0 ? 1.5 : 1) : -0.5));
  }

  /* ---------- playing a card onto the table ---------- */
  async function enact(c, { chaos = false } = {}) {
    if (c === "B") B++; else E++;
    fails = 0;
    sfx(c === "B" ? "business" : "evidence");
    drawTracks(c);
    boardView(line(chaos ? `The top card plays itself: ${KIND[c].name}.` : `${rh.name} played ${KIND[c].name}.`, c === "B" ? "b" : "e"));
    tellAll(`${KIND[c].name} played. Business ${B} of ${WIN_B}, Evidence ${E} of ${WIN_E}.`);
    show(null, c === "B" ? "BUSINESS PLAYED" : "EVIDENCE PLAYED");
    if (chaos) await wait(2600);
    else await comment(talk, cardLine(c, vars()), { eye: `${KIND[c].name.toUpperCase()} PLAYED · ${c === "B" ? B : E} OF ${c === "B" ? WIN_B : WIN_E}` });
    if (B >= WIN_B) { winner = "F"; why = "Five jobs pulled off. The Family wins!"; return; }
    if (E >= WIN_E) { winner = "R"; why = "Six pieces of evidence. The Feds raid the club and the Rats win!"; return; }
    if (E === 3 && c === "E") { sfx("tension"); await say2("danger"); }
    if (!chaos && c === "E") await power(powerAt(E));
  }

  async function power(pw) {
    if (!pw || !life.alive) return;
    if (pw === "ride") walkAway = true;
    const [ic, name] = POWERS[pw];
    sfx("power");
    say(icon(ic, 90, 3), line(`${name}! ${boss.name} ${pw === "peek" ? "looks at the next three cards" : pw === "check" ? "checks one player's side" : "takes someone for a ride"}.`));
    show(null, name.toUpperCase());
    tellAll(`${boss.name}: ${name}.`);
    await wait(1600);
    while (deck.length < 3) { deck = shuffle([...deck, ...burned]); burned = []; }
    if (pw === "peek") {
      const top = deck.slice(0, 3);
      if (boss.remote) await ask(boss, { q: "Stakeout: the next three cards", buttons: [{ id: "ok", label: "Got it" }], step: "peek", extra: { cards: top } });
      else if (boss === me) { say(line("Stakeout: the next three cards, top first."), h("div", { class: "ij-cards" }, top.map((c) => card(c, { size: 110 })))); await choose([me], acts, { buttons: [{ id: "ok", label: "Got it" }] }); }
      else await wait(1200);
      return;
    }
    const list = alive().filter((q) => q !== boss);
    let who;
    const q = pw === "check" ? "Check the Books: whose side do you want to see?" : "Take a Ride: who goes?";
    if (boss.cpu) { await wait(1400); who = pw === "check" ? mostSus(boss, list.filter((x) => !boss.knows.has(x.id))) || shuffle(list)[0] : bad(boss) ? shuffle(list.filter((x) => !teammate(boss, x)))[0] || shuffle(list)[0] : mostSus(boss, list); }
    else { const id = await ask(boss, { q, buttons: list.map((x) => ({ id: x.id, label: x.name })), step: "pick", extra: { q, people: people(list), ic } , tv: [line(q)] }); who = list.find((x) => x.id === id) || list[0]; }
    if (!life.alive) return;
    if (pw === "check") {
      const side = who.role === "F" ? "F" : "R";
      boss.knows.set(who.id, side);
      if (boss.remote) await ask(boss, { q: `${who.name} is ${side === "F" ? "Family" : "a Rat"}`, buttons: [{ id: "ok", label: "Got it" }], step: "checked", extra: { who: people([who])[0], side } });
      else if (boss === me) { say(line(`${who.name} is ${side === "F" ? "Family" : "with the Rats"}.`, side === "F" ? "b" : "e")); await choose([me], acts, { buttons: [{ id: "ok", label: "Got it" }] }); }
      say(line(`${boss.name} checked the books on ${who.name}.`)); await wait(1600);
    } else {
      who.alive = false;
      sfx("ride");
      say(icon("car", 90, 3), line(`${who.name} has been taken for a ride.`));
      show(null, `${who.name} TAKEN FOR A RIDE`);
      drawSeats();
      if (who.remote) phoneTell(who.id, { t: "ij", text: "You've been taken for a ride. You're out, so no talking!", b: B, e: E, ...secret(who) });
      await bigEvent(eventLine(who === insideMan ? "imride" : "ride", { name: who.name }), { eye: "TAKEN FOR A RIDE", sub: who === insideMan ? `${who.name} was the Inside Man. The Family wins.` : `${who.name} is out. No talking from the back seat.` });
      if (who === insideMan) { winner = "F"; why = `${who.name} was the Inside Man! The Family wins.`; }
    }
  }

  /* ---------- the rounds ---------- */
  drawTracks(); drawSeats();
  // everyone looks at their role
  sfx("role");
  say(line("Everyone, check your phone for your secret role."));
  R.set("", "CHECK YOUR ROLE", "");
  for (const p of players) if (p.remote) phoneTell(p.id, { t: "ij", text: "", b: 0, e: 0, ...secret(p) });
  const roleJobs = players.filter((p) => p.remote).map((p) => choose([p], null, { q: "Your secret role", buttons: [{ id: "ok", label: "Got it" }], phone: () => ({ look: "ij", step: "role", ...secret(p), b: 0, e: 0 }) }));
  if (me) {
    const team = [...me.knows].map(([id, r]) => `${players.find((q) => q.id === id).name} (${ROLE[r].short})`);
    say(h("div", { class: "ij-cards" }, roleCard(me.role, 150)), line(me.role === "F" ? "You're Family. Find the Rats and keep the evidence off the table." : me.role === "I" ? "You're the Inside Man, an undercover cop. Get made Right Hand once three Evidence cards are down, or get six down." : "You're a Rat. Help the Inside Man: get Evidence on the table, or get the Inside Man made Right Hand after three."),
      team.length ? line(`On your side: ${team.join(", ")}.`, "e") : null);
    roleJobs.push(choose([me], acts, { buttons: [{ id: "ok", label: "Got it" }] }));
  }
  await Promise.all(roleJobs);
  if (!life.alive) return;
  let bi = Math.floor(Math.random() * players.length);
  for (let guard = 0; guard < 80 && !winner && life.alive; guard++) {
    round++;
    while (!players[bi % players.length].alive) bi++;
    boss = players[bi++ % players.length]; rh = null;
    for (const k in marks) delete marks[k];
    tuckVotes();
    drawTracks();
    const live = alive();
    const eligible = live.filter((q) => q !== boss && q !== lastRH && !(live.length > 5 && q === lastBoss));
    show(null, `${boss.name} IS THE BOSS`, `DECK ${deck.length}`);
    boardView(h("div", { class: "ij-head" }, boss === me ? "You're the Boss. Pick your Right Hand." : `${boss.name} is the Boss, picking a Right Hand…`));
    tellAll(`${boss.name} is the Boss, picking a Right Hand…`);
    let pick;
    if (boss.cpu) { if (round > 1 && Math.random() < .45) await comment(talk, randomLine(vars())); else await wait(1600); pick = cpuNominate(boss, eligible); }
    else { const id = await ask(boss, { q: "Pick your Right Hand", buttons: eligible.map((x) => ({ id: x.id, label: x.name })), step: "pick", extra: { q: "Pick your Right Hand", people: people(eligible), ic: "fedora" }, tv: [h("div", { class: "ij-head" }, "You're the Boss. Pick your Right Hand.")] }); pick = eligible.find((x) => x.id === id) || eligible[0]; }
    if (!life.alive) return;
    rh = pick;
    sfx("nominate");
    show(null, `${boss.name} PICKED ${rh.name} · VOTE NOW`);
    say(h("div", { class: "ij-head" }, `${boss === me ? "You want" : boss.name + " wants"} ${rh === me ? "you" : rh.name} as Right Hand.`), line("Everyone votes: Trust or No Trust?"));
    tellAll(`${boss.name} wants ${rh.name} as Right Hand.`);

    // vote: phones all at once; a player at the TV taps the Trust or No Trust card
    const voters = live.filter((p) => !p.cpu);
    const remoteV = voters.filter((p) => p.remote), localV = voters.filter((p) => !p.remote);
    const res = new Map();
    const jobs = [];
    if (remoteV.length) jobs.push(choose(remoteV, acts, { q: `${boss.name} wants ${rh.name} as Right Hand`, ms: party ? 60000 : 0, buttons: [{ id: "yes", label: "Trust" }, { id: "no", label: "No Trust", style: "alt" }],
      phone: (p) => ({ look: "ij", step: "vote", ...secret(p), b: B, e: E, boss: people([boss])[0], rh: people([rh])[0] }) }).then((m) => m.forEach((v, k) => res.set(k, v))));
    if (localV.length) jobs.push((async () => { for (const p of localV) {
      const y = voteCard(true, { size: 112, onPick: () => {} }), n = voteCard(false, { size: 112, onPick: () => {} });
      say(h("div", { class: "ij-head" }, `${boss === me ? "You want" : boss.name + " wants"} ${rh === me ? "you" : rh.name} as Right Hand.`), line(localV.length > 1 ? `${p.name}, your vote. Tap a card.` : "Your vote. Tap a card."), hand([y, n]));
      res.set(p.id, await tapPick([["yes", y], ["no", n]]));
      say(h("div", { class: "ij-head" }, `${boss === me ? "You want" : boss.name + " wants"} ${rh === me ? "you" : rh.name} as Right Hand.`), line("Everyone votes: Trust or No Trust?"));
    } })());
    await Promise.all(jobs);
    if (!life.alive) return;
    sfx("vote");
    const votes = new Map(live.map((p) => [p.id, p.cpu ? cpuVote(p) : res.get(p.id) !== "no"]));
    await wait(300);
    sfx("reveal");
    await revealVotes(votes, live);
    const yes = [...votes.values()].filter(Boolean).length, no = live.length - yes;
    const passed = yes > live.length / 2;
    show(null, passed ? `TRUSTED · ${yes} TO ${no}` : `NO TRUST · ${yes} TO ${no}`);
    say(h("div", { class: "ij-head" }, passed ? "Trusted, " : "No trust, ", h("em", { class: passed ? "y" : "n" }, `${yes} to ${no}`), "."), line(passed ? `${rh === me ? "You are" : rh.name + " is"} Right Hand. ${boss === me ? "You draw" : boss.name + " draws"} three cards.` : `${boss.name}'s pick is voted down.`));
    sfx(passed ? "trust" : "noTrust");
    await wait(2400);
    tuckVotes();
    if (!passed) {
      fails++; drawTracks();
      boardView(line(fails >= 3 ? "Three failed votes. The top card plays itself!" : `No trust. ${fails} of 3 failed votes.`, "e"));
      if (fails >= 3) await say2("chaos");
      else if (Math.random() < .6) await comment(talk, eventLine("notrust", vars()), { eye: `NO TRUST · ${fails} OF 3` });
      else await wait(1800);
      if (fails >= 3) {
        sfx("chaos");
        while (deck.length < 1) { deck = shuffle([...burned]); burned = []; }
        const c = deck.shift(); lastBoss = lastRH = null;
        await enact(c, { chaos: true }); fails = 0; drawTracks();
      }
      continue;
    }
    if (E >= 3 && rh === insideMan) { winner = "R"; why = `${rh.name} was the Inside Man, now the Right Hand. The Rats win!`; await bigEvent(eventLine("imrh", vars()), { eye: "THE INSIDE MAN IS RIGHT HAND", sub: why }); break; }
    lastBoss = boss; lastRH = rh; fails = 0; drawTracks();

    // the Boss draws three and burns one
    while (deck.length < 3) { deck = shuffle([...deck, ...burned]); burned = []; }
    const three = deck.splice(0, 3);
    sfx("draw"); drawTracks();
    show(null, `${boss.name} IS BURNING A CARD`);
    tellAll(`${boss.name} is looking at three cards…`);
    say(h("div", { class: "ij-cards" }, three.map(() => back(110))), line(`${boss.name} looks at three cards, burns one and passes two to ${rh.name}.`));
    let bIdx;
    if (boss.cpu) { await wait(1800); bIdx = cpuBurn(boss, three); }
    else if (boss.remote) { const v = await ask(boss, { q: "Burn one card", buttons: three.map((c, i) => ({ id: "c" + i, label: `Burn ${KIND[c].name}` })), step: "burn", extra: { cards: three, to: rh.name } }); bIdx = Math.max(0, Math.min(2, Number(String(v || "c0").slice(1)) || 0)); }
    else { const els = three.map((c) => card(c, { size: 132, onPick: () => {} })); say(line(`Your three cards. Tap one to burn, the other two go to ${rh.name}.`), hand(els)); const v = await tapPick(els.map((el, i) => ["c" + i, el])); bIdx = Number(String(v || "c0").slice(1)) || 0; }
    if (!life.alive) return;
    burned.push(three[bIdx]);
    const two = three.filter((_, i) => i !== bIdx);
    sfx("burn"); drawTracks();
    say(h("div", { class: "ij-cards" }, back(110), back(110)), line(`One card burned. Two slide across to ${rh.name}.`));
    await wait(1400); sfx("pass");
    show(null, `${rh.name} IS PLAYING A CARD`);
    tellAll(`${rh.name} is choosing a card to play…`);

    // the Right Hand plays one (or asks to walk away)
    let pick2;
    const walkBtn = walkAway ? [{ id: "walk", label: "Walk away", style: "alt" }] : [];
    if (rh.cpu) { await wait(1800); pick2 = rh.role === "F" && walkAway && two.every((c) => c === "E") ? "walk" : cpuPlay(rh, two); }
    else if (rh.remote) { const v = await ask(rh, { q: "Play one card", buttons: [...two.map((c, i) => ({ id: "c" + i, label: `Play ${KIND[c].name}` })), ...walkBtn], step: "play", extra: { cards: two, from: boss.name, walk: walkAway } }); pick2 = v === "walk" ? "walk" : Number(String(v || "c0").slice(1)) || 0; }
    else {
      const els = two.map((c) => card(c, { size: 140, onPick: () => {} }));
      say(line(`${boss.name} passed you these. Tap one to play.`), hand(els));
      const walkJob = walkBtn.length ? choose([rh], acts, { buttons: walkBtn }).then((m) => m.get(rh.id)) : new Promise(() => {});
      const v = await Promise.race([tapPick(els.map((el, i) => ["c" + i, el])), walkJob]);
      acts.querySelectorAll(".tg-actions").forEach((x) => x.remove());
      pick2 = v === "walk" ? "walk" : Number(String(v || "c0").slice(1)) || 0;
    }
    if (!life.alive) return;
    if (pick2 === "walk") {
      say(line(`${rh.name} wants to walk away from both cards. ${boss.name}, agree?`));
      show(null, `${rh.name} WANTS TO WALK AWAY`);
      let ok;
      if (boss.cpu) { await wait(1400); ok = boss.role === "F" && two.every((c) => c === "E"); }
      else ok = (await ask(boss, { q: `${rh.name} wants to walk away from both cards`, buttons: [{ id: "yes", label: "Agree, bin both" }, { id: "no", label: "No, play one", style: "alt" }], step: "agree", extra: { rh: rh.name }, tv: [line(`${rh.name} wants to walk away from both cards. Agree?`)] })) === "yes";
      if (!life.alive) return;
      if (ok) {
        burned.push(...two); fails++; sfx("burn"); drawTracks();
        boardView(line("Both cards binned. Nothing played.")); await wait(1800);
        if (fails >= 3) { sfx("chaos"); while (deck.length < 1) { deck = shuffle([...burned]); burned = []; } const c = deck.shift(); lastBoss = lastRH = null; await enact(c, { chaos: true }); fails = 0; drawTracks(); }
        continue;
      }
      say(line(`${boss.name} said no. ${rh.name} has to play one.`));
      if (rh.cpu) pick2 = cpuPlay(rh, two);
      else { const v = await ask(rh, { q: "Play one card", buttons: two.map((c, i) => ({ id: "c" + i, label: `Play ${KIND[c].name}` })), step: "play", extra: { cards: two, from: boss.name, walk: false } }); pick2 = Number(String(v || "c0").slice(1)) || 0; }
      if (!life.alive) return;
    }
    const c = two[pick2] || two[0];
    burned.push(two.find((_, i) => i !== pick2) ?? two[1]);
    learn(c, boss, rh);
    await enact(c);
  }
  if (!life.alive) return;

  /* ---------- the end: everyone's role revealed ---------- */
  sfx(winner === "R" ? "ratsWin" : "familyWin");
  const won = (p) => (winner === "R" ? bad(p) : p.role === "F");
  for (const p of players) if (won(p)) p.score += 500 + (p.alive ? 100 : 0);
  R.set(`ROUND ${round}`, winner === "R" ? "THE RATS WIN" : "THE FAMILY WINS", "");
  boss = rh = null;
  for (const p of players) marks[p.id] = won(p) ? "good" : "bad";
  tuckVotes(); drawSeats(true);
  if (winner === "F" && !why.includes("Inside Man")) await bigEvent(eventLine("family", vars()), { eye: "THE FAMILY WINS", sub: why });
  else if (winner === "R" && E >= WIN_E) await bigEvent(eventLine("raid", vars()), { eye: "THE FEDS RAID THE CLUB", sub: `The Rats win. ${insideMan.name} was the Inside Man.` });
  if (!life.alive) return;
  say(icon(winner === "R" ? "badge" : "rose", 100, 3, winner === "R" ? "#5aa8ff" : "#ff6b6b"), line(why || (winner === "R" ? "The Rats win." : "The Family wins."), winner === "R" ? "e" : "b"),
    line(`The Inside Man was ${insideMan.name}. ${players.filter((p) => p.role === "R").map((p) => p.name).join(" and ")} ${ratsFor(players.length) > 1 ? "were the Rats" : "was the Rat"}.`));
  const mine = me ? (won(me) ? "good" : "bad") : "";
  acts.replaceChildren(h("div", { class: "feedback tg-verdict " + mine }, winner === "R" ? "The Feds win this one." : "The Family stays in business."));
  tellAll(`${why} The Inside Man was ${insideMan.name}.`);
  await nextOrAuto(acts, humans, "See scores", 9000);
  if (!life.alive) return;
  music(); themeSong("ratchorus", "menu"); // the chorus once more, then the lounge music
  finish(ui.body, game, humans.slice(0, 8), { lines: [why, "500 for being on the winning side, plus 100 if you made it to the end."], onAgain: () => play(root, game) });
}
