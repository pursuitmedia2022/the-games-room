"""Cuts the painted welcome sign out, puts the real Mr Dafoe script on it, and saves the layers for the moving sign."""
import numpy as np,json
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from scipy import ndimage as nd
import dice,lights as li
src=Image.open('3-everything-behind.png').convert('RGB');S=src.size
def poly(P,f=2):
  m=Image.new('L',S,0);ImageDraw.Draw(m).polygon(P,fill=255);return m.filter(ImageFilter.GaussianBlur(f)) if f else m
src.paste((5,4,2),(0,0),poly([(760+x/3,760+y/3) for x,y in[(420,265),(1145,290),(1145,580),(1090,628),(970,684),(800,704),(620,660),(590,652),(430,592)]]))
# the painted script goes, the real one comes
a=np.array(src).astype(int);lum=a.max(-1)
for x0,y0,x1,y1 in((620,476,1420,572),(700,740,1335,862)):
  z=np.zeros(S[::-1],bool);z[y0:y1,x0:x1]=lum[y0:y1,x0:x1]>16;a[nd.binary_dilation(z,iterations=3)&(np.indices(z.shape)[0]<y1)&(np.indices(z.shape)[0]>=y0)]=(5,4,2)
src=Image.fromarray(a.astype(np.uint8))
def script(txt,w,cx,base,gap):
  k=3;f=ImageFont.truetype('dafoe.ttf',300);ws=txt.split(' ');c=Image.new('L',(4200,700),0);d=ImageDraw.Draw(c);x=150
  for t in ws:d.text((x,450),t,font=f,fill=255,anchor='ls');x+=d.textlength(t,font=f)+gap
  bb=c.getbbox();c=c.crop((bb[0],0,bb[2],700));s=w*k/c.width;c=c.resize((w*k,round(700*s)),1);p=np.array(c)/255.;p=np.pad(p,40)
  e=nd.distance_transform_edt(p>.5);h=np.sqrt(np.clip(1-(1-np.clip(e/9,0,1))**2,0,1))*9;gy,gx=np.gradient(nd.gaussian_filter(h,1.2));sh=np.clip(.93+.30*(gy*.9+gx*.45),.55,1.06)
  col=np.stack([sh*255,sh*250,sh*243],-1).clip(0,255);al=nd.gaussian_filter(nd.maximum_filter(p,3),.8)
  side=np.zeros_like(p)
  for q in range(1,7):side=np.maximum(side,nd.shift(al,(q,q*.4),order=1))
  im=np.dstack([np.where(al[...,None]>.02,col*al[...,None]+(1-al[...,None])*np.array([88,78,68]),[88,78,68]),np.maximum(al,side)*255]).clip(0,255).astype(np.uint8)
  im=Image.fromarray(im);im=im.resize((im.width//k,im.height//k),1);pos=(round(cx-im.width/2),round(base-450*s/k-40/k));src.paste(im,pos,im)
script('to the Fabulous',630,1022,550,105);script('Open all Night',520,1018,818,125)
# outline: the frame runs 22.5 px outside the bulbs
L,R=li.L,li.R
def cr(p,n=12):
  o=[]
  for i in range(1,len(p)-2):
    a0,b,c,d=map(np.array,p[i-1:i+3])
    for t in np.linspace(0,1,n,endpoint=False):o.append(tuple(.5*(2*b+(c-a0)*t+(2*a0-5*b+4*c-d)*t*t+(3*b-a0-3*c+d)*t**3)))
  return o
def side(P):return [(908 if P is L else 1132,1002),P[8]]+cr(P[8:14])+[P[12]]
k=3;m=Image.new('L',(S[0]*k,S[1]*k),0);d=ImageDraw.Draw(m);c=lambda P:[(x*k,y*k) for x,y in P]
loop=[(1024,1046)]+side(L)+[(905,264),(1024,212),(1135,263)]+side(R)[::-1]
d.polygon(c(loop),fill=255);d.line(c(loop+loop[:2]),fill=255,width=45*k,joint='curve')
for x,y in loop:d.ellipse([(x-22.5)*k,(y-22.5)*k,(x+22.5)*k,(y+22.5)*k],fill=255)
for x,y,r in((568,406,69),(719,395,68.5),(1327,398,69),(1476,404,68)):
  d.ellipse([(x-r)*k,(y-r)*k,(x+r)*k,(y+r)*k],fill=255)
ST=[(545,34),(552,45),(624,380),(824,256),(831,285),(712,440),(1018,496),(1028,506),(1026,540),(712,608),(745,655),(840,800),(838,832),(620,740),(575,922),(525,922),(470,740),(255,830),(258,795),(345,645),(385,610),(66,548),(62,505),(72,497),(388,452),(258,290),(258,262),(268,256),(465,382),(537,45)]
d.polygon([((840+x/3)*k,(10+y/3)*k) for x,y in ST],fill=255)
m=m.filter(ImageFilter.GaussianBlur(1.6)).resize(S,1);m=m.point(lambda v:max(0,min(255,int((v-40)*1.35))))
for n,dim in(('on',1),('off',.5)):
  o=li.lights(src,dim);o.putalpha(m);o.save(f'sign-{n}.png',compress_level=1)
di=dice.icon('enamel');di=di.crop(di.getbbox());di=di.resize((236*2,round(di.height*236*2/di.width)),1);di.save('sign-dice.png')
q=[(x,y,1 if (x,y) not in((483,446),(1558,445)) else .6,i%2) for P in(L,R) for i,(x,y) in enumerate(P)]+[(x,y,.55,i%2) for P in(li.TL,li.TR) for i,(x,y) in enumerate(P)]+[(1024,1044,1,1)]
json.dump(q,open('sign.json','w'))
b=Image.new('RGB',S,(0,90,200));o=Image.open('sign-on.png');b.paste(o,(0,0),o);dd=di.resize((236,di.height//2),1);b.paste(dd,(1030-118,1003-dd.height//2),dd);b.save('b.png')
