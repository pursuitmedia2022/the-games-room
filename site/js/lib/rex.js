// Rex Sparkle, the host of Live at Eight (Kevin 2026-12-27: "a game show host who does bits throughout the show", and he picked "the rex comb over guy").
// An old pro with a comb-over that lifts off like a lid whenever a trapdoor bangs, and teeth that get brighter every round. His words float beside him, without a box.
// He says them out loud too (Kevin 2026-12-28: "Give him a voice", and he picked the Australian one): site/audio/s/rex-<kind>-<n>, made by tools/one-take-story/rexvoice.py, while the music dips.
// A recording can't say a name, so a line with a player in it has a second version after the |, which is what he says and what comes up on the screen with the sound on.
// CHANGING A LINE means recording it again; a line without a recording is just written, with his mouth going.
// {a} = the player it is about, {b} = another one, {n} or {N} = how many players. He never says "he" or "she" about anybody.
import { h } from "./util.js";
import { play, soundOn, audioOut } from "./fx.js";
import { preload } from "./samples.js";
import { musicDuck } from "./music.js";
import VOICE from "../data/rexvoice.js";

const LINES = {
  hello: ["Good evening! I’m Rex Sparkle, and these are my real teeth.", "Good evening! I’m Rex Sparkle. You may know me from the lawsuit.", "It’s eight o’clock! I’m Rex Sparkle, and I do my own hair.", "Hello, good evening, and please stop writing to me.", "I’m Rex Sparkle! Forty years on air, and nobody’s stopped me yet."],
  meet: ["Tonight: {n} players, {n} trapdoors and no refunds.|Tonight: brave players, loose trapdoors and no refunds.", "{N} brave players. {N} trapdoors. One very small mattress.|So many trapdoors. One very small mattress.", "Everybody’s signed the form. Nobody’s read the form.", "Now, does anybody have a bad back? Not for long!", "The trapdoors were checked this morning. By {a}.|The trapdoors were checked this morning. By my nephew. He’s six."],
  round2: ["Welcome back! Everybody’s been hosed down and put back up.", "Round two! The pit’s still warm.", "Round two! Same doors, same drop, fresh bruises.", "And we’re back! {a} had to be lured up with a sandwich.|And we’re back! One of them had to be lured up with a sandwich."],
  round3: ["Last round! I can hear my taxi outside.", "Final round! My contract ends at nine.", "Last one! After this I go back in the cupboard.", "The decider! I’ve got goosebumps. Or a rash."],
  ask: ["Ooh, I know this one. I’ve got the card.", "My second wife asked me this in court.", "Take your time. Actually, don’t.", "Think carefully. It’s quite a drop.", "I got this wrong in rehearsal. Twice.", "Even my hair knows this one.", "No pressure. Just millions of people.", "No helping from the front row, please.", "Hands off the trapdoors, {a}.|Hands off the trapdoors, please.", "I love this question. I can’t read it, but I love it."],
  hurry: ["Tick tock!", "Any time now!", "I’m not getting younger!", "The doors are getting twitchy!", "Say something! Say anything!"],
  fall: ["Goodbye, {a}. You’ll be missed. Not by the front row.|Goodbye! You’ll be missed. Not by the front row.", "And {a} has left the building. Downwards.|And another one has left the building. Downwards.", "Mind the step, {a}!|Mind the step!", "{a}, everybody! Going, going, gone.|Going, going, gone!", "Somebody check on {a}. Not now. Later.|Somebody go and check on them. Not now. Later.", "And this is why we stretch first, {a}.|And this is why we stretch first.", "{a} is now with us in spirit.|Still with us, in spirit.", "Oh, {a}. So close. To the basement.|Oh, so close. To the basement.", "I’ve had marriages shorter than that, {a}.|I’ve had marriages shorter than that.", "Lovely form from {a} on the way down.|Lovely form on the way down.", "Say hello to the last lot, {a}!|Say hello to the last lot!", "And that’s the sound of {a} learning.|And that’s the sound of somebody learning.", "{a} has gone to a better place. The canteen.|Gone to a better place. The canteen."],
  falls: ["Look at that! It’s raining contestants.", "Two for one tonight, ladies and gentlemen!", "Cheerio, all of you! Try to land on {a}.|Cheerio, all of you! Try to land on each other.", "That’s what we call a group booking.", "Down they go! Best sound in television."],
  late: ["{a} said nothing. A bit like my agent.|Not a word! A bit like my agent.", "The answer wasn’t silence, {a}.|The answer wasn’t silence.", "{a} froze. I’ve been there. It was live, too.|Completely frozen. I’ve been there. It was live, too.", "You do have to say something, {a}. That’s the show.|You do have to say something. That’s the show."],
  jam: ["Nobody? NOBODY? Even the doors are embarrassed.", "The doors have jammed. So has my face.", "All wrong! I’m so proud. And so ashamed.", "Not one of you? My cat got that. She’s a statue."],
  safe: ["Everybody’s right! How awful for ratings.", "All safe. Boo! I mean hooray.", "Look at all those clever little faces.", "Nobody fell? What am I paying for?", "Well done, everyone. The pit is very disappointed.", "All correct! Somebody’s been reading. Disgusting."],
  splat: ["That’s coming off your fee, {b}!|That’s coming off your fee!", "Mind the suit! It’s hired!", "Fresh from the canteen!", "Lovely arm, {b}!|Lovely arm!", "Not the hair! Not the hair!", "Five a day, {a}!|Five a day!"],
  won: ["{a} wins it! I never doubted you. I did, out loud.|A winner! I never doubted you. I did, out loud.", "{a}! Still standing, which is more than I can manage.|Still standing, which is more than I can manage.", "Give it up for {a}! The rest of you, give up.|Give it up for the winner! The rest of you, give up.", "{a} takes the round! I’m crying. It’s the lights.|What a round! I’m crying. It’s the lights."],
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

const known = (id) => VOICE.lines[id], file = (id) => `rex-${id}`;
/** His recordings, fetched ahead of time: the ones he opens with first. */
const fetchVoice = () => { const all = Object.keys(VOICE.lines), soon = all.filter((id) => /^(hello|meet)-/.test(id)); preload(soon.map(file)).then(() => preload(all.map(file))); };

/** rng(name) -> a random number maker: every screen at an online table gets the same Rex. n = how many players. */
export function rexHost(rng, n) {
  const decks = {}, count = COUNT[n], words = h("p", { class: "rx-say", "aria-live": "polite" }), ting = h("i", { class: "rx-ting" });
  const face = h("div", { class: "rx", "data-face": "grin" }, ["grin", "flat", "shock", "sly"].map(pic), pic("hair"), ting), el = h("div", { class: "rx-host" }, words, face);
  const mix = (l, r) => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /** The next line of a kind, as [its recording, the line]. */
  const next = (kind, from = LINES[kind]) => { if (!decks[kind]?.length) decks[kind] = mix(from.map((l, i) => [`${kind}-${i + 1}`, l]), rng(`rex-${kind}`)); return decks[kind].shift(); };
  let talk = 0, off = 0, quiet = null;
  const look = (f) => { if (face.dataset.face !== f) face.dataset.face = f; };
  const again = (cls) => { face.classList.remove(cls); void face.offsetWidth; face.classList.add(cls); };
  const aloud = (id) => known(id) && soundOn() && audioOut()?.a.state === "running";
  function silence() { if (!quiet) return; quiet(); quiet = null; musicDuck(false); }
  function hush() { clearInterval(talk); clearTimeout(off); talk = 0; silence(); look("grin"); words.classList.remove("on"); }
  /** Say this, with his mouth going, and take it away again after a while. id = its recording. Returns how long it needs, in ms. */
  function speak(text, { mood = "grin", ms = 5200, id = "" } = {}) {
    hush(); words.textContent = text; words.classList.add("on"); look(mood);
    const open = mood === "shock" ? "shock" : "grin", after = mood === "shock" ? "flat" : mood, t0 = performance.now();
    let need = ms;
    if (aloud(id)) {
      const [len, loud] = known(id), stop = play(file(id)); musicDuck(true); quiet = stop; need = Math.max(ms, len * 1000 + 700);
      talk = setInterval(() => { const t = (performance.now() - t0) / 1000; if (!el.isConnected || t > len) { clearInterval(talk); silence(); look(after); return; } look(+loud[Math.floor(t / .06)] > 2 ? open : "flat"); }, 60);
    } else {
      let k = 0; const flaps = Math.min(22, Math.round(text.length / 2.6));
      talk = setInterval(() => { if (!el.isConnected || ++k > flaps) { clearInterval(talk); look(after); return; } look(k % 2 ? "flat" : open); }, 110);
    }
    off = setTimeout(hush, need); return need;
  }
  const mute = () => { if (!soundOn()) silence(); };
  window.addEventListener("gamesroom:sound", mute);
  window.addEventListener("gamesroom:leave", () => { hush(); window.removeEventListener("gamesroom:sound", mute); }, { once: true });
  fetchVoice();
  return {
    el, hush,
    in: () => el.classList.add("in"),
    say: (kind, { a = "", b = "", ...o } = {}) => { const [id, line] = next(kind), [named, plain = named] = line.split("|"); return speak((aloud(id) ? plain : named).replaceAll("{a}", a).replaceAll("{b}", b).replaceAll("{N}", big(count)).replaceAll("{n}", count), { ...o, id }); },
    speak,
    /** The next advert: { id, ad: [product, promise, what he has to say about it] }. */
    ad: () => { const [id, ad] = next("ad", ADS); return { id, ad }; },
    lid: () => again("lid"), // the comb-over flips up and drops back
    shine: (round) => { face.style.setProperty("--shine", [1, 1.7, 2.6][round - 1] || 1); again("ting"); },
  };
}
export const rexArt = () => Promise.all(["grin", "flat", "shock", "sly", "hair"].map((n) => new Promise((done) => { const i = new Image(); i.onload = i.onerror = done; i.src = `/brand/one-take/rex/${n}.webp`; })));
