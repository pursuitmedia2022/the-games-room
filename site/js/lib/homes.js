// A game that can be played online, whoever is at the table: the same calls for people in this room and for people in other homes (Kevin 2026-12-29:
// "I need to get online into these games"). Live at Eight and Chess came first and do it by hand; new games use this.
//
//   const seat = seatFinder(game, RULES);                  before the lobby; intro(..., { find: seat.find })
//   const net = seat.sit(() => players at home);           after the lobby
//   net.on        an online table? (one person here; the others are in other homes, or regulars)
//   net.players   everybody, in the same order in every home. cpu: true = a regular, or a character who has taken over from somebody who left
//   net.me        the person here (null when it is people in one room)
//   net.luck(k, fn)      runs fn with the table's own luck, so shuffle(), Math.random() and the like come out the same in every home. fn can't be async.
//   await net.step(k, v) everybody waits here for each other
//   net.think, net.ask   a question everybody answers at once (lib/rivals.js think, lib/party.js collect)
//   await net.turn(...)  one player decides, and every home hears what
// So everything that decides the game has to go through one of these. Each k is used once in a game, under 24 letters. Raise the game's RULES
// when the way it works changes, so an old page never meets a new one. Without a table every call is what it always was.
import { gamePlayers, collect } from "./party.js";
import { think as thinkHere } from "./rivals.js";
import { clock } from "./util.js";
import { findPlayers } from "./findplayers.js";
import { holdCurtain } from "./curtain.js";
import { brief as briefHere } from "./brief.js";

/** Runs fn with these random numbers. */
function withLuck(random, fn) { const was = Math.random; Math.random = random; try { return fn(); } finally { Math.random = was; } }

export function seatFinder(game, version) {
  let table = null;
  return {
    /** For the lobby: one person searches; two or more in the room play together as before. who = { name, icon } if the lobby lets them change those. */
    find: async (box, who) => { table = null; if (gamePlayers().length > 1) return true; table = await findPlayers(box, game, String(version), who); return !!table; },
    sit: (home) => (table ? online(table) : here(home())),
  };
}

/** Everybody is in this room. */
export const here = (players) => ({
  on: false, players, me: null, mine: (p) => !p.cpu, luck: (k, fn) => fn(), step: async () => ({ vals: {}, gone: [] }), agree: async (k, v) => v, together: () => false, close() {}, film: async (mine) => mine, brief: (game, opts) => briefHere(game, players, opts),
  think: (k, list, ms, pick, opts) => thinkHere(list, ms, pick, opts), ask: (k, list, prompt, opts) => collect(list, prompt, opts),
});

function online(table) {
  const own = gamePlayers()[0], bye = new Set();
  const players = table.seats.map((s, i) => (i === table.me ? Object.assign(own, { name: s.name, icon: s.icon, color: s.color, seat: i }) : { id: `seat${i}`, seat: i, name: s.name, icon: s.icon, color: s.color, cpu: !!s.cpu, away: !s.cpu, skill: s.skill ?? .5, remote: false, score: 0 }));
  const me = players[table.me], luck = (k, fn) => withLuck(table.rng(k), fn);
  /** Whoever has left is played by a character from here on. Every home hears it at the same step. */
  const settle = (res) => { for (const s of res.gone) { const p = players[s]; if (p === me || p.cpu) continue; p.cpu = true; p.away = false; bye.forEach((f) => f(p)); } return res; };
  const step = async (k, v = null, wait = 20_000) => settle(await table.step(k, v, wait));
  const net = {
    /** Somebody in this room, whose trophies and high scores are kept here. */
    mine: (p) => p === me,
    on: true, table, players, me, luck, step, close: () => table.close(),
    together: () => players.some((p) => p.away),
    /** f(player) when somebody has left and a character plays on for them. */
    onGone: (f) => bye.add(f),
    /** One answer for the whole table: join(everybody's values) -> it. */
    async agree(k, v, join, wait) { const r = await step(k, v, wait); return join(Object.keys(r.vals).sort((a, b) => a - b).map((s) => r.vals[s])); },
    /** If anybody hasn't seen the intro film yet, the whole table watches it together. */
    async film(mine) { const wants = net.agree("film", !!mine, (all) => all.includes(true), 9000); holdCurtain(wants); return wants; },
    /** The page with the rules: everybody reads at the same time, and nobody can keep the others waiting. */
    async brief(game, opts) { if (net.together()) await step("seen"); await briefHere(game, players, { ...opts, limit: net.together() ? 15_000 : 0 }); },
    /** Like think() in lib/rivals.js, for the regulars, and the people in other homes count as well: await done({ value, left }) sends this home's answer and waits for theirs. */
    think(k, list, ms, pick, { onAnswer, from = .2, to = .7 } = {}) {
      const plan = (p) => { const r = table.rng(`${k}-${p.seat}`), value = withLuck(r, () => pick(p)); return { value, at: ms * Math.min(.95, (from + r() * (to - from)) * (1.25 - p.skill / 2)) }; };
      const plans = new Map(list.filter((p) => p.cpu).map((p) => [p, plan(p)])), said = new Set(); let gone = 0, last = performance.now(), over = false;
      const say = (p, value, left) => { if (said.has(p) || p === me) return; said.add(p); onAnswer?.(p.id, value, left); };
      const timer = setInterval(() => { const now = performance.now(); if (!clock.paused) gone += now - last; last = now; for (const [p, x] of plans) if (x.at <= gone && x.value !== undefined) say(p, x.value, ms - x.at); }, 100);
      const heard = (e) => { if (e.detail.k === k && players[e.detail.seat].away) say(players[e.detail.seat], undefined, 0); };
      table.addEventListener("in", heard); table.finished(k).forEach((seat) => heard({ detail: { k, seat } }));
      const stop = () => { over = true; clearInterval(timer); table.removeEventListener("in", heard); window.removeEventListener("gamesroom:leave", stop); };
      window.addEventListener("gamesroom:leave", stop);
      return { stop, async done(mine) {
        const out = new Map(), res = await step(k, { v: mine?.value ?? null, l: Math.round(mine?.left || 0) }, (mine?.left || 0) + 6000); if (over) return out; stop();
        for (const p of list) {
          const v = res.vals[p.seat]; let a = null;
          if (p === me) a = { value: mine?.value ?? null, left: Math.round(mine?.left || 0) }; // the same whole number the others were sent
          else if (v && typeof v === "object") a = { value: v.v ?? null, left: Math.max(0, Math.min(ms, +v.l || 0)) };
          else if (p.cpu) { const x = plans.get(p) || plan(p); a = { value: x.value, left: ms - x.at }; }
          else a = { value: null, left: 0 };
          if (a.value === undefined || (a.value === null && p !== me)) continue; // no answer
          say(p, a.value, a.left); out.set(p.id, a);
        }
        return out;
      } };
    },
    /** Like collect() in lib/party.js, when the person here plays on a phone. */
    async ask(k, list, prompt, { ms = 0, bar, cpu, pace, onAnswer } = {}) {
      const bots = net.think(k, list, pace?.ms || ms || 20_000, cpu, { ...pace, onAnswer }), got = await collect([me], prompt, { ms, bar, onAnswer });
      return bots.done(got.get(me.id));
    },
    /** p decides something. mine(late): how the person here does it, giving the value; late is a promise that resolves when their time is up. cpu(): what a character
     *  does, which also counts when somebody's time is up. think: how long a character takes. Gives { v, late }. */
    async turn(k, p, { mine, cpu, ms = 30_000, think = 0 }) {
      let v = null;
      if (p === me) {
        let end; const late = new Promise((r) => { end = r; }), t = setTimeout(end, ms), off = () => end(); window.addEventListener("gamesroom:leave", off, { once: true });
        v = await mine(late); clearTimeout(t); window.removeEventListener("gamesroom:leave", off);
      } else if (p.cpu && think) await new Promise((r) => { const t = setTimeout(r, think); window.addEventListener("gamesroom:leave", () => { clearTimeout(t); r(); }, { once: true }); });
      const got = (await step(k, v ?? null, p.cpu ? 15_000 : ms + 20_000)).vals[p.seat];
      return got == null ? { v: luck(k, cpu), late: true } : { v: got, late: false };
    },
  };
  return net;
}
