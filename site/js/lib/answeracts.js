// The sixteen right and wrong answer scenes themselves (Kevin 2026-12-29 picked all of them). lib/answers.js plays them and explains the paintbox k.
// Each is { use: its pictures, qt: when the star starts talking, T: how long it lasts, draw(k, t) }, painted from the time alone in seconds, on a stage of 1920 x 1080 whose
// floor is at GR. seats: places in the scene for other players who got the same result; extras: characters who are only decoration; the rest of the group stands on the floor, `side` from
// the middle (left: all on that side), and jumps at `hit`. wide: how much of the stage it needs on a narrow screen.
// This file came out of a set of drawings (project files concepts/moments/casino/src), which is why the lines are so long.

/** Full size of each picture: the drawings use these, whatever size the files are (tools/answers/pack.py). */
export const NAT = { slot: [1180, 1339], lever: [220, 608], sign: [1913, 1034], die: [552, 544], cback: [413, 581], cface: [413, 580], rake: [1889, 541], pile: [1099, 407], board: [1314, 1311], dart: [757, 223], ball: [561, 558], note: [1989, 895], n0: [558, 584], n1: [494, 615], n2: [559, 595], n3: [465, 624], n4: [495, 587], n5: [464, 673], mirror: [548, 661], plume: [388, 769], wad: [794, 293], wing: [627, 480] };
/** Where the light bulbs are on the slot machine, the hanging sign and the neon signs. */
const BULBS = {"slot":[[591,72],[438,97],[745,97],[302,168],[881,170],[202,283],[980,284]],"sign":[[954,112],[1050,138],[863,138],[1139,178],[769,180],[681,220],[1229,220],[588,258],[1321,259],[495,298],[1414,299],[1506,338],[404,339],[1602,378],[310,380],[216,421],[1699,421],[125,461],[1787,463],[46,520],[1863,521],[48,613],[1866,613],[123,672],[1785,674],[216,710],[1695,710],[1601,748],[310,749],[1508,785],[402,785],[499,822],[1414,822],[591,858],[1320,858],[1228,894],[682,895],[771,931],[1139,931],[862,966],[1047,966],[955,991]],"n0":[[153,24],[400,23],[74,50],[482,50],[229,52],[326,52],[277,98],[524,114],[31,115],[27,191],[528,191],[53,259],[502,259],[99,317],[455,317],[151,365],[401,366],[212,413],[341,414],[277,455]],"n1":[[89,76],[139,75],[193,75],[244,75],[294,75],[346,75],[400,75],[38,79],[452,78],[69,125],[422,125],[102,163],[386,166],[350,207],[141,208],[180,253],[310,253],[275,295],[218,296],[222,348],[269,348],[222,401],[269,401],[217,451],[276,452],[309,475],[182,476],[151,503],[339,503],[202,508],[289,510],[246,509]],"n2":[[280,48],[253,98],[307,98],[230,148],[328,148],[206,197],[352,197],[407,203],[152,203],[99,207],[459,208],[45,216],[512,215],[84,255],[475,254],[127,291],[431,291],[166,329],[390,330],[153,383],[403,383],[279,413],[140,437],[418,436],[328,439],[229,441],[375,468],[178,470],[427,492],[128,492]],"n3":[[233,38],[200,79],[266,80],[166,121],[301,120],[126,156],[339,156],[85,190],[379,189],[49,232],[417,233],[24,288],[439,294],[28,349],[428,357],[49,382],[267,397],[200,397],[385,404],[93,412],[148,414],[321,414],[182,456],[283,457],[150,506],[313,507],[193,511],[233,511],[270,512]],"n4":[[283,20],[333,21],[236,27],[380,35],[419,65],[261,78],[438,89],[292,123],[458,132],[201,149],[332,160],[375,180],[464,183],[421,188],[152,241],[392,246],[89,249],[140,259],[192,261],[336,260],[298,263],[435,267],[42,285],[452,284],[226,298],[267,298],[246,346],[472,344],[20,346],[226,399],[266,399],[457,401],[41,410],[422,436],[75,440],[185,440],[306,440],[128,455],[364,455]],"n5":[[107,20],[150,34],[66,38],[174,69],[52,72],[136,85],[88,89],[178,111],[132,144],[162,155],[104,187],[134,195],[248,219],[195,228],[303,231],[76,235],[107,248],[160,253],[351,259],[126,281],[67,290],[390,296],[90,341],[421,341],[145,381],[383,386],[435,390],[333,394],[211,403],[279,406],[303,466],[264,490],[209,516],[198,550]]};
const BASE=[0.496, 0.499, 0.498, 0.5, 0.505, 0.5],OV=[0,0,.143,.4],MB=[.5,.706,1,1.206];

const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,seg=(a,b,t)=>clamp((t-a)/(b-a)),ease=t=>t*t*(3-2*t),E=(a,b,t)=>ease(seg(a,b,t)),
out=t=>1-(1-t)**3,back=t=>{t=clamp(t);return 1+2.7*(t-1)**3+1.7*(t-1)**2},elastic=t=>t<=0?0:t>=1?1:1-Math.exp(-6*t)*Math.cos(t*15),rnd=n=>{const s=Math.sin(n*127.1+31.7)*43758.5453;return s-Math.floor(s)},TAU=Math.PI*2;
const CX=960,GR=800,PI=Math.PI;
const fallIn=(t,a,d)=>{const u=(t-a)/d;return u<0?1:u<1?1-u*u:Math.abs(Math.sin((u-1)*PI/.55))*.09*Math.exp(-(u-1)*3.2)}; // 1 = up out of sight, 0 = home, with a bounce
const popUp=(t,a,d)=>1-back(seg(a,a+d,t)); // 1 = down out of sight, 0 = home, with an overshoot
const damp=(t,a,f,k)=>t<a?0:Math.exp(-(t-a)*k)*Math.sin((t-a)*f);
function coins(k,x,y,t,n=26,o={}){k.bits(n,x,y,t,(i,cx,cy,q)=>cy<1130&&k.coin(cx,cy,17+rnd(i)*8,q),{pow:620,up:1150,g:2300,life:3,seed:6,...o})}
function heart(X,x,y,r,c){X.fillStyle=c;X.beginPath();X.moveTo(x,y+r);X.bezierCurveTo(x-r*1.7,y-r*.15,x-r*.85,y-r*1.25,x,y-r*.42);X.bezierCurveTo(x+r*.85,y-r*1.25,x+r*1.7,y-r*.15,x,y+r);X.fill()}
// a playing card, h tall, middle at x,y. turnover 0 = back, 1 = front
function card(k,x,y,h,rot,over,face,o={}){const w=h*413/580,q=Math.cos(over*PI);k.at(x,y,()=>{const front=q<0;k.img(front?'cface':'cback',-w/2,-h/2,w,h);if(front&&face)face(k,w,h)},{turn:rot,sx:Math.max(.02,Math.abs(q))*(o.sx||1),sy:o.sy||1,a:o.a??1})}
const index=(k,w,h,ch,flip)=>{const {X}=k,m=flip?-1:1;X.fillStyle='#c4161c';X.textAlign='center';X.textBaseline='middle';for(const s of[0,1]){X.save();if(s)X.rotate(PI);X.font=`400 ${h*.105}px "Alfa Slab One"`;X.fillText(ch,m*(-w/2+h*.105),-h/2+h*.115);heart(X,m*(-w/2+h*.105),-h/2+h*.205,h*.028,'#c4161c');X.restore()}};
function die(k,x,y,s,a,val,o={}){const {X}=k;k.at(x,y,()=>{k.img('die',-s/2,-s/2,s,s);const g=s*.25,D={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]}[val];
 for(const [i,j] of D){const r=s*.083;X.fillStyle='#8d0006';X.beginPath();X.arc(i*g,j*g+r*.12,r*1.06,0,TAU);X.fill();const q=X.createRadialGradient(i*g,j*g+r*.4,r*.1,i*g,j*g,r);q.addColorStop(0,'#ffffff');q.addColorStop(1,'#e6dfd6');X.fillStyle=q;X.beginPath();X.arc(i*g,j*g,r,0,TAU);X.fill()}},{turn:a,...o})}

const beat=(t,ph=0)=>{const u=t*2.1+ph;return{dy:-Math.abs(Math.sin(u*PI))*34,turn:Math.sin(u*PI)*.17,sy:1+.07*Math.cos(u*TAU),f:[0,7,14,7,0,-7,-14,-7][((Math.floor(u*4)%8)+8)%8]}};
const club=(X,x,y,r)=>{X.fillStyle='#1d1d22';for(const [a,b] of[[0,-.55],[-.6,.25],[.6,.25]]){X.beginPath();X.arc(x+a*r,y+b*r,r*.56,0,TAU);X.fill()}X.beginPath();X.moveTo(x,y-r*.1);X.lineTo(x+r*.36,y+r*1.1);X.lineTo(x-r*.36,y+r*1.1);X.fill()};
const spade=(X,x,y,r)=>{X.fillStyle='#1d1d22';X.beginPath();X.moveTo(x,y-r);X.bezierCurveTo(x+r*1.7,y+r*.3,x+r*.7,y+r*.95,x,y+r*.35);X.bezierCurveTo(x-r*.7,y+r*.95,x-r*1.7,y+r*.3,x,y-r);X.fill();X.beginPath();X.moveTo(x,y+r*.1);X.lineTo(x+r*.36,y+r*1.05);X.lineTo(x-r*.36,y+r*1.05);X.fill()};
/** A picture with colour washes over it, cut to its own outline again. */
function recolour(i, washes) { const v = document.createElement("canvas"); v.width = i.width; v.height = i.height; const x = v.getContext("2d"); x.drawImage(i, 0, 0); for (const [op, c] of washes) { x.globalCompositeOperation = op; x.fillStyle = c; x.fillRect(0, 0, v.width, v.height); } x.globalCompositeOperation = "destination-in"; x.drawImage(i, 0, 0); return v; }
const golden = (i) => recolour(i, [["color", "#ffb21f"], ["screen", "#5c3c06"]]);

/* ======================= RIGHT ======================= */
export const RIGHT = {
slot: { extras:5,wide:760,side:470, T:4.8,qt:2.75,use:['slot','lever'],draw(k,t){const {X}=k,H=560,s=H/1339,W=1180*s,hop=t>2.45?-Math.abs(Math.sin((t-2.45)*9))*34*Math.exp(-(t-2.45)*2.2):0,shake=t>.8&&t<2.25?Math.sin(t*70)*2.2:0,L=CX-W/2+shake,Y=GR+20-H+popUp(t,0,.5)*900+hop;
 k.shade(CX,GR+18,620,.5);
 // the player bursts out of the top
 const o=t-2.45;if(o>0){const u=seg(0,.62,o),y=lerp(Y+250,Y-62,back(u))-Math.sin(u*PI)*20;k.clip(x=>{x.rect(0,-300,1920,300+Y+45);},()=>k.ch(CX,y+(u>=1?Math.sin(t*4)*5:0),k.fit(k.who,400,232,185),{turn:(1-out(u))*-TAU+(u>=1?Math.sin(t*3.2)*.09:0),f:u<1?0:[-7,0,7,0][Math.floor(t*3)%4]}))}
 // lever
 const pull=E(.55,.72,t)-E(.95,1.2,t);k.at(L+W-52,Y+H*.62,()=>k.img('lever',-2,-215,220*.36,608*.36),{sy:1-pull*.62,turn:.1+pull*.25});
 X.save();X.translate(L,Y);X.scale(s,s);k.img('slot',0,0);
 const pan=[[166,447],[463,735],[751,1015]],sym=[k.who,...k.extras];
 pan.forEach(([a,b],i)=>{const st=1.45+i*.36,n=12+i*6,u=seg(.72,st,t),v=u<1&&t>.72?1-u:0,p=lerp(1+i*2,n,1-(1-u)**1.7)+(t>st?damp(t,st,26,9)*.16:0),mid=(a+b)/2;
  k.clip(x=>x.rect(a,462,b-a,394),()=>{for(let j=-1;j<=2;j++){const m=Math.floor(p)+j,w=sym[((m%6)+6)%6],y=690+(p-m)*400;const g=v>.25?3:1;for(let e=0;e<g;e++)k.ch(mid,y+(e-(g-1)/2)*46*v,k.fit(w,246,240,190),{w,a:g>1?.5:1})}
   const q=X.createLinearGradient(0,462,0,856);q.addColorStop(0,'rgba(20,8,4,.62)');q.addColorStop(.24,'rgba(20,8,4,0)');q.addColorStop(.76,'rgba(20,8,4,0)');q.addColorStop(1,'rgba(20,8,4,.62)');X.fillStyle=q;X.fillRect(a,462,b-a,394)});
  if(t>st+.02){X.strokeStyle=`rgba(255,206,74,${1-.35*seg(st,st+.4,t)})`;X.lineWidth=11;X.strokeRect(a+6,470,b-a-12,378)}});
 BULBS.slot.forEach(([x,y],i)=>{const on=t>2.4?(i+Math.floor(t*9))%2:t>.72?(i-Math.floor(t*12))%4==0:0;if(on)k.glow(x,y,105,'255,214,120',.85);else{X.fillStyle='rgba(60,20,5,.42)';X.beginPath();X.arc(x,y,33,0,TAU);X.fill()}});X.restore();
 coins(k,CX,Y+H*.86,t-2.5,34,{pow:560,up:900});coins(k,CX,Y+H*.86,t-2.9,22,{pow:480,up:760,seed:15})}},
sign: { wide:1040,side:450, T:4.6,qt:2.35,nosig:1,use:['sign'],draw(k,t){const {X}=k,W=980,s=W/1913,H=1034*s,up=fallIn(t,0,.42),land=1.35,sw=damp(t,.42,7,1.5)*.05+damp(t,land,9,1.7)*.085,dip=damp(t,land,16,4)*16;
 X.save();X.translate(CX,-700-up*900+dip);X.rotate(sw);X.translate(-W/2,700+262);X.scale(s,s);
 for(let j=0;j<18;j++)for(const x of[486,1390])k.img('sign',x,2,50,132,x,2-(j+1)*132,50,132);
 k.img('sign',0,0);
 BULBS.sign.forEach(([x,y],i)=>{const a=Math.atan2((y-560)*1.9,x-956),q=Math.floor((a/TAU+1)*36),on=t>1.75?((q+Math.floor(t*12))%3!=0):t>.7&&t<1.2?rnd(i+Math.floor(t*14))>.5:0;if(on)k.glow(x,y,78,'255,210,120',.75);else{X.fillStyle='rgba(50,25,5,.5)';X.beginPath();X.arc(x,y,24,0,TAU);X.fill()}});
 // the signature, written on in lights
 const sg=k.sign,w=Math.min(1080,330*sg.width/sg.height),h=w*sg.height/sg.width,v=E(1.6,2.3,t);if(v>0){k.glow(956,570,620,'255,170,90',.32*v*(.9+.1*Math.sin(t*30)));k.clip(x=>x.rect(956-w/2-20,570-h/2-40,(w+40)*v,h+80),()=>k.img(sg,956-w/2,570-h/2,w,h))}
 if(t>.95){const u=seg(.95,land,t),y=lerp(-900,-26,u*u)-damp(t,land,14,4)*40;k.ch(956,y,290,{turn:-sw*2.2+(u<1?(1-u)*-3:Math.sin(t*2.6)*.06),sy:t>land?1-.18*Math.exp(-(t-land)*8):1,f:t>1.8?[-7,0,7,0][Math.floor(t*2.6)%4]:0,shock:u<1})}
 X.restore()}},
dice: { wide:800,side:400, T:4.6,qt:2.55,use:['die'],draw(k,t){const {X}=k,S=262,HIT=.95,g=GR+10;
 const u=seg(0,HIT,t),kick=damp(t,HIT,7,3.4)*52,hop=t>HIT?Math.abs(Math.sin((t-HIT)*6.2))*70*Math.exp(-(t-HIT)*2.6):0;
 const o=t-HIT,D=205;
 if(o>0){const f=seg(0,.95,o),top=g-S-D/2+4,y=f<1?lerp(g-150,top,f)-4*190*f*(1-f):top-Math.abs(Math.sin((o-.95)*8))*26*Math.exp(-(o-.95)*3.4);k.ch(CX,y-(f>=1?0:0),D,{turn:f<1?f*TAU*2:Math.sin(t*3)*.07,f:f<1?0:[0,7,0,-7][Math.floor(t*3)%4],shock:f<.55,sy:f>=1?1-.16*Math.exp(-(o-.95)*8):1})}
 for(const d of[-1,1]){const end=CX+d*(S/2+4),x=end+d*(1180*(1-u))**1+d*Math.max(0,kick),a=(x-end)/S*PI/2,rot=o>0?damp(t,HIT,7,3.4)*.16*d:a,yc=g-S/2*(Math.abs(Math.cos(rot))+Math.abs(Math.sin(rot)))-(o>0&&o<.9?hop*.4:0);
  k.shade(x,g,330,.5);const st=Math.round(a/(PI/2)),val=o>0?6:[6,3,5,1,4,2][Math.abs(st)%6];die(k,x,yc,S,rot,val)}
 if(o>0)for(let i=0;i<9;i++){const q=seg(0,.34,o);k.at(CX,g-S/2,()=>{X.fillStyle='#ffe9b0';X.fillRect(60+out(q)*170,-5,70*(1-q),10)},{turn:-PI*(i+.5)/9})}
 coins(k,CX,g-S-20,t-1.92,30,{pow:640,up:900})}},
royal: { seats:4,wide:1300,side:560, T:4.8,qt:2.75,use:['cback','cface'],draw(k,t){const {X}=k,H=390,PY=1150,R=670,open=back(seg(.42,.85,t)),inn=back(seg(0,.34,t)),big=back(seg(2.1,2.5,t));
 const m=k.mates,who=[m[0],m[1],k.who,m[2],m[3]],lab=['10','J','A','Q','K'],ord=[0,1,4,2,3];
 k.shade(CX,GR+40,900*open,.35);
 const one=i=>{const c=i==2,a=(i-2)*.335*open,r=R+(c?big*46:0)+Math.sin(t*2+i)*3,x=CX+Math.sin(a)*r,y=PY-Math.cos(a)*r,o0=.95+ord[i]*.17,ov=E(o0,o0+.28,t),h=H*inn*(c?1+.16*big:1),lift=Math.sin(ov*PI)*40;
  card(k,x,y-lift,h,a+(1-inn)*2.6,ov,(k,w,h)=>{const m=()=>k.ch((i-2)*w*.085,h*.15,k.fit(who[i],h*.6,h*.47,h*.36),{w:who[i]});X.save();index(k,w,h,lab[i],i>2);if(!c)k.clip(q=>q.rect(-w/2,-h/2,w,h),m);X.restore()});
  if(c&&ov>.5)k.at(x,y-lift,()=>k.ch(0,h*.1-big*18,h*(.36+.2*big),{f:big>.9?[-7,0,7,0][Math.floor(t*2.8)%4]:0,turn:Math.sin(t*3)*.05*big}),{sx:Math.max(.02,Math.abs(Math.cos(ov*PI)))})};
 for(const i of[0,1,4,3,2])one(i);
 k.bits(22,CX,520,t-2.15,(i,x,y,q,a,r)=>k.at(x,y,()=>heart(X,0,0,13+r*13,i%3?'#e0262c':'#ffce4a'),{turn:Math.sin(q)*.5,a}),{pow:720,up:900,g:1500,life:2.2,seed:4})}},
fan: { seats:2,wide:1120,side:560, T:4.9,qt:2.2,use:['plume'],draw(k,t){const {X}=k,cy=690,gold=k.memo('gold',()=>golden(k.P.plume.i)),n=13,b=beat(t),open=back(seg(.12,.62,t)),pulse=1+.045*Math.sin(t*2.1*TAU)*seg(.7,1,t);
 k.shade(CX,GR+12,900*seg(.1,.6,t),.5);
 const ring=(im,n,sp,len,ph)=>{const L=[];for(let i=0;i<n;i++)L.push(i);L.sort((a,c)=>Math.abs(c-(n-1)/2)-Math.abs(a-(n-1)/2));for(const i of L){const u=(i/(n-1)-.5)*2,a=u*sp*open*pulse+Math.sin(t*2.1*PI+ph+u*2)*.03;const h=len*Math.min(1.08,back(seg(.0,.4,t)))*(1-.05*Math.abs(u));const w=h*im.width/im.height;k.at(CX,cy,()=>k.img(im,-w/2,-h,w,h),{turn:a})}};
 ring(k.P.plume,13,1.5,515,0);ring(gold,10,1.42,385,1);
 for(const [d,w,ph] of[[-1,k.mates[0],1],[1,k.mates[1],1]]){const u=back(seg(.75,1.15,t));if(t>.75){const c=beat(t,ph),kick=Math.sin(t*2.1*PI+1)*36;k.shade(CX+d*lerp(1150,345,u),GR+10,210,.5);k.ch(CX+d*lerp(1150,345,u)+kick,GR-88+c.dy,172,{w,turn:c.turn*1.1,sy:c.sy})}}
 const p=popUp(t,.0,.45);k.ch(CX+Math.sin(t*2.1*PI)*26*seg(.6,1,t),650+p*600+b.dy*seg(.5,.8,t),265,{turn:b.turn,sy:b.sy,f:t>.8?b.f:0});
 k.bits(14,CX,430,t-1.0,(i,x,y,q,a)=>k.at(x,y,()=>{const im=i%2?gold:k.P.plume,h=74;k.img(im,-h*im.width/im.height/2,-h/2,h*im.width/im.height,h)},{turn:q*.4,a}),{pow:640,up:640,g:520,life:2.6,seed:3})}},
note: { wide:1060,side:560, T:4.7,qt:2.5,use:['note'],draw(k,t){const {X}=k,W=800,H=W*k.P.note.height/k.P.note.width,cy=490,inn=out(seg(0,.5,t)),fan=back(seg(.62,1.0,t)),live=back(seg(1.35,1.75,t)),b=beat(t),sw=seg(1.5,1.9,t);
 const grn=k.memo('printed',()=>recolour(k.face(0),[['color','#3f8a5a'],['multiply','#b9d9b8']]));
 k.shade(CX,GR+14,900*inn,.35);
 for(const i of[-2,2,-1,1])if(t>.6)k.at(CX,cy+H*.62,()=>k.img('note',-W/2,-H*1.12,W,H),{turn:i*.135*fan+Math.sin(t*2.1*PI+i)*.014*sw});
 const fly=(t0,sd,n)=>k.bits(n,CX,cy-30,t-t0,(i,x,y,q,a,r)=>k.at(x,y,()=>k.img('note',-62,-62*H/W,124,124*H/W),{turn:q*.35,sx:1,sy:Math.max(.12,Math.abs(Math.cos(q*.9))),a}),{pow:1000,up:1050,g:1100,life:2.6,seed:sd});fly(1.38,4,20);fly(2.2,9,14);
 k.at(lerp(-700,CX,inn),cy+b.dy*.25*sw,()=>{k.img('note',-W/2,-H/2,W,H);
  if(live<=0)k.clip(x=>x.ellipse(OV[0]*W,OV[1]*H,OV[2]*W,OV[3]*H,0,0,TAU),()=>k.ch(OV[0]*W,OV[1]*H+58,170,{pic:grn}));
  else k.ch(OV[0]*W,OV[1]*H+58-10*live+b.dy*sw,lerp(170,262,live),{turn:b.turn*sw,sy:1+(b.sy-1)*sw,f:sw?b.f:0})},{turn:(1-inn)*-5.2+damp(t,.5,18,6)*.06+Math.sin(t*2.1*PI)*.022*sw,sx:1+damp(t,.5,20,7)*.05});
}},
strip: { wide:1240,side:640, T:4.8,qt:2.45,use:['n0','n1','n2','n3','n4','n5'],draw(k,t){const {X}=k,b=beat(t);
 const L=[[2,960,300,470,.1],[1,700,330,400,.22],[3,1220,330,400,.3],[5,500,420,350,.42],[0,1420,420,350,.5]];
 k.shade(CX,GR+16,1100*seg(.1,.7,t),.5);
 L.forEach(([n,x,top,h,t0],j)=>{const im=k.P['n'+n],s=h/im.height,w=im.width*s,p=popUp(t,t0,.42)*900,sway=Math.sin(t*2.1*PI+(j%2?PI:0))*.055*seg(t0+.4,t0+.8,t),y=GR+10+p;
  k.at(x,y,()=>{const hh=GR+10-top;const g=X.createLinearGradient(-9,0,9,0);g.addColorStop(0,'#8a5a14');g.addColorStop(.4,'#ffdf8a');g.addColorStop(1,'#a86f1c');X.fillStyle=g;X.fillRect(-9,-hh+h-24,18,Math.max(0,hh-h+24));X.save();X.translate(-w*BASE[n],-hh);X.scale(s,s);k.img(im,0,0);
   const on=t>t0+.35;BULBS['n'+n].forEach(([bx,by],i)=>{if(on&&(i+Math.floor(t*8.4)+j)%2)k.glow(bx,by,46,'255,214,120',.8);else{X.fillStyle='rgba(60,25,10,.4)';X.beginPath();X.arc(bx,by,11,0,TAU);X.fill()}});X.restore()},{turn:sway})});
 const u=seg(.85,1.3,t);if(t>.85){const land=damp(t,1.3,14,5);k.shade(CX,GR+12,320*u,.55);k.ch(CX+Math.sin(t*2.1*PI)*44*seg(1.5,1.9,t),lerp(-300,GR-118,u*u)+(t>1.4?b.dy*1.2:-Math.abs(land)*40),262,{turn:t>1.4?b.turn*1.2:(1-u)*-4,sy:t>1.4?b.sy:1-.16*Math.exp(-Math.max(0,t-1.3)*9)*(t>1.3?1:0),f:t>1.4?b.f:0})}
 if(t>1.3)for(let i=0;i<8;i++){const q=seg(1.3,1.7,t);k.at(CX,GR-60,()=>{X.fillStyle='#ffe9b0';X.fillRect(150+out(q)*130,-5,60*(1-q),10)},{turn:-PI*(i+.5)/8})}}},
wave: { wide:1500,side:760, T:4.8,qt:2.55,use:['cback','cface'],draw(k,t){const {X}=k,N=34,x0=330,x1=1590,wy=(x,tt)=>585+Math.sin((x-960)/205-tt*4.2)*82*seg(0,.8,tt),sl=(x,tt)=>Math.atan2(wy(x+8,tt)-wy(x-8,tt),16);
 k.shade(CX,GR+20,1000*seg(.2,.9,t),.4);
 const X0=t<1.3?lerp(-160,960,out(seg(.35,1.3,t))):960+Math.sin((t-1.3)*1.7)*90,air=seg(1.95,2.5,t),jy=Math.sin(air*PI)*190,hold=air>0&&air<1;
 const card1=i=>{const u=i/(N-1),xe=lerp(x0,x1,u),d=u*.55,a=seg(d*.8,d*.8+.32,t),lv=seg(4.35+u*.25,4.6+u*.25,t),x=lerp(-260,xe,out(a))+lv*0,y=wy(x,t);if(a<=0)return;card(k,x,y,205,sl(x,t)*.75+.1,i%3==1?1:0,(k,w,h)=>{const L=['A','7','Q','4','K','9'][i%6];const r=i%2;const g=k.X;g.textAlign='center';g.textBaseline='middle';for(const s of[0,1]){g.save();if(s)g.rotate(PI);g.fillStyle=r?'#c4161c':'#1d1d22';g.font=`400 ${h*.13}px "Alfa Slab One"`;g.fillText(L,-w/2+h*.12,-h/2+h*.13);g.restore()}r?heart(g,0,0,h*.15,'#c4161c'):spade(g,0,0,h*.15)})};
 if(t>2.5)k.bits(12,X0,wy(X0,t)-80,t-2.5,(i,x,y,q,a)=>card(k,x,y,86,q,i%2,(k,w,h)=>heart(k.X,0,0,h*.2,'#c4161c'),{a}),{pow:560,up:760,g:1700,life:1.5,seed:7});
 const at=Math.floor((X0-x0)/(x1-x0)*(N-1));for(let i=0;i<N;i++){card1(i);if(i==clamp(at-1,0,N-1)&&t>.35){const y=wy(X0,t);k.ch(X0,y-190-jy,235,{turn:sl(X0,t)*.8+(hold?-ease(air)*TAU:0),f:hold?0:[0,7,14,7][Math.floor(t*4)%4],shock:false})}}
}}
};
/* ======================= WRONG ======================= */
export const WRONG = {
rake: { wide:1000,side:420,left:1,hit:1.15, T:4.9,qt:2.0,use:['rake','pile'],draw(k,t){const {X}=k,g=GR,p=popUp(t,0,.45)*700,D=235;
 const x0=CX,push=E(1.15,1.5,t)*150+E(1.95,2.3,t)*70+seg(3.75,4.35,t)**2*1500,x=x0-push+(t>2.3&&t<3.75?Math.sin(t*34)*3:0),mv=(t>1.15&&t<1.5)||(t>1.95&&t<2.3)||t>3.75;
 const hx=t<1.15?lerp(2100,x0+262,E(.75,1.15,t)):x+262;
 k.shade(x,g+6,560,.5);
 k.ch(x+10,g-236+p*.8-(t<.9?Math.abs(damp(t,.4,10,3))*20:0),D,{shock:t>1.12,turn:t>1.12?(-.1-(mv?.14:0)+damp(t,1.15,16,3)*.12):Math.sin(t*3)*.05,f:0});
 k.p('pile',x,g+18+p,560,{ay:1});
 const h=330,s=h/541,yy=g-150,xx=hx-10;k.img('rake',0,0,300,541,xx,yy-h/2,300*s,h);k.img('rake',300,0,1300,541,xx+300*s-1,yy-h/2,2300,h);
 if(t>1.15)k.bits(12,x-150,g-20,t-1.17,(i,cx,cy,q)=>cy<g+30&&k.coin(cx,cy,20,q),{pow:420,up:620,g:2200,life:1.6,seed:3});
 if(t>3.75)k.bits(16,CX-240,g-20,t-3.78,(i,cx,cy,q)=>k.coin(cx,cy,20,q),{pow:520,up:760,g:2300,life:1.6,seed:8})}},
board: { wide:760,side:460,hit:1.25, T:4.8,qt:2.9,use:['board','dart'],draw(k,t){const {X}=k,S=570,by=455,up=fallIn(t,0,.42),ang=u=>TAU*3.02*(1-(1-seg(.45,2.35,u))**2.3),hits=[[1.25,1,-60],[1.42,-1,40],[1.65,1,90],[2.12,-1,-110]],jolt=hits.reduce((a,[h,d])=>a-damp(t,h,40,12)*9*d,0),slip=t>2.75?.26*(1-Math.exp(-(t-2.75)*5)*Math.cos((t-2.75)*13)):0;
 const px=CX-0,py=by-S*.46;
 X.save();X.translate(px+jolt,py-up*900);X.rotate(slip);X.translate(0,S*.46);
 k.at(0,14,()=>{X.fillStyle='rgba(0,0,0,.38)';X.beginPath();X.arc(0,0,S*.502,0,TAU);X.fill()});
 const a=ang(t);
 const dart=(d,y,off,sh)=>{const R0=Math.sqrt((S/2)**2-y*y),w=240,h=w*223/757;k.at(d*(R0-26+off),y,()=>k.img('dart',0,-h/2,w,h),{sx:d,turn:sh})};
 for(const [h,d,y] of hits)if(t>=h)k.at(0,0,()=>dart(d,y,0,damp(t,h,60,7)*.09),{turn:a-ang(h)});
 k.at(0,0,()=>k.img('board',-S/2,-S/2,S,S),{turn:a});
 k.ch(0,14,235,{shock:t>1.05,turn:a+(t>2.35?Math.sin(t*3)*.03:0)});
 X.fillStyle='#e8b93c';X.beginPath();X.arc(0,-S*.46,11,0,TAU);X.fill();X.restore();
 X.save();X.translate(CX,by);for(const [h,d,y] of hits)if(t<h&&t>h-.24){const u=seg(h-.24,h,t);dart(d,y,(1-u)*900,0)}X.restore()}},
house: { wide:900,side:480,hit:2.05, T:4.9,qt:3.05,use:['cback','cface'],draw(k,t){const {X}=k,g=GR-8,h=168,RH=150,DOWN=2.05,wob=(t>1.15&&t<DOWN)?Math.sin(t*(9+t*4))*.022*(t-1):0;
 const C=[];for(let r=0;r<3;r++){const n=3-r,yb=g-r*(RH+10);for(let i=0;i<n;i++){const x=CX+(i-(n-1)/2)*190;C.push([x-44,yb-RH/2,.27,.42,r],[x+44,yb-RH/2,-.27,.42,r])}if(r<2)for(let i=0;i<n-1;i++)C.push([CX+(i-(n-2)/2)*190,yb-RH-5,PI/2,.07,r])}
 k.shade(CX,g+4,760,.5);
 X.save();const F=t-DOWN;
 C.forEach(([x,y,a,sx,r],i)=>{const u=back(seg(.03+i*.038,.3+i*.038,t));let cx=x,cy=y+(1-u)*700,rot=a,sc=sx;const hh=g-y;
  if(F<0){cx+=wob*hh*1.4;rot+=wob}
  else{const f=Math.max(0,F-(2-r)*.03-rnd(i)*.06),T=Math.sqrt(2*Math.max(10,hh-10)/2600)+.12+rnd(i+3)*.18,q=Math.min(1,f/T),vx=(rnd(i+9)-.5)*760+(x-CX)*.7;cx+=vx*q*T;cy=lerp(y,g-6-rnd(i+4)*26,q*q)-Math.sin(q*PI)*110*rnd(i+5);rot=a+(rnd(i+7)-.5)*7*q;sc=lerp(sx,1,Math.min(1,q*2));X.save();X.translate(cx,cy);X.scale(1,lerp(1,.42,q*q));X.translate(-cx,-cy)}
  if(i%4==1)card(k,cx,cy,h,rot,1,(k,w,h)=>index(k,w,h,['7','2','4','9'][i>>2&3]),{sx:sc});else card(k,cx,cy,h,rot,0,null,{sx:sc});if(F>=0)X.restore()});
 X.restore();
 const top=g-3*RH-20-58,D=150;
 if(t<DOWN){const u=seg(.72,1.05,t);if(u>0)k.ch(CX+wob*620,lerp(-200,top,u*u)-Math.abs(damp(t,1.05,14,5))*24,D,{turn:wob*2.4,shock:t>1.55,sy:t>1.05?1-.14*Math.exp(-(t-1.05)*8):1})}
 else{const q=seg(.08,.5,F),D2=lerp(D,215,q),y=lerp(top,g-D2*.55,q*q)-(q>=1?Math.abs(Math.sin((F-.5)*8))*50*Math.exp(-(F-.5)*3.4):0);k.ch(CX,y,D2,{shock:F<1.9,turn:q<1?-q*.5:-.12*Math.exp(-(F-.5)*3),sy:q>=1?1-.2*Math.exp(-(F-.5)*7):1.05});
  const c=seg(.55,1.35,F);if(c>0){const y2=lerp(90,g-D2*.55-D2*.98,c);card(k,CX+Math.sin(c*9)*90*(1-c)+58,y2+40*c,150,Math.sin(c*9)*.5*(1-c)+.32*c,1,(k,w,h)=>{index(k,w,h,'2');heart(k.X,0,0,h*.13,'#c4161c')})}}}},
eight: { wide:1180,side:300,left:1,hit:1.33, T:4.7,qt:2.7,use:['ball'],draw(k,t){const {X}=k,g=GR+15,B=430,D=235,x=t<1.75?lerp(-420,1370,seg(.62,1.75,t)):1370-60*E(1.75,2.5,t),ON=1.33,OFF=1.62,fl=E(ON,ON+.1,t),pop=t>2.25?elastic(seg(2.25,2.95,t)):0,sy=lerp(lerp(1,.13,fl),1,pop),sx=lerp(lerp(1,1.42,fl),1,pop);
 const near=1-Math.min(1,Math.abs(x-CX)/300),by=g-B/2-34*Math.max(0,near)*fl;
 k.shade(CX,g+2,380,.5);k.shade(x,g+2,420,.5);
 const yy=popUp(t,0,.42)*700+(t>2.25&&t<2.6?-Math.sin(seg(2.25,2.6,t)*PI)*70:0);
 const body=()=>{k.at(CX+(t>ON&&t<2.25?Math.sin(t*50)*0:0),g+yy,()=>{k.ch(0,-D*.6,D,{shock:t>.95&&t<4,f:t>.6&&t<.95?-14:0,turn:t>2.95?Math.sin(t*3)*.05:0});
  if(t>ON+.15){X.save();X.globalAlpha=.94;X.translate(0,-D*1.0);X.rotate(-.18);X.fillStyle='#f6f4ee';X.beginPath();X.arc(0,0,36,0,TAU);X.fill();X.fillStyle='#17171a';X.font='400 50px "Alfa Slab One"';X.textAlign='center';X.textBaseline='middle';X.fillText('8',0,3);X.restore()}},{sx,sy})};
 body();
 const r=(x-1310)/(B/2);k.at(x,by,()=>{k.img('ball',-B/2,-B/2,B,B);k.clip(c=>c.arc(0,0,B*.27,0,TAU),()=>{X.rotate(r);k.img('ball',-B/2,-B/2,B,B)})});
 if(t>ON)k.bits(16,CX,g-10,t-ON,(i,cx,cy,q,a,z)=>k.puff(cx,Math.min(g,cy),34+z*30,.35*a,'235,228,215'),{pow:620,up:200,g:500,life:.7,seed:5});
 if(t>3)for(let i=0;i<3;i++){const q=t*3+i*TAU/3;k.star4(CX+Math.cos(q)*125,g-D*1.55+Math.sin(q)*26,24,.9)}}},
snap: { wide:1080,side:440,left:1,hit:1.55, T:4.9,qt:3.0,use:['sign'],draw(k,t){const {X}=k,W=760,s=W/1913,SNAP=1.55,up=fallIn(t,0,.42),px=1160,py=230,o=t-SNAP,a=o<0?Math.sin(t*2.1*PI)*.012+(t>1.2?Math.sin(t*60)*.012:0):-.89*(1-Math.exp(-o*2.1)*Math.cos(o*5.2));
 X.save();X.translate(px,py-up*900);X.rotate(a);X.scale(s,s);X.translate(-1415,-175);
 X.save();X.translate(1415,175);X.rotate(-a);for(let j=0;j<18;j++)k.img('sign',1390,2,50,132,-25,-173-(j+1)*132+132,50,132);X.restore();
 if(o<0)for(let j=0;j<18;j++)k.img('sign',486,2,50,132,486,2-j*132,50,132);
 k.clip(x=>{x.rect(-900,-900,3800,3000);x.rect(480,0,62,140)},()=>k.img('sign',0,0),'evenodd');
 const lit=t<.6?0:t<1.2?1:o<0?(rnd(Math.floor(t*22))>.4?1:0):(rnd(Math.floor(t*16))>.62&&o<1.4?1:0);
 BULBS.sign.forEach(([x,y],i)=>{const on=lit&&(o<0?(i+Math.floor(t*9))%3:rnd(i+3)>.5);if(on)k.glow(x,y,78,'255,210,120',.75);else{X.fillStyle='rgba(40,20,5,.58)';X.beginPath();X.arc(x,y,24,0,TAU);X.fill()}});
 X.font='400 250px "Alfa Slab One"';X.textAlign='center';X.textBaseline='middle';'GENIUS'.split('').forEach((ch,i)=>{const w=[210,190,212,128,214,186],xx=956-570+w.slice(0,i).reduce((q,v)=>q+v,0)+w[i]/2,dead=o>0&&(i!=3)&&rnd(i+1)>.0;X.fillStyle=lit&&!dead?'#fff3c4':lit?'#8c7f63':'#3d4a78';if(lit&&!dead)k.glow(xx,565,190,'255,190,90',.35);X.fillText(ch,xx,570)});
 if(o<.12){const pu=seg(.55,.9,t);if(t>.55){X.save();X.translate(956,-30-(1-pu*pu)*900);X.scale(1/s*.4,1/s*.4);k.ch(0,o>0?-20:0,400*.95,{turn:Math.sin(t*2.1*PI)*.1,shock:t>1.25});X.restore()}}
 X.restore();
 // the chain that let go
 if(o>0){for(let j=0;j<4;j++)k.at(px-368+j*4,-20-o*300+Math.sin(o*20+j)*6,()=>k.img('sign',486,2,50,132,-10,j*50,20,52),{turn:Math.sin(o*16)*.2,a:1-seg(.4,.7,o)});
  k.bits(16,px-368,230,o,(i,x,y,q,al)=>{X.fillStyle=`rgba(255,226,140,${al})`;X.fillRect(x,y,9,9)},{pow:420,up:420,g:1500,life:.8,seed:2});
  // the player slides off and lands
  const sx=px-181,u=seg(.12,.62,o),x=o<.12?sx:lerp(sx,650,u),y=lerp(195,GR-95,u*u)-(o>.62?Math.abs(Math.sin((o-.62)*7.5))*62*Math.exp(-(o-.62)*3):0);if(o>=.12){k.shade(650,GR+12,260*u,.5);k.ch(x,y,lerp(152,215,u),{shock:o<2.4,turn:u<1?-u*TAU:-.12*Math.exp(-(o-.62)*2),sy:u>=1?1-.2*Math.exp(-(o-.62)*8):1})}
  if(o>.8)for(let i=0;i<3;i++){const q=t*3.4+i*TAU/3;k.star4(650+Math.cos(q)*120,GR-390+Math.sin(q)*24,26,.9)}}}},
wings: { wide:900,side:330,hit:1.35, T:4.9,qt:3.0,use:['wad','wing'],draw(k,t){const {X}=k,W=330,H=W*k.P.wad.height/k.P.wad.width,N=4,st=H*.86,go=[1.35,1.7,2.05,2.4];
 const p=i=>popUp(t,.04+i*.07,.4)*800;let drop=0;
 k.shade(CX,GR+14,460,.5);
 const wad=(x,y,open,flap,turn,a=1)=>k.at(x,y,()=>{if(open>0)for(const d of[-1,1])k.at(d*W*.44,-H*.1,()=>{const w=170*open,h=w*k.P.wing.height/k.P.wing.width;k.img('wing',0,-h*.75,w,h)},{sx:d,turn:d*flap});k.img('wad',-W/2,-H/2,W,H)},{turn,a});
 // bottom bundle flies first, so everything above drops
 const gone=go.map(g=>seg(g,g+.16,t));
 for(let i=0;i<N;i++){const lvl=i-gone.slice(0,i).reduce((a,v)=>a+v*v,0),y0=GR+8-H/2-lvl*st+p(i),op=back(seg(go[i]-.42,go[i]-.14,t)),fl=Math.sin(t*34+i)*.55;if(t<go[i])wad(CX+Math.sin(i*2.3)*9,y0+Math.sin(t*30)*op*3,op,fl,0);else{const u=(t-go[i])/1.15,d=i%2?1:-1;if(u<1.25)wad(CX+d*(u*560+Math.max(0,u-.3)*620),y0-Math.sin(Math.min(1,u*1.3)*1.6)*330*u-u*u*280,1,fl,d*.18)}}
 const lvl=N-gone.reduce((a,v)=>a+v*v,0),jolt=go.reduce((a,g)=>a+Math.abs(damp(t,g+.16,18,9))*20,0),y=GR+8-lvl*st*.985-(lvl>.02?0:0)-92+popUp(t,.3,.42)*900;
 const b=beat(t),calm=t<.95&&t>.72?1:0;k.ch(CX,y-jolt+(calm?b.dy*.6:0),195,{turn:calm?b.turn:t>2.6?-.1+Math.sin(t*2)*.03:Math.sin(t*26)*.03,shock:t>1.0&&t<4,f:0,sy:t>2.56?1-.22*Math.exp(-(t-2.56)*8):1});
 const c=seg(2.75,3.25,t);if(c>0){const cy=lerp(-80,GR-22,c*c)-(c>=1?Math.abs(Math.sin((t-3.25)*9))*70*Math.exp(-(t-3.25)*3):0);k.coin(CX+190,cy,28,t*9*Math.max(.0,1-seg(3.3,4.6,t)*.98))}}},
disco: { wide:900,side:330,hit:2.02, T:5,qt:2.9,use:['mirror'],draw(k,t){const {X}=k,B=330,HIT=2.02,FALL=1.72,b=beat(t),dance=seg(.4,.6,t)*(t<FALL?1:0),wear=t>HIT;
 // spots of light going round
 const on=seg(.35,.7,t)*(t<FALL?1:.55);for(let i=0;i<20;i++){const a=i*2.4+t*.9,r=170+rnd(i)*400,x=CX+Math.cos(a)*r*1.35,y=500+Math.sin(a*1.0)*r*.62,c=['255,120,190','120,220,255','255,220,120','170,255,170'][i%4];if(y<GR-20)k.at(x,y,()=>{X.fillStyle=`rgba(${c},${.6*on})`;X.beginPath();X.ellipse(0,0,30,19,0,0,TAU);X.fill()},{turn:a})}
 k.shade(CX,GR+14,400,.55);
 const by=t<FALL?250-fallIn(t,.1,.45)*600:lerp(250,GR-190,seg(FALL,HIT,t)**2),spin=Math.floor(t*10)%2;
 const ball=(x,y,turn=0,sy=1,d=B)=>k.at(x,y,()=>{k.img('mirror',-d*MB[0],-d*MB[1],d*MB[2],d*MB[3]);for(let i=0;i<7;i++){const q=(t*1.4+rnd(i))%1;k.star4((rnd(i+Math.floor(t*1.4+rnd(i))*7)-.5)*d*.75,(rnd(i+3+Math.floor(t*1.4+rnd(i))*5)-.5)*d*.7,34,Math.sin(q*PI)**4)}},{turn,sy});
 if(t<FALL){X.fillStyle='#d9b25a';X.fillRect(CX-3,-900,6,by+750)}else if(t<FALL+.5)k.at(CX,-20-(t-FALL)*260,()=>{X.fillStyle='#d9b25a';X.fillRect(-3,0,6,180)},{turn:Math.sin(t*22)*.12});
 const p=popUp(t,0,.42)*650;
 if(!wear){k.ch(CX+Math.sin(t*2.1*PI)*78*dance,GR-118+p+b.dy*1.3*dance,232,{turn:b.turn*1.4*dance,sy:1+(b.sy-1)*dance,f:dance?b.f:0,shock:t>FALL});ball(CX,by)}
 else{const o=t-HIT,sq=1-.34*Math.exp(-o*7)*Math.cos(o*16),sad=o>1?beat(t*.5):{dy:0,turn:0};X.save();X.translate(CX,GR+12);X.scale(2-sq,sq);X.rotate(sad.turn*.8);const y=-172+sad.dy*.5;ball(0,y,0,1,370);X.fillStyle='rgba(12,14,24,.75)';X.beginPath();X.arc(0,y+22,112,0,TAU);X.fill();k.clip(x=>x.arc(0,y+22,112,0,TAU),()=>k.ch(0,y+30,228,{shock:o<2.4}));X.strokeStyle='rgba(235,240,255,.85)';X.lineWidth=7;X.beginPath();X.arc(0,y+22,113,0,TAU);X.stroke();X.restore();
  k.bits(22,CX,GR-200,o,(i,x,y,q,a)=>k.at(x,y,()=>{X.fillStyle=['#e8eefc','#aab6d2','#ffffff'][i%3];X.fillRect(-9,-9,18,18*Math.abs(Math.cos(q))+2)},{turn:q,a}),{pow:640,up:760,g:2200,life:1.5,seed:6})}}},
clap: { wide:900,side:330,hit:1.05, T:4.8,qt:2.75,use:['cback','cface'],draw(k,t){const {X}=k,HIT=1.05,H=470,cy=500,b=beat(t),o=t-HIT;
 const face=(k,w,h)=>{const g=k.X;for(const s of[0,1]){g.save();if(s)g.rotate(PI);g.fillStyle='#1d1d22';g.textAlign='center';g.textBaseline='middle';g.font=`400 ${h*.12}px "Alfa Slab One"`;g.fillText('2',-w/2+h*.11,-h/2+h*.12);club(g,-w/2+h*.11,-h/2+h*.215,h*.03);g.restore()}
  k.clip(q=>q.rect(-w/2,-h/2,w,h),()=>k.ch(0,h*.06+(t>2.6?Math.sin(t*5)*4:0),w*.47,{shock:t<4.05&&!(t>2.9&&t<3.05),turn:t>2.4?Math.sin(t*2.1*PI)*.07:0}))};
 k.shade(CX,GR+14,420,.5);
 if(o<.02){const sq=seg(HIT-.06,HIT+.02,t);k.ch(CX,GR-150+popUp(t,0,.4)*650+b.dy*seg(.4,.55,t),240,{turn:b.turn*seg(.4,.55,t),shock:t>.72,sx:1-.8*sq,sy:1+.3*sq,f:t<.72?b.f:0})}
 if(o<.5){const u=seg(.55,HIT,t)**2.2,sep=o<0?lerp(1250,10,u):10;for(const d of[-1,1])card(k,CX+d*sep,cy+30,H,d*(1-u)*.22+(o>0?Math.sin(o*50)*.03*(1-o*2):0),0,null,{sx:o<0?lerp(.5,.24,u):lerp(.24,.32,seg(0,.2,o))});
  if(o>0)for(let i=0;i<10;i++){const q=seg(0,.3,o);k.at(CX,cy+30,()=>{X.fillStyle='#fff1c9';X.fillRect(150+out(q)*200,-6,90*(1-q),12)},{turn:i*TAU/10+.3})}}
 else{const u=seg(.5,1.35,o),q=out(u),turns=3*q,ph=turns*PI,c=Math.cos(ph),fr=c<0,w=H*413/580,y=cy+20-Math.sin(u*PI)*70-(o>1.35?Math.abs(damp(t,HIT+1.35,12,5))*26:0),tilt=o>1.35?-.07+damp(t,HIT+1.35,12,4)*.07:0;k.at(CX,y,()=>{k.img(fr?'cface':'cback',-w/2,-H/2,w,H);if(fr)face(k,w,H)},{sx:Math.max(.03,Math.abs(c)),turn:tilt});}
 if(o>1.3)k.bits(12,CX,cy,o-1.3,(i,x,y,q,a)=>k.at(x,y,()=>club(X,0,0,20),{turn:q*.5,a}),{pow:560,up:700,g:1700,life:1.4,seed:5})}}
};
/** What is heard: [sound, seconds in, loudness, cut off after]. */
export const SOUNDS = {
  slot: [["hammer", 0.18, 0.7], ["stamp", 0.6, 1], ["reels", 0.72, 2.2, 1.6], ["reelstop", 1.45, 1], ["reelstop", 1.81, 1], ["reelstop", 2.17, 1.2], ["jackpot", 2.35, 0.9], ["coins", 2.5, 0.5, 2], ["boing", 2.45, 0.4], ["right", 2.75, 0.6]],
  sign: [["tower", 0, 0.35, 0.45], ["clash", 0.42, 1], ["ringbox", 0.42, 0.8], ["neon", 0.7, 0.7, 0.5], ["fall", 1, 0.5], ["hammer", 1.35, 0.9], ["ringbox", 1.4, 0.6], ["bulbs", 1.6, 1.1], ["neon", 1.7, 0.6], ["right", 2.2, 0.9], ["applause", 2.4, 0.4, 1.9]],
  dice: [["tile", 0.12, 2], ["tile", 0.36, 2], ["tile", 0.6, 2], ["tile", 0.8, 2], ["hammer", 0.95, 1.4], ["slap", 0.95, 1], ["boing", 0.97, 0.9], ["swipe", 1.2, 0.5], ["stamp", 1.9, 1], ["coins", 1.95, 0.5, 2], ["right", 2.4, 0.9]],
  royal: [["boing", 0, 0.5], ["riffle", 0.35, 2.6, 0.6], ["swipe", 0.97, 0.6], ["swipe", 1.14, 0.6], ["swipe", 1.31, 0.6], ["swipe", 1.48, 0.6], ["swipe", 1.65, 0.6], ["stamp", 1.75, 0.8], ["harp", 2, 0.8], ["victory", 2.15, 0.5, 2.3]],
  fan: [["curtain", 0, 1], ["swipe", 0.1, 0.8], ["as-band", 0.1, 0.75, 4.6], ["boing", 0.05, 0.4], ["swipe", 0.75, 0.7], ["right", 2.2, 0.5], ["applause", 2.4, 0.45, 2.2]],
  note: [["swipe", 0, 1], ["stamp", 0.45, 1], ["riffle", 0.6, 2.4, 0.5], ["register", 1.35, 0.9], ["as-band", 1.35, 0.6, 3], ["riffle", 1.4, 2, 1], ["right", 2.5, 0.5]],
  strip: [["swipe", 0.1, 0.6], ["stamp", 0.4, 0.7], ["swipe", 0.22, 0.6], ["stamp", 0.52, 0.7], ["swipe", 0.3, 0.6], ["stamp", 0.6, 0.7], ["swipe", 0.42, 0.6], ["stamp", 0.72, 0.7], ["swipe", 0.5, 0.6], ["stamp", 0.8, 0.7], ["neon", 0.5, 0.7, 0.8], ["fall", 0.9, 0.5], ["hammer", 1.3, 1], ["as-band", 1.35, 0.7, 3.2], ["bulbs", 1.35, 0.8], ["right", 2.45, 0.5]],
  wave: [["riffle", 0, 2.8], ["riffle", 0.45, 2.2], ["as-disco", 0.6, 0.65, 3.9], ["swipe", 1.95, 1], ["boing", 2.45, 0.5], ["right", 2.55, 0.8], ["riffle", 2.5, 2]],
  rake: [["coins", 0.1, 0.45, 0.7], ["slide", 0.7, 1.4, 0.5], ["hammer", 1.15, 0.9], ["slide", 1.15, 1.6, 0.5], ["coins", 1.18, 0.4, 0.7], ["slide", 1.95, 1.4, 0.5], ["awww", 2, 0.6], ["slide", 3.75, 2, 0.7], ["coins", 3.8, 0.6, 1], ["wrong", 2, 0.3]],
  board: [["tower", 0, 0.35, 0.45], ["hammer", 0.42, 0.9], ["reels", 0.45, 1.6, 1.9], ["swipe", 1.08, 0.8], ["stamp", 1.25, 1.7], ["snap", 1.25, 1.3], ["swipe", 1.25, 0.8], ["stamp", 1.42, 1.7], ["snap", 1.42, 1.3], ["swipe", 1.48, 0.8], ["stamp", 1.65, 1.7], ["snap", 1.65, 1.3], ["swipe", 1.95, 0.8], ["stamp", 2.12, 1.7], ["snap", 2.12, 1.3], ["ringbox", 2.75, 0.9], ["hammer", 2.78, 0.6], ["awww", 2.95, 0.8]],
  house: [["riffle", 0.05, 2.4, 0.75], ["stamp", 1.05, 0.8], ["tension", 1.15, 0.5, 0.9], ["lc-deal", 2.05, 0.9], ["riffle", 2.08, 2.6, 0.9], ["hammer", 2.55, 1], ["fall", 3, 0.4], ["slap", 3.4, 1], ["awww", 3.55, 0.8]],
  eight: [["boing", 0, 0.5], ["tower", 0.62, 0.6, 1], ["m-strike", 0.6, 0.5, 0.75], ["gasp", 0.9, 0.6], ["splat", 1.33, 0.7, 0.6], ["hammer", 1.33, 1.2], ["ball", 1.72, 1.5], ["boing", 2.25, 1.1], ["awww", 2.75, 0.8]],
  snap: [["tower", 0, 0.35, 0.45], ["clash", 0.42, 1], ["ringbox", 0.42, 0.8], ["neon", 0.6, 0.8, 0.7], ["hammer", 0.9, 0.6], ["neon", 1.2, 0.6, 0.35], ["clash", 1.55, 1.4], ["snap", 1.55, 1.5], ["slide", 1.6, 1.4], ["fall", 1.75, 0.8], ["hammer", 2.17, 1.3], ["boing", 2.17, 0.7], ["awww", 2.9, 0.8]],
  wings: [["stamp", 0.3, 0.6], ["stamp", 0.38, 0.6], ["stamp", 0.45, 0.7], ["hammer", 0.7, 0.5], ["gasp", 1, 0.7], ["as-pigeon", 0.75, 0.9, 1.7], ["as-pigeon", 1.9, 0.6, 1.1], ["swipe", 1.35, 0.9], ["swipe", 1.7, 0.9], ["swipe", 2.05, 0.9], ["swipe", 2.4, 0.9], ["hammer", 1.51, 0.6], ["hammer", 1.86, 0.6], ["hammer", 2.21, 0.6], ["hammer", 2.56, 0.6], ["ball", 3.25, 1.4], ["ringbox", 3.27, 0.6], ["awww", 3.1, 0.8]],
  disco: [["as-disco", 0, 0.95, 1.9], ["snap", 1.72, 1.6], ["slide", 1.72, 1, 0.3], ["hammer", 2.02, 1.4], ["glass", 2.02, 0.6, 1.2], ["boing", 2.1, 0.6], ["awww", 2.9, 0.8]],
  clap: [["boing", 0, 0.5], ["gasp", 0.65, 0.6], ["tower", 0.55, 0.6, 0.5], ["slap", 1.05, 2], ["hammer", 1.05, 1.1], ["riffle", 1.5, 2.4, 0.95], ["stamp", 2.4, 1.1], ["wrong", 2.75, 0.35], ["awww", 2.85, 0.7]],
};
export { beat, popUp, damp, back, seg, TAU, rnd, out, lerp };
