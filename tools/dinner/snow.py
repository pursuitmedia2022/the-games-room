# the snow: one smooth bank that fades into the painted velvet and rope, a texture that travels with the sets, and a drift banked up against each set. Screen pixels, 1920 x 1080.
import numpy as np, json
from PIL import Image
from scipy.ndimage import gaussian_filter as gf, gaussian_filter1d as g1
rs=np.random.RandomState(4); X=np.arange(1920.)
ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
Y=np.full(1920,868.)
def noise(h,w,sy,sx):
    n=gf(rs.randn(h,w),(sy,sx),mode="wrap"); return n/n.std()
def tint(depth,slope,n):
    d=np.clip(depth,0,95)[...,None]; stops=[0,5,24,55,95]; cols=np.array([[255,250,238],[252,241,222],[238,223,202],[212,200,190],[186,178,178]],float)
    c=np.stack([np.interp(d[...,0],stops,cols[:,i]) for i in range(3)],-1)
    k=(np.clip(slope,-.5,.5)*70+n*3.2)[...,None]; return np.clip(c+k*np.array([1,.96,.86]),0,255)
def grain(h,w): 
    g=gf(rs.randn(h,w),.6,mode="wrap"); g/=g.std(); return g*3.2+(rs.rand(h,w)>.9965)*26
yy,xx=np.mgrid[0:1080,0:1920].astype(float)
# the bank and the footer in one picture (from y=780)
old=np.asarray(Image.open("v2/dr.png").convert("RGBA")).astype(float); full=np.zeros((1080,1920,4)); full[610:]=old[:470]
sl=-np.gradient(Y); c=tint(yy-Y[None],np.tile(sl*0,(1080,1)),noise(1080,1920,9,120)*.6)+grain(1080,1920)[...,None]; edge=ss(-1.2,1.2,yy-Y[None]-gf(rs.randn(1920),1.2)[None]*1.2)
m=ss(884,902,yy)[...,None]; al=np.where(yy<900,edge*255,full[...,3]); rgb=c*(1-m)+full[...,:3]*m
Image.fromarray(np.dstack([np.clip(rgb,0,255),al]).astype(np.uint8)[780:],"RGBA").save("v5/foot.png")
# mask for everything that travels on the bank: solid from the top edge to just above the rope
Image.fromarray(np.dstack([np.full((1080,1920,3),255),edge*(1-ss(880,900,yy))*255]).astype(np.uint8)[780:910],"RGBA").save("v5/mask.png")
# travelling texture, 2050 wide so that it joins up
n=noise(130,2050,7,60)*.7+noise(130,2050,3,22)*.3; g=grain(130,2050)/18; v=n*.075+g*.12; Image.fromarray(np.dstack([np.where(v[...,None]>0,[255,250,240],[120,112,128]),np.clip(np.abs(v),0,.5)*255]).astype(np.uint8),"RGBA").save("v5/tex.png")
D={"door":[(500,46,120),(1420,48,125),(960,9,330),(700,16,130),(1220,14,130)],"kitchen":[(490,42,120),(1460,42,130),(960,20,330)],"check":[(520,40,120),(1430,44,115),(960,16,330)],"table":[(385,42,120),(1555,44,120),(960,12,420)],"pick":[(960,6,300)],"drop":[(330,40,150),(1600,46,150),(960,6,300)],"end":[(960,26,360),(300,16,200),(1620,16,200)]}
S={"door":(.9,717),"kitchen":(.86,714),"check":(.84,684),"table":(.72,808+18/.72)}; tops={"bank":[round(v,1) for v in Y[::8]]}
for n,b in D.items():
    h=sum(a*np.exp(-((X-x)/w)**2) for x,a,w in b)*ss(150,400,X)*(1-ss(1530,1790,X))+30*np.exp(-np.abs((X-960)/690)**3.2)*ss(20,300,X)*(1-ss(1620,1900,X)); top=Y-h; sl=-np.gradient(g1(top,6)); tops[n]=[round(v,1) for v in top[::8]]
    lit=np.tile(sl*np.sign(960-X)*.0+np.abs(sl)*-.35,(1080,1)); c=tint((yy-top[None])*.85,lit,noise(1080,1920,8,50))+grain(1080,1920)[...,None]
    a=ss(-1.3,1.3,yy-top[None]-gf(rs.randn(1920),1.1)[None]*1.6)*(1-ss(10,52,yy-Y[None]))*ss(0,9,h)[None]
    Image.fromarray(np.dstack([np.clip(c,0,255),a*255]).astype(np.uint8)[740:920],"RGBA").save(f"v5/d-{n}.png")
    if n not in S: continue
    # the set: its snow in the same cream as the bank, darker where it goes down into the drift, with snow stuck to the foot of it
    k,fl=S[n]; im=np.asarray(Image.open("3.png" if n=="table" else f"v3/{n}s.png").convert("RGBA")).astype(float); H,W=im.shape[:2]; r,gg,bb=im[...,0],im[...,1],im[...,2]; L=.3*r+.55*gg+.15*bb
    w=(np.clip((bb-r+4)/26,0,1)*np.clip((L-95)/60,0,1))[...,None]*.85; cream=np.clip(L*1.06+6,0,255)[...,None]*np.array([1,.945,.875]); o=im[...,:3]*(1-w)+cream*w
    sx=960-W*k/2+np.arange(W)*k; sy=850-fl*k+np.arange(H)*k; t=np.interp(sx,X,top)[None]; dist=t-sy[:,None]
    o*=(1-.5*np.exp(-np.clip(dist,0,None)/16)*(1-w[...,0]*.5))[...,None]
    st=noise(H,W,2.2,3.5); wh=np.clip((st-.2-dist/9)*1.4,0,1)*(dist>-60)*.9; o=o*(1-wh[...,None])+np.array([240,226,206])*wh[...,None]
    al=im[...,3]*(1-ss(6,30,-dist)); Image.fromarray(np.dstack([np.clip(o,0,255),al]).astype(np.uint8),"RGBA").save(f"v5/{n}s.png")
json.dump(tops,open("v5/snow.json","w"))
