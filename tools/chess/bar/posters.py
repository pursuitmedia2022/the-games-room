"""The four winner's posters (Kevin 2026-12-30: "these are genuinely beautiful... can i use them all?"), cut into the pieces that lib/barposters.js moves.
Usage: python3 tools/chess/bar/posters.py <project files concepts/chess/poster/winning/src>   (reads abstract.png, writes site/brand/chess/bar/w/)
-w = red has won, as painted. -b = teal has won: red and teal change places. Prints PIECES for lib/barposters.js."""
import numpy as np, sys, os, json
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
A=np.asarray(Image.open(sys.argv[1]+'/abstract.png').convert('RGB')).astype(float);OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../site/brand/chess/bar/w');os.makedirs(OUT,exist_ok=True)
T,H,W=22,1308,474;P=[A[T:T+H,x:x+W] for x in (19,529,1042,1556)];yy,xx=np.mgrid[0:H,0:W].astype(float);rng=np.random.default_rng(3)
soft=lambda m,r:nd.gaussian_filter(m.astype(float),r)
def swap(p,force=None): # red <-> teal, cream stays (force = teal wherever it says so, for the greyish bits)
    r,g,b=p[...,0],p[...,1],p[...,2];top=np.maximum(p.max(-1),1);red=np.clip(((r-np.maximum(g,b))/top-.28)/.25,0,1)[...,None];teal=np.clip(((np.minimum(g,b)-r)/top-.04)/.14,0,1)[...,None]
    teal=teal if force is None else np.maximum(teal,force[...,None]);red=red if force is None else red*(1-force[...,None])
    q=p*(1-red)+np.dstack([r*.2,r*.6,r*.62])*red;return (q*(1-teal)+np.dstack([g*1.72,g*.36,g*.26])*teal).clip(0,255)
def save(p,m,name,box=None,both=True,force=None): # p on black, seen through m; how bright a speck is, is how solid it is
    for side in 'wb' if both else 'w':
        c=swap(p,force) if side=='b' else p;top=c.max(-1);al=np.clip((top-17)/70,0,1);rgb=np.where(al[...,None]>0,(c-12*(1-al[...,None]))/np.maximum(al[...,None],.05),0).clip(0,255)
        i=Image.fromarray(np.dstack([rgb,al*m*255]).clip(0,255).astype(np.uint8));i=i.crop(box) if box else i;i.save(f'{OUT}/{name}{"-"+side if both else ""}.webp',quality=88,method=6)
    print(name,i.size,box)
def isred(p): return np.clip(((p[...,0]-np.maximum(p[...,1],p[...,2]))/np.maximum(p.max(-1),1)-.3)/.2,0,1)
# 1  Long Live the King: the big king, and the little one that falls over
p=P[0];box=(200,1000,474,1130);d=soft(np.minimum(p[...,1],p[...,2])-p[...,0],1.6);b=soft(p.max(-1),1.2);zone=(yy>1000)&(yy<1118)&(xx>205)&(xx<440)
m=nd.binary_opening(zone&(d>1.5)&(b>21),iterations=2);l,n=nd.label(m);m=l==1+int(np.argmax(nd.sum(m,l,range(1,n+1))));m=nd.binary_fill_holes(nd.binary_closing(m,iterations=5));fall=soft(nd.binary_dilation(m,iterations=2),1)
save(np.clip(p*1.25,0,255),fall,'fallen',box,force=np.ones((H,W)));save(p,(1-np.clip(soft(nd.binary_dilation(m,iterations=8),3),0,1))*np.clip((1030-yy)/40,0,1),'king')
# 2  Cheers to the Winner: the rings made whole again (the poster cuts them off and the light lies over them), and the crown
p=P[1];S=760;C=S/2;v,u=np.mgrid[0:S,0:S].astype(float);OX,OY=240.,474. # middle of the rim, in the poster
dots=rng.random((S,S))*.6+.4*np.clip((soft(rng.random((S,S)),1)-.5)*3.4+.5,0,1);rngj=rng.random((S,S))-.5
def rings():
    # which pixels of the poster are free: not under the light, not the crown
    beam=Image.new('L',(W*2,H*2));ImageDraw.Draw(beam).polygon([(2*x,2*y) for x,y in ((243,458),(452,-60),(560,-60),(560,150))],fill=255);bm=nd.binary_dilation(np.asarray(beam.resize((W,H)))>10,iterations=9);free=~bm&(xx>4)&(xx<W-5)
    out=np.zeros((S,S,3));res=np.zeros((S,S),bool)
    X,Y=u-C+OX,v-C+OY
    for cx,cy,rmin,rmax in ((OX,OY,0,291),(243.,506.,0,222.5)): # the rim, then the drink inside it, which sits a little lower
        r=np.hypot(X-cx,Y-cy);t=np.arctan2(Y-cy,X-cx);todo=(r<rmax);
        pick={}
        for way in (1,-1): # the nearest free angle on either side, mirrored so the grain doesn't smear
            got=np.zeros((S,S),bool);col=np.zeros((S,S,3));far=np.zeros((S,S))
            for k in range(0,260):
                a=t+way*np.radians(k);sx,sy=cx+r*np.cos(a),cy+r*np.sin(a);ix,iy=np.rint(sx).astype(int),np.rint(sy).astype(int);ok=(ix>=0)&(ix<W)&(iy>=0)&(iy<H)&todo&~got;ok[ok]&=free[iy[ok],ix[ok]]
                b=t+way*np.radians(k+min(k,14)*np.where(k,1,0)+rngj*min(k,3));sx,sy=cx+r*np.cos(b),cy+r*np.sin(b);jx,jy=np.rint(sx).astype(int),np.rint(sy).astype(int);good=(jx>=0)&(jx<W)&(jy>=0)&(jy<H);good[good]&=free[jy[good],jx[good]]
                jx=np.where(good,jx,ix);jy=np.where(good,jy,iy);col[ok]=p[jy[ok],jx[ok]];far[ok]=k;got|=ok
            pick[way]=(col,far,got)
        (ca,fa,ga),(cb,fb,gb)=pick[1],pick[-1];w=np.where(ga&gb,fa/np.maximum(fa+fb,1),np.where(ga,0,1));got=ga|gb;w=w*w*(3-2*w);col=np.where((dots>w)[...,None],ca,cb) # one side sprayed into the other
        out[got]=col[got];res|=got
    return out,res
rg,_=rings();foot=np.zeros((S,S,3));X=(u-C+OX).astype(int);Y=(v-C+OY).astype(int);ok=(X>=0)&(X<W)&(Y>=0)&(Y<H);r=np.hypot(u-C,v-C);f=ok&(r>288)&(v>C+100);rg[f]=p[Y[f],X[f]]
cr=np.hypot(X-240,Y-522)<112;red=nd.binary_fill_holes(nd.binary_dilation(nd.binary_opening((isred(rg)>.35)&(rg[...,0]>55)&cr,iterations=1),iterations=5))
clean=rg.copy();clean[red]=np.array([11,11,12.])+rng.normal(0,2.2,(int(red.sum()),1));save(clean,np.ones((S,S)),'rings',force=np.clip((222-np.hypot(X-243,Y-506))/2,0,1)*(1-np.clip((clean[...,0]-clean[...,1]-2)/8,0,1)))
crown=p.copy();by,bx=430,150;m=(isred(p)>.3)&(p[...,0]>45)&(np.hypot(xx-240,yy-522)<112);m=soft(nd.binary_dilation(m,iterations=1),.8);save(crown,np.where(p[...,0]-p[...,2]>25,m,0),'crown',(160,415,320,585))
q=Image.new('L',(620,1240));ImageDraw.Draw(q).polygon([(300,1220),(0,0),(600,0)],fill=255);m=np.asarray(q.filter(ImageFilter.GaussianBlur(.8)).resize((310,620))).astype(float)/255;g=soft(rng.random((620,310)),.7);g=(g-g.mean())/g.std();w=np.array([247,226,184.])*(1+g[...,None]*.02);speck=np.clip((soft(rng.random((620,310)),.8)-.5)*9+.0,0,1);m=m*np.clip(1.02-(np.mgrid[0:620,0:310][0]<0)*1,0,1)*(1-.07*(speck>.86));save(w,m,'beam',None,False)
# 3  Poured by the Queen: the queen running into the wine, the wine in the glass, the glass
p=P[2];rd=np.clip(isred(p)*1.4,0,1)*(p[...,0]>24);inglass=(yy>703)&(xx>170);wine=inglass&(yy>707)
save(p,soft(rd*(yy<708),.4),'queen');save(p,soft(rd*(yy>=704)*(xx>170),.4),'wine',(170,700,474,860));g3=p*(1-np.clip(rd*2,0,1))[...,None];g3[634:656,284:336]=g3[634:656,228:280];save(g3,np.ones((H,W))*(xx>150)*(yy>630),'cup',(155,630,474,1060))
# 4  Checkmate: every square by itself, packed on one sheet
p=P[3];top=p.max(-1);l,n=nd.label(nd.binary_closing(nd.binary_opening(top>62,iterations=2),iterations=2));area=nd.sum(l>0,l,range(1,n+1));keep=[i+1 for i in range(n) if area[i]>30]
near=nd.distance_transform_edt(~np.isin(l,keep),return_indices=True);own=l[near[1][0],near[1][1]]*(near[0]<7);own[(own==0)&(xx>250)&(yy<230)&(top>24)]=l[tuple(near[1][:,120,430])]
spr=[]
for i in keep:
    m=own==i;y,x=np.where(m);spr.append((i,x.min(),y.min(),x.max()+1,y.max()+1))
spr.sort(key=lambda s:-(s[4]-s[2]));AW=700;sx=sy=rowh=0;at=[]
for i,x0,y0,x1,y1 in spr:
    if sx+x1-x0>AW: sx=0;sy+=rowh+3;rowh=0
    at.append((sx,sy));sx+=x1-x0+3;rowh=max(rowh,y1-y0)
sheet=np.zeros((sy+rowh,AW,3));mm=np.zeros((sy+rowh,AW));PC=[]
for (i,x0,y0,x1,y1),(ax,ay) in zip(spr,at): sheet[ay:ay+y1-y0,ax:ax+x1-x0]=p[y0:y1,x0:x1];mm[ay:ay+y1-y0,ax:ax+x1-x0]=(own[y0:y1,x0:x1]==i);PC.append([int(v) for v in (x0,y0,x1-x0,y1-y0,ax,ay)])
tl=np.zeros((sy+rowh,AW))
for x0,y0,w,h,ax,ay in PC:
    q=sheet[ay:ay+h,ax:ax+w];k=mm[ay:ay+h,ax:ax+w]>0;c=q[k].mean(0);tl[ay:ay+h,ax:ax+w]=float(c[1]>c[0]) 
save(sheet,mm,'squares',force=tl);print('const PIECES =',json.dumps(PC,separators=(',',':')),';')
