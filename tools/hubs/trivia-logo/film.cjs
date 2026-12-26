// node film.cjs <svg dir> <blank card png> <out.mp4> <titles.json> [still frame numbers dir]: four logos in motion, large and at card size
const {chromium}=require('playwright'),fs=require('fs'),{execFileSync}=require('child_process');
const [,,S,CARD,OUT,J]=process.argv,T=JSON.parse(fs.readFileSync(J)),files=fs.readdirSync(S).filter(f=>f.endsWith('.svg')).sort(),card=fs.readFileSync(CARD).toString('base64');
(async()=>{const b=await chromium.launch(),d=fs.mkdtempSync('/tmp/fr'),N=120,W=3;
await Promise.all([...Array(W)].map(async(_,w)=>{const p=await b.newPage({viewport:{width:1920,height:1080}});
await p.setContent(`<style>*{box-sizing:border-box}body{margin:0;background:#0d3323;font-family:Inter;color:#fff;padding:34px 40px;display:grid;grid-template-columns:1fr 1fr;gap:26px 36px}
.x{display:grid;grid-template-columns:620px 264px;gap:18px}.l{background:#14110f;border-radius:18px;padding:16px 10px;height:378px}.s{width:600px;height:337px}b{font-size:30px;display:block;margin-top:14px}span{font-size:21px;color:#cfe0d6}
.c{width:264px;height:370px;background:url(data:image/png;base64,${card}) 0 0/100% 100%;position:relative}.c .s{position:absolute;left:30px;width:204px;height:115px;top:127px}</style>`+
files.map((f,i)=>`<div class="x"><div><div class="l"><div class="s"></div></div><b>${i+1}. ${T[i][0]}</b><span>${T[i][1]}</span></div><div class="c"><div class="s"></div></div></div>`).join(''));
await p.evaluate(s=>document.querySelectorAll('.s').forEach((e,i)=>{e.attachShadow({mode:'open'}).innerHTML=s[i>>1]}),files.map(f=>fs.readFileSync(`${S}/${f}`,'utf8')));await p.waitForTimeout(300);
await p.evaluate(()=>{window.A=[...document.querySelectorAll('.s')].flatMap(e=>e.shadowRoot.getAnimations());A.forEach(a=>a.pause())});
for(let i=w;i<N;i+=W){await p.evaluate(t=>A.forEach(a=>{a.currentTime=t}),4000+i*1000/30);await p.screenshot({path:`${d}/${String(i).padStart(3,'0')}.jpg`,type:'jpeg',quality:92})}}));
await b.close();execFileSync('ffmpeg',['-y','-v','error','-stream_loop','3','-framerate','30','-i',`${d}/%03d.jpg`,'-c:v','libx264','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',OUT]);console.log(d)})()
