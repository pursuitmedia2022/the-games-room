# The Chorus Line for the game: board.webp (statuettes painted in) and the twelve spots, won0-5 and empty0-5 (200 of the board's 880 across)
import math,sys;from PIL import Image,ImageFilter;import board as B
N='statue';r,dist,_=B.P[N];K=B.K;M=748;out=sys.argv[1]
cx,cy,R=B.J[N];h=Image.open('statue.png').convert('RGBA');s=r/(R*.985)*K;h=h.resize((int(1024*s),)*2,3)
b=Image.open('/tmp/ny/bk9/board.png').convert('RGBA');L=Image.new('RGBA',b.size);lays=[]
for k in range(6):
  lay=Image.new('RGBA',b.size);x=int(M-cx*s);y=int(M-dist*K-cy*s);lay.alpha_composite(h.crop((max(-x,0),max(-y,0),min(h.width,1496-x),min(h.height,1496-y))),(max(x,0),max(y,0)))
  lay=lay.rotate(-(k*60+30),3,center=(M,M));lays.append(lay);L=Image.alpha_composite(L,lay)
def sh(a,o=.6):
  z=Image.new('RGBA',a.size,'#000');z.putalpha(a.getchannel('A').point(lambda v:int(v*o)).filter(ImageFilter.GaussianBlur(9)));return z
b.alpha_composite(sh(L),(0,8));b.alpha_composite(L);b.alpha_composite(Image.open('hub.png').convert('RGBA'))
# the die is drawn by the game, so the hub is left empty
from PIL import ImageDraw
ImageDraw.Draw(b).ellipse([M-48*K,M-48*K,M+48*K,M+48*K],fill='#0f2621')
b.save(out+'/board.webp',quality=88,method=6)
H=int(100*K)
for k in range(6):
  t=math.radians(k*60+30);X=M+dist*K*math.sin(t);Y=M-dist*K*math.cos(t);x0=round(X)-H;y0=round(Y)-H
  for on,n in((1,'won'),(0,'empty')):
    g=B.gem(k,54.5,on);u=Image.new('RGBA',b.size);u.alpha_composite(g,(round(X-g.width/2),round(Y-g.height/2)));u.alpha_composite(lays[k]);u.crop((x0,y0,x0+2*H,y0+2*H)).save(f'{out}/{n}{k}.webp',quality=90,method=6)
