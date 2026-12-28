// Dinner with the Enemy (his pick of name, Fake Moustache while it was being made; Board Games; still "inside-job" inside, so old scores and trophies carry on). Kevin 2026-12-28: "Im not in love with
// inside job. I wanted this to be nazis vs the west", then "i like the fake moustache visual... but i want the secret hitler game to be the game".
// So: a hidden-role game with that game's rules in our own names, words and pictures. Most of the guests at a Nazi banquet are Allied agents
// in bad moustaches; a few are real Nazis, led in secret by Field Marshal von Strudel, who is at the table in disguise.
// Each course a new Host picks a Waiter and everybody votes with their glass: raise it or smash it. Voted in, the Host gets three dishes from
// the kitchen, bins one and passes two; the Waiter serves one. Five secret plans and the Allies win. Six burnt pretzels and the Nazis win.
// Once three pretzels are out, making the Field Marshal Waiter wins it for the Nazis too; throwing him out in the snow wins it for the Allies.
// Pretzels give the Host powers, more of them with 7 or 8 at the table (powerAt). Three failed votes in a row and the kitchen serves its top dish.
// After five pretzels the Waiter may ask to send both dishes back. The Nazis know each other; the Field Marshal knows them only with 5 or 6 players.
// Party: roles and every secret choice live on the phones, the TV only shows what everybody may see. Solo: you and five computer players; fewer than five people are made up to six, which also fills the middle of the table.
// The hall is lib/fmstage.js, the guests data/fmcast.js, the phones phone/fakemoustache.js, the looks css/fakemoustache.css, sounds lib/sfx-fakemoustache.js.
import { lifecycle, shuffle } from "../../lib/util.js";
import { shell, intro, finish, nextOrAuto } from "../../lib/ui.js";
import { mark } from "../../lib/trophies.js";
import { gamePlayers, isParty, phoneTell, phoneWait } from "../../lib/party.js";
import { choose, wait, cpuPlayer } from "../../lib/tablegame.js";
import { tableTheme } from "../../lib/classic3.js";
import { DISH, ROLE, glass } from "../../lib/fmart.js";
import { banquet } from "../../lib/fmstage.js";
import { CAST, WHO, spareCast } from "../../data/fmcast.js";
import { sfx } from "../../lib/sfx-fakemoustache.js";
import { themeSong, musicStart } from "../../lib/music.js";
import { curtainsOpen } from "../../lib/curtain.js";
import { brief } from "../../lib/brief.js";
import { step } from "../../lib/trace.js";

export const WIN_P = 5, WIN_Z = 6;
/** Nazis (not counting the Field Marshal) for n players. */
export const nazisFor = (n) => (n <= 6 ? 1 : 2);
/** What the Host must do when the z-th pretzel is served, with n players at the start: look in the kitchen, tug a moustache, pass the bell, or throw somebody out. */
export const powerAt = (z, n) => (n <= 6 ? { 3: "look", 4: "snow", 5: "snow" } : { 2: "tug", 3: "bell", 4: "snow", 5: "snow" })[z] || null;
/** Deal roles to n players: one Field Marshal, some Nazis, the rest Allies. */
export function dealRoles(n) { return shuffle(["L", ...Array(nazisFor(n)).fill("N"), ...Array(n - 1 - nazisFor(n)).fill("A")]); }
export const newKitchen = () => shuffle([..."PPPPPP", ..."ZZZZZZZZZZZ"]);
const bad = (p) => p.role !== "A";
const POWER = {
  look: { name: "A look in the kitchen", say: "looks|look at the next three dishes.", q: "" },
  tug: { name: "Tug a moustache", say: "gets|get to feel if one moustache is real.", q: "Whose moustache do you tug?" },
  bell: { name: "Pass the dinner bell", say: "chooses|choose who hosts the next course.", q: "Who hosts the next course?" },
  snow: { name: "Out in the snow", say: "must|must throw somebody out.", q: "Who goes out in the snow?" },
};

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  tableTheme("mob");
  themeSong("insidejob", "insidejob");
  await intro(ui.body, game, {
    rules: ["Most of you are Allied agents in fake moustaches. A few are real Nazis, led in secret by the Field Marshal. Your side is on your phone.",
      "Each course the Host picks a Waiter and everybody votes. Voted in? The Host bins one of three dishes and passes two; the Waiter serves one.",
      "Five secret plans and the Allies win. Six pretzels, or the Field Marshal made Waiter after three, and the Nazis win.",
      "Pretzels give the Host powers: a look in the kitchen, a tug on a moustache, or throwing somebody out in the snow."],
  });
  if (!life.alive) return;
  const humans = gamePlayers(), party = isParty(humans), S = banquet();
  step(game.id, "hall");
  ui.body.replaceChildren(S.el); S.begin();
  document.body.dataset.felt = "lk-banquet";
  addEventListener("gamesroom:leave", S.off, { once: true }); addEventListener("hashchange", S.off, { once: true });
  await curtainsOpen(); if (!life.alive) return;
  const music = musicStart("insidejob");
  await brief(game); if (!life.alive) return;

  /* ---------- everybody picks a disguise ---------- */
  let players = humans.slice(0, 8);
  const me = party ? null : players[0], gone = {}, L = S.lineUp();
  if (me) players = [me];
  players.forEach((p) => { p.who = null; });
  if (me) {
    me.who = await L.pick(); if (!life.alive) return;
    gone[me.who] = me.name; L.take(me.who, me); sfx("nominate"); await wait(900);
  } else {
    S.say("Pick your disguise", "On your phone. One of each, first in gets them.");
    await Promise.all(players.map(async (p) => {
      for (let beaten = ""; !p.who && life.alive;) {
        const got = p.remote ? (await choose([p], null, { q: "Pick your disguise", buttons: [{ id: "auto", label: "Surprise me" }], phone: () => ({ look: "fm", step: "cast", taken: { ...gone }, beaten }) })).get(p.id) : null;
        const id = CAST.some((c) => c.id === got) ? got : spareCast(Object.keys(gone));
        if (gone[id]) { beaten = id; continue; }
        gone[id] = p.name; p.who = id; if (!life.alive) return;
        sfx("nominate"); L.show(id); L.take(id, p);
        for (const q of players) if (q !== p && !q.who && q.remote) phoneTell(q.id, { t: "fmcast", taken: gone });
        if (p.remote) phoneWait(`You’re ${WHO[id].name} tonight. Watch the TV!`, p.id);
      }
    }));
  }
  if (!life.alive) return;
  for (let i = 0, full = players.length < 5 ? 6 : 0; players.length < full; i++) { const p = cpuPlayer(i, players); p.who = spareCast(Object.keys(gone)); p.name = WHO[p.who].short; gone[p.who] = p.name; players.push(p); if (me) { L.take(p.who, p); await wait(420); } }
  await wait(1500); L.done();
  if (!life.alive) return;
  players = CAST.map((c) => players.find((p) => p.who === c.id)).filter(Boolean); // in the order they sit
  const N = players.length, roles = dealRoles(N);
  players.forEach((p, i) => { p.score = 0; p.role = roles[i]; p.alive = true; p.sus = new Map(); p.knows = new Map(); });
  const leader = players.find((p) => p.role === "L");
  // who knows whom: the Nazis know each other and the Field Marshal; he knows them only in small games
  for (const p of players) for (const q of players) if (p !== q && bad(p) && bad(q) && (p.role === "N" || N <= 6)) p.knows.set(q.id, q.role);
  S.seats(players);

  /* ---------- the table ---------- */
  let plans = 0, pretzels = 0, fails = 0, kitchen = newKitchen(), binned = [], winner = null, why = "", course = 0;
  let lastHost = null, lastWaiter = null, host = null, waiter = null, bell = null;
  const acts = S.acts, alive = () => players.filter((p) => p.alive), tugged = new Set();
  const is = (p, a, b) => (p === me ? `You ${b}` : `${p.name} ${a}`), whom = (p) => (p === me ? "you" : p.name); // "Tom wants", "You want"
  const drawTags = () => S.tags((p) => {
    if (p === host) return ["Host", "host"]; if (p === waiter) return ["Waiter", "waiter"];
    const r = me && (p === me ? me.role : me.knows.get(p.id)); return r ? [r === "side" ? "Nazi" : ROLE[r].short, r === "A" ? "ally" : "nazi"] : null;
  });
  const vars = () => ({ host: host?.name, waiter: waiter?.name });
  const people = (list) => list.map((q) => ({ id: q.id, name: q.name, who: q.who }));
  // each phone keeps a waiting screen with its secret side behind a hold-to-see card
  const secret = (p) => ({ role: p.role, who: p.who, team: [...p.knows].filter(([, r]) => bad(p) && r !== "A").map(([id, r]) => { const q = players.find((x) => x.id === id); return { name: q.name, who: q.who, role: r === "side" ? "N" : r }; }), alive: p.alive, b: plans, e: pretzels, fails });
  const tellAll = (text) => { if (party) for (const p of players) if (p.remote) phoneTell(p.id, { t: "fm", text, ...secret(p) }); };
  // a player at the TV taps one of the things on show; resolves with its number
  const tap = (els) => new Promise((res) => { S.deal(els); els.forEach((el, i) => el.addEventListener("click", () => res(i), { once: true })); addEventListener("gamesroom:leave", () => res(0), { once: true }); });
  const topUp = (n) => { if (kitchen.length < n) { kitchen = shuffle([...kitchen, ...binned]); binned = []; } };

  /* ---------- asking somebody ---------- */
  const ask = async (p, { q, buttons, step: s, extra = {} }) => (await choose([p], acts, { q, buttons, ...(p.remote ? { phone: () => ({ look: "fm", step: s, ...secret(p), ...extra }) } : {}) })).get(p.id);
  /** Choose a player: on their phone, or by tapping somebody at the table. */
  async function askWho(p, list, act, q, sub = "") {
    if (!p.remote) return S.pickSeat(list);
    const id = await ask(p, { q, buttons: list.map((x) => ({ id: x.id, label: x.name })), step: "pick", extra: { q, sub, people: people(list), act } });
    return list.find((x) => x.id === id) || null;
  }
  const number = (v, n) => Math.max(0, Math.min(n, Number(String(v || "c0").slice(1)) || 0));

  /* ---------- the computer players ---------- */
  const teammate = (p, q) => bad(p) && p.knows.has(q.id) && p.knows.get(q.id) !== "A";
  const susOf = (p, q) => (p.knows.has(q.id) ? (p.knows.get(q.id) === "A" ? -9 : bad(p) ? 0 : 9) : p.sus.get(q.id) || 0);
  const leastSus = (p, list) => shuffle(list).sort((a, b) => susOf(p, a) - susOf(p, b))[0], mostSus = (p, list) => shuffle(list).sort((a, b) => susOf(p, b) - susOf(p, a))[0];
  function cpuNominate(p, list) {
    if (bad(p)) {
      if (pretzels >= 3 && list.includes(leader) && p.knows.has(leader.id)) return leader;
      const mates = list.filter((q) => teammate(p, q)); if (mates.length && Math.random() < .5) return shuffle(mates)[0];
    }
    return leastSus(p, list.filter((q) => !teammate(p, q))) || shuffle(list)[0];
  }
  function cpuVote(p) {
    if (p === host || p === waiter) return true;
    if (bad(p)) { if (pretzels >= 3 && waiter === leader && p.knows.has(leader.id)) return true; return teammate(p, host) || teammate(p, waiter) || Math.random() < .5; }
    if (fails === 2) return true;
    return susOf(p, host) + susOf(p, waiter) * 1.3 < 1.6 + Math.random() * .6;
  }
  const cpuBin = (p, three) => Math.max(0, three.indexOf(bad(p) ? "P" : "Z"));
  function cpuServe(p, two) {
    if (!bad(p)) return Math.max(0, two.indexOf("P"));
    const sneaky = p === leader ? pretzels < 3 && Math.random() < .6 : pretzels < 2 && Math.random() < .3;
    return Math.max(0, two.indexOf(sneaky ? "P" : "Z"));
  }
  function learn(c) { for (const p of players) if (p.cpu && !bad(p)) for (const q of [host, waiter]) if (q && q !== p) p.sus.set(q.id, (p.sus.get(q.id) || 0) + (c === "Z" ? (q === waiter ? 1.5 : 1) : -.5)); }

  /* ---------- a dish is served ---------- */
  async function serve(c, chaos = false) {
    if (c === "P") plans++; else pretzels++;
    fails = 0;
    S.say(chaos ? "The kitchen serves the top dish" : is(waiter, "serves…", "serve…"), "");
    const left = c === "P" ? WIN_P - plans : WIN_Z - pretzels;
    await S.serve(c, plans, pretzels, () => {
      sfx(c === "P" ? "plan" : "pretzel");
      S.say(c === "P" ? "Secret plans!" : pretzels > 1 ? "Another pretzel!" : "A burnt pretzel!", c === "P" ? (left > 1 ? `The Allies have ${plans} of ${WIN_P}.` : left ? "One more and the Allies win." : "That’s all five!") : left > 1 ? (chaos ? "Blame the kitchen." : `${is(waiter, "blames", "blame")} ${whom(host)}.`) : left ? "One more and the Nazis win." : "That’s all six!");
    });
    if (!life.alive) return;
    tellAll(`${DISH[c].name} served.`);
    if (plans >= WIN_P) { winner = "A"; why = "All five secret plans are out of the building. The Allies win!"; return; }
    if (pretzels >= WIN_Z) { winner = "N"; why = "Six burnt pretzels. The Nazis win!"; return; }
    if (pretzels === 3 && c === "Z") { sfx("danger"); await S.speak("leader", S.portrait("danger")); S.say("Careful who you make Waiter now", "If it’s the Field Marshal, the Nazis win."); await wait(3600); }
    else if (!chaos && Math.random() < .6) await S.speak("leader", S.portrait(c === "P" ? "plan" : "pretzel"));
    if (!life.alive) return;
    if (pretzels === 5 && c === "Z") { S.say("Dishes can go back now", "From here on the Waiter may ask to send both back to the kitchen."); await wait(3400); }
    if (!chaos && c === "Z") await power(powerAt(pretzels, N));
  }

  async function power(k) {
    if (!k || !life.alive) return;
    const { name, say, q } = POWER[k], [they, you] = say.split("|"), verb = you.split(" ")[0], rest = you.slice(verb.length + 1);
    sfx("power"); drawTags();
    S.say(name, host === me ? `You ${verb} ${rest}` : `${host.name} ${they} ${rest}`); tellAll(`${host.name}: ${name.toLowerCase()}.`);
    await wait(2600); topUp(3); if (!life.alive) return;
    if (k === "look") {
      const top = kitchen.slice(0, 3);
      if (host.remote) await ask(host, { q: "The next three dishes", buttons: [{ id: "ok", label: "Got it" }], step: "look", extra: { cards: top } });
      else if (host === me) { S.say("Next out of the kitchen, top one first"); S.deal(top.map((c) => S.dish(c))); await choose([me], acts, { buttons: [{ id: "ok", label: "Got it" }] }); S.hush(); }
      else await wait(900);
      if (!life.alive) return;
      S.say(`${is(host, "knows", "know")} what’s coming`, "Whether you believe what you hear is up to you."); await wait(2400); return;
    }
    const list = alive().filter((p) => p !== host && !(k === "tug" && tugged.has(p)));
    let who;
    if (host.cpu) { await wait(1200); who = k === "bell" ? cpuNominate(host, list) : k === "tug" ? mostSus(host, list.filter((x) => !host.knows.has(x.id))) || shuffle(list)[0] : bad(host) ? shuffle(list.filter((x) => !teammate(host, x)))[0] || shuffle(list)[0] : mostSus(host, list); }
    else { if (host === me) S.say(q, "Choose somebody at the table."); who = (await askWho(host, list, k, q)) || list[0]; }
    if (!life.alive) return;
    if (k === "bell") { bell = who; sfx("bell"); S.say(`${is(who, "hosts", "host")} the next course`, "After that it goes round the table as before."); S.look(who, "wow"); await wait(2800); S.look(who, "idle"); return; }
    if (k === "tug") {
      const side = bad(who) ? "N" : "A"; tugged.add(who); host.knows.set(who.id, bad(host) && host.knows.has(who.id) ? host.knows.get(who.id) : side === "A" ? "A" : "side");
      S.say(`${is(host, "tugs", "tug")} ${who === me ? "your" : who.name + "’s"} moustache`, `Only ${whom(host)} felt whether it moved.`);
      const feel = host.remote ? ask(host, { q: side === "A" ? "It came off" : "It won’t budge", buttons: [{ id: "ok", label: "Let go" }], step: "tugged", extra: { whom: people([who])[0], side } }) : null;
      await S.tug(who, () => sfx("tug")); if (!life.alive) return;
      if (host === me) { S.say(side === "A" ? "It came off in your fingers" : "It won’t budge", side === "A" ? `${who.name} is an Ally. Only you know.` : `${who.name} is with the Nazis. Only you know.`); drawTags(); await choose([me], acts, { buttons: [{ id: "ok", label: "Let go" }] }); }
      else await feel;
      S.lean(); S.look(who, "idle"); if (!life.alive) return;
      S.say(`${is(host, "knows", "know")} if ${who === me ? "yours" : who.name + "’s"} is real`, host === me ? "Tell the truth, or don’t." : "Whether you believe what you hear is up to you."); await wait(2800); return;
    }
    who.alive = false;
    S.say(`${is(who, "is", "are")} going out in the snow`, `${host === me ? "You" : host.name} opened the door.`);
    await S.throwOut(who, () => sfx("snow")); if (!life.alive) return; drawTags();
    if (who.remote) phoneTell(who.id, { t: "fm", text: "", ...secret(who) });
    if (who === leader) { sfx("gasp"); winner = "A"; why = `${is(who, "was", "were")} the Field Marshal, and now he’s in the snow. The Allies win!`; return; }
    await S.speak("leader", S.portrait("thrown")); if (!life.alive) return;
    S.say(`${is(who, "wasn’t", "weren’t")} the Field Marshal`, "So he’s still at the table."); await wait(2600);
  }

  async function kitchenDecides() {
    sfx("chaos"); await S.speak("leader", S.portrait("chaos")); if (!life.alive) return;
    topUp(1); lastHost = lastWaiter = null; host = waiter = null; drawTags(); await serve(kitchen.shift(), true); fails = 0;
  }

  /* ---------- the courses ---------- */
  drawTags(); step(game.id, "roles");
  await S.speak("leader", S.portrait("hello"), { ms: 6000 });
  if (!life.alive) return;
  sfx("role");
  const jobs0 = players.filter((p) => p.remote).map((p) => choose([p], null, { q: "Your secret side", buttons: [{ id: "ok", label: "Got it" }], phone: () => ({ look: "fm", step: "role", ...secret(p) }) }).then(() => phoneTell(p.id, { t: "fm", text: "Waiting for the others.", ...secret(p) })));
  if (me) {
    const team = [...me.knows].map(([id, r]) => `${players.find((q) => q.id === id).name} is ${r === "L" ? "the Field Marshal" : "a Nazi too"}.`);
    S.say(me.role === "A" ? "You’re an Ally" : me.role === "L" ? "You’re the Field Marshal" : "You’re a Nazi", [ROLE[me.role].job, ...team].join(" "));
    jobs0.push(choose([me], acts, { buttons: [{ id: "ok", label: "Got it" }] }));
  } else S.say("Whose side are you on?", "Hold the card on your phone to find out. Then tap Got it.");
  await Promise.all(jobs0);
  S.hush(); if (!life.alive) return;
  step(game.id, "play");
  let turn = Math.floor(Math.random() * N);
  while (!winner && life.alive && course < 90) {
    course++;
    if (bell) { host = bell; bell = null; } else { while (!players[turn % N].alive) turn++; host = players[turn++ % N]; }
    waiter = null; S.clearVotes(); drawTags();
    const live = alive(), free = live.filter((q) => q !== host && q !== lastWaiter && !(live.length > 5 && q === lastHost));
    if (course > 1 && Math.random() < .5) { const c = S.chat(vars()); await S.speak(c.who === me ? "leader" : c.who, c.who === me ? S.portrait("random") : c.line); if (!life.alive) return; }
    S.say(host === me ? "You’re the Host. Pick a Waiter" : `${host.name} is the Host`, host === me ? "Choose somebody at the table." : "Picking a Waiter…"); S.look(host, "wow");
    tellAll(`${host.name} is the Host, picking a Waiter…`);
    if (host.cpu) { await wait(2200); waiter = cpuNominate(host, free); } else waiter = (await askWho(host, free, "waiter", "You’re the Host. Pick a Waiter", pretzels >= 3 ? "If it’s the Field Marshal, the Nazis win." : "")) || free[0];
    if (!life.alive) return;
    S.look(host, "idle"); sfx("nominate"); drawTags(); S.look(waiter, "wow");
    S.say(`${is(host, "wants", "want")} ${whom(waiter)} to serve`, "Raise your glass for yes, smash it for no.");
    tellAll(`${host.name} wants ${waiter.name} as Waiter.`);

    // the vote: phones all at once; a player at the TV taps a glass
    const res = new Map(), jobs = [], voters = live.filter((p) => p.remote);
    if (voters.length) jobs.push(choose(voters, null, { q: `${waiter.name} as Waiter?`, ms: 60000, onIn: S.voteIn, buttons: [{ id: "yes", label: "Raise it" }, { id: "no", label: "Smash it", style: "alt" }],
      phone: (p) => ({ look: "fm", step: "vote", ...secret(p), host: people([host])[0], waiter: people([waiter])[0] }) }).then((m) => m.forEach((v, k) => res.set(k, v))));
    for (const p of live) if (p.cpu) jobs.push(wait(500 + Math.random() * 1800).then(() => S.voteIn(p)));
    if (me?.alive) jobs.push(tap([glass(true, () => {}), glass(false, () => {})]).then((i) => { res.set(me.id, i ? "no" : "yes"); S.deal([]); S.voteIn(me); }));
    await Promise.all(jobs);
    if (!life.alive) return;
    const votes = new Map(live.map((p) => [p.id, p.cpu ? cpuVote(p) : res.get(p.id) !== "no"]));
    await wait(300); await S.vote(votes, (yes) => sfx(yes ? "cheers" : "smash"));
    if (!life.alive) return;
    const yes = [...votes.values()].filter(Boolean).length, no = live.length - yes, passed = yes > live.length / 2;
    S.say(passed ? `${is(waiter, "is", "are")} serving` : `Nobody wants ${whom(waiter)}`, `${yes} raised, ${no} smashed.`); sfx(passed ? "yes" : "no");
    await wait(2800); S.clearVotes();
    if (!passed) {
      fails++; waiter = null; drawTags(); tellAll("Voted down.");
      if (fails >= 3) { await kitchenDecides(); continue; }
      if (Math.random() < .5) await S.speak("leader", S.portrait("smashed"));
      S.say(`That’s ${fails} of 3`, "Three failed votes in a row and the kitchen serves whatever it likes."); await wait(2800); continue;
    }
    if (pretzels >= 3) {
      sfx("danger"); S.say("Is it him?", `Somebody check ${waiter === me ? "your" : waiter.name + "’s"} moustache.`); S.lean(1.4, S.seated().find((c) => c.p === waiter).x); await wait(2600); if (!life.alive) return;
      if (waiter === leader) { winner = "N"; why = `${is(waiter, "was", "were")} the Field Marshal, and now he’s the Waiter. The Nazis win!`; S.lean(); break; }
      S.say("Phew. It’s not him", `${is(waiter, "isn’t", "aren’t")} the Field Marshal.`); await wait(2200); S.lean(); if (!life.alive) return;
    }
    lastHost = host; lastWaiter = waiter; fails = 0;

    // the Host gets three dishes and bins one
    topUp(3); const three = kitchen.splice(0, 3); sfx("dishes"); tellAll(`${host.name} has three dishes…`);
    let i1, els;
    if (host === me) { S.say("Bin one", `The other two go to ${waiter.name}.`); i1 = await tap(els = three.map((c) => S.dish(c, () => {}))); }
    else {
      S.say(`${host.name} is binning a dish`, `Then two go to ${whom(waiter)}.`); S.deal(els = three.map(() => S.covered()));
      if (host.cpu) { await wait(2200); i1 = cpuBin(host, three); } else i1 = number(await ask(host, { q: "Bin one dish", buttons: three.map((c, i) => ({ id: "c" + i, label: DISH[c].name })), step: "bin", extra: { cards: three, to: waiter.name } }), 2);
    }
    if (!life.alive) return;
    binned.push(three[i1]); const two = three.filter((_, i) => i !== i1);
    sfx("bin"); await S.bin(els[i1]); if (!life.alive) return;
    tellAll(`${waiter.name} is choosing what to serve…`);

    // the Waiter serves one, or after five pretzels asks to send both back
    const back = pretzels >= 5, serveOne = async (may) => {
      if (waiter.cpu) { await wait(2200); return may && !bad(waiter) && !two.includes("P") ? "back" : cpuServe(waiter, two); }
      if (waiter !== me) { const v = await ask(waiter, { q: "Serve one dish", buttons: [...two.map((c, i) => ({ id: "c" + i, label: DISH[c].name })), ...(may ? [{ id: "back", label: "Send both back" }] : [])], step: "serve", extra: { cards: two, from: host.name, back: may } }); return v === "back" ? v : number(v, 1); }
      S.say("Serve one", `${host.name} passed you these.`);
      const v = await Promise.race([tap(two.map((c) => S.dish(c, () => {}))), ...(may ? [choose([me], acts, { buttons: [{ id: "back", label: "Send both back" }] }).then((m) => m.get(me.id))] : [])]); acts.replaceChildren(); return v;
    };
    if (waiter !== me) { S.deal([S.covered(), S.covered()]); S.say(`${waiter.name} is choosing a dish`, host === me ? "You know what’s under there." : `${is(host, "binned", "binned")} one of three.`); }
    let i2 = await serveOne(back); if (!life.alive) return;
    if (i2 === "back") {
      S.deal([S.covered(), S.covered()]); S.say(`${is(waiter, "wants", "want")} to send both back`, host === me ? "Do you agree?" : `Does ${host.name} agree?`);
      let ok;
      if (host.cpu) { await wait(1800); ok = !bad(host) && !two.includes("P"); }
      else ok = (await ask(host, { q: `${waiter.name} wants to send both back`, buttons: [{ id: "yes", label: "Send them back" }, { id: "no", label: "No, serve one", style: "alt" }], step: "agree", extra: { waiter: waiter.name } })) === "yes";
      if (!life.alive) return;
      if (ok) {
        binned.push(...two); fails++; sfx("bin"); await Promise.all([...S.el.querySelectorAll(".fm-hand > *")].map(S.bin)); S.deal([]);
        S.say("Both went back to the kitchen", `Nothing served. That’s ${fails} of 3 failed votes.`); tellAll("Both dishes went back."); await wait(2600); if (!life.alive) return;
        if (fails >= 3) await kitchenDecides(); continue;
      }
      S.say(`${is(host, "says", "say")} no`, `${is(waiter, "has", "have")} to serve one.`); await wait(1600); i2 = await serveOne(false); if (!life.alive) return;
    }
    const c = two[i2] || two[0]; binned.push(two[i2 === 1 ? 0 : 1]); learn(c); S.deal([]);
    await serve(c);
  }
  if (!life.alive) return;

  /* ---------- the moustaches come off ---------- */
  step(game.id, "end");
  const nazis = players.filter(bad), won = (p) => (winner === "N") === bad(p), cap = (t) => t[0].toUpperCase() + t.slice(1);
  for (const p of players) if (won(p)) p.score += 500 + (p.alive ? 100 : 0);
  host = waiter = null; drawTags(); S.hush(); S.lean(); tellAll(why);
  S.say(winner === "A" ? "The Allies win!" : "The Nazis win!", why.replace(/ The (Allies|Nazis) win!$/, "")); sfx(winner === "A" ? "alliesWin" : "nazisWin"); await wait(4200); if (!life.alive) return;
  S.say("Moustaches off!", "Let’s see who’s who."); await S.unmask(nazis, leader, (k) => sfx(k)); if (!life.alive) return;
  S.tags((p) => (p === leader ? ["Field Marshal", "gold"] : bad(p) ? ["Nazi", "nazi"] : ["Ally", "ally"]), true);
  S.say(`${is(leader, "was", "were")} the Field Marshal!`, winner === "A" ? "The Allies win!" : "The Nazis win!"); await wait(5200); if (!life.alive) return;
  S.party(players.filter(won));
  const others = nazis.filter((p) => p !== leader).map(whom);
  S.say(winner === "A" ? "The Allies win!" : "The Nazis win!", `${cap(others.join(" and "))} ${others.length > 1 ? "were the other Nazis" : others[0] === "you" ? "were the other Nazi" : "was the other Nazi"}.`);
  await nextOrAuto(acts, humans, "See scores", 11000);
  if (!life.alive) return;
  music(); S.off(); document.body.dataset.felt = "mob";
  humans.filter(won).forEach((p) => mark(winner === "N" ? "rat" : "family", p)); // the old names for the two sides, so half-won trophies still count
  finish(ui.body, game, humans.slice(0, 8), { end: { winners: humans.filter(won), title: winner === "A" ? "The Allies win" : "The Nazis win" }, lines: [why, "500 for being on the winning side, plus 100 if you were still at the table at the end."], onAgain: () => play(root, game) });
}
