// What the gods say as they fly past and in the cut scenes of Sum of the Gods (lib/godshow.js). {p} the player it is about, {q} the other one, {lead} in front, {last} at the back. | starts a new line.
export const FLY = {
  bolt: { god: "zeus", say: ["{lead} is winning.|I’m as shocked as you are.", "Out of the way!|I can’t steer this thing.", "{last}, I’ve seen statues|do more sums."] },
  sandal: { god: "hermes", say: ["Sorry we missed you!|Your points are behind the bins.", "One parcel for {last}.|It’s a calculator.", "Signed for by: a goat.|Nice handwriting."] },
  chariot: { god: "hera", say: ["The swans were booked.", "Honk if you can do long division.", "Just married. For 4,000 years."] },
  cloud: [["hades", "I took a wrong turn|at the underworld."], ["dionysus", "This cloud is|slightly drunk."], ["athena", "The owl is driving."], ["poseidon", "I’m only up here|to rain on people."], ["ares", "This isn’t how|I pictured war."], ["aphrodite", "Does my cloud|look big in this?"], ["hercules", "I’m carrying the cloud.|You’re welcome."]],
};
// A cut scene: pic and how tall it is at 1300 wide; cast: [god, x, y of the chip's bottom, how wide, angle it looks (0 at us, below 0 to the left), "talks" (turns to us), "wet" (fades into the water)]
export const CUT = {
  spa: { h: 742, cap: "{p}: three right in a row", cast: [["aphrodite", 420, 400, 112, 35, "", "wet"], ["zeus", 862, 372, 104, -35, "", "wet"], ["poseidon", 640, 455, 126, -35, "talks", "wet"]], say: ["I’m not in the pool.|I am the pool.", "Get in, {p}.|The water’s me.", "Three in a row?|I’ll run you a bath.|I am the bath."], snd: "wave" },
  wait: { h: 855, cap: "{p} drops to last", cast: [["ares", 428, 492, 104, 35], ["dionysus", 642, 492, 104, 28], ["hades", 860, 492, 104, -35, "talks"]], say: ["Everybody gets|seen eventually.", "Take a seat, {p}.|Take several.|It’ll be a while.", "The magazines are|from the Bronze Age."], sign: ["Now serving: 4", "Your ticket: 9,406,331"], snd: "none" },
  school: { h: 751, cap: "Nobody got it right", cast: [["athena", 290, 640, 116, 35], ["zeus", 656, 505, 118, 35, "talks"]], say: ["He started it.|He said “show|your working”.", "Nobody got it?|Budge up, then.", "I’ve written it out|nine hundred times.|Still not sorry."], board: ["I must not smite", "the maths teacher"], snd: "choose" },
  parcels: { h: 875, cap: "{p} lost {x} points", cast: [["ares", 415, 476, 114, 35], ["hermes", 880, 476, 120, -35, "talks"]], say: ["It says here|you signed for it.", "{x} points?|Left with a neighbour.", "We did knock, {p}.|Very quietly."], snd: "no" },
  couple: { h: 851, cap: "{p} and {q} are tied", cast: [["zeus", 480, 456, 112, 35], ["hera", 842, 460, 112, -35, "talks"]], say: ["We’re not arguing.|I’m right, loudly.", "I was tied once.|I married him.", "Nobody wins a draw, dear.|I do."], snd: "kiss" },
  library: { h: 833, cap: "{p}: the slowest answer yet", cast: [["ares", 545, 480, 100, 35], ["athena", 745, 480, 126, 35, "talks"]], say: ["The owl was awake|when you started.", "Shh.|{p} is still counting.", "Take your time, {p}.|We close in the spring."], snd: "lock" },
};
export const TINT = { zeus: "#ffd970", hercules: "#ff9d5c", ares: "#ff8a7e", poseidon: "#7fb8ff", dionysus: "#cba4ff", athena: "#ffd970", hades: "#9fd8ff", hermes: "#ffb35c", aphrodite: "#ff9cc8", hera: "#6fe3da" };
