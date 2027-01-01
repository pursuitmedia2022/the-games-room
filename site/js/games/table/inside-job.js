// Dinner with the Enemy (Board Games; still "inside-job" inside, so old scores and trophies carry on). A hidden-role game with our own names, words and
// pictures (Kevin 2026-12-28 and 29): most of the guests at an enemy banquet are Allied agents; a few really are the enemy, led in secret by
// Field Marshal von Strudel, who is at the table in disguise.
// Each course a new Host picks a Waiter and everybody votes with their glass: raise it or smash it. Voted in, the Host gets three envelopes from the
// kitchen, burns one and passes two; the Waiter serves one. Five secret plans and the Allies win. Six enemy orders and the enemy win.
// Once three orders are out, making the Field Marshal Waiter wins it for the enemy too; throwing him out in the snow wins it for the Allies.
// Orders give the Host powers, more of them with 7 or 8 at the table (powerAt). Three failed votes in a row and the kitchen serves whatever is on top.
// After five orders the Waiter may ask to send both back. The enemy know each other; the Field Marshal knows them only with 5 or 6 players.
// Party: roles and every secret choice live on the phones, the TV only shows what everybody may see. Solo: you and five computer players; fewer than five people are made up to six.
// The snow stage is lib/dinnerstage.js, the guests data/dinnercast.js, the phones phone/dinner.js, the looks css/dinner.css, sounds lib/sfx-dinner.js, the intro film lib/dinnerfilm.js.
import { lifecycle, shuffle } from "../../lib/util.js";
import { shell, intro, finish, nextOrAuto } from "../../lib/ui.js";
import { mark } from "../../lib/trophies.js";
import { gamePlayers, isParty, phoneTell, phoneWait } from "../../lib/party.js";
import { choose, wait, cpuPlayer } from "../../lib/tablegame.js";
import { tableTheme } from "../../lib/classic3.js";
import { DISH, ROLE, glass } from "../../lib/dinnerart.js";
import { banquet } from "../../lib/dinnerstage.js";
import { CAST, WHO, spareCast } from "../../data/dinnercast.js";
import { sfx } from "../../lib/sfx-dinner.js";
import { musicStart } from "../../lib/music.js";
import { curtainsOpen } from "../../lib/curtain.js";
import { brief } from "../../lib/brief.js";
import { playFilm, warm } from "../../lib/film.js";
import { DINNER_FILM } from "../../lib/dinnerfilm.js";
import { step } from "../../lib/trace.js";

export const WIN_P = 5, WIN_E = 6;
/** How many are with the enemy for n players, not counting the Field Marshal. */
export const enemiesFor = (n) => (n <= 6 ? 1 : 2);
/** What the Host must do when the z-th order is served, with n players at the start: look in the kitchen, check somebody's papers, pass the bell, or throw somebody out. */
export const powerAt = (z, n) => (n <= 6 ? { 3: "look", 4: "snow", 5: "snow" } : { 2: "papers", 3: "bell", 4: "snow", 5: "snow" })[z] || null;
/** Deal roles to n players: one Field Marshal, some of the enemy, the rest Allies. */
export function dealRoles(n) { return shuffle(["L", ...Array(enemiesFor(n)).fill("E"), ...Array(n - 1 - enemiesFor(n)).fill("A")]); }
export const newKitchen = () => shuffle([..."PPPPPP", ..."EEEEEEEEEEE"]);
const bad = (p) => p.role !== "A";
const POWER = {
  look: { name: "A look in the kitchen", say: "looks|look at what comes out next.", q: "" },
  papers: { name: "Check their *papers*", say: "finds|find out whose side somebody is on.", q: "Whose papers do you check?" },
  bell: { name: "Pass the dinner *bell*", say: "chooses|choose who hosts the next course.", q: "Who hosts the next course?" },
  snow: { name: "Out in the *snow!*", say: "has|have to throw somebody out.", q: "Who goes out in the snow?" },
};

let filmShown = false; // once each time the app is opened, so "play again" goes straight to the table

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  tableTheme("mob"); const film = !filmShown; if (film) warm(DINNER_FILM);
  await intro(ui.body, game, {
    rules: ["Most of you are Allied agents. A few are with the enemy, led in secret by the Field Marshal. Your side is on your phone.",
      "Each course the Host picks a Waiter and everybody votes. Voted in? The Host burns one of three envelopes and passes two; the Waiter serves one.",
      "Five secret plans and the Allies win. Six enemy orders, or the Field Marshal made Waiter after three, and the enemy win.",
      "Enemy orders give the Host powers: a look in the kitchen, checking somebody’s papers, or throwing them out in the snow."],
  });
  if (!life.alive) return;
  const humans = gamePlayers(), party = isParty(humans), S = banquet();
  ui.body.querySelector(".lobby3")?.remove(); // the lounge music plays for as long as a lobby is on the page
  if (film) { filmShown = true; if (party) phoneWait("Eyes on the TV. Dinner is almost served."); await playFilm(DINNER_FILM, humans); if (!life.alive) return; }
  step(game.id, "hall");
  ui.body.replaceChildren(S.el); S.begin();
  document.body.dataset.felt = "lk-banquet";
  addEventListener("gamesroom:leave", S.off, { once: true }); addEventListener("hashchange", S.off, { once: true });
  await curtainsOpen(); if (!life.alive) return;
  const music = musicStart("insidejob");
  await brief(game); if (!life.alive) return;

  /* ---------- who will you be? ---------- */
  let players = humans.slice(0, 8);
  const me = party ? null : players[0], gone = {};
  if (me) players = [me];
  players.forEach((p) => { p.who = null; });
  const L = S.lineUp(players);
  if (me) {
    me.who = await L.pick(); if (!life.alive) return;
    gone[me.who] = me.name; L.take(me.who, me); sfx("nominate"); await wait(900);
  } else {
    L.stroll();
    await Promise.all(players.map(async (p) => {
      for (let beaten = ""; !p.who && life.alive;) {
        const got = p.remote ? (await choose([p], null, { q: "Who will you be?", buttons: [{ id: "auto", label: "Surprise me" }], phone: () => ({ look: "dn", step: "cast", taken: { ...gone }, beaten }) })).get(p.id) : null;
        const id = CAST.some((c) => c.id === got) ? got : spareCast(Object.keys(gone));
        if (gone[id]) { beaten = id; continue; }
        gone[id] = p.name; p.who = id; if (!life.alive) return;
        sfx("nominate"); L.take(id, p);
        for (const q of players) if (q !== p && !q.who && q.remote) phoneTell(q.id, { t: "dncast", taken: gone });
        if (p.remote) phoneWait(`You’re ${WHO[id].name} tonight. Watch the TV!`, p.id);
      }
    }));
  }
  if (!life.alive) return;
  for (let i = 0, full = players.length < 5 ? 6 : 0; players.length < full; i++) { const p = cpuPlayer(i, players); p.who = spareCast(Object.keys(gone)); p.name = WHO[p.who].short; gone[p.who] = p.name; players.push(p); L.take(p.who, p); sfx("hop"); await wait(480); if (!life.alive) return; }
  await wait(1400); L.done();
  if (!life.alive) return;
  players = CAST.map((c) => players.find((p) => p.who === c.id)).filter(Boolean); // in the order they sit
  const N = players.length, roles = dealRoles(N);
  players.forEach((p, i) => { p.score = 0; p.role = roles[i]; p.alive = true; p.sus = new Map(); p.knows = new Map(); });
  const leader = players.find((p) => p.role === "L");
  // who knows whom: the enemy know each other and the Field Marshal; he knows them only in small games
  for (const p of players) for (const q of players) if (p !== q && bad(p) && bad(q) && (p.role === "E" || N <= 6)) p.knows.set(q.id, q.role);
  S.seats(players);
  sfx("slide"); S.say("The guests arrive", "One of them is the Field Marshal. Try not to sit next to him."); await S.arrive(players, () => sfx("hop")); if (!life.alive) return;
  S.hush(); L.clear(); sfx("slide"); await S.sitDown(() => sfx("nominate")); if (!life.alive) return;

  /* ---------- the table ---------- */
  let plans = 0, orders = 0, fails = 0, kitchen = newKitchen(), burnt = [], winner = null, why = "", course = 0;
  let lastHost = null, lastWaiter = null, host = null, waiter = null, bell = null;
  const acts = S.acts, alive = () => players.filter((p) => p.alive), checked = new Set();
  const is = (p, a, b) => (p === me ? `You ${b}` : `${p.name} ${a}`), whom = (p) => (p === me ? "you" : p.name); // "Tom wants", "You want"
  const drawTags = () => S.tags((p) => {
    if (p === host) return ["Host", "host"]; if (p === waiter) return ["Waiter", "waiter"];
    const r = me && (p === me ? me.role : me.knows.get(p.id)); return r ? [r === "side" ? "Enemy" : ROLE[r].short, r === "A" ? "ally" : "enemy"] : null;
  });
  const vars = () => ({ host: host?.name, waiter: waiter?.name });
  const people = (list) => list.map((q) => ({ id: q.id, name: q.name, who: q.who }));
  // each phone keeps a waiting screen with its secret side behind a hold-to-see card
  const secret = (p) => ({ role: p.role, who: p.who, team: [...p.knows].filter(([, r]) => bad(p) && r !== "A").map(([id, r]) => { const q = players.find((x) => x.id === id); return { name: q.name, who: q.who, role: r === "side" ? "E" : r }; }), alive: p.alive, b: plans, e: orders, fails });
  const tellAll = (text) => { if (party) for (const p of players) if (p.remote) phoneTell(p.id, { t: "dn", text, ...secret(p) }); };
  // a player at the TV taps one of the glasses; resolves with its number
  const tap = (els) => new Promise((res) => { S.deal(els); els.forEach((el, i) => el.addEventListener("click", () => res(i), { once: true })); addEventListener("gamesroom:leave", () => res(0), { once: true }); });
  // or one of the letters in the kitchen
  const pickLetter = (cards) => new Promise((res) => { S.lift(cards, res); addEventListener("gamesroom:leave", () => res(0), { once: true }); });
  const to = async (set) => { sfx("slide"); await S.go(set); };
  const atTable = async () => { if (S.at() !== "table") { S.hush(); await to("table"); } };
  const topUp = (n) => { if (kitchen.length < n) { kitchen = shuffle([...kitchen, ...burnt]); burnt = []; } };

  /* ---------- asking somebody ---------- */
  const ask = async (p, { q, buttons, step: s, extra = {} }) => (await choose([p], acts, { q, buttons, ...(p.remote ? { phone: () => ({ look: "dn", step: s, ...secret(p), ...extra }) } : {}) })).get(p.id);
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
      if (orders >= 3 && list.includes(leader) && p.knows.has(leader.id)) return leader;
      const mates = list.filter((q) => teammate(p, q)); if (mates.length && Math.random() < .5) return shuffle(mates)[0];
    }
    return leastSus(p, list.filter((q) => !teammate(p, q))) || shuffle(list)[0];
  }
  function cpuVote(p) {
    if (p === host || p === waiter) return true;
    if (bad(p)) { if (orders >= 3 && waiter === leader && p.knows.has(leader.id)) return true; return teammate(p, host) || teammate(p, waiter) || Math.random() < .5; }
    if (fails === 2) return true;
    return susOf(p, host) + susOf(p, waiter) * 1.3 < 1.6 + Math.random() * .6;
  }
  const cpuBurn = (p, three) => Math.max(0, three.indexOf(bad(p) ? "P" : "E"));
  function cpuServe(p, two) {
    if (!bad(p)) return Math.max(0, two.indexOf("P"));
    const sneaky = p === leader ? orders < 3 && Math.random() < .6 : orders < 2 && Math.random() < .3;
    return Math.max(0, two.indexOf(sneaky ? "P" : "E"));
  }
  function learn(c) { for (const p of players) if (p.cpu && !bad(p)) for (const q of [host, waiter]) if (q && q !== p) p.sus.set(q.id, (p.sus.get(q.id) || 0) + (c === "E" ? (q === waiter ? 1.5 : 1) : -.5)); }

  /* ---------- something is served ---------- */
  async function serve(c, chaos = false) {
    if (c === "P") plans++; else orders++;
    fails = 0; await atTable(); if (!life.alive) return;
    S.say(chaos ? "The kitchen serves *whatever it likes*" : is(waiter, "serves…", "serve…"), "");
    const left = c === "P" ? WIN_P - plans : WIN_E - orders;
    await S.serve(c, plans, orders, () => {
      sfx(c === "P" ? "plan" : "order");
      S.say(c === "P" ? "Secret plans!" : orders > 1 ? "More enemy *orders!*" : "Enemy *orders!*", c === "P" ? (left > 1 ? `The Allies have ${plans} of ${WIN_P}.` : left ? "One more and the Allies win." : "That’s all five!") : left > 1 ? (chaos ? "Blame the kitchen." : `${is(waiter, "blames", "blame")} ${whom(host)}.`) : left ? "One more and the enemy win." : "That’s all six!");
    });
    if (!life.alive) return;
    tellAll(c === "P" ? "Secret plans were served." : "Enemy orders were served.");
    if (plans >= WIN_P) { winner = "A"; why = "All five secret plans are out of the building. The Allies win!"; return; }
    if (orders >= WIN_E) { winner = "E"; why = "Six enemy orders went out. The enemy win!"; return; }
    if (orders === 3 && c === "E") { sfx("danger"); S.say(""); await S.speak("leader", S.portrait("danger")); S.say("Careful who you make *Waiter* now", "If it’s the Field Marshal, the enemy win."); await wait(3800); }
    else if (!chaos && Math.random() < .6) { S.say(""); await S.speak("leader", S.portrait(c === "P" ? "plan" : "order")); }
    if (!life.alive) return;
    if (orders === 5 && c === "E") { S.say("They can go back now", "From here on the Waiter may ask to send both envelopes back to the kitchen."); await wait(3600); }
    if (!chaos && c === "E") await power(powerAt(orders, N));
  }

  async function power(k) {
    if (!k || !life.alive) return;
    const { name, say, q } = POWER[k], [they, you] = say.split("|"), verb = you.split(" ")[0], rest = you.slice(verb.length + 1), plain = name.replace(/[*!]/g, "");
    sfx("power"); drawTags();
    S.say(name, host === me ? `You ${verb} ${rest}` : `${host.name} ${they} ${rest}`); tellAll(`${host.name}: ${plain.toLowerCase()}.`);
    await wait(2800); topUp(3); if (!life.alive) return;
    if (k === "look") {
      const top = kitchen.slice(0, 3); sfx("slide"); await S.kitchen(host); if (!life.alive) return; sfx("dishes"); S.lift(host === me ? top : [null, null, null]);
      if (host.remote) await ask(host, { q: "What comes out next", buttons: [{ id: "ok", label: "Got it" }], step: "look", extra: { cards: top } });
      else if (host === me) { S.say("Next out of the kitchen", "The one on the left comes first."); await choose([me], acts, { buttons: [{ id: "ok", label: "Got it" }] }); }
      else await wait(2200);
      if (!life.alive) return;
      S.lift([null, null, null]); S.say(`${is(host, "knows", "know")} what’s coming`, "Whether you believe what you hear is up to you."); await wait(2600); return;
    }
    const list = alive().filter((p) => p !== host && !(k === "papers" && checked.has(p)));
    let who;
    if (host.cpu) { await wait(1200); who = k === "bell" ? cpuNominate(host, list) : k === "papers" ? mostSus(host, list.filter((x) => !host.knows.has(x.id))) || shuffle(list)[0] : bad(host) ? shuffle(list.filter((x) => !teammate(host, x)))[0] || shuffle(list)[0] : mostSus(host, list); }
    else { if (host === me) S.say(q, "Choose somebody at the table."); who = (await askWho(host, list, k, q)) || list[0]; }
    if (!life.alive) return;
    if (k === "bell") { bell = who; sfx("bell"); S.say(`${is(who, "hosts", "host")} the next course`, "After that it goes round the table as before."); S.look(who, "shock"); await wait(2800); S.look(who, ""); return; }
    if (k === "papers") {
      const side = bad(who) ? "E" : "A"; checked.add(who); host.knows.set(who.id, bad(host) && host.knows.has(who.id) ? host.knows.get(who.id) : side === "A" ? "A" : "side");
      S.say(name, `${is(host, "goes", "go")} through ${who === me ? "your" : who.name + "’s"} papers.`); sfx("slide");
      await S.papers(host, who, () => sfx("stamp")); if (!life.alive) return;
      if (host.remote) await ask(host, { q: `${who.name}’s papers`, buttons: [{ id: "ok", label: "Hand them back" }], step: "read", extra: { whom: people([who])[0], side } });
      else if (host === me) { S.say(side === "A" ? `${who.name} is an Ally` : `${who.name} is the *enemy*`, side === "A" ? "All in order. Only you know." : "Signed by the Field Marshal. Only you know."); await choose([me], acts, { buttons: [{ id: "ok", label: "Hand them back" }] }); drawTags(); }
      if (!life.alive) return;
      S.say(`${is(host, "knows", "know")} whose side ${who === me ? "you’re" : who.name + " is"} on`, host === me ? "Tell the truth, or don’t." : "Whether you believe what you hear is up to you."); await wait(3000); return;
    }
    who.alive = false;
    S.say("Out in the *snow!*", `${host === me ? "You" : host.name} opened the door for ${whom(who)}.`);
    await S.throwOut(who, () => sfx("snow")); if (!life.alive) return; drawTags();
    if (who.remote) phoneTell(who.id, { t: "dn", text: "", ...secret(who) });
    if (who === leader) { sfx("gasp"); winner = "A"; why = `${is(who, "was", "were")} the Field Marshal, and now he’s in the snow. The Allies win!`; return; }
    await S.speak("leader", S.portrait("thrown")); if (!life.alive) return;
    S.say("Oops", `${is(who, "wasn’t", "weren’t")} the Field Marshal. So he’s still at the table.`); await wait(3200);
  }

  async function kitchenDecides() {
    sfx("chaos"); S.say("That’s *three!*"); await S.speak("leader", S.portrait("chaos")); if (!life.alive) return;
    topUp(1); lastHost = lastWaiter = null; host = waiter = null; drawTags(); await serve(kitchen.shift(), true); fails = 0; S.board(plans, orders, 0);
  }

  /* ---------- the courses ---------- */
  drawTags(); step(game.id, "roles");
  await S.speak("leader", S.portrait("hello"), { ms: 6800 });
  if (!life.alive) return;
  sfx("role");
  const jobs0 = players.filter((p) => p.remote).map((p) => choose([p], null, { q: "Your secret side", buttons: [{ id: "ok", label: "Got it" }], phone: () => ({ look: "dn", step: "role", ...secret(p) }) }).then(() => phoneTell(p.id, { t: "dn", text: "Waiting for the others.", ...secret(p) })));
  if (me) {
    const team = [...me.knows].map(([id, r]) => `${players.find((q) => q.id === id).name} is ${r === "L" ? "the Field Marshal" : "with the enemy too"}.`);
    S.say(me.role === "A" ? "You’re an Ally" : me.role === "L" ? "You’re the *Field Marshal*" : "You’re the *enemy*", [ROLE[me.role].job, ...team].join(" "));
    jobs0.push(choose([me], acts, { buttons: [{ id: "ok", label: "Got it" }] }));
  } else S.say("Whose side are you on?", "Hold the card on your phone to find out. Then tap Got it.");
  await Promise.all(jobs0);
  S.hush(); if (!life.alive) return;
  step(game.id, "play");
  let turn = Math.floor(Math.random() * N);
  while (!winner && life.alive && course < 90) {
    course++;
    if (bell) { host = bell; bell = null; } else { while (!players[turn % N].alive) turn++; host = players[turn++ % N]; }
    waiter = null; await atTable(); if (!life.alive) return; S.say(""); S.clearVotes(); drawTags();
    const live = alive(), free = live.filter((q) => q !== host && q !== lastWaiter && !(live.length > 5 && q === lastHost));
    if (course > 1 && Math.random() < .5) { const c = S.chat(vars()); await S.speak(c.who === me ? "leader" : c.who, c.who === me ? S.portrait("random") : c.line); if (!life.alive) return; }
    S.say(host === me ? "You’re the *Host*" : `${host.name} is the *Host*`, host === me ? "Pick a Waiter at the table." : "Picking a Waiter…"); S.look(host, "sly");
    tellAll(`${host.name} is the Host, picking a Waiter…`);
    if (host.cpu) { await wait(2200); waiter = cpuNominate(host, free); } else waiter = (await askWho(host, free, "waiter", "You’re the Host. Pick a Waiter", orders >= 3 ? "If it’s the Field Marshal, the enemy win." : "")) || free[0];
    if (!life.alive) return;
    S.look(host, ""); sfx("nominate"); drawTags(); S.look(waiter, "shock");
    S.say(`${is(host, "wants", "want")} *${whom(waiter)}* to serve`, "Raise your glass for yes, smash it for no.");
    tellAll(`${host.name} wants ${waiter.name} as Waiter.`);

    // the vote: phones all at once; a player at the TV taps a glass
    const res = new Map(), jobs = [], voters = live.filter((p) => p.remote);
    if (voters.length) jobs.push(choose(voters, null, { q: `${waiter.name} as Waiter?`, ms: 60000, onIn: S.voteIn, buttons: [{ id: "yes", label: "Raise it" }, { id: "no", label: "Smash it", style: "alt" }],
      phone: (p) => ({ look: "dn", step: "vote", ...secret(p), host: people([host])[0], waiter: people([waiter])[0] }) }).then((m) => m.forEach((v, k) => res.set(k, v))));
    for (const p of live) if (p.cpu) jobs.push(wait(500 + Math.random() * 1800).then(() => S.voteIn(p)));
    if (me?.alive) jobs.push(tap([glass(true, () => {}), glass(false, () => {})]).then((i) => { res.set(me.id, i ? "no" : "yes"); S.deal([]); S.voteIn(me); }));
    await Promise.all(jobs);
    if (!life.alive) return;
    const votes = new Map(live.map((p) => [p.id, p.cpu ? cpuVote(p) : res.get(p.id) !== "no"]));
    await wait(300); await S.vote(votes, (yes) => sfx(yes ? "cheers" : "smash"));
    if (!life.alive) return;
    const yes = [...votes.values()].filter(Boolean).length, no = live.length - yes, passed = yes > live.length / 2;
    S.say(passed ? `${is(waiter, "is", "are")} *serving*` : "Voted *down*", `${yes} raised, ${no} smashed.`); sfx(passed ? "yes" : "no");
    await wait(2800); S.clearVotes();
    if (!passed) {
      fails++; waiter = null; S.board(plans, orders, fails); drawTags(); tellAll("Voted down.");
      if (fails >= 3) { await kitchenDecides(); continue; }
      if (Math.random() < .5) { S.say(""); await S.speak("leader", S.portrait("smashed")); if (!life.alive) return; }
      S.say(`That’s ${fails} of 3`, "Three failed votes in a row and the kitchen serves whatever it likes."); await wait(2800); continue;
    }
    if (orders >= 3) {
      sfx("danger"); const c = S.seated().find((x) => x.p === waiter); S.say("Is it *him?*", `Everybody look at ${waiter === me ? "you" : waiter.name}.`); S.look(waiter, "shock"); S.lean(1.32, 960 + (c.x - 960) * .8); await wait(2800); if (!life.alive) return;
      if (waiter === leader) { winner = "E"; why = `${is(waiter, "was", "were")} the Field Marshal, and now he’s the Waiter. The enemy win!`; S.lean(); break; }
      S.say("Phew. Not him", `${is(waiter, "isn’t", "aren’t")} the Field Marshal.`); S.look(waiter, ""); await wait(2200); S.lean(); if (!life.alive) return;
    }
    lastHost = host; lastWaiter = waiter; fails = 0;

    // the Host gets three from the kitchen and burns one
    topUp(3); const three = kitchen.splice(0, 3); S.hush(); sfx("slide"); await S.kitchen(host, waiter); if (!life.alive) return; sfx("dishes"); tellAll(`${host.name} has three envelopes…`);
    let i1;
    if (host === me) { S.say("Burn one", `The other two go to ${waiter.name}.`); i1 = await pickLetter(three); S.lift(three); }
    else {
      S.say("In the kitchen", `${host.name} sees three and burns one.`); S.lift([null, null, null]); S.cook(host)?.look("sly");
      if (host.cpu) { await wait(2600); i1 = cpuBurn(host, three); } else i1 = number(await ask(host, { q: "Burn one", buttons: three.map((c, i) => ({ id: "c" + i, label: DISH[c].name })), step: "burn", extra: { cards: three, to: waiter.name } }), 2);
    }
    if (!life.alive) return;
    burnt.push(three[i1]); const two = three.filter((_, i) => i !== i1);
    await S.burn(i1, () => sfx("burn")); if (!life.alive) return; S.cook(host)?.look("");
    tellAll(`${waiter.name} is choosing what to serve…`);

    // the Waiter serves one, or after five orders asks to send both back
    const back = orders >= 5, serveOne = async (may) => {
      if (waiter.cpu) { await wait(2400); return may && !bad(waiter) && !two.includes("P") ? "back" : cpuServe(waiter, two); }
      if (waiter !== me) { const v = await ask(waiter, { q: "Serve one", buttons: [...two.map((c, i) => ({ id: "c" + i, label: DISH[c].name })), ...(may ? [{ id: "back", label: "Send both back" }] : [])], step: "serve", extra: { cards: two, from: host.name, back: may } }); return v === "back" ? v : number(v, 1); }
      S.say("Serve one", `${host.name} passed you these.`);
      const v = await Promise.race([pickLetter(two), ...(may ? [choose([me], acts, { buttons: [{ id: "back", label: "Send both back" }] }).then((m) => m.get(me.id))] : [])]); acts.replaceChildren(); S.lift(two); return v;
    };
    if (waiter !== me) { S.lift([null, null]); S.cook(waiter)?.look("sly"); S.say(`${waiter.name} picks one to *serve*`, host === me ? "You know what’s in there." : `${host.name} burned one of three.`); }
    let i2 = await serveOne(back); if (!life.alive) return;
    if (i2 === "back") {
      S.lift([null, null]); S.say(`${is(waiter, "wants", "want")} to send both back`, host === me ? "Do you agree?" : `Does ${host.name} agree?`);
      let ok;
      if (host.cpu) { await wait(1800); ok = !bad(host) && !two.includes("P"); }
      else ok = (await ask(host, { q: `${waiter.name} wants to send both back`, buttons: [{ id: "yes", label: "Send them back" }, { id: "no", label: "No, serve one", style: "alt" }], step: "agree", extra: { waiter: waiter.name } })) === "yes";
      if (!life.alive) return;
      if (ok) {
        burnt.push(...two); fails++; await S.burn(0, () => sfx("burn")); await S.burn(0, () => sfx("burn")); S.board(plans, orders, fails);
        S.say("Both went back", `Nothing served. That’s ${fails} of 3 failed votes.`); tellAll("Both went back to the kitchen."); await wait(2800); if (!life.alive) return;
        if (fails >= 3) await kitchenDecides(); continue;
      }
      S.say(`${is(host, "says", "say")} no`, `${is(waiter, "has", "have")} to serve one.`); await wait(1800); i2 = await serveOne(false); if (!life.alive) return;
    }
    const c = two[i2] || two[0]; burnt.push(two[i2 === 1 ? 0 : 1]); learn(c);
    await S.takeOut(i2 === 1 ? 1 : 0); if (!life.alive) return;
    await serve(c);
  }
  if (!life.alive) return;

  /* ---------- who was who ---------- */
  step(game.id, "end");
  const enemies = players.filter(bad), won = (p) => (winner === "E") === bad(p), cap = (t) => t[0].toUpperCase() + t.slice(1);
  for (const p of players) if (won(p)) p.score += 500 + (p.alive ? 100 : 0);
  await atTable(); if (!life.alive) return;
  const WON = winner === "A" ? "The Allies *win!*" : "The *enemy* win!";
  host = waiter = null; drawTags(); S.lean(); tellAll(why); S.say(WON, why.replace(/ The (Allies|enemy) win!$/, "")); sfx(winner === "A" ? "alliesWin" : "enemyWins"); await wait(4400); if (!life.alive) return;
  S.say("Papers on the *table!*", "Let’s see who’s who."); await S.unmask(enemies, leader, (k) => sfx(k), (p) => (p === leader ? "Field Marshal" : bad(p) ? "Enemy" : "Ally")); if (!life.alive) return;
  S.say(`${is(leader, "was", "were")} the *Field Marshal!*`, WON.replace(/\*/g, "")); await wait(5200); if (!life.alive) return;
  S.party(players.filter(won));
  const others = enemies.filter((p) => p !== leader).map(whom);
  S.say(WON, `${cap(others.join(" and "))} ${others.length > 1 || others[0] === "you" ? "were" : "was"} with the enemy too.`);
  await nextOrAuto(acts, humans, "See scores", 11000);
  if (!life.alive) return;
  music(); S.off(); document.body.dataset.felt = "mob";
  humans.filter(won).forEach((p) => mark(winner === "E" ? "rat" : "family", p)); // the old names for the two sides, so half-won trophies still count
  finish(ui.body, game, humans.slice(0, 8), { end: { winners: humans.filter(won), title: winner === "A" ? "The Allies win" : "The enemy win" }, lines: [why, "500 for being on the winning side, plus 100 if you were still at the table at the end."], onAgain: () => play(root, game) });
}
