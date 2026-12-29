# the four holders on the real board: python3 board.py  -> 1..4 jpg
from PIL import Image,ImageDraw,ImageFilter,ImageFont,ImageChops
import math
N='/tmp/ny/';K=1496/880*1.0
#        name     cx,cy(disc) R   scale->board units, distance of jewel, hub?
J={}
for n in ['wings','statue','tower','fan']: J[n]=[float(v) for v in open(n+'.txt').read().split()]
#    name: jewel radius on board, distance of the jewel from the middle, keep the star
P={'wings':(53,222,1),'statue':(50,252,1),'tower':(54,244,0),'fan':(60,238,0)}
PALE=["#ffdf8c","#ff9a9a","#92c6f5","#c9a2ec","#8fd8b4","#ffb68a"];WON=[1,2,5]
def gem(k,r,on):
  s=int(r*2*K);im=Image.new('RGBA',(s,s))
  if on:
    g=Image.open(f'{N}gem/r{k}.png').convert('RGBA').resize((s,s),3);im.alpha_composite(g)
    d=Image.new('RGBA',(s,s));ImageDraw.Draw(d).ellipse([s*.2,s*.2,s*.8,s*.8],fill=["#5a3000","#4a000c","#04124e","#26064c","#002a1a","#521700"][k]+'b0');im.alpha_composite(d.filter(ImageFilter.GaussianBlur(s*.07)))
    e=int(s*.56);i=Image.open(f'{N}ic6/1e{k}m.png').convert('RGBA').resize((e,e),3);im.alpha_composite(i,((s-e)//2,(s-e)//2))
  else:
    o=Image.new('L',(s*3,s*3));ImageDraw.Draw(o).ellipse([0,0,s*3-1,s*3-1],fill=255);o=o.resize((s,s),3)
    f=Image.new('RGBA',(s,s),PALE[k]);sh=Image.new('L',(s,s),80);ImageDraw.Draw(sh).ellipse([s*.06,s*.09,s*.96,s*.99],fill=0);f=Image.composite(Image.new('RGBA',(s,s),'#1a2a26'),f,sh.filter(ImageFilter.GaussianBlur(s*.03)));im.paste(f,(0,0),o)
  return im
def mk(n):
  r,dist,star=P[n];cx,cy,R=J[n];b=Image.open(f'{N}bk9/{"board" if star else "plain"}.png').convert('RGBA');M=1496/2
  if star:
    pass
  h=Image.open(n+'.png').convert('RGBA');s=r/(R*.985)*K;h=h.resize((int(1024*s),)*2,3);L=Image.new('RGBA',b.size)
  for k in range(6):
    a=k*60+30;lay=Image.new('RGBA',b.size);x=int(M-cx*s);y=int(M-dist*K-cy*s)
    lay.alpha_composite(h,(max(x,0),max(y,0)),(max(-x,0),max(-y,0))) if y+h.height<=b.height+9999 else 0
    if n in('tower','fan','statue'): # each keeps to its own sixth
      m=Image.new('L',b.size);ImageDraw.Draw(m).polygon([(M,M),(M-2000*math.tan(math.pi/6),M-2000),(M+2000*math.tan(math.pi/6),M-2000)],fill=255);lay.putalpha(ImageChops.multiply(lay.getchannel('A'),m))
    lay=lay.rotate(-a,3,center=(M,M));t=math.radians(a);g=gem(k,r+1.5,k in WON);X=M+dist*K*math.sin(t);Y=M-dist*K*math.cos(t);u=Image.new('RGBA',b.size);u.alpha_composite(g,(int(X-g.width/2),int(Y-g.height/2)));u.alpha_composite(lay);L=Image.alpha_composite(L,u)
  sh=Image.new('RGBA',b.size,'#000');sh.putalpha(L.getchannel('A').point(lambda v:int(v*.6)).filter(ImageFilter.GaussianBlur(9)));b.alpha_composite(sh,(0,8));b.alpha_composite(L)
  hub=Image.open('hub.png').convert('RGBA');b.alpha_composite(hub);return b
if __name__=='__main__':
  for j,n in enumerate(P):
    mk(n).save(f'b-{n}.png')
  W=Image.new('RGB',(2000,2000),'#0b2a24')
  for j,n in enumerate(P):
    i=Image.open(f'b-{n}.png').resize((1000,1000),3);W.paste(i,(j%2*1000,j//2*1000),i)
  W.save('/tmp/a.png')
