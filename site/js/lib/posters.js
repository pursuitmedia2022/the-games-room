// Double Bill's movie posters: every answer gets one, whatever it is. A bold printed background picked from the answer's
// words, the answer as the title, and the app's own drawing of the thing when there clearly is one.
import { namedMotif, motifSvg } from "./comic.js";
import { qpic, pic, DRAWINGS } from "./qpics.js";

// Which of the app's drawings goes on which poster (none may point at the right answer). Anything not here is type only.
const PICS = Object.fromEntries(("Australia (width)=kangaroo|Eiffel Tower=eiffelfair|Sydney Tower=n_skyscraper|Tasmania=n_mountains|Iceland=geyser|Nile=felucca|Mississippi=n_riverboat|Darwin=croc|Cairns=reef|Sydney=n_sails|A kilo of feathers=n_feather|A kilo of bricks=bricks|Dolphin=n_waves|Ant=oddbugs|Computer keyboard=n_keyboard|The Beatles=n_drumkit|The Rolling Stones=n_lips|Saxophone=sax|Sia=n_wig|Lorde=tiaramic|Beethoven=candlepiano|Vivaldi=n_violin|Elvis Presley=n_quiff|Netball=n_netballhoop|Volleyball=volley|Rugby league=n_rugbyball|A marathon=n_finishline|The English Channel at its narrowest=n_strait|Squash=n_racquet|Toy Story=toybox|Shrek=onion|Neighbours=streetsign|Home and Away=surfboard|James Cameron=director|Steven Spielberg=projector|The Godfather=rosetux|Star Wars=spacefight|Oxford University=steeples|The Aztec city of Tenochtitlan=n_steppyramid|Cleopatra=cobra|Julius Caesar's birth=laurel|Julius Caesar=laurel|Napoleon=bicorne|The Hundred Years' War=longbow|The Roman Republic=column|A baker's dozen=breadtray|A score=tally|A gigabyte=n_computer|A megabyte=n_oldpc|An African elephant=n_alpelephant|The Amazon=amazon|The Murray=n_paddlesteamer|Melbourne=n_citytram|Hobart=n_snowpeak|Brazil=toucan|Australia=n_redrock|Canada=maple|INXS=n_bigmic|U2=amp|Violin=n_violin|Guitar=n_guitar|Tennis ball=n_tennisball|Cricket ball=n_cricketball|A cricket pitch=stumps|A tennis court=n_court|AFL=n_footy|World War I=poppy|World War II=n_spitfire|Jaws=m:shark|Daniel Craig=martini|Hugh Jackman=claws|Up=n_balloonhouse").split("|").map((x) => x.split("=")));
/** The drawing for an answer (a function taking { ink, w }), or null. */
function drawing(t) {
  if (PICS[t] && DRAWINGS.includes(PICS[t])) return (o) => pic(PICS[t], o);
  const m = PICS[t]?.startsWith("m:") ? PICS[t].slice(2) : /^(Mercury|Venus|Mars|Jupiter|Uranus|Neptune|Pluto)$/.test(t) ? null : namedMotif(t); // the planet drawing has Saturn's rings
  return qpic(t) || (m ? (o) => motifSvg(m, o) : null);
}

const hash = (s) => { let x = 7; for (const c of s) x = (x * 31 + c.charCodeAt(0)) >>> 0; return x; };
// [paper, second colour, light accent, title ink]
const INKS = [
  ["#f3b13c", "#e98e24", "#fff0c4", "#8c1f3a"], ["#12355f", "#1d6a8f", "#46d6a4", "#ffffff"], ["#d8432f", "#b52f24", "#ffd9a0", "#fff6e0"],
  ["#f4e7c8", "#e6cf9c", "#e2592f", "#1d3a4f"], ["#1f7a6d", "#155c54", "#ffd36b", "#fff8e6"], ["#5b2a86", "#451d6b", "#ff9ec0", "#fff3fb"],
  ["#8fc7d9", "#6fb0c6", "#fff7dc", "#17324d"], ["#2c2f4a", "#3c4068", "#f5c451", "#ffe9ae"],
];
const ART = [
  // sunburst
  ([, b, c]) => Array.from({ length: 24 }, (_, i) => { const a = i * Math.PI / 12, z = a + Math.PI / 24; return `<path d="M197 262 L${(197 + 700 * Math.cos(a)).toFixed(0)} ${(262 + 700 * Math.sin(a)).toFixed(0)} L${(197 + 700 * Math.cos(z)).toFixed(0)} ${(262 + 700 * Math.sin(z)).toFixed(0)}Z" fill="${b}"/>`; }).join("") + `<circle cx="197" cy="262" r="112" fill="${c}"/>`,
  // night sky over hills
  ([, b, c], h) => Array.from({ length: 34 }, (_, i) => `<circle cx="${(i * 97 + h) % 394}" cy="${(i * 53) % 230}" r="${1.2 + (i % 3) * .8}" fill="#fff" opacity=".8"/>`).join("") + `<circle cx="197" cy="250" r="96" fill="${c}"/><path d="M0 330 C80 270 150 350 230 306 S350 290 394 322 V406 H0Z" fill="${b}"/><path d="M0 366 C90 330 190 392 394 350 V406 H0Z" fill="#000" opacity=".28"/>`,
  // target rings
  ([a, b, c]) => [230, 185, 140].map((r, i) => `<circle cx="197" cy="262" r="${r}" fill="${i % 2 ? a : b}"/>`).join("") + `<circle cx="197" cy="262" r="104" fill="${c}"/>`,
  // diagonal bands
  ([, b, c]) => [0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${i * 120 - 260} 406 L${i * 120 + 40} 0 h52 L${i * 120 - 208} 406Z" fill="${b}"/>`).join("") + `<circle cx="197" cy="262" r="106" fill="${c}"/>`,
  // art deco fan
  ([, b, c]) => [260, 210, 160].map((r, i) => `<path d="M${197 - r} 406 A${r} ${r} 0 0 1 ${197 + r} 406Z" fill="${i % 2 ? c : b}" opacity="${i % 2 ? .55 : 1}"/>`).join("") + `<path d="M${197 - 118} 372 A118 118 0 0 1 ${197 + 118} 372Z" fill="${c}"/><path d="M0 372H394V406H0Z" fill="${b}"/>`,
  // waves
  ([, b, c]) => `<circle cx="197" cy="236" r="100" fill="${c}"/>` + [0, 1, 2].map((i) => `<path d="M-20 ${300 + i * 36} q28 -26 56 0 t56 0 t56 0 t56 0 t56 0 t56 0 t56 0 t56 0 V420 H-20Z" fill="${i === 1 ? "#000" : b}" opacity="${i === 1 ? .22 : 1}"/>`).join(""),
];
const FACES = [["'Limelight', serif", 58, 1.12], ["'Anton', Impact, sans-serif", 76, 1.08], ["'Bebas Neue', Impact, sans-serif", 86, .95], ["'Archivo Black', Arial, sans-serif", 54, 1.08]];

/** The two posters of one question: [{ html, font, size, lh, ink }] with different inks and artwork. */
export function posterPair(l, r) {
  const hl = hash(l), hr = hash(r);
  const ink = [hl % INKS.length, hr % INKS.length]; if (ink[0] === ink[1]) ink[1] = (ink[1] + 3) % INKS.length;
  const art = [(hl >>> 3) % ART.length, (hr >>> 3) % ART.length]; if (art[0] === art[1]) art[1] = (art[1] + 1) % ART.length;
  const face = [(hl >>> 5) % FACES.length, (hr >>> 5) % FACES.length]; if (face[0] === face[1]) face[1] = (face[1] + 1) % FACES.length;
  return [l, r].map((t, i) => {
    const c = INKS[ink[i]], m = drawing(t), long = t.length > 24, f = long ? FACES[2] : FACES[face[i]];
    const art_ = m ? `<g transform="translate(197 ${art[i] === 5 ? 236 : 270}) scale(.78)">${m({ ink: "#1b1412", w: .8 })}</g>` : "";
    return { ink: c[3], font: f[0], size: f[1], lh: f[2], pic: !!m,
      html: `<svg viewBox="0 0 394 406" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="394" height="406" fill="${c[0]}"/>${ART[art[i]](c, i ? hr : hl)}${art_}</svg>` };
  });
}
