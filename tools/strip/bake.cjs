// Bakes the app's layers of The Strip logo: unlit sign with its shadow, three sets of lit bulbs, the star.
const {chromium}=require('/opt/node22/lib/node_modules/playwright'),http=require('http'),fs=require('fs'),D=__dirname+'/',O=process.argv[2];(async()=>{
const s=http.createServer((q,r)=>{try{r.end(fs.readFileSync(D+q.url.slice(1)))}catch{r.statusCode=404;r.end()}}).listen(0);
const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log(e.message));await p.goto(`http://127.0.0.1:${s.address().port}/logos.html`);await p.evaluate(()=>ready);
const R=await p.evaluate(()=>{const K=1200/1650,url=(k,q)=>k.toDataURL('image/webp',q);const lay=f=>mk(1200,Math.round(970*K),g=>{g.scale(K,K);g.translate(-195,-60);f(g)});
const out={};out.base=url(lay(g=>{g.globalAlpha=.6;g.translate(10,20);drawBlur(g,A.strip,I.strip);g.translate(-10,-20);g.globalAlpha=1;g.drawImage(I['strip-off'],0,0)}),.86);
for(let n=0;n<3;n++)out['b'+n]=url(lay(g=>J.strip.forEach((b,i)=>{if(i%3!=n)return;const k=A.sb[i];g.drawImage(k,b[0]-k.width/2,b[1]-k.height/2);g.globalAlpha=.4;const r=b[2]*2.8;g.drawImage(A.halo,b[0]-r,b[1]-r,2*r,2*r);g.globalAlpha=1})),.8);
out.star=url(mk(320,420,g=>{g.translate(160,210);g.save();g.globalAlpha=.55;g.drawImage(A.halo,-150,-150,300,300);g.restore();g.save();g.scale(.5,.5);g.save();g.translate(12,20);g.globalAlpha=.4;g.translate(-310,-410);drawBlur(g,A.sstar);g.restore();g.drawImage(A.star,-310,-410);g.restore()}),.9);return out});
for(const k in R){fs.writeFileSync(`${O}/${k}.webp`,Buffer.from(R[k].split(',')[1],'base64'))}await b.close();s.close()})()
