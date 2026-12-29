// Broadside's fly-bys (Kevin 2026-12-29: "Just use a bunch"): every captain has a ride of their own and comes past with a remark on a sail behind it. Everything is in painting pixels, 2048 x 1360.
// at: the captain, [middle, bottom, radius of the chip, lean]. front: the parts of the painting in front of them. k: how big the painting is on the 1920 x 1080 stage. sx, dy: where it slows down.
// gap: how much further back the sail hangs. flame: it has engines. hear: its sounds. says: 62 letters at most. Drawn by lib/bsride.js, pictures by tools/broadside/upgrade/rides_pack.py.
const low = [[2048, 1360], [0, 1360]];
export const RIDE = {
  dregs: { at: [1570, 590, 205], k: .4, tilt: -.05, sx: 150, hear: [["incoming", 0, .55]], front: [[[0, 400], [1300, 330], [1335, 385], [1390, 435], [1470, 470], [1570, 488], [1690, 492], [1780, 470], [1800, 410], [1850, 390], [2048, 390], ...low]],
    says: ["They said this ship had no brakes. It isn’t even a ship.", "Don’t touch the string! It’s holding me trousers up.", "I’ve been fired before. Never quite this literally."] },
  wigglesworth: { at: [1070, 760, 190], k: .42, tilt: 0, sx: 130, dy: 60, hear: [["banner", 0, .5]], front: [[[0, 560], [735, 555], [800, 585], [930, 618], [1100, 643], [1300, 667], [1490, 692], [2048, 692], ...low]],
    says: ["One lump or two? I meant cannonballs.", "I asked for a military escort. They sent birds.", "Milk first, then war."] },
  gouda: { at: [1395, 985, 172], k: .42, tilt: 0, sx: 210, hear: [["choir", .1, .35], ["banner", 0, .5]], front: [[[0, 860], [1085, 846], [1250, 860], [1450, 850], [1590, 832], [1600, 770], [1640, 740], [2048, 740], ...low]],
    says: ["The Flying Dutchman? That’s me! I got a very cheap ticket.", "The ghosts are extra. I said no, thank you.", "It runs on wind. Wind is free. I checked."] },
  baguette: { at: [1190, 1120, 142], k: .45, tilt: 0, sx: 160, hear: [["banner", 0, .5]], front: [[[0, 985], [740, 985], [800, 1008], [960, 1032], [1200, 1040], [1440, 1032], [1580, 1008], [1650, 985], [2048, 985], ...low], [[855, 760], [905, 760], [930, 1040], [850, 1040]], [[1480, 760], [1520, 760], [1530, 1040], [1480, 1040]]],
    says: ["I am not lost. I am being looked for.", "Do not lean on it. It is very flaky.", "I am not short. I am simply very high up."] },
  buck: { at: [1170, 600, 205], k: .42, tilt: -.04, sx: 140, flame: 1, hear: [["m-rocket", 0, .5]], front: [[[0, 330], [850, 325], [880, 390], [950, 445], [1060, 482], [1200, 490], [1340, 474], [1430, 452], [1500, 240], [1560, 240], [1700, 400], [2048, 400], ...low]],
    says: ["Best barbecue in the whole Navy. Technically a missile!", "Zero to well done in four seconds!", "Who ordered ribs? INCOMING!"] },
  churro: { at: [800, 790, 190, -.22], k: .43, tilt: 0, sx: 120, hear: [["banner", 0, .45], ["foghorn", 4.3, .3]], front: [[[620, 1360], [620, 960], [700, 800], [790, 745], [900, 715], [1000, 655], [2048, 655], [2048, 1360]]],
    says: ["Wake me when I have won.", "Shh. I am leading from the back. Of the bed.", "My doctor said eight hours. He did not say at night."] },
  olga: { at: [1070, 440, 172], k: .43, tilt: -.02, sx: 150, hear: [["splash", 0, .8], ["ripple", .5, .6]], front: [[[0, 240], [800, 235], [840, 285], [920, 318], [1040, 338], [1180, 322], [1280, 290], [1340, 262], [1400, 300], [2048, 300], ...low]],
    says: ["GIDDY UP, GERTRUDE! THE BLUE ONE! THEY’RE ALL BLUE!", "SHE DOESN’T DO REVERSE! WE’LL GO ROUND AGAIN!", "I ASKED FOR A PONY! THIS IS BETTER!"] },
  fondue: { at: [1350, 1182, 112], k: .46, tilt: 0, sx: 330, gap: 95, dy: -60, hear: [["banner", 0, .45], ["bell", .4, .6]], front: [[[960, 1130], [1120, 1150], [1650, 1195], [1665, 1330], [960, 1330]]],
    says: ["It leaves every hour. On the hour. It is Swiss.", "Please keep your cheese inside the ride.", "I am neutral. The bird is not."] },
};
