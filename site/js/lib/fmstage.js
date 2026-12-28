// Dinner with the Enemy on the TV (Kevin 2026-12-28, designs in concepts/inside-job/nazis-vs-west): a Nazi banquet in a snowy castle, and most of
// the guests are Allied agents in bad moustaches. Up to eight chairs behind one long table, the Field Marshal's portrait on the wall, names
// on sashes over the table's edge ("the names should hang like sash off the edges of the tables"), then the cloth's gold fringe (his pick)
// and the row with both sides' dishes. Every picture was painted ahead of time (tools/fake-moustache/pack.py), so a TV only moves them.
// Laid out on a 1600 x 900 stage, scaled to fit; the hall reaches 200 further out on each side so it always fills the screen.
import { h, shuffle } from "./util.js";
import { pic, src, dish, covered } from "./fmart.js";
import { CAST, WHO, PORTRAIT, face } from "../data/fmcast.js";

const SEATS = [117, 316, 512, 705, 898, 1089, 1284, 1481], SY = 499, R = 75; // the middle of each chip and its radius
const PANES = [[206, 214], [1402, 214], [76, 214], [1534, 214], [206, 90], [1402, 90], [76, 90]]; // the windows, for whoever has been thrown out in the snow
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), px = (v) => v + "px";
/** a face as a picture with the middle of the chip at x, y and radius r (the picture is 576 x 608, the chip 320 wide at 288, 440) */
const at = (x, y, r) => ({ left: px(x - 288 * r / 160), top: px(y - 440 * r / 160), width: px(576 * r / 160) });
const kept = {}, keep = (n) => { if (!kept[n]) { const i = new Image(); i.src = src(n); kept[n] = i; } };
export const loadFaces = (ids) => ids.forEach((id) => ["idle", "wow", "ally", "nazi"].forEach((l) => keep(`${id}-${l}`)));

/** Keeps the stage scaled to the screen while it is on the page. */
function scaled(els) {
  const place = () => {
    if (!els[0].isConnected) return;
    const x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0;
    const k = Math.min(w / 1600, innerHeight / 900), x = x0 + w / 2 - 800 * k, y = (innerHeight - 900 * k) / 2;
    els.forEach((e) => { e.style.transform = `translate(${x}px, ${y}px) scale(${k})`; });
  };
  requestAnimationFrame(place); addEventListener("resize", place); return () => removeEventListener("resize", place);
}

export function banquet() {
  let dead = false, crew = [], talking = null, camAt = "1,0", quiet = false, thrown = 0;
  /* ---------- the hall, back to front ---------- */
  const leader = h("div", { class: "fm-leader" }, pic("leader")), panes = h("div", { class: "fm-panes" });
  const cast = h("div", { class: "fm-cast" }), votes = h("div", { class: "fm-votes" }), front = h("div", { class: "fm-front" });
  const flames = [[53, 326], [1547, 326]].map(([x, y], i) => h("i", { class: "fm-flame", style: { left: px(x), top: px(y), animationDelay: -i * .5 + "s" } }));
  const hall = pic("hall", "fm-hall"), table = pic("table", "fm-table"), sides = (n) => ["l", "r"].map((d) => pic(n, `fm-${n} fm-side ${d}`)), cam = h("div", { class: "fm-cam" }, ...sides("hall"), hall, leader, panes, cast, ...sides("table"), table, ...flames, votes, front);
  const dim = h("div", { class: "fm-dim" }), backdrop = h("div", { class: "fm-back", "aria-hidden": "true" }, h("div", { class: "fm-stage" }, cam, dim));
  /* ---------- in front of it: sashes, fringe, the bottom row ---------- */
  const names = h("div", { class: "fm-names" }), big = h("div", { class: "fm-big" }), hand = h("div", { class: "fm-hand" }), taps = h("div", { class: "fm-taps" });
  const words = h("div", { class: "fm-words", "aria-live": "polite" }), acts = h("div", { class: "tg-actbar fm-acts", "data-own": "" });
  const tray = (k, n, side, label) => { const slots = Array.from({ length: n }, () => h("i", {}, pic("dome"), pic(k))), t = h("span"); return { el: h("div", { class: "fm-tray " + side }, h("div", { class: "row" }, slots), t), slots, set(v) { slots.forEach((s, i) => s.classList.toggle("on", i < v)); t.textContent = `${v} of ${n} ${label}`; } }; };
  const plans = tray("plan", 5, "l", "secret plans"), pretzels = tray("pretzel", 6, "r", "pretzels");
  const el = h("div", { class: "fm-stage fm-top" }, h("div", { class: "fm-row" }), h("div", { class: "fm-fringe" }), names, plans.el, pretzels.el, big, hand, h("div", { class: "fm-foot" }, words, acts), taps);
  let unscale = () => {};

  /** lean in on x of the stage; the table's edge stays where it is, so the sashes and the words never move */
  function lean(k = 1, x = 800) {
    const y = 651, w = 1600 / k; x = Math.max(-180 + w / 2, Math.min(1780 - w / 2, x)); const s = `${k},${x}`; if (s === camAt) return; camAt = s;
    cam.style.transform = `translate(${800 - x * k}px, ${y - y * k}px) scale(${k})`;
    crew.forEach((c) => { c.tag.style.left = px(800 + (c.x - x) * k); });
  }
  const seatOf = (p) => crew.find((c) => c.p === p || c.p.id === p?.id);
  const look = (c, l) => { if (!c || c.gone) return; const s = face(c.id, c.end || l); if (c.pic.getAttribute("src") !== s) c.pic.setAttribute("src", s); };
  const hop = (n, cls = "hop") => { n.classList.remove(cls); void n.offsetWidth; n.classList.add(cls); };

  /* ---------- who sits where ---------- */
  /** players = [{ id, name, who }] in the order they sit, in the middle of the table. */
  function seats(players) {
    const n = players.length, first = Math.floor((8 - n) / 2), old = crew;
    crew.filter((c) => !players.includes(c.p)).forEach((c) => { c.el.remove(); c.tag.remove(); c.vote.remove(); });
    crew = players.map((p, i) => {
      const x = SEATS[first + i], was = old.find((c) => c.p === p && c.id === p.who), c = was || { p, id: p.who };
      c.x = x;
      if (!was) {
        c.pic = h("img", { alt: "", src: face(p.who), draggable: "false" }); c.el = h("div", { class: "fm-who", style: { animationDelay: -i * .61 + "s" } }, c.pic);
        c.role = h("u"); c.say = h("b", {}, p.name); c.tag = h("div", { class: "fm-sash" }, c.role, c.say); c.vote = h("div", { class: "fm-vote" });
        cast.append(c.el); names.append(c.tag); votes.append(c.vote);
      }
      Object.assign(c.el.style, at(x, SY, R)); c.tag.style.left = px(x); c.vote.style.left = px(x); fitName(c); return c;
    });
    loadFaces(players.map((p) => p.who)); return crew;
  }
  const fitName = (c) => { let s = 24; c.say.style.fontSize = px(s); while (s > 13 && c.say.scrollWidth > 122) c.say.style.fontSize = px(--s); };
  /** the little line above a name: Host, Waiter, or in a solo game what you know about them. fn(p) = [words, class]. all: at the end, also for whoever is out in the snow */
  function tags(fn, all) { for (const c of crew) { const [t, cls] = fn(c.p) || [], out = c.gone && !all; c.role.textContent = out ? "Out in the snow" : t || ""; c.tag.className = "fm-sash" + (out ? " gone" : cls ? " " + cls : ""); fitName(c); } }

  /* ---------- words ---------- */
  function say(title, small = "", { quote = false } = {}) {
    words.className = "fm-words" + (quote ? " q" : ""); words.replaceChildren(h("div", { class: "big" }, title), small ? h("div", { class: "small" }, small) : ""); fit(); hop(words, "in");
  }
  /** the biggest letters that fit the row */
  function fit() { const B = words.firstChild, tall = 88; if (!B?.style) return; let s = words.classList.contains("q") ? 30 : 46; B.style.fontSize = px(s); while (s > 17 && words.offsetHeight > tall) B.style.fontSize = px(s -= 1); }
  new MutationObserver(() => { el.classList.toggle("asks", !!acts.childElementCount); fit(); }).observe(acts, { childList: true });
  const shade = (on) => { dim.classList.toggle("on", !!on); };
  const hush = () => { words.replaceChildren(); hand.replaceChildren(); acts.replaceChildren(); shade(false); };
  /** Somebody speaks: the picture leans in and their line goes in the bottom row. who = a player, or "leader" for the portrait. */
  async function speak(who, line, { ms = 0 } = {}) {
    if (dead) return; ms ||= 1700 + line.length * 46; const me = talking = {}, c = typeof who === "object" ? seatOf(who) : null;
    hand.replaceChildren(); const who2 = c ? c.el : leader; if (c) lean(1.45, c.x); else lean();
    who2.classList.add("talk"); say(`“${line}”`, c ? (c.p.name === WHO[c.id].short ? WHO[c.id].name : `${c.p.name}, as ${WHO[c.id].name}`) : "The portrait on the wall", { quote: true });
    setTimeout(() => who2.classList.remove("talk"), Math.min(ms - 300, 600 + line.length * 42)); await sleep(ms); if (dead) return;
    if (talking === me) { if (!quiet) lean(); words.replaceChildren(); await sleep(260); }
  }

  /* ---------- the dishes ---------- */
  function board(P, Z) { plans.set(P); pretzels.set(Z); backdrop.classList.toggle("late", Z >= 3); }
  /** A dish is served: the cover comes in, up it goes, and the dish joins its side's row. */
  async function serve(k, P, Z, onLift) {
    const t = k === "P" ? plans : pretzels, n = k === "P" ? P : Z, lid = pic("lid", "lid"), food = pic(k === "P" ? "plan" : "pretzel", "food"), b = h("div", { class: "fm-serve " + k }, food, lid);
    crew.forEach((c) => look(c, "wow")); shade(true); lean(1.06); big.replaceChildren(b); await sleep(1500); if (dead) return;
    b.classList.add("open"); onLift?.(); await sleep(2600); if (dead) return;
    const s = t.slots[n - 1], z = s.offsetLeft + t.el.offsetLeft + s.offsetWidth / 2, y = t.el.offsetTop + s.offsetTop + s.offsetHeight / 2;
    b.style.setProperty("--x", px(z - 800)); b.style.setProperty("--y", px(y - 440)); b.classList.add("go"); await sleep(560);
    b.remove(); board(P, Z); hop(s, "new"); shade(false); lean(); crew.forEach((c) => look(c, "idle")); await sleep(700);
  }
  /** dishes in front of everybody. Buttons if onPick is on them. */
  const deal = (els) => { hand.replaceChildren(...els); shade(els.length); if (els[0]?.tagName === "BUTTON") els[0].focus({ preventScroll: true }); };
  /** one of the dishes on show goes in the bin */
  async function bin(d) { if (!d) return; d.classList.add("binned"); await sleep(800); d.remove(); }

  /* ---------- the vote ---------- */
  const voteIn = (p) => { const c = seatOf(p); if (c && !c.vote.firstChild) { c.vote.className = "fm-vote in"; c.vote.append(pic("mug")); } }; // their glass is on the table, but nobody knows what they'll do with it
  async function vote(map, sound) {
    const l = crew.filter((c) => map.has(c.p.id)); l.forEach((c) => voteIn(c.p)); await sleep(500);
    for (const c of l) { if (dead) return; const yes = map.get(c.p.id); c.vote.firstChild.setAttribute("src", src(yes ? "mug" : "smash")); c.vote.className = "fm-vote " + (yes ? "yes" : "no"); sound?.(yes); if (yes) hop(c.el); await sleep(330); }
  }
  const clearVotes = () => crew.forEach((c) => { c.vote.replaceChildren(); c.vote.className = "fm-vote"; look(c, "idle"); });

  /* ---------- choosing on the TV itself ---------- */
  /** Tap somebody at the table, or use the arrows. Resolves with the player. */
  function pickSeat(list, onFocus) {
    return new Promise((res) => {
      taps.replaceChildren(...crew.filter((c) => list.includes(c.p)).map((c) => {
        c.el.classList.add("can");
        const t = h("button", { type: "button", class: "fm-tap", "aria-label": c.p.name || WHO[c.id].name, style: { left: px(c.x - 88), top: "330px", width: "176px", height: "420px" },
          onfocus: () => { c.el.classList.add("sel"); c.tag.classList.add("sel"); onFocus?.(c); }, onblur: () => { c.el.classList.remove("sel"); c.tag.classList.remove("sel"); }, onmouseenter: () => t.focus({ preventScroll: true }),
          onclick: () => { crew.forEach((x) => { x.el.classList.remove("can", "sel"); x.tag.classList.remove("sel"); }); taps.replaceChildren(); res(c.p); } });
        return t;
      }));
      taps.firstChild?.focus({ preventScroll: true });
    });
  }
  /** Before dinner everybody picks a disguise. show(id): the light is on them. take(id, player): somebody has them. */
  function lineUp() {
    const all = CAST.map((c) => ({ id: "c-" + c.id, name: "", who: c.id })), mine = {}; seats(all); el.classList.add("choosing");
    const show = (id) => { crew.forEach((c) => c.el.classList.toggle("sel", c.id === id)); say(`“${WHO[id].hello}”`, `${WHO[id].name}. ${WHO[id].about}`, { quote: true }); };
    return { show, take(id, p) { mine[id] = p; const c = crew.find((x) => x.id === id); c.say.textContent = p.name; c.tag.classList.add("got"); fitName(c); look(c, "wow"); hop(c.el); setTimeout(() => look(c, "idle"), 900); },
      pick: () => pickSeat(all.filter((a) => !mine[a.who]), (c) => show(c.id)).then((p) => p.who),
      done() { el.classList.remove("choosing"); crew.forEach((c) => c.el.classList.remove("sel")); hush(); } };
  }

  /* ---------- big moments ---------- */
  /** The Host tugs a moustache. Only they feel whether it moved, so the picture must look the same either way. */
  async function tug(p, sound) {
    const c = seatOf(p); if (!c) return; quiet = true; lean(1.55, c.x); look(c, "wow"); await sleep(900);
    for (let i = 0; i < 3 && !dead; i++) { sound?.(i); hop(c.el, "tug"); await sleep(620); }
    quiet = false;
  }
  /** Out in the snow: off the chair, and a minute later there's a cold face at the window. */
  async function throwOut(p, sound) {
    const c = seatOf(p); if (!c) return; quiet = true; lean(1.4, c.x); look(c, "wow"); hop(c.el, "shiver"); await sleep(1300); if (dead) return; sound?.(); lean();
    const left = c.x < 800, [x, y] = PANES[thrown++ % PANES.length];
    c.el.animate([{ transform: "none" }, { transform: `translate(${left ? 40 : -40}px, -40px) rotate(${left ? 12 : -12}deg)`, offset: .2 }, { transform: `translate(${left ? -1100 : 1100}px, -420px) rotate(${left ? -620 : 620}deg)` }], { duration: 1100, easing: "cubic-bezier(.5,0,.9,.6)", fill: "forwards" });
    await sleep(1150); if (dead) return; c.gone = true; c.el.remove(); c.vote.replaceChildren();
    const f = h("div", { class: "fm-cold", style: { ...at(x, y, 33) } }, h("img", { alt: "", src: face(c.id, "wow") })); panes.append(f); await sleep(900); quiet = false;
  }
  /** a moustache comes off and flies away */
  function fly(c, x = c.x, y = SY + 18, w = 110, to = front) { const t = pic("tache", "fm-fly"); Object.assign(t.style, { left: px(x - w / 2), top: px(y - w * .16), width: px(w) }); t.style.setProperty("--d", x < 800 ? -1 : 1); to.append(t); setTimeout(() => t.remove(), 1900); }
  /** The end: every Ally's moustache comes off, the Nazis' stay on, and then the Field Marshal. nazis = players, boss = the player who was him. */
  async function unmask(nazis, boss, cue) {
    quiet = true; lean(); clearVotes();
    for (const c of crew) { if (dead) return; if (c.gone || nazis.includes(c.p) || c.p === boss) continue; cue?.("off"); fly(c); c.end = "ally"; look(c); hop(c.el, "boing"); await sleep(380); }
    await sleep(700);
    for (const c of crew) { if (dead) return; if (c.gone || !nazis.includes(c.p) || c.p === boss) continue; lean(1.3, c.x); cue?.("stuck"); hop(c.el, "tug"); await sleep(650); c.end = "nazi"; look(c); await sleep(1100); }
    lean(); await sleep(400); if (dead) return;
    const c = seatOf(boss); if (!c) return; shade(true);
    const rays = h("div", { class: "fm-rays" }), me = h("img", { class: "me", alt: "", src: face(c.id, "wow") }), him = pic("leader", "him"), b = h("div", { class: "fm-reveal" }, rays, me, him); big.replaceChildren(b); await sleep(900); if (dead) return;
    cue?.("tug"); hop(me, "tug"); await sleep(700); hop(me, "tug"); await sleep(700); if (dead) return;
    cue?.("leader"); fly(c, 800, 390, 260, big); b.classList.add("on"); c.end = "nazi"; look(c); quiet = false; await sleep(900);
  }
  /** the winning side jumps about until the end */
  function party(list) { shade(false); big.replaceChildren(); lean(); const t = setInterval(() => { if (dead) return clearInterval(t); crew.forEach((c, i) => list.includes(c.p) && !c.gone && setTimeout(() => hop(c.el), i * 70)); }, 900); stops.push(() => clearInterval(t)); }
  const stops = [];

  /* ---------- small talk ---------- */
  const decks = {}, dealt = (k, list) => { if (!decks[k]?.length) decks[k] = shuffle(list.map((_, i) => i)); return list[decks[k].pop()]; };
  /** what the portrait says about something: plan, pretzel, danger, smashed, chaos, thrown */
  const portrait = (k) => dealt("p-" + k, PORTRAIT[k]);
  /** a line for whoever fancies talking: somebody at the table, or the portrait. { who, line } */
  function chat(v) {
    const l = crew.filter((c) => !c.gone), c = Math.random() < .3 ? null : l[Math.floor(Math.random() * l.length)]; if (!c) return { who: "leader", line: portrait("random") };
    const others = l.filter((x) => x !== c).map((x) => x.p.name), any = others[Math.floor(Math.random() * others.length)];
    return { who: c.p, line: dealt(c.id, WHO[c.id].say).replace(/\{(\w+)\}/g, (_, k) => (k !== "name" && v[k] && v[k] !== c.p.name ? v[k] : any)) };
  }

  function off() { if (dead) return; dead = true; stops.forEach((f) => f()); unscale(); backdrop.remove(); document.body.classList.remove("fm-on"); }
  function begin() { document.body.append(backdrop); document.body.classList.add("fm-on"); unscale = scaled([backdrop.firstChild, el]); board(0, 0); ["hall", "table", "leader", "dome", "lid", "plan", "pretzel", "mug", "smash", "tache", "fringe", "sash-red", "sash-ivory", "sash-gold"].forEach(keep); }
  return { el, acts, begin, off, seats, tags, say, hush, speak, portrait, chat, board, serve, deal, bin, vote, voteIn, clearVotes, pickSeat, lineUp, tug, throwOut, unmask, party, lean, shade, dish, covered, look: (p, l) => look(seatOf(p), l), seated: () => crew };
}
