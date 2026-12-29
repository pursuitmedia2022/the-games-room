// The painted islands of Snakes Alive!'s cut scenes (lib/junglescene.js). Everything is in painting pixels, 2048 x 1360. at: where the two characters stand, [x, bottom of the chip, how wide, lean].
// tint: the light of the place on their faces (dark: multiplied). glow: its light on the jungle behind. fx: what moves by itself, see fx() in the lib. dy: moves the island down a bit on the screen.
const GOLD = "rgba(255,214,120,.22)", FIRE = "rgba(255,165,75,.24)", GREEN = "rgba(215,255,140,.2)";
/** What happens on a stone. parts: the pictures that move (isle/p-….webp, or a path). */
export const STONE = {
  bridge: { glow: "255,214,120", tint: GOLD, at: [[560, 716, 280, 3], [1450, 712, 280, -4]], parts: ["gap", "plank1", "plank2"], fx: [["mist", 820, 1340, 1060, 1180]] },
  snake: { glow: "220,60,40", tint: "rgba(255,170,90,.2)", at: [[683, 1068, 325, 3], [1360, 1068, 325, -3]], parts: ["cobra"], fx: [["motes"]] },
  boulder: { glow: "235,170,80", tint: FIRE, at: [[1080, 912, 290, 2], [1610, 902, 270, -4]], parts: ["boulder"], fx: [["fire", 1638, 552, 150], ["motes"]] },
  trap: { glow: "190,230,90", tint: GREEN, at: [[480, 840, 285, 4], [1572, 846, 285, -4]], parts: ["open", "shut"], fx: [["motes"]] },
  darts: { glow: "255,150,60", tint: FIRE, at: [[800, 850, 290, 2], [1310, 850, 290, -3]], parts: ["dart"], fx: [["fire", 741, 440, 150], ["fire", 1306, 440, 150], ["motes"]] },
  sand: { glow: "235,160,60", tint: "rgba(255,190,90,.2)", sink: .09, at: [[620, 880, 330, -6], [1300, 890, 330, 6]], parts: [], fx: [["glug"], ["motes"]] },
  web: { glow: "90,170,190", tint: "#cfe6ee", dark: true, at: [[500, 868, 285, 3], [1590, 866, 285, -4]], parts: ["spider"], fx: [["glint", 760, 1330, 260, 760], ["mist", 500, 1600, 800, 900]] },
  axes: { glow: "255,150,60", tint: FIRE, file: "win/hall", at: [[300, 856, 195, 3], [1840, 856, 195, -3]], parts: ["win/axe"], fx: [["fire", 232, 490, 130], ["fire", 389, 515, 130], ["fire", 1746, 515, 130], ["fire", 1915, 490, 130]] },
  room: { glow: "255,180,80", tint: FIRE, at: [[640, 912, 285, 3], [1390, 912, 285, -4]], parts: ["spikes"], fx: [["fire", 786, 552, 140], ["fire", 1219, 552, 140], ["motes"]] },
  wall: { glow: "255,190,90", tint: GOLD, at: [[720, 905, 280, 2], [1440, 905, 280, -4]], parts: ["slab"], fx: [["fire", 736, 572, 150], ["fire", 1323, 572, 150], ["motes"]] },
  skull: { glow: "150,80,240", tint: "#d9c6ff", dark: true, at: [[520, 862, 290, 4], [1530, 862, 290, -4]], parts: ["skull"], fx: [["embers", 800, 1250, 590, "#c58bff"], ["mist", 300, 1700, 740, 860, "190,130,255"]] },
  mask: { glow: "60,220,170", tint: "rgba(120,255,200,.2)", at: [[540, 806, 285, 3], [1530, 806, 285, -4]], parts: ["mask"], fx: [["embers", 960, 1100, 380, "#b8ffe0"], ["glint", 520, 1540, 560, 720]] },
  idol: { glow: "255,205,90", tint: GOLD, at: [[520, 930, 290, 3], [1540, 930, 290, -4]], parts: ["idol"], fx: [["glint", 380, 1680, 560, 780], ["motes"]] },
  cart: { glow: "255,150,60", tint: "rgba(255,150,60,.2)", at: [[890, 618, 290, -5], [1215, 628, 290, 5]], over: [[500, 430], [850, 430], [850, 580], [1000, 588], [1285, 595], [1285, 430], [1660, 430], [1660, 1360], [500, 1360]], parts: [], fx: [["sparks", 640, 880], ["sparks", 1260, 960], ["sparks", 1500, 905], ["fire", 370, 190, 150], ["fire", 1790, 450, 130]] },
  swing: { glow: "190,235,150", tint: GREEN, at: [[700, 700, 240, 0], [1600, 742, 270, -3]], parts: ["swing", "monkey", "laugh"], dy: 20, fx: [["mist", 700, 1500, 1000, 1200]] },
};
/** The places where they stop for a chat. */
export const CHAT = {
  climb: { glow: "255,150,90", tint: "rgba(255,150,70,.26)", at: [[665, 812, 240, 3], [1500, 232, 235, -4]], dy: 34, fx: [["motes"]] },
  bridge: { glow: "255,214,120", tint: GOLD, at: [[740, 716, 280, 3], [1330, 714, 280, -4]], fx: [["mist", 820, 1340, 1060, 1180]] },
  log: { glow: "200,230,110", tint: GREEN, at: [[790, 622, 285, 3], [1430, 622, 285, -3]], fx: [["motes"], ["mist", 1000, 1300, 940, 1000]] },
  falls: { glow: "130,220,220", tint: "rgba(190,255,250,.2)", at: [[568, 830, 295, 3], [1466, 830, 295, -3]], fx: [["mist", 760, 1340, 640, 740], ["glint", 640, 1400, 780, 960]] },
  night: { glow: "255,140,50", tint: "#fbeada", dark: true, file: "isle/camp", at: [[545, 842, 300, 4], [1500, 846, 300, -4]], fx: [["fire", 1010, 800, 300], ["embers", 950, 1070, 800, "#ffbe50"], ["flies"]] },
  raft: { glow: "255,170,130", tint: "rgba(255,175,135,.24)", at: [[700, 772, 270, 3], [1330, 772, 270, -3]], bob: 9, fx: [["glint", 300, 1750, 840, 940]] },
  cave: { glow: "160,90,230", tint: "rgba(190,130,255,.2)", at: [[746, 1028, 310, 2], [1290, 1028, 310, -3]], fx: [["glint", 380, 1680, 200, 820], ["fire", 1036, 940, 170]] },
  stairs: { glow: "255,190,90", tint: GOLD, at: [[560, 850, 260, 3], [1590, 446, 230, -4]], fx: [["fire", 1590, 235, 170], ["motes"]] },
  rain: { glow: "110,190,150", tint: "#d8ebe2", dark: true, at: [[790, 880, 290, 3], [1310, 880, 290, -3]], fx: [["drops"], ["fire", 650, 745, 190]] },
  canopy: { glow: "255,205,150", tint: "rgba(255,205,150,.24)", at: [[830, 618, 280, 3], [1370, 618, 280, -3]], dy: 10, fx: [["motes"]] },
};
