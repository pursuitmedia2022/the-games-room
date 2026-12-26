# red stage mist rising off the bottom edge and round the mask
import sys,os,re,numpy as np
from PIL import Image
src=open('/home/user/the-games-room/tools/five-dice/logo.py').read(); src=src[:src.index("s = Image.open")].replace("os.path.abspath(__file__)","'/tmp'"); exec(src)
a=np.array(Image.open('/tmp/w/mv/shape.png').getchannel('A').resize((W,288)))/255.
m=np.zeros((H,W),np.float32); m[16:304]=(a>.75)
o=smoke(m,150,letters=1.0,low=1.7,seed=9)
o=np.stack([gaussian_filter(q,1.2) for q in o])
os.makedirs('/tmp/w/mv/sm',exist_ok=True)
for i,a in enumerate(o):
    k=a[...,None]; col=np.array([96,6,30])*(1-k)+np.array([236,62,84])*k
    im=np.dstack([col,a*255*.95]).clip(0,255).astype(np.uint8); Image.fromarray(im,"RGBA").save(f'/tmp/w/mv/sm/{i}.png')
