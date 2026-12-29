// Stills of the scenes when a piece is taken, and of the board turning. node tools/chess/bar/film.cjs <url> <folder>
const { chromium } = require("playwright");
(async () => {
  const [url, out] = process.argv.slice(2), b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: .5 }); p.on("pageerror", (e) => console.log(e.message)); await p.goto(`${url}/?nobrief&nowelcome#/`); await p.waitForTimeout(800);
  for (const [by, vic, end] of [["N", "q", "glass"], ["q", "R", "lens"], ["R", "b", "cubes"], ["k", "P", "glass"]]) {
    await p.evaluate(async ([by, vic, end]) => { document.querySelectorAll(".cl").forEach((e) => e.remove()); const m = await import("/js/lib/barclash.js"); await m.fetchPics(["scene"]); const s = m.buildClash(by, vic, end); document.body.append(s.el); s.fit(); window.A = s.run(); A.forEach((a) => a.pause()); }, [by, vic, end]); await p.waitForTimeout(250);
    for (const t of [1000, 1240, 1500, 1900, 2150, 2600]) { await p.evaluate((t) => A.forEach((a) => { a.currentTime = t; }), t); await p.screenshot({ path: `${out}/c-${by}${vic}-${t}.png` }); }
  }
  await p.evaluate(async () => { document.querySelectorAll(".cl").forEach((e) => e.remove()); document.documentElement.classList.add("x"); const { barBoard } = await import("/js/lib/barboard.js"), { startPos } = await import("/js/games/table/chess.js"); document.body.dataset.felt = "lk-feast"; document.body.className = "ingame"; const el = document.createElement("div"); for (const c of document.body.children) if (!/LINK|STYLE/.test(c.tagName)) c.style.display = "none"; document.body.append(el); const pl = (name) => ({ name, icon: "ribbit", color: "#c33" }); window.B = barBoard(el, { w: pl("Ann"), b: pl("Maximilian Longname") }); B.setPieces(startPos().b); B.seats("b", { w: [..."qrrbbnnppppppp"], b: [..."PPN"] }); B.say("Your move, Maximilian Longname", "Look at your phone"); });
  await p.waitForTimeout(700); p.evaluate(() => { B.face("b"); }); for (let i = 0; i < 9; i++) { await p.waitForTimeout(130); await p.screenshot({ path: `${out}/t-${i}.png` }); } await p.waitForTimeout(1200); await p.screenshot({ path: `${out}/t-end.png` });
  await b.close();
})();
