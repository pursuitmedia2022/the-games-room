// The TV chess board (Kevin 2026-12-06): a board leaning back a little in 3D, still mostly top-down, that turns round
// to face whoever's move it is. Pieces stand up and stay upright as it turns; a moving piece hops to its square and a
// taken piece tips over. Squares stay real buttons on the board, so clicks and the remote still pick moves.
// Concept: tools/chess/mock.src.html.
import { h } from "./util.js";
import { pieceSvg } from "./chesspieces.js";
import { play } from "./fx.js";

const FILES = "abcdefgh";
const sqName = (i) => FILES[i & 7] + (8 - (i >> 3));

// Checkers uses the same board (Kevin 2026-12-06): pass flat: true and its own pieceHtml / pieceName; the discs lie flat
// on the squares instead of standing up, hop along each jump and the pieces they take lift off the board.
export function chessBoard3d({ label = "Chess board", pieceHtml = pieceSvg, flat = false, pieceName = (p) => `${p === p.toUpperCase() ? "white" : "black"} piece` } = {}) {
  const squares = [], pieces = new Map(); // square index -> slot element
  let rot = 0, faced = "w";
  const grid = h("div", { class: "c3-squares", role: "grid", "aria-label": label });
  for (let i = 0; i < 64; i++) {
    const sq = h("button", { type: "button", class: "ck-sq" + (((i >> 3) + (i & 7)) % 2 ? " dark" : ""), disabled: true, "aria-label": sqName(i) });
    squares.push(sq); grid.append(sq);
  }
  const frame = h("div", { class: "c3-frame" },
    h("div", { class: "c3-side front" }), h("div", { class: "c3-side back" }), h("div", { class: "c3-side left" }), h("div", { class: "c3-side right" }), grid);
  for (let k = 0; k < 8; k++) {
    const lbl = (t, x, y) => frame.append(h("span", { class: "c3-lbl", style: `left:${x}; top:${y}` }, String(t)));
    const mid = `calc(var(--fr) + var(--sq) * ${k} + var(--sq) / 2 - var(--fr) / 2)`;
    lbl(FILES[k], mid, "calc(var(--fr) + var(--sq) * 8)"); lbl(FILES[k], mid, "0px");
    lbl(8 - k, "0px", mid); lbl(8 - k, "calc(var(--fr) + var(--sq) * 8)", mid);
  }
  const table = h("div", { class: "c3-table" }, h("div", { class: "c3-drop" }), frame);
  const el = h("div", { class: "c3-scene ch-board" }, table);

  const place = (slot, i) => { slot.style.left = `calc(var(--fr) + var(--sq) * ${i & 7})`; slot.style.top = `calc(var(--fr) + var(--sq) * ${i >> 3})`; };
  const makeSlot = (p, i) => {
    const slot = h("div", { class: "c3-slot", "data-p": p, html: flat ? `<div class="c3-flat"><div class="c3-hop">${pieceHtml(p)}</div></div>` : `<div class="c3-sh"></div><div class="c3-stand"><div class="c3-hop">${pieceHtml(p)}</div></div>` });
    place(slot, i); frame.append(slot); return slot;
  };

  /** Put every piece where the board says, with no animation. */
  function setPieces(b) {
    for (const s of pieces.values()) s.remove();
    pieces.clear();
    b.forEach((p, i) => { if (p) pieces.set(i, makeSlot(p, i)); });
  }

  /** Square highlights, and (when pick is given) which squares can be clicked. */
  function paint({ b, pick = null, ms = [], last = null, checkSq = -1 }) {
    let from = null;
    const draw = () => squares.forEach((sq, i) => {
      const mine = ms.filter((m) => m.from === i);
      const dests = from != null ? ms.filter((m) => m.from === from && m.to === i) : [];
      const active = !!(pick && (mine.length || dests.length));
      const cls = ["ck-sq"];
      if (((i >> 3) + (i & 7)) % 2) cls.push("dark");
      if (from === i) cls.push("from");
      if (dests.length) cls.push("dest");
      if (pick && mine.length) cls.push("can");
      if (last && (last.from === i || last.to === i)) cls.push("last");
      if (i === checkSq) cls.push("check");
      sq.className = cls.join(" ");
      sq.disabled = !active;
      const p = b[i];
      sq.setAttribute("aria-label", `${sqName(i)}${p ? " " + pieceName(p) : ""}`);
      sq.onclick = active ? () => { if (dests.length) pick(dests[0]); else { from = i; draw(); squares.find((s) => s.classList.contains("dest"))?.focus({ preventScroll: true }); } } : null;
    });
    draw();
    if (pick) squares.find((s) => !s.disabled)?.focus({ preventScroll: true });
  }

  /** Animate a move from board b0 to board b1. Returns the taken piece's letter, if any. */
  async function move(b0, b1, m) {
    const slot = pieces.get(m.from);
    const takenAt = m.ep ? m.ep : b0[m.to] ? m.to : -1;
    const victim = takenAt >= 0 ? pieces.get(takenAt) : null;
    play(victim ? "capture" : "chess", { delay: .5 }); // as it lands
    if (victim) { pieces.delete(takenAt); victim.classList.add("gone"); setTimeout(() => victim.remove(), 1200); }
    if (slot) {
      pieces.delete(m.from); pieces.set(m.to, slot);
      slot.classList.remove("moving"); void slot.offsetWidth; slot.classList.add("moving");
      place(slot, m.to);
      setTimeout(() => slot.classList.remove("moving"), 800);
    }
    if (m.castle) {
      const rook = pieces.get(m.castle[0]);
      if (rook) { pieces.delete(m.castle[0]); pieces.set(m.castle[1], rook); setTimeout(() => place(rook, m.castle[1]), 250); }
    }
    await new Promise((r) => setTimeout(r, 800));
    // promotion: the pawn becomes a queen once it lands
    if (slot && b1[m.to] !== slot.dataset.p) { slot.dataset.p = b1[m.to]; slot.querySelector(".c3-hop").innerHTML = pieceHtml(b1[m.to]); }
    return takenAt >= 0 ? b0[takenAt] : "";
  }

  /** Checkers: hop the piece along each square of its path, taking the pieces it jumps; crowns it if it's now a king. */
  async function jump(from, path, caps, after) {
    const slot = pieces.get(from);
    pieces.delete(from);
    for (let k = 0; k < path.length; k++) {
      if (slot) { slot.classList.remove("moving"); void slot.offsetWidth; slot.classList.add("moving"); place(slot, path[k]); }
      const cap = caps[k];
      const victim = cap != null ? pieces.get(cap) : null;
      play(victim ? "capture" : "checker", { delay: .5 });
      if (victim) { pieces.delete(cap); setTimeout(() => { victim.classList.add("gone"); setTimeout(() => victim.remove(), 1200); }, 380); }
      await new Promise((r) => setTimeout(r, 800));
    }
    const to = path[path.length - 1];
    if (slot) {
      slot.classList.remove("moving"); pieces.set(to, slot);
      if (after[to] !== slot.dataset.p) { slot.dataset.p = after[to]; slot.querySelector(".c3-hop").innerHTML = pieceHtml(after[to]); slot.classList.add("crowned"); }
    }
  }

  /** Turn the board so the given colour ("w" or "b") is at the near side. Always turns the same way round. */
  function face(colour) {
    if (colour === faced) return;
    faced = colour; rot += 180;
    table.style.setProperty("--rot", rot + "deg");
  }

  return { el, setPieces, paint, move, jump, face };
}
