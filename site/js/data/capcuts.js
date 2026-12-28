// CAPITALISM's cut scenes for the big moments (Kevin 2026-12-28: "i like the 6 cut scenes"). lib/capcuts.js plays them, 8 seconds each.
// To add one: a see-through painting with nobody in it (2048 x 1360) as site/brand/capitalism/cuts/<id>.webp, its tune and sounds in one
// 8 second file (TRACKS in lib/music.js), and a row here. tools/capitalism/cuts/pack.py makes the files.
//   glow   the light behind it, r,g,b      side  1 = the comment is on the right of the scene, -1 = on the left
//   title  what happened, under the scene. {p} is whose moment it is, {o} the other one, {x} anything else (a colour)
//   lines  comments, one is picked. " | " is a new row
//   cast   [who, turned how far, middle of the chip, where its bottom sits, picture width]: "me" speaks, "other" listens. In painting pixels
//   tint   the light on the chips, top to bottom: [how far down, colour]
//   front  true = <id>-front.webp is what stands in front of the chips      water  the waterline, for chips sitting in it
//   shine  where the glints are      fx  "steam", "smoke" or "rain"
export const CUTS = {
  pool: { glow: "40,150,170", side: 1, title: "{p} owns every {x} street", lines: ["I worked hard | for this pool. | Well, somebody did.", "I’m not a landlord. | I’m a lifestyle.", "Rents just doubled. | So did my towels."],
    cast: [["other", 35, 640, 762, 690], ["me", -35, 1536, 772, 720]], tint: [[0, "#fff3e0"], [.72, "#fff3e0"], [.88, "#c2e8e8"]], front: true, shine: [[720, 985], [430, 820], [1650, 800], [1010, 860], [1300, 930]] },
  bar: { glow: "190,120,30", side: 1, title: "{p} collects the rent", lines: ["This round’s on {o}. | So was the building.", "Best tenant I’ve had. | Pays, cries, leaves.", "To {o}. | May the next lap | hurt just as much."],
    cast: [["other", 35, 640, 772, 690], ["me", -35, 1440, 772, 690]], tint: [[0, "#ffd9a0"], [.6, "#ffe9c8"], [.88, "#a5753c"]], shadow: true, fx: "smoke", shine: [[230, 640], [1820, 690], [930, 600]] },
  jet: { glow: "200,120,150", side: -1, title: "{p} empties the Tax Haven", lines: ["I do pay tax. | Emotionally.", "I’m not hiding money. | It’s on holiday.", "My money travels | more than I do. | First class."],
    cast: [["me", 35, 577, 742, 620], ["other", -35, 1463, 742, 620]], tint: [[0, "#fff2e2"], [.6, "#fff2e2"], [.88, "#cfa98f"]], shadow: true, shine: [[1060, 560], [1100, 590], [860, 520], [230, 600]] },
  tub: { glow: "50,90,190", side: 1, title: "{p} opens the first hotel", lines: ["Rooftop spa. | Five stars. | The tenants | share a kettle.", "Breakfast included. | Walls are extra.", "We kept the locals. | They fold the towels."],
    cast: [["other", 35, 868, 780, 660], ["me", -35, 1300, 772, 660]], tint: [[0, "#ffe9cc"], [.45, "#ffe9cc"], [.7, "#dfeaf0"], [.82, "#86d9e4"]], water: 715, fx: "steam", shine: [[1625, 680], [520, 640], [1060, 220]] },
  divorce: { glow: "170,20,40", side: -1, title: "{p}’s divorce settlement", lines: ["We split it | fifty-fifty. | My ex got | both halves.", "We stayed friends. | Our lawyers | bought boats.", "I kept the memories. | And half a table."],
    cast: [["me", 35, 290, 878, 680], ["other", -35, 1764, 878, 680]], tint: [[0, "#ffe0bd"], [.6, "#ffe0bd"], [.88, "#b06a5a"]], shadow: true, shine: [[930, 170], [1090, 190], [600, 470]] },
  bust: { glow: "50,80,130", side: -1, title: "{p} goes bust", lines: ["I’m not broke. | I’m between fortunes.", "It’s not a box. | It’s open plan.", "Minimalism. | Very on trend. | Very draughty."],
    cast: [["me", 28, 500, 896, 800]], tint: [[0, "#c9d6f2"], [.4, "#c9d6f2"], [.6, "#dfe0ee"], [.88, "#8d8fae"]], shadow: true, fx: "rain", shine: [[1010, 330], [1560, 900], [1810, 620]] },
};
