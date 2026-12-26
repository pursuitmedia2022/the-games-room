// node sheet.cjs <svg dir> <menu shots dir (m1.png...)> <out dir> [name] [columns] [titles.json] [card's x,y on the menu shot]: the still sheet and the moving film
const {chromium}=require('playwright'),fs=require('fs'),{execFileSync}=require('child_process');
const [,,S,M,O,N='six-trivia-logos',C=3,J,XY='410,381']=process.argv,[X,Y]=XY.split(',');
const T=J?JSON.parse(fs.readFileSync(J)):[['The Right Answer','The V is a big green tick'],["The I's Have It",'Players sit on the two i’s'],['Final Answer','A quiz question and its locked-in answer'],['Top of the Class','School letters and a graduation cap'],['Brain Training','A brain in a sweatband, working hard'],['Shout It Out','A question, and somebody shouting back']];
const files=fs.readdirSync(S).filter(f=>f.endsWith('.svg')).sort();
const html=(cards)=>`<style>*{box-sizing:border-box}body{margin:0;width:1920px;background:#0d3323;font-family:Inter;color:#fff;padding:${cards?40:26}px 50px;display:grid;grid-template-columns:repeat(${C},1fr);gap:${cards?44:22}px 40px;align-content:start}
.x{display:grid;gap:14px;justify-items:center;text-align:center}.l{width:100%;background:#14110f;border-radius:18px;padding:${C>3?'10px 16px':'14px 36px'}}.l svg,.l div{display:block;width:100%;aspect-ratio:16/9}b{font-size:30px}span{font-size:21px;color:#cfe0d6;display:block;margin-top:4px}.c{width:282px;height:393px;border-radius:20px;background-size:2133px;background-position:-${X}px -${Y}px}</style>`+
files.map((f,i)=>`<div class="x"><div class="l"><div class="s" data-i="${i}"></div></div><p style="margin:0"><b>${i+1}. ${T[i][0]}</b><span>${T[i][1]}</span></p>${cards?`<div class="c" style="background-image:url(data:image/png;base64,${fs.readFileSync(`${M}/m${i+1}.png`).toString('base64')})"></div>`:''}</div>`).join('');
(async()=>{const b=await chromium.launch();
const load=async(p,c)=>{await p.setContent(html(c));await p.evaluate(s=>document.querySelectorAll('.s').forEach((e,i)=>{const r=e.attachShadow({mode:'open'});r.innerHTML=s[i]}),files.map(f=>fs.readFileSync(`${S}/${f}`,'utf8')));await p.waitForTimeout(800)};
let p=await b.newPage({viewport:{width:1920,height:600},deviceScaleFactor:2});await load(p,true);
await p.evaluate(()=>document.querySelectorAll('.s').forEach(e=>e.shadowRoot.getAnimations().forEach(a=>a.cancel())));
await p.screenshot({path:`${O}/${N}.jpg`,quality:90,type:'jpeg',fullPage:true});
p=await b.newPage({viewport:{width:1920,height:C>3?760:files.length>3?850:440}});await load(p,false);
const d=fs.mkdtempSync('/tmp/fr');
for(let i=0;i<120;i++){await p.evaluate(t=>document.querySelectorAll('.s').forEach(e=>e.shadowRoot.getAnimations().forEach(a=>{a.pause();a.currentTime=t-(a.effect.getTiming().delay<0?0:0)})),i*1000/30);
await p.screenshot({path:`${d}/${String(i).padStart(3,'0')}.jpg`,type:'jpeg',quality:92})}
await b.close();
execFileSync('ffmpeg',['-y','-v','error','-stream_loop','2','-framerate','30','-i',`${d}/%03d.jpg`,'-c:v','libx264','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',`${O}/${N}-moving.mp4`]);
})()
