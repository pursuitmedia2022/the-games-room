// Inside Job (Party hub, Kevin 2026-12-06): a mafia hidden-role game. Most players are the Family; a few are Rats,
// secretly led by the Inside Man, an undercover cop. Each round the Boss picks a Right Hand and everyone votes Trust
// or No Trust. If the pair is trusted, the Boss draws three cards, burns one and slides two across; the Right Hand
// plays one onto the table. Five Business cards and the Family wins. Six Evidence cards and the Feds raid the club.
// Once three Evidence cards are down, making the Inside Man Right Hand also wins it for the Rats; taking the Inside
// Man for a ride wins it for the Family. Evidence cards give the Boss powers: Stakeout (3), Check the Books (4),
// Take a Ride (5, and Walk Away unlocks). Three failed votes in a row and the top card plays itself.
// Party: roles and every secret choice live on the phones, the TV only shows what everyone may see.
// Solo: you and four computer players, your secrets shown on the TV. Sounds: lib/sfx-insidejob.js.
// Redesigned from top to bottom 2026-12-25 (Kevin: "characters like broadside", "more interactive and visually dynamic", mafia, "at a
// mansion around the dinner table", with a godfather): everybody picks a character, then it's dinner at the Don's. The room is
// lib/mansion.js, the characters data/ijcrew.js, the intro film lib/ijfilm.js, the phones phone/insidejob.js, the looks css/insidejob.css.
// Twice a game the lights go out and everyone shines a torch at who they think is a Rat: whoever is lit up most can't be Right Hand next.
import { h, lifecycle, shuffle } from "../../lib/util.js";
import { shell, intro, finish, nextOrAuto } from "../../lib/ui.js";
import { mark } from "../../lib/trophies.js";
import { gamePlayers, isParty, phoneTell, phoneWait } from "../../lib/party.js";
import { choose as chooseT, wait, cpuPlayer } from "../../lib/tablegame.js";
import { tableTheme } from "../../lib/classic3.js";
import { card, back, voteCard, roleCard, ROLE, KIND, POWERS } from "../../lib/ijart.js";
import { eventLine, cardLine } from "../../lib/ijcast.js";
import { mansion } from "../../lib/mansion.js";
import { CREW, WHO, spareCrew } from "../../data/ijcrew.js";
import { sfx } from "../../lib/sfx-insidejob.js";
import { themeSong, musicStart } from "../../lib/music.js";
import { curtainsOpen } from "../../lib/curtain.js";
import { playFilm, warm } from "../../lib/film.js";
import { danceFilm } from "../../lib/ijwinfilm.js";
import { DINNER_FILM } from "../../lib/ijfilm.js";
import { brief } from "../../lib/brief.js";

// TV buttons are the gold-bar buttons (lib/marquee.js look, class "mq")
const choose = (pl, cont, o = {}) => chooseT(pl, cont, { ...o, buttons: o.buttons && o.buttons.map((b) => ({ ...b, style: ((b.style || "") + " mq").trim() })) });
export const WIN_B = 5, WIN_E = 6;
/** Rats (not counting the Inside Man) for n players. */
export const ratsFor = (n) => (n <= 6 ? 1 : 2);
/** What happens when the n-th Evidence card goes down. */
export const powerAt = (n) => ({ 3: "peek", 4: "check", 5: "ride" }[n] || null);
/** Deal roles to n players: one Inside Man, some Rats, the rest Family. */
export function dealRoles(n) { return shuffle(["I", ...Array(ratsFor(n)).fill("R"), ...Array(n - 1 - ratsFor(n)).fill("F")]); }
export const newDeck = () => shuffle([..."BBBBBB", ..."EEEEEEEEEEE"]);
const bad = (p) => p.role !== "F";
const NOT_ME = ["Not me! I was holding a breadstick.", "Not me! Ask anybody. Not them. Ask somebody else.", "Not me! I don’t even like cheese. I mean, what cheese?", "Not me! It’s the lighting. Everyone looks guilty in this lighting.", "Not me! And whoever shone that in my eyes, I saw nothing."];
let filmShown = false; // once each time the app is opened, so "play again" goes straight to dinner

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  tableTheme("mob");
  const film = !filmShown;
  if (film) warm(DINNER_FILM);
  themeSong(film ? "insidejob" : "ratfamily", "insidejob"); // the film sings the song, so the start screen keeps it for later
  await intro(ui.body, game, {
    rules: ["Most of you are the Family. A few are Rats, led in secret by the Inside Man, an undercover cop. Your role is on your phone.",
      "Each round the Boss picks a Right Hand and everyone votes. Trusted? The Boss burns one of three cards and passes two; the Right Hand plays one.",
      "Five Business cards and the Family wins. Six Evidence cards, or the Inside Man made Right Hand after three, and the Rats win.",
      "When the lights go out, shine your torch at the Rat. Whoever is lit up most can’t be Right Hand next round."],
  });
  if (!life.alive) return;
  const humans = gamePlayers(), party = isParty(humans);
  const S = mansion();
  ui.body.replaceChildren(S.el); S.begin();
  document.body.dataset.felt = "lk-mansion";
  addEventListener("gamesroom:leave", S.off, { once: true }); addEventListener("hashchange", S.off, { once: true });
  if (film) {
    filmShown = true;
    if (party) phoneWait("Dinner is served. Watch the TV!");
    await playFilm(DINNER_FILM, humans);
  } else await curtainsOpen();
  if (!life.alive) return;
  const music = musicStart("insidejob");
  await brief(game); if (!life.alive) return;

  /* ---------- who's coming to dinner? ---------- */
  let players = humans.slice(0, 8);
  const me = party ? null : players[0];
  const gone = {}, L = S.lineUp();
  players.forEach((p) => { p.who = null; });
  if (me) {
    S.donLook("talk"); me.who = await L.pick(); if (!life.alive) return;
    gone[me.who] = me.name; L.take(me.who, me); sfx("nominate"); await wait(900);
  } else {
    S.say("Who’s coming to dinner?", "Pick on your phone. One of each, first in gets them.", { who: "don" });
    await Promise.all(players.map(async (p) => {
      for (let beaten = ""; !p.who && life.alive;) {
        const got = p.remote ? (await choose([p], null, { q: "Who are you tonight?", buttons: [{ id: "auto", label: "Surprise me" }], phone: () => ({ look: "ij", step: "crew", taken: { ...gone }, beaten }) })).get(p.id) : null;
        const id = WHO[got] && CREW.some((c) => c.id === got) ? got : spareCrew(Object.keys(gone));
        if (gone[id]) { beaten = id; continue; }
        gone[id] = p.name; p.who = id; if (!life.alive) return;
        sfx("nominate"); L.show(id); L.take(id, p);
        for (const q of players) if (q !== p && !q.who && q.remote) phoneTell(q.id, { t: "ijcrew", taken: gone });
        if (p.remote) phoneWait(`You’re ${WHO[id].name} tonight. Watch the TV!`, p.id);
      }
    }));
  }
  if (!life.alive) return;
  for (let i = 0; players.length < 5; i++) { const p = cpuPlayer(i, ""); p.who = spareCrew(Object.keys(gone)); p.name = WHO[p.who].short; gone[p.who] = p.name; players.push(p); if (me) { L.take(p.who, p); await wait(420); } }
  await wait(1500); L.done();
  if (!life.alive) return;
  players = CREW.map((c) => players.find((p) => p.who === c.id)).filter(Boolean); // round the table in the order they sit
  const roles = dealRoles(players.length);
  players.forEach((p, i) => { p.score = 0; p.role = roles[i]; p.alive = true; p.sus = new Map(); p.knows = new Map(); });
  const insideMan = players.find((p) => p.role === "I");
  // who knows whom: Rats know each other and the Inside Man; the Inside Man knows the Rats only in small games
  for (const p of players) for (const q of players) if (p !== q && bad(p) && bad(q) && (p.role === "R" || players.length <= 6)) p.knows.set(q.id, q.role);
  S.seats(players);

  /* ---------- the table ---------- */
  let B = 0, E = 0, fails = 0, deck = newDeck(), burned = [], walkAway = false, winner = null, why = "", round = 0;
  let lastBoss = null, lastRH = null, boss = null, rh = null, hot = null, darkAt = [2, 4];
  const acts = S.acts, alive = () => players.filter((p) => p.alive);
  const is = (p, a, b) => (p === me ? `You ${b}` : `${p.name} ${a}`), whom = (p) => (p === me ? "you" : p.name); // "Tom wants", "You want"
  const drawBoard = () => { S.board(B, E); S.facts(deck.length, fails); };
  const drawTags = () => S.tags((p) => { const known = me && (p === me ? ROLE[me.role].short : me.knows.has(p.id) ? (me.role === "F" ? { F: "Family", R: "Rat" }[me.knows.get(p.id)] : ROLE[me.knows.get(p.id)].short) : ""); return p === boss ? ["Boss", "boss"] : p === rh ? ["Right Hand", "rh"] : p === hot ? ["Hot seat", "hot"] : known ? [known, "know " + (/Rat|Inside/.test(known) ? "e" : "b")] : null; });
  const vars = () => ({ name: shuffle(alive())[0]?.name, boss: boss?.name, rh: rh?.name });
  const people = (list) => list.map((q) => ({ id: q.id, name: q.name, who: q.who, color: q.color }));
  // The lines Kevin approved for the old cast (data/ijlines.js) are spoken by whoever fits best now.
  const byName = (id) => alive().find((p) => p.who === id);
  const voice = ([w, t]) => [{ fed: "sprinkles", rat: "shadow", insideman: "shadow", muscle: byName("tiny") || "don", consigliere: byName("bernie") || "don", don: "don" }[w], t];
  const speak = ([w, t], o) => { const [v, l] = voice([w, t]); return S.speak(v, l, o); };
  // Each phone keeps a waiting screen with its secret role behind a hold-to-peek card.
  const secret = (p) => ({ role: p.role, who: p.who, team: [...p.knows].map(([id, r]) => { const q = players.find((x) => x.id === id); return { name: q.name, who: q.who, role: r }; }), alive: p.alive });
  const tellAll = (text) => { if (party) for (const p of players) if (p.remote) phoneTell(p.id, { t: "ij", text, b: B, e: E, ...secret(p) }); };
  // a player at the TV taps one of the cards on the table; resolves with its number
  const tapCard = (els) => new Promise((res) => { S.deal(els); els.forEach((el, i) => el.addEventListener("click", () => res(i), { once: true })); addEventListener("gamesroom:leave", () => res(0), { once: true }); });

  /* ---------- asking someone ---------- */
  const ask = async (p, { q, buttons, step, extra = {}, ms = 0 }) => (await choose([p], acts, { q, buttons, ms, ...(p.remote ? { phone: () => ({ look: "ij", step, ...secret(p), b: B, e: E, ...extra }) } : {}) })).get(p.id);
  /** Choose a player: on their phone, or by tapping somebody at the table. */
  async function askWho(p, list, o) {
    if (!p.remote) return S.pickSeat(list);
    const id = await ask(p, { q: o.q, buttons: list.map((x) => ({ id: x.id, label: x.name })), step: o.step || "pick", ms: o.ms, extra: { q: o.q, people: people(list), ic: o.ic } });
    return list.find((x) => x.id === id) || null;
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
    S.say(chaos ? `The top card plays itself` : is(rh, "plays a card", "play a card"), "");
    await S.play(c, B, E, () => { sfx(c === "B" ? "business" : "evidence"); S.facts(deck.length, 0); S.say(c === "B" ? "Business!" : "Evidence!", c === "B" ? (WIN_B - B ? `${B} of ${WIN_B}. ${WIN_B - B === 1 ? "One more and the Family wins." : "The Family is in the money."}` : "That’s five.") : (WIN_E - E ? `${E} of ${WIN_E}. ${WIN_E - E === 1 ? "One more and it’s a raid." : "Somebody at this table is talking."}` : "That’s six."), { cls: c === "B" ? "b" : "e" }); });
    if (!life.alive) return;
    tellAll(`${KIND[c].name} played.`);
    await wait(900);
    if (B >= WIN_B) { winner = "F"; why = "Five jobs pulled off. The Family wins!"; return; }
    if (E >= WIN_E) { winner = "R"; why = "Six pieces of Evidence. The police raid the mansion and the Rats win!"; return; }
    if (!chaos) await speak(cardLine(c, vars()));
    if (E === 3 && c === "E") { sfx("tension"); await speak(eventLine("danger", vars())); S.say("Careful who you pick now", "If the Inside Man is made Right Hand from here on, the Rats win.", { cls: "e" }); await wait(3200); }
    if (!chaos && c === "E") await power(powerAt(E));
    if (!winner && life.alive && c === "E" && E === darkAt[0]) { darkAt.shift(); await lightsOut(); }
  }

  async function power(pw) {
    if (!pw || !life.alive) return;
    if (pw === "ride") walkAway = true;
    const [ic, name] = POWERS[pw];
    sfx("power");
    S.say(`${name}!`, pw === "peek" ? `${is(boss, "looks", "look")} at the next three cards.` : pw === "check" ? `${is(boss, "finds", "find")} out which side one player is on.` : `${is(boss, "sends", "send")} somebody home. For good.`, { cls: "e" });
    drawTags(); tellAll(`${boss.name}: ${name}.`);
    await wait(2200);
    while (deck.length < 3) { deck = shuffle([...deck, ...burned]); burned = []; }
    if (pw === "peek") {
      const top = deck.slice(0, 3);
      if (boss.remote) await ask(boss, { q: "Stakeout: the next three cards", buttons: [{ id: "ok", label: "Got it" }], step: "peek", extra: { cards: top } });
      else if (boss === me) { S.say("The next three cards, top one first"); S.deal(top.map((c) => card(c, { size: 120 }))); await choose([me], acts, { buttons: [{ id: "ok", label: "Got it" }] }); S.hush(); }
      else await wait(900);
      return;
    }
    const list = alive().filter((q) => q !== boss);
    let who;
    const q = pw === "check" ? "Whose side do you want to see?" : "Who goes for a ride?";
    if (boss.cpu) { await wait(1200); who = pw === "check" ? mostSus(boss, list.filter((x) => !boss.knows.has(x.id))) || shuffle(list)[0] : bad(boss) ? shuffle(list.filter((x) => !teammate(boss, x)))[0] || shuffle(list)[0] : mostSus(boss, list); }
    else { if (boss === me) S.say(q, "Choose somebody at the table."); who = (await askWho(boss, list, { q: pw === "check" ? "Check the Books: whose side do you want to see?" : "Take a Ride: who goes?", ic })) || list[0]; }
    if (!life.alive) return;
    if (pw === "check") {
      const side = who.role === "F" ? "F" : "R";
      boss.knows.set(who.id, side);
      if (boss.remote) await ask(boss, { q: `${who.name} is ${side === "F" ? "Family" : "a Rat"}`, buttons: [{ id: "ok", label: "Got it" }], step: "checked", extra: { whom: people([who])[0], side } });
      else if (boss === me) { S.lean(1.4, S.seated().find((c) => c.p === who).x); S.say(`${who.name} is ${side === "F" ? "Family" : "with the Rats"}`, "Only you know.", { cls: side === "F" ? "b" : "e" }); drawTags(); await choose([me], acts, { buttons: [{ id: "ok", label: "Got it" }] }); S.lean(); }
      S.say(`${is(boss, "knows", "know")} which side ${whom(who)} ${who === me ? "are" : "is"} on`, boss === me ? "Tell the truth, or don’t." : "Whether you believe what you hear is up to you."); await wait(2600);
    } else {
      who.alive = false; if (hot === who) hot = null;
      await speak(eventLine("ride", { name: who.name }), { look: "mad" }); if (!life.alive) return;
      S.say(`${is(who, "has", "have")} gone for a ride`, "Only the hat came back.");
      await S.ride(who, () => sfx("ride")); drawTags();
      if (who.remote) phoneTell(who.id, { t: "ij", text: "You’ve been taken for a ride. You’re out, so no talking!", b: B, e: E, ...secret(who) });
      await wait(1600);
      if (who === insideMan) { await speak(eventLine("imride", { name: who.name })); winner = "F"; why = `${who === me ? "You were" : who.name + " was"} the Inside Man! The Family wins.`; }
    }
  }

  /** Lights out: everyone shines a torch at who they think is a Rat. Whoever is lit up most can't be Right Hand next round. */
  async function lightsOut() {
    const live = alive(), on = new Map();
    sfx("tension"); S.clearVotes(); S.dark(true); S.say("Lights out! Who’s the rat?", me ? "Choose somebody to shine your torch at." : "Aim your phone’s torch. The most lit up sits out the next pick.");
    tellAll("Lights out!");
    const shine = (p, q) => { if (!q || !life.alive) return; on.set(p.id, q); sfx("nominate"); S.torch(p, q); };
    await wait(600);
    await Promise.all(live.map(async (p) => {
      const list = live.filter((q) => q !== p);
      if (p.cpu) { await wait(1200 + Math.random() * 3800); shine(p, bad(p) ? shuffle(list.filter((q) => !teammate(p, q)))[0] || list[0] : Math.random() < .2 ? shuffle(list)[0] : mostSus(p, list)); }
      else shine(p, await askWho(p, list, { q: "Find the rat", step: "torch", ms: party ? 25000 : 0 }));
    }));
    if (!life.alive) return;
    await wait(1500);
    const n = new Map(); for (const q of on.values()) n.set(q, (n.get(q) || 0) + 1);
    const top = [...n].sort((a, b) => b[1] - a[1]), clear = top.length && (top.length === 1 || top[0][1] > top[1][1]);
    hot = clear ? top[0][0] : null;
    S.say(clear ? `${top[0][1]} torch${top[0][1] > 1 ? "es" : ""} on ${whom(hot)}` : "Nobody can agree", clear ? `${is(hot, "is", "are")} in the hot seat and can’t be Right Hand next round.` : "So nobody is in the hot seat. The rat is very pleased.");
    await wait(3400); S.dark(false); drawTags(); await wait(500);
    if (hot) await S.speak(hot, NOT_ME[Math.floor(Math.random() * NOT_ME.length)], { look: "wow" });
  }

  /* ---------- the rounds ---------- */
  drawBoard(); drawTags();
  await S.speak("don", party ? "Welcome to my table. One of you is a rat. Look at your phones, and keep your faces straight." : "Welcome to my table. Eat, talk, enjoy. And find me the rat.", { ms: 5200 });
  if (!life.alive) return;
  sfx("role");
  const roleJobs = players.filter((p) => p.remote).map((p) => choose([p], null, { q: "Your secret role", buttons: [{ id: "ok", label: "Got it" }], phone: () => ({ look: "ij", step: "role", ...secret(p), b: 0, e: 0 }) }).then(() => phoneTell(p.id, { t: "ij", text: "Waiting for the others.", b: 0, e: 0, ...secret(p) })));
  if (me) {
    const team = [...me.knows].map(([id, r]) => `${players.find((q) => q.id === id).name} is ${r === "I" ? "the Inside Man" : "a Rat"}`);
    S.say(me.role === "F" ? "You’re Family" : me.role === "I" ? "You’re the Inside Man" : "You’re a Rat",
      me.role === "F" ? "Find the Rats and keep the Evidence off the wall." : (me.role === "I" ? "Get made Right Hand after three Evidence cards, or get six played." : "Get Evidence played, or the Inside Man made Right Hand after three.") + (team.length ? ` ${team.join(", ")}.` : ""), { cls: me.role === "F" ? "b" : "e" });
    S.deal([roleCard(me.role, 150)]);
    roleJobs.push(choose([me], acts, { buttons: [{ id: "ok", label: "Got it" }] }));
  } else { S.say("Whose side are you on?", "Your phone knows. Tap Got it when you do too."); }
  await Promise.all(roleJobs);
  S.hush();
  if (!life.alive) return;
  let bi = Math.floor(Math.random() * players.length);
  for (let guard = 0; guard < 80 && !winner && life.alive; guard++) {
    round++;
    while (!players[bi % players.length].alive) bi++;
    boss = players[bi++ % players.length]; rh = null;
    S.clearVotes(); drawBoard(); drawTags();
    const live = alive();
    let eligible = live.filter((q) => q !== boss && q !== lastRH && !(live.length > 5 && q === lastBoss));
    if (eligible.length > 1) eligible = eligible.filter((q) => q !== hot);
    if (round > 1 && (boss.cpu || party) && Math.random() < .5) { const c = S.chat(vars()); await S.speak(c.who, c.line); if (!life.alive) return; }
    S.say(boss === me ? "You’re the Boss. Pick your Right Hand" : `${boss.name} is the Boss`, boss === me ? "Choose somebody at the table." : "Picking a Right Hand…"); S.look(boss, "wow");
    tellAll(`${boss.name} is the Boss, picking a Right Hand…`);
    let pick;
    if (boss.cpu) { await wait(2200); pick = cpuNominate(boss, eligible); }
    else pick = (await askWho(boss, eligible, { q: "Pick your Right Hand", ic: "fedora" })) || eligible[0];
    if (!life.alive) return;
    rh = pick; hot = null; S.look(boss, "idle");
    sfx("nominate"); drawTags(); S.look(rh, "wow");
    const wants = `${is(boss, "wants", "want")} ${whom(rh)}`;
    S.say(wants, party ? "Do you trust them? Flick your vote to the TV." : "Trust, or No Trust?");
    tellAll(`${boss.name} wants ${rh.name} as Right Hand.`);

    // vote: phones all at once; a player at the TV taps the Trust or No Trust card
    const res = new Map(), jobs = [], voters = live.filter((p) => p.remote);
    if (voters.length) jobs.push(choose(voters, null, { q: `${boss.name} wants ${rh.name} as Right Hand`, ms: 60000, onIn: S.voteIn, buttons: [{ id: "yes", label: "Trust" }, { id: "no", label: "No Trust", style: "alt" }],
      phone: (p) => ({ look: "ij", step: "vote", ...secret(p), b: B, e: E, boss: people([boss])[0], rh: people([rh])[0] }) }).then((m) => m.forEach((v, k) => res.set(k, v))));
    for (const p of live) if (p.cpu) jobs.push(wait(500 + Math.random() * 1800).then(() => S.voteIn(p)));
    if (me && me.alive) jobs.push(tapCard([voteCard(true, { size: 124, onPick: () => {} }), voteCard(false, { size: 124, onPick: () => {} })]).then((i) => { res.set(me.id, i ? "no" : "yes"); S.deal([]); S.voteIn(me); }));
    await Promise.all(jobs);
    if (!life.alive) return;
    sfx("vote");
    const votes = new Map(live.map((p) => [p.id, p.cpu ? cpuVote(p) : res.get(p.id) !== "no"]));
    await wait(300);
    sfx("reveal");
    await S.vote(votes);
    if (!life.alive) return;
    const yes = [...votes.values()].filter(Boolean).length, no = live.length - yes;
    const passed = yes > live.length / 2;
    S.say(passed ? `Trusted, ${yes} to ${no}` : `No trust, ${yes} to ${no}`, passed ? `${is(rh, "is", "are")} Right Hand.` : `Nobody wants ${whom(rh)}.`, { cls: passed ? "b" : "e" });
    sfx(passed ? "trust" : "noTrust");
    await wait(2800);
    S.clearVotes();
    if (!passed) {
      fails++; S.facts(deck.length, fails); rh = null; drawTags();
      if (fails >= 3) await speak(eventLine("chaos", vars()));
      else if (Math.random() < .6) await speak(eventLine("notrust", vars()));
      else { S.say(`That’s ${fails} of 3`, "Three failed votes in a row and the top card plays itself."); await wait(2400); }
      if (fails >= 3) await chaosCard();
      continue;
    }
    if (E >= 3 && rh === insideMan) { winner = "R"; why = `${rh === me ? "You were" : rh.name + " was"} the Inside Man, now the Right Hand. The Rats win!`; break; }
    lastBoss = boss; lastRH = rh; fails = 0;

    // the Boss draws three and burns one
    while (deck.length < 3) { deck = shuffle([...deck, ...burned]); burned = []; }
    const three = deck.splice(0, 3);
    sfx("draw"); drawBoard();
    tellAll(`${boss.name} is looking at three cards…`);
    let bIdx, els;
    if (boss === me) { S.say("Burn one", `The other two go to ${rh.name}.`); els = three.map((c) => card(c, { size: 132, onPick: () => {} })); bIdx = await tapCard(els); }
    else {
      S.say(`${boss.name} is burning a card`, `Then two go to ${whom(rh)}.`); els = three.map(() => back(110)); S.deal(els);
      if (boss.cpu) { await wait(2200); bIdx = cpuBurn(boss, three); }
      else { const v = await ask(boss, { q: "Burn one card", buttons: three.map((c, i) => ({ id: "c" + i, label: `Burn ${KIND[c].name}` })), step: "burn", extra: { cards: three, to: rh.name } }); bIdx = Math.max(0, Math.min(2, Number(String(v || "c0").slice(1)) || 0)); }
    }
    if (!life.alive) return;
    burned.push(three[bIdx]);
    const two = three.filter((_, i) => i !== bIdx);
    sfx("burn"); await S.burn(els[bIdx]); if (!life.alive) return;
    sfx("pass");
    tellAll(`${rh.name} is choosing a card to play…`);

    // the Right Hand plays one (or asks to walk away)
    let pick2;
    const walkBtn = walkAway ? [{ id: "walk", label: "Walk away", style: "alt" }] : [];
    if (rh === me) {
      S.say("Play one", `${boss.name} passed you these.`);
      const mine = two.map((c) => card(c, { size: 132, onPick: () => {} }));
      const walkJob = walkBtn.length ? choose([rh], acts, { buttons: walkBtn }).then((m) => m.get(rh.id)) : new Promise(() => {});
      const v = await Promise.race([tapCard(mine), walkJob]); acts.replaceChildren(); pick2 = v;
    } else {
      S.deal([back(110), back(110)]); S.say(`${rh.name} is choosing a card`, boss === me ? "You know what’s in there." : `${is(boss, "burned", "burned")} one of three.`);
      if (rh.cpu) { await wait(2200); pick2 = rh.role === "F" && walkAway && two.every((c) => c === "E") ? "walk" : cpuPlay(rh, two); }
      else { const v = await ask(rh, { q: "Play one card", buttons: [...two.map((c, i) => ({ id: "c" + i, label: `Play ${KIND[c].name}` })), ...walkBtn], step: "play", extra: { cards: two, from: boss.name, walk: walkAway } }); pick2 = v === "walk" ? "walk" : Number(String(v || "c0").slice(1)) || 0; }
    }
    if (!life.alive) return;
    if (pick2 === "walk") {
      S.deal([back(110), back(110)]);
      S.say(`${is(rh, "wants", "want")} to walk away from both cards`, boss === me ? "Agree?" : `Does ${boss.name} agree?`);
      let ok;
      if (boss.cpu) { await wait(1800); ok = boss.role === "F" && two.every((c) => c === "E"); }
      else ok = (await ask(boss, { q: `${rh.name} wants to walk away from both cards`, buttons: [{ id: "yes", label: "Agree, burn both" }, { id: "no", label: "No, play one", style: "alt" }], step: "agree", extra: { rh: rh.name } })) === "yes";
      if (!life.alive) return;
      if (ok) {
        burned.push(...two); fails++; sfx("burn"); const hand = [...S.el.querySelectorAll(".mn-hand > *")]; await Promise.all(hand.map(S.burn)); drawBoard();
        S.say("Both cards burned", "Nothing played. It counts as a failed vote."); await wait(2400);
        if (fails >= 3) await chaosCard();
        continue;
      }
      S.say(`${is(boss, "says", "say")} no`, `${is(rh, "has", "have")} to play one.`);
      if (rh.cpu) { await wait(1600); pick2 = cpuPlay(rh, two); }
      else if (rh === me) pick2 = await tapCard(two.map((c) => card(c, { size: 132, onPick: () => {} })));
      else { const v = await ask(rh, { q: "Play one card", buttons: two.map((c, i) => ({ id: "c" + i, label: `Play ${KIND[c].name}` })), step: "play", extra: { cards: two, from: boss.name, walk: false } }); pick2 = Number(String(v || "c0").slice(1)) || 0; }
      if (!life.alive) return;
    }
    const c = two[pick2] || two[0];
    burned.push(two.find((_, i) => i !== pick2) ?? two[1]);
    learn(c, boss, rh); S.deal([]);
    await enact(c);
  }
  if (!life.alive) return;

  async function chaosCard() {
    sfx("chaos");
    while (deck.length < 1) { deck = shuffle([...burned]); burned = []; }
    const c = deck.shift(); lastBoss = lastRH = null;
    await enact(c, { chaos: true }); fails = 0; if (life.alive) drawBoard();
  }

  /* ---------- the end: the hats come off ---------- */
  const rats = [insideMan, ...players.filter((p) => p.role === "R")], left = rats.filter((p) => p.alive);
  const won = (p) => (winner === "R" ? bad(p) : p.role === "F");
  for (const p of players) if (won(p)) p.score += 500 + (p.alive ? 100 : 0);
  boss = rh = hot = null; drawTags(); S.clearVotes(); S.hush(); warm(danceFilm([], false, "")); // the film after this wants its pictures
  const cue = (k) => { if (k === "hat") sfx("nominate"); if (k === "lift") sfx("familyWin"); if (k === "siren") sfx("ratsWin"); if (k === "flash") sfx("reveal"); };
  if (winner === "F") { if (rats.indexOf(insideMan) === 0 && insideMan.alive) await speak(eventLine("family", vars())); if (life.alive) { S.say("One more dome…"); await S.feast(left, cue); } }
  else { const imrh = E < WIN_E; if (imrh) { S.look(insideMan, "talk"); await S.speak(insideMan, eventLine("imrh", vars())[1], { ms: 4600 }); } if (life.alive) await S.raid(left, eventLine("raid", vars())[1], cue); }
  if (!life.alive) return;
  const others = players.filter((p) => p.role === "R").map(whom), cap = (t) => t[0].toUpperCase() + t.slice(1);
  S.say(winner === "R" ? "The Rats win" : "The Family wins", `${cap(whom(insideMan))} ${insideMan === me ? "were" : "was"} the Inside Man. ${cap(others.join(" and "))} ${others.length > 1 ? "were the Rats" : others[0] === "you" ? "were the Rat" : "was the Rat"}.`, { cls: "end" });
  tellAll(`${why} The Inside Man was ${insideMan.name}.`);
  await nextOrAuto(acts, humans, "See scores", 11000);
  if (!life.alive) return;
  music();
  // The winner's film (lib/ijwinfilm.js): the winning side dances on the table. Not when only computer players won.
  if (humans.some(won)) {
    if (party) phoneWait(winner === "R" ? "The Rats are dancing. Watch the TV!" : "The Family is dancing. Watch the TV!");
    await playFilm(danceFilm(players.map((p) => ({ who: p.who, won: won(p), me: humans.includes(p) })), winner === "R", winner === "R" ? "The Rats win!" : "The Family wins!"), []);
    if (!life.alive) return;
  }
  S.off(); document.body.dataset.felt = "mob";
  humans.filter(won).forEach((p) => mark(winner === "R" ? "rat" : "family", p));
  finish(ui.body, game, humans.slice(0, 8), { end: { winners: humans.filter(won), title: winner === "R" ? "The Rats win" : "The Family wins" }, lines: [why, "500 for being on the winning side, plus 100 if you made it to the end."], onAgain: () => play(root, game) });
}
