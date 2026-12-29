// Broadside's firing and sinking scenes (Kevin 2026-12-29: "these look great"): one captain in a painted scene, when they fire every gun (FIRE) or when a ship of theirs goes down (DOWN).
// Painting pixels, 2048 x 1360. at: the captain, [middle, bottom, radius of the chip, lean]. front: the part of the painting in front of them, so they sit IN it. muzzle: where the fire comes from; kick: what the
// shot does to the scene, [x, y, degrees]. fire, seaAt: where the pictures of the fire and the sea go, [x, y, wide, high] (tools/broadside/upgrade/actions_pack.py prints it). fx and src: what drips, bubbles or glows, and where. Drawn by lib/bsaction.js.
const L = { side: -1, x: 1262 }, R = { side: 1, x: 652 };
export const FIRE = ["recoil", "rodeo", "galley", "organ"], DOWN = ["plug", "leaks", "parking", "piano"];
export const ACT = {
  recoil: { ...L, at: [722, 478, 132, -.12], muzzle: [1460, 300], fire: [1429, 7, 588, 548], seaAt: [18, 793, 1982, 557], kick: [-70, -70, -5], front: [[580, 385], [620, 425], [680, 442], [760, 428], [830, 385], [858, 340], [885, 570], [580, 570]], fx: "drops", src: [[640, 700], [780, 820], [930, 740], [1160, 660]], hear: [["ripple", 0, .5], ["cannon", 1.15, 1], ["boom", 1.15, .7], ["splash", 1.3, .8]] },
  rodeo: { ...L, at: [905, 405, 150, -.3], muzzle: [1420, 205], fire: [1397, 3, 554, 346], kick: [-50, -20, -7], buck: true, hear: [["cannon", 1.15, 1], ["gallop", 1.4, .6]] },
  galley: { ...L, at: [824, 775, 165, 0], muzzle: [1310, 450], fire: [1306, 116, 716, 599], kick: [-45, 0, -2.5], front: [[643, 636], [690, 668], [760, 682], [824, 686], [890, 682], [960, 668], [1005, 636], [1010, 930], [640, 930]], hear: [["m-kaboom", 1.15, .8], ["glass", 1.65, .5]] },
  organ: { ...R, at: [1023, 915, 160, 0], muzzle: [1020, 500], fire: [265, 2, 1505, 434], kick: [0, 34, 0], notes: true, hear: [["cannon", 1.15, .8], ["cannon", 1.35, .7], ["cannon", 1.6, .8], ["choir", 1.45, .6]] },
  plug: { ...R, at: [1262, 1112, 150, .03], front: [[1050, 975], [1110, 1035], [1220, 1068], [1330, 1056], [1430, 995], [1470, 930], [1560, 1000], [1560, 1330], [980, 1330], [980, 1010]], swirl: true, hear: [["m-flush", .1, .8]] },
  leaks: { ...L, at: [1033, 885, 178, 0], front: [[737, 725], [800, 772], [920, 798], [1033, 805], [1150, 798], [1270, 772], [1329, 725], [1345, 1150], [720, 1150]], fx: "drops", src: [[200, 850], [430, 1130], [860, 1200], [1330, 1260], [1830, 1100], [1740, 1130]], hear: [["splash", 0, .6], ["rain", .1, .4]] },
  parking: { ...R, at: [1013, 612, 150, 0], front: [[849, 478], [900, 518], [1010, 538], [1120, 520], [1178, 470], [1230, 560], [1230, 760], [800, 760], [800, 560]], fx: "bubbles", src: [[330, 640], [860, 900], [1600, 800], [1140, 870], [1800, 900]], hear: [["bubbly", .1, .6], ["bell", .9, .5]] },
  piano: { ...R, at: [1690, 975, 128, .02], front: [[1310, 968], [1450, 985], [1600, 968], [1740, 935], [1850, 890], [1930, 830], [1990, 1120], [1310, 1120]], fx: "embers", src: [[330, 350], [240, 480], [400, 260]], hear: [["splash", 0, .5], ["m-piano", .8, .5]] },
};
/** What they say, two each: 62 letters at most, so it fits the sail. */
export const SAID = {
  dregs: {
    recoil: ["Who put the ship on the end of my cannon?", "We’re flying! Best shot I ever had. Of either kind."],
    rodeo: ["Whoa there! I paid for a slow one.", "It’s fine. I’ve ridden worse home from the pub."],
    galley: ["There goes dinner. Did anybody save the rum?", "I’ll miss that sink. I never used it, but still."],
    organ: ["I only know one tune. It’s this one.", "Any requests? I can’t hear you. I can’t hear anything."],
    plug: ["Funny thing. I pulled a chain and the sea went.", "I dropped a bottle down there. I’m going after it."],
    leaks: ["All this water and not a drop of rum.", "I plugged the holes. Then I needed the corks."],
    parking: ["I can’t have parked it. I can’t even stand.", "Officer crab, I’ve only had the nine."],
    piano: ["I left the crew. The piano never complains.", "Nobody here can play. I just like leaning on it."] },
  wigglesworth: {
    recoil: ["I say. Was the ship meant to come too?", "One size smaller next time, there’s a good chap."],
    rodeo: ["One does usually prefer a pony.", "Tally ho! And whoa! Mostly whoa!"],
    galley: ["Good heavens. Not the good teapot!", "Dinner is served. Over there."],
    organ: ["And now, a little something for the neighbours.", "All rise for the national anthem. And duck."],
    plug: ["I did ask for a bath. This is rather a lot.", "Would somebody kindly put the plug back?"],
    leaks: ["Do knock before you come through the wall.", "It is only a drip. Several hundred drips."],
    parking: ["A ticket? My good crab, do you know who I am?", "We are not sunk. We are parked."],
    piano: ["I saved the essentials. The crew can swim.", "Women and chandeliers first!"] },
  gouda: {
    recoil: ["Big gun, small boat. It was a package deal.", "It was half price. Now I see why."],
    rodeo: ["One ride, one euro. No, I do not pay. You pay.", "Slow down! These wheels are rented!"],
    galley: ["We ran out of cannonballs. I want those pans back.", "That was three days of leftovers!"],
    organ: ["Twelve cannons, one match. That is good value.", "The concert is free. The earplugs are two euros."],
    plug: ["All that water, gone. And I am on a meter!", "In my country we keep the sea OUT."],
    leaks: ["I plugged it with cheese. It had its own holes.", "Free bath! Somebody pass the soap."],
    parking: ["How much an hour? I will sink somewhere else.", "I do not pay for parking. I came by accident."],
    piano: ["The lifeboat was free. So I filled it.", "I will sell the piano. Who is swimming past?"] },
  baguette: {
    recoil: ["Naturally the ship took off. It was carrying me.", "Higher! The light is better up here."],
    rodeo: ["Did you get my good side? Both are good.", "Even the cannon is excited to be under me."],
    galley: ["Adieu, sweet cake. You died beautifully.", "Never the croissants. Fire the vegetables."],
    organ: ["They are not screaming. They are singing along.", "I wrote it myself. It is called Me."],
    plug: ["The sea has left. It could not compete with me.", "Careful with the duck. It looks like my mother."],
    leaks: ["Even my walls are crying for me.", "This is not a leak. It is a water feature."],
    parking: ["The ticket has my name on it? I shall frame it.", "Everybody stops to look at me. Even crabs."],
    piano: ["I saved the mirror first. Then the other mirror.", "I left the crew behind. They clashed with the chair."] },
  buck: {
    recoil: ["The ship was extra. I only bought the gun.", "Now THAT is a starter cannon."],
    rodeo: ["Eight seconds! Do I get a belt buckle?", "I’ve had trucks that did this."],
    galley: ["Delivery! Thirty minutes or it’s still coming!", "Who fires a salad? Load the ribs!"],
    organ: ["Finally, some church music I like.", "Turn it up! I can still hear my own thoughts."],
    plug: ["That’s a big tub. In Texas it’s a sink.", "Somebody drained my ocean. I want a refund."],
    leaks: ["Indoor pool! That’ll add to the value.", "Hand me the duct tape. All of it."],
    parking: ["You can’t clamp me. I’ve got a monster boat.", "Do they do drive-through down here?"],
    piano: ["Where’s the grill? Go back for the grill!", "It’s not overloaded. It’s fully equipped."] },
  churro: {
    recoil: ["Put me down gently. I was asleep.", "Who set the alarm to cannon?"],
    rodeo: ["I asked for a rocking chair.", "Very bumpy. I give this bed one star."],
    galley: ["Was that lunch? I was saving that for after my nap.", "Fine. I will dream about the chicken."],
    organ: ["It is a lullaby. It goes boom.", "I play with my eyes closed. And my ears."],
    plug: ["Round and round. Very relaxing. Good night.", "Turn off the tap. It is keeping me awake."],
    leaks: ["Somebody turn off the wall. I am in the bath.", "Close the window. The fish are letting a draught in."],
    parking: ["Perfect. I will stay here until Monday.", "Shh. The clamp means nobody can move me."],
    piano: ["I saved the armchair. My work here is done.", "Play something slow. I am nearly asleep."] },
  olga: {
    recoil: ["BIGGER! WE DID NOT EVEN REACH THE MOON!", "THE SHIP IS SCARED OF ITS OWN GUN. GOOD."],
    rodeo: ["SIT! STAY! BAD CANNON!", "I RODE A BEAR TO SCHOOL. THIS IS EASY."],
    galley: ["EAT THIS! NO, REALLY. IT IS CHICKEN.", "I THREW THE SINK. IT WAS LOOKING AT ME."],
    organ: ["THIS IS THE QUIET PART.", "MY MOTHER SANG LIKE THIS. WE LOST THE ROOF."],
    plug: ["WHO DRANK THE SEA? I WAS NOT FINISHED!", "COME BACK HERE, OCEAN! FIGHT ME!"],
    leaks: ["I WILL PUNCH THE WATER UNTIL IT LEAVES.", "THE BATH IS IN THE BATH. VERY FANCY."],
    parking: ["THE CRAB SAID MOVE. I SAID MAKE ME.", "I ATE THE TICKET. AND THE METER."],
    piano: ["I DID NOT SAVE THE PIANO. I STOLE IT.", "THE CHAIR ROWS. I SHOUT."] },
  fondue: {
    recoil: ["The recoil was four metres. I had said three.", "Please return the ship to its marked position."],
    rodeo: ["This cannon has not read the safety card.", "One hand up. It is in the rules."],
    galley: ["Dinner leaves at seven. It is now seven.", "Forks to the left. Cake to the enemy."],
    organ: ["Pipe six was flat. We will do it again.", "Boom on the one. Bang on the three."],
    plug: ["The drain is excellent. No hairs at all.", "Clockwise. Good. At least somebody is following rules."],
    leaks: ["Nine holes. I have numbered them.", "Water belongs in the glass. Not in the clock."],
    parking: ["Two minutes over. The crab is right.", "Parked between the lines. It is my best sinking."],
    piano: ["Suitcases in order of size. Then we may panic.", "One bag each. This is one very large bag."] },
};
