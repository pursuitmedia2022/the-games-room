// The court cards on the home table and each hub page. Shared by the TV (main.js) and the phone controller (play.js),
// so the host's phone swipes through exactly the same cards the TV deals (Kevin 2026-12-16, phone remote concept B).
import { GAMES } from "../games/index.js";
import { HUBS, RANKS, VAULT } from "../games/hubs.js";
import { courtCard } from "./table.js";

// Each coming-soon game's logo (exported from tools/hubs/mock/_gamelogos.html by tools/hubs/export_game_logos.cjs).
const soonLogo = (name) => `/brand/hubs/games/${name.toLowerCase().replace(/'/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}.webp`;

export function playersOf(text) {
  const m = /(\d+)\s*(?:to|-|–)\s*(\d+)/.exec(text); if (m) return `${m[1]}–${m[2]}`;
  const p = /(\d+)\+/.exec(text); if (p) return `${p[1]}+`;
  const one = /(\d+) player/.exec(text); return one ? one[1] : "";
}

/** The hub cards on the home table, and the vault. */
export function homeCards() {
  const cards = HUBS.map((x) => {
    const n = (x.games || []).length + (x.soon || []).length;
    return courtCard({ href: "#/hub/" + x.id, rank: x.rank, suit: x.suit, emblem: x.emblem, logo: x.logo, label: `${x.name}, ${n} games`,
      data: { id: x.id, players: x.players, games: String(n), soon: x.games && x.games.length ? "" : "1", title: x.name, blurb: x.blurb, adult: x.adult ? "1" : "" } });
  });
  if (VAULT) cards.push(courtCard({ href: "#/vault", rank: VAULT.rank, suit: VAULT.suit, emblem: VAULT.emblem, logo: VAULT.logo, label: VAULT.name, data: { id: VAULT.id, title: VAULT.name, blurb: VAULT.blurb } }));
  return cards;
}

/** A hub's game cards (built games, then its coming-soon ones). best(id) gives the best score shown on a card. */
export function hubCards(x, best = () => 0) {
  const pair = { "♥": "♦", "♦": "♥", "♠": "♣", "♣": "♠" };
  const suitAt = (i) => (i % 2 ? pair[x.suit] : x.suit);
  const rankAt = (i) => RANKS[i % RANKS.length]; // after the 2, the ace again in the other suit (a hub can have more than 13 games)
  let cards = [];
  if (x.games) {
    cards = x.games.map((id) => GAMES.find((g) => g.id === id)).filter(Boolean).map((g, i) =>
      courtCard({ href: "#/" + g.id, rank: rankAt(i), suit: suitAt(i), emblem: g.id, logo: g.logo, label: g.name, plain: true,
        data: { id: g.id, players: g.players || "1–8", title: `${g.name} · ${g.kind.split(" · ")[0]}`, blurb: g.blurb, best: (best(g.id) || 0).toLocaleString() } }));
  }
  if (x.soon) {
    const k = cards.length;
    cards = cards.concat(x.soon.map((g, j) => { const i = k + j; return courtCard({ href: "#/hub/" + x.id, soon: true, plain: true, rank: rankAt(i), suit: suitAt(i), emblem: x.emblem, title: g.name, logo: soonLogo(g.name), label: `${g.name}, coming soon`,
      data: { id: g.name, players: playersOf(g.players), title: `${g.name} · ${g.kind}`, blurb: g.blurb, hint: x.adult ? "Coming soon · 18+ · Sips, not shots. Soft drinks count. Know your limit." : "Coming soon" } }); }));
  }
  return cards;
}
