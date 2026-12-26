// Balls Deep face-off challenges. The same code runs on the TV (solo or pass the remote) and on each phone, so a
// challenge plays the same everywhere. Every challenge resolves a number where LOWER is better, and always ends by
// itself (a player who walks off just scores badly). Everything is a big button, so a TV remote works too.
import { h } from "./util.js";

/** Seeded random numbers, so both players get the same shuffle, cards and timings. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export const CHALLENGES = [
  { id: "quick", name: "Quick Draw", icon: "⚡", how: "Wait for DRINK!, then hit it. Jump early and you lose." },
  { id: "chug", name: "Chug Clock", icon: "⏱️", how: "Stop the clock on exactly 5 seconds. It goes blind halfway." },
  { id: "pour", name: "Steady Pour", icon: "🍺", how: "Stop the pour right on the line. Overflow and you lose." },
  { id: "mash", name: "Mash Up", icon: "👊", how: "Smash the button as many times as you can in 5 seconds." },
  { id: "shell", name: "Shell Game", icon: "🥤", how: "Watch the ball. Follow the cup. Pick it." },
  { id: "hilo", name: "Higher or Lower", icon: "🃏", how: "Five calls. Higher or lower than the last card?" },
  { id: "rps", name: "Rock Paper Pint", icon: "✊", how: "Three throws against the Ref. Rock smashes Pint, Pint soaks Paper, Paper wraps Rock." },
  { id: "trivia", name: "Bar Trivia", icon: "🧠", how: "One question. Right and fastest wins." },
  { id: "memory", name: "Memory Rack", icon: "🔴", how: "Watch the cups light up, then tap them in the same order." },
  { id: "bounce", name: "Bounce Shot", icon: "🏓", how: "The ball bounces along. Shoot when it's over the cup." },
  { id: "dare", name: "Dare or Drink", icon: "😈", how: "Do the dare or drink. Chickens lose, and the quicker brave one wins." },
];
export const challenge = (id) => CHALLENGES.find((c) => c.id === id);

const WORST = 1e6;

/** A side-view red party cup (the Classic) as an SVG string, for the shell game and the memory rack. */
export function cupSvg(cls = "") {
  return `<svg class="bpg-cup ${cls}" viewBox="0 0 60 70" aria-hidden="true"><defs><linearGradient id="bpgc" x1="0" x2="1"><stop offset="0" stop-color="#7a0d14"/><stop offset=".28" stop-color="#e0303a"/><stop offset=".42" stop-color="#ff6a6e"/><stop offset=".6" stop-color="#c71f2a"/><stop offset="1" stop-color="#5a080e"/></linearGradient></defs>`
    + `<path d="M4 8 L13 66 Q30 70 47 66 L56 8 Z" fill="url(#bpgc)"/><path d="M8 30 Q30 34 52 30 M9.5 40 Q30 44 50.5 40" stroke="rgba(0,0,0,.28)" stroke-width="2" fill="none"/>`
    + `<ellipse cx="30" cy="8" rx="27" ry="5.5" fill="#f6f1e6"/><ellipse cx="30" cy="8.5" rx="23" ry="3.8" fill="#b81c26"/></svg>`;
}

/** Text for a result, e.g. "0.28s", "31 taps". */
export function resultText(id, v) {
  if (v >= WORST) return "No go";
  switch (id) {
    case "quick": return v >= 9000 ? "Jumped early" : `${(v / 1000).toFixed(2)}s`;
    case "chug": return `${(v / 1000).toFixed(2)}s off`;
    case "pour": return v >= 100 ? "Overflowed" : `${v.toFixed(1)}% off`;
    case "mash": return `${1000 - v} taps`;
    case "bounce": return `${v.toFixed(1)}% off`;
    case "shell": case "trivia": return v >= 20000 ? "Wrong" : `Right in ${(v / 1000).toFixed(1)}s`;
    case "hilo": case "memory": { const miss = Math.floor(v / 10000); return `${miss ? miss + " wrong" : "Perfect"}`; }
    case "rps": return `${Math.round((100 - Math.floor(v)) / 10)} points`;
    case "dare": return v >= 10000 ? "Drank instead" : "Did the dare";
  }
  return String(v);
}

/** What a computer player scores. */
export function cpuValue(id, R = Math.random) {
  const g = () => (R() + R() + R()) / 3;
  switch (id) {
    case "quick": return R() < 0.08 ? 9000 : Math.round(230 + g() * 320);
    case "chug": return Math.round(Math.abs(g() - 0.5) * 1500);
    case "pour": return +(g() * 14).toFixed(1);
    case "mash": return 1000 - Math.round(24 + g() * 18);
    case "bounce": return +(g() * 16).toFixed(1);
    case "shell": return R() < 0.55 ? Math.round(1200 + R() * 2500) : 20000 + Math.round(R() * 3000);
    case "trivia": return R() < 0.6 ? Math.round(2500 + R() * 6000) : 20000 + Math.round(R() * 3000);
    case "hilo": { let m = 0; for (let i = 0; i < 5; i++) if (R() < 0.22) m++; return m * 10000 + Math.round(3000 + R() * 5000); }
    case "memory": { const m = R() < 0.5 ? 0 : R() < 0.6 ? 1 : 2; return m * 10000 + Math.round(2500 + R() * 3000); }
    case "rps": { let s = 0; for (let i = 0; i < 3; i++) { const r = R(); s += r < 1 / 3 ? 3 : r < 2 / 3 ? 1 : 0; } return 100 - s * 10 + R() * 0.9; }
    case "dare": return R() < 0.7 ? Math.round(1500 + R() * 3000) : 10000 + Math.round(R() * 3000);
  }
  return WORST;
}

/**
 * Plays one challenge inside `host`. opts.seed: shared seed; opts.data: { q, a, opts } for trivia, { dare } for dares.
 * Resolves the score (lower is better).
 */
export function runChallenge(id, host, { seed = 1, data = {} } = {}) {
  const R = rng(seed);
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
  let raf = 0;
  const loop = (fn) => { const step = (t) => { if (fn(t) !== false) raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step); };
  return new Promise((resolve) => {
    let over = false;
    const done = (v, note = "") => {
      if (over) return;
      over = true;
      timers.forEach(clearTimeout); cancelAnimationFrame(raf);
      host.querySelectorAll("button").forEach((b) => { b.disabled = true; });
      shout.textContent = note || resultText(id, v);
      shout.classList.add("on");
      setTimeout(() => resolve(v), 900);
    };
    const shout = h("div", { class: "bpg-shout", "aria-live": "polite" });
    const btn = (label, onclick, cls = "") => h("button", { type: "button", class: "btn bpg-btn bp-tap " + cls, onclick }, label);
    const field = h("div", { class: "bpg-field" });
    const acts = h("div", { class: "bpg-acts" });
    host.replaceChildren(h("div", { class: "bpg ch-" + id }, field, acts, shout));
    const focus = () => acts.querySelector("button:not(:disabled)")?.focus({ preventScroll: true });
    const countIn = (then) => {
      const n = h("div", { class: "bpg-count" }, "3");
      field.replaceChildren(n);
      later(() => { n.textContent = "2"; }, 600); later(() => { n.textContent = "1"; }, 1200); later(then, 1800);
    };

    switch (id) {
      case "quick": {
        const sign = h("div", { class: "bpg-sign" }, "Wait for it…");
        let at = 0;
        const b = btn("Wait…", () => { if (!at) { sign.textContent = "Too early!"; done(9000); } else done(Math.round(performance.now() - at)); }, "big");
        field.replaceChildren(sign); acts.replaceChildren(b); focus();
        later(() => { at = performance.now(); sign.textContent = "DRINK!"; sign.classList.add("go"); b.textContent = "DRINK!"; b.classList.add("go"); later(() => done(5000), 4000); }, 1500 + R() * 2800);
        break;
      }
      case "chug": {
        const face = h("div", { class: "bpg-clock" }, "0.00");
        const goal = h("div", { class: "bpg-goal" }, "Stop on 5.00");
        let t0 = 0;
        const b = btn("Stop!", () => { if (t0) done(Math.round(Math.abs(performance.now() - t0 - 5000))); }, "big");
        acts.replaceChildren(b); b.disabled = true;
        countIn(() => {
          field.replaceChildren(face, goal); b.disabled = false; focus(); t0 = performance.now();
          loop(() => { const s = (performance.now() - t0) / 1000; face.textContent = s < 2.5 ? s.toFixed(2) : "?.??"; face.classList.toggle("blind", s >= 2.5); if (s > 10) { done(5000); return false; } });
        });
        break;
      }
      case "pour": {
        const line = 62 + R() * 22, speed = 0.9 + R() * 0.5;
        const beer = h("i", { class: "beer" }), mark = h("b", { class: "mark", style: { bottom: line + "%" } });
        const glass = h("div", { class: "bpg-glass" }, beer, mark);
        let fill = 0, t0 = 0;
        const b = btn("Stop pouring!", () => { if (t0) done(+Math.abs(fill - line).toFixed(1)); }, "big");
        acts.replaceChildren(b); b.disabled = true;
        countIn(() => {
          field.replaceChildren(glass); b.disabled = false; focus(); t0 = performance.now();
          loop(() => {
            const s = (performance.now() - t0) / 1000;
            fill = Math.min(100, (s * 18 + s * s * 4) * speed);
            beer.style.height = fill + "%";
            if (fill >= 100) { glass.classList.add("spill"); done(100); return false; }
          });
        });
        break;
      }
      case "mash": {
        let n = 0, live = false;
        const count = h("div", { class: "bpg-clock" }, "0");
        const bar = h("i");
        const b = btn("MASH!", () => { if (!live) return; n++; count.textContent = String(n); b.classList.remove("hit"); void b.offsetWidth; b.classList.add("hit"); }, "big");
        acts.replaceChildren(b); b.disabled = true;
        countIn(() => {
          field.replaceChildren(count, h("div", { class: "bpg-time" }, bar)); live = true; b.disabled = false; focus();
          const t0 = performance.now();
          loop(() => { const f = Math.max(0, 1 - (performance.now() - t0) / 5000); bar.style.width = f * 100 + "%"; if (!f) { live = false; done(1000 - n); return false; } });
        });
        break;
      }
      case "bounce": {
        const cupAt = 25 + R() * 50, speed = 1.1 + R() * 0.4;
        const ball = h("b", { class: "ball" });
        const target = h("span", { class: "tcup", style: { left: cupAt + "%" }, html: cupSvg() });
        const track = h("div", { class: "bpg-track" }, target, ball);
        let pos = 0, t0 = 0;
        const b = btn("Shoot!", () => { if (t0) done(+Math.abs(pos - cupAt).toFixed(1)); }, "big");
        acts.replaceChildren(b); b.disabled = true;
        countIn(() => {
          field.replaceChildren(track); b.disabled = false; focus(); t0 = performance.now();
          loop(() => {
            const s = (performance.now() - t0) / 1000;
            const ph = (s * speed * (1 + s * 0.12)) % 2;
            pos = (ph < 1 ? ph : 2 - ph) * 100;
            ball.style.left = pos + "%";
            ball.style.bottom = Math.abs(Math.sin(s * 9)) * 38 + "%";
            if (s > 12) { done(50); return false; }
          });
        });
        break;
      }
      case "shell": {
        const ballAt = Math.floor(R() * 3);
        const slots = [0, 1, 2];
        const cups = slots.map((i) => h("button", { type: "button", class: "bpg-shell bp-tap", disabled: true, "aria-label": `Cup ${i + 1}`, html: cupSvg(), onclick: () => pick(i) }));
        const ball = h("b", { class: "ball" });
        const table = h("div", { class: "bpg-shells" }, ball, cups);
        const place = () => cups.forEach((c, i) => { c.style.left = slots[i] * 33.33 + "%"; });
        place(); ball.style.left = ballAt * 33.33 + "%";
        field.replaceChildren(table);
        let t0 = 0;
        function pick(i) { if (!t0) return; cups[i].classList.add("up"); ball.style.left = slots[ballAt] * 33.33 + "%"; ball.classList.add("show"); done(i === ballAt ? Math.round(performance.now() - t0) : 20000 + Math.round(performance.now() - t0)); }
        ball.classList.add("show");
        cups[ballAt].classList.add("up");
        later(() => {
          cups[ballAt].classList.remove("up");
          later(() => {
            ball.classList.remove("show");
            const moves = 6 + Math.floor(R() * 3);
            let k = 0;
            const swap = () => {
              if (k++ >= moves) { cups.forEach((c) => { c.disabled = false; }); cups[1].focus({ preventScroll: true }); acts.replaceChildren(h("p", { class: "bpg-note" }, "Where's the ball?")); t0 = performance.now(); later(() => done(30000, "Too slow"), 9000); return; }
              const a = Math.floor(R() * 3); let b = Math.floor(R() * 2); if (b >= a) b++;
              const sa = slots.indexOf(slots[a]); [slots[a], slots[b]] = [slots[b], slots[a]]; void sa;
              place(); later(swap, 430);
            };
            later(swap, 350);
          }, 450);
        }, 1100);
        break;
      }
      case "hilo": {
        const seq = [Math.ceil(R() * 13)];
        while (seq.length < 6) { const n = Math.ceil(R() * 13); if (n !== seq[seq.length - 1]) seq.push(n); }
        const name = (n) => ({ 1: "A", 11: "J", 12: "Q", 13: "K" }[n] || String(n));
        const suit = () => ["♠", "♥", "♦", "♣"][Math.floor(R() * 4)];
        const card = (n) => { const s = suit(); return h("div", { class: "bpg-card" + (s === "♥" || s === "♦" ? " red" : "") }, h("b", {}, name(n)), h("span", {}, s)); };
        const row = h("div", { class: "bpg-cards" }, card(seq[0]));
        const tally = h("div", { class: "bpg-note" }, "Call 1 of 5");
        field.replaceChildren(row, tally);
        let i = 0, miss = 0; const t0 = performance.now();
        const call = (up) => {
          const next = seq[i + 1];
          const ok = up ? next > seq[i] : next < seq[i];
          if (!ok) miss++;
          const c = card(next); c.classList.add(ok ? "good" : "bad"); row.append(c);
          if (row.children.length > 3) row.firstChild.remove();
          i++;
          tally.textContent = i < 5 ? `Call ${i + 1} of 5` : "";
          if (i >= 5) done(miss * 10000 + Math.round(performance.now() - t0));
        };
        acts.replaceChildren(btn("▲ Higher", () => call(true)), btn("▼ Lower", () => call(false)));
        focus();
        later(() => done(miss * 10000 + (5 - i) * 10000 + 20000), 25000);
        break;
      }
      case "rps": {
        const KIND = ["rock", "paper", "pint"], ICON = { rock: "✊", paper: "✋", pint: "🍺" };
        const beats = { rock: "pint", pint: "paper", paper: "rock" };
        const ref = [0, 1, 2].map(() => KIND[Math.floor(R() * 3)]);
        let i = 0, pts = 0; const t0 = performance.now();
        const show = h("div", { class: "bpg-rps" }, h("span", { class: "you" }, "?"), h("small", {}, "v"), h("span", { class: "ref" }, "?"));
        const tally = h("div", { class: "bpg-note" }, "Throw 1 of 3");
        field.replaceChildren(show, tally);
        const go = (k) => {
          const r = ref[i];
          const res = k === r ? 1 : beats[k] === r ? 3 : 0;
          pts += res;
          show.querySelector(".you").textContent = ICON[k]; show.querySelector(".ref").textContent = ICON[r];
          show.dataset.res = res === 3 ? "win" : res ? "draw" : "lose";
          i++;
          tally.textContent = i < 3 ? `Throw ${i + 1} of 3 · ${pts} ${pts === 1 ? "point" : "points"}` : `${pts} ${pts === 1 ? "point" : "points"}`;
          if (i >= 3) done(100 - pts * 10 + Math.min(0.9, (performance.now() - t0) / 1e5));
        };
        acts.replaceChildren(...KIND.map((k) => btn(`${ICON[k]} ${k[0].toUpperCase() + k.slice(1)}`, () => go(k))));
        focus();
        later(() => done(100 - pts * 10 + 0.95), 20000);
        break;
      }
      case "trivia": {
        const opts = data.opts || ["Yes", "No"];
        field.replaceChildren(h("p", { class: "bpg-q" }, data.q || "Ready?"));
        const t0 = performance.now();
        acts.replaceChildren(...opts.map((o) => btn(o, () => done(o === data.a ? Math.round(performance.now() - t0) : 20000 + Math.round(performance.now() - t0), o === data.a ? "Right!" : `Wrong! It's ${data.a}`))));
        acts.classList.add("grid");
        focus();
        later(() => done(30000, "Too slow"), 15000);
        break;
      }
      case "memory": {
        const seq = []; while (seq.length < 4) { const n = Math.floor(R() * 6); if (n !== seq[seq.length - 1]) seq.push(n); }
        const cups = [0, 1, 2, 3, 4, 5].map((i) => h("button", { type: "button", class: "bpg-mcup bp-tap", disabled: true, "aria-label": `Cup ${i + 1}`, html: cupSvg(), onclick: () => tap(i) }));
        const rows = [[0, 1, 2], [3, 4], [5]].map((r) => h("div", { class: "bpg-mrow" }, r.map((i) => cups[i])));
        const tally = h("div", { class: "bpg-note" }, "Watch…");
        field.replaceChildren(h("div", { class: "bpg-mrack" }, rows), tally);
        let k = 0, t0 = 0;
        function tap(i) {
          if (!t0) return;
          const ok = seq[k] === i;
          cups[i].classList.remove("lit", "bad"); void cups[i].offsetWidth; cups[i].classList.add(ok ? "lit" : "bad");
          if (!ok) { done((4 - k) * 10000 + Math.round(performance.now() - t0), `${k} of 4`); return; }
          k++;
          tally.textContent = `${k} of 4`;
          if (k >= 4) done(Math.round(performance.now() - t0));
        }
        seq.forEach((n, j) => { later(() => cups[n].classList.add("lit"), 700 + j * 750); later(() => cups[n].classList.remove("lit"), 700 + j * 750 + 520); });
        later(() => { tally.textContent = "Your turn"; cups.forEach((c) => { c.disabled = false; }); cups[0].focus({ preventScroll: true }); t0 = performance.now(); later(() => done((4 - k) * 10000 + 15000, "Too slow"), 15000); }, 700 + seq.length * 750);
        break;
      }
      case "dare": {
        field.replaceChildren(h("p", { class: "bpg-q dare" }, data.dare || "Do your best sexy dance for five seconds."));
        const t0 = performance.now();
        acts.replaceChildren(btn("😈 I'll do it", () => done(Math.round(performance.now() - t0), "Brave!")), btn("🍺 Drink instead", () => done(10000 + Math.round(performance.now() - t0), "Chicken!"), "alt"));
        focus();
        later(() => done(20000, "Too slow"), 15000);
        break;
      }
      default: done(WORST);
    }
    window.addEventListener("gamesroom:leave", () => { timers.forEach(clearTimeout); cancelAnimationFrame(raf); }, { once: true });
  });
}

/* ---------- The throw: aim across the rack, power up the table ---------- */
// Rack positions for 6 cups, in cup spacings: u = across (left/right), d = depth from the thrower (apex 0, back row 2).
export const RACK = [
  { u: -1, d: 2 }, { u: 0, d: 2 }, { u: 1, d: 2 },
  { u: -0.5, d: 1 }, { u: 0.5, d: 1 },
  { u: 0, d: 0 },
];
export const HIT_R = 0.4;
/** Aim x (-1..1) and power p (0..1) to where the ball comes down on the rack. */
export const landing = (x, p) => ({ u: x * 1.7, d: p * 3 - 0.5 });
export const aimFor = (c) => ({ x: c.u / 1.7, p: (c.d + 0.5) / 3 });
/** The cup the ball drops into, or -1. left: cup indexes still standing. */
export function hitCup(x, p, left, jitter = 0.1, R = Math.random) {
  const at = landing(x, p);
  at.u += (R() - 0.5) * jitter; at.d += (R() - 0.5) * jitter;
  let best = -1, bd = HIT_R;
  for (const i of left) { const c = RACK[i]; const dist = Math.hypot(c.u - at.u, (c.d - at.d) * 0.87); if (dist < bd) { bd = dist; best = i; } }
  return { cup: best, at };
}
/** A computer throw: aims at a cup, with a shaky hand. */
export function cpuThrow(left, R = Math.random) {
  const c = RACK[left[Math.floor(R() * left.length)]];
  const a = aimFor(c);
  const n = () => (R() + R() + R() - 1.5) * 0.62;
  return { x: a.x + n() * 0.35, p: a.p + n() * 0.2 };
}

/**
 * The little top-down rack used to aim: on the phone (flick) and on the TV (two sweeps). left: standing cup indexes.
 * Returns { el, mark(x, p), ball(x, p) }.
 */
export function aimRack(left) {
  const W = 300, H = 220, S = 62; // px per cup spacing
  const X = (u) => W / 2 + u * S, Y = (d) => H - 40 - d * S * 0.87;
  const cups = RACK.map((c, i) => `<g class="${left.includes(i) ? "" : "gone"}"><circle cx="${X(c.u)}" cy="${Y(c.d)}" r="${S * 0.46}" class="rim"/><circle cx="${X(c.u)}" cy="${Y(c.d)}" r="${S * 0.36}" class="beer"/></g>`).join("");
  const el = h("div", { class: "bp-aim" });
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${cups}<line class="ax" x1="0" x2="0" y1="0" y2="${H}"/><line class="ay" x1="0" x2="${W}" y1="0" y2="0"/><circle class="land" r="9"/></svg>`;
  const svg = el.firstChild;
  const ax = svg.querySelector(".ax"), ay = svg.querySelector(".ay"), land = svg.querySelector(".land");
  const at = (x, p) => { const l = landing(x, p); return [X(l.u), Y(l.d)]; };
  return {
    el,
    mark(x, p) {
      if (x == null) ax.style.display = "none"; else { ax.style.display = ""; const [px] = at(x, 0.5); ax.setAttribute("x1", px); ax.setAttribute("x2", px); }
      if (p == null) ay.style.display = "none"; else { ay.style.display = ""; const [, py] = at(0, p); ay.setAttribute("y1", py); ay.setAttribute("y2", py); }
    },
    ball(x, p) { const [px, py] = at(x, p); land.setAttribute("cx", px); land.setAttribute("cy", py); land.classList.add("on"); },
  };
}
