// The King's shower cap and crown from Kings Cup, put on top of whatever hat a player's character already has: in the winner's film (lib/kbdisco.js) and on the end page (lib/endpage.js).
import { h } from "./util.js";
import { playerChipCanvas } from "./chips.js";

/** Where the top of a character's own hat is, in chip widths from the middle of the chip. c: from playerChipCanvas, 720 x 750 as lib/film.js draws it. */
export function hatTop(c) {
  const g = Object.assign(document.createElement("canvas"), { width: 72, height: 75 }).getContext("2d"); g.drawImage(c, 0, 0, 72, 75); const a = g.getImageData(0, 0, 72, 75).data;
  for (let y = 0; y < 60; y++) { let n = 0, sum = 0; for (let x = 0; x < 72; x++) if (a[(Math.min(y + 4, 74) * 72 + x) * 4 + 3] > 90) { n++; sum += x; } if (n > 5) return [(sum / n / 72 - .5) * 1.44, y / 50 - .83]; }
  return [0, -.5];
}
/** Put it on a chip on the page. */
export async function crownOn(chip, p) {
  const [x, y] = hatTop(await playerChipCanvas(p.color, p.icon, 720, 750, [-22, -33, 144, 150])), w = 56;
  chip.append(h("img", { class: "es-crown", src: "/brand/kings-cup/film/bathcap.webp", alt: "", draggable: "false", style: { left: `${50 + x * 100}%`, top: `${50 + (y + .16) * 98 - w * .716}%`, width: `${w}%` } }));
}
