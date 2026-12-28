// Live at Eight's pieces, shared by the TV (games/one-take.js) and the phone (phone/liveateight.js): the tomato, the splat and the sounds.
// The studio and the podiums are pictures made by tools/one-take-story/looks.py (theatre) and podium.py. The host is in lib/rex.js.
import { soundSet } from "./fx.js";

export const TOMATO = `<svg viewBox="0 0 100 96" aria-hidden="true"><defs><radialGradient id="lae-tm" cx=".36" cy=".32" r=".8"><stop offset="0" stop-color="#ff8a6a"/><stop offset=".35" stop-color="#ea2f24"/><stop offset="1" stop-color="#93100f"/></radialGradient></defs><ellipse cx="50" cy="54" rx="46" ry="40" fill="url(#lae-tm)"/><path d="M50 22 L30 14 L42 26 L26 34 L46 31 L50 46 L55 31 L75 34 L59 26 L70 13 L52 20 L55 4 L48 4Z" fill="#3f9a3c"/><ellipse cx="32" cy="40" rx="9" ry="6" fill="#fff" opacity=".55" transform="rotate(-30 32 40)"/></svg>`;
export const SPLAT = `<svg viewBox="0 0 200 200" aria-hidden="true"><path d="M100 34 C112 8 128 22 124 44 C146 26 160 38 146 58 C176 50 190 70 160 82 C192 92 188 112 158 110 C182 132 166 150 142 134 C148 166 126 172 116 146 C110 184 88 180 90 146 C70 172 50 160 62 134 C32 146 20 126 46 112 C10 108 12 86 44 84 C18 64 34 46 60 60 C50 30 74 22 84 46 C86 34 94 30 100 34Z" fill="#d8231c"/><path d="M98 60 C122 54 146 74 142 98 C138 124 116 134 94 130 C70 126 56 106 62 86 C66 70 80 64 98 60Z" fill="#f04a34"/><g fill="#ffd98a"><ellipse cx="86" cy="86" rx="5" ry="8" transform="rotate(30 86 86)"/><ellipse cx="116" cy="82" rx="5" ry="8" transform="rotate(-24 116 82)"/><ellipse cx="122" cy="108" rx="5" ry="8" transform="rotate(50 122 108)"/><ellipse cx="94" cy="114" rx="5" ry="8"/></g><path d="M52 150 v20 M150 146 v26 M100 176 v18" stroke="#d8231c" stroke-width="9" stroke-linecap="round"/></svg>`;

export const people = (n) => (Math.round(n / 10_000) * 10_000).toLocaleString("en-AU"); // 8,240,000: always to the nearest ten thousand

export const laeSfx = soundSet({ rise: "lights", count: "tick", onair: [["applause", 0, 0.8]], ask: "slide", lock: "lockin", right: "right", wrong: "wrong", doors: [["trapdoor"], ["fall", 0.12], ["gasp", 0.5, 0.8]],
  jam: "awww", throw: "swipe", splat: "splat", cheer: [["applause", 0, 0.7]], win: [["victory"], ["applause", 0.3]] });

/** The theatre's moving lights (Kevin 2026-12-27: "make the background a bit dynamic"): beams that swing from the rig, light bulbs that chase round the screen and
    up the pillars, and two pools of light wandering over the floor. Only opacity and transform move, so a TV can do it cheaply. mood("" | "red" | "party") changes the show. */
export function studioLights() {
  const el = document.createElement("div"); el.className = "ls-lights"; el.setAttribute("aria-hidden", "true");
  const beams = [[32, "#ffc46a"], [224, "#ff6ac0"], [416, "#b98cff"], [1184, "#b98cff"], [1376, "#ff6ac0"], [1568, "#ffc46a"]].map(([x, c], i) => `<i class="ls-swing" style="left:${x - 110}px;--c:${c};--a:${i < 3 ? 1 : -1};animation-duration:${[9, 7.4, 8.2, 7.8, 8.6, 9.6][i]}s;animation-delay:-${i * 1.7}s"></i>`);
  el.innerHTML = `<i class="ls-pool" style="--c:#ffb35c"></i><i class="ls-pool two" style="--c:#ff5fb0"></i>${beams.join("")}`;
  el.prepend(...bulbs());
  return { el, mood: (m = "") => { el.className = `ls-lights ${m}`; } };
}
/** Three pictures of glowing bulbs, every third one in each, lit one after the other. The places are the bulbs in tools/one-take-story/looks.py (theatre), on the 1600 x 900 stage. */
function bulbs() {
  const at = [], line = ([x0, y0], [x1, y1], n) => { for (let i = 0; i < n; i++) at.push([x0 + (x1 - x0) * i / (n - 1), y0 + (y1 - y0) * i / (n - 1), at.length % 3]); };
  line([437, 106], [1163, 106], 25); line([1175, 137], [1171, 501], 13); line([1159, 531], [441, 531], 25); line([429, 501], [425, 137], 13);
  for (const [a, b, n] of [[[431, 630], [438, 84], 15], [[515, 629], [522, 164], 13], [[586, 629], [594, 204], 12]]) for (const q of [-1, 1]) line([800 + q * a[0], a[1]], [800 + q * b[0], b[1]], n);
  return [0, 1, 2].map((k) => {
    const c = document.createElement("canvas"), x = c.getContext("2d"); c.width = 700; c.height = 300; c.className = "ls-bulbs"; c.style.animationDelay = `${k * -0.6}s`; x.scale(0.5, 0.5); x.translate(-100, -60);
    for (const [bx, by, n] of at) if (n === k) { const g = x.createRadialGradient(bx, by, 0, bx, by, 20); g.addColorStop(0, "#fff"); g.addColorStop(0.3, "#fff0c4"); g.addColorStop(0.5, "rgba(255,196,92,.55)"); g.addColorStop(1, "rgba(255,170,60,0)"); x.fillStyle = g; x.fillRect(bx - 20, by - 20, 40, 40); }
    return c;
  });
}

/** The bottom row: a theatre sign with a star for every round, what the question is worth, and a ring of bulbs that go out as the time runs down. */
export function marquee(rounds) {
  const el = document.createElement("div"), at = (i) => [50 + 40 * Math.cos(i / 15 * 6.283 - 1.571), 50 + 40 * Math.sin(i / 15 * 6.283 - 1.571)]; el.className = "ls-foot";
  el.innerHTML = `<div class="lf-rail"><i></i><i></i></div><div class="lf-cell"><small>Round</small><div class="lf-stars">${"<b>★</b>".repeat(rounds)}</div></div><div class="lf-cell"><small>Question</small><b class="lf-q">1</b></div><div class="lf-plaque"><small>This one is worth</small><b></b></div>
    <svg class="lf-clock" viewBox="0 0 100 100" aria-hidden="true">${Array.from({ length: 15 }, (_, i) => `<circle cx="${at(i)[0].toFixed(1)}" cy="${at(i)[1].toFixed(1)}" r="6.4"/>`).join("")}<text x="50" y="52" text-anchor="middle" dominant-baseline="central">★</text></svg>`;
  const stars = [...el.querySelectorAll(".lf-stars b")], q = el.querySelector(".lf-q"), worth = el.querySelector(".lf-plaque b"), dots = [...el.querySelectorAll("circle")], num = el.querySelector("text"), rail = el.querySelector(".lf-rail"); let was = -1;
  return { el,
    size(k, w) { el.style.setProperty("--k", k); rail.style.setProperty("--p", `${w / Math.max(12, 2 * Math.round(w / (k * 70)))}px`); },
    set(round, question, value) {
      stars.forEach((s, i) => s.classList.toggle("on", i < round)); q.textContent = question;
      const t = value.toLocaleString(); if (worth.textContent !== t) { const first = !worth.textContent; worth.textContent = t; if (!first) worth.animate([{ transform: "scale(1.35)" }, { transform: "none" }], { duration: 450, easing: "cubic-bezier(.3,1.6,.5,1)" }); }
    },
    /** frac = how much time is left; null = no clock running. */
    time(frac, ms = 0) { const s = frac === null ? -2 : Math.ceil(frac * ms / 1000); if (s === was) return; was = s; num.textContent = s < 0 ? "★" : s; el.classList.toggle("low", s >= 0 && s <= 5); const on = s < 0 ? 15 : Math.ceil(frac * 15); dots.forEach((d, i) => d.classList.toggle("off", i >= on)); },
  };
}
