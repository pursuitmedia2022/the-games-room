// Inside Job on the TV (Kevin 2026-12-25: a full redesign, mafia, "at a mansion around the dinner table", with a godfather).
// The Don's dining room: up to eight players along one side of a long table with the Don in the middle. Five silver domes stand on it,
// one for every Business card (lifted: cash). Six portraits hang on the wall, one for every Evidence card (played: a police photo).
// The room, the table, the props and every face are pictures made ahead of time (tools/inside-job/v3), so a slow TV only has to move them.
// Laid out on a 1600 x 900 stage, scaled to fit; the room reaches 200 further out on each side so it always fills the screen.
import { h, shuffle } from "./util.js";
import { voteCard, back, card } from "./ijart.js";
import { CREW, WHO, face } from "../data/ijcrew.js";
import { RANDOM } from "../data/ijlines.js";

// where the pictures go, from tools/inside-job/v3/bake.js: the middle of each chip and its radius, then boxes as x, y, w, h
export const PLACE = {
  seats: [[142, 566, 66], [295, 565, 65.5], [447, 564, 65], [597, 563, 65], [1003, 563, 65], [1153, 564, 65], [1305, 565, 65.5], [1458, 566, 66]], don: [800, 525, 88],
  pics: [[357, 168], [477, 152], [598, 137], [846, 137], [967, 152], [1087, 168]].map(([x, y]) => [x, y, 156, 182]),
  domes: [390, 558, 725, 892, 1060].map((x) => [x, 600, 150, 110]), big: [520, 378, 560, 420],
  flames: [[329, 587], [365, 578], [401, 587], [1199, 587], [1235, 578], [1271, 587]],
};
const TOP = { linguine: 2.0, nonna: 2.5, tiny: 1.5, dolly: 2.3, vinnie: 2.6, bernie: 2.4, fingers: 1.7, norman: 2.1, don: 1.75 }; // how far the hat reaches above the chip's middle, in chip radiuses
const DIR = "/brand/inside-job/", src = (n) => `${DIR}${n}.webp`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const box = ([x, y, w, hh]) => ({ left: x + "px", top: y + "px", width: w + "px", height: hh + "px" });
/** a face as a picture, with the middle of the chip at x, y and radius r (the picture is 576 x 672, the chip 320 wide at 288, 440) */
const at = (x, y, r) => ({ left: x - 288 * r / 160 + "px", top: y - 440 * r / 160 + "px", width: 576 * r / 160 + "px" });
/** the same as a box: x, y, w, h */
export const faceBox = (x, y, r) => [x - 288 * r / 160, y - 440 * r / 160, 576 * r / 160, 672 * r / 160];
const kept = {}; const keep = (n) => { if (!kept[n]) { const i = new Image(); i.src = src(n); kept[n] = i; } return kept[n]; };
export const loadFaces = (ids) => ids.forEach((id) => (id === "sprinkles" ? ["idle", "talk"] : id === "don" ? ["idle", "talk", "wow", "mad"] : ["idle", "talk", "wow", "mad", "rat", "hat"]).forEach((l) => keep(`${id}-${l}`)));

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

export function mansion() {
  let dead = false, crew = [], b = 0, e = 0, talking = null, camAt = "1,0";
  const img = (n, cls, st) => h("img", { class: cls, alt: "", src: src(n), style: st || null, draggable: "false" });
  /* ---------- the room, back to front ---------- */
  const police = img("room-police", "mn-room mn-police"), pics = PLACE.pics.map((p, i) => h("div", { class: "mn-pic", style: box(p) }, h("div", { class: "in" }, img("pic-" + i, ""), img("exhibit-" + i, "on"))));
  const cast = h("div", { class: "mn-cast" }), don = h("div", { class: "mn-who mn-don", style: at(...PLACE.don) }, h("img", { alt: "", src: face("don") }));
  const domes = PLACE.domes.map((p) => h("div", { class: "mn-dome", style: box(p) }, img("plate", "pl"), img("cash", "cash"), img("dome", "lid")));
  const flames = PLACE.flames.map(([x, y], i) => h("i", { class: "mn-flame", style: { left: x + "px", top: y + "px", animationDelay: -i * .37 + "s" } }));
  const bigD = h("div", { class: "mn-big", style: box(PLACE.big), hidden: "" }, img("big-cheese", "ch"), img("big-dome", "lid"));
  const votes = h("div", { class: "mn-votes" }), front = h("div", { class: "mn-front" }), names = h("div", { class: "mn-names" });
  const scene = h("div", { class: "mn-scene" }, img("room", "mn-room"), police, ...pics, votes, don, cast, img("table", "mn-table"), ...domes, bigD, ...flames, names, front);
  const night = h("canvas", { class: "mn-night", width: 1000, height: 563 }); // the dark in "Lights out", with holes where the torches shine
  const under = h("div", { class: "mn-under" }); // whoever pops up from under the table
  const backdrop = h("div", { class: "mn-back", "aria-hidden": "true" }, h("div", { class: "mn-stage" }, h("div", { class: "mn-cam" }, scene), night, under));
  /* ---------- the words, printed on the tablecloth ---------- */
  const words = h("div", { class: "mn-words", "aria-live": "polite" }), hand = h("div", { class: "mn-hand" }), acts = h("div", { class: "tg-actbar mn-acts" });
  const info = h("div", { class: "mn-info l" }), info2 = h("div", { class: "mn-info r" }), taps = h("div", { class: "mn-taps" });
  const el = h("div", { class: "mn-stage mn-top" }, info, info2, hand, h("div", { class: "mn-foot" }, words, acts), taps);
  let unscale = () => {};

  const cam = backdrop.querySelector(".mn-cam");
  /** lean in on x of the stage (the bottom of the table stays put, so the words always have the cloth behind them) */
  function lean(k = 1, x = 800) { const w = 1600 / k; x = Math.max(-190 + w / 2, Math.min(1790 - w / 2, x)); const s = `${k},${x}`; if (s === camAt) return; camAt = s; cam.style.transform = `translate(${800 - x * k}px, ${900 - 900 * k}px) scale(${k})`; el.classList.toggle("lean", k > 1.02); backdrop.classList.toggle("lean", k > 1.02); }
  const seatOf = (p) => crew.find((c) => c.p === p || c.p.id === p?.id);
  const look = (c, l) => { if (!c || c.gone) return; c.look = l; const s = face(c.id, c.rat ? "rat" : l); if (c.pic.getAttribute("src") !== s) c.pic.setAttribute("src", s); };
  const donLook = (l) => don.firstChild.setAttribute("src", face("don", l));
  const hop = (n, cls = "hop") => { n.classList.remove(cls); void n.offsetWidth; n.classList.add(cls); };

  /* ---------- who sits where ---------- */
  /** players = [{ id, name, who }] in the order they sit. Up to eight, closest to the Don first. */
  function seats(players) {
    const n = players.length, L = Math.ceil(n / 2), slots = [...Array(L)].map((_, i) => 4 - L + i).concat([...Array(n - L)].map((_, i) => 4 + i));
    crew.filter((c) => !players.includes(c.p)).forEach((c) => { c.el.remove(); c.tag.remove(); c.vote.remove(); }); const old = crew;
    crew = players.map((p, i) => {
      const [x, y, r0] = PLACE.seats[slots[i]], r = r0 * (p.who === "tiny" ? 1.1 : 1), was = old.find((c) => c.p === p && c.id === p.who), c = was || { p, id: p.who, look: "idle" };
      c.x = x; c.y = y; c.r = r; c.top = y - (TOP[p.who] || 2) * r;
      if (!was) {
        c.pic = h("img", { alt: "", src: face(p.who) }); c.el = h("div", { class: "mn-who", style: { animationDelay: -i * .61 + "s" } }, c.pic);
        c.role = h("small", {}); c.say = h("b", {}, p.name); c.tag = h("div", { class: "mn-tag" }, c.role, c.say);
        c.fr = h("div", { class: "fr" }); c.vote = h("div", { class: "mn-vote" }, h("div", { class: "in" }, back(84), c.fr));
        cast.append(c.el); names.append(c.tag); votes.append(c.vote);
      }
      Object.assign(c.el.style, at(x, y, r)); c.tag.style.left = x + "px"; c.vote.style.left = x + "px"; c.vote.style.top = c.top - 112 + "px"; return c;
    });
    loadFaces(players.map((p) => p.who)); return crew;
  }
  /** the little label on a name: Boss, Right Hand, or in a solo game what you know about them */
  function tags(fn) { for (const c of crew) { const [t, cls] = fn(c.p) || []; c.role.textContent = t || ""; c.tag.className = "mn-tag" + (cls ? " " + cls : "") + (c.gone ? " gone" : ""); } }

  /* ---------- words ---------- */
  /** big line, small line. font = whose lettering */
  function say(big, small = "", { who = null, cls = "" } = {}) {
    words.className = "mn-words" + (who ? ` q w-${who}` : "") + (cls ? " " + cls : ""); words.replaceChildren(h("div", { class: "big" }, big), small ? h("div", { class: "small" }, small) : "");
    fit();
    hop(words, "in");
  }
  /** the biggest letters that leave room for the button (if there is one) above the bottom edge */
  function fit() { const B = words.firstChild, tall = acts.childElementCount ? 62 : 110; if (!B?.style) return; let s = 56; B.style.fontSize = s + "px"; while (s > 22 && words.offsetHeight > tall) B.style.fontSize = (s -= 2) + "px"; }
  new MutationObserver(fit).observe(acts, { childList: true });
  const hush = () => { words.replaceChildren(); hand.replaceChildren(); acts.replaceChildren(); };
  let quiet = false; // a big moment is on: nobody leans back out by themselves
  /** Somebody speaks: the picture leans in on them and their line goes on the cloth. who = a player, "don", "sprinkles" or "shadow". */
  async function speak(who, line, { ms = 0, look: l = null, sub = null, stay = false } = {}) {
    if (dead) return; ms ||= 1900 + line.length * 48; const me = talking = {}, c = typeof who === "object" ? seatOf(who) : null;
    hand.replaceChildren(); let mouth = 0;
    const flap = (on, off) => { let k = 0; mouth = setInterval(() => (++k % 4 ? on : off)(), 170); on(); setTimeout(() => { clearInterval(mouth); off(); }, Math.min(ms - 500, 500 + line.length * 42)); };
    if (c) { lean(1.45, c.x); c.el.classList.add("up"); flap(() => look(c, l || "talk"), () => look(c, "idle")); }
    else if (who === "don") { lean(1.45, 800); hop(don); flap(() => donLook(l || "talk"), () => donLook(l === "mad" ? "mad" : "idle")); }
    else {
      const cop = who === "sprinkles", pic = h("img", { alt: "", src: cop ? face("sprinkles") : src("shadow") }), pop = h("div", { class: "mn-pop " + who }, pic);
      if (!stay) lean(1.12, cop ? 1000 : 600); under.replaceChildren(pop); void pop.offsetWidth; pop.classList.add("on"); el.classList.add("guest");
      if (cop) flap(() => pic.setAttribute("src", face("sprinkles", "talk")), () => pic.setAttribute("src", face("sprinkles")));
    }
    const W = c ? WHO[c.id] : WHO[who]; say(line, sub || (c && c.p.name !== W.short ? `${W.name} (${c.p.name})` : W.name), { who: c ? c.id : who });
    await sleep(ms); clearInterval(mouth); if (dead) return;
    if (c) { look(c, "idle"); c.el.classList.remove("up"); } else if (who === "don") donLook("idle"); else { under.firstChild?.classList.remove("on"); }
    if (talking === me) { if (!quiet && !stay) lean(); words.replaceChildren(); el.classList.remove("guest"); await sleep(260); }
  }

  /* ---------- the board: domes and portraits ---------- */
  function board(B, E) { b = B; e = E; domes.forEach((d, i) => d.classList.toggle("open", i < b)); pics.forEach((p, i) => p.classList.toggle("on", i < e)); backdrop.classList.toggle("heat", e >= 3); }
  function facts(deck, fails) { info.replaceChildren(h("span", { class: "mn-deck" }, back(34), back(34), back(34)), h("div", {}, h("b", {}, String(deck)), h("small", {}, deck === 1 ? "card left" : "cards left"))); info2.replaceChildren(h("div", {}, h("span", { class: "mn-dots" }, [1, 2, 3].map((i) => h("i", { class: i <= fails ? "on" : "" }))), h("small", {}, "failed votes"))); }
  /** A card is played: it turns over in the air, then a dome lifts or a portrait flips. */
  async function play(k, B, E, onLand) {
    const spot = k === "B" ? PLACE.domes[B - 1] : PLACE.pics[E - 1], c = h("div", { class: "mn-fly" }, h("div", { class: "in" }, back(190), h("div", { class: "fr" }, card(k, { size: 190 }))));
    crew.forEach((x) => look(x, "wow")); lean(1.12, 800); front.append(c); void c.offsetWidth; c.classList.add("on"); await sleep(760); c.classList.add("turn"); donLook(k === "B" ? "talk" : "mad"); await sleep(1250); if (dead) return;
    c.style.setProperty("--x", spot[0] + spot[2] / 2 - 800 + "px"); c.style.setProperty("--y", spot[1] + spot[3] / 2 - 420 + "px"); c.classList.add("go"); if (k === "E") backdrop.classList.add("siren"); await sleep(520);
    c.remove(); board(B, E); onLand?.(); const el2 = k === "B" ? domes[B - 1] : pics[E - 1]; hop(el2, "new"); if (k === "B") notes(spot[0] + 75, 640, 12);
    await sleep(900); crew.forEach((x) => look(x, k === "B" ? "idle" : "mad")); await sleep(k === "E" ? 900 : 300); backdrop.classList.remove("siren"); donLook("idle"); crew.forEach((x) => look(x, "idle")); lean();
  }
  /** banknotes flying up from x, y */
  function notes(x, y, n, spread = 1) { for (let i = 0; i < n; i++) { const o = h("i", { class: "mn-note", style: { left: x + "px", top: y + "px" } }); front.append(o); const a = (Math.random() - .5) * 520 * spread, up = 160 + Math.random() * 300 * spread, t = 1500 + Math.random() * 1200; o.animate([{ transform: "translate(0,0) rotate(0)", opacity: 1 }, { transform: `translate(${a * .6}px, ${-up}px) rotateX(300deg) rotate(${a}deg)`, opacity: 1, offset: .4, easing: "ease-in" }, { transform: `translate(${a}px, 260px) rotateX(900deg) rotate(${a * 2}deg)`, opacity: 0 }], { duration: t, easing: "cubic-bezier(.2,.7,.4,1)" }).onfinish = () => o.remove(); } }

  /* ---------- the vote ---------- */
  async function vote(map) {
    const l = crew.filter((c) => map.has(c.p.id)); l.forEach((c) => { c.fr.replaceChildren(voteCard(map.get(c.p.id), { size: 84 })); c.vote.className = "mn-vote up"; }); await sleep(850);
    for (const c of l) { if (dead) return; c.vote.classList.add("shown"); look(c, map.get(c.p.id) ? "talk" : "mad"); hop(c.el); await sleep(260); }
  }
  const voteIn = (p) => { const c = seatOf(p); if (c) { c.vote.className = "mn-vote peek"; } }; // their card is in: it peeks out behind them
  const clearVotes = () => crew.forEach((c) => { c.vote.className = "mn-vote"; look(c, "idle"); });

  /* ---------- choosing on the TV itself ---------- */
  /** Tap somebody at the table (or use the arrows). list = players. Resolves with the player. */
  function pickSeat(list) { return new Promise((res) => { taps.replaceChildren(...crew.filter((c) => list.includes(c.p)).map((c) => { c.el.classList.add("can"); const t = h("button", { type: "button", class: "mn-tap", "aria-label": c.p.name, style: { left: c.x - 76 + "px", top: c.top + "px", width: "152px", height: 772 - c.top + "px" }, onfocus: () => { c.el.classList.add("sel"); look(c, "wow"); }, onblur: () => { c.el.classList.remove("sel"); look(c, "idle"); }, onmouseenter: () => t.focus({ preventScroll: true }), onclick: () => { crew.forEach((x) => { x.el.classList.remove("can", "sel"); look(x, "idle"); }); taps.replaceChildren(); res(c.p); } }); return t; })); taps.firstChild?.focus({ preventScroll: true }); }); }
  /** Cards in front of the Don. Buttons if onPick is on them. */
  const deal = (els) => { hand.replaceChildren(...els); if (els[0]?.tagName === "BUTTON") els[0].focus({ preventScroll: true }); };

  /* ---------- who's who: everybody picks a character before dinner ---------- */
  /** cast = the eight on show. take(id, player): somebody has them. show(id): the light is on them. */
  function lineUp() {
    const all = CREW.map((c) => ({ id: "c-" + c.id, name: "", who: c.id })), mine = {}; seats(all); el.classList.add("choosing"); backdrop.classList.add("choosing");
    const show = (id) => { crew.forEach((c) => { const on = c.id === id; c.el.classList.toggle("sel", on); if (!mine[c.id]) look(c, on ? "talk" : "idle"); }); say(WHO[id].hello, WHO[id].name + ". " + WHO[id].about, { who: id }); };
    return { show, take(id, p) { mine[id] = p; const c = crew.find((x) => x.id === id); c.say.textContent = p.name; c.tag.classList.add("got"); look(c, "wow"); hop(c.el); setTimeout(() => look(c, "idle"), 900); },
      pick: () => new Promise((res) => { let last = null; pickSeat(all.filter((a) => !mine[a.who])).then((p) => res(p.who)); [...taps.children].forEach((t, i) => t.addEventListener("focus", () => { const id = CREW.filter((c) => !mine[c.id])[i].id; if (id !== last) { last = id; show(id); } })); show(CREW.find((c) => !mine[c.id]).id); }),
      done() { el.classList.remove("choosing"); backdrop.classList.remove("choosing"); crew.forEach((c) => c.el.classList.remove("sel")); hush(); } };
  }

  /* ---------- lights out ---------- */
  const beams = new Map(); let nightOn = 0, raf = 0;
  function drawNight(t) {
    const X = night.getContext("2d"), q = 1000 / 1600; X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = "source-over"; X.clearRect(0, 0, 1000, 563); X.fillStyle = "rgba(7,7,24,.93)"; X.fillRect(0, 0, 1000, 563); X.scale(q, q);
    const list = [...beams.values()].map((b) => { const u = Math.min(1, (t - b.t0) / 650), k = 1 - (1 - u) ** 3; return { ...b, x: b.from + (b.tx + Math.sin(t / 700 + b.from) * 8 - b.from) * k, y: 860 + (b.ty + Math.cos(t / 800 + b.from) * 6 - 860) * k, k }; });
    for (const l of list) { X.globalCompositeOperation = "destination-out"; const g = X.createRadialGradient(l.x, l.y, 20, l.x, l.y, 150); g.addColorStop(0, "rgba(0,0,0,.75)"); g.addColorStop(.6, "rgba(0,0,0,.5)"); g.addColorStop(1, "rgba(0,0,0,0)"); X.fillStyle = g; X.fillRect(l.x - 160, l.y - 160, 320, 320); }
    for (const l of list) { X.globalCompositeOperation = "lighter"; const a = Math.atan2(l.y - 940, l.x - l.from), nx = Math.cos(a + Math.PI / 2), ny = Math.sin(a + Math.PI / 2), g = X.createLinearGradient(l.from, 940, l.x, l.y); g.addColorStop(0, "rgba(255,236,180,.42)"); g.addColorStop(1, "rgba(255,236,180,.05)"); X.fillStyle = g; X.beginPath(); X.moveTo(l.from - nx * 8, 940 - ny * 8); X.lineTo(l.x - nx * 92, l.y - ny * 92); X.lineTo(l.x + nx * 92, l.y + ny * 92); X.lineTo(l.from + nx * 8, 940 + ny * 8); X.fill(); const w = X.createRadialGradient(l.x, l.y, 0, l.x, l.y, 140); w.addColorStop(0, "rgba(255,230,160,.16)"); w.addColorStop(1, "rgba(255,230,160,0)"); X.fillStyle = w; X.fillRect(l.x - 150, l.y - 150, 300, 300); }
    // two eyes blinking in the dark where the light isn't
    X.globalCompositeOperation = "source-over"; for (const c of crew) if (!c.gone && !list.some((l) => Math.hypot(l.x - c.x, l.y - c.y) < 150) && (t / 1000 + c.x) % 3.4 > .16) { X.fillStyle = "#fff"; for (const d of [-1, 1]) { X.beginPath(); X.ellipse(c.x + d * 14, c.y - 12, 8, 9, 0, 0, 7); X.fill(); } X.fillStyle = "#111"; for (const d of [-1, 1]) { X.beginPath(); X.arc(c.x + d * 14 + Math.sin(t / 900 + c.x) * 3, c.y - 12, 4, 0, 7); X.fill(); } }
    if (nightOn && !dead) raf = requestAnimationFrame(drawNight);
  }
  const dark = (on) => { nightOn = on; if (on) { beams.clear(); lean(); cancelAnimationFrame(raf); raf = requestAnimationFrame(drawNight); } backdrop.classList.toggle("dark", !!on); el.classList.toggle("dark", !!on); if (!on) setTimeout(() => cancelAnimationFrame(raf), 700); };
  function torch(p, target) { const a = seatOf(p), c = seatOf(target); if (a && c) { beams.set(p.id, { t0: performance.now(), from: a.x, tx: c.x + (a.x % 40 - 20), ty: c.y }); hop(c.el, "shiver"); } }

  /* ---------- big moments ---------- */
  /** a flying hat leaves a bare chip with rat ears behind */
  function unmask(p, delay = 0) { const c = seatOf(p); if (!c) return; return sleep(delay).then(() => { if (dead) return; const f = h("img", { class: "mn-hatfly", alt: "", src: face(c.id, "hat"), style: at(c.x, c.y, c.r) }); front.append(f); f.style.setProperty("--d", (c.x < 800 ? -1 : 1)); setTimeout(() => f.remove(), 2200); c.rat = true; look(c, "rat"); hop(c.el, "boing"); }); }
  /** taken for a ride: headlights at the window, a shiver, gone. Only the hat comes back. */
  async function ride(p, sound) {
    const c = seatOf(p); if (!c) return; quiet = true; lean(1.4, c.x); look(c, "wow"); backdrop.classList.add("lights"); hop(c.el, "shiver"); await sleep(1500); if (dead) return; sound?.();
    const d = c.x < 800 ? -1 : 1; c.el.animate([{ transform: "none" }, { transform: `translate(${-d * 20}px, -30px) rotate(${-d * 8}deg)`, offset: .2 }, { transform: `translate(${d * 1500}px, -60px) rotate(${d * 540}deg)` }], { duration: 1100, easing: "cubic-bezier(.5,0,.9,.6)", fill: "forwards" }); await sleep(1150); lean(); backdrop.classList.remove("lights"); await sleep(700);
    c.gone = true; c.pic.setAttribute("src", face(c.id, "hat")); c.el.getAnimations().forEach((a) => a.cancel()); c.el.classList.add("hatonly"); Object.assign(c.el.style, at(c.x, c.y + (c.id === "tiny" ? 100 : 78), c.r * .9)); c.tag.classList.add("gone"); hop(c.el, "drop"); quiet = false;
  }
  /** The Family wins: the biggest dome of all comes up in front of the Don. Under it, the cheese. Then the hats fly. */
  async function feast(rats, cue) {
    quiet = true; lean(1.18, 800); domes.forEach((d) => d.classList.add("away")); bigD.hidden = false; hop(bigD, "rise"); await sleep(1300); if (dead) return; cue?.("lift"); bigD.classList.add("open"); crew.forEach((c) => look(c, "wow")); donLook("wow"); notes(800, 640, 50, 1.7); await sleep(1500); if (dead) return;
    lean(); await sleep(500); for (const r of rats) { cue?.("hat"); await unmask(r); await sleep(750); } crew.forEach((c) => look(c, "talk")); const t = setInterval(() => { if (dead) return clearInterval(t); crew.forEach((c, i) => setTimeout(() => !c.rat && hop(c.el), i * 70)); notes(200 + Math.random() * 1200, 660, 5, 1.2); }, 1300); quiet = false; stops.push(() => clearInterval(t));
  }
  /** The Rats win: sirens, the Inspector, hats off, and the whole Family in one police photo. */
  async function raid(rats, line, cue) {
    quiet = true; backdrop.classList.add("siren", "raid"); crew.forEach((c) => look(c, "wow")); donLook("wow"); cue?.("siren"); await speak("sprinkles", line, { stay: true }); if (dead) return; lean(); for (const r of rats) { cue?.("hat"); await unmask(r); await sleep(700); } await sleep(700); if (dead) return;
    const flash = h("div", { class: "mn-flash" }), fam = crew.filter((c) => !c.rat), w = Math.min(310, 1330 / (fam.length + 1)), r = w * .42, x0 = 800 - w * fam.length / 2;
    const row = [{ id: "don" }, ...fam], shot = h("div", { class: "mn-lineup" }, img("lineup", "bg"), row.map((c, i) => h("img", { class: "f", alt: "", src: face(c.id, i % 2 ? "mad" : "wow"), style: at(x0 + i * w, 690 - r, r) }))); under.replaceChildren(); backdrop.firstChild.append(shot, flash); cue?.("flash"); hop(flash, "on"); shot.classList.add("on"); backdrop.classList.remove("siren"); el.classList.add("photo"); stops.push(() => {}); await sleep(900); hop(flash, "on"); cue?.("flash"); await sleep(600); quiet = false;
  }
  const stops = [];
  /** one of the cards on the table goes up in flames */
  async function burn(card) { if (!card) return; card.classList.add("burning"); card.append(...[...Array(7)].map((_, i) => h("i", { class: "fl", style: { left: 4 + i * 13 + "%", animationDelay: -i * .13 + "s" } }))); await sleep(1150); card.remove(); }

  /* ---------- small talk ---------- */
  const decks = {}, dealt = (k, list) => { if (!decks[k]?.length) decks[k] = shuffle(list.map((_, i) => i)); return list[decks[k].pop()]; };
  /** a line for whoever fancies talking: a character at the table, or the Don. Resolves { who, line } */
  function chat(v) { const l = crew.filter((c) => !c.gone), c = Math.random() < .4 ? null : l[Math.floor(Math.random() * l.length)], own = c && (c.id === "tiny" ? RANDOM.muscle : c.id === "bernie" ? RANDOM.consigliere : WHO[c.id].say), line = c ? dealt(c.id, own) : dealt("don", RANDOM.don); const other = c && v.name === c.p.name ? l.find((x) => x !== c)?.p.name : v.name; return { who: c ? c.p : "don", line: line.replace(/\{(\w+)\}/g, (_, k) => (k === "name" ? other : v[k]) ?? "someone") }; }

  function off() { if (dead) return; dead = true; nightOn = 0; stops.forEach((f) => f()); unscale(); backdrop.remove(); document.body.classList.remove("mn-on"); }
  function begin() { document.body.append(backdrop); document.body.classList.add("mn-on"); unscale = scaled([backdrop.firstChild, el]); loadFaces(["don", "sprinkles"]); ["room", "room-police", "table", "dome", "plate", "cash", "big-dome", "big-cheese", "lineup", "shadow"].forEach(keep); }
  return { el, acts, burn, begin, off, seats, tags, say, hush, speak, chat, board, facts, play, vote, voteIn, clearVotes, pickSeat, deal, lineUp, dark, torch, unmask, ride, feast, raid, lean, donLook, look: (p, l) => look(seatOf(p), l), seated: () => crew, pause: sleep };
}
