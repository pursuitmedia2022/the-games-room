// Stills of the scenes when a piece is taken, and of the board turning. node tools/chess/bar/film.cjs <url> <folder> ["Pq P2:q r3:N"]
const { chromium } = require("playwright");
(async () => {
  const [url, out] = process.argv.slice(2), b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 }); p.on("pageerror", (e) => console.log(e.message)); await p.goto(`${url}/?nobrief&nowelcome#/`); await p.waitForTimeout(800);
  const only = process.argv[4], times = { P: [600, 1000, 1500, 1900, 2350, 2900], R: [600, 900, 1300, 1790, 2100, 2800], N: [500, 890, 1000, 1200, 1700, 2500], B: [600, 930, 1300, 1600, 1900, 2700], Q: [500, 760, 1180, 1700, 2480, 3200], K: [600, 1000, 1080, 1500, 1900, 2500] };
  for (const w of (only || "Pq rB Nq bR Qn kP pN Rp nK Bn qK Kr").split(" ")) {
    const by = w[0], vic = w.at(-1), id = w.includes(":") ? w.split(":")[0].toUpperCase() : by.toUpperCase();
    await p.evaluate(async ([by, vic, id]) => { document.querySelectorAll(".cl").forEach((e) => e.remove()); const m = await import("/js/lib/barclash.js"); const s = m.buildClash(by, vic, id); document.body.append(s.el); s.el.style.background = "#123"; s.el.firstChild.style.transform = "none"; window.A = s.run(); A.forEach((a) => a.pause()); await Promise.all([...s.el.querySelectorAll("img")].map((i) => i.decode())); }, [by, vic, id]); await p.waitForTimeout(250);
    for (const t of times[id] || [500, 900, 1150, 1500, 2100, 2800]) { await p.evaluate((t) => A.forEach((a) => { a.currentTime = t; }), t); await p.screenshot({ path: `${out}/c-${id}${vic}-${t}.jpg`, quality: 80, type: "jpeg" }); }
  }
  if (only) return b.close();
  await p.evaluate(async () => { document.querySelectorAll(".cl").forEach((e) => e.remove()); document.documentElement.classList.add("x"); const { barBoard } = await import("/js/lib/barboard.js"), { startPos } = await import("/js/games/table/chess.js"); document.body.dataset.felt = "lk-feast"; document.body.className = "ingame"; const el = document.createElement("div"); for (const c of document.body.children) if (!/LINK|STYLE/.test(c.tagName)) c.style.display = "none"; document.body.append(el); const pl = (name) => ({ name, icon: "ribbit", color: "#c33" }); window.B = barBoard(el, { w: pl("Ann"), b: pl("Maximilian Longname") }); B.setPieces(startPos().b); B.seats("b", { w: [..."qrrbbnnppppppp"], b: [..."PPN"] }); B.say("Your move, Maximilian Longname", "Look at your phone"); });
  await p.waitForTimeout(700); p.evaluate(() => { B.face("b"); }); for (let i = 0; i < 9; i++) { await p.waitForTimeout(130); await p.screenshot({ path: `${out}/t-${i}.png` }); } await p.waitForTimeout(1200); await p.screenshot({ path: `${out}/t-end.png` });
  await b.close();
})();
