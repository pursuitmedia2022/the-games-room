// Records the app's current Web Audio sounds to WAV, so they can be compared with new ones.
// Usage: (cd site && python3 -m http.server 8790) & node tools/sounds/render-now.cjs <outdir>
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const out = process.argv[2], base = "http://127.0.0.1:8790";
// name, module, code run with the module as m, seconds
const JOBS = [
  ...["marquee", "jackpot", "register", "fireworks", "bulbboard", "balloons", "streamers", "neon", "superstar", "applause"].map((v) => ["right-" + v, "fx.js", `m.fx.right({variant:"${v}"})`, 4]),
  ...["buzzer", "trombone", "foghorn", "glass", "trapdoor", "lightsout", "klaxon", "splat", "boing", "waxseal", "houselights", "filmburn"].map((v) => ["wrong-" + v, "fx.js", `m.fx.wrong({variant:"${v}"})`, 4]),
  ["finale", "fx.js", "m.fx.finale()", 6],
  ["card-hover", "ambience.js", `m.cardFlick("hover")`, 0.5], ["card-click", "ambience.js", `m.cardFlick("click")`, 0.5], ["card-snap", "ambience.js", "m.cardSnap()", 0.5],
  ...["tick", "tap", "thunk", "whoosh", "buzz", "good", "bad"].map((k) => ["phone-" + k, "../phone/kit.js", `m.feel.${k}()`, 0.8]),
];
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  const grab = async (name, mod, code, len) => {
    await p.goto(base + "/audio/", { waitUntil: "load" }); // a bare page on the same origin
    const b64 = await p.evaluate(async ({ mod, code, len }) => {
      const off = new OfflineAudioContext(2, Math.ceil(44100 * len), 44100); off.resume = () => Promise.resolve();
      window.AudioContext = window.webkitAudioContext = function () { return off; };
      const m = await import("/js/lib/" + mod);
      if (mod.startsWith("sfx-")) { const s = m.SOUNDS[code], fx = await import("/js/lib/fx.js"), x = fx.audioOut(), g = off.createGain(); g.gain.value = 0.8 * (s.vol || 1); g.connect(x.out); s.play(off, g, 0.03); }
      else new Function("m", code)(m);
      const r = await off.startRendering(), n = r.length, i16 = new Int16Array(n * 2), L = r.getChannelData(0), R = r.getChannelData(1);
      for (let i = 0; i < n; i++) { i16[i * 2] = Math.max(-1, Math.min(1, L[i])) * 32767; i16[i * 2 + 1] = Math.max(-1, Math.min(1, R[i])) * 32767; }
      const u = new Uint8Array(i16.buffer); let s = ""; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s);
    }, { mod, code, len });
    fs.writeFileSync(path.join(out, name + ".s16"), Buffer.from(b64, "base64"));
  };
  const list = [];
  for (const [f, g] of [["sfx-classic.js", ""], ["sfx-insidejob.js", "The Inside Job"], ["sfx-phony.js", "Phony"]]) {
    await p.goto(base + "/audio/");
    const L = await p.evaluate(async (f) => Object.entries((await import("/js/lib/" + f)).SOUNDS).map(([k, s]) => [k, s.game || "", s.label, s.len]), f);
    for (const [k, game, label, len] of L) { list.push({ id: k, game: game || g, label, len, file: `${f.slice(4, -3)}-${k}` }); JOBS.push([`${f.slice(4, -3)}-${k}`, f, k, (len || 2) + 0.4]); }
  }
  fs.writeFileSync(path.join(out, "list.json"), JSON.stringify(list, null, 1));
  for (const j of JOBS) { try { await grab(...j); } catch (e) { console.log("FAIL", j[0], String(e).slice(0, 200)); } }
  console.log(JOBS.length, "sounds"); await b.close();
})();
