// The opening of Rich Pickings (Kevin 2026-12-28: "I want a proper game show introduction done up"): the lights are down, the announcer sets the scene, the board's squares turn over into the
// logo, every player comes up behind their podium and is introduced on the big board, and Dickie Velour rolls in on the last note. It is all timed to one recording, n-richopening
// (tools/bums/opening.py), 36 seconds long; anybody can skip it. The stage is lib/bumsstage.js.
import { sing } from "./music.js";
import { shuffle } from "./util.js";
import { curtainsOpen } from "./curtain.js";

/** What is said about the players, one each. */
const ABOUT = ["Once came second in a raffle", "Has read nearly a whole book", "Here for the free biscuits", "Told everyone they’d win", "Still can’t work the dishwasher", "Knows a lot about cheese", "Practised in the shower", "Their mum thinks they’re brilliant", "Always claps when a plane lands", "Has never lost at bingo. Or played it", "Thinks this is the queue for the toilets", "Brought their own buzzer", "Allergic to losing", "Wore their lucky undies", "Once met a famous dog", "Has strong opinions about gravy"];
const MEET = 13500, HOST = 24400, NAME = 32250, END = 36400;

/** Plays it. over(): true when somebody skipped it or left. wait(ms, page): the game's own wait, which ends early on a skip. Resolves when it is over. */
export async function opening(S, seats, wait) {
  S.mode("off", true); S.mode("dark", true); S.clear(); S.mode("blank", true); const [song] = await Promise.all([sing("richopening"), curtainsOpen()]); if (!S.alive) return;
  const lines = shuffle(ABOUT), each = (HOST - MEET) / seats.length, plan = [
    [900, () => S.mode("beams", true)], [1500, () => S.title("Live from", "Velour Studios")], [4300, () => S.title("The money isn’t real", "and neither is the hair")], [7500, () => S.title("It’s time to play…")],
    [9350, () => { S.title(""); S.mode("blank", false); S.turnLogo(); }], [10100, () => { S.mode("dark", false); S.sparkle(30); }], [11750, () => S.title("Tonight’s players")],
    ...seats.map((s, i) => [MEET + each * i, () => { S.title(""); S.enter(i); S.light(i); S.meet(i, each > 1900 ? lines[i] : ""); }]),
    [HOST, () => { S.light(); S.mode("dark", true); S.title("And now, here he is!"); }], [26700, () => S.title("He’s smooth")], [27900, () => S.title("He’s sideburned")], [29300, () => S.title("He’s still not married")], [31000, () => S.title("Your host…")],
    [NAME, () => { S.title(""); S.mode("dark", false); S.enter(-1); S.meet(-1, "Your host"); }], [34300, () => S.sparkle(60)],
  ].sort((a, b) => a[0] - b[0]);
  const t0 = performance.now() + song.play(); let live = true;
  const tick = () => { if (!live || !S.alive) return; const t = performance.now() - t0; while (plan.length && t >= plan[0][0]) plan.shift()[1](); requestAnimationFrame(tick); }; tick();
  await wait(END); live = false; song.stop(); if (!S.alive) return;
  S.title(""); S.light(); for (const m of ["dark", "beams", "blank", "off"]) S.mode(m, false); S.clear();
}
