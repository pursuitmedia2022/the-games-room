// Paint for Spectrum: the splats, drips and crowns are 3D renders (tools/spectrum/pack.py), each in two parts: a white matt
// pass that takes any colour and the shine that is added on top. paint(name, colour) hands back a canvas in that colour.
const DIR = "/brand/spectrum/";
const pics = new Map();   // file -> promise of the picture (null if it never came)
const ready = new Map();  // file -> the picture, once it is here
const tints = new Map();  // name + colour -> canvas, the oldest dropped first

export const pic = (file) => {
  if (!pics.has(file)) pics.set(file, new Promise((done) => {
    const i = new Image();
    i.onload = () => { ready.set(file, i); done(i); };
    i.onerror = () => { pics.delete(file); done(null); };
    i.src = DIR + file + ".webp";
  }));
  return pics.get(file);
};
export const got = (file) => ready.get(file);
export const loadPaint = (names) => Promise.all(names.flatMap((n) => [pic(`film/${n}-d`), pic(`film/${n}-s`)])).then((l) => l.every(Boolean));

/** One paint shape in a colour, or null if its picture isn't here yet. */
export function paint(name, colour) {
  const key = name + colour;
  let c = tints.get(key);
  if (c) { tints.delete(key); tints.set(key, c); return c; }
  const d = got(`film/${name}-d`), s = got(`film/${name}-s`);
  if (!d || !s) return null;
  c = document.createElement("canvas"); c.width = d.naturalWidth; c.height = d.naturalHeight;
  const x = c.getContext("2d");
  x.drawImage(d, 0, 0);
  x.globalCompositeOperation = "multiply"; x.fillStyle = colour; x.fillRect(0, 0, c.width, c.height);
  x.globalCompositeOperation = "lighter"; x.drawImage(s, 0, 0);
  x.globalCompositeOperation = "destination-in"; x.drawImage(d, 0, 0);
  tints.set(key, c);
  if (tints.size > 110) tints.delete(tints.keys().next().value);
  return c;
}
/** One line of text shrunk to fit its box, clear of the ragged ends of a brush stroke (pad = px kept free in all). */
export function fitWords(el, text, max, min, pad = 0) {
  const s = document.createElement("span");
  s.textContent = text; s.style.display = "inline-block";
  el.replaceChildren(s);
  const go = () => { let n = max; el.style.fontSize = n + "px"; while (n > min && s.offsetWidth > el.clientWidth - pad) el.style.fontSize = (n -= 1) + "px"; };
  go(); document.fonts?.ready.then(go);
}
/** Let the canvases go when the film is over. */
export const washBrushes = () => tints.clear();
