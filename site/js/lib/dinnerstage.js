// Dinner with the Enemy on the TV (Kevin 2026-12-29: "lets use the snow along the top at the stage to hold the game... scenes/environments integrate with
// it, and then go off stage to the other side"). The snow, the velvet footer and the misty castle stay; the sets slide along the snow from right to left:
// the row where everybody chooses who they are, the castle door, the long table, the kitchen and the checkpoint. Every set has a back, people, a front that
// hides their lower half, and its own snowdrift. Words stand beside it without boxes: who is talking on the left, what is happening on the right.
// Laid out on a 1920 x 1080 stage whose bottom edge is the screen's; the pictures are packed by tools/dinner/pack.py, which also prints AT and HILL.
// Only transform and opacity move, so a TV can keep up.
import { h, shuffle } from "./util.js";
import { pic, src, DISH } from "./dinnerart.js";
import { CAST, WHO, PORTRAIT, face, signature } from "../data/dinnercast.js";

const W = 1920, SLIDE = 2050, BANK = 868, MOVE = 1250;
/** where each cut-out picture goes: left, top, width */
const AT = { table: [250, 291, 1421], "table-front": [332, 704, 1242], door: [480, 210, 974], kitchen: [452, 253, 1016], "kitchen-front": [730, 606, 574], check: [467, 310, 982], "check-front": [795, 627, 264] };
/** how high each drift stands above the bank, every 40 pixels */
const HILL = { door: [0,0,0,1,3,6,9,12,18,27,42,57,69,72,68,61,56,53,52,49,46,43,41,40,40,40,40,42,45,48,50,52,56,62,70,74,71,59,44,29,19,13,9,6,3,1,0,0], table: [0,0,0,1,3,6,12,22,38,55,61,57,48,40,35,34,35,36,38,39,40,41,42,42,42,42,42,41,40,39,38,36,34,33,33,36,43,52,60,60,46,28,14,7,3,1,0,0], kitchen: [0,0,0,1,3,6,9,13,18,29,43,57,66,66,60,51,44,42,42,44,46,47,49,50,50,50,49,47,46,44,42,40,42,46,53,61,65,63,53,39,25,15,9,6,3,1,0,0], check: [0,0,0,1,3,6,8,12,16,23,34,47,60,66,65,57,48,43,41,41,42,44,45,46,46,46,45,44,42,41,39,39,42,49,59,68,68,58,43,28,18,12,9,6,3,1,0,0], pick: [0,0,0,1,3,5,8,11,14,16,18,20,22,24,26,28,30,31,32,33,34,35,36,36,36,36,36,35,34,33,32,31,30,28,26,24,22,20,18,16,14,11,8,5,3,1,0,0] };
const ground = (set, x) => { const H = HILL[set], i = Math.max(0, Math.min(H.length - 1.001, x / 40)), a = Math.floor(i); return BANK - (H[a] + (H[a + 1] - H[a]) * (i - a)); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), px = (v) => v.toFixed(1) + "px", clear = (n, ...c) => n.classList.remove(...c);
const hop = (n, cls = "hop") => { n.classList.remove(cls); void n.offsetWidth; n.classList.add(cls); };
const kept = {}, keep = (u) => { if (!kept[u]) { const i = new Image(); i.src = u; kept[u] = i; } };
export const loadFaces = (ids) => ids.forEach((id) => ["", "shock", "sly"].forEach((l) => keep(face(id, l))));
/** "Vera wants *Flambé* to serve": the part between stars is red */
const words = (s) => String(s).split("*").map((t, i) => (i % 2 ? h("em", {}, t) : t));

/** Keeps the stage scaled to the screen, its bottom edge on the screen's, while it is on the page. */
function scaled(el) {
  const place = () => {
    if (!el.isConnected) return;
    const x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0, k = Math.min(w / W, innerHeight / 1080);
    el.style.transform = `translate(${x0 + w / 2 - W / 2 * k}px, ${innerHeight - 1080 * k}px) scale(${k})`;
  };
  requestAnimationFrame(place); addEventListener("resize", place); return () => removeEventListener("resize", place);
}

/** Somebody's chip with its middle at x, y and radius r. The picture is 480 x 660, the chip's middle at 240, 450 and its radius 120. */
function chip(id, x, y, r) {
  const img = h("img", { alt: "", src: face(id), draggable: "false" }), el = h("div", { class: "dn-who", style: { animationDelay: -Math.random() * 4 + "s" } }, img), c = { id, el, img };
  c.at = (x, y, r) => { Object.assign(c, { x, y, r }); Object.assign(el.style, { left: px(x - 2 * r), top: px(y - 3.75 * r), width: px(4 * r), height: px(5.5 * r) }); return c; };
  c.look = (l) => { const s = face(c.id, c.end ?? l); if (img.getAttribute("src") !== s) img.setAttribute("src", s); return c; };
  return c.at(x, y, r);
}

export function banquet() {
  let dead = false, crew = [], cur = "", slides = 0, talking = null, camAt = "1", thrown = 0, quiet = false; const stops = [];
  /* ---------- behind everything ---------- */
  const sky = h("img", { alt: "", src: src("sky"), class: "dn-sky" }), late = h("div", { class: "dn-late" }), backdrop = h("div", { class: "dn-back", "aria-hidden": "true" }, sky, h("div", { class: "dn-shade" }), late);
  /* ---------- the sets: back and people under the snow, drifts on top of it ---------- */
  const cam = h("div", { class: "dn-cam" }), drifts = h("div", { class: "dn-cam" }), SET = {};
  const piece = (n) => { const i = pic(n, "dn-piece"), [x, y, w] = AT[n]; Object.assign(i.style, { left: px(x), top: px(y), width: px(w) }); return i; };
  const build = (n, front) => {
    const people = h("div", { class: "dn-l" }), top = h("div", { class: "dn-l" }), puffs = h("div", { class: "dn-puffs" }, Array.from({ length: 12 }, (_, i) => h("i", { style: { left: px(330 + i * 112), top: px(ground(n, 330 + i * 112) - 734), animationDelay: (i * 37 % 50) / 100 + "s" } })));
    SET[n] = { people, top, el: h("div", { class: "dn-set off" }, n === "pick" ? "" : piece(n), people, front ? piece(n + "-front") : "", top), drift: h("div", { class: "dn-set dn-drift off" }, pic("snow-" + n), puffs) };
    cam.append(SET[n].el); drifts.append(SET[n].drift);
  };
  build("pick"); build("door"); build("table", 1); build("kitchen", 1); build("check", 1);
  const grain = h("div", { class: "dn-grain" }), three = (n) => h("div", { class: "dn-foot " + n }, pic(n), pic(n, "l"), pic(n, "r"));
  /* ---------- the velvet row: what has been served, or who is choosing ---------- */
  const tray = (k, n, side, label) => { const slots = Array.from({ length: n }, () => h("i", {}, pic(k))), t = h("span"); return { el: h("div", { class: "dn-tray " + side }, h("div", { class: "row" }, slots), t), slots, set(v) { slots.forEach((s, i) => s.classList.toggle("on", i < v)); t.textContent = `${v} of ${n} ${label}`; } }; };
  const plans = tray("plan", 5, "l", "secret plans"), orders = tray("order", 6, "r", "enemy orders"), fails = tray("smash", 3, "m", "failed votes");
  fails.slots.forEach((s) => s.prepend(pic("mug")));
  const score = h("div", { class: "dn-score" }, plans.el, fails.el, orders.el), choosers = h("div", { class: "dn-choosers" });
  /* ---------- words and buttons ---------- */
  const left = h("div", { class: "dn-words l", "aria-live": "polite" }), right = h("div", { class: "dn-words r", "aria-live": "polite" }), hand = h("div", { class: "dn-hand" }), acts = h("div", { class: "tg-actbar dn-acts", "data-own": "" }), head = h("div", { class: "dn-head" });
  const dim = h("div", { class: "dn-dim" }), big = h("div", { class: "dn-big" });
  const el = h("div", { class: "dn-stage" }, cam, three("foot"), grain, drifts, three("rope"), score, choosers, head, dim, big, left, h("div", { class: "dn-col" }, right, hand, acts));
  let unscale = () => {};

  /* ---------- moving along the snow ---------- */
  /** The next set comes in from the right while this one goes off to the left. */
  async function go(n) {
    if (cur === n || dead) return; const was = SET[cur], now = SET[n]; lean(); cur = n;
    for (const e of [now.el, now.drift]) { e.style.transition = "none"; e.style.transform = `translateX(${was ? SLIDE : 0}px)`; clear(e, "off"); }
    if (!was) return;
    grain.style.transition = "none"; grain.style.transform = "translateX(0)"; void el.offsetWidth; slides++;
    for (const e of [now.el, now.drift, was.el, was.drift, grain]) e.style.transition = `transform ${MOVE}ms cubic-bezier(.65,0,.3,1)`;
    now.el.style.transform = now.drift.style.transform = "translateX(0)"; was.el.style.transform = was.drift.style.transform = grain.style.transform = `translateX(${-SLIDE}px)`;
    sky.style.transform = `translateX(${-17 * (1 - .85 ** slides)}%)`; hop(now.drift, "puff"); hop(was.drift, "puff");
    await sleep(MOVE + 40); was.el.classList.add("off"); was.drift.classList.add("off");
  }
  /** lean in on x; the foot of the snow stays where it is */
  function lean(k = 1, x = 960, pan = 0) { // pan: that much further right, to leave room for the words on the left
    const s = k === 1 ? "1" : `${k},${x},${pan}`; if (s === camAt) return; camAt = s;
    cam.style.transform = drifts.style.transform = k === 1 ? "none" : `translate(${px(960 + pan - x * k)}, ${px(BANK - BANK * k)}) scale(${k})`;
  }
  /** hop along the snow of this set, from x0 to x1 */
  function along(c, x0, x1, ms, { delay = 0, up = .78, end = [] } = {}) {
    const n = 3, steps = [], dx = Math.abs(x1 - x0), N = Math.max(2, Math.round(dx / 190)) * 2;
    for (let i = 0; i <= N; i++) { const x = x0 + (x1 - x0) * i / N, y = ground(cur, x) - c.r * up - (i % 2 ? 40 : 0); steps.push({ transform: `translate(${px(x - c.x)}, ${px(y - c.y)}) rotate(${i % 2 ? (i % 4 === 1 ? 8 : -8) : 0}deg)`, easing: i % 2 ? "ease-in" : "ease-out" }); }
    return c.el.animate([...steps, ...end], { duration: ms, delay, fill: "both" }).finished.catch(() => {});
  }

  /* ---------- words ---------- */
  /** the biggest letters that fit the column */
  function fit(col, tall) { const B = col.firstChild; if (!B?.style) return; let s = +B.dataset.s; B.style.fontSize = s + "px"; while (s > 30 && (col.offsetHeight > tall || B.scrollWidth > col.clientWidth)) B.style.fontSize = (s -= 2) + "px"; }
  const room = () => (hand.childElementCount ? 250 : acts.childElementCount ? 330 : 400);
  function say(title, small = "") { right.replaceChildren(h("div", { class: "big", "data-s": 58 }, words(title)), small ? h("div", { class: "small" }, words(small)) : ""); fit(right, room()); hop(right, "in"); }
  const watcher = new MutationObserver(() => fit(right, room())); watcher.observe(acts, { childList: true }); watcher.observe(hand, { childList: true }); stops.push(() => watcher.disconnect());
  const shade = (on) => dim.classList.toggle("on", !!on), quietLeft = () => left.replaceChildren();
  const hush = () => { right.replaceChildren(); quietLeft(); hand.replaceChildren(); acts.replaceChildren(); shade(false); };
  function quote(c, line) {
    const own = c.p && c.p.name !== WHO[c.id].short;
    left.replaceChildren(h("div", { class: "q", "data-s": 50 }, `“${line}”`), own ? h("div", { class: "as" }, `${c.p.name}, as`) : "", h("img", { class: "sig", alt: WHO[c.id].name, src: signature(c.id) })); fit(left, 310); hop(left, "in");
  }
  const seatOf = (p) => crew.find((c) => c.p === p || c.p.id === p?.id), look = (c, l) => { if (c && !c.gone) c.look(l); };
  const talk = (c, line, ms) => { c.el.classList.add("talk"); setTimeout(() => clear(c.el, "talk"), Math.min(ms - 300, 600 + line.length * 42)); };
  /** Somebody at the table speaks: the picture leans in on them. who = a player, or "leader" for the portrait. */
  async function speak(who, line, { ms = 0, mood = "" } = {}) {
    if (dead) return; await go("table"); ms ||= 1900 + line.length * 46; const me = talking = {}, c = typeof who === "object" ? seatOf(who) : portraitChip;
    lean(crew.length > 7 ? 1.22 : 1.3, 960 + (c.x - 960) * .5, crew.length > 7 ? 190 : 170); if (mood) look(c, mood); talk(c, line, ms); quote(c, line); await sleep(ms); if (dead) return;
    if (talking === me) { if (!quiet) lean(); if (mood) look(c, ""); quietLeft(); await sleep(260); }
  }

  /* ---------- who will you be? ---------- */
  /** Before dinner everybody chooses who they are. show(id): the light is on them. take(id, player): somebody has them. */
  function lineUp(players) {
    const row = SET.pick.people; row.classList.add("dn-row"); const mine = {}; let mid = 0, timer = 0;
    const all = CAST.map((c, i) => { const k = chip(c.id, 960, 700, 124); k.name = h("b", { class: "dn-got" }); k.el.append(k.name); k.el.onclick = () => (i === mid ? null : set(i)); row.append(k.el); return k; });
    loadFaces(CAST.map((c) => c.id)); go("pick"); el.classList.add("choosing");
    const title = h("div", { class: "big" }, "Who will you be?"), sig = h("img", { class: "sig", alt: "" }), about = h("div", { class: "small" }); head.replaceChildren(title, sig, about);
    const paint = () => { const n = all.length; all.forEach((c, i) => { let d = (((i - mid) % n) + n) % n; if (d > n / 2) d -= n; const a = Math.abs(d), x = 960 + Math.sign(d) * (Math.min(1, a) * 320 + Math.max(0, a - 1) * 205), r = a ? 70 : 124, y = ground("pick", x) - r * .86;
      c.el.style.transform = `translate(${px(x - 960)}, ${px(y - 700)}) scale(${r / 124})`; c.el.style.zIndex = 20 - a; c.el.style.opacity = a > 5 ? 0 : 1; c.el.classList.toggle("dim", !!a || !!mine[c.id]); c.el.classList.toggle("mid", !a); });
      const id = all[mid].id; sig.src = signature(id); sig.alt = WHO[id].name; about.textContent = mine[id] && !mine[id].cpu ? `${mine[id].name === "You" ? "You’re" : mine[id].name + " is"} ${WHO[id].name}` : WHO[id].about; hop(about, "in"); };
    const set = (i) => { mid = ((i % all.length) + all.length) % all.length; paint(); };
    const list = () => choosers.replaceChildren(...players.map((p) => { const id = Object.keys(mine).find((k) => mine[k] === p); return h("div", { class: id ? "got" : "" }, id ? h("img", { alt: "", src: face(id) }) : h("i"), h("span", {}, p.name), id ? "" : h("small", {}, "choosing")); }));
    players = players.slice(); paint(); list();
    const api = {
      show(id) { set(all.findIndex((c) => c.id === id)); },
      stroll() { timer = setInterval(() => { if (!dead) set(mid + 1); }, 2600); stops.push(() => clearInterval(timer)); },
      take(id, p) { if (!players.includes(p)) players.push(p); mine[id] = p; const c = all.find((x) => x.id === id); c.name.textContent = p.name; clearInterval(timer); api.show(id); c.look("shock"); hop(c.img); hop(c.el, "got"); setTimeout(() => c.look(""), 900); list(); if (Object.keys(mine).length < players.length) timer = setTimeout(() => { api.stroll(); }, 1400); },
      /** choose on the TV: left and right, then OK */
      pick: () => new Promise((res) => {
        const ok = h("button", { type: "button", class: "btn mq" }), arrow = (d, t) => h("button", { type: "button", class: "dn-arrow " + (d < 0 ? "l" : "r"), tabindex: "-1", "aria-label": t, onclick: () => { move(d); ok.focus({ preventScroll: true }); } });
        const move = (d) => { set(mid + d); name(); }, name = () => { ok.textContent = `Be ${WHO[all[mid].id].short}`; };
        ok.onkeydown = (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); move(d); } };
        ok.onclick = () => { box.remove(); all.forEach((c) => { c.el.onclick = null; }); res(all[mid].id); };
        const box = h("div", { class: "dn-choose" }, arrow(-1, "The one before"), ok, arrow(1, "The next one")); all.forEach((c, i) => { c.el.onclick = () => { set(i); name(); ok.focus({ preventScroll: true }); }; });
        el.append(box); name(); ok.focus({ preventScroll: true });
      }),
      done() { clearInterval(timer); clearTimeout(timer); clear(el, "choosing"); head.replaceChildren(); choosers.replaceChildren(); },
      clear() { row.replaceChildren(); },
    };
    return api;
  }
  /** Everybody hops along the snow and in through the castle door. */
  async function arrive(players, sound) {
    await go("door"); if (dead) return; const box = SET.door.people;
    await Promise.all(players.map((p, i) => { const c = chip(p.who, 985, 780, 58); c.el.style.opacity = 0; box.append(c.el); setTimeout(() => { if (dead) return; c.el.style.opacity = 1; sound?.(i); }, i * 330);
      const y = ground("door", 985) - 46 - c.y; return along(c, 2000, 985, 1900, { delay: i * 330, end: [{ transform: `translate(-22px, ${y - 70}px) scale(.72)`, opacity: 1 }, { transform: `translate(-24px, ${y - 116}px) scale(.62)`, opacity: 0 }] }); }));
    await sleep(300);
  }

  /* ---------- the table ---------- */
  const portraitChip = chip("marshal", 965, 488, 45); portraitChip.el.classList.add("dn-portrait"); SET.table.people.append(portraitChip.el);
  const COLD = [[176, 1], [1744, -1], [300, 1], [1620, -1]]; // where they shiver, once they are out in the snow
  /** players = [{ id, name, who }] in the order they sit, in the middle of the table. */
  function seats(players) {
    const n = players.length, gap = Math.min(150, 877 / (n - 1 || 1)), r = n <= 7 ? 50 : 47.5, { people, top } = SET.table; people.replaceChildren(portraitChip.el); top.replaceChildren();
    crew = players.map((p, i) => {
      const x = 957 + (i - (n - 1) / 2) * gap, c = chip(p.who, x, 700 - r, r); c.p = p;
      const s = h("img", { class: "dn-chair", alt: "", src: src("chair") }); Object.assign(s.style, { left: px(x - r * .97), top: px(700 - r * 1.34), width: px(r * 1.94) });
      c.role = h("u"); c.say = h("b", {}, p.name); c.tag = h("div", { class: "dn-sash", style: { left: px(x), width: px(Math.min(128, gap - 9)) } }, c.role, c.say); c.vote = h("div", { class: "dn-vote", style: { left: px(x + r * .72) } });
      c.el.classList.add("under"); c.tag.classList.add("under"); people.append(s); top.append(c.vote, c.tag); return c;
    });
    crew.forEach((c) => people.append(c.el)); loadFaces(players.map((p) => p.who)); return crew;
  }
  /** they pop up behind the table, one after the other */
  async function sitDown(sound) { await go("table"); for (const c of crew) { if (dead) return; clear(c.el, "under"); clear(c.tag, "under"); hop(c.img, "pop"); hop(c.tag, "drop"); fitName(c); sound?.(); await sleep(130); } await sleep(500); }
  const fitName = (c) => { let s = 25; c.say.style.fontSize = s + "px"; while (s > 13 && c.say.scrollWidth > c.tag.clientWidth - 16) c.say.style.fontSize = --s + "px"; };
  /** the little line above a name: Host, Waiter, or in a solo game what you know about them. fn(p) = [words, class]. all: at the end, also for whoever is out in the snow */
  function tags(fn, all) { for (const c of crew) { const [t, cls] = fn(c.p) || [], out = c.gone && !all, was = c.tag.dataset.k, k = out ? "gone" : cls || ""; c.role.textContent = out ? "In the snow" : t || ""; clear(c.tag, "host", "waiter", "ally", "enemy", "gold", "gone"); if (k) c.tag.classList.add(k); c.tag.dataset.k = k; if (k && k !== was && !c.tag.classList.contains("under")) hop(c.tag, "drop"); fitName(c); } }
  function board(P, E, F = 0) { plans.set(P); orders.set(E); fails.set(F); late.classList.toggle("on", E >= 3); }

  /* ---------- the kitchen ---------- */
  const DOMES = [861, 1016, 1168]; let letters = [], spots = DOMES;
  /** The Host (and the Waiter) stand behind the stove's table. */
  async function kitchen(a, b) {
    const l = [a, b].filter(Boolean), box = SET.kitchen.people; if (cur === "kitchen") return; // they are still there
    box.replaceChildren(); SET.kitchen.top.replaceChildren(); letters = []; const cooks = l.map((p, i) => { const c = chip(p.who, l.length === 1 ? 1016 : [930, 1103][i], 508, 66); c.p = p; box.append(c.el); return c; });
    SET.kitchen.cooks = cooks; await go("kitchen");
  }
  const cook = (p) => SET.kitchen.cooks?.find((c) => c.p === p);
  /** Lift the lids. list = "P", "E" or null for one that stays sealed. onPick(i): they can be tapped. */
  function lift(list, onPick) {
    const top = SET.kitchen.top; if (list.length === 3) spots = DOMES; letters = list.map((k, i) => { const x = spots[i], b = h(onPick ? "button" : "div", { class: "dn-letter", type: onPick ? "button" : null, style: { left: px(x - 70), top: "556px", animationDelay: i * .18 + "s" }, "aria-label": k ? DISH[k].name : null, onclick: onPick ? () => onPick(i) : null }, pic(k ? DISH[k].art : "sealed")); b.X = x; return b; });
    top.replaceChildren(...letters); if (onPick) letters[0].focus({ preventScroll: true });
  }
  /** one of them goes in the fire */
  async function burn(i, sound) { const l = letters[i]; if (!l) return; letters = letters.filter((x) => x !== l); spots = spots.filter((x) => x !== l.X); l.classList.add("fly"); l.style.setProperty("--x", px(640 - l.X)); setTimeout(() => sound?.(), 420); await sleep(820); l.remove(); hop(SET.kitchen.el, "flare"); await sleep(250); }
  /** and one goes out to the table */
  async function takeOut(i) { const l = letters[i]; if (!l) return; l.classList.add("out"); await sleep(650); }

  /* ---------- something is served ---------- */
  /** A sealed envelope comes to the table, opens, and joins its side's row. */
  async function serve(k, P, E, onOpen) {
    const t = k === "P" ? plans : orders, n = k === "P" ? P : E; await go("table"); if (dead) return;
    const a = pic("sealed", "a"), b = pic(DISH[k].art, "b"), box = h("div", { class: "dn-serve " + k }, h("i", { class: "rays" }), a, b); big.replaceChildren(box); shade(true); crew.forEach((c) => look(c, "shock")); await sleep(1300); if (dead) return;
    box.classList.add("open"); onOpen?.(); await sleep(2700); if (dead) return;
    const s = t.slots[n - 1], R = s.getBoundingClientRect(), Q = el.getBoundingClientRect(), q = Q.width / W;
    box.style.setProperty("--x", px((R.left + R.width / 2 - Q.left) / q - 960)); box.style.setProperty("--y", px((R.top + R.height / 2 - Q.top) / q - 430)); box.classList.add("go"); await sleep(560);
    box.remove(); board(P, E); hop(s, "new"); shade(false); crew.forEach((c) => look(c, "")); await sleep(600);
  }

  /* ---------- the vote ---------- */
  const voteIn = (p) => { const c = seatOf(p); if (c && !c.vote.firstChild) { c.vote.className = "dn-vote in"; c.vote.append(pic("mug")); } }; // their glass is on the table, but nobody knows what they'll do with it
  async function vote(map, sound) {
    const l = crew.filter((c) => map.has(c.p.id)); l.forEach((c) => voteIn(c.p)); await sleep(500);
    for (const c of l) { if (dead) return; const yes = map.get(c.p.id); c.vote.firstChild.setAttribute("src", src(yes ? "mug" : "smash")); c.vote.className = "dn-vote " + (yes ? "yes" : "no"); sound?.(yes); if (yes) hop(c.img); await sleep(330); }
  }
  const clearVotes = () => crew.forEach((c) => { c.vote.replaceChildren(); c.vote.className = "dn-vote"; look(c, ""); });
  /** two glasses or so beside the table, for somebody playing on the TV itself */
  const deal = (els) => { hand.replaceChildren(...els); if (els[0]?.tagName === "BUTTON") els[0].focus({ preventScroll: true }); };
  /** Tap somebody at the table, or use the arrows. Resolves with the player. */
  function pickSeat(list) {
    return new Promise((res) => {
      const taps = crew.filter((c) => list.includes(c.p)).map((c) => {
        c.el.classList.add("can"); const on = (v) => { c.el.classList.toggle("sel", v); c.tag.classList.toggle("sel", v); }, w = Math.min(140, c.r * 2.4);
        const t = h("button", { type: "button", class: "dn-tap", "aria-label": c.p.name, style: { left: px(c.x - w / 2), top: px(c.y - c.r * 2), width: px(w), height: px(820 - c.y + c.r * 2) }, onfocus: () => on(true), onblur: () => on(false), onmouseenter: () => t.focus({ preventScroll: true }),
          onclick: () => { crew.forEach((x) => { clear(x.el, "can", "sel"); clear(x.tag, "sel"); }); taps.forEach((x) => x.remove()); res(c.p); } }); return t;
      });
      SET.table.top.append(...taps); taps[0]?.focus({ preventScroll: true });
    });
  }

  /* ---------- the checkpoint ---------- */
  /** The Host goes through somebody's papers. Only they read them, so the picture must look the same either way. */
  async function papers(host, who, sound) {
    const box = SET.check.people, a = chip(host.who, 933, 637, 72), c = chip(who.who, 1141, 764, 72), stamp = h("div", { class: "dn-stamp" }, "Checked"); a.p = host; c.p = who; box.replaceChildren(a.el); SET.check.top.replaceChildren(c.el, stamp);
    const y = ground("check", 1141) - 58; c.at(1141, y, 72); c.el.style.visibility = "hidden"; cur === "check" ? 0 : await go("check"); if (dead) return;
    c.el.style.visibility = ""; await along(c, 2040, 1141, 1700, { up: .8 }); if (dead) return;
    const line = WHO[c.id].papers; talk(c, line, 3000); quote(c, line); await sleep(3000); if (dead) return;
    a.look("sly"); c.look("shock"); stamp.classList.add("on"); sound?.(); await sleep(1100); quietLeft();
  }

  /* ---------- out in the snow ---------- */
  /** Off the chair, over the table, down the snow, and a moment later there's a cold face at the edge of it. */
  async function throwOut(p, sound) {
    const c = seatOf(p); if (!c) return; await go("table"); quiet = true; lean(1.25, c.x); look(c, "shock"); hop(c.img, "shiver"); await sleep(1300); if (dead) return; sound?.(); lean(); quiet = false;
    const f = chip(c.id, c.x, c.y, c.r).look("shock"), steps = [], lx = Math.min(c.x - 120, 620), ly = ground("table", lx) - 40; f.el.style.animation = "none"; SET.table.top.append(f.el); c.gone = true; c.el.style.visibility = "hidden"; c.vote.replaceChildren();
    for (let i = 0; i <= 12; i++) { const v = i / 12; steps.push({ offset: v * .45, transform: `translate(${px((lx - c.x) * v)}, ${px((ly - c.y) * v - 1400 * v * (1 - v))}) rotate(${-560 * v}deg)` }); }
    for (let i = 1; i <= 12; i++) { const w = i / 12, x = lx - (lx + 200) * w; steps.push({ offset: .45 + w * .55, transform: `translate(${px(x - c.x)}, ${px(ground("table", Math.max(0, x)) - 40 - Math.abs(Math.sin(w * 8)) * 50 * (1 - w) - c.y)}) rotate(${-560 - 620 * w}deg)` }); }
    f.el.style.transformOrigin = `50% ${100 * 450 / 660}%`; await f.el.animate(steps, { duration: 2300, easing: "linear", fill: "forwards" }).finished.catch(() => {}); f.el.remove(); if (dead) return;
    const [x] = COLD[thrown++ % COLD.length], k = chip(c.id, x, ground("table", x) - 30, 46).look("shock"); k.el.classList.add("cold"); SET.table.people.append(k.el); await sleep(900);
  }

  /* ---------- the end ---------- */
  /** Everybody's side comes out, and then the Field Marshal. enemies = players, boss = the player who was him. */
  async function unmask(enemies, boss, cue, tag) {
    await go("table"); quiet = true; lean(); clearVotes(); const turn = (c, k) => { c.tag.dataset.k = k; clear(c.tag, "host", "waiter", "gone"); c.tag.classList.add(k); c.role.textContent = tag(c.p); hop(c.tag, "drop"); fitName(c); };
    for (const c of crew) { if (dead) return; if (enemies.includes(c.p) || c.p === boss) continue; cue?.("ally"); turn(c, "ally"); if (!c.gone) hop(c.img, "boing"); await sleep(380); }
    await sleep(700);
    for (const c of crew) { if (dead) return; if (!enemies.includes(c.p) || c.p === boss) continue; if (!c.gone) lean(1.25, c.x); await sleep(500); cue?.("enemy"); turn(c, "enemy"); c.end = "sly"; look(c); if (!c.gone) hop(c.img, "boing"); await sleep(1200); }
    lean(); await sleep(400); if (dead) return;
    const c = seatOf(boss); if (!c) return; shade(true); portraitChip.el.style.opacity = 0; // he is not in his picture
    const me = h("img", { class: "me", alt: "", src: face(c.id, "shock") }), him = h("img", { class: "him", alt: "", src: face("marshal", "sly") }), b = h("div", { class: "dn-reveal" }, h("i", { class: "rays" }), me, him); big.replaceChildren(b); await sleep(900); if (dead) return;
    for (let i = 0; i < 2; i++) { cue?.("tug"); hop(me, "wobble"); await sleep(700); if (dead) return; }
    cue?.("leader"); b.classList.add("on"); c.id = "marshal"; c.end = "sly"; c.look(); turn(c, "gold"); quiet = false; await sleep(900);
  }
  /** the winning side jumps about until the end */
  function party(list) { shade(false); big.replaceChildren(); lean(); const t = setInterval(() => crew.forEach((c, i) => list.includes(c.p) && !c.gone && setTimeout(() => hop(c.img), i * 70)), 900); stops.push(() => clearInterval(t)); }

  /* ---------- small talk ---------- */
  const decks = {}, dealt = (k, list) => { if (!decks[k]?.length) decks[k] = shuffle(list.map((_, i) => i)); return list[decks[k].pop()]; };
  /** what the portrait says about something: plan, order, danger, smashed, chaos, thrown */
  const portrait = (k) => dealt("p-" + k, PORTRAIT[k]);
  /** a line for whoever fancies talking: somebody at the table, or the portrait. { who, line } */
  function chat(v) {
    const l = crew.filter((c) => !c.gone), c = Math.random() < .3 ? null : l[Math.floor(Math.random() * l.length)]; if (!c) return { who: "leader", line: portrait("random") };
    const others = l.filter((x) => x !== c).map((x) => x.p.name), any = others[Math.floor(Math.random() * others.length)];
    return { who: c.p, line: dealt(c.id, WHO[c.id].say).replace(/\{(\w+)\}/g, (_, k) => (k !== "name" && v[k] && v[k] !== c.p.name ? v[k] : any)) };
  }

  function off() { if (dead) return; dead = true; stops.forEach((f) => f()); unscale(); backdrop.remove(); document.body.classList.remove("dn-on"); }
  function begin() { document.body.append(backdrop); document.body.classList.add("dn-on"); unscale = scaled(el); board(0, 0); ["sealed", "plan", "order", "mug", "smash", "chair", "sash-red", "sash-blue", "sash-ivory", "sash-gold"].forEach((n) => keep(src(n))); ["", "shock", "sly"].forEach((l) => keep(face("marshal", l))); }
  return { el, acts, begin, off, go, at: () => cur, lineUp, arrive, seats, sitDown, tags, say, hush, speak, portrait, chat, board, kitchen, cook, lift, burn, takeOut, serve, deal, vote, voteIn, clearVotes, pickSeat, papers, throwOut, unmask, party, lean, shade, look: (p, l) => look(seatOf(p), l), seated: () => crew };
}
