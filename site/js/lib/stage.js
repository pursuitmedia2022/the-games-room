// A game table drawn on a 1600 x 900 stage and scaled to whatever screen it is on (Spectrum, Phony).
/** Keeps a 1600 x 900 stage scaled to the screen while it is on the page. span: the part a sideways phone must show. */
export function scaled(el, span) {
  let shown = false;
  const place = () => {
    if (shown && !el.isConnected) { window.removeEventListener("resize", place); return; }
    const lp = document.documentElement.classList.contains("lphone"), x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0;
    let k = Math.min(w / 1600, innerHeight / 900), cy = 450;
    if (lp) { k = Math.min(w / span[0], innerHeight / span[1]); cy = span[2]; }
    const x = x0 + w / 2 - 800 * k, y = innerHeight / 2 - cy * k;
    el.style.transform = `translate(${x}px, ${y}px) scale(${k})`;
    for (const [n, v] of [["x", x + "px"], ["y", y + "px"], ["k", k]]) document.body.style.setProperty("--sp-" + n, v); // the cast's comments follow the stage
  };
  requestAnimationFrame(() => { place(); shown = true; });
  window.addEventListener("resize", place);
  return el;
}

/** Shrinks a line of text until it fits its box. */
export function fit(el, max, min) {
  let s = max; el.style.fontSize = s + "px";
  while (s > min && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + s * .3)) el.style.fontSize = (s -= 1) + "px";
}
