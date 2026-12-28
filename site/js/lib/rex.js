// Rex Sparkle, the host of Live at Eight (Kevin 2026-12-27: "a game show host who does bits throughout the show", and he picked "the rex comb over guy").
// An old pro with a comb-over that lifts off like a lid whenever a trapdoor bangs, and teeth that get brighter every round. His words float beside him, without a box.
// {a} = the player it is about, {b} = another one, {n} or {N} = how many players. He never says "he" or "she" about anybody.
import { h } from "./util.js";

const LINES = {
  hello: ["Good evening! I’m Rex Sparkle, and these are my real teeth.", "Good evening! I’m Rex Sparkle. You may know me from the lawsuit.", "It’s eight o’clock! I’m Rex Sparkle, and I do my own hair.", "Hello, good evening, and please stop writing to me.", "I’m Rex Sparkle! Forty years on air, and nobody’s stopped me yet."],
  meet: ["Tonight: {n} players, {n} trapdoors and no refunds.", "{N} brave players. {N} trapdoors. One very small mattress.", "Everybody’s signed the form. Nobody’s read the form.", "Now, does anybody have a bad back? Not for long!", "The trapdoors were checked this morning. By {a}."],
  round2: ["Welcome back! Everybody’s been hosed down and put back up.", "Round two! The pit’s still warm.", "Round two! Same doors, same drop, fresh bruises.", "And we’re back! {a} had to be lured up with a sandwich."],
  round3: ["Last round! I can hear my taxi outside.", "Final round! My contract ends at nine.", "Last one! After this I go back in the cupboard.", "The decider! I’ve got goosebumps. Or a rash."],
  ask: ["Ooh, I know this one. I’ve got the card.", "My second wife asked me this in court.", "Take your time. Actually, don’t.", "Think carefully. It’s quite a drop.", "I got this wrong in rehearsal. Twice.", "Even my hair knows this one.", "No pressure. Just millions of people.", "No helping from the front row, please.", "Hands off the trapdoors, {a}.", "I love this question. I can’t read it, but I love it."],
  hurry: ["Tick tock!", "Any time now!", "I’m not getting younger!", "The doors are getting twitchy!", "Say something! Say anything!"],
  fall: ["Goodbye, {a}. You’ll be missed. Not by the front row.", "And {a} has left the building. Downwards.", "Mind the step, {a}!", "{a}, everybody! Going, going, gone.", "Somebody check on {a}. Not now. Later.", "And this is why we stretch first, {a}.", "{a} is now with us in spirit.", "Oh, {a}. So close. To the basement.", "I’ve had marriages shorter than that, {a}.", "Lovely form from {a} on the way down.", "Say hello to the last lot, {a}!", "And that’s the sound of {a} learning.", "{a} has gone to a better place. The canteen."],
  falls: ["Look at that! It’s raining contestants.", "Two for one tonight, ladies and gentlemen!", "Cheerio, all of you! Try to land on {a}.", "That’s what we call a group booking.", "Down they go! Best sound in television."],
  late: ["{a} said nothing. A bit like my agent.", "The answer wasn’t silence, {a}.", "{a} froze. I’ve been there. It was live, too.", "You do have to say something, {a}. That’s the show."],
  jam: ["Nobody? NOBODY? Even the doors are embarrassed.", "The doors have jammed. So has my face.", "All wrong! I’m so proud. And so ashamed.", "Not one of you? My cat got that. She’s a statue."],
  safe: ["Everybody’s right! How awful for ratings.", "All safe. Boo! I mean hooray.", "Look at all those clever little faces.", "Nobody fell? What am I paying for?", "Well done, everyone. The pit is very disappointed.", "All correct! Somebody’s been reading. Disgusting."],
  splat: ["That’s coming off your fee, {b}!", "Mind the suit! It’s hired!", "Fresh from the canteen!", "Lovely arm, {b}!", "Not the hair! Not the hair!", "Five a day, {a}!"],
  won: ["{a} wins it! I never doubted you. I did, out loud.", "{a}! Still standing, which is more than I can manage.", "Give it up for {a}! The rest of you, give up.", "{a} takes the round! I’m crying. It’s the lights."],
  shared: ["A tie! Nobody told me what happens in a tie.", "You’re all winners. Horrible, isn’t it?", "They’re sharing it! That’s disgustingly nice."],
  quiet: ["Hello? Is this thing on?", "Has everybody gone home? Can I?"],
};
/** The adverts between rounds, on the big screen: the product, what it promises, and what Rex has to say about it. */
const ADS = [
  ["Trapdoor Insurance", "Covers you for absolutely everything. Except trapdoors.", "I’ve got three of those policies. All useless."],
  ["Rex’s Hair Glue", "Strong hold for up to four minutes.", "I use it myself. Nobody move suddenly."],
  ["Bargain Parachutes", "Every one opens on impact.", "Ideal for the player who’s nearly down."],
  ["The Pit Hotel", "All our rooms are on the ground floor. Suddenly.", "Lovely place. I’ve dropped in."],
  ["Sparkle Teeth Polish", "Now visible from space.", "Two pilots have complained."],
  ["Tomato Town", "Slightly off, heavily discounted.", "Our front row’s favourite shop."],
  ["Uncle Barry’s Mattresses", "Nearly new. Nearly soft.", "We’ve got one. Somewhere down there."],
  ["Rex Sparkle: The Album", "Twelve songs. One of them finished.", "My mother bought it. She returned it."],
];
const COUNT = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight"], big = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const pic = (n) => h("img", { class: `rx-${n}`, src: `/brand/one-take/rex/${n}.webp`, alt: "", draggable: "false" });

/** rng(name) -> a random number maker: every screen at an online table gets the same Rex. n = how many players. */
export function rexHost(rng, n) {
  const decks = {}, count = COUNT[n], words = h("p", { class: "rx-say", "aria-live": "polite" }), ting = h("i", { class: "rx-ting" });
  const face = h("div", { class: "rx", "data-face": "grin" }, ["grin", "flat", "shock", "sly"].map(pic), pic("hair"), ting), el = h("div", { class: "rx-host" }, words, face);
  const mix = (l, r) => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const next = (kind, from = LINES[kind]) => { if (!decks[kind]?.length) decks[kind] = mix(from, rng(`rex-${kind}`)); return decks[kind].shift(); };
  let talk = 0, off = 0, rest = "grin";
  const look = (f) => { face.dataset.face = f; };
  const again = (cls) => { face.classList.remove(cls); void face.offsetWidth; face.classList.add(cls); };
  function hush() { clearInterval(talk); clearTimeout(off); talk = 0; look(rest); words.classList.remove("on"); }
  /** Say this, with his mouth going, and take it away again after a while. */
  function speak(text, { mood = "grin", ms = 5200 } = {}) {
    hush(); words.textContent = text; words.classList.add("on");
    let k = 0; const flaps = Math.min(22, Math.round(text.length / 2.6)); rest = "grin"; look(mood);
    talk = setInterval(() => { if (!el.isConnected || ++k > flaps) { clearInterval(talk); look(mood === "shock" ? "flat" : mood); return; } look(k % 2 ? "flat" : mood === "shock" ? "shock" : "grin"); }, 110);
    off = setTimeout(hush, ms);
  }
  return {
    el, hush,
    in: () => el.classList.add("in"),
    say: (kind, { a = "", b = "", ...o } = {}) => speak(next(kind).replaceAll("{a}", a).replaceAll("{b}", b).replaceAll("{N}", big(count)).replaceAll("{n}", count), o),
    speak,
    ad: () => next("ads", ADS),
    lid: () => again("lid"), // the comb-over flips up and drops back
    shine: (round) => { face.style.setProperty("--shine", [1, 1.7, 2.6][round - 1] || 1); again("ting"); },
  };
}
export const rexArt = () => Promise.all(["grin", "flat", "shock", "sly", "hair"].map((n) => new Promise((done) => { const i = new Image(); i.onload = i.onerror = done; i.src = `/brand/one-take/rex/${n}.webp`; })));
