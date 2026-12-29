// "The Lost Temple", the winner's film of Snakes Alive! (Kevin 2026-12-29: "a multi scene cut scene of the winner entering the temple, avoiding swinging axes, putting the special amulet into the wall and it
// opening a door to the treasure"; on the finished film: "that totally needs to be our winner video"). Four painted places cut out in the middle of a soft jungle, drawn in painting pixels, 2048 x 1360.
// It has two layers: the places, and on top of them the winner, the axes and the words. A computer draws both. A TV plays temple.mp4, which has the places only, and the real winner is drawn over it (starring()).
// The song is losttemple() in tools/sounds/shortintros.py. TO CHANGE IT: edit, then film the TVs' copy again (tools/double-bill/jungle/film.mjs, add win) and its still (tools/films/stills.py double-bill).
import { castOf } from "./film.js";

const DIR = "/brand/double-bill/", STAR = { axe: "win/axe", am: "win/amulet", box: "chat/box", tail: "chat/box-tail" }, PLACES = { door: "win/door", hall: "win/hall", wall: "win/wall", gold: "win/gold", bg: "win/jungle" };
const INK = { "--p1": "#b3202a", "--p2": "#1b56b8", "--p3": "#12753a", "--p4": "#8a6208", "--p5": "#5a2aa0", "--p6": "#b8560c", "--p7": "#b8247c", "--p8": "#0d7f7f" }; // names on the map paper
const got = {}, one = (n) => (got[n] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete got[n]; no(new Error("no picture " + n)); }; i.src = DIR + n + ".webp"; }));
const pics = async (list) => Object.fromEntries(await Promise.all(Object.entries(list).map(async ([k, n]) => [k, await one(n)])));
const load = () => Promise.all([pics({ ...STAR, ...PLACES }), document.fonts.load('40px "Snakes Alive"')]).then(() => true, () => false);
const star = async (p) => { const [c] = await castOf([p], ["shock", "sly", "flat"]), named = p.remote || (p.name && p.name !== "You"); return { faces: { "": c.chip, shock: c.shock, sly: c.sly, flat: c.flat }, name: named ? p.name : "", ink: INK[p.color] || "#7a2a10", line: named ? `${p.name} wins the treasure!` : "You win the treasure!" }; };

/** The film with this player in it. */
export const templeFilm = (p) => ({ look: "gorge", label: "The winner's film", song: "losttemple", length: LEN, video: DIR + "film/temple.mp4", wide: 1920, busy: 16.4, load, make: async (ctx) => temple(ctx, await pics({ ...STAR, ...PLACES }), await star(p)), over: (el, video) => starring(p, el, video) });
/** Only the places, for the TVs' copy (tools/double-bill/jungle/film.mjs). */
export const bare = async (ctx) => (await load(), temple(ctx, await pics({ ...STAR, ...PLACES }), { faces: {}, name: "", ink: "", line: "" }, "places"));

function starring(p, el, video) {
  const c = document.createElement("canvas"); c.width = 1280; c.height = 720; c.style.pointerEvents = "none"; el.insertBefore(c, el.querySelector(".film-skip")); let on = true, draw = null;
  Promise.all([pics(STAR), star(p), document.fonts.load('40px "Snakes Alive"')]).then(([I, s]) => { draw = temple(c.getContext("2d"), I, s, "winner"); }).catch((e) => console.warn("film", e));
  const next = (_, f) => { if (!on) return; const t = f?.mediaTime ?? video.currentTime; if (draw && t > 0) draw(t); if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(next); else requestAnimationFrame(() => next()); };
  next();
  return () => { on = false; c.width = c.height = 1; };
}

const {sin,cos,abs,PI,max,min,floor,exp}=Math;
const cl=(v,a=0,b=1)=>max(a,min(b,v)),L=(a,b,t)=>a+(b-a)*t,P=(t,a,b)=>cl((t-a)/(b-a)),E=t=>{t=cl(t);return t*t*(3-2*t)},out=t=>1-(1-cl(t))**3,inn=t=>cl(t)**3,arc=u=>4*u*(1-u),R=n=>{const s=sin(n*127.1+31.7)*43758.5453;return s-floor(s)},spring=t=>{t=cl(t);return 1+2.9*(t-1)**3+1.9*(t-1)**2};
const cv=(w,h,f)=>{const q=document.createElement('canvas');q.width=w;q.height=h;f(q.getContext('2d'),q);return q};
const B=60/126,C=15.2,b=k=>C+k*B,S2=4.35,S3=10.5,S4=b(7),LEN=25.4;
const lamp=(a,b,c)=>cv(256,256,g=>{const f=g.createRadialGradient(128,128,0,128,128,128);f.addColorStop(0,`rgba(${a},1)`);f.addColorStop(.35,`rgba(${b},.5)`);f.addColorStop(1,`rgba(${c},0)`);g.fillStyle=f;g.fillRect(0,0,256,256)}),GOLD=lamp('255,248,214','255,215,120','255,180,60'),GREEN=lamp('220,255,225','70,235,130','20,160,80'),FIRE=lamp('255,220,150','255,150,50','255,100,20'),DUST=lamp('236,220,184','214,196,156','200,180,140');
const coin=cv(96,96,g=>{const f=g.createLinearGradient(12,6,78,90);f.addColorStop(0,'#fff3b0');f.addColorStop(.45,'#f2b92e');f.addColorStop(1,'#a8650c');g.fillStyle=f;g.beginPath();g.arc(48,48,45,0,7);g.fill();g.strokeStyle='#8a4f08';g.lineWidth=3;g.stroke();g.strokeStyle='rgba(140,80,10,.75)';g.lineWidth=5;g.beginPath();g.arc(48,48,32,0,7);g.stroke();g.strokeRect(38,38,20,20)});

const DX=1024,DY=504,DR=290; // the round door
/** draw(t). layer: "places", "winner", or nothing for both. */
function temple(X,I,who,layer){const bg=layer!=='winner',fg=layer!=='places',W=who.faces,line=who.line;
const [disc,runes]=bg?roundDoor(I):[];
const at=(x,y,f,{r=0,sx=1,sy=1,a=1}={})=>{X.save();X.globalAlpha*=a;X.translate(x,y);if(r)X.rotate(r);X.scale(sx,sy);f();X.restore()},glow=(x,y,r,a,p=GOLD)=>{if(a<=0)return;X.save();X.globalCompositeOperation='lighter';X.globalAlpha*=cl(a);X.drawImage(p,x-r,y-r,2*r,2*r);X.restore()};
/** x, y = the bottom of the chip, d = how wide it is. */
const chip=(x,y,d,{face='',r=0,sx=1,sy=1,a=1,sh=1,fy=y}={})=>{if(sh){X.save();X.globalAlpha*=.42*sh*a;X.fillStyle='#0a0f04';X.beginPath();X.ellipse(x,fy,d*.46*(1-min(.5,(fy-y)/500)),d*.075,0,0,7);X.fill();X.restore()}at(x,y,()=>{X.drawImage(W[face]||W[''],-d*.72,-d*1.33,d*1.44,d*1.5)},{r,sx,sy,a})};
const amulet=(x,y,d,{r=0,g=.6,sx=1}={})=>{glow(x,y,d*1.35,g,GREEN);at(x,y,()=>X.drawImage(I.am,-d/2,-d*.479,d,d*.958),{r,sx})};
const flame=(x,y,r,t,n)=>glow(x,y,r*(1+.07*sin(t*17+n)+.05*sin(t*29+n*2)),.34+.09*sin(t*13+n*3)+.06*sin(t*31+n),FIRE);
const motes=(t,n,c1='255,220,150')=>{for(let i=0;i<n;i++){const a=max(0,sin(t*1.2+i*1.9))*.5;glow(200+R(i)*1650+sin(t*.6+i)*40,250+R(i+30)*750-t*10,9,a)}};
const poof=(x,y,u,w,seed=0,many=14)=>{if(u<=0||u>=1)return;for(let i=0;i<many;i++){const a=R(i+seed)*7,v=out(u)*w*(.35+.65*R(i*3+seed)),r=w*(.2+.22*R(i*7+seed))*(.6+u);X.save();X.globalAlpha*=(1-u)*.55;X.drawImage(DUST,x+cos(a)*v-r,y+sin(a)*v*.4-r,2*r,2*r);X.restore()}};
const money=(x,y,r,t,n)=>at(x,y,()=>X.drawImage(coin,-r,-r,2*r,2*r),{r:R(n)*6+t*(R(n+3)-.5)*8,sx:max(.12,abs(cos(t*(5+R(n+1)*7)+n)))});
const burst=(x,y,u,many,far,seed)=>{if(u<=0||u>1.7)return;for(let i=0;i<many;i++){const a=-PI*(.08+.84*R(i+seed)),v=far*(.45+R(i*3+seed));money(x+cos(a)*v*u,y+sin(a)*v*1.5*u+far*1.5*u*u,14+R(i*7)*13,u*2,i+seed)}};
const S=.66;function scene(a,{x=1024,y=668,z=1,shake=0,t=0},f){if(a<=0)return;X.save();X.globalAlpha=a;X.translate(960+sin(t*95)*shake,540+cos(t*80)*shake);X.scale(S*z,S*z);X.translate(-x,-y);f();X.restore()}
/** a comment on his picked map box, in screen pixels. side = where the winner is from the box */
function say(t,a,z,x,y,side,txt){if(!fg)return;const v=E(P(t,a,a+.28))*(1-E(P(t,z-.25,z)));if(v<=0)return;const p=v<1&&t<z-.3?v*1.05:1,L=txt.split('|');X.save();X.globalAlpha=v;X.translate(x,y);X.rotate(side>0?-.024:.021);X.scale(.4+.6*p,.4+.6*p);X.save();if(side)X.translate(side*212,-6);else X.translate(130,-112);X.rotate(side>0?-PI/2:side?PI/2:PI);X.drawImage(I.tail,-25,-31,50,62);X.restore();X.shadowColor='rgba(0,0,0,.45)';X.shadowBlur=18;X.shadowOffsetY=10;X.drawImage(I.box,-210,-113,420,226);X.shadowColor='transparent';X.textAlign='center';X.fillStyle='#4a1808';X.font='44px "Snakes Alive"';L.forEach((s,i)=>X.fillText(s.trim(),0,(L.length>1?-31:0)+i*46));X.fillStyle=who.ink;X.font=`${Math.min(28,520/(who.name||'x').length)}px "Snakes Alive"`;if(who.name)X.fillText(who.name,0,L.length>1?54:42);X.restore()}
// hops: [from, to, x0,y0,d0, x1,y1,d1, height]
const walk=(H,t)=>{let p=[H[0][2],H[0][3],H[0][4],0,H[0][3],0,9];for(const[a,z,x0,y0,d0,x1,y1,d1,h]of H)if(t>=a){const u=P(t,a,z),fy=L(y0,y1,u);p=[L(x0,x1,u),fy-arc(u)*h,L(d0,d1,u),u<1?sin(u*6.28)*.13*Math.sign(x1-x0||1):0,fy,u,t-z]}return p};
const land=s=>s>0&&s<.22?.16*sin(s/.22*PI):0;

/* 1. the temple */
const H1=[[.35,1.0,-420,900,235,1024,1026,235,420],[2.75,3.02,1024,1026,235,1024,905,215,70],[3.05,3.3,1024,905,215,1024,813,196,64],[3.33,3.56,1024,813,196,1024,727,178,56],[3.58,3.8,1024,727,178,1024,655,160,50],[3.86,4.3,1024,655,160,1024,622,92,30]];
function steps(t,a){const[x,y,d,r,fy,u,s]=walk(H1,t),q=land(s),go=P(t,3.95,4.3);scene(a,{t,z:L(.97,1,E(P(t,0,2)))*L(1,1.18,E(P(t,2.7,4.5))),y:668},()=>{if(bg){X.drawImage(I.door,0,0,2048,1360);flame(790,440,170,t,1);flame(1257,440,170,t,5);glow(1024,500,150,.3+.12*sin(t*5));motes(t,18);poof(1024,1020,P(t,1,1.6),210,2)}if(!fg)return;chip(x,y,d,{r:r+(t>1.2&&t<2.7?sin(t*5)*.03:0),face:t>1.3&&t<2.7?'sly':'',sx:1+q,sy:1-q,fy,a:1-go});const f=E(P(t,1.05,1.45));amulet(x+d*.78*f+sin(t*2)*6,y-d*L(.6,.95,f)+sin(t*3)*9,d*.42*max(.05,f),{g:.55+.15*sin(t*4),r:sin(t*2)*.12})})}
/* 2. the axes */
const HX=[542,1024,1505],HY=385,T=2,PH=[5.95,7.2,8.45],AX=.318,ang=(i,t)=>1.0*sin(2*PI*(t-PH[i])/T),FL=852,DD=195;
const H2=[[4.7,5.12,215,815,120,300,FL,DD,50],[PH[0]+.03,PH[0]+.65,300,FL,DD,783,FL,DD,16],[PH[1]+.03,PH[1]+.65,783,FL,DD,1264,FL,DD,16],[PH[2]+.03,PH[2]+.65,1264,FL,DD,1690,FL,DD,16],[10.05,10.5,1690,FL,DD,1826,815,120,60]];
function hall(t,a){const foc=t<PH[0]?E(P(t,4.6,5.6)):1,[x,y,d,r,fy,u,s]=walk(H2,t),fx=L(1024,L(620,1430,E(P(t,PH[0],PH[2]+.7))),foc);
 scene(a,{t,z:L(1.02,1.16,foc),x:L(1024,L(985,1063,E(P(t,PH[0],PH[2]+.7))),foc),y:650},()=>{if(bg){X.drawImage(I.hall,0,0,2048,1360);[[232,490],[389,515],[1746,515],[1915,490]].forEach(([p,q],i)=>flame(p,q,130,t,i*3));motes(t,14);[0,1,2].forEach(i=>poof([783,1264,1690][i],FL,P(t,PH[i]+.62,PH[i]+1.1),130,4+i*3,8))}if(!fg)return;
 const dash=[0,1,2].find(i=>t>PH[i]+.03&&t<PH[i]+.72),near=[0,1,2].some(i=>abs(HX[i]+405*sin(ang(i,t))-x)<150&&dash===undefined&&t<9.1),q=dash!==undefined?.2*sin(P(t,PH[dash]+.03,PH[dash]+.72)*PI):near?.14:land(s),ent=P(t,4.6,4.8),ex=P(t,10.2,10.5);
 for(const i of[0,1,2]){const w=ang(i,t),bx=HX[i]+400*sin(w),by=FL+4;X.save();X.globalAlpha*=.3*max(0,cos(w)*2-1);X.fillStyle='#0a0f04';X.beginPath();X.ellipse(bx,by,120,14,0,0,7);X.fill();X.restore()}
 if(dash!==undefined)for(let k=3;k>0;k--){const g=walk(H2,t-k*.035);chip(g[0],g[1],g[2],{a:.13,sh:0,sx:1.2,sy:.8,face:'shock'})}
 if(t>4.55)chip(x,y,d,{r:dash!==undefined?.16:r+(near?-.1:0),face:dash!==undefined||near?'shock':t>9.1?'sly':t<PH[0]?'flat':'',sx:1+q,sy:1-q,fy,a:min(ent,1-ex)});
 amulet(L(x,walk(H2,t-.12)[0],.8)-d*.72,y-d*(.95-q)+sin(t*3)*8,d*.42,{g:.5,r:sin(t*2)*.12});
 for(const i of[0,1,2]){for(const[k,al]of[[3,.1],[2,.16],[1,.24],[0,1]]){const w=ang(i,t-k*.022);if(k&&abs(cos(2*PI*(t-PH[i])/T))<.35)continue;at(HX[i],HY,()=>{X.drawImage(I.axe,-455*AX,-50*AX,901*AX,1344*AX);if(!k){const v=max(0,1-abs(w-.25)*5);if(v>0)glow(90,330,90*v,v*.9)}},{r:-w,a:al})}}
})}
/* 3. the amulet in the wall */
const FLY=12.45,IN=13.35,TURN=13.75,H3=[[10.85,11.25,60,960,225,390,962,225,110],[11.3,11.7,390,962,225,660,955,225,100],[b(3.4),b(4.4),660,955,225,1024,905,215,90],[b(4.8),b(5.6),1024,905,215,1024,785,170,90],[b(5.7),b(7),1024,785,170,1024,740,90,50]];
function wall(t,a){const near=E(P(t,FLY,IN))*(1-E(P(t,C-.35,C+.5))),open=E(P(t,C+.05,b(3.6))),go=E(P(t,b(4.6),b(7))),q0=t>TURN+.1&&t<b(3.6)?3+7*P(t,C-.1,C+.2)*(1-P(t,b(2),b(3.6))):0;
 scene(a,{t,z:L(1,1.18,near)*L(1,1.18,go),y:668,shake:q0*(near>.5?.5:1)},()=>{const[x,y,d,r,fy,u,s]=walk(H3,t);if(bg){X.drawImage(I.wall,0,0,2048,1360);flame(430,450,190,t,2);flame(1617,450,190,t,7);motes(t,16);
 const turn=E(P(t,TURN,TURN+.55))*PI/2,roll=-open*(2*DR+30),lit=E(P(t,TURN+.45,C-.1));
 X.save();X.beginPath();X.arc(DX,DY,DR,0,7);X.clip();if(t>C-.1){X.fillStyle='#3a2408';X.fillRect(DX-DR,DY-DR,2*DR,2*DR);X.drawImage(I.gold,DX-1024*.72,DY-640*.72,2048*.72,1360*.72);glow(DX,DY,380,.22+.06*sin(t*6))}
 if(t>C){const s=X.createRadialGradient(DX+roll,DY,DR-10,DX+roll,DY,DR+55);s.addColorStop(0,'rgba(0,0,0,.65)');s.addColorStop(1,'rgba(0,0,0,0)');X.fillStyle=s;X.beginPath();X.arc(DX+roll,DY,DR+55,0,7);X.fill()}
 at(DX+roll,DY,()=>{X.drawImage(disc,-DR,-DR);X.save();X.globalCompositeOperation='lighter';X.beginPath();X.arc(0,0,60+lit*DR,0,7);X.clip();X.globalAlpha*=lit*(.8+.2*sin(t*9))*(1-P(t,C,C+.7));X.drawImage(runes,-DR,-DR);X.restore();if(t>=IN)amulet(0,-5,116,{r:0,g:.6+.4*lit})},{r:turn+roll/DR});
 const e=X.createRadialGradient(DX,DY,DR-34,DX,DY,DR);e.addColorStop(0,'rgba(0,0,0,0)');e.addColorStop(1,'rgba(10,6,0,.75)');X.fillStyle=e;X.fillRect(DX-DR,DY-DR,2*DR,2*DR);X.restore();
 if(open>0){X.save();X.globalCompositeOperation='lighter';X.globalAlpha*=open*.3;X.translate(DX,DY);X.rotate(t*.22);const f=X.createRadialGradient(0,0,DR-20,0,0,1050);f.addColorStop(0,'rgba(255,226,140,.75)');f.addColorStop(1,'rgba(255,190,70,0)');X.fillStyle=f;for(let i=0;i<12;i++){X.rotate(PI/6);X.beginPath();X.moveTo(DR,-26);X.lineTo(1050,-95);X.lineTo(1050,95);X.lineTo(DR,26);X.fill()}X.restore();glow(DX,860,520,open*.35)}
 if(t>TURN+.3&&t<b(5))for(let i=0;i<34;i++){const v=((t-TURN)*(.6+R(i)*.6)+R(i*3))%1;X.save();X.globalAlpha*=.75*(1-v)*P(t,TURN+.3,TURN+.8)*(1-P(t,b(4),b(5)));X.fillStyle='#b7a47c';X.beginPath();X.arc(680+R(i*7)*690,190+v*v*700,3+R(i)*7,0,7);X.fill();X.restore()}
 poof(DX,800,P(t,C,C+1.2),430,3,18);
 }if(fg){const q=land(s),wow=t>C+.1&&t<b(3.4),fade=P(t,b(6),b(7));chip(x,y,d,{r:r+(q0&&t<b(3.4)?sin(t*70)*.018:0)+(t>FLY&&t<C?.09:0),face:wow?'shock':t>b(3.4)?'':t>11.8&&t<FLY?'flat':'',sx:1+q,sy:1-q,fy,a:1-fade});
 if(t<IN){const v=E(P(t,FLY,IN)),hx=x-d*.72*(1-E(P(t,11.7,12.2))),hy=y-d*(.95+.55*E(P(t,11.7,12.2)))+sin(t*3)*8*(1-v);amulet(L(hx,DX,v),L(hy,DY-5,v)-arc(v)*110,L(d*.42,116,v)*(1+arc(v)*1.5),{r:v*PI*4,g:.6+.3*v})}
 }const k=P(t,IN,IN+.45);if(bg&&k>0&&k<1){glow(DX,DY-5,330*out(k),1-k,GREEN);X.save();X.globalAlpha*=1-k;X.strokeStyle='#b9ffd0';X.lineWidth=9*(1-k);X.beginPath();X.arc(DX,DY-5,60+out(k)*250,0,7);X.stroke();X.restore()}})}
/* 4. the treasure */
const SP=b(9),POP=b(11),TA=b(18);
function room(t,a){const hop=t>POP+.34?arc(((t-POP)/B)%1)*40:0,z=L(1.5,1,E(P(t,S4,b(10))))*(1+.07*out(P(t,TA,TA+.4)));
 scene(a,{t,z:z*.94,y:L(520,700,E(P(t,S4,b(10)))),shake:t>SP&&t<SP+.4?15*(1-(t-SP)/.4):0},()=>{if(bg){X.save();X.globalCompositeOperation='lighter';X.globalAlpha*=.16+.2*P(t,POP,POP+.4);X.translate(1018,330);X.rotate(t*.2);const f=X.createRadialGradient(0,0,150,0,0,1000);f.addColorStop(0,'rgba(255,226,140,.8)');f.addColorStop(1,'rgba(255,190,70,0)');X.fillStyle=f;for(let i=0;i<12;i++){X.rotate(PI/6);X.beginPath();X.moveTo(0,0);X.lineTo(1000,-90);X.lineTo(1000,90);X.fill()}X.restore();
 X.drawImage(I.gold,0,0,2048,1360);for(let i=0;i<46;i++){const v=max(0,sin(t*(2+R(i)*3)+i*2.3))**6,x=330+R(i*3)*1390,y=520+R(i*5)*360,l=26*v;if(v<.05)continue;X.save();X.globalAlpha*=v;X.fillStyle='#fffbe0';X.translate(x,y);for(const q of[0,1]){X.rotate(q*PI/2);X.beginPath();X.ellipse(0,0,l+1,2.4,0,0,7);X.fill()}X.restore();glow(x,y,30,v*.6)}
 if(t>POP)glow(1018,370,360,.5*P(t,POP,POP+.34));burst(1018,470,(t-SP)/1.1,56,560,1);burst(1018,470,(t-POP)/1.1,44,480,90);burst(1018,470,(t-TA)/1.1,60,620,190);
 for(let i=0;i<44;i++){const s=t-POP-R(i)*1.4;if(s>0){const y=(s*(430+R(i*7)*260))%1300;X.save();X.globalAlpha*=min(1,y/120)*(1-P(y,1050,1290));money(180+R(i*3)*1690,y,14+R(i*5)*10,t,i);X.restore()}}}
 if(fg){const dr=P(t,b(7.8),SP),o=P(t,POP,POP+.34);X.save();X.beginPath();X.moveTo(300,-900);for(let x=300;x<=1740;x+=20)X.lineTo(x,447+((x-1018)/300)**2*110);X.lineTo(1740,-900);X.clip(); // in the gold up to the chin
 if(dr>0&&t<SP)chip(1018,L(-120,500,dr*.55+inn(dr)*.45),225,{r:dr*9,face:'shock',sh:0});
 if(t>POP)chip(1018,L(760,492,spring(o))-hop,275,{sh:0,face:t>b(13)&&t<b(17)?'sly':'',r:sin((t-POP)/B*PI)*.09});X.restore()}})}
const draw=t=>{const q=X.canvas.width/1920;X.setTransform(q,0,0,q,0,0);X.globalAlpha=1;if(!bg)X.clearRect(0,0,1920,1080);const k=1.05+.02*sin(t*.12),w=1920*k;if(bg)X.drawImage(I.bg,(1920-w)/2-10*sin(t*.2),(1080-1080*k)/2,w,1080*k);
 const show=1,o=E(P(t,LEN-.55,LEN-.05));
steps(t,show*(1-E(P(t,S2-.05,S2+.3))));if(t>S2-.1&&t<S3+.5)hall(t,E(P(t,S2-.05,S2+.3))*(1-E(P(t,S3,S3+.35))));if(t>S3-.05&&t<S4)wall(t,E(P(t,S3,S3+.35)));if(t>=S4)room(t,1-o);
 const bl=t<S4?inn(P(t,b(5.6),S4)):1-E(P(t,S4,S4+.6));if(bg&&bl>0){X.globalAlpha=bl;X.fillStyle='#fff1c0';X.fillRect(0,0,1920,1080);X.globalAlpha=1}
 say(t,1.35,3.0,300,300,1,'What could|go wrong?');say(t,9.2,10.35,1320,860,0,'Missed me!');say(t,11.75,12.75,250,330,1,'Please fit.|Please fit.');say(t,b(13),LEN-.5,275,330,1,'Finders|keepers!');
 if(!fg)return;const ti=E(P(t,b(12),b(12.6)))*(1-o);if(ti>0){X.globalAlpha=ti;X.textAlign='center';X.font=`${Math.min(52,2300/line.length)}px "Snakes Alive"`;X.fillStyle='#2a1206';X.fillText(`${line}`,960,1050);X.fillStyle='#ffe9b0';X.fillText(`${line}`,960,1046);X.globalAlpha=1}};
return draw}
function roundDoor(I){const disc=cv(2*DR,2*DR,g=>{g.beginPath();g.arc(DR,DR,DR-2,0,7);g.clip();g.drawImage(I.wall,DR-DX,DR-DY,2048,1360)}),
runes=cv(2*DR,2*DR,g=>{g.drawImage(disc,0,0);const d=g.getImageData(0,0,2*DR,2*DR),p=d.data;for(let i=0;i<p.length;i+=4){const l=p[i]*.3+p[i+1]*.59+p[i+2]*.11,x=(i/4)%(2*DR)-DR,y=floor(i/4/(2*DR))-DR,r=Math.hypot(x,y);const a=p[i+3]&&r>62&&r<DR-12?cl((78-l)/45):0;p[i]=90;p[i+1]=255;p[i+2]=150;p[i+3]=a*255}g.putImageData(d,0,0)});return[disc,runes]}
