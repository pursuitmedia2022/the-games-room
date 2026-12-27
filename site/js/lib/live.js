// Live at Eight's pieces, shared by the TV (games/one-take.js) and the phone (phone/liveateight.js): the tomato, the splat and the sounds.
// The studio and the trapdoors are pictures made by tools/one-take-story/studio.py.
import { soundSet } from "./fx.js";

export const TOMATO = `<svg viewBox="0 0 100 96" aria-hidden="true"><defs><radialGradient id="lae-tm" cx=".36" cy=".32" r=".8"><stop offset="0" stop-color="#ff8a6a"/><stop offset=".35" stop-color="#ea2f24"/><stop offset="1" stop-color="#93100f"/></radialGradient></defs><ellipse cx="50" cy="54" rx="46" ry="40" fill="url(#lae-tm)"/><path d="M50 22 L30 14 L42 26 L26 34 L46 31 L50 46 L55 31 L75 34 L59 26 L70 13 L52 20 L55 4 L48 4Z" fill="#3f9a3c"/><ellipse cx="32" cy="40" rx="9" ry="6" fill="#fff" opacity=".55" transform="rotate(-30 32 40)"/></svg>`;
export const SPLAT = `<svg viewBox="0 0 200 200" aria-hidden="true"><path d="M100 34 C112 8 128 22 124 44 C146 26 160 38 146 58 C176 50 190 70 160 82 C192 92 188 112 158 110 C182 132 166 150 142 134 C148 166 126 172 116 146 C110 184 88 180 90 146 C70 172 50 160 62 134 C32 146 20 126 46 112 C10 108 12 86 44 84 C18 64 34 46 60 60 C50 30 74 22 84 46 C86 34 94 30 100 34Z" fill="#d8231c"/><path d="M98 60 C122 54 146 74 142 98 C138 124 116 134 94 130 C70 126 56 106 62 86 C66 70 80 64 98 60Z" fill="#f04a34"/><g fill="#ffd98a"><ellipse cx="86" cy="86" rx="5" ry="8" transform="rotate(30 86 86)"/><ellipse cx="116" cy="82" rx="5" ry="8" transform="rotate(-24 116 82)"/><ellipse cx="122" cy="108" rx="5" ry="8" transform="rotate(50 122 108)"/><ellipse cx="94" cy="114" rx="5" ry="8"/></g><path d="M52 150 v20 M150 146 v26 M100 176 v18" stroke="#d8231c" stroke-width="9" stroke-linecap="round"/></svg>`;

export const people = (n) => (Math.round(n / 10_000) * 10_000).toLocaleString("en-AU"); // 8,240,000: always to the nearest ten thousand

export const laeSfx = soundSet({ rise: "lights", count: "tick", onair: [["applause", 0, 0.8]], ask: "slide", lock: "lockin", right: "right", wrong: "wrong", doors: [["trapdoor"], ["fall", 0.12], ["gasp", 0.5, 0.8]],
  jam: "awww", throw: "swipe", splat: "splat", cheer: [["applause", 0, 0.7]], win: [["victory"], ["applause", 0.3]] });

/** The studio's moving lights (Kevin 2026-12-27: "make the background a bit dynamic"): beams that swing from the rig, neon tubes that chase, and two
    pools of light wandering over the floor. Only opacity and transform move, so a TV can do it cheaply. mood("" | "red" | "party") changes the show. */
export function studioLights() {
  const el = document.createElement("div"); el.className = "ls-lights"; el.setAttribute("aria-hidden", "true");
  const C = ["#b98cff", "#ff5a8f", "#7fe9ff", "#8fb0ff", "#b98cff", "#ff5a8f"], T = [[80, 395, 842], [187, 377, 833], [287, 360, 825], [382, 343, 817], [472, 328, 810], [557, 313, 803]];
  const beams = [[32, "#7fd0ff"], [224, "#ff6ac0"], [416, "#a98bff"], [1184, "#a98bff"], [1376, "#ff6ac0"], [1568, "#7fd0ff"]].map(([x, c], i) => `<i class="ls-swing" style="left:${x - 110}px;--c:${c};--a:${i < 3 ? 1 : -1};animation-duration:${[9, 7.4, 8.2, 7.8, 8.6, 9.6][i]}s;animation-delay:-${i * 1.7}s"></i>`);
  const tubes = T.flatMap(([x, a, b], i) => [[x - 200, 1], [1800 - x, -1]].map(([l, s]) => `<i class="ls-tube" style="left:${l - 45}px;top:${a - 200}px;height:${b - a + 40}px;--c:${C[i]};rotate:${-1.3 * s}deg;animation-delay:${-3.6 + (5 - i) * 0.3}s"></i>`));
  el.innerHTML = `${tubes.join("")}<i class="ls-pool" style="--c:#6f7bff"></i><i class="ls-pool two" style="--c:#ff5fb0"></i>${beams.join("")}`;
  return { el, mood: (m = "") => { el.className = `ls-lights ${m}`; } };
}
