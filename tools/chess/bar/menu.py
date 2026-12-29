"""The how to play page of Chess (Kevin 2026-12-30: "I love this for the quiet game thing.... but can we do a cool abstract image left of it", then then "image 2 for the
intro is fine", "the colour strips need to be a little bit less tall"): the three slanted slabs with their piece, and the sliced queen for the left. Usage: python3 tools/chess/bar/menu.py <project files
concepts/chess/poster/intro-page/src>   (reads left-pictures.png, writes site/brand/chess/bar/m/ and brief/chess.webp)"""
import sys, os
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../site/brand')
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
K=2;W,H=1600*K,900*K;r=np.random.default_rng(7);yy,xx=np.mgrid[0:H,0:W].astype('f4')/K
n=r.random((H,W),dtype='f4');nb=np.asarray(Image.fromarray((r.random((H,W))*255).astype('u1')).filter(ImageFilter.GaussianBlur(1.1))).astype('f4')/255;nb=(nb-nb.mean())/nb.std()*.22+.5;n=np.clip(n*.45+nb*.55,0,1)
RED=(206,42,30);CR=(243,226,190);TE=(30,104,110);INK=(17,15,18);GO=(217,169,78);DT=(12,52,58);DR=(112,16,16)
def poly(*p):
    m=Image.new('L',(W,H));ImageDraw.Draw(m).polygon([(x*K,y*K) for x,y in p],fill=255);return np.asarray(m.filter(ImageFilter.GaussianBlur(.8))).astype('f4')/255
def circ(x,y,q): return np.clip((q-np.hypot(xx-x,yy-y))*K+.5,0,1)
def fade(x0,y0,x1,y1): # 1 at the first point, 0 at the second, broken up into spray
    t=((xx-x0)*(x1-x0)+(yy-y0)*(y1-y0))/((x1-x0)**2+(y1-y0)**2);return np.clip((1.15-t*1.25-n*.62)/.22+.0,0,1)
class C: # a sheet you can see through
    def __init__(s): s.a=np.zeros((H,W,3),'f4');s.al=np.zeros((H,W),'f4')
    def put(s,m,col,g=5):
        o=m+s.al*(1-m);c=np.array(col,'f4')+(n[...,None]-.5)*g*2;s.a=np.where(o[...,None]>0,(c*m[...,None]+s.a*(s.al*(1-m))[...,None])/np.maximum(o,.001)[...,None],0);s.al=o
    def save(s,f,box): i=Image.fromarray(np.dstack([s.a,s.al*255]).clip(0,255).astype('u1')).crop([v*K for v in box]);i.resize(((box[2]-box[0])*3//2,(box[3]-box[1])*3//2),Image.LANCZOS).save(f,quality=88,method=6)
def pawn(c,x,y,z,clip,a=RED,d=DR): # a ball on a cone, one side lit
    b=poly((x-10*z,y-10*z),(x+10*z,y-10*z),(x+58*z,y+78*z),(x-58*z,y+78*z))*clip;c.put(b,d);c.put(b*(xx<x),a);c.put(b*(xx>=x)*fade(x,y,x+60*z,y+40*z),a)
    q=circ(x,y-34*z,36*z)*clip;c.put(q,d);c.put(q*fade(x-30*z,y-60*z,x+34*z,y-8*z),a)
def knight(c,x,y,z,clip,a=TE,d=DT): # three cuts of a horse
    P=lambda *p:poly(*[(x+u*z,y+v*z) for u,v in p])*clip
    b=P((-56,78),(-50,-14),(2,-72),(64,-8),(44,18),(6,2),(40,78));c.put(b,d);c.put(b*fade(x-55*z,y,x+35*z,y+20*z),a);c.put(P((2,-72),(64,-8),(44,18),(6,2)),a);c.put(P((2,-72),(64,-8),(24,-26)),d)
def king(c,x,y,z,clip,a=RED,d=DR): # only the cross and the shoulders
    P=lambda *p:poly(*[(x+u*z,y+v*z) for u,v in p])*clip
    # small cross, flared crown, narrow waist, wide foot
    b=np.maximum.reduce([P((-6,-92),(6,-92),(6,-56),(-6,-56)),P((-18,-81),(18,-81),(18,-69),(-18,-69)),P((-36,-58),(36,-58),(20,-14),(-20,-14)),P((-30,-9),(30,-9),(30,0),(-30,0)),P((-19,5),(19,5),(50,78),(-50,78))]);c.put(b,d);c.put(b*(xx<x),a);c.put(b*(xx>=x)*fade(x,y+30*z,x+55*z,y-10*z),a)
one=np.ones((H,W),'f4')
for i,(x,y,col,dk) in enumerate(((840,206,RED,DR),(890,392,CR,(222,196,148)),(940,578,TE,DT))):
    c=C();s=poly((x+34,y),(1640,y-26),(1640,y+122),(x-4,y+136));f=fade(1290,y,1640,y);c.put(s*f,col);c.put(s*f*poly((x+34,y),(x+190,y-8),(x+95,y+136),(x-4,y+136))*.75,dk)
    if i==0: pawn(c,905,277,.93,one,CR,(170,140,96))
    if i==1: knight(c,962,462,.93,one,TE,DT)
    if i==2: king(c,1014,648,.88,one,RED,DR)
    c.save(f'{OUT}/chess/bar/m/cut-{i+1}.webp',(x-16,y-30,1640,y+146))
a=np.asarray(Image.open(sys.argv[1]+'/left-pictures.png').convert('RGB')).astype(float);p=a[10:1330,698:1352];h,w=p.shape[:2];yy,xx=np.mgrid[0:h,0:w];e=np.minimum(np.minimum(xx,w-1-xx)/10,np.minimum(yy,h-1-yy)/12);e=np.clip((e*1.5-r.random((h,w))*.6)/.5,0,1)
al=np.clip((p.max(-1)-16)/70,0,1)*e;q=Image.fromarray(np.dstack([(p-11*(1-al[...,None]))/np.maximum(al[...,None],.05),al*255]).clip(0,255).astype('u1'));q.save(f'{OUT}/chess/bar/m/queen.webp',quality=88,method=6)
q.resize((327,660),Image.LANCZOS).save(f'{OUT}/brief/chess.webp',quality=88,method=6)
