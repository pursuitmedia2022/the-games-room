// Marquee buttons (Kevin 2026-12-06): the main action on each screen (Start, Next, Play again...) is a thin gold pill outline
// with gold and red bulbs on short stems coming out all the way round, like the welcome sign, and the word in gold.
const SEL = "button.lobby-start:not(.ghost), main .btn.next, main .btn:not(.secondary):not(.small):not(.tg-btn):not(.big)";
const NS = "http://www.w3.org/2000/svg";
const PAD = 18, STEP = 24;

function draw(btn) {
  const w = btn.offsetWidth, h = btn.offsetHeight;
  if (!w || !h) return;
  const key = w + "x" + h;
  if (btn.dataset.mq === key) return;
  btn.dataset.mq = key;
  const r = h / 2, L = Math.max(0, w - 2 * r), per = 2 * L + 2 * Math.PI * r;
  let n = Math.max(8, Math.round(per / STEP)); n -= n % 2;
  let s = "";
  for (let k = 0; k < n; k++) {
    const d = per * k / n;
    let x, y, nx, ny;
    if (d < L) { x = r + d; y = 0; nx = 0; ny = -1; }
    else if (d < L + Math.PI * r) { const a = (d - L) / r; x = w - r + r * Math.sin(a); y = r - r * Math.cos(a); nx = Math.sin(a); ny = -Math.cos(a); }
    else if (d < 2 * L + Math.PI * r) { x = w - r - (d - L - Math.PI * r); y = h; nx = 0; ny = 1; }
    else { const a = (d - 2 * L - Math.PI * r) / r; x = r - r * Math.sin(a); y = r + r * Math.cos(a); nx = -Math.sin(a); ny = Math.cos(a); }
    x += PAD; y += PAD;
    s += `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x + nx * 7).toFixed(1)}" y2="${(y + ny * 7).toFixed(1)}" stroke="#a8822f" stroke-width="1.8"/>`
      + `<circle cx="${(x + nx * 11).toFixed(1)}" cy="${(y + ny * 11).toFixed(1)}" r="4" class="mqb b${k % 2}"/>`;
  }
  let svg = btn.querySelector(":scope > .mq-bulbs");
  if (!svg) { svg = document.createElementNS(NS, "svg"); svg.setAttribute("class", "mq-bulbs"); svg.setAttribute("aria-hidden", "true"); btn.append(svg); }
  svg.setAttribute("width", w + 2 * PAD); svg.setAttribute("height", h + 2 * PAD);
  svg.innerHTML = s;
}

const ro = new ResizeObserver((es) => es.forEach((e) => draw(e.target)));
function scan(root = document) {
  root.querySelectorAll(SEL).forEach((b) => { if (!b.classList.contains("mq")) { b.classList.add("mq"); ro.observe(b); } draw(b); });
}
export function marquees() {
  scan();
  new MutationObserver(() => scan()).observe(document.body, { childList: true, subtree: true });
}
