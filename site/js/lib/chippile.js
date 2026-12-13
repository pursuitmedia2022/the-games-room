// A pile of flat poker chips at the table's angle, for bets on the felt (Blackjack TV + phone). Same look as Hold'em's.
const CHIPC = { 5: "#d4b07a", 10: "#c8102e", 25: "#2a8a4a", 50: "#1d5fbf", 100: "#141416", 500: "#6b2fa0" };
function chipsFor(n) { const out = []; for (const v of [500, 100, 50, 25, 10, 5]) while (n >= v && out.length < 9) { out.push(v); n -= v; } return out.length ? out : [5]; }
export function pile(amount) {
  const vals = chipsFor(amount), rx = 26, ry = 12, t = 6, Hh = ry * 2 + t * vals.length + 4;
  let g = "";
  vals.forEach((v, i) => {
    const c = CHIPC[v], y = Hh - ry - 2 - t * i, edge = v === 5 ? "#111" : "#fff";
    g += `<path d="M${30 - rx} ${y - t} V${y} A${rx} ${ry} 0 0 0 ${30 + rx} ${y} V${y - t} Z" fill="${c}" style="filter:brightness(.72)"/>`;
    g += `<path d="M${30 - rx} ${y} A${rx} ${ry} 0 0 0 ${30 + rx} ${y}" fill="none" stroke="${edge}" stroke-width="${t}" stroke-dasharray="6 7" transform="translate(0 ${-t / 2})" opacity=".9"/>`;
    g += `<ellipse cx="30" cy="${y - t}" rx="${rx}" ry="${ry}" fill="${c}"/><ellipse cx="30" cy="${y - t}" rx="${rx - 3}" ry="${ry - 1.5}" fill="none" stroke="${edge}" stroke-width="3.4" stroke-dasharray="5 6"/><ellipse cx="30" cy="${y - t}" rx="${rx * 0.62}" ry="${ry * 0.62}" fill="${c}" stroke="rgba(0,0,0,.35)" stroke-width="1"/>`;
  });
  return `<span class="bj-pile"><svg width="60" height="${Hh}" viewBox="0 0 60 ${Hh}" aria-hidden="true"><ellipse cx="30" cy="${Hh - ry + 2}" rx="${rx + 3}" ry="${ry + 1}" fill="rgba(0,0,0,.35)"/>${g}</svg></span>`;
}

