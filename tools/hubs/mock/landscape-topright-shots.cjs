// Mock shots of the landscape logo in a game page. variant L = replaces the top-left wordmark; A/B = top right. NORIM=1 drops the gold box. Serve site/ on :8765.
const { chromium, devices } = require('playwright'); const fs = require('fs');
let svg = fs.readFileSync('/home/user/the-games-room/site/brand/games-room-landscape.svg','utf8').replace(/<\?xml[^>]*>\s*/,'').replace(/<style>.*?<\/style>/,'');
svg = svg.replace(/id="(gold|board|bglow|nglow)"/g,'id="trl-$1"').replace(/url\(#(gold|board|bglow|nglow)\)/g,'url(#trl-$1)');
if (process.env.NORIM) svg = svg.replace(/<rect[^>]*stroke="url\(#trl-gold\)"[^>]*>(<\/rect>)?/, '');
(async () => {
  const [,, hash, out, variant, mode, h] = process.argv;
  const b = await chromium.launch();
  const ctx = mode === 'phone' ? await b.newContext({ ...devices['iPhone 13'] }) : await b.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  await p.addInitScript(() => { try { sessionStorage.setItem('welcomed','1'); } catch {} });
  await p.goto('http://localhost:8765/?nowelcome' + hash, { waitUntil: 'networkidle' }).catch(()=>{});
  await p.waitForTimeout(3500);
  if (process.env.START) { await p.click(process.env.START).catch(e=>console.log('nostart', e.message)); await p.waitForTimeout(4000); }
  await p.evaluate(({ svg, variant, h }) => {
    const el = document.createElement('div'); el.className = 'trl'; el.innerHTML = svg;
    const s = el.querySelector('svg'); s.removeAttribute('width'); s.style.height = h + 'px'; s.style.width = 'auto'; s.style.display = 'block';
    const st = document.createElement('style');
    st.textContent = `@media (min-width:601px){.top-actions{display:flex;align-items:center}}.trl{margin-right:18px;display:flex;align-items:center}` + (variant === 'L' ? `body .brand .crumb{margin-left:22px}` : variant === 'B' ? `body.ingame .brand .wordmark{display:none}body.ingame .brand .crumb{margin-left:0;padding-left:0;border:0}` : '');
    document.head.append(st);
    if (variant === 'L') { const br = document.querySelector('.brand'); const wm = br.querySelector('.wordmark'); wm.replaceWith(el); el.style.margin = '0'; return; }
    const ta = document.querySelector('.top-actions'); if (innerWidth < 600) { el.style.marginLeft = 'auto'; el.style.marginRight = '12px'; ta.parentNode.insertBefore(el, ta); } else ta.prepend(el);
  }, { svg, variant, h: +h });
  await p.waitForTimeout(500);
  await p.keyboard.press('Escape'); await p.evaluate(() => { document.activeElement && document.activeElement.blur(); document.querySelectorAll('[open],.open,[aria-expanded="true"]').forEach(e => { e.removeAttribute('open'); e.classList.remove('open'); e.setAttribute('aria-expanded','false'); }); });
  await p.evaluate(() => { window.scrollTo(0,0); document.scrollingElement.scrollTop = 0; document.querySelectorAll('*').forEach(e => { if (e.scrollTop) e.scrollTop = 0; }); });
  await p.waitForTimeout(300);
  await p.screenshot({ path: out });
  await b.close();
})();
