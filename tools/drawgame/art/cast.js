// Doodle Duel art-host chips (concepts 2026-12-13). Chip rules: dot eyes, no hands, props float and move gently.
const chip = (body, spots, edge = "#000") => `<circle cx="50" cy="50" r="48" fill="${body}"/><circle cx="50" cy="50" r="43.5" fill="none" stroke="${spots}" stroke-width="9" stroke-dasharray="13.66 9.1"/><circle cx="50" cy="50" r="33" fill="${body}" stroke="${edge}" stroke-width="2"/><circle cx="50" cy="50" r="33" fill="none" stroke="${spots}" stroke-width="1.5" stroke-dasharray="2.5 2.5" opacity=".7"/>`;
const STYLE = `<style>.cc-a{transform-box:fill-box}
.da-bo{animation:dabo 1.4s ease-in-out infinite alternate;transform-origin:50% 50%}@keyframes dabo{from{transform:translateY(-2px) rotate(-4deg)}to{transform:translateY(2px) rotate(4deg)}}
.da-dr{animation:dadr 1.6s ease-in infinite}@keyframes dadr{0%{transform:translateY(0);opacity:1}100%{transform:translateY(12px);opacity:0}}
.da-tap{animation:datap 1.1s ease-in-out infinite;transform-origin:85% 85%}@keyframes datap{0%,60%,100%{transform:rotate(0)}75%{transform:rotate(-22deg)}88%{transform:rotate(4deg)}}
.da-wig{animation:dawig .7s ease-in-out infinite alternate;transform-origin:50% 100%}@keyframes dawig{from{transform:rotate(-10deg)}to{transform:rotate(10deg)}}
.da-sq{stroke-dasharray:60;animation:dasq 2s linear infinite}@keyframes dasq{from{stroke-dashoffset:60}to{stroke-dashoffset:-60}}</style>`;
const wrap = (i) => `<svg viewBox="-14 -40 128 146" xmlns="http://www.w3.org/2000/svg">${STYLE}${i}</svg>`;
const L = (d, c, w = 2.8) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const F = (d, c, x = "") => `<path d="${d}" fill="${c}" ${x}/>`;
const eyes = (c = "#111", y = 45, dx = 11, r = 4) => `<circle cx="${50 - dx}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${50 + dx}" cy="${y}" r="${r}" fill="${c}"/>`;

export const HOSTS = {
  bristle: { name: "Bristle", concept: "A", role: "Studio painter. Floppy black beret, curly moustache, paint flecks. A palette and a dripping brush float beside him. Gushes about every scribble.",
    lines: ["Ooh, bold use of yellow.", "Magnifique! Even if it is a potato.", "Less art, more guessing, mes amis."],
    svg: wrap(`${chip("#d4572a", "#fbe7c6", "#5e1d07")}
      ${F("M14 18 Q10 -12 46 -14 Q86 -16 88 6 Q90 18 74 14 Q50 4 22 20 Z", "#18181c")}<rect x="47" y="-22" width="4" height="9" rx="2" fill="#18181c"/>
      ${eyes("#2a0c02", 46, 11, 4)}${L("M36 60 Q42 54 50 59 Q58 54 64 60 M36 60 q-6 0 -6 -6 M64 60 q6 0 6 -6", "#2a0c02", 3.2)}${L("M44 70 Q50 74 56 70", "#2a0c02", 2.4)}
      <circle cx="28" cy="30" r="2.4" fill="#2f7de1"/><circle cx="72" cy="66" r="2.2" fill="#f0c419"/><circle cx="66" cy="28" r="1.8" fill="#2fa84f"/>
      <g transform="translate(-18 58)"><g class="cc-a da-bo">${F("M2 14 Q0 0 16 -2 Q34 -4 36 10 Q38 20 28 20 Q22 18 20 24 Q16 32 8 28 Q2 24 2 14 Z", "#c99a5b", `stroke="#8a6230" stroke-width="1.2"`)}<circle cx="10" cy="8" r="3.4" fill="#e23b3b"/><circle cx="20" cy="4" r="3.4" fill="#f0c419"/><circle cx="29" cy="9" r="3.2" fill="#2f7de1"/><circle cx="9" cy="19" r="3" fill="#2fa84f"/><ellipse cx="24" cy="14" rx="3" ry="2.4" fill="#8a6230"/></g></g>
      <g transform="translate(86 44) rotate(28)"><rect x="-2" y="0" width="5" height="36" rx="2" fill="#a0703a"/><rect x="-3" y="-5" width="7" height="7" fill="#c0c0c8"/>${F("M-3 -5 Q0.5 -18 4 -5 Z", "#e23b3b")}<g class="cc-a da-dr"><circle cx="0.5" cy="-2" r="2" fill="#e23b3b"/></g></g>`) },
  curator: { name: "The Curator", concept: "B", role: "Very serious gallery curator. Slick side parting, gold half-moon spectacles, velvet bow tie. A gavel taps on its block when a guess lands.",
    lines: ["Sold, to the lady in the front row.", "I've seen this at the Tate. Upside down.", "Do not touch the art. Guess it."],
    svg: wrap(`${chip("#5a1830", "#e8c98a", "#22060f")}
      ${F("M16 26 Q14 -6 50 -8 Q86 -6 84 26 Q80 10 58 8 Q42 6 30 12 Q20 18 16 26 Z", "#1b1416")}${L("M58 8 Q50 -2 40 -4", "#4a3a3e", 1.6)}
      ${eyes("#fbe9c8", 44, 11, 3.8)}${L("M30 50 Q39 56 47 50 M53 50 Q61 56 70 50 M47 50 H53", "#e2c07f", 2)}
      ${L("M42 64 H58", "#fbe9c8", 2.6)}
      ${F("M50 84 L36 76 L36 92 Z", "#0f3d2a")}${F("M50 84 L64 76 L64 92 Z", "#0f3d2a")}<circle cx="50" cy="84" r="3.6" fill="#165c3e"/>
      <g transform="translate(84 62)"><rect x="-2" y="22" width="26" height="7" rx="2" fill="#6b4422"/><g class="cc-a da-tap"><rect x="10" y="-6" width="3.6" height="26" rx="1.6" fill="#a0703a" transform="rotate(-30 12 20)"/><rect x="-2" y="-12" width="22" height="11" rx="3" fill="#7a4a24" stroke="#e2c07f" stroke-width="1.2" transform="rotate(-30 12 20)"/></g></g>`) },
  scribbles: { name: "Scribbles", concept: "C", role: "Hyper doodler. A scribbled pencil-line mop of hair, pencil tucked on top, huge grin. A crayon wiggles beside him drawing squiggles.",
    lines: ["Is it a horse? It's a horse. It's not a horse.", "Stick figures count as art. I checked.", "Scribble faster!"],
    svg: wrap(`${chip("#f4c51d", "#2f6ee1", "#5a4300")}
      ${L("M18 26 C6 10 20 -6 30 4 C26 -14 46 -16 48 -2 C52 -18 74 -14 70 2 C84 -6 94 12 82 26 M24 14 C30 2 40 10 36 18 M52 8 C60 0 68 10 62 16", "#2b2b30", 3)}
      <g transform="rotate(-14 50 -6)"><rect x="18" y="-12" width="54" height="8" rx="1.5" fill="#f0a531"/><rect x="72" y="-12" width="8" height="8" fill="#e8a0b0"/>${F("M18 -12 L8 -8 L18 -4 Z", "#f3d9b0")}${F("M11 -9 L8 -8 L11 -7 Z", "#2b2b30")}</g>
      ${eyes("#2b2400", 46, 11, 4.2)}${F("M34 58 Q50 80 66 58 Q50 64 34 58 Z", "#fff", `stroke="#2b2400" stroke-width="2.4" stroke-linejoin="round"`)}
      <g transform="translate(-16 60)"><path class="da-sq" d="M0 24 q6 -10 12 0 t12 0 t12 0" stroke="#e23b3b" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>
      <g transform="translate(88 56)"><g class="cc-a da-wig"><rect x="-3" y="-4" width="9" height="30" rx="2" fill="#2fa84f"/>${F("M-3 -4 L1.5 -14 L6 -4 Z", "#2fa84f")}<rect x="-3" y="6" width="9" height="10" fill="#1f7a37"/></g></g>`) },
};
