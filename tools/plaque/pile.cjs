const { chromium } = require('playwright');
const DSF = +(process.env.DSF || 1);
const CODE = 'RVKT', URL = 'https://www.thegamesroom.online/play?code=' + CODE;
const CSS = `
.pile{position:fixed;right:0;bottom:0;width:540px;height:420px;z-index:50;pointer-events:none;font-family:"Open Sans",sans-serif;text-align:center}
.pile > *{position:absolute}
.pile .pcard{--cw:190px}
.pile .qrbox{background:#fff;display:block}
.pile .qrbox svg{display:block;width:100%;height:100%}
.pile .cp{width:92px;height:92px;filter:drop-shadow(0 5px 4px rgba(0,0,0,.45))}
/* card */
.qcard{width:196px;height:274px;border-radius:13px;padding:4px;background:linear-gradient(135deg,#f4dc93,#b98b35 40%,#f0d58a 60%,#a97a2a);box-shadow:0 12px 22px rgba(0,0,0,.6)}
.qcard .in{position:relative;height:100%;border-radius:10px;background:radial-gradient(ellipse at 50% 30%,#1d1a16,#070707 75%)}
.qcard .ix{position:absolute;font:800 19px/1 "Montserrat","Open Sans";color:#e2c07f}
.qcard .ix span{display:block;font-size:15px;margin-top:2px}
.qcard .ix.tl{left:10px;top:9px}.qcard .ix.br{right:10px;bottom:9px;transform:rotate(180deg)}
.qcard .t{position:absolute;left:0;right:0;top:22px;font:700 10.5px/1 "Open Sans";letter-spacing:.3em;padding-left:.3em;color:#e2c07f}
.qcard .qrbox{position:absolute;left:30px;top:42px;width:128px;height:128px;padding:6px;border-radius:6px}
.qcard .c{position:absolute;left:0;right:0;top:186px;font:800 34px/1 "Open Sans";letter-spacing:.2em;padding-left:.2em;color:#f2d68c}
.qcard .u{position:absolute;left:0;right:0;top:229px;font:400 10px/1 "Open Sans";color:rgba(247,243,234,.6)}
/* brass */
.brass{width:222px;padding:16px 18px 12px;border-radius:9px;background:linear-gradient(135deg,#f3dc95 0%,#c99a3e 28%,#f6e3a6 48%,#b8862f 70%,#e8c977 100%);
 box-shadow:0 12px 22px rgba(0,0,0,.6),inset 0 0 0 2px rgba(255,255,255,.35),inset 0 0 0 5px rgba(120,80,20,.3)}
.brass .scr{position:absolute;width:10px;height:10px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff4c8,#9a6f22 70%);box-shadow:inset 0 0 0 1px rgba(80,50,10,.5)}
.brass .scr:after{content:"";position:absolute;left:1px;right:1px;top:4.5px;height:1px;background:rgba(70,40,5,.7);transform:rotate(35deg)}
.brass .t{font:800 13px/1 "Open Sans";letter-spacing:.26em;padding-left:.26em;color:#3a2608;text-shadow:0 1px 0 rgba(255,240,190,.7);margin-bottom:10px}
.brass .qrbox{width:142px;height:142px;margin:0 auto;padding:6px;border-radius:4px;box-shadow:inset 0 0 0 2px #3a2608}
.brass .u{font:600 10.5px/1.3 "Open Sans";color:#3a2608;margin-top:8px}
.brass .c{font:800 34px/1 "Open Sans";letter-spacing:.2em;padding-left:.2em;color:#2a1a04;margin-top:3px;text-shadow:0 1px 0 rgba(255,240,190,.75)}
/* big chip */
.bchip{width:276px;height:276px;filter:drop-shadow(0 10px 9px rgba(0,0,0,.55))}
.bchip svg.ch{position:absolute;inset:0;width:100%;height:100%}
.bchip .qrbox{position:absolute;left:86px;top:84px;width:104px;height:104px;padding:5px;border-radius:6px}
.bchip .c{position:absolute;left:0;right:0;top:196px;font:800 26px/1 "Open Sans";letter-spacing:.2em;padding-left:.2em;color:#f5d98b}
`;
const chipSvg = `<svg class="ch" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#111"/><circle cx="50" cy="50" r="44.5" fill="none" stroke="#d9b45f" stroke-width="7" stroke-dasharray="12.87 9.97"/><circle cx="50" cy="50" r="38" fill="#0b0b0b" stroke="#d9b45f" stroke-width=".8"/><circle cx="50" cy="50" r="36.4" fill="none" stroke="#d9b45f" stroke-width=".4" stroke-dasharray="1.2 1.2" opacity=".8"/><defs><path id="arc" d="M21 50 A29 29 0 0 1 79 50"/></defs><text font-family="Open Sans" font-weight="800" font-size="5.2" letter-spacing="1.5" fill="#d9b45f"><textPath href="#arc" startOffset="50%" text-anchor="middle">SCAN TO JOIN</textPath></text></svg>`;
// each pile: list of [kind, left, top, rot, extra]; kinds: back, face, chip(colorIndex), hero
const PILES = {
 A: { hero: `<div class="qcard"><div class="in"><div class="ix tl">J<span>♦</span></div><div class="ix br">J<span>♦</span></div><div class="t">SCAN TO JOIN</div><div class="qrbox">QR</div><div class="c">${CODE}</div><div class="u">thegamesroom.online/play</div></div></div>`,
      items: [['back',130,168,-24],['face',378,128,17,{rank:'A',suit:'♠',emblem:'casino'}],['hero',248,130,-5],['chip',178,318,0,13],['chip',452,350,30,10],['chip',500,262,-10,12]] },
 B: { hero: `<div class="brass"><i class="scr" style="left:7px;top:7px"></i><i class="scr" style="right:7px;top:7px"></i><i class="scr" style="left:7px;bottom:7px"></i><i class="scr" style="right:7px;bottom:7px"></i><div class="t">SCAN TO PLAY</div><div class="qrbox">QR</div><div class="u">thegamesroom.online/play</div><div class="c">${CODE}</div></div>`,
      items: [['back',182,150,-20],['back',372,118,13],['hero',262,140,-3],['chip',120,352,0,13],['chip',134,330,40,10],['chip',148,308,-15,11],['chip',470,350,20,12]] },
 C: { hero: `<div class="bchip">${chipSvg}<div class="qrbox">QR</div><div class="c">${CODE}</div></div>`,
      items: [['back',150,172,-30],['face',356,120,14,{rank:'K',suit:'♥',emblem:'party'}],['hero',236,128,0],['chip',470,350,20,10],['chip',176,352,0,12]] },
};
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: DSF });
  for (const [n, h] of [['home',''],['casino','#/hub/casino']]) {
    await p.goto('http://localhost:8765/?tv=1&nowelcome' + h); await p.waitForTimeout(4500);
    await p.addScriptTag({ url: '/vendor/qrcode.js' });
    for (const v of (process.env.V || 'ABC').split('')) {
      await p.evaluate(async ({ css, pile, url }) => {
        const { courtCard } = await import('/js/lib/table.js');
        document.querySelectorAll('.pile,#plqcss').forEach(e => e.remove());
        const s = document.createElement('style'); s.id = 'plqcss'; s.textContent = css; document.head.append(s);
        const chips = [...document.querySelectorAll('.felt-deco .pchip')];
        chips.forEach(c => { const r = c.getBoundingClientRect(); if (r.left > 1150 && r.top > 650) c.style.visibility = 'hidden'; });
        const qr = qrcode(0, 'M'); qr.addData(url); qr.make(); const n = qr.getModuleCount(); let d = '';
        for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
        const svg = `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges"><path d="${d}" fill="#111"/></svg>`;
        const box = document.createElement('div'); box.className = 'pile'; document.body.append(box);
        for (const [k, x, y, rot, ex] of pile.items) {
          let el;
          if (k === 'back') el = courtCard({ href: '#', rank: 'A', suit: '♠', emblem: 'casino', title: '', label: '', down: true, plain: true });
          else if (k === 'face') el = courtCard({ href: '#', title: '', label: '', down: false, ...ex });
          else if (k === 'chip') { el = chips[ex].cloneNode(true); el.removeAttribute('style'); el.setAttribute('class', 'cp'); }
          else { const t = document.createElement('div'); t.innerHTML = pile.hero.replace('QR', svg); el = t.firstElementChild; }
          el.style.position = 'absolute'; el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.transform = `rotate(${rot}deg)`; el.style.visibility = 'visible';
          box.append(el);
        }
      }, { css: CSS, pile: PILES[v], url: URL });
      await p.waitForTimeout(500);
      await p.screenshot({ path: `/tmp/plq/out/pile-${v}-${n}.png` });
    }
  }
  await b.close();
})();
