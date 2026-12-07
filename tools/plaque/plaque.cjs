const { chromium } = require('playwright');
const DSF = +(process.env.DSF || 1);
const CODE = 'RVKT', URL = 'https://www.thegamesroom.online/play?code=' + CODE;
const W = 340, H = 220, G = '#dcbd7a';
const SUITS = { s: 'M50 8C38 30 14 42 14 62c0 13 11 21 22 21 6 0 10-2 12-5-1 7-4 12-9 16h22c-5-4-8-9-9-16 2 3 6 5 12 5 11 0 22-8 22-21C86 42 62 30 50 8z',
  h: 'M50 88C30 70 10 56 10 34 10 20 21 10 33 10c8 0 14 4 17 10 3-6 9-10 17-10 12 0 23 10 23 24 0 22-20 36-40 54z',
  d: 'M50 6L84 50 50 94 16 50z',
  c: 'M50 8a17 17 0 0 0-16 23 17 17 0 1 0 7 30c-1 9-4 16-9 22h36c-5-6-8-13-9-22a17 17 0 1 0 7-30A17 17 0 0 0 50 8z' };
const suit = (k, x, y, s, c) => `<path d="${SUITS[k]}" fill="${c}" transform="translate(${x - s / 2} ${y - s / 2}) scale(${s / 100})"/>`;
const die = (x, y, s, c, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="${-s / 2}" y="${-s / 2}" width="${s}" height="${s}" rx="${s * .2}" fill="none" stroke="${c}" stroke-width="${s * .1}"/><circle cx="${-s * .2}" cy="${-s * .2}" r="${s * .08}" fill="${c}"/><circle cx="0" cy="0" r="${s * .08}" fill="${c}"/><circle cx="${s * .2}" cy="${s * .2}" r="${s * .08}" fill="${c}"/></g>`;
const edge = (body, dark) => `<rect x="2" y="9" width="${W - 4}" height="${H - 4}" rx="20" fill="${dark}"/><rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="20" fill="${body}"/>`;
// Art deco plaque (gold line work)
function deco(body, dark, inner) {
  const L = (d, w = 1.6, o = 1) => `<path d="${d}" fill="none" stroke="${G}" stroke-width="${w}" opacity="${o}"/>`;
  let s = edge(body, dark);
  s += `<rect x="12" y="12" width="${W - 24}" height="${H - 24}" rx="12" fill="none" stroke="${G}" stroke-width="2"/><rect x="18" y="18" width="${W - 36}" height="${H - 36}" rx="8" fill="none" stroke="${G}" stroke-width="1"/>`;
  s += L(`M18 18L120 ${H / 2}L18 ${H - 18}M${W - 18} 18L${W - 120} ${H / 2}L${W - 18} ${H - 18}`, 1.6);
  s += L(`M60 18L${W / 2} 70L${W - 60} 18M60 ${H - 18}L${W / 2} ${H - 70}L${W - 60} ${H - 18}`, 1.6);
  for (let i = 0; i < 5; i++) { const k = i * 7; s += L(`M${70 - k} ${H / 2}L${110 - k * .3} ${60 - k}H${W - 110 + k * .3}L${W - 70 + k} ${H / 2}L${W - 110 + k * .3} ${H - 60 + k}H${110 - k * .3}Z`, .9, .75); }
  return s + inner;
}
// Classic edge-spot plaque (inlay spots, dice + suits, dashed panel)
function spots(body, dark, spot, inner) {
  let s = edge(body, dark);
  const sp = [];
  for (let i = 0; i < 6; i++) sp.push([40 + i * 52, 2, 22, 14], [40 + i * 52, H - 16, 22, 14]);
  for (let i = 0; i < 3; i++) sp.push([2, 46 + i * 56, 14, 22], [W - 16, 46 + i * 56, 14, 22]);
  s += sp.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${spot}"/>`).join('');
  s += suit('c', 30, 30, 22, spot) + suit('s', W - 30, 30, 22, spot) + suit('h', W - 30, H - 30, 22, spot) + suit('d', 30, H - 30, 22, spot);
  [[66 + 26, 30], [W / 2 + 26, 30], [92, H - 30], [W / 2 + 26, H - 30]].forEach(([x, y], i) => s += die(x, y, 17, spot, i * 20 - 10));
  s += `<rect x="44" y="48" width="${W - 88}" height="${H - 96}" rx="10" fill="none" stroke="${spot}" stroke-width="3" stroke-dasharray="14 9"/>`;
  return s + inner;
}
const QRPANEL = (q, col, sub) => `<rect x="${W / 2 - 134}" y="${H / 2 - 64}" width="128" height="128" rx="6" fill="#fff"/><g transform="translate(${W / 2 - 128} ${H / 2 - 58}) scale(${116 / q.n})"><path d="${q.d}" fill="#111"/></g>
 <text x="${W / 2 + 66}" y="${H / 2 - 24}" text-anchor="middle" font-family="Open Sans" font-weight="700" font-size="11" letter-spacing="3" fill="${sub}">SCAN TO JOIN</text>
 <text x="${W / 2 + 66}" y="${H / 2 + 16}" text-anchor="middle" font-family="Open Sans" font-weight="800" font-size="33" letter-spacing="3" fill="${col}">${CODE}</text>
 <text x="${W / 2 + 66}" y="${H / 2 + 42}" text-anchor="middle" font-family="Open Sans" font-weight="600" font-size="9.5" fill="${sub}">thegamesroom.online/play</text>`;
const VALUE = (t, col, font = 'Open Sans', fw = 800, fs = 30, ls = 3) => `<text x="${W / 2}" y="${H / 2 + fs * .36}" text-anchor="middle" font-family="${font}" font-weight="${fw}" font-size="${fs}" letter-spacing="${ls}" fill="${col}">${t}</text>`;
const decoPanel = (w, h) => `<rect x="${W / 2 - w / 2}" y="${H / 2 - h / 2}" width="${w}" height="${h}" fill="#15161c" stroke="${G}" stroke-width="2"/>`;
const C = {
  // [plaque fn(q) -> svg, left, top, rot] (screen coords, 1600x900)
  A: { under: () => deco('#b3202c', '#7a141c', `<rect x="${W / 2 - 92}" y="${H / 2 - 24}" width="184" height="48" fill="#b3202c" stroke="${G}" stroke-width="2"/>` + VALUE('5,000', G, 'Open Sans', 800, 28, 4)),
       top: (q) => deco('#15161c', '#050506', `<rect x="${W / 2 - 140}" y="${H / 2 - 72}" width="280" height="144" rx="4" fill="#15161c" stroke="${G}" stroke-width="2"/>` + QRPANEL(q, '#f0d58a', G)) },
  B: { under: () => spots('#c8102e', '#86091d', '#f7f3ea', VALUE('100,000', '#e2c07f', 'Marcellus', 400, 40, 1)),
       top: (q) => spots('#121212', '#000', '#dcbd7a', `<rect x="${W / 2 - 140}" y="${H / 2 - 72}" width="280" height="144" rx="8" fill="#121212"/>` + QRPANEL(q, '#f0d58a', '#dcbd7a')) },
};

const PEOPLE = ['Kevin','Sarah','Tom','Mia','Josh','Ella'];
async function centre(p, v, q, n) {
  const k = n === 'home' ? 4 : 6;
  const mk = (svg, w) => `<svg viewBox="0 0 ${W} ${H + 8}" width="${w}" height="${(H + 8) * w / W}" style="overflow:visible">${svg}</svg>`;
  await p.evaluate(async ({ top, under, k, people }) => {
    document.querySelectorAll('.plq2,#plq2css,.plq2chip').forEach(e => e.remove());
    const s = document.createElement('style'); s.id = 'plq2css';
    s.textContent = `.plq2{position:fixed;z-index:50;pointer-events:none;filter:drop-shadow(0 10px 12px rgba(0,0,0,.5))}
      .felt-deco .pc-row{align-items:flex-end;bottom:2.4vh} body:not(.hubpage) .table-home{--cw:min(12.64vw,22.42vh)} @media (min-width:761px){body:not(.hubpage) .table-home .deal{padding-top:58px}} body:not(.hubpage) .table-home .tcap{margin-top:2.6vh}.felt-deco .pc-row .gap{flex:none;width:300px}`;
    document.head.append(s);
    const { party } = await import('/js/lib/party.js');
    const r = new EventTarget(); r.code = 'RVKT';
    r.roster = people.slice(0, k).map((name, i) => ({ pid: 'p' + i, name, slot: i, online: true, icon: ['crown','rocket','cat','star','ghost','robot'][i] }));
    r.to = () => {}; r.close = () => {};
    party.room = r; window.dispatchEvent(new Event('party:change')); r.dispatchEvent(new Event('roster'));
    await new Promise(res => setTimeout(res, 900));
    const row = document.querySelector('.felt-deco .pc-row');
    const chips = [...row.querySelectorAll('.pkc')];
    chips.forEach(c => c.classList.remove('drop'));
    const half = Math.ceil(chips.length / 2), cw = window.innerWidth * .083;
    chips.forEach((c, i) => { const right = i >= half, j = right ? i - half : half - 1 - i;
      const x = right ? 800 + 250 + j * (cw + 14) : 800 - 200 - cw - j * (cw + 14);
      Object.assign(c.style, { position: 'fixed', left: x + 'px', bottom: (18 + (j % 2) * 10) + 'px' }); });
    // table chips along the bottom edge pushed further into the corners
    document.querySelectorAll('.felt-deco .pchip').forEach(c => { const r = c.getBoundingClientRect(); if (r.top > 700) { const l = parseFloat(c.style.left); c.style.left = (r.left < 800 ? l - 5 : l + 5) + 'vw'; c.style.top = (parseFloat(c.style.top) + 2) + 'vh'; } });
    const u = document.createElement('div'); u.className = 'plq2'; u.innerHTML = under; document.body.append(u);
    const uw = u.getBoundingClientRect().width;
    Object.assign(u.style, { left: (800 - uw / 2 + 70) + 'px', bottom: '-62px', transform: 'rotate(9deg)' });
    const d = document.createElement('div'); d.className = 'plq2'; d.innerHTML = top; document.body.append(d);
    const w = d.getBoundingClientRect().width;
    Object.assign(d.style, { left: (800 - w / 2) + 'px', bottom: '10px', transform: 'rotate(-2deg)' });
  }, { top: mk(C[v].top(q), 266), under: mk(C[v].under(), 266), k, people: PEOPLE });
  await p.waitForTimeout(500);
  await p.screenshot({ path: `/tmp/plq/out/centre-${v}-${n}.png` });
}
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: DSF });
  for (const [n, h] of [['home', ''], ['casino', '#/hub/casino']]) {
    await p.goto('http://localhost:8765/?tv=1&nowelcome' + h); await p.waitForTimeout(4500);
    await p.addScriptTag({ url: '/vendor/qrcode.js' });
    const q = await p.evaluate((url) => { const qr = qrcode(0, 'M'); qr.addData(url); qr.make(); const n = qr.getModuleCount(); let d = '';
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`; return { n, d }; }, URL);
    for (const v of (process.env.V || 'AB').split('')) { if (process.env.MODE === 'centre') { await centre(p, v, q, n); continue; }
      const mk = (svg) => `<svg viewBox="0 0 ${W} ${H + 8}" width="${W}" height="${H + 8}" style="overflow:visible">${svg}</svg>`;
      await p.evaluate(({ under, top }) => {
        document.querySelectorAll('.plq2,#plq2css').forEach(e => e.remove());
        const s = document.createElement('style'); s.id = 'plq2css';
        s.textContent = `.plq2{position:fixed;z-index:50;pointer-events:none;filter:drop-shadow(0 10px 12px rgba(0,0,0,.5))}`; document.head.append(s);
        const chips = [...document.querySelectorAll('.felt-deco .pchip')];
        // keep the table's own bottom-right chips but only one of them, same size as the rest
        chips.forEach(c => { const r = c.getBoundingClientRect(); if (r.left > 1150 && r.top > 650) c.style.visibility = 'hidden'; });
        const add = (html, x, y, rot) => { const d = document.createElement('div'); d.className = 'plq2'; d.innerHTML = html; Object.assign(d.style, { left: x + 'px', top: y + 'px', transform: `rotate(${rot}deg)` }); document.body.append(d); };
        add(under, 1330, 600, 14);
        add(top, 1218, 668, -5);
        // one table chip, exactly as the table draws them (6.9vw, scale 1.2), tucked against the plaques' left
        const green = chips.find(c => c.getAttribute('style').includes('left:87.19vw')) || chips[12];
        const c = green.cloneNode(true); c.style.visibility = 'visible'; c.style.left = (1140 / 16) + 'vw'; c.style.top = (838 / 9) + 'vh'; c.style.transform = 'rotate(14deg) scale(1.2)';
        c.classList.remove('edge'); c.classList.add('plq2chip'); document.querySelectorAll('.plq2chip').forEach(e => e.remove()); green.parentNode.append(c);
      }, { under: mk(C[v].under()), top: mk(C[v].top(q)) });
      await p.waitForTimeout(400);
      await p.screenshot({ path: `/tmp/plq/out/plaque-${v}-${n}.png` });
    }
  }
  await b.close();
})();
