import * as T from 'three';
export {T};
const V0=['500','200','x2','ABDUCTED','300','800','STEAL','250','600','ABDUCTED','400','1000'];
const COL=['#2fa845','#1788c2','#7a3fd0','#ec861a'];
const img=u=>new Promise(r=>{const i=new Image;i.onload=()=>r(i);i.src=u});
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
export async function make(canvas,W=1920,H=1080,V=V0){
 const R=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true,premultipliedAlpha:true});R.setSize(W,H,false);R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=1;
 const S=new T.Scene,cam=new T.PerspectiveCamera(25,16/9,.1,400);cam.position.z=4.5/Math.tan(12.5*Math.PI/180);
 // what the chrome reflects: the night field, a moon-white strip overhead, green glow below
 const f=await img('field.jpg');
 const env=cv(1024,512,(g)=>{g.drawImage(f,0,0,1024,512);g.globalCompositeOperation='screen';let q=g.createLinearGradient(0,0,0,512);q.addColorStop(0,'#5a7ca8');q.addColorStop(.42,'#16303c');q.addColorStop(.56,'#2c8f62');q.addColorStop(1,'#0c3a22');g.fillStyle=q;g.fillRect(0,0,1024,512);g.globalCompositeOperation='source-over';g.filter='blur(7px)';g.fillStyle='#fff';g.fillRect(180,70,250,46);g.fillRect(640,95,190,34);g.fillStyle='#c9ffe0';g.fillRect(470,300,130,22);g.fillStyle='#bfe0ff';g.fillRect(900,150,60,90)});
 const et=new T.CanvasTexture(env);et.mapping=T.EquirectangularReflectionMapping;et.colorSpace=T.SRGBColorSpace;const pm=new T.PMREMGenerator(R);S.environment=pm.fromEquirectangular(et).texture;S.environmentIntensity=1.25;
 const key=new T.DirectionalLight('#dff0ff',1.5);key.position.set(-6,9,9);S.add(key);const rim=new T.DirectionalLight('#6dffa0',1.6);rim.position.set(5,-6,3);S.add(rim);
 const G=new T.Group;S.add(G); // the saucer, radius 1, up is +y, the wheel is underneath
 // panels and rivets for the hull
 const pan=cv(2048,512,(g,w,h)=>{g.fillStyle='#d2d9dc';g.fillRect(0,0,w,h);for(let i=0;i<24;i++){g.fillStyle=i%2?'#c3ccd0':'#dbe1e4';g.fillRect(i*w/24,0,w/24,h)}g.strokeStyle='#47525a';g.lineWidth=4;for(let i=0;i<24;i++){g.beginPath();g.moveTo(i*w/24,0);g.lineTo(i*w/24,h);g.stroke()}for(const y of[.28,.62]){g.beginPath();g.moveTo(0,y*h);g.lineTo(w,y*h);g.stroke()}g.fillStyle='#59646c';for(let i=0;i<96;i++)for(const y of[.24,.32,.66])g.beginPath(),g.arc((i+.5)*w/96,y*h,3.4,0,7),g.fill()});
 const pt=new T.CanvasTexture(pan);pt.colorSpace=T.SRGBColorSpace;pt.anisotropy=8;pt.wrapS=T.RepeatWrapping;
 const chrome=new T.MeshStandardMaterial({color:'#dfe6ea',metalness:1,roughness:.2,side:T.DoubleSide}),hull=new T.MeshStandardMaterial({map:pt,metalness:1,roughness:.27,side:T.DoubleSide}),dark=new T.MeshStandardMaterial({color:'#1a2228',metalness:.9,roughness:.35,side:T.DoubleSide});
 const lathe=(p,m,n=120)=>{const s=new T.SplineCurve(p.map(a=>new T.Vector2(...a))).getPoints(p.length*10);const o=new T.Mesh(new T.LatheGeometry(s,n),m);G.add(o);return o},ring=(p,m)=>{const o=new T.Mesh(new T.LatheGeometry(p.map(a=>new T.Vector2(...a)),120),m);G.add(o);return o};
 lathe([[.33,.3],[.42,.262],[.62,.19],[.84,.105],[1,.03]],hull);
 const tor=(r,t,y,m)=>{const o=new T.Mesh(new T.TorusGeometry(r,t,20,140),m);o.rotation.x=Math.PI/2;o.position.y=y;G.add(o)};
 tor(1,.026,.004,chrome);tor(.872,.017,-.045,chrome);tor(.335,.03,.3,chrome);tor(.4,.016,.275,dark);
 ring([[.995,-.02],[.975,-.045],[.885,-.045],[.872,-.03]],dark);
 // glass dome with the alien at the wheel
 const glass=new T.Mesh(new T.SphereGeometry(.325,48,24,0,Math.PI*2,0,Math.PI/2),new T.MeshPhysicalMaterial({color:'#9dffc4',metalness:0,roughness:.03,transparent:true,opacity:.24,envMapIntensity:2.4,depthWrite:false}));glass.position.y=.3;glass.scale.y=1.04;G.add(glass);
 const at=new T.CanvasTexture(await img('h-ufo.png'));at.colorSpace=T.SRGBColorSpace;const alien=new T.Mesh(new T.PlaneGeometry(.5,.5*at.image.height/at.image.width),new T.MeshBasicMaterial({map:at,transparent:true,alphaTest:.3}));alien.position.y=.43;G.add(alien);
 // the wheel
 const N=V.length,ic={};for(const v of V)if(v.i)ic[v.i]=await img(v.i+'.png');const face=cv(2048,2048,g=>{g.translate(1024,1024);V.forEach((v,i)=>{const P=v.i?v:null;if(P)v=v.t;const bad=v=='ABDUCTED',k=v=='1000',a=(i-.5)*Math.PI*2/N-Math.PI/2,b=a+Math.PI*2/N;const q=g.createRadialGradient(0,0,200,0,0,1024),c=new T.Color(bad?'#0c1216':k?'#f4b91c':P?'#c21fae':COL[i%4]);q.addColorStop(0,'#'+c.clone().multiplyScalar(.55).getHexString(T.SRGBColorSpace));q.addColorStop(.75,'#'+c.getHexString(T.SRGBColorSpace));q.addColorStop(1,'#'+c.clone().multiplyScalar(.7).getHexString(T.SRGBColorSpace));g.fillStyle=q;g.beginPath();g.moveTo(0,0);g.arc(0,0,1020,a,b);g.fill();g.save();g.rotate(i*Math.PI*2/N);if(P){const m=ic[P.i],z=300/Math.max(m.width,m.height);g.shadowColor='#000a';g.shadowBlur=16;g.drawImage(m,-m.width*z/2,-745-m.height*z/2,m.width*z,m.height*z);g.restore();return}g.translate(0,-620);g.rotate(-Math.PI/2);g.textAlign='center';g.textBaseline='middle';g.font=`800 ${v.length>7?124*Math.min(1,14/N):v.length>4?138:v.length>3?186*Math.min(1,14.5/N):216*Math.min(1,14.5/N)}px "Open Sans"`;g.shadowColor='#000a';g.shadowBlur=10;g.shadowOffsetY=7;g.fillStyle=bad?'#8dff5e':k?'#3a2200':'#fff';g.fillText(v,0,0);g.restore()});
  for(let i=0;i<N;i++){g.save();g.rotate((i-.5)*Math.PI*2/N);const q=g.createLinearGradient(-8,0,8,0);q.addColorStop(0,'#8c9aa2');q.addColorStop(.5,'#fff');q.addColorStop(1,'#7d8b93');g.fillStyle=q;g.fillRect(-7,-1024,14,1024);g.restore()}});
 const ft=new T.CanvasTexture(face);ft.colorSpace=T.SRGBColorSpace;ft.anisotropy=16;
 const under=new T.Group;under.rotation.x=Math.PI/2;under.position.y=-.03;G.add(under);const wheel=new T.Group;under.add(wheel);
 wheel.add(new T.Mesh(new T.CircleGeometry(.866,120),new T.MeshStandardMaterial({map:ft,emissiveMap:ft,emissive:'#fff',emissiveIntensity:.42,metalness:.1,roughness:.3})));
 for(let i=0;i<N;i++){const a=(i+.5)*Math.PI*2/N,p=new T.Mesh(new T.SphereGeometry(.018,16,12),chrome);p.position.set(Math.sin(a)*.828,Math.cos(a)*.828,.016);wheel.add(p)}
 const hub=new T.Mesh(new T.SphereGeometry(.13,40,20,0,Math.PI*2,0,Math.PI/2),chrome);hub.rotation.x=Math.PI/2;hub.scale.set(1,.7,1);under.add(hub);const hubr=new T.Mesh(new T.TorusGeometry(.135,.016,16,60),dark);under.add(hubr);
 // pointer: drops in over the edge once the wheel is showing
 const sh=new T.Shape;sh.moveTo(0,-.15);sh.lineTo(.062,.03);sh.absarc(0,.045,.064,-.2,Math.PI+.2,false);sh.lineTo(0,-.15);const ptr=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.03,bevelEnabled:true,bevelSize:.014,bevelThickness:.014,bevelSegments:4}),new T.MeshStandardMaterial({color:'#ffb400',metalness:.6,roughness:.25,emissive:'#ff9d00',emissiveIntensity:.75}));ptr.position.set(0,.8,.05);under.add(ptr);
 // lights: a ring underneath round the wheel, a ring on top of the hull; each has a glow sprite
 const glow=new T.CanvasTexture(cv(128,128,g=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'#fff');q.addColorStop(.16,'#ffffffb0');q.addColorStop(.4,'#ffffff30');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,128,128)}));
 const L=[];const bulb=(x,y,z,r,set,i,n)=>{const m=new T.MeshBasicMaterial({color:'#fff',toneMapped:false}),b=new T.Mesh(new T.SphereGeometry(r,18,14),m);b.position.set(x,y,z);const sm=new T.SpriteMaterial({map:glow,blending:T.AdditiveBlending,depthWrite:false,transparent:true,toneMapped:false}),s=new T.Sprite(sm);s.position.set(x*1.01,y+(set?.02:-.03),z*1.01);G.add(b,s);const c=new T.Mesh(new T.TorusGeometry(r*1.15,r*.28,10,24),chrome);c.rotation.x=Math.PI/2;c.position.set(x,y,z);G.add(c);L.push({m,sm,s,set,i,n,r})};
 for(let i=0;i<32;i++){const a=i/32*Math.PI*2;bulb(Math.sin(a)*.93,-.05,Math.cos(a)*.93,.024,0,i,32)}
 for(let i=0;i<20;i++){const a=i/20*Math.PI*2;bulb(Math.sin(a)*.8,.128,Math.cos(a)*.8,.042,1,i,20)}
 const C1=new T.Color('#57ff6a'),C2=new T.Color('#35d8ff'),C3=new T.Color('#ff4fd8'),RED=new T.Color('#ff3524'),YEL=new T.Color('#ffd84a'),c=new T.Color;
 // mode: 0 cruise chase, 1 fast spin chase, 2 abducted alarm, 3 win sparkle
 function lights(t,mode,power=1){const h=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5;return s-Math.floor(s)};
  for(const l of L){const u=l.i/l.n;let k;
   if(mode==2){k=(Math.floor(t*7)+l.i)%2?1:.06;c.copy(l.i%2?RED:C1)}
   else if(mode==3){k=h(l.i,Math.floor(t*14))>.45?1:.1;c.copy([C1,C2,C3,YEL][l.i%4])}
   else{const sp=mode==1?1.5:.55,d=(((u*(l.set?2:3)-t*sp*(l.set?-1:1)*1)%1)+1)%1;k=Math.pow(1-d,2.4);if(h(l.i,Math.floor(t*11))>.94)k=1;c.copy(C1).lerp(C2,.5+.5*Math.sin(u*Math.PI*4+t*2.2));if(mode==1&&(l.i+Math.floor(t*6))%4==0)c.copy(C3)}
   k*=power;l.m.color.copy(c).multiplyScalar(.1+k*1.1).lerp(new T.Color('#fff'),k*.55);l.sm.color.copy(c).multiplyScalar(k*1.1);const z=l.r*(4+8*k);l.s.scale.set(z,z,1)}}
 const eul=new T.Euler;
 // x,y in the 1600x900 page, r = radius in page pixels, tip 0 flat..1 on its side, yaw, roll in radians
 function pose({x,y,r,tip=0,roll=0,yaw=0,look=0,spin=0,pointer=0,flick=0,visible=true}){G.visible=visible;G.position.set((x-800)/100,(450-y)/100,0);G.scale.setScalar(r/100);G.rotation.set(0,0,0);const q=new T.Quaternion;q.setFromEuler(eul.set(0,0,roll));const q2=new T.Quaternion().setFromEuler(eul.set(look-(Math.PI/2+look)*tip,0,0)),q3=new T.Quaternion().setFromEuler(eul.set(0,yaw,0));G.quaternion.copy(q).multiply(q2).multiply(q3);alien.quaternion.copy(q3).invert();alien.visible=tip<.75;wheel.rotation.z=spin;ptr.visible=pointer>0;ptr.rotation.z=flick;ptr.position.y=.8+.5*(1-pointer);ptr.scale.setScalar(Math.max(.01,pointer))}
 return{pose,lights,draw:()=>R.render(S,cam),wheel,G,S,cam,R}
}
