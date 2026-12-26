// Wordsmith's end-of-game set: the oak rack for the TV (lib/endpage.js puts the letters on it), and the two pictures for the phones: WIN and OOPS. usage: node ends.cjs <site url>
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), out = path.join(__dirname, "../../site/brand/ends/");
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); await p.goto(process.argv[2] + "/play.html");
  const pics = await p.evaluate(async () => {
    const { skinOf, VAL } = await import("/js/lib/wordsmith.js"), pic = (n) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = `/brand/wordsmith/film/${n}.webp`; }), rack = await pic("rack"), K = 1.8; await document.fonts.load("800 90px 'Open Sans'");
    const make = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w * K; c.height = h * K; const x = c.getContext("2d"); x.scale(K, K); fn(x); return c.toDataURL("image/webp", .9); }, res = { rack: make(760, 37, (x) => x.drawImage(rack, 0, 0, 760, 37)) };
    for (const [n, word, gold] of [["w", "WIN", true], ["l", "OOPS", false]]) { const sk = await Promise.all([...word].map((l) => pic("tile-" + (gold ? "gold" : skinOf(l))))); res[n] = make(420, 150, (x) => { const s = gold ? 118 : 98; [...word].forEach((l, i) => { const g = 210 + (i - word.length / 2) * s * 1.03, y = 118 - s; x.drawImage(sk[i], g, y, s, s * 1.01); x.fillStyle = gold ? "#5a3200" : skinOf(l) === "cream" ? "#3b2430" : "#fff"; x.textAlign = "center"; x.textBaseline = "alphabetic"; x.font = `800 ${s * .6}px "Open Sans"`; x.fillText(l, g + s * .47, y + s * .73); x.font = `800 ${s * .19}px "Open Sans"`; x.fillText(VAL[l], g + s * .82, y + s * .88); }); x.drawImage(rack, 0, 114, 420, 34); }); }
    return res;
  });
  for (const [n, d] of Object.entries(pics)) fs.writeFileSync(`${out}wordsmith-${n}.webp`, Buffer.from(d.split(",")[1], "base64")); await b.close();
})();
