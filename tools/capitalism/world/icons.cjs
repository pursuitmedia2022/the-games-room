// The gold symbol on each street's big tile, as outlines for stage.py: node icons.cjs <icons.json from luxe.html> <out.json>
// The five streets that already had a symbol in the game (pawnshop, vape, rope, parachute, spire) come from luxe.html?logos.
const { chromium } = require("playwright"), fs = require("fs");
const NEW = {
  loan: `<path d="M-11 6 Q-7 -13 11 -17 Q4 -5 9 6 Z M-18 10 q4.5 -5 9 0 q4.5 5 9 0 q4.5 -5 9 0 q4.5 5 9 0"/>`,
  bin: `<path d="M-13 1 h26 M-10 1 l2 16 h16 l2 -16 M-3.5 5 l.7 8 M3.5 5 l-.7 8 M-1 -3 q-9 -3 -6 -11 q1.5 3 3.5 3 q-2 -5 3.5 -9 q0 5 4 7.5 q4 5 -1 9.500 z"/>`,
  toast: `<path d="M-12 16 h24 v-16 q6 -2 4 -8 q-3 -7 -16 -7 q-13 0 -16 7 q-2 6 4 8 z"/><circle cx="0" cy="4" r="7"/><circle cx="0" cy="5" r="2.500"/>`,
  mews: `<path d="M-13 -3 h22 v8 q0 9 -9 9 h-4 q-9 0 -9 -9 z M9 0 h3 q5 0 5 4 q0 5 -8 5 M-7 -8 q-3 -3.500 0 -7 M-1 -8 q-3 -3.500 0 -7 M5 -8 q-3 -3.500 0 -7 M-15 17 h26"/>`,
  hang: `<path d="M-14 -13 h28 l-14 16 z M0 3 v13 M-8 16 h16 M4 -4 l8 -14"/><circle cx="3" cy="-7" r="2.800"/>`,
  shame: `<path d="M-17 13 q-1 -5 5 -6 q8 -2 13 -9 q5 -8 11 -13 q5 7 3 14 l-1 14 h-3 l-1 -11 q-4 2 -7 6 q-4 5 -10 5 z"/>`,
  insider: `<path d="M-16 -15 v31 h32 M-11 9 l7 -8 l6 5 l12 -16 M6 -11 h8.500 v8.500"/>`,
  bonus: `<path d="M-9 -16 h18 v9 q0 10 -9 10 q-9 0 -9 -10 z M-9 -13 h-6 q0 10 8 10 M9 -13 h6 q0 10 -8 10 M0 3 v7 M-6 10 h12 v6 h-12 z M-10 16 h20"/>`,
  trust: `<path d="M-15 -3 h25 q0 12 -12.500 12 q-12.500 0 -12.500 -12 M-2.500 -3 v-13 q-12.500 0 -12.500 13 M10 -3 l3 -8 h5"/><circle cx="-9" cy="13.500" r="3.500"/><circle cx="4" cy="13.500" r="3.500"/>`,
  polo: `<path d="M-11 15 L11 -11 M11 15 L-11 -11 M6 -16 l10 9 M-6 -16 l-10 9"/><circle cx="0" cy="13" r="3.500"/>`,
  nep: `<path d="M-15 8 L-17 -9 L-7.500 0 L0 -14 L7.500 0 L17 -9 L15 8 Z M-15 13.500 h30"/>`,
  loop: `<path d="M0 -8.500 V16 M-7 -4 h14 M-15 3 q1 13 15 13 q14 0 15 -13 M-18 6 l3 -4 l4 3 M18 6 l-3 -4 l-4 3"/><circle cx="0" cy="-12.500" r="4"/>`,
  ivory: `<path d="M-12 16 h24 M-8 16 v-19 M8 16 v-19 M-11 -3 h22 v-11 h-5 v4 h-3.500 v-4 h-5 v4 h-3.500 v-4 h-5 z M-3 16 v-6 q0 -4 3 -4 q3 0 3 4 v6"/>`,
};
const OLD = { pawn: 1, haven: 9, hall: 16, audit: 25, chute: 20, scandal: 2, tip: 11, tax: 7, divorce: 29, smoke: 5, pharma: 13, oil: 21, tech: 27, vape: 6, rope: 14, ego: 31, payday: 0 };
(async () => {
  const src = JSON.parse(fs.readFileSync(process.argv[2])).icons, out = {};
  for (const [k, i] of Object.entries(OLD)) out[k] = src.filter((o) => o.i === i);
  const b = await chromium.launch(), p = await b.newPage();
  await p.setContent("<svg xmlns='http://www.w3.org/2000/svg'><g></g></svg>");
  Object.assign(out, await p.evaluate((NEW) => Object.fromEntries(Object.entries(NEW).map(([k, svg]) => {
    const g = document.querySelector("g"); g.innerHTML = svg; const list = [];
    for (const e of g.children) {
      const L = e.getTotalLength(), n = Math.ceil(L / .7), runs = [[]]; let last = null;
      for (let j = 0; j <= n; j++) { const q = e.getPointAtLength(L * j / n); if (last && Math.hypot(q.x - last.x, q.y - last.y) > L / n * 1.8 + .3) runs.push([]); runs[runs.length - 1].push([+q.x.toFixed(2), +q.y.toFixed(2)]); last = q; }
      list.push(...runs.filter((r) => r.length > 1).map((pts) => ({ w: 1.9, pts })));
    }
    return [k, list];
  })), NEW));
  fs.writeFileSync(process.argv[3], JSON.stringify(out)); await b.close(); console.log(Object.entries(out).map(([k, v]) => k + v.length).join(" "));
})();
