// Films the capture scenes frame by frame: node film.cjs <url of the site> <out folder> [every nth ms] [scenes, e.g. N:p:cup,q:N:lens]. Writes frames and cues.json.
const { chromium } = require("playwright"), fs = require("fs");
const [url, out, step = "33.3333", list = "N:p:cup,r:B:lens,Q:n:goose"] = process.argv.slice(2);
(async () => {
  fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch(), scenes = list.split(",").map((s) => s.split(":")), cues = [];
  await Promise.all(scenes.map(async ([by, vic, end], n) => {
    const p = await b.newPage({ viewport: { width: 1600, height: 900 } }); await p.goto(`${url}/?nowelcome`); await p.waitForTimeout(1500);
    const s = await p.evaluate(async ([by, vic, end]) => { const m = await import("/js/lib/feastclash.js"); await m.clashReady(); const s = m.buildClash(by, vic, end); document.body.append(s.el); s.fit(); await document.fonts.load('92px "Pirata One"');
      await Promise.all([...s.el.querySelectorAll("img")].map((i) => i.decode())); window.anims = s.run(); s.el.querySelectorAll(".cl-fire").forEach((e) => anims.push(...e.getAnimations())); anims.forEach((a) => a.pause()); return { ms: s.ms, cues: s.cues }; }, [by, vic, end]);
    cues[n] = s; let k = 0;
    for (let t = 0; t < s.ms; t += +step) { await p.evaluate((t) => anims.forEach((a) => { a.currentTime = t; }), t); await p.screenshot({ path: `${out}/${n}-${String(k++).padStart(3, "0")}.jpg`, type: "jpeg", quality: 93 }); }
  }));
  fs.writeFileSync(`${out}/cues.json`, JSON.stringify(cues)); await b.close();
})();
