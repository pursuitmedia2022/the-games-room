// The cut scenes of Uphill Battle (lib/slopechat.js plays them). Kevin 2026-12-29 on these six: "yep much better. Love them all."
//   bg     the mountains behind: valley, golden or alps      side  1 = the comment is on the right of the scene, -1 = on the left
//   title  the small caption under the scene
//   cast   [turned how far, middle of the chip, where its bottom sits, picture width], in painting pixels (2048 x 1360); the FIRST one is who speaks
//   tint   the light on the characters, top to bottom: [how far down, colour]       lift  the painting is brightened, so they are too
//   face   everybody's face, if not the everyday one       lean  how far they all lean, in degrees      shadow  they stand on something
//   front  what stands in front of them, as an outline on the painting            water  the waterline, for people sitting in it
//   shine  where it glints
//   lines  the comments. " | " is a new row, at most four short ones. Anybody can end up saying them. The first of each is the one Kevin saw.
const SNOW = [[.6, "#f6faff"], [.88, "#a9c2e6"]], ROSE = [[.55, "#ffe6dc"], [.88, "#e0a9a0"]], WARM = [[.55, "#ffe9cc"], [.88, "#b98a5c"]], MOON = [[.5, "#dfe6ff"], [.72, "#ffdcb4"], [.88, "#8f8fb4"]], POOL = [[.45, "#dfe2ff"], [.65, "#cfeef0"], [.82, "#7fd9d6"]];
export const SCENE = {
  tent: { bg: "valley", side: 1, title: "A room on the north face", cast: [[35, 785, 884, 470], [-35, 1300, 888, 480]], tint: WARM, shadow: true, shine: [[1130, 780], [900, 280], [1210, 560]],
    lines: ["I asked for | a room with a view. | This is ONLY view.", "Whatever you do, | don’t roll over | in your sleep.", "Breakfast in bed? | I’m scared to | butter the toast.", "Five stars. | I can see | every one of them.", "The bathroom is | down the hall. | Straight down.", "Who snores? | The tent pegs | are nervous.", "It’s cosy. | That’s the word | for terrified.", "Room service | said NO."] },
  sled: { bg: "alps", side: -1, title: "Avalanche alley", cast: [[-35, 1335, 812, 500], [35, 960, 738, 500]], tint: SNOW, face: "shock", lean: 10, front: "790px 657px, 1163px 767px, 1330px 800px, 1540px 838px, 1560px 1000px, 790px 1000px", shine: [[420, 420], [900, 230], [1700, 960]],
    lines: ["It was one yodel. | It was a very | GOOD yodel.", "I only sneezed! | Who sneezes | a MOUNTAIN?", "Where are | the brakes? | WHAT brakes?", "At least | it’s downhill. | The flag is UP hill.", "Don’t look back. | I looked back. | DON’T look back!", "Fresh powder! | TOO fresh! | TOO FRESH!", "They said | it might snow. | They were right.", "I dropped | my sandwich. | LEAVE IT!"] },
  bridge: { bg: "golden", side: 1, title: "The old rope bridge", cast: [[-21, 1160, 756, 420], [35, 640, 716, 420], [35, 900, 756, 420], [-35, 1420, 724, 420]], tint: ROSE, front: "440px 585px, 640px 664px, 900px 712px, 1160px 714px, 1420px 682px, 1700px 590px, 1700px 960px, 440px 960px", shine: [[230, 330], [1800, 420], [1300, 560]],
    lines: ["When was this | last checked? | Oh. NOW?", "There’s a plank | missing. | Keep smiling.", "One at a time, | I said. | ONE.", "Nobody jump. | Nobody sneeze. | Nobody lunch.", "Why are there | clouds | DOWN there?", "Who’s holding on | to the rope? | It’s fraying.", "I’ll just tighten | this knot. | Oops.", "Is it strong enough? | Ask me | on the other side."] },
  spring: { bg: "valley", side: -1, title: "A slight detour", cast: [[35, 660, 800, 600], [-35, 1420, 800, 600]], tint: POOL, lift: true, water: 735, fx: "steam", shine: [[370, 470], [1465, 470], [700, 880]],
    lines: ["We’re not lost. | We’re marinating.", "Five more minutes. | I said that | yesterday.", "I’ve gone wrinkly. | I’m made | of CLAY.", "The flag | can come | to us.", "Who’s making | those bubbles? | Be honest.", "I’m warm on | the bottom half. | Don’t ask about | the top.", "Is it soup? | It feels | like soup.", "This is | what I call | climbing."] },
  car: { bg: "golden", side: 1, title: "The quick way up", cast: [[35, 706, 856, 470], [-35, 1380, 878, 530]], tint: WARM, shadow: true, shine: [[1070, 540], [260, 700], [1500, 140]],
    lines: ["The brochure | said cable car. | It never | said moving.", "Is that | a coat hanger | holding us up?", "Nobody breathe | on that side.", "We’ve been here | so long | I get mail.", "It’s only | hanging by | a thread. | A GOOD thread.", "Next stop: | this one. | Again.", "Mind the gap. | It’s two | kilometres.", "I could’ve walked. | I’d be there. | I’d be SMUG."] },
  loo: { bg: "alps", side: -1, title: "The only toilet for miles", cast: [[-35, 1428, 652, 480], [35, 690, 838, 600]], tint: MOON, lift: true, shadow: true, shine: [[1430, 190], [880, 590], [1500, 880]],
    lines: ["Do you mind? | I’m admiring | the view.", "It’s occupied. | It’s been occupied | since Tuesday.", "The flush | sets off | avalanches.", "The seat | is COLD. | So cold.", "Knock first! | There’s only | one door!", "The paper’s | blown to | Switzerland.", "It’s a long drop. | A VERY | long drop.", "Two-ply? | At this height?"] },
};
/** Something only this character would say, wherever they are. */
export const OWN = {
  fedora: "This mountain | ain’t big enough | for both of us.", vader: "Get down! | And boogie! | Just not | the first bit.", t800: "I’m chilled | to the bone. | I’m ONLY bone.", hover: "We call this | SHORTS | WEATHER!",
  ring: "Flamingos go | SOUTH for winter. | This is UP.", saber: "Snow is just | nature’s glitter.", flux: "My cheese | has gone hard.", fin: "I’m more of | a beach fish.",
  specs: "I’ll magic us up! | We’re still frogs | from last time.", shield: "My lot loved | an ice age. | Briefly.", hammer: "Permission to | abandon ship? | It’s a mountain.", batsig: "Huddle in my fur! | Mind | the sandwich.",
  slipper: "My bees | want to | go home.", moonbike: "My snakes | have gone stiff.", ticket: "Smells like | Mum’s place.", gauntlet: "Hurry up. | I’ve got bingo | at six.",
  chocs: "This wind | is ruining | my set.", tricorn: "Frogs freeze solid, | you know. | Kiss me quick.", top: "Cold? | Come here | for a cuddle!", pills: "Is there bamboo | at the top?",
};
