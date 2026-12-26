// Double Bill: The Golden Popcorn (Kevin 2026-12-25). Two rope bridges, one question and two answers, and only one of the bridges will hold.
// Party (up to 8): run left or right from your phone, and everybody can see which way you went, so follow the crowd or bluff it. You can change
// your mind until the time is up; once everyone has run there are three seconds left. The wrong bridge falls. The fewer people on the right one,
// the more popcorn each of them gets, and Gerald the crocodile eats half of what the others were carrying. Twelve crossings to the temple, and
// the last one pays double. Solo: the same twelve, with less time at every crossing. A quick answer earns more, and three falls ends it.
// Between the crossings there are short scenes over the whole screen (lib/dbscenes.js): Gerald eating whoever fell in, the players chatting on the
// bridge after every two questions (data/bridgechat.js), and the winner with the treasure.
// The stage is drawn at 1600 x 900 and scaled to the screen (css/doublebill.css); the scenery is lib/gorge.js.
import { h, countdown, lifecycle, timerBar, tens } from "../lib/util.js";
import { shell, intro, finish } from "../lib/ui.js";
import { gamePlayers, isParty, party, phoneWait } from "../lib/party.js";
import { playFilm, warm } from "../lib/film.js";
import { JUNGLE_FILM } from "../lib/dbfilm.js";
import { scenePlayer } from "../lib/dbscenes.js";
import { nextChat } from "../data/bridgechat.js";
import { answerChip } from "../lib/chips.js";
import { chipEl } from "../lib/players.js";
import { lookFelt, fit } from "../lib/looks.js";
import { musicDuck, musicStart, themeSong } from "../lib/music.js";
import { pairs } from "../data/doublebill.js";
import { subjectName } from "../data/subjects.js";
import { gorge, gorgeReady, gorgeSfx as sfx, SPOTS, WATER, START, FAR, arc, hops, cornRain } from "../lib/gorge.js";

const ROUNDS = 12, MS = 15_000, RUSH = 3000, FALLS = 3, HOME = 100, SPARE = 50;
const soloMs = (i) => 14_000 - 500 * i; // 14 seconds at the first bridge, 8.5 at the last
const half = (n) => Math.floor(n / 20) * 10; // what is left after Gerald, in whole tens
/** Popcorn for each of k people on the right bridge: 120 on your own, 60 for two, 40 for three... */
const share = (k, last) => 10 * Math.ceil(12 / Math.max(1, k)) * (last ? 2 : 1);
const names = (l) => (l.length < 2 ? l[0] || "" : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`);
const COUNT = ["", "one", "two", "three", "four", "five", "six", "seven", "eight"], cap = (t) => t[0].toUpperCase() + t.slice(1);
const other = (s) => (s === "l" ? "r" : "l");
const ASIDES = ["and that isn’t his hat", "and he’d like some butter with it", "and he says thank you, with his mouth full", "and he was meant to be on a diet", "and he prefers it salted", "and he’s asking what’s for dessert", "and he has given the bridge five stars"];

const WAYS = ["gulp", "toss", "inside"]; // how Gerald eats people; they take turns, and the next game carries on where this one stopped
let way = Math.floor(Math.random() * WAYS.length);
let filmShown = false; // once each time the app is opened, so "play again" goes straight to the bridges

export default async function play(root, game) {
  const life = lifecycle();
  lookFelt("bill"); // the lobby keeps its usual look (Kevin 2026-12-25)
  const loading = gorgeReady(), ui = shell(root, game);
  const film = !filmShown;
  if (film) warm(JUNGLE_FILM);
  // When the intro film is about to play, the start screen has the background tune and leaves the march to the film, so nobody hears it twice in a row.
  themeSong(film ? "doublebill" : "geraldsgold", "doublebill");
  await intro(ui.body, game, {
    rules: ["Two rope bridges and one question. Run across the one with the right answer, because the other one falls down.",
      "Everyone can see which way you ran. Follow the crowd, or bluff and switch before the time is up.",
      "The fewer people on the right bridge, the more popcorn each of them gets.", "Fall in the river and Gerald the crocodile eats half of yours.",
      "Twelve crossings to the temple, and the last one pays double. The most popcorn wins.", "On your own, you get less time at every bridge, and three falls ends it."],
  });
  if (!life.alive) return;
  ui.body.querySelector(".lobby3")?.remove(); // before the film: the lounge music plays for as long as a lobby is on the page
  lookFelt("gorge");
  if (film) {
    filmShown = true;
    if (party.room) phoneWait("Eyes on the TV. Somebody has a treasure map.");
    await playFilm(JUNGLE_FILM, gamePlayers());
    if (!life.alive) return;
  }
  const players = gamePlayers(), scenesOn = scenePlayer(players);
  await loading;
  if (!life.alive) return;
  musicStart("doublebill"); // the end page's tune takes over from it

  const remote = isParty(players), solo = players.length === 1, me = players[0], deck = pairs(ROUNDS);
  players.forEach((p) => { p.score = 0; });
  const tell = (p, msg) => p.remote && party.room?.to(p.id, { t: "db", ...msg });
  const card = (p) => ({ id: p.id, name: p.name, icon: p.icon, color: p.color });
  let falls = 0;

  /* ---------- the stage ---------- */
  const bar = timerBar(), world = gorge(), box = h("div", { class: "db-box", "aria-live": "polite" }), tally = h("div", { class: `db-tally ${solo ? "solo" : ""}` }), labels = h("div", { class: "db-layer db-names" }), signs = h("div", { class: "db-signs" });
  const at = new Map(), cells = new Map(); // at: player id -> { el, name, tag, pos, side, slot, wet }
  players.forEach((p) => {
    const el = h("div", { class: "db-p", "data-pid": String(p.id) }, h("div", { class: "db-body" }, chipEl(p, "db-chip")), h("i", { class: "db-ring" }));
    const name = h("div", { class: "db-n" }, solo ? null : h("b", {}, p.name), h("span", { class: "db-tag" }));
    el.style.opacity = 0; world.folk.append(el); labels.append(name); at.set(p.id, { p, el, name, tag: name.lastChild, pos: START.l, side: null, slot: -1, wet: false });
    const n = h("b", {}, "0"), c = h("div", { class: "db-cell", "data-pid": String(p.id) }, chipEl(p, "db-mini"), h("span", {}, solo ? "Popcorn" : p.name), n); cells.set(p.id, { el: c, n, shown: 0 }); tally.append(c);
  });
  const lives = h("div", { class: "db-lives" }); if (solo) tally.append(lives);
  const stage = h("div", { class: "db-stage", id: "db" }, world.el, h("div", { class: "db-shade" }), signs, labels, tally, box);
  let placed = false;
  const place = () => {
    if (!stage.isConnected && placed) { window.removeEventListener("resize", place); return; }
    const lp = document.documentElement.classList.contains("lphone"), x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0;
    const k = lp ? Math.min(w / 1540, innerHeight / 720) : Math.min(w / 1600, innerHeight / 900);
    stage.style.transform = `translate(${x0 + w / 2 - 800 * k}px, ${innerHeight / 2 - (lp ? 446 : 450) * k}px) scale(${k})`;
  };
  ui.body.replaceChildren(bar.el, stage); place(); placed = true;
  window.addEventListener("resize", place);

  /** Waits, standing still while the game is paused. skip: a click, Enter or Space moves on early. */
  const hold = (ms, skip = false) => new Promise((done) => {
    const t = life.track(countdown(ms, null, () => end()));
    const key = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); end(); } };
    function end() { t.stop(); window.removeEventListener("keydown", key); stage.removeEventListener("click", end); window.removeEventListener("gamesroom:leave", end); done(); }
    window.addEventListener("gamesroom:leave", end);
    if (skip) setTimeout(() => { window.addEventListener("keydown", key); stage.addEventListener("click", end); }, 500);
  });
  const show = (cls, ...kids) => { const d = h("div", { class: `db-in ${cls}` }, kids.flat().filter(Boolean)); box.replaceChildren(d); return d; };
  const kick = (t) => h("div", { class: "db-k" }, t), big = (t) => h("div", { class: "db-big" }, t), line = (t, c = "") => (t ? h("p", { class: c }, t) : null);
  const tag = (s, text = "", cls = "") => { s.tag.textContent = text; s.tag.className = `db-tag ${text ? "on" : ""} ${cls}`; };
  const paint = () => { players.forEach((p) => { const c = cells.get(p.id); if (c.shown !== p.score) { c.el.classList.remove("up", "down"); void c.el.offsetWidth; c.el.classList.add(p.score > c.shown ? "up" : "down"); c.shown = p.score; c.n.textContent = p.score.toLocaleString(); } c.el.classList.toggle("ran", !!at.get(p.id).side); });
    const top = Math.max(...players.map((p) => p.score)); players.forEach((p) => cells.get(p.id).el.classList.toggle("lead", !solo && top > 0 && p.score === top));
    if (solo) lives.replaceChildren(h("span", {}, "Falls"), ...Array.from({ length: FALLS }, (_, i) => h("i", { class: i < falls ? "gone" : "", "aria-hidden": "true" }))), lives.setAttribute("aria-label", `${falls} of ${FALLS} falls`); };

  /* ---------- moving about ---------- */
  function go(s, to, frames, ms, delay = 0) {
    s.pos = to; s.el.style.opacity = 1; s.el.style.zIndex = Math.round(to[1]);
    s.el.style.transform = `translate(${to[0]}px, ${to[1]}px) scale(${to[2] / 100})`; s.el.animate(frames, { duration: ms, delay, fill: "backwards", easing: "linear" });
    s.name.style.transform = `translate(${to[0]}px, ${to[1]}px)`; s.name.classList.remove("on"); setTimeout(() => { if (s.pos === to) s.name.classList.add("on"); }, delay + ms - 60);
  }
  /** Run onto a bridge, or leap across from the other one. */
  function run(p, side) {
    const s = at.get(p.id), was = s.side, from = s.pos; if (was === side) return;
    const taken = [...at.values()].filter((x) => x !== s && x.side === side).map((x) => x.slot);
    s.side = side; s.slot = SPOTS[side].findIndex((_, i) => !taken.includes(i));
    const to = SPOTS[side][s.slot];
    if (was) { sfx("leap"); go(s, to, arc(from, to, 150, side === "r" ? 360 : -360), 520); } else { sfx("run"); go(s, to, hops(START[side], to, 4), 620); }
    cells.get(p.id).el.classList.add("ran");
  }
  const pays = (last) => ["l", "r"].forEach((s) => { const n = [...at.values()].filter((x) => x.side === s).length, e = signs.querySelector(`.${s} .db-pay`); if (e) e.textContent = `${share(n || 1, last)}${n > 1 ? " each" : ""} if it holds`; });

  /* ---------- one crossing ---------- */
  async function ask(c, i, last) {
    const ms = solo ? soloMs(i) : MS;
    signs.replaceChildren(...["l", "r"].map((s, k) => { const b = h(remote ? "div" : "button", { class: `db-sign ${s}`, type: remote ? null : "button" }, h("div", { class: "db-board" }, answerChip(k, "key"), h("span", { class: "label" }, c[s])), solo ? null : h("div", { class: "db-pay" })); b.dataset.side = s; return b; }));
    const text = h("p", { class: "question" }, c.q);
    show("ask", kick(last ? "The last crossing" : `Crossing ${i + 1} of ${ROUNDS} · ${subjectName(c.s)}`), text, line(solo ? "Only one of these bridges will hold." : last ? "This one pays double. Only one bridge will hold." : "Fewer on the right bridge means more popcorn each."));
    fit(text, 40, 24); signs.querySelectorAll(".label").forEach((l) => fit(l, 28, 15)); if (!solo) pays(last);
    sfx("ask"); box.classList.remove("rush");
    if (!remote) return await new Promise((done) => {
      const t = life.track(countdown(ms, (l) => bar.set(l / ms), () => end(null))), [L, R] = signs.children;
      const key = (e) => { const v = { ArrowLeft: "l", ArrowRight: "r", a: "l", b: "r", A: "l", B: "r" }[e.key]; if (v) { e.preventDefault(); end(v); } }, bye = () => end(null);
      function end(v) { const left = t.left(); t.stop(); window.removeEventListener("keydown", key); window.removeEventListener("gamesroom:leave", bye); L.disabled = R.disabled = true; if (v) run(me, v); done(v ? left / ms : 0); }
      window.addEventListener("gamesroom:leave", bye); window.addEventListener("keydown", key);
      L.onclick = (e) => { e.stopPropagation(); end("l"); }; R.onclick = (e) => { e.stopPropagation(); end("r"); };
    });
    const id = Math.random().toString(36).slice(2, 9), here = players.length; let rushed = false;
    const who = (rush) => { const on = (s) => [...at.values()].filter((x) => x.side === s).map((x) => card(x.p)), l = on("l"), r = on("r"); party.room?.all({ t: "db", step: "who", id, l, r, pay: { l: share(l.length || 1, last), r: share(r.length || 1, last) }, ...(rush ? { rush: RUSH } : {}) }, false); };
    await new Promise((done) => {
      const t = life.track(countdown(ms, (l) => bar.set(l / ms), end));
      function heard(e) {
        const { pid, msg } = e.detail; if (msg?.t !== "db-run" || msg.id !== id || !["l", "r"].includes(msg.to)) return;
        const p = players.find((x) => x.id === pid); if (!p || at.get(pid).side === msg.to) return;
        run(p, msg.to); pays(last);
        const rush = !rushed && [...at.values()].filter((x) => x.side).length === here && t.left() > RUSH; // everybody has run: three seconds to change your mind
        if (rush) { rushed = true; t.add(RUSH - t.left()); sfx("rush"); box.querySelector("p:last-child").textContent = "Everybody’s run. Last chance to switch!"; box.classList.add("rush"); }
        who(rush);
      }
      function end() { t.stop(); party.room?.removeEventListener("from", heard); window.removeEventListener("gamesroom:leave", end); done(); }
      party.room?.addEventListener("from", heard); window.addEventListener("gamesroom:leave", end);
      players.forEach((p) => party.room?.to(p.id, { t: "ask", id, kind: "bridge", look: "gorge", skin: "lk-gorge", q: c.q, l: c.l, r: c.r, ms, meta: last ? "Pays double" : `Crossing ${i + 1} of ${ROUNDS}` }));
      who();
    });
    return 0;
  }

  /** Off the bridge (or the bank) and into the river. */
  async function drown(list, side) {
    list.forEach((s, i) => {
      const from = s.side ? s.pos : [800 + (i % 2 ? 90 : -90) * Math.ceil(i / 2), 930, 110], to = WATER[side][i % 8], late = s.side ? i * 70 : 260 + i * 70;
      s.name.classList.remove("on"); tag(s);
      setTimeout(() => { if (!life.alive) return; go(s, to, arc(from, to, s.side ? 46 : 170, i % 2 ? 360 : -360), 640); s.name.classList.toggle("dry", list.length > 3); }, late);
      setTimeout(() => { if (!life.alive) return; s.wet = true; s.el.classList.add("wet"); world.splash(...to); if (i < 4) sfx("splash"); }, late + 640);
    });
    await hold(1000 + list.length * 70);
  }

  /** Shows one of the scenes, once it is ready. False on a TV that is too slow for them. */
  let scene = null; scenesOn.then((s) => { scene = s; }, () => {});
  const act = async (name, ...args) => { if (!scene) return false; if (name !== "chat") musicDuck(true); await scene(name, ...args); if (name !== "treasure") musicDuck(false); return true; };
  const seat = (l) => l.map((s) => players.indexOf(s.p));

  /* ---------- the game ---------- */
  let quiet = 0, home = false, done = 0;
  paint(); world.near(0); ui.hud("Crossing", `1 of ${ROUNDS}`);
  show("title", big("The Golden Popcorn"), line("It’s been up there for a thousand years. It’s still warm."), line(solo ? "Twelve crossings, two bridges at each, and a crocodile called Gerald." : "Most popcorn at the temple wins. Mind Gerald."));
  players.forEach((p) => tell(p, { step: "wait", big: "Get ready to run", text: "Two bridges. Only one will hold." }));
  await hold(4200, true); // the curtain is still opening for the first second or so

  for (let i = 0; i < deck.length && life.alive; i++) {
    const c = deck[i], last = i === deck.length - 1, trick = c.a == null; ui.hud("Crossing", `${i + 1} of ${deck.length}`);
    const quick = await ask(c, i, last); if (!life.alive) return;
    const all = [...at.values()], good = all.filter((s) => s.side && (trick || s.side === c.a)), bad = all.filter((s) => !good.includes(s)), lost = trick ? null : other(c.a), idle = bad.filter((s) => !s.side);
    quiet = all.every((s) => !s.side) ? quiet + 1 : 0;

    // hold your breath
    players.forEach((p) => tell(p, { step: "hold" })); all.forEach((s) => s.name.classList.toggle("on", !!s.side));
    if (!solo) show("ask", kick("Hold on tight"), big("Which one goes?"));
    world.creak(true); sfx("creak"); await hold(solo ? 900 : 1500); if (!life.alive) return; world.creak(false);

    // one of them goes
    const [L, R] = signs.children, sign = { l: L, r: R };
    if (trick) { L.classList.add("right"); R.classList.add("right"); sfx("holds"); } else { sign[c.a].classList.add("right"); sign[lost].classList.add("wrong"); world.fall(lost); sfx("crack"); }
    if (bad.length) await drown(bad, lost || "r"); else await hold(700); if (!life.alive) return;

    // Gerald
    const eatenOnTv = bad.length > 0 && await act(WAYS[way++ % WAYS.length], seat(bad)); if (!life.alive) return;

    // popcorn
    const each = solo ? tens(10 + 20 * quick) : share(good.length, last), eaten = new Map();
    good.forEach((s) => { s.p.score += each; tag(s, `+${each}`, "good"); world.corn("top", [s.pos[0], s.pos[1] - s.pos[2] / 2], solo ? 9 : 5); }); if (good.length) { sfx("corn"); sfx("right"); }
    if (solo && bad.length) falls++;
    const it = (s) => c[s], nice = (t) => (t.length > 17 ? null : t), fell = names(bad.map((s) => s.p.name));
    const rotten = trick ? "Both bridges hold!" : nice(it(lost)) ? `${it(lost)} was rotten!` : `The ${lost === "l" ? "left" : "right"} one was rotten!`;
    bad.forEach((s) => { const left = solo ? s.p.score : half(s.p.score); eaten.set(s.p.id, s.p.score - left); s.p.score = left; });
    const ate = [...eaten.values()].some(Boolean), aside = ASIDES[(i * 3 + deck.length + falls) % ASIDES.length];
    const news = solo
      ? (good.length ? `You’re across, with ${each} more popcorn.` : falls >= FALLS ? "That’s three falls, and Gerald has had his dinner." : `${idle.length ? "You never left the bank, and it gave way. " : ""}${FALLS - falls === 1 ? "One more fall and you’re dinner." : "Gerald only had a nibble this time."}`)
      : !bad.length ? `Everyone’s across, with ${each} each.` : !good.length ? `Everybody’s in the river!${ate ? ` Gerald eats half of all the popcorn, ${aside}.` : " Nobody had any popcorn to lose."}`
      : `${good.length === 1 ? `${good[0].p.name} gets ${each}, all alone.` : `${each} each for the ${COUNT[good.length]} who made it.`} ${bad.length > 3 ? `${cap(COUNT[bad.length])} players are` : `${fell} ${bad.length > 1 ? "are" : "is"}`} in the river.${ate ? ` Gerald eats half their popcorn, ${aside}.` : ""}`;
    const page = show("say", big(rotten), line(news), line(c.why, "db-why")); if (page.offsetHeight > 236) page.classList.add("tight");
    for (const s of all) tell(s.p, good.includes(s) ? { step: "safe", pts: each, score: s.p.score, alone: !solo && good.length === 1 && players.length > 1, trick } : { step: "fell", lost: eaten.get(s.p.id), score: s.p.score, idle: !s.side, a: trick ? "" : it(c.a) });
    if (bad.length) {
      if (!eatenOnTv) sfx("wrong"); const m = world.surface(); setTimeout(paint, 500); await hold(950); if (!life.alive) return;
      for (let k = 0; k < (eatenOnTv ? +ate : Math.min(2, bad.length) + (ate || solo ? 1 : 0)); k++) { world.chomp(); if (!eatenOnTv) sfx("chomp"); if (ate) bad.forEach((s) => world.corn([s.pos[0], s.pos[1] - 40], m, 3)); await hold(620); if (!life.alive) return; }
      if (bad.length < 4) bad.forEach((s) => { const n = eaten.get(s.p.id); if (n) tag(s, `−${n}`, "bad"); s.name.classList.add("on"); }); // more than that and the names cover the swimmers
    } else setTimeout(paint, 500);
    paint(); done = i + 1;
    await hold(c.why ? 5200 : 4000, true); if (!life.alive) return;
    if (solo && falls >= FALLS) break;
    if (quiet >= 3) break; // everybody has wandered off
    if (last) { home = good.length > 0 || !solo; break; }

    // on to the next gorge
    all.forEach((s) => { tag(s); s.name.classList.remove("on"); }); world.dive(); sfx("march");
    good.forEach((s, k) => { const to = FAR[s.side]; go(s, to, hops(s.pos, to, 4), 620, k * 40); });
    bad.forEach((s) => { s.el.style.opacity = 0; });
    await hold(560 + good.length * 40); if (!life.alive) return;
    stage.classList.add("on-we-go"); await hold(520); if (!life.alive) return;
    if (i % 2 && scene) { // every two questions, a word on the bridge
      const words = nextChat(players, seat(bad)); if (words) { players.forEach((p) => tell(p, { step: "wait", big: "Catch your breath", text: "Somebody’s talking on the bridge." })); await act("chat", players.map((_, k) => k), words); if (!life.alive) return; }
    }
    all.forEach((s) => { s.side = null; s.slot = -1; s.wet = false; s.el.classList.remove("wet"); s.name.classList.remove("dry"); s.el.getAnimations().forEach((a) => a.cancel()); s.el.style.opacity = 0; s.pos = START.l; s.name.classList.remove("on"); });
    world.mend(); world.near((i + 1) / (deck.length - 1)); signs.replaceChildren(); box.replaceChildren(); paint();
    stage.classList.remove("on-we-go"); await hold(380);
  }
  if (!life.alive) return;

  /* ---------- the temple ---------- */
  const spare = FALLS - falls; let bonus = 0;
  if (solo && done === deck.length && spare > 0) { home = true; bonus = HOME + SPARE * spare; me.score += bonus; } else if (solo) home = false;
  const top = Math.max(...players.map((p) => p.score)), best = players.filter((p) => p.score === top && top > 0);
  let rain = null;
  labels.replaceChildren(); signs.replaceChildren(); world.dive(); paint();
  if (home && best.length) {
    const won = solo ? "You made it!" : best.length > 1 ? "The popcorn is shared!" : `${best[0].name} wins!`;
    players.forEach((p) => tell(p, best.includes(p) ? { step: "won", score: p.score } : { step: "over", score: p.score, who: names(best.map((x) => x.name)), top }));
    const isBest = (_, k) => best.includes(players[k]), idx = players.map((_, k) => k);
    if (!await act("treasure", idx.filter(isBest), idx.filter((x, k) => !isBest(x, k)), won)) {
      stage.classList.add("home"); rain = cornRain(); stage.append(rain); sfx("win"); tally.classList.add("off"); at.forEach((s) => { s.el.style.opacity = 0; });
      box.classList.add("final");
      show("final", h("div", { class: "db-heroes" }, best.map((p) => chipEl(p, "db-hero"))),
        big(won), line(solo ? `The Golden Popcorn is yours. ${bonus} extra for getting there${spare === FALLS ? " bone dry" : ""}.` : `${best.length > 1 ? `${names(best.map((p) => p.name))} had ${top.toLocaleString()} each.` : `${top.toLocaleString()} popcorn, and the golden bucket to put it in.`}`));
      await hold(5600, true);
    }
    if (!life.alive) return;
  } else { sfx("dinner"); show("say", big("Gerald wins"), line(solo ? `He’d like to thank you for coming. You got past ${done - falls} ${done - falls === 1 ? "bridge" : "bridges"}.` : "Nobody got to the temple with any popcorn.")); await hold(3400, true); if (!life.alive) return; }
  rain?.remove(); window.removeEventListener("resize", place);
  finish(ui.body, game, players, {
    lines: solo ? [home ? `You reached the Golden Popcorn with ${falls ? `${falls} ${falls > 1 ? "falls" : "fall"}` : "dry feet"}, for ${bonus} extra popcorn.` : `Gerald had his dinner at crossing ${done}.`] : best.length ? [best.length > 1 ? `${names(best.map((p) => p.name))} share the Golden Popcorn.` : `${best[0].name} won the Golden Popcorn.`] : ["Gerald ate everything."],
    onAgain: () => play(root, game),
    end: solo && !home ? { winners: [] } : {},
  });
}
