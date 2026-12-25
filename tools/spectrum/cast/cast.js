// New chip cast for the colour-gradient puzzle, drawn like lib/chipcast.js: chip with a face, hat, one prop. Dot eyes, no hands.
const chip = (body, spots, edge = "#000") => `<circle cx="50" cy="50" r="48" fill="${body}"/><circle cx="50" cy="50" r="43.5" fill="none" stroke="${spots}" stroke-width="9" stroke-dasharray="13.66 9.1"/><circle cx="50" cy="50" r="33" fill="${body}" stroke="${edge}" stroke-width="2"/><circle cx="50" cy="50" r="33" fill="none" stroke="${spots}" stroke-width="1.5" stroke-dasharray="2.5 2.5" opacity=".7"/>`;
// rainbow-spotted chip: each spot its own colour
const rainbowChip = (body) => { const cols = ["#e53935","#fb8c00","#fdd835","#43a047","#1e88e5","#5e35b1","#d81b60","#00acc1"]; let s = `<circle cx="50" cy="50" r="48" fill="${body}"/>`; const C = 2*Math.PI*43.5, seg = C/12;
  for (let i=0;i<12;i++) s += `<circle cx="50" cy="50" r="43.5" fill="none" stroke="${cols[i%8]}" stroke-width="9" stroke-dasharray="${seg*0.6} ${C}" stroke-dashoffset="${-i*seg}" transform="rotate(-90 50 50)"/>`;
  return s + `<circle cx="50" cy="50" r="33" fill="${body}" stroke="#1a1a1f" stroke-width="2"/><circle cx="50" cy="50" r="33" fill="none" stroke="#9aa" stroke-width="1.5" stroke-dasharray="2.5 2.5" opacity=".7"/>`; };
const STYLE = `<style>.cc-a{transform-box:fill-box}
.cc-roll{animation:ccRoll 1.4s ease-in-out infinite alternate;transform-origin:0% 100%}
@keyframes ccRoll{from{transform:rotate(-10deg)}to{transform:rotate(12deg) translateY(-2px)}}
.cc-fan{animation:ccFan 1.1s ease-in-out infinite alternate;transform-origin:50% 100%}
@keyframes ccFan{from{transform:rotate(-8deg)}to{transform:rotate(9deg)}}
.cc-drip{animation:ccDrip 2s ease-in infinite;transform-origin:50% 0%}
@keyframes ccDrip{0%{transform:scaleY(.4)}70%{transform:scaleY(1.2)}100%{transform:scaleY(.4)}}
.cc-beam2{animation:ccBeam2 2s ease-in-out infinite alternate;transform-origin:0% 50%}
@keyframes ccBeam2{from{opacity:.65;transform:scaleX(.9)}to{opacity:1;transform:scaleX(1.05)}}
.cc-bob{animation:ccBob 2.4s ease-in-out infinite alternate;transform-origin:50% 50%}
@keyframes ccBob{from{transform:translateY(-1.5px) rotate(-6deg)}to{transform:translateY(1.5px) rotate(6deg)}}</style>`;
const wrap = (inner) => `<svg viewBox="-14 -40 128 146" xmlns="http://www.w3.org/2000/svg">${STYLE}${inner}</svg>`;
const L = (d, c, w = 2.8) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const F = (d, c, extra = "") => `<path d="${d}" fill="${c}" ${extra}/>`;

export const CAST = {
  // The host. Decorator in a folded paper hat with a paint roller. Cheery, trade talk.
  tint: { name: "Tint", role: "The host. Painter and decorator: folded paper hat, paint roller, splodge on the cheek. Cheery, all trade talk. Opens levels, cheers clean finishes.", sig: "Kaushan Script",
    svg: wrap(`${chip("#f2b632", "#1f6fd1", "#7a4d06")}
      ${F("M14 14 L50 -26 L86 14 Z", "#f4efe3", `stroke="#8d8676" stroke-width="1.6" stroke-linejoin="round"`)}
      ${L("M30 -4 H62 M26 2 H52 M40 -12 H66", "#b6ad9a", 1.4)}${F("M10 12 H90 L88 20 H12 Z", "#e2dccb", `stroke="#8d8676" stroke-width="1.4"`)}
      <circle cx="39" cy="46" r="4.2" fill="#1a1206"/><circle cx="61" cy="46" r="4.2" fill="#1a1206"/>
      ${F("M36 60 Q50 74 64 60 Q50 66 36 60 Z", "#5a1a0c")}${L("M36 60 Q50 74 64 60", "#1a1206", 2.6)}
      ${F("M62 62 q4 -3 8 0 q3 4 -1 6 q-5 2 -7 -1 z", "#1f6fd1")}<circle cx="72" cy="58" r="1.6" fill="#1f6fd1"/>
      <g transform="translate(84 40)"><g class="cc-a cc-roll">${L("M0 34 L0 8 Q0 2 6 2 L14 2", "#3a3a40", 3)}<rect x="10" y="-8" width="26" height="12" rx="5" fill="#1f6fd1" stroke="#0d3e7a" stroke-width="1.4"/><rect x="-2.5" y="28" width="5" height="16" rx="2.5" fill="#c43c2a"/>
        <g class="cc-a cc-drip">${F("M22 4 Q22 12 20 13 Q18 12 20 4 Z", "#1f6fd1")}</g></g></g>`) },
  // The snob. Interior designer, cat-eye glasses, fan of paint swatch cards. Judges everything.
  swatch: { name: "Madame Swatch", role: "Interior designer with opinions. Cat-eye glasses, pearls, a fan of swatch cards. Turns up when you're slow, stuck, or swap the same tile twice.", sig: "Alex Brush",
    svg: wrap(`${chip("#7a3fb8", "#f2e6ff", "#2e1150")}
      ${F("M22 18 Q20 -30 50 -32 Q80 -30 78 18 Q74 2 50 0 Q26 2 22 18 Z", "#2a1a12")}<circle cx="50" cy="-30" r="12" fill="#2a1a12"/>
      ${F("M27 42 Q36 34 47 41 Q45 51 36 51 Q28 50 27 42 Z M73 42 Q64 34 53 41 Q55 51 64 51 Q72 50 73 42 Z", "rgba(255,255,255,.12)", `stroke="#ff6fb1" stroke-width="2.6" stroke-linejoin="round"`)}${L("M47 42 H53", "#ff6fb1", 2.2)}${L("M27 42 L21 37 M73 42 L79 37", "#ff6fb1", 2.4)}
      <circle cx="38" cy="45" r="3.6" fill="#140820"/><circle cx="62" cy="45" r="3.6" fill="#140820"/>
      ${F("M44 63 Q50 60 56 63 Q50 67 44 63 Z", "#e0457b")}
      ${[...Array(9)].map((_,i)=>`<circle cx="${30+i*5}" cy="${84+Math.sin(i/8*Math.PI)*5}" r="2.6" fill="#fbf4e6" stroke="#b9ad97" stroke-width=".6"/>`).join("")}
      <g transform="translate(-6 58)"><g class="cc-a cc-fan">${["#e85d75","#f2a541","#f4d35e","#5fb49c","#3d7dd8","#8e5cc6"].map((c,i)=>`<g transform="rotate(${-40+i*13} 10 34)"><rect x="5" y="0" width="10" height="34" rx="2" fill="#fbf7ee" stroke="#6b6152" stroke-width=".8"/><rect x="6.5" y="2" width="7" height="14" rx="1" fill="${c}"/></g>`).join("")}<circle cx="10" cy="34" r="2.2" fill="#c9a24a"/></g></g>`) },
  // The chill one. Rainbow-spotted white chip, shades, a little prism splitting light.
  ray: { name: "Rainbow Ray", role: "Laid-back colour nerd. White chip with rainbow spots, round shades, a prism that throws a little rainbow. Talks about the flow, man.", sig: "Satisfy",
    svg: wrap(`${rainbowChip("#f6f1e6")}
      ${F("M16 24 Q14 -8 50 -10 Q86 -8 84 24 Q80 8 50 6 Q20 8 16 24 Z", "#2d2a33")}${L("M22 6 Q50 -6 78 6", "#e53935", 2.4)}${L("M20 11 Q50 -1 80 11", "#fdd835", 2.4)}${L("M19 16 Q50 4 81 16", "#1e88e5", 2.4)}
      <circle cx="38" cy="45" r="9" fill="#121216"/><circle cx="62" cy="45" r="9" fill="#121216"/>${L("M47 44 H53", "#121216", 2.4)}${L("M34 41 L38 39", "rgba(255,255,255,.55)", 1.6)}${L("M58 41 L62 39", "rgba(255,255,255,.55)", 1.6)}
      ${L("M40 64 Q50 70 62 61", "#2a2228", 3)}
      <g transform="translate(84 74)"><g class="cc-a cc-bob">${F("M0 -12 L11 8 L-11 8 Z", "rgba(220,240,255,.55)", `stroke="#e8f6ff" stroke-width="1.4" stroke-linejoin="round"`)}${L("M-28 -4 L-4 -1", "#fff", 1.6)}
        <g class="cc-a cc-beam2">${["#e53935","#fb8c00","#fdd835","#43a047","#1e88e5","#5e35b1"].map((c,i)=>L(`M5 ${-1+i*1.4} L24 ${-6+i*3.6}`, c, 1.6)).join("")}</g></g></g>`) },
};
