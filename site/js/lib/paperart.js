// Question pictures in a mid-century Italian poster manner, as cut paper (Kevin picked this look, 2026-12-05):
// one long, angular figure and a big sun disc on a torn sheet of textured paper, every shape casting a small shadow.
// All drawings are original. paperArt(scene) -> SVG markup, viewBox 600x450.

const P = { mustard: "#e8ad2e", terra: "#d9583a", red: "#c63a2e", teal: "#3f8f86", sage: "#a3c2ad", navy: "#25336b", night: "#1b2550",
  cream: "#f3e6c9", peach: "#f0cfa6", plum: "#6b3a5a", brown: "#7a4630", skin: "#c97d55", ink: "#1d1717", white: "#fbf4e4", pink: "#e98f86" };
const M = 'style="mix-blend-mode:multiply"';
const n1 = (v) => (Math.round(v * 10) / 10).toString();

/** Tapered limb: points [x, y, width] -> a filled polygon, pointed where width is 0. */
function limb(pts, fill, extra = "") {
  const L = [], R = [];
  pts.forEach(([x, y, w], i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    L.push([x - dy * w / 2, y + dx * w / 2]); R.push([x + dy * w / 2, y - dx * w / 2]);
  });
  return `<path d="M${[...L, ...R.reverse()].map(([x, y]) => n1(x) + " " + n1(y)).join(" L")} Z" fill="${fill}" ${extra}/>`;
}

/** A standing figure from a few joints. f = { hip, sh, head, legs:[[knee,foot],[knee,foot]], arms:[[elbow,hand],...], face: 1|-1,
 *  top, bottom, skin, hair, tw (torso width), coat (draw torso down to this y, e.g. a lab coat or dress), hat (markup) } */
function fig(f) {
  const { hip, sh, head, legs = [], arms = [], face = 1, top = P.navy, bottom = P.ink, skin = P.skin, hair = P.ink, tw = 62 } = f;
  const leg = ([k, ft], c) => limb([[hip[0], hip[1], 32], [k[0], k[1], 24], [ft[0], ft[1], 8], [ft[0] + 20 * face, ft[1] + 2, 0]], c);
  const arm = ([e, hd], c) => limb([[sh[0], sh[1] + 6, 22], [e[0], e[1], 17], [hd[0], hd[1], 11]], c) + limb([[hd[0] + (hd[0] - e[0]) * -0.25, hd[1] + (hd[1] - e[1]) * -0.25, 12], [hd[0] + (hd[0] - e[0]) * 0.22, hd[1] + (hd[1] - e[1]) * 0.22, 7]], skin);
  const [hx, hy] = head;
  const torso = f.coat
    ? limb([[hip[0] + (f.coatDx || 0), f.coat, f.coatW || tw * 1.1], [hip[0], hip[1], tw * 0.8], [sh[0], sh[1], tw]], top)
    : limb([[hip[0], hip[1] + 8, tw * 0.62], [(hip[0] + sh[0]) / 2, (hip[1] + sh[1]) / 2, tw * 0.8], [sh[0], sh[1], tw]], top);
  const neck = limb([[sh[0], sh[1], 14], [hx, hy + 12, 11]], skin);
  const h = `<ellipse cx="${hx}" cy="${hy}" rx="15" ry="19" fill="${skin}"/><path d="M${hx + 11 * face} ${hy - 6} L${hx + 26 * face} ${hy + 1} L${hx + 12 * face} ${hy + 6} Z" fill="${skin}"/>
    ${f.hat || `<path d="M${hx - 17} ${hy - 2} Q${hx - 16} ${hy - 26} ${hx + 2} ${hy - 22} Q${hx + 16 * face} ${hy - 22} ${hx + 15 * face} ${hy - 10} Q${hx} ${hy - 14} ${hx - 6 * face} ${hy + 6} Q${hx - 14 * face} ${hy + 8} ${hx - 17} ${hy - 2} Z" fill="${hair}"/>`}`;
  return (legs[1] ? leg(legs[1], f.bottom2 || bottom) : "") + (arms[1] ? arm(arms[1], f.sleeve2 || top) : "") + torso + (f.over || "")
    + (legs[0] ? leg(legs[0], bottom) : "") + neck + h + (arms[0] ? arm(arms[0], f.sleeve || top) : "");
}

const streaks = (id, d, c = P.white) => `<g filter="url(#${id}b)" opacity=".75"><path d="${d}" stroke="${c}" stroke-width="13" stroke-linecap="round" fill="none"/></g>`;
const stars = (pts) => `<g fill="${P.white}">${pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>`;

/* Each scene: [sheet colour, body]. Bodies draw on a 600x450 sheet (paper spans ~60..540 x 30..430). */
const S = {
  cyclist: (id) => [P.mustard, `<circle cx="330" cy="190" r="118" fill="${P.terra}"/>${streaks(id, "M70 250 L200 250 M50 285 L180 286 M80 320 L170 320")}
<circle cx="185" cy="335" r="70" fill="${P.teal}" opacity=".55" ${M}/><circle cx="185" cy="335" r="70" fill="none" stroke="${P.ink}" stroke-width="9"/>
<circle cx="428" cy="335" r="70" fill="none" stroke="${P.ink}" stroke-width="9"/>
<path d="M185 335 L292 340 L262 238 Z M292 340 L398 232 L262 238 M398 232 L428 335" stroke="${P.white}" stroke-width="6" fill="none" stroke-linejoin="round"/>
${limb([[262, 232, 34], [318, 280, 26], [300, 338, 14], [316, 344, 0]], P.navy)}
${limb([[248, 226, 30], [262, 236, 34], [312, 214, 64], [372, 188, 50], [396, 182, 34]], P.teal)}${limb([[300, 206, 14], [372, 190, 14]], P.mustard, M)}
${limb([[268, 238, 34], [336, 266, 26], [296, 336, 12], [282, 346, 0]], P.ink)}${limb([[376, 190, 20], [402, 226, 14], [404, 236, 8]], P.skin)}
${limb([[378, 186, 22], [416, 214, 16], [416, 232, 10]], P.teal)}
<path d="M396 160 Q420 150 436 166 L452 176 L434 180 Q428 196 410 198 Q394 194 392 178 Z" fill="${P.skin}"/><path d="M388 166 Q408 140 440 158 L446 168 Q418 158 392 176 Z" fill="${P.white}"/>
<path d="M398 232 L420 232 Q432 236 428 250" stroke="${P.ink}" stroke-width="6" fill="none" stroke-linecap="round"/>`],

  runner: (id) => [P.sage, `<circle cx="330" cy="180" r="116" fill="${P.mustard}"/>${streaks(id, "M80 200 L200 200 M70 240 L180 240 M100 280 L190 280")}
<path d="M440 60 L440 420" stroke="${P.white}" stroke-width="5" opacity=".8"/>
${fig({ hip: [300, 260], sh: [338, 160], head: [360, 118], legs: [[[374, 250], [372, 338]], [[252, 322], [190, 372]]], arms: [[[388, 196], [412, 146]], [[296, 206], [258, 236]]], top: P.terra, bottom: P.navy, tw: 58 })}`],

  kicker: () => [P.peach, `<circle cx="290" cy="185" r="115" fill="${P.red}"/>
${fig({ hip: [280, 262], sh: [268, 166], head: [276, 124], legs: [[[340, 300], [396, 318]], [[272, 334], [258, 408]]], arms: [[[320, 150], [372, 132]], [[222, 184], [180, 150]]], top: P.teal, bottom: P.white, bottom2: P.cream, tw: 56 })}
<circle cx="432" cy="312" r="27" fill="${P.white}"/><path d="M432 296 L446 306 L441 322 L423 322 L418 306 Z" fill="${P.ink}"/>${limb([[300, 420, 0], [470, 418, 4], [520, 420, 0]], P.ink, 'opacity=".25"')}`],

  conductor: (id) => [P.cream, `<circle cx="318" cy="176" r="112" fill="${P.red}"/>
<g filter="url(#${id}b)" opacity=".7"><path d="M470 70 Q520 110 500 170 M440 40 Q520 60 540 130" stroke="${P.mustard}" stroke-width="12" fill="none" stroke-linecap="round"/></g>
${limb([[306, 276, 34], [334, 350, 24], [352, 412, 8], [374, 416, 0]], P.ink)}${limb([[292, 276, 34], [270, 350, 26], [252, 412, 8], [230, 414, 0]], P.navy)}
${limb([[288, 236, 30], [250, 300, 34], [218, 344, 0]], P.ink)}${limb([[300, 282, 46], [308, 220, 78], [314, 160, 96]], P.navy)}${limb([[312, 234, 10], [326, 158, 30]], P.white)}
<path d="M316 152 L334 146 L326 164 Z M326 164 L320 146 L338 156 Z" fill="${P.ink}"/>
${limb([[350, 158, 26], [414, 120, 20], [456, 62, 12]], P.navy)}${limb([[452, 70, 12], [466, 50, 10]], P.white)}<path d="M466 50 L520 10" stroke="${P.ink}" stroke-width="3.5" stroke-linecap="round"/>
${limb([[272, 164, 26], [214, 132, 20], [186, 80, 12]], P.navy)}${limb([[190, 88, 12], [180, 64, 8]], P.white)}${limb([[320, 154, 14], [330, 128, 12]], P.skin)}
<path d="M326 126 Q316 98 336 88 Q356 86 360 106 L374 112 L358 118 Q352 134 334 134 Z" fill="${P.skin}"/>
<path d="M332 92 Q300 70 268 90 L292 96 L262 116 L300 112 L284 136 L322 118 Q326 104 340 96 Z" fill="${P.plum}"/>`],

  trumpeter: () => [P.mustard, `<circle cx="300" cy="200" r="112" fill="${P.teal}"/>
${fig({ hip: [282, 284], sh: [272, 172], head: [292, 130], legs: [[[306, 350], [326, 412]], [[268, 350], [246, 412]]], arms: [[[330, 196], [340, 148]], [[300, 206], [326, 156]]], top: P.plum, bottom: P.ink, tw: 60 })}
${limb([[316, 128, 9], [400, 82, 9]], P.cream)}<path d="M396 88 L436 40 L452 74 Z" fill="${P.cream}"/><path d="M340 112 L370 96" stroke="${P.mustard}" stroke-width="10"/>
`],

  singer: () => [P.teal, `<circle cx="320" cy="180" r="110" fill="${P.mustard}"/>
${fig({ hip: [300, 280], sh: [300, 172], head: [318, 130], coat: 414, coatW: 150, coatDx: -14, arms: [[[372, 214], [354, 170]], [[240, 150], [196, 108]]], top: P.red, tw: 60, hair: P.ink })}
<circle cx="352" cy="152" r="10" fill="${P.ink}"/><path d="M228 410 Q300 398 372 410" stroke="${P.ink}" stroke-width="6" opacity=".3" fill="none"/>
${limb([[240, 330, 0], [300, 300, 36], [356, 330, 0]], P.plum, M)}`],

  stargazer: () => [P.night, `${stars([[110, 90, 2.5], [170, 150, 2], [230, 70, 3], [150, 230, 2], [480, 250, 2.5], [500, 120, 2], [420, 60, 2], [260, 140, 1.8], [90, 300, 2], [500, 330, 2], [360, 110, 1.6], [200, 300, 1.6]])}
<circle cx="200" cy="140" r="66" fill="${P.mustard}"/><path d="M134 140 a66 66 0 0 0 132 0 Z" fill="${P.terra}" opacity=".6" ${M}/>
<ellipse cx="200" cy="140" rx="112" ry="22" fill="none" stroke="${P.peach}" stroke-width="7" transform="rotate(-18 200 140)"/>
<path d="M62 396 Q240 340 540 384 Q536 420 440 428 L160 428 Q70 424 62 396 Z" fill="${P.ink}" opacity=".85"/>${limb([[368, 210, 12], [270, 160, 22]], P.cream)}${limb([[368, 210, 12], [330, 192, 16]], P.mustard)}
${limb([[392, 300, 30], [404, 360, 22], [420, 400, 6], [436, 404, 0]], P.plum)}${limb([[386, 300, 34], [366, 360, 24], [352, 402, 6], [336, 404, 0]], P.ink)}
${limb([[388, 304, 52], [396, 250, 66], [412, 196, 40], [414, 186, 30]], P.terra)}${limb([[396, 290, 40], [404, 250, 30], [414, 200, 10]], P.red, M)}
${limb([[406, 200, 18], [370, 220, 14], [350, 202, 8]], P.terra)}${limb([[414, 198, 16], [386, 196, 12], [360, 208, 8]], P.skin)}
<path d="M410 186 Q402 160 418 150 Q436 146 440 164 L434 176 Q428 190 412 190 Z" fill="${P.skin}"/><path d="M402 166 L384 160 L404 154 Z" fill="${P.skin}"/>
<path d="M406 152 Q424 128 448 150 L446 176 Q438 160 420 158 Z" fill="${P.ink}"/>`],

  chemist: () => [P.sage, `<circle cx="330" cy="170" r="112" fill="${P.mustard}"/>
${fig({ hip: [296, 284], sh: [296, 174], head: [312, 130], legs: [[[312, 350], [324, 412]], [[284, 352], [262, 412]]], arms: [[[350, 140], [372, 94]], [[256, 222], [282, 258]]], top: P.white, coat: 352, coatW: 84, sleeve: P.white, bottom: P.navy, tw: 60 })}
<path d="M372 26 L372 52 L344 96 Q336 112 352 112 L412 112 Q428 112 420 96 L392 52 L392 26 Z" fill="${P.cream}" opacity=".95"/><path d="M352 86 L412 86 L420 100 Q426 112 412 112 L352 112 Q338 112 344 100 Z" fill="${P.teal}"/>
<circle cx="380" cy="10" r="7" fill="${P.teal}" opacity=".7"/><circle cx="396" cy="-8" r="5" fill="${P.teal}" opacity=".6"/><path d="M296 200 L296 300" stroke="${P.sage}" stroke-width="3"/>`],

  king: () => [P.cream, `<circle cx="320" cy="180" r="112" fill="${P.teal}"/>
<path d="M276 170 L330 166 Q300 300 360 416 L170 416 Q240 300 276 170 Z" fill="${P.red}"/><path d="M276 170 Q250 300 200 416 L230 416 Q270 300 290 180 Z" fill="${P.white}" opacity=".9"/>
${fig({ hip: [306, 286], sh: [306, 176], head: [318, 132], legs: [[[318, 350], [330, 412]], [[298, 350], [286, 412]]], arms: [[[352, 222], [364, 196]]], top: P.plum, bottom: P.ink, tw: 60,
  hat: `<path d="M300 116 L304 94 L312 108 L320 90 L328 108 L336 94 L338 118 Z" fill="${P.mustard}"/><path d="M302 116 Q300 140 306 146 L300 134 Z" fill="${P.white}"/>` })}
<path d="M368 112 L360 250" stroke="${P.mustard}" stroke-width="7" stroke-linecap="round"/><circle cx="369" cy="106" r="11" fill="${P.mustard}"/>`],

  pilgrim: () => [P.peach, `<circle cx="400" cy="140" r="86" fill="${P.terra}"/><path d="M300 40 L306 330" stroke="${P.brown}" stroke-width="10"/>
<path d="M190 70 Q300 60 400 74 Q430 170 396 270 Q300 260 200 272 Q226 170 190 70 Z" fill="${P.white}" opacity=".92"/>
<path d="M200 272 Q226 170 190 70 Q250 66 280 66 Q300 170 260 268 Z" fill="${P.sage}" opacity=".7" ${M}/>
<path d="M90 320 L520 300 Q500 370 420 380 L170 384 Q110 370 90 320 Z" fill="${P.brown}"/><path d="M96 334 L516 314" stroke="${P.mustard}" stroke-width="7"/>
<path d="M70 400 Q130 370 200 396 T330 394 T460 392 T540 380 Q548 420 520 428 L100 430 Q66 424 70 400 Z" fill="${P.teal}"/><path d="M80 414 Q200 398 300 414 T540 410" stroke="${P.sage}" stroke-width="8" fill="none" opacity=".8"/>
<g transform="translate(470 300) scale(1.3) translate(-470 -300)">${limb([[468, 302, 40], [464, 250, 46], [470, 196, 36], [470, 186, 30]], P.ink)}
${limb([[476, 204, 14], [512, 190, 10], [540, 182, 6]], P.ink)}<path d="M462 186 Q458 164 474 158 Q490 156 494 172 L504 178 L492 182 Q488 194 472 194 Z" fill="${P.skin}"/>
<path d="M454 160 L496 160 L490 128 L460 128 Z" fill="${P.ink}"/><path d="M446 160 L504 160 L504 166 L446 166 Z" fill="${P.ink}"/><rect x="468" y="146" width="16" height="10" fill="${P.mustard}"/>
${limb([[452, 198, 0], [470, 204, 22], [490, 198, 0]], P.white)}</g>`],

  explorer: () => [P.mustard, `<circle cx="300" cy="170" r="112" fill="${P.terra}"/>
${fig({ hip: [270, 290], sh: [268, 180], head: [284, 138], legs: [[[286, 352], [298, 412]], [[258, 354], [236, 412]]], arms: [[[318, 226], [356, 214]], [[304, 236], [350, 250]]], top: P.sage, bottom: P.brown, tw: 60,
  hat: `<path d="M262 128 Q284 100 306 128 Z" fill="${P.cream}"/><path d="M250 130 L318 128 L314 134 L254 136 Z" fill="${P.cream}"/>` })}
<path d="M344 172 L470 186 L462 268 L340 252 Z" fill="${P.white}"/><path d="M344 172 Q336 212 340 252 L328 248 Q322 210 332 170 Z" fill="${P.peach}"/>
<path d="M364 236 Q390 200 414 222 T448 200" stroke="${P.red}" stroke-width="4" stroke-dasharray="8 7" fill="none"/><path d="M440 192 l14 14 M454 192 l-14 14" stroke="${P.red}" stroke-width="5"/>
<path d="M380 196 Q396 186 410 196 Q402 212 386 208 Z" fill="${P.sage}"/>`],

  hiker: () => [P.sage, `<circle cx="310" cy="150" r="104" fill="${P.mustard}"/>
<path d="M96 412 L300 196 L514 412 Z" fill="${P.navy}"/><path d="M300 196 L514 412 L400 412 Z" fill="${P.teal}" opacity=".8" ${M}/><path d="M300 196 L262 234 L280 240 L300 222 L318 244 L338 234 Z" fill="${P.white}"/>
${limb([[302, 150, 26], [290, 176, 18], [284, 198, 6], [272, 200, 0]], P.ink)}${limb([[302, 150, 26], [316, 176, 18], [320, 198, 6], [332, 200, 0]], P.plum)}
${limb([[302, 156, 22], [302, 120, 32], [302, 96, 36]], P.red)}${limb([[296, 98, 14], [274, 70, 10], [262, 40, 7]], P.red)}${limb([[308, 98, 14], [332, 70, 10], [346, 40, 7]], P.red)}
<path d="M346 40 L352 -20" stroke="${P.brown}" stroke-width="4"/><path d="M352 -20 L396 -10 L350 2 Z" fill="${P.terra}"/>
<ellipse cx="304" cy="76" rx="11" ry="13" fill="${P.skin}"/><path d="M292 72 Q300 56 316 70 Z" fill="${P.ink}"/>`],

  globe: () => [P.cream, `<circle cx="420" cy="150" r="92" fill="${P.terra}"/>
<circle cx="250" cy="160" r="96" fill="${P.teal}"/><path d="M190 110 Q220 90 250 108 Q240 140 210 150 Q190 140 190 110 Z M260 170 Q300 150 320 180 Q300 230 270 236 Q250 200 260 170 Z M220 200 Q236 196 240 214 Q226 226 214 216 Z" fill="${P.mustard}"/>
<ellipse cx="250" cy="160" rx="96" ry="30" fill="none" stroke="${P.white}" stroke-width="3" opacity=".6"/>
${fig({ hip: [310, 300], sh: [340, 214], head: [372, 196], legs: [[[340, 352], [352, 412]], [[296, 358], [262, 412]]], arms: [[[312, 176], [296, 136]], [[330, 260], [300, 248]]], top: P.navy, bottom: P.plum, tw: 64 })}`],

  director: () => [P.red, `<circle cx="280" cy="180" r="110" fill="${P.mustard}"/>
${fig({ hip: [270, 290], sh: [266, 178], head: [284, 136], legs: [[[294, 352], [312, 412]], [[258, 354], [234, 412]]], arms: [[[318, 196], [324, 150]], [[214, 176], [174, 140]]], top: P.white, bottom: P.ink, tw: 60,
  hat: `<path d="M266 126 Q262 108 290 110 Q306 112 304 124 Z" fill="${P.ink}"/><path d="M290 108 l4 -8" stroke="${P.ink}" stroke-width="4"/>`,
  over: `<path d="M244 196 L292 196 M240 216 L294 216 M240 236 L296 236 M244 256 L292 256" stroke="${P.navy}" stroke-width="9"/>` })}
<path d="M306 132 L396 96 L402 172 L310 148 Z" fill="${P.cream}"/><path d="M396 96 Q412 134 402 172" stroke="${P.ink}" stroke-width="5" fill="none"/>
<path d="M420 120 L460 110 M424 140 L470 142 M418 160 L454 176" stroke="${P.cream}" stroke-width="6" stroke-linecap="round"/>`],

  dancer: () => [P.navy, `<circle cx="320" cy="170" r="112" fill="${P.pink}"/>
${fig({ hip: [300, 236], sh: [332, 146], head: [352, 106], legs: [[[378, 246], [452, 256]], [[232, 270], [160, 290]]], arms: [[[372, 102], [404, 60]], [[290, 108], [236, 86]]], top: P.mustard, bottom: P.ink, tw: 52, skin: P.skin, hair: P.ink })}
${limb([[250, 264, 0], [300, 244, 70], [356, 228, 0]], P.red)}${limb([[262, 270, 0], [302, 254, 40], [344, 244, 0]], P.terra, M)}
<path d="M100 330 Q300 300 520 340" stroke="${P.pink}" stroke-width="5" fill="none" opacity=".5"/>`],

  reader: () => [P.sage, `<circle cx="330" cy="170" r="110" fill="${P.mustard}"/>
${fig({ hip: [282, 290], sh: [280, 180], head: [300, 140], legs: [[[300, 352], [314, 412]], [[268, 354], [246, 412]]], arms: [[[318, 236], [352, 206]], [[306, 244], [346, 222]]], top: P.terra, bottom: P.navy, tw: 60 })}
<path d="M340 160 L398 176 L394 250 L340 232 Z" fill="${P.white}"/><path d="M398 176 L452 150 L452 226 L394 250 Z" fill="${P.cream}"/><path d="M340 232 L394 250 L452 226 L452 234 L394 258 L340 240 Z" fill="${P.red}"/>
<path d="M352 186 L386 196 M352 200 L386 210 M352 214 L380 222 M406 186 L440 170 M406 200 L440 184 M406 214 L434 202" stroke="${P.ink}" stroke-width="3" opacity=".5"/>
`],

  thinker: () => [P.night, `<circle cx="392" cy="110" r="96" fill="${P.mustard}" opacity=".35"/>
<path d="M360 128 Q340 100 360 70 Q392 40 424 70 Q444 100 424 128 Q414 140 414 150 L370 150 Q370 140 360 128 Z" fill="${P.mustard}"/><path d="M374 72 Q392 60 404 70" stroke="${P.white}" stroke-width="7" stroke-linecap="round" fill="none"/>
<path d="M372 150 L412 150 L410 172 L374 172 Z" fill="${P.cream}"/><path d="M372 158 L412 158 M374 166 L410 166" stroke="${P.ink}" stroke-width="3"/>
${fig({ hip: [270, 296], sh: [262, 186], head: [278, 144], legs: [[[288, 356], [300, 414]], [[256, 358], [234, 414]]], arms: [[[322, 196], [370, 176]], [[244, 240], [292, 162]]], top: P.terra, bottom: P.plum, tw: 62 })}
${stars([[100, 80, 2], [160, 150, 2.5], [480, 260, 2], [130, 300, 2], [500, 340, 1.8]])}`],
};
export const SCENES = Object.keys(S);

const defs = (id) => `<defs>
<filter id="${id}g" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
 <feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="4" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="4" xChannelSelector="R" yChannelSelector="G" result="d"/>
 <feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" seed="9" result="n"/><feColorMatrix in="n" type="matrix" values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1" result="t"/>
 <feComposite in="d" in2="t" operator="arithmetic" k1=".35" k2=".8" k3="0" k4="0" result="tx"/><feComposite in="tx" in2="d" operator="in"/></filter>
<filter id="${id}b" x="-10%" y="-30%" width="120%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".015 .7" numOctaves="2" seed="6" result="n"/>
 <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 -2.6 0 0 1.9" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter>
<filter id="${id}P" x="-15%" y="-15%" width="130%" height="135%" color-interpolation-filters="sRGB">
 <feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="4" seed="11" result="e"/><feDisplacementMap in="SourceGraphic" in2="e" scale="16" xChannelSelector="R" yChannelSelector="G" result="deck"/>
 <feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" seed="3" result="f"/>
 <feDiffuseLighting in="f" surfaceScale="1.1" lighting-color="#fff" diffuseConstant="1.05" result="lit"><feDistantLight azimuth="235" elevation="58"/></feDiffuseLighting>
 <feComposite in="deck" in2="lit" operator="arithmetic" k1="1.05" k2="0" k3="0" k4="0" result="tex"/><feComposite in="tex" in2="deck" operator="in" result="paper"/>
 <feGaussianBlur in="deck" stdDeviation="9" result="sb"/><feOffset in="sb" dx="6" dy="16" result="so"/>
 <feColorMatrix in="so" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .7 0" result="sh"/><feMerge><feMergeNode in="sh"/><feMergeNode in="paper"/></feMerge></filter>
<filter id="${id}C" x="-10%" y="-10%" width="125%" height="130%"><feDropShadow dx="3" dy="5" stdDeviation="2.5" flood-color="#2a1608" flood-opacity=".38"/></filter>
<radialGradient id="${id}r" cx=".5" cy=".42" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></radialGradient>
</defs>`;
const SHEET = "M120 40 Q300 18 480 40 Q540 48 542 130 L540 330 Q536 420 440 428 L160 428 Q62 422 60 330 L60 130 Q62 46 120 40 Z";

let uid = 0;
/** A cut-paper picture for a scene (one of SCENES). */
export function paperArt(scene) {
  const id = "pa" + ++uid, [sheet, body] = (S[scene] || S.thinker)(id);
  return `<svg viewBox="0 0 600 450" class="paper-svg" role="img" aria-label="Picture" overflow="visible">${defs(id)}<g filter="url(#${id}g)" style="isolation:isolate">
<g filter="url(#${id}P)"><path d="${SHEET}" fill="${sheet}"/><path d="${SHEET}" fill="url(#${id}r)"/></g><g filter="url(#${id}C)">${body}</g></g></svg>`;
}

/* Which scene a comic motif (see comic.js pickMotif) becomes, and per-subject fallbacks. */
const BY_MOTIF = {
  bike: "cyclist", stopwatch: "runner", medal: "runner", rings: "runner", trophy: "runner", ball: "kicker", rugby: "kicker", basket: "kicker",
  note: "conductor", staff: "conductor", piano: "conductor", trumpet: "trumpeter", mic: "singer", guitar: "singer", vinyl: "singer",
  moon: "stargazer", rocket: "stargazer", planet: "stargazer", sun: "stargazer", flask: "chemist", atom: "chemist", dna: "chemist", microscope: "chemist", pill: "chemist", thermo: "chemist",
  ship: "pilgrim", iceberg: "pilgrim", sail: "pilgrim", crown: "king", castle: "king", swords: "king", wizard: "king",
  scroll: "explorer", pyramid: "explorer", temple: "explorer", wall: "explorer", compass: "explorer", globe: "globe",
  mountain: "hiker", volcano: "hiker", river: "hiker", island: "explorer", cactus: "explorer", city: "globe",
  clapper: "director", reel: "director", popcorn: "director", tv: "director", oscar: "director", masks: "dancer",
  book: "reader", bulb: "thinker", question: "thinker", chess: "thinker", cards: "thinker", dice: "thinker", clock: "thinker", hourglass: "explorer", calendar: "reader",
};
const BY_SUBJECT = {
  general: ["thinker", "reader"], history: ["explorer", "king", "pilgrim"], science: ["stargazer", "chemist"], geography: ["hiker", "globe", "explorer"],
  sport: ["runner", "kicker", "cyclist"], music: ["conductor", "trumpeter", "singer"], screen: ["director", "dancer"], mixed: ["thinker", "reader", "explorer"],
};
/** Scene for a question: from its motif when the motif has a scene, else the subject's scenes in turn (by a hash of the text). */
export function sceneFor(motif, subject, h = 0) {
  if (BY_MOTIF[motif]) return BY_MOTIF[motif];
  const l = BY_SUBJECT[subject] || BY_SUBJECT.mixed;
  return l[h % l.length];
}
