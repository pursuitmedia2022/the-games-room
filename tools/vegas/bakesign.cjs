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
out.conf=BITS.map(o=>({left:(o.a[0]-BX)/BW*100,top:(o.a[1]-BY)/BH*100,x:o.b[0]-o.a[0],y:o.b[1]-o.a[1],c:o.c,k:o.k,r:o.r,d:o.d}));
const di=one(I['sign-dice'],236,0,20);out.pics.dice=url(di.k,.9);out.dice=place(di,1030,1003);
out.pics.spark=url(mk(160,160,g=>{g.globalAlpha=.9;g.drawImage(A.spark,0,0,160,160)}),.8);out.spark={left:(1021-150-BX)/BW*100,top:(180-150-BY)/BH*100,width:300/BW*100};return out});
for(const k in R.pics)fs.writeFileSync(`${O}/${k}.webp`,Buffer.from(R.pics[k].split(',')[1],'base64'));
const n=v=>+v.toFixed(2),pos=o=>`left: ${n(o.left)}%; top: ${n(o.top)}%; width: ${n(o.width)}%;`,C=20,pc=t=>n(t/C*100)+'%';
let css=fs.readFileSync(D+'vegas-head.css','utf8');
css+=`.vs-spark { ${pos(R.spark)} }\n.vs-dice { ${pos(R.dice)} }\n`;
// Each 20 seconds the confetti pops straight out from behind the sign's edge, a little way, and fades to nothing as it goes (same movement as L.out in sign.html).
const AT=.7,OUT=1.7;css+='@keyframes vs-pop { 0%, '+pc(AT)+' { transform: rotate(var(--r)) scaleY(1); opacity: 0; }';
for(const p of [.001,.12,.25,.4,.55,.7,.85,1]){const e=1-Math.pow(1-p,1.8),a=p<.3?1:1-(p-.3)/.7;css+=` ${pc(AT+p*OUT)}${p==1?', 100%':''} { transform: translate(calc(var(--x) * ${n(e)}), calc(var(--y) * ${n(e)})) rotate(calc(var(--r) + ${n(120*e)}deg)) scaleY(${n(.4+.6*Math.abs(Math.cos(e*7)))}); opacity: ${n(a)}; }`}css+=' }\n';
// sizes in sign pixels (1800 x 1116); translate is in the piece's own size
const SZ={p:[28,44],d:[32,32],r:[34,78]};
css+=Object.entries(SZ).map(([k,[w,h]])=>`.vs-conf .${k} { width: ${n(w/18)}%; height: ${n(h/11.16)}%; margin: ${n(-h/36)}% 0 0 ${n(-w/36)}%; }`).join(' ')+'\n.vs-conf .d { border-radius: 50%; }\n';
R.conf.forEach((c,i)=>{const[w,h]=SZ[c.k];css+=`.vs-conf i:nth-child(${i+1}) { left: ${n(c.left)}%; top: ${n(c.top)}%; background: ${c.k=='r'?`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 26 60'%3E%3Cpath d='M13 4c14 6 14 8 0 13s-14 8 0 13s14 8 0 13s-14 8 0 13' fill='none' stroke='%23${c.c.slice(1)}' stroke-width='7' stroke-linecap='round'/%3E%3C/svg%3E") center / contain no-repeat`:c.c}; --x: ${n(c.x/w*100)}%; --y: ${n(c.y/h*100)}%; --r: ${c.r}deg; --late: ${c.d}s; }\n`});
fs.writeFileSync(CSS,css);await b.close();s.close()})()
