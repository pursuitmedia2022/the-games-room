// The winner's posters: stills or a film. node tools/chess/bar/posterfilm.cjs <url> <folder> <still|film> [ids] [w|b] [WxH]
const { chromium } = require("playwright");
(async () => {
  const [url, out, mode, ids = "king,rings,queen,squares", side = "w", size = "1600x900"] = process.argv.slice(2), [w, h] = size.split("x").map(Number), b = await chromium.launch();
  const names = { king: "MC Nana", rings: "Chum", queen: "Prince Ribbit", squares: "Madame Fortuna" };
  await Promise.all(ids.split(",").map(async (id) => {
    const p = await b.newPage({ viewport: { width: w, height: h } }); p.on("pageerror", (e) => console.log(e.message)); await p.goto(`${url}/?nobrief&nowelcome#/`); await p.waitForTimeout(700);
    await p.evaluate(async ([id, side, name]) => { const m = await import("/js/lib/barposters.js"); await m.fetchPoster(id, side); const s = m.buildPoster(id, side, name); s.act.innerHTML = '<div class="btn-row"><button class="btn">Final scores</button></div>'; document.body.append(s.el); s.fit(); await document.fonts.load('50px Federo'); await document.fonts.load('30px "Josefin Sans"'); s.fit(); window.A = s.run().concat(s.el.getAnimations({ subtree: true })); A.forEach((a) => a.pause()); await Promise.all([...s.el.querySelectorAll("img")].map((i) => i.decode())); }, [id, side, names[id]]);
    const at = (t) => p.evaluate((t) => A.forEach((a) => { a.currentTime = t; }), t);
    if (mode === "film") for (let i = 0; i < 150; i++) { await at(i * 40); await p.screenshot({ path: `${out}/${id}-${String(i).padStart(3, "0")}.jpg`, type: "jpeg", quality: 92 }); }
    else for (const t of [900, 1700, 5500]) { await at(t); await p.screenshot({ path: `${out}/${id}-${side}-${t}.jpg`, type: "jpeg", quality: 88 }); }
  }));
  await b.close();
})();
