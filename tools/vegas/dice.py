"""Kevin's dice icon (five in front, six behind) as raised gold and black enamel, for the painted welcome sign."""
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as nd
U=20;W,H=84*U,80*U;OX,OY=8,12;RIM,SIDE=3.05,2.1
def shape(cx,cy,ang,items):
  a=np.radians(ang);yy,xx=np.mgrid[0:H,0:W].astype(np.float32);x=xx/U-OX-cx;y=yy/U-OY-cy
  c,s=np.cos(a),np.sin(a);return items(x*c+y*s,-x*s+y*c)
def rr(h,r):return lambda x,y:np.hypot(np.maximum(np.abs(x)-h+r,0),np.maximum(np.abs(y)-h+r,0))+np.minimum(np.maximum(np.abs(x)-h+r,np.abs(y)-h+r),0)-r
def pipsd(P,r):return lambda x,y:np.min([np.hypot(x-px,y-py)-r for px,py in P],0)
RAMP=np.array([[0,40,18,2],[.2,96,52,8],[.42,176,112,28],[.62,224,168,66],[.8,250,214,120],[.93,255,244,200],[1,255,255,245]],float)
def gold(h):
  gy,gx=np.gradient(h*U);l=np.sqrt(gx**2+gy**2+1);nx,ny,nz=-gx/l,-gy/l,1/l
  v=.5+.4*(-ny*.85-nx*.5)+.1*np.sin(nx*5+ny*7);sp=np.clip(nx*-.36+ny*-.56+nz*.75,0,1)**26;v=np.clip(v+.55*sp,0,1)
  c=np.stack([np.interp(v,RAMP[:,0],RAMP[:,i]) for i in(1,2,3)],-1);w=np.clip(ny-.45,0,1)[...,None]*1.1;return c*(1-w)+np.array([255,158,40.])*w*.85+c*w*.15
def bump(d,r):t=np.clip(-d/r,0,1);return np.sqrt(np.clip(1-(1-t)**2,0,1))*r
def aa(d):return np.clip(.5-d*U,0,1)
def die(size,ang,cx,cy,pips,mode):
  o=shape(cx,cy,ang,rr(size,7.4));im=np.zeros((H,W,3));al=np.zeros((H,W))
  def over(c,a):
    nonlocal im,al
    im=im*(1-a[...,None])+c*a[...,None];al=al+(1-al)*a
  A=aa(o)
  for k in range(int(SIDE*U),0,-2): # the thick side
    f=k/(SIDE*U);over(np.ones((H,W,3))*np.array([92,50,8.])*(1.15-.6*f)+np.array([60,32,6.])*(f>.9),nd.shift(A,(k,k*.25),order=0))
  P=shape(cx,cy,ang,pipsd(pips,3.05 if mode=='enamel' else 3.2))
  if mode=='enamel':
    yy,xx=np.mgrid[0:H,0:W]/U;g=np.clip(1-((xx-OX-cx+size*.6)**2+(yy-OY-cy+size*.9)**2)**.5/(size*1.7),0,1)[...,None]
    inn=-(o+RIM);over(np.array([10,7,5.])+np.array([62,50,42.])*g**1.4,A)
    over(np.zeros((H,W,3)),A*np.clip(.75-np.abs(inn)/2.2,0,.75)) # shade under the rim
    rim=np.maximum(o,-(o+RIM));over(gold(bump(rim,RIM/2)),aa(rim))
    sh=aa(nd.shift(P,(.9*U,.35*U),order=0,mode='nearest'));over(np.zeros((H,W,3)),nd.gaussian_filter(sh,.5*U)*.7)
    over(gold(bump(P,3.05)*.85),aa(P))
  else:
    over(gold(np.minimum(bump(o,2.6),2.6)+0*o)*.93+0,A)
    ring=np.abs(P+.0)-.55;over(gold(bump(ring,.55)),aa(ring));over(np.ones((H,W,3))*np.array([14,8,3.]),aa(P+.35))
  return im,al
def icon(mode):
  B=[(-8,-8),(8,-8),(8,0),(8,8),(-8,8),(-8,0)];F=[(-8.6,-8.6),(8.6,-8.6),(0,0),(-8.6,8.6),(8.6,8.6)]
  b,ba=die(17.0,16,48,15,B,mode);f,fa=die(18.2,-14,22,39,F,mode)
  s=nd.gaussian_filter(nd.shift(fa,(1.6*U,.8*U),order=0),1.4*U)*.75;gap=np.clip(1-nd.distance_transform_edt(fa<.5)/(1.1*U),0,1)*0
  b=b*(1-s[...,None]);im=b*(1-fa[...,None])+f*fa[...,None];al=ba+(1-ba)*fa
  o=np.dstack([im/np.maximum(al,1e-3)[...,None] if 0 else im,al*255]).clip(0,255).astype(np.uint8)
  return Image.fromarray(o)
def sign(mode,w=262,cx=1030,cy=1006,after=None):
  i=Image.open('3-everything-behind.png').convert('RGB');m=Image.new('L',i.size,0)
  ImageDraw.Draw(m).polygon([(760+x/3,760+y/3) for x,y in[(420,265),(1145,290),(1145,580),(1090,628),(970,684),(800,704),(620,660),(590,652),(430,592)]],fill=255)
  i.paste((5,4,2),(0,0),m.filter(ImageFilter.GaussianBlur(2)))
  if after:i=after(i)
  d=icon(mode);d=d.crop(d.getbbox());d.save(f'dice-{mode}.png');d=d.resize((w,round(d.height*w/d.width)),1);p=(cx-d.width//2,cy-d.height//2)
  a=Image.new('L',i.size,0);a.paste(d.getchannel('A'),(p[0]+6,p[1]+14));i.paste((0,0,0),(0,0),a.filter(ImageFilter.GaussianBlur(11)).point(lambda v:int(v*.8)))
  i.paste(d,p,d);return i
if __name__=='__main__':
  T=Image.new('RGB',(1900,1130))
  for k,m in enumerate(['enamel','solid']):
    s=sign(m);s.save(f'3-{m}.png');s.save(f'3-{m}.jpg',quality=93);T.paste(s.resize((946,532)),(k*952,0));T.paste(s.crop((700,790,1350,1152)).resize((946,527)),(k*952,560))
  T.save('d.png')
