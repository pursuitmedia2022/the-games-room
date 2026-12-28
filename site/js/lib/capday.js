// CAPITALISM's Payday (Kevin 2026-12-28): a cream ticket springs up from behind the bottom row of tiles, bobs, and sends green notes into the
// player's card while their cash counts up. Everything moves with opacity and transform only.
import { cityPic } from "../data/capcast.js";
import { money } from "./capart.js";
import { h } from "./util.js";

const c = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = (t, a, b) => { const k = c((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const back = (k) => { k = c(k); return 1 + 2.5 * Math.pow(k - 1, 3) + 1.5 * Math.pow(k - 1, 2); }, sp = (x, d, w) => (x < 0 ? 0 : Math.exp(-d * x) * Math.sin(w * x));
const TICKET = '<svg viewBox="0 0 420 560" preserveAspectRatio="none"><defs><linearGradient id="cdpp" x2="1" y2="1"><stop stop-color="#fffdf5"/><stop offset=".55" stop-color="#f8efd9"/><stop offset="1" stop-color="#e6d3a5"/></linearGradient></defs><path d="M2 560V64Q2 32 42 30L180 26Q202 24 210 3Q218 24 240 26L378 30Q418 32 418 64V560Z" fill="url(#cdpp)" stroke="#d9ab4a" stroke-width="4"/><path d="M14 560V68Q14 43 46 41L184 37Q203 35 210 20Q217 35 236 37L374 41Q406 43 406 68V560" fill="none" stroke="#b9862e" stroke-width="1.6"/></svg>';
const END = 6.5, SC = .88, RISE = 352, T0 = .72, FLY = 2.05, D = 1.35, GAP = .075, N = 18;

/** el: the game's box. room: the inside of the board, tile: the Payday tile, card: where the notes go, all { x, y, w, h } in el's pixels.
 *  amount: what they get. cash(k): the notes are k of the way in (0 to 1). ping(): one landed. */
export function payday(el, { room, tile, card, amount, cash, ping }) {
  const u = Math.min(room.h / 678, room.w / 560), W = 420, H = 560;
  const box = h("div", { class: "cd-room", style: { left: room.x + "px", top: room.y + "px", width: room.w + "px", height: room.h + "px" } }), over = h("div", { class: "cd-over" });
  box.innerHTML = `<div class="cd-dim"></div><div class="cd-t" style="left:${room.w / 2 - W / 2}px;top:${room.h - H}px"><div class="cd-in">${TICKET}<div><h1>Payday</h1><h2>${money(amount)}</h2><p>SALARY<i></i>${money(amount)}</p><p>TAX<i></i>$0</p><p>CONSCIENCE<i></i>NIL</p></div></div></div>`;
  over.innerHTML = `<div class="cd-ka" style="left:${room.x + room.w / 2}px;top:${room.y + room.h - 445 * u}px;font-size:${44 * u}px"><b>Ka-ching!</b></div><div class="cd-flash" style="left:${tile.x}px;top:${tile.y}px;width:${tile.w}px;height:${tile.h}px"></div>${`<img class="cd-n" src="${cityPic("note")}" alt="" style="width:${210 * u}px">`.repeat(N)}<div class="cd-glow" style="left:${card.x}px;top:${card.y}px;width:${card.w}px;height:${card.h}px"></div><div class="cd-plus" style="left:${card.x + card.w / 2}px;top:${card.y + card.h * .5}px;font-size:${Math.max(26, 54 * u)}px"><b>+${money(amount)}</b></div>`;
  el.append(box, over);
  const q = (s) => box.querySelector(s) || over.querySelector(s), tk = q(".cd-t"), notes = [...over.querySelectorAll(".cd-n")], h2 = q("h2"), ps = [...box.querySelectorAll("p")], E0 = END - 1.05, end = FLY + D + N * GAP; let had = 0;
  const set = (e, o, tr) => { e.style.opacity = o; if (tr) e.style.transform = tr; }, pop = (e, k) => set(e, k > 0 ? 1 : 0, `scale(${k > 0 ? .4 + .6 * back(k) : 0})`);
  // how high the ticket stands: a cheeky peek first, a spring up, a bob for every line and every few notes, a hop and a dive at the end
  const pos = (t) => {
    let v = t < T0 ? 66 * Math.sin(Math.PI * c((t - .3) / .42)) : RISE * (1 - Math.exp(-5.2 * (t - T0)) * Math.cos(12.5 * (t - T0)));
    for (let i = 0; i < 3; i++) v += sp(t - 1.3 - i * .22, 7, 17) * 20; for (let i = 0; i < 5; i++) v += sp(t - (FLY + D + i * .27), 7, 19) * 17;
    v += Math.sin((t - T0) * 4.1) * 11 * sm(t, 1.6, 2.2) * (1 - sm(t, E0 - .2, E0));
    if (t > E0) { const k = t - E0; v += k < .24 ? 46 * Math.sin(k / .24 * Math.PI / 2) : 46 - (RISE + 120) * Math.pow(c((k - .24) / .3), 2); } return v;
  };
  const draw = (t) => {
    const show = sm(t, .15, .6) * (1 - sm(t, END - .6, END - .1)); set(q(".cd-dim"), show); set(q(".cd-flash"), t < 1.6 ? Math.sin(c(t / 1.6) * Math.PI) : 0);
    const y = pos(t), st = c((pos(t + .012) - pos(t - .012)) / .024 / 5200, -.13, .17), rot = (t > T0 ? 6.5 * Math.exp(-2.3 * (t - T0)) * Math.sin(10.5 * (t - T0)) : 0) + Math.sin(t * 2.7) * 1.5 * sm(t, 1.5, 2.1) + (t > E0 ? -7 * sm(t, E0 + .12, E0 + .5) : 0) + (t < T0 ? 3 * Math.sin((t - .3) * 16) : 0);
    set(tk, 1, `translateY(${(H * SC - y) * u}px) rotate(${rot}deg) scale(${SC * u * (1 - st * .75)}, ${SC * u * (1 + st)})`); pop(h2, (t - .95) / .34); ps.forEach((e, i) => pop(e, (t - 1.3 - i * .22) / .34));
    const kt = t - 1, kk = c(kt / .18); set(q(".cd-ka"), kk * (1 - sm(kt, .9, 1.2)), `scale(${.7 + .3 * back(kk)})`);
    let got = 0; const sx = tile.x + tile.w / 2, sy = tile.y + tile.h / 2, ex = card.x + card.w / 2, ey = card.y + card.h / 2;
    notes.forEach((e, i) => {
      const k = (t - FLY - i * GAP) / D; if (k >= 1) got++; if (k <= 0 || k >= 1) { e.style.opacity = 0; return; }
      const a = ((i * 37) % 10) / 10, b = ((i * 53) % 7) / 7, m = k * k * (1.6 - .6 * k), o = 1 - m, cx = room.x + room.w * (.22 + a * .47), cy = room.y + room.h * (.1 + b * .44), x = o * o * sx + 2 * o * m * cx + m * m * ex, yy = o * o * sy + 2 * o * m * cy + m * m * ey;
      set(e, k < .06 ? k / .06 : k > .92 ? (1 - k) / .08 : 1, `translate(${x - 105 * u}px, ${yy - 47 * u}px) perspective(700px) rotate(${-24 + a * 50 + k * 40}deg) rotateX(${Math.sin(k * 8 + i) * 62}deg) rotateY(${Math.cos(k * 6 + i * 2) * 38}deg) scale(${(.6 + .65 * Math.sin(Math.PI * m)) * (1 - .3 * m)})`);
    });
    if (got !== had) { had = got; cash(got / N); if (got % 4 === 1) ping(); }
    set(q(".cd-glow"), (got ? 1 - sm(t, end, end + .7) : 0) * (.75 + .25 * Math.sin(t * 30))); const pk = (t - end) / .3; set(q(".cd-plus"), c(pk) * (1 - sm(t, end + 1.2, end + 1.5)), `translateY(${(1 - back(pk)) * 30}px) scale(${.8 + .2 * back(pk)})`);
  };
  return new Promise((done) => {
    const t0 = performance.now(), off = () => { box.remove(); over.remove(); cash(1); done(); }; let gone = false; const stop = () => { if (!gone) { gone = true; off(); } };
    const step = () => { if (gone) return; const t = (performance.now() - t0) / 1000; if (t >= END || !box.isConnected) return stop(); draw(t); requestAnimationFrame(step); }; setTimeout(stop, END * 1000 + 600); step();
  });
}
