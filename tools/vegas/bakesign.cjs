// Bakes the app's pictures of the Las Vegas welcome sign and the numbers css/vegas.css needs: node bakesign.cjs <picture folder> <css file>
const {chromium}=require('/opt/node22/lib/node_modules/playwright'),http=require('http'),fs=require('fs'),D=__dirname+'/',O=process.argv[2],CSS=process.argv[3];(async()=>{
const s=http.createServer((q,r)=>{try{r.end(fs.readFileSync(D+q.url.slice(1)))}catch{r.statusCode=404;r.end()}}).listen(0);
const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log(e.message));await p.goto(`http://127.0.0.1:${s.address().port}/sign.html`);await p.evaluate(()=>ready);
const R=await p.evaluate(()=>{render('scat',5);const BX=130,BY=14,BW=1800,BH=1116,K=1200/BW,url=(k,q)=>k.toDataURL('image/webp',q),out={pics:{},items:[]};
const lay=f=>mk(1200,Math.round(BH*K),g=>{g.scale(K,K);g.translate(-BX,-BY);f(g)});
out.pics.sign=url(lay(g=>{g.globalAlpha=.6;g.translate(12,22);drawBlur(g,A.signS);g.translate(-12,-22);g.globalAlpha=1;g.drawImage(I['sign-off'],0,0)}),.88);
for(const c of[0,1])out.pics[c?'lit-gold':'lit-red']=url(lay(g=>J.sign.forEach((b,i)=>{if(b[3]!=c)return;const k=A.sbS[i];g.drawImage(k,b[0]-k.width/2,b[1]-k.height/2);const R=60*b[2];g.globalAlpha=.34;g.drawImage(c?A.halo:A.haR,b[0]-R,b[1]-R,2*R,2*R);g.globalAlpha=1})),.82);
// one object, turned the way it stands, with its shadow
const one=(im,w,rot,pad=26)=>{const h=w*im.height/im.width,c=Math.abs(Math.cos(rot)),n=Math.abs(Math.sin(rot)),W=w*c+h*n+2*pad,H=w*n+h*c+2*pad;const sh=blur(im,im.width*.05,.25,'brightness(0)');
 return{W,H,k:mk(Math.round(W*K),Math.round(H*K),g=>{g.scale(K,K);g.translate(W/2,H/2);const d=()=>{g.rotate(rot);g.scale(w/im.width,w/im.width);g.translate(-im.width/2,-im.height/2)};g.save();g.translate(8,14);d();g.globalAlpha=.45;drawBlur(g,sh);g.restore();d();g.drawImage(im,0,0)})}};
const place=(o,x,y)=>({left:(x-o.W/2-BX)/BW*100,top:(y-o.H/2-BY)/BH*100,width:o.W/BW*100});
out.conf=BITS.map(o=>({left:(o.a[0]-o.z/2-BX)/BW*100,top:(o.a[1]-o.z/2-BY)/BH*100,w:o.z/BW*100,h:o.z/BH*100,x:(o.b[0]-o.a[0])/o.z*100,y:(o.b[1]-o.a[1])/o.z*100,c:o.c,s:SHAPES[o.k],r:o.r,d:o.d,v:o.v}));
out.pop=LIFE.map((l,v)=>({l,f:[.001,.06,.12,.18,.26,.34,.45,.58,.72,.86,1].map(p=>[p,...pop(p,v)])}));
const di=one(I['sign-dice'],236,0,20);out.pics.dice=url(di.k,.9);out.dice=place(di,1030,1003);
out.pics.spark=url(mk(160,160,g=>{g.globalAlpha=.9;g.drawImage(A.spark,0,0,160,160)}),.8);out.spark={left:(1021-150-BX)/BW*100,top:(180-150-BY)/BH*100,width:300/BW*100};return out});
for(const k in R.pics)fs.writeFileSync(`${O}/${k}.webp`,Buffer.from(R.pics[k].split(',')[1],'base64'));
const n=v=>+v.toFixed(2),pos=o=>`left: ${n(o.left)}%; top: ${n(o.top)}%; width: ${n(o.width)}%;`,C=20,pc=t=>n(t/C*100)+'%';
let css=fs.readFileSync(D+'vegas-head.css','utf8');
css+=`.vs-spark { ${pos(R.spark)} }\n.vs-dice { ${pos(R.dice)} }\n`;
// Each 20 seconds the confetti pops straight out from behind the sign, a little way, and fades to nothing as it goes (pop() in sign.html, three speeds).
const AT=.7;R.pop.forEach(({l,f},v)=>{css+=`@keyframes vs-pop${v} { 0%, ${pc(AT)} { transform: rotate(var(--r)) scale(.45); opacity: 0; }`+f.map(([p,e,r,y,s,a])=>` ${pc(AT+p*l)}${p==1?', 100%':''} { transform: translate(calc(var(--x) * ${n(e)}), calc(var(--y) * ${n(e)})) rotate(calc(var(--r) + ${Math.round(r)}deg)) scale(${n(s)}, ${n(s*y)}); opacity: ${n(a)}; }`).join('')+' }\n'});
R.conf.forEach((c,i)=>{const h=c.c.slice(1),svg=`%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 60'%3E%3Cpath d='${c.s.d}' ${c.s.f?`fill='%23${h}'`:`fill='none' stroke='%23${h}' stroke-width='${c.s.s}' stroke-linecap='round' stroke-linejoin='round'`}/%3E%3C/svg%3E`;
 css+=`.vs-conf i:nth-child(${i+1}) { left: ${n(c.left)}%; top: ${n(c.top)}%; width: ${n(c.w)}%; height: ${n(c.h)}%; background-image: url("data:image/svg+xml,${svg}"); --x: ${Math.round(c.x)}%; --y: ${Math.round(c.y)}%; --r: ${c.r}deg; --late: ${c.d}s;${c.v?` animation-name: vs-pop${c.v};`:''} }\n`});
fs.writeFileSync(CSS,css);await b.close();s.close()})()
