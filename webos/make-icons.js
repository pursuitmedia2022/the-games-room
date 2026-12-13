const { chromium } = require('playwright');
const fs = require('fs');
const svg = fs.readFileSync(__dirname + '/../site/brand/dice.svg','utf8');
const bg = 'radial-gradient(circle at 50% 40%, #2a221a, #0b0a09 75%)';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  async function shot(w,h,html,out){ await p.setViewportSize({width:w,height:h}); await p.setContent(`<html><body style="margin:0;width:${w}px;height:${h}px;background:${bg};display:flex;align-items:center;justify-content:center;overflow:hidden;font-family:'Open Sans',sans-serif">${html}</body></html>`); await p.waitForTimeout(300); await p.screenshot({path:out}); }
  const ic = s => `<div style="width:${s*0.74}px">${svg.replace('<svg','<svg width="100%"')}</div>`;
  await shot(80,80,ic(80),'' + __dirname + '/app/icon.png');
  await shot(130,130,ic(130),'' + __dirname + '/app/largeIcon.png');
  await shot(1920,1080,`<div style="display:flex;align-items:center;gap:80px"><div style="width:330px">${svg.replace('<svg','<svg width="100%"')}</div><div style="color:#d4b07a;line-height:1.05"><div style="color:#f4f1ea;font-weight:300;font-size:72px;letter-spacing:.35em">THE</div><div style="font-weight:700;font-size:150px;letter-spacing:.18em">GAMES</div><div style="font-weight:700;font-size:150px;letter-spacing:.18em">ROOM</div></div></div>`,'' + __dirname + '/app/splash.png');
  await b.close();
})();
