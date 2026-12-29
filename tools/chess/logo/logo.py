"""The Chess logo, painted as one airbrushed poster picture (Kevin 2026-12-30: "I like logo 3, but i like the light coming across like logo 1... could you merge the two please").
Usage: python3 tools/chess/logo/logo.py <project files concepts/chess/poster/logos/src> [out folder]
Cuts logo 3 out of fused4.png into the pieces of martiniLogo in site/js/lib/logofx.js: base (all of it, without the olive), olive, glow (the light swelling
round the glass), near and far (the letters turning cream, nearest the E first). Also the still picture hubs/games/chess.webp. The logo is 870 x 590."""
import numpy as np, sys, os
from PIL import Image, ImageDraw, ImageFilter
D=sys.argv[1]+'/';SITE=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../site/brand')
L=sys.argv[2] if len(sys.argv)>2 else SITE+'/chess/logo';STILL=(L+'/still.webp') if len(sys.argv)>2 else SITE+'/hubs/games/chess.webp';os.makedirs(L,exist_ok=True)
X0,Y0,W,H=60,666,870,590
a=np.asarray(Image.open(D+'fused4.png').convert('RGB').crop((X0,Y0,X0+W,Y0+H))).astype(float);yy,xx=np.mgrid[0:H,0:W].astype(float);rng=np.random.default_rng(4);n=rng.random((H,W))
blur=lambda m,r:np.asarray(Image.fromarray((m.clip(0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(float)/255
def shape(draw,r=0):
    m=Image.new('L',(W*2,H*2));draw(ImageDraw.Draw(m));m=np.asarray(m.resize((W,H),Image.LANCZOS)).astype(float)/255;return blur(m,r) if r else m
def save(rgb,al,name): Image.fromarray(np.dstack([rgb,al*255]).clip(0,255).astype(np.uint8)).save(f'{L}/{name}.webp',quality=90,method=6)
P=lambda pts:[(x*2,y*2) for x,y in pts]
# ---- the olive on its stick, and the drink painted in where it was (coordinates in the cut-out)
ol=shape(lambda d:(d.ellipse((481*2,115*2,558*2,195*2),fill=255),d.line(P([(596,56),(540,130)]),fill=255,width=14),d.line(P([(506,188),(463,248)]),fill=255,width=8)))
hole=shape(lambda d:(d.ellipse((474*2,108*2,565*2,203*2),fill=255),d.line(P([(600,50),(540,130)]),fill=255,width=26),d.line(P([(506,188),(461,250)]),fill=255,width=16)))
f=a.copy();h=hole>.02 # row by row between the clean pixels either side, with the spray put back on top
sm=np.dstack([np.asarray(Image.fromarray(a[...,c].astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))).astype(float) for c in range(3)])
for y in range(H):
    i=np.flatnonzero(h[y])
    if not len(i): continue
    for run in np.split(i,np.flatnonzero(np.diff(i)>1)+1):
        l,r=max(run[0]-7,0),min(run[-1]+7,W-1);t=((run-l)/(r-l))[:,None];f[y,run]=sm[y,l]*(1-t)+sm[y,r]*t
f=np.where(h[...,None],f*(1+rng.normal(0,.1,(H,W,1))),f);fine=blur(hole,1)[...,None];f=a*(1-fine)+f*fine
# ---- off the black: how bright a speck is, is how solid it is
def lift(p,lo=15,hi=95):
    m=p.max(-1);al=np.clip((m-lo)/(hi-lo),0,1);return np.where(al[...,None]>0,(p-11*(1-al[...,None]))/np.maximum(al[...,None],.04),0).clip(0,255),al
letters=(yy>373)&(yy<583)
back=np.maximum(blur(shape(lambda d:d.rounded_rectangle((14*2,384*2,852*2,574*2),radius=180,fill=255)),7),blur(shape(lambda d:d.ellipse((140*2,24*2,680*2,570*2),fill=255)),14))*.93 # a dark night behind it for the red curtains; it can't be seen on the black card
rgb,al=lift(f);A=al+back*(1-al);base=(rgb*al[...,None]+np.array([13,12,15.])*(back*(1-al))[...,None])/np.maximum(A,.01)[...,None];save(base,A,'base')
o=a.copy();q=(a[...,2]<np.minimum(a[...,0]*.56,96))|(a.max(-1)<105);disk=(np.hypot((xx-519)/42,(yy-155)/43)<1) # the green of it, without the drink showing round its edge
q=Image.fromarray(((q&disk)*255).astype(np.uint8)).filter(ImageFilter.MedianFilter(7)).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(11));body=blur(np.asarray(q)/255.,1)
stick=shape(lambda d:(d.line(P([(596,57),(541,124)]),fill=255,width=11),d.line(P([(505,190),(464,247)]),fill=255,width=5)),.5);save(o,np.maximum(body,stick*np.where(yy<150,np.clip((a.max(-1)-70)/60,0,1),np.clip((190-a.max(-1))/60,0,1))),'olive')
# ---- light: the red of the letters turned cream, with the painting's own grain
R=a[...,0];red=np.clip((R-a[...,2]-60)/90,0,1)*letters;tone=np.clip(R/214,0,1.04)[...,None];cream=np.array([247,218,164.])*tone
save(cream,red,'lit')
def cut(m,name): # a part of the finished picture again, to lie over the light
    s2=(back*(1-al))[...,None];save(base,A*m,name)
bowl=shape(lambda d:(d.polygon(P([(289,92),(643,92),(492,238),(480,262),(480,300),(492,372),(438,372),(452,300),(452,262),(441,238)]),fill=255)),.6);word=((yy>370)&(yy<586))*np.maximum(np.clip((a[...,0]-70)/70,0,1),0)
cut(bowl*np.clip((a.max(-1)-40)/90,.45,1),'glass');cut(word,'word')
# ---- the light: comes in from the top left, one edge sharp, the other sprayed away to nothing. A square of 1000 with the lamp in its corner, at (AX,0) of the logo
Q=1000;v,u=np.mgrid[0:Q,0:Q].astype(float);r=np.hypot(u,v);an=np.degrees(np.arctan2(v,u));k=rng.random((Q,Q));k=(k*.75+blur(rng.random((Q,Q)),1.2)*1.0-.37)
EDGE,SOFT=45.,78. # 45 degrees from (AX,0) is the left side of the glass (Kevin: "the light angle needs to come across the side line of the martini glass")
sharp=np.clip((an-EDGE)*r*.0175/1.6,0,1);side=np.clip((SOFT-an)/(SOFT-EDGE)*1.75,0,1)
air=side*np.clip((r-10)/150,0,1)*np.clip((800-r)/470,0,1);air=np.clip((air*1.25-k*.8)/.6,0,1)*sharp*np.clip(.42+.5*side,0,1)
ray=np.clip((side*1.35-k)/.3,0,1)*sharp*np.clip((r-60)/60,0,1)
def sq(rgb,al,name): Image.fromarray(np.dstack([np.ones((Q,Q,3))*np.array(rgb),al*255]).clip(0,255).astype(np.uint8)).save(f'{L}/{name}.webp',quality=82,method=6)
sq([250,226,176.],air*.86,'air');sq([255,255,255.],ray,'ray')
AX=195
S=Image.new('RGBA',(W,H));I=lambda n:Image.open(f'{L}/{n}.webp').convert('RGBA');S.alpha_composite(I('base'));S.alpha_composite(I('air').crop((0,0,W-AX,H)),(AX,0));S.alpha_composite(I('glass'));S.alpha_composite(I('word'))
q=np.asarray(I('lit')).copy();m=np.zeros((H,W));m[:,AX:]=np.asarray(I('ray').crop((0,0,W-AX,H)))[...,3]/255.;q[...,3]=(q[...,3]*m).astype(np.uint8);S.alpha_composite(Image.fromarray(q));S.alpha_composite(I('olive'))
S.save(STILL,quality=90,method=6)
