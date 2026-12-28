// Bakes the app's pictures of the Las Vegas welcome sign and the numbers css/vegas.css needs: node bakesign.cjs <picture folder> <css file>
const {chromium}=require('/opt/node22/lib/node_modules/playwright'),http=require('http'),fs=require('fs'),D=__dirname+'/',O=process.argv[2],CSS=process.argv[3];(async()=>{
const s=http.createServer((q,r)=>{try{r.end(fs.readFileSync(D+q.url.slice(1)))}catch{r.statusCode=404;r.end()}}).listen(0);
const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log(e.message));await p.goto(`http://127.0.0.1:${s.address().port}/sign.html`);await p.evaluate(()=>ready);
const R=await p.evaluate(()=>{render('sign',5);const BX=130,BY=14,BW=1800,BH=1116,K=1200/BW,url=(k,q)=>k.toDataURL('image/webp',q),out={pics:{},items:[]};
const lay=f=>mk(1200,Math.round(BH*K),g=>{g.scale(K,K);g.translate(-BX,-BY);f(g)});
out.pics.sign=url(lay(g=>{g.globalAlpha=.6;g.translate(12,22);drawBlur(g,A.signS);g.translate(-12,-22);g.globalAlpha=1;g.drawImage(I['sign-off'],0,0)}),.88);
for(const c of[0,1])out.pics[c?'lit-gold':'lit-red']=url(lay(g=>J.sign.forEach((b,i)=>{if(b[3]!=c)return;const k=A.sbS[i];g.drawImage(k,b[0]-k.width/2,b[1]-k.height/2);const R=60*b[2];g.globalAlpha=.34;g.drawImage(c?A.halo:A.haR,b[0]-R,b[1]-R,2*R,2*R);g.globalAlpha=1})),.82);
// one object, turned the way it stands, with its shadow
const one=(im,w,rot,pad=26)=>{const h=w*im.height/im.width,c=Math.abs(Math.cos(rot)),n=Math.abs(Math.sin(rot)),W=w*c+h*n+2*pad,H=w*n+h*c+2*pad;const sh=blur(im,im.width*.05,.25,'brightness(0)');
 return{W,H,k:mk(Math.round(W*K),Math.round(H*K),g=>{g.scale(K,K);g.translate(W/2,H/2);const d=()=>{g.rotate(rot);g.scale(w/im.width,w/im.width);g.translate(-im.width/2,-im.height/2)};g.save();g.translate(8,14);d();g.globalAlpha=.45;drawBlur(g,sh);g.restore();d();g.drawImage(im,0,0)})}};
const place=(o,x,y)=>({left:(x-o.W/2-BX)/BW*100,top:(y-o.H/2-BY)/BH*100,width:o.W/BW*100});
SG.forEach((o,i)=>{const nm=o[0].slice(2)+(i==7?'2':''),q=one(I[o[0]],o[3],o[4]*D2);out.pics[nm]=url(q.k,.88);const an=Math.atan2(640-o[2],1024-o[1]);out.items.push({nm,...place(q,o[1],o[2]),x:Math.cos(an)*o[5]/q.W*100,y:Math.sin(an)*o[5]/q.H*100,r:o[1]<1024?28:-28})});
const di=one(I['sign-dice'],236,0,20);out.pics.dice=url(di.k,.9);out.dice=place(di,1030,1003);
out.pics.spark=url(mk(160,160,g=>{g.globalAlpha=.9;g.drawImage(A.spark,0,0,160,160)}),.8);out.spark={left:(1021-150-BX)/BW*100,top:(180-150-BY)/BH*100,width:300/BW*100};return out});
for(const k in R.pics)fs.writeFileSync(`${O}/${k}.webp`,Buffer.from(R.pics[k].split(',')[1],'base64'));
const n=v=>+v.toFixed(2),pos=o=>`left: ${n(o.left)}%; top: ${n(o.top)}%; width: ${n(o.width)}%;`,C=24,pc=t=>n(t/C*100)+'%';
let css=fs.readFileSync(D+'vegas-head.css','utf8');
css+=`.vs-spark { ${pos(R.spark)} }\n.vs-dice { ${pos(R.dice)} }\n`;
R.items.forEach((o,i)=>{const hid=`translate(${n(o.x)}%, ${n(o.y)}%) scale(.6) rotate(${o.r}deg)`,a=3+i*1.9,s=i%2?-1:1,sway=(t,d)=>`${pc(t)} { transform: rotate(${n(d*s)}deg); }`;
 const pop=t=>`${pc(t)} { transform: none; animation-timing-function: ease-in; } ${pc(t+.3)}, ${pc(t+.55)} { transform: ${hid}; animation-timing-function: cubic-bezier(.3,1.5,.5,1); } ${pc(t+1.1)} { transform: none; animation-timing-function: ease-in-out; }`;
 const free=[];for(let t=1.5;t<19.5;t+=2.2)if(t<a-.4||t>a+1.6)free.push(t);
 const st=[...free.map((t,j)=>[t,sway(t,j%2?1.8:-1.8)]),[a,pop(a)],[20.4,pop(20.4)]].sort((x,y)=>x[0]-y[0]).map(x=>x[1]).join(' ');
 css+=`.vs-${o.nm} { ${pos(o)} --in: ${hid}; animation-name: vs-${o.nm}; }\n@keyframes vs-${o.nm} { 0%, 100% { transform: none; animation-timing-function: ease-in-out; } ${st} }\n.curtain.showing .vs-${o.nm} { animation: vs-pop .5s ${n(1.75+i*.17)}s backwards, vs-${o.nm} 24s 4.6s ease-in-out infinite; }\n`});
fs.writeFileSync(CSS,css);await b.close();s.close()})()
