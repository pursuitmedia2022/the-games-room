// Broadside's cut scenes (Kevin 2026-12-29: "Love the cut scenes"): where the two captains are in each painting, and what each captain says there.
// Everything in SCENE is in painting pixels, 2048 x 1360. at: the captain on the left and the one on the right, [middle, bottom, radius of the chip]. front: the part of the painting that is in front
// of them, so they are IN the boat. side: where the sail with the comment hangs. x, y, k: where the painting goes on the 1920 x 1080 stage. bg: what is behind it. Drawn by lib/bsscene.js.
const L = { side: -1, x: 1268 }, R = { side: 1, x: 652 };
export const SCENE = {
  ship: { ...L, y: 185, k: .6, bg: "cabin", glow: "255,200,120", at: [[650, 828, 98], [930, 836, 98]], front: [[150, 700], [400, 745], [540, 745], [600, 765], [680, 782], [1060, 782], [1090, 740], [1420, 715], [1560, 660], [1560, 1000], [150, 1000]] },
  build: { ...R, y: 252, k: .6, bg: "cabin", glow: "255,200,120", at: [[950, 905, 118], [1235, 910, 118]] },
  nest: { ...L, y: 140, k: .61, bg: "sky", glow: "255,210,140", at: [[835, 722, 112], [1130, 770, 112]], front: [[600, 380], [655, 410], [690, 490], [760, 560], [830, 552], [822, 645], [900, 690], [935, 680], [1020, 695], [1020, 725], [1170, 750], [1185, 648], [1300, 628], [1390, 580], [1430, 540], [1500, 540], [1500, 950], [600, 950]] },
  storm: { ...R, y: 140, k: .61, bg: "sky", glow: "170,140,255", fx: "flash", at: [[790, 975, 135], [1180, 990, 135]] },
  isle: { ...L, y: 140, k: .61, bg: "sky", glow: "255,200,120", at: [[800, 965, 132], [1130, 970, 132]] },
  kraken: { ...R, y: 140, k: .61, bg: "sky", glow: "255,120,100", at: [[735, 500, 98], [1125, 640, 92]], front: [[480, 300], [525, 322], [600, 367], [700, 422], [800, 472], [900, 512], [1000, 547], [1100, 577], [1200, 597], [1350, 607], [1500, 603], [1760, 610], [1760, 900], [480, 900]] },
  guns: { ...L, y: 140, k: .61, bg: "sky", glow: "255,200,140", at: [[775, 408, 110], [1090, 452, 110]] },
  tea: { ...R, y: 140, k: .61, bg: "sky", glow: "90,220,210", fx: "bubbles", at: [[712, 838, 108], [1348, 838, 108]], front: [[700, 1000], [722, 800], [745, 778], [775, 742], [850, 742], [850, 690], [1200, 690], [1210, 742], [1270, 745], [1300, 780], [1330, 860], [1400, 900], [1400, 1000]] },
};
/** Which scenes suit which moment. */
export const WHEN = { start: ["ship", "build"], lost: ["nest", "tea", "kraken"], won: ["guns"], storm: ["storm"], last: ["isle"] };
/** What they say, two each: 62 letters at most, so it fits the sail. */
export const SAYS = {
  dregs: {
    ship: ["Nice ship. Is there any of the bottle left?", "Who drank this? And why wasn’t I invited?"],
    build: ["Bit left over. Probably wasn’t important.", "I followed the instructions. I was holding them upside down."],
    nest: ["The rest of the ship is just resting.", "They’re wearing napkins. I feel underdressed."],
    storm: ["Lovely weather. For a fish.", "Who’s steering? Oh. It’s me."],
    isle: ["No rum on this island. I’ve checked. I’ve checked twice.", "Marooned again. I should get a loyalty card."],
    kraken: ["Nobody move. It thinks we’re a sandwich.", "I owe that thing money."],
    guns: ["I only leaned on it.", "That’s how I knock."],
    tea: ["Is there any rum in this? It’s all sea.", "The waiter’s got eight arms and still no service."] },
  wigglesworth: {
    ship: ["Marvellous. Now, how does one get out?", "I was told this was a cruise."],
    build: ["The instructions say one hour. That was in May.", "I am supervising. It is terribly tiring."],
    nest: ["We are not sinking. We are inspecting the underneath.", "I do wish they’d stop smiling at us."],
    storm: ["Hold my wig. No, with both arms.", "A touch blowy. Has anybody seen my umbrella?"],
    isle: ["I hereby claim this island. All nine feet of it.", "One star. The beach has sand on it."],
    kraken: ["Unhand us, sir! And unhand us. And unhand us.", "Put us down this instant. I know the King."],
    guns: ["Oh, I say. Was that us?", "Do excuse me. Baked beans at breakfast."],
    tea: ["The ship went down. The kettle did not.", "One lump, please. And a towel."] },
  gouda: {
    ship: ["Lovely ship. How do we get it out?", "There is a deposit on this bottle, you know."],
    build: ["We have four screws left. I will sell them.", "It was cheaper to build it ourselves. It was not faster."],
    nest: ["Technically, this is now a one bedroom boat.", "Do sharks like cheese? Asking for me."],
    storm: ["Good wind! Somebody fetch my windmill.", "That fish is free. Catch it!"],
    isle: ["Sea view, no neighbours. How much is the rent?", "Two euros for a coconut? I will stay thirsty."],
    kraken: ["Eight arms! Imagine the bicycle.", "I will not pay extra for the lift."],
    guns: ["Three cannonballs for the price of two!", "Special delivery. No returns."],
    tea: ["Free table, free water. I like this place.", "We split the bill, yes? By arms."] },
  baguette: {
    ship: ["At last, a glass case. I belong in one.", "Do not tap on the glass. I bruise."],
    build: ["I do not build. I pose near the building.", "It is missing something. Ah yes. A bakery."],
    nest: ["The sharks are staring. I cannot blame them.", "They brought napkins. At last, some manners."],
    storm: ["My hair! Save my hair first!", "The sea is being very dramatic. That is my job."],
    isle: ["An island with no mirror. This is torture.", "I shall name it after me. All of it."],
    kraken: ["Careful! You are holding a masterpiece.", "It has fallen in love with me. It happens."],
    guns: ["That was not a cannon. That was applause.", "Even my smoke is elegant."],
    tea: ["The tea is wet. Everything is wet. Send it back.", "My croissant is now a sponge."] },
  buck: {
    ship: ["This is a small ship. Mine has a drive-through.", "Who shrunk the Navy?"],
    build: ["Real men don’t read instructions. Is that a leg?", "I used more glue than ship. That’s called engineering."],
    nest: ["We’re not sinking. We’re a submarine now.", "Sharks wearing bibs. Somebody ordered ribs."],
    storm: ["Bit of a breeze. Who ordered the fish?", "I’ve had worse weather in my truck."],
    isle: ["Nice island. I’ll have the big one.", "No golf course? How do people LIVE like this?"],
    kraken: ["That’s a lot of calamari.", "Easy, big fella. I’m on your side. Whichever side that is."],
    guns: ["That was the doorbell.", "If that didn’t wake ’em, the next one will."],
    tea: ["Tea? Got anything with a flame on it?", "I asked for ice. They gave me an iceberg."] },
  churro: {
    ship: ["Very comfortable. Put the cork back and let me sleep.", "Who is rocking the bottle? I was napping."],
    build: ["We finish it tomorrow. I said that yesterday.", "I tested the hammock. That was my part."],
    nest: ["Wake me when the water reaches my moustache.", "The sharks can wait. It is siesta."],
    storm: ["Can somebody turn the sea down?", "So much noise. And before noon!"],
    isle: ["We have lost everything. Same again, please.", "A hammock! I have never lost so well."],
    kraken: ["Rock us a little slower, please. Almost asleep.", "Eight arms and it still will not carry my bags."],
    guns: ["Quietly, please! I just got to sleep.", "They woke me up. So I woke them up."],
    tea: ["A chair, a table, no wind. Finally.", "No coffee? Then I am staying drowned."] },
  olga: {
    ship: ["WHO PUT ME IN A JAR?", "I WILL GET OUT WITH MY HEAD."],
    build: ["I DID NOT NEED A HAMMER. I USED A MAN.", "IT WILL FLOAT. I TOLD IT TO."],
    nest: ["SMALL FISH! COME HERE AND FIGHT!", "SHARKS! I ONLY BROUGHT ONE FORK!"],
    storm: ["FINALLY, A BATH.", "I SHOUTED AT THE SKY. IT STARTED IT."],
    isle: ["THIS ISLAND LOOKED AT ME FUNNY.", "I ATE THE TREE. WHAT IS FOR PUDDING?"],
    kraken: ["IT FOLLOWED ME HOME. I AM KEEPING IT.", "GOOD BOY. NOW THROW THE OTHERS."],
    guns: ["I SNEEZED.", "THAT WAS ME BEING POLITE."],
    tea: ["THE CUP IS TOO SMALL. BRING THE POT.", "I SAID MILK. NOT OCEAN."] },
  fondue: {
    ship: ["No windows, no doors. I give it two out of five.", "In my country we keep ships on lakes. And tidy."],
    build: ["Left two millimetres. No. Your other left.", "It is finished. It is also four seconds late."],
    nest: ["We are going down at a very steady speed.", "The sharks are seven minutes early."],
    storm: ["This storm was not on the schedule.", "Everybody lean left. In alphabetical order."],
    isle: ["A mountain! A small one. I will climb it anyway.", "I have raked the beach. Do not walk on it."],
    kraken: ["Eight arms, and not one of them is washed.", "It is holding us two degrees crooked."],
    guns: ["Exactly on time.", "One, two, three. Please sign here, here and here."],
    tea: ["Bread, cheese, fork. We only need the fire.", "Tea is at four. It is one minute past."] },
};
