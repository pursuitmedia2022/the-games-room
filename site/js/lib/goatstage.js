// GET OFF MY MOUNTAIN!, the stage (Kevin's pick 2026-12-26). A snowy mountain with seven ledges and a flag on top, and the grumpy old goat who thinks he owns
// it on the crag beside it. The question hangs on the wooden sign, everybody's chip climbs the ledges, and the bottom row is three planks on the fence.
// Drawn at 1600 x 900 units and scaled to the screen; the painting carries on past every edge for other screen shapes. Look: css/goat.css. Pictures: tools/mountain/paint.py.
import { h, sleep, clock } from "./util.js";
import { chipEl } from "./players.js";
import { soundSet } from "./fx.js";

const SRC = "/brand/mountain/", MOODS = ["scowl", "shout", "charge", "laugh", "shock", "sulk"], got = [];
export const TOP = 8; // steps from the snow at the bottom to the flag
// where the chips stand on each step: the snow line, and the left and right end of the ledge
const STEP = [[768, 800, 1420], [678, 890, 1290], [568, 925, 1250], [484, 945, 1215], [398, 970, 1200], [320, 990, 1190], [245, 1010, 1175], [182, 1035, 1160], [120, 1100, 1100]];
const SIZE = [70, 70, 68, 66, 64, 62, 60, 58, 56], PERCH = [1326, 118];
const calm = matchMedia("(prefers-reduced-motion: reduce)");

export const goatSfx = soundSet({ ask: "slide", lock: "lockin", right: "right", wrong: "wrong", climb: "climb", charge: "gallop", hit: [["boing"], ["fall", 0.12, 0.7]], laugh: "laugh", sulk: "awww", win: [["victory"], ["applause", 0.5]], lose: "laugh" });

/** Fetches the paintings, so the mountain is there when the lobby closes. */
export function mountainReady() {
  if (!got.length) for (const n of ["scene", "plank", ...MOODS.map((m) => "goat-" + m)]) { const i = new Image(); i.src = `${SRC}${n}.webp`; got.push(i); }
  return Promise.race([Promise.all(got.map((i) => i.decode().catch(() => {}))), sleep(6000)]);
}

/** Builds the stage in `body`. bar: the game's timer bar, which also drives the clock on the sign. */
export function goatStage(body, players, bar) {
  const el = (cls, ...kids) => h("div", { class: cls }, ...kids);
  const sign = h("div", { class: "gm-sign", "aria-live": "polite" }), time = h("i"), clockEl = el("gm-time", time), seats = el("gm-seats"), tags = el("gm-seats"), dusk = el("gm-dusk");
  const faces = MOODS.map((m) => h("img", { src: `${SRC}goat-${m}.webp`, alt: "", "data-mood": m })), goat = h("div", { class: "gm-goat", "aria-hidden": "true" }, faces), burst = el("gm-burst");
  const left = el("gm-plank l"), says = h("div", { class: "gm-plank m", "aria-live": "polite" }), right = el("gm-plank r");
  const stage = h("div", { class: "gm", id: "gm" }, el("gm-pic"), dusk, seats, tags, goat, burst, sign, clockEl, left, says, right);

  const spot = new Map();
  for (const p of players) {
    const chip = chipEl(p, "gm-chip"), name = h("b", { class: "gm-n" }, h("span", {}, p.name)), wrap = h("div", { class: "gm-p", "data-pid": String(p.id) }, chip), tag = h("div", { class: "gm-p" }, name); // the names lie over everybody's hats
    seats.append(wrap); tags.append(tag); spot.set(p.id, { wrap, tag, chip, name, x: 0, y: 0 });
  }

  let placed = false;
  const fit = () => {
    if (!stage.isConnected && placed) { window.removeEventListener("resize", fit); return; }
    const x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0, k = Math.min(w / 1540, innerHeight / 890);
    stage.style.transform = `translate(${x0 + w / 2 - 800 * k}px, ${innerHeight / 2 - 450 * k}px) scale(${k})`;
  };
  body.replaceChildren(bar.el, stage); fit(); placed = true;
  window.addEventListener("resize", fit);

  const set = bar.set.bind(bar);
  bar.set = (f) => { set(f); time.style.width = `${Math.max(0, Math.min(1, f)) * 100}%`; clockEl.classList.toggle("low", clock.left < 5500); };

  const api = {
    stage, sign, clock: (on) => { clockEl.classList.toggle("on", on); },
    /** The sun going down: 0 = day, 1 = dark. */
    dusk(f) { dusk.style.opacity = f * .8; },
    /** Everybody to the ledge they are on (p.step), side by side in the order they joined. */
    place() {
      const flag = players.some((p) => p.step === TOP);
      for (let s = 0; s <= TOP; s++) {
        const list = players.filter((p) => p.step === s); if (!list.length) continue;
        const [y, a, b] = STEP[s], n = list.length, z0 = SIZE[s], room = b - a + (n > 1 && s < TOP ? 70 : 0), aside = flag && s === TOP - 1, gap = n > 1 ? (aside ? 148 / (n - 1) : Math.min(z0 * 1.42, room / (n - 1))) : 0 /* aside: they make room for the winner */, z = Math.max(44, Math.min(z0, n > 1 ? gap * 1.1 : z0));
        list.forEach((p, i) => {
          const o = spot.get(p.id); o.x = aside && n === 1 ? 1024 : (a + b) / 2 + (i - (n - 1) / 2) * gap; o.y = y;
          o.wrap.style.transform = o.tag.style.transform = `translate(${o.x}px, ${y}px)`; o.wrap.style.zIndex = TOP + 1 - s;
          o.wrap.style.setProperty("--z", z + "px"); o.tag.style.setProperty("--w", (n > 1 ? Math.max(40, Math.min(118, gap - 4)) : 130) + "px");
          o.name.classList.toggle("small", n > 1 && gap < 74);
        });
      }
    },
    /** The name tag under a chip: "" | "in" (answered) | "good" | "bad". */
    tag(p, cls = "") { spot.get(p.id).name.className = `gm-n ${cls} ${spot.get(p.id).name.classList.contains("small") ? "small" : ""}`; },
    untag() { players.forEach((p) => api.tag(p)); },
    mood(m) { goat.dataset.mood = m; faces.forEach((f) => f.classList.toggle("on", f.dataset.mood === m)); },
    says(text) { says.replaceChildren(h("span", { class: text.length > 30 ? "long" : "" }, `“${text}”`)); },
    left(big, small) { left.replaceChildren(h("b", {}, big), h("small", {}, small)); },
    right(big, small) { right.replaceChildren(h("b", {}, big), h("small", {}, small)); },
    win(list) { list.forEach((p) => { const o = spot.get(p.id); o.wrap.classList.add("win"); o.tag.classList.add("win"); if (p.step === TOP) { o.wrap.style.zIndex = TOP + 2; o.tag.hidden = true; } }); },
    /** The goat headbutts these players down to p.step, one after the other. Those already at the bottom get it as well, they just have nowhere to fall. */
    async butt(list) {
      if (!list.length) return;
      if (calm.matches) { api.place(); return; }
      const each = Math.max(330, Math.min(620, 2600 / list.length)), run = each * .55;
      let from = [0, 0]; api.mood("charge"); goatSfx("charge");
      for (const p of [...list].sort((a, b) => spot.get(b.id).y < spot.get(a.id).y ? 1 : -1)) {
        const o = spot.get(p.id), to = [o.x + 74 - PERCH[0], o.y - 46 - PERCH[1]], ox = o.x, oy = o.y;
        const dash = goat.animate([{ transform: `translate(${from[0]}px, ${from[1]}px)` }, { transform: `translate(${(from[0] + to[0]) / 2 + 50}px, ${Math.min(from[1], to[1]) + Math.abs(to[1] - from[1]) * .3}px)`, offset: .5 }, { transform: `translate(${to[0]}px, ${to[1]}px)` }], { duration: run, easing: "ease-in", fill: "forwards" });
        await Promise.race([dash.finished.catch(() => {}), sleep(run + 200)]);
        if (!stage.isConnected) return;
        goatSfx("hit"); burst.style.left = `${ox - 6}px`; burst.style.top = `${oy - 96}px`; burst.textContent = "Baaa!";
        burst.animate([{ opacity: 1, transform: "translate(-50%, -50%) rotate(-8deg) scale(.4)" }, { opacity: 1, transform: "translate(-50%, -50%) rotate(-8deg) scale(1.1)", offset: .25 }, { opacity: 1, transform: "translate(-50%, -50%) rotate(-8deg) scale(1)", offset: .8 }, { opacity: 0, transform: "translate(-50%, -50%) rotate(-8deg) scale(1)" }], { duration: each * .95 + 160 });
        p.hit = true; api.place(); // the slide down is the wrap's own transition; the chip somersaults on the way
        o.chip.animate([{ transform: "none" }, { transform: "translate(-46px, -34px) rotate(-190deg)", offset: .4 }, { transform: "rotate(-360deg)" }], { duration: 760, easing: "ease-out" });
        from = to; await sleep(each * .45);
      }
      const home = goat.animate([{ transform: `translate(${from[0]}px, ${from[1]}px)` }, { transform: "none" }], { duration: 480, easing: "ease-in-out", fill: "forwards" });
      await Promise.race([home.finished.catch(() => {}), sleep(700)]); goat.getAnimations().forEach((a) => a.cancel());
    },
    stop() { window.removeEventListener("resize", fit); },
  };
  api.mood("scowl"); api.place();
  return api;
}
