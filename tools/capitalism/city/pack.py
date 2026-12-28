import json,os
from PIL import Image,ImageFilter,ImageChops,ImageDraw
SITE='/home/user/gr/site';OUT=SITE+'/brand/capitalism/island'
def blur(im,r): return im.resize((im.width//4,im.height//4)).filter(ImageFilter.GaussianBlur(r/4)).resize(im.size,Image.BICUBIC)
SEA=(4,8,20);data={}
for shape,K,W,H,art,at in(('wide',1.5,1920,1080,'art/wide4k.png',(-24,-16,1978,1112)),('tall',1.45,1080,1500,'art/tall.png',None)):
    k='b' if shape=='wide' else 'v';q=json.load(open(f'q-sq{k}.json'));size=(round(W*K),round(H*K))
    a=Image.open(art).convert('RGB')
    if at is None: # island centred behind the ring, spilling out a little
        w=1180;h=round(w*2048/1360);at=((W-w)//2,(H-h)//2+0,w,h)
    a=a.resize((round(at[2]*K),round(at[3]*K)),Image.LANCZOS);bg=Image.new('RGB',size,SEA);bg.paste(a,(round(at[0]*K),round(at[1]*K)))
    if shape=='wide':
        e=Image.new('L',size,0);ImageDraw.Draw(e).rectangle((60,45,size[0]-60,size[1]-45),fill=255);bg=Image.composite(bg,Image.new('RGB',size,SEA),blur(e,40))
    ring=Image.open(f'r-sq{k}glass.png').convert('RGBA').resize(size,Image.LANCZOS);al=ring.getchannel('A')
    bg.paste((0,0,0),(0,0),ImageChops.offset(blur(al.filter(ImageFilter.MaxFilter(3)),16),0,18).point(lambda v:int(v*.72)))
    bg.paste(ring,(0,0),ring);bg.save(f'{OUT}/{shape}.webp',quality=86,method=6);bg.resize((W*3//4 if W>1100 else W*2//3,H*3//4 if W>1100 else H*2//3)).save(f'o/pack-{shape}.jpg')
    T=[[v for p in t['q'] for v in p] for t in q]
    if shape=='tall':T=[T[(i+8)%40] for i in range(40)]
    xs=[v for t in T for v in t[::2]];ys=[v for t in T for v in t[1::2]];g=8
    data[shape]=dict(w=W,h=H,box=[round(min(xs)-g),round(min(ys)-g),round(max(xs)-min(xs)+2*g),round(max(ys)-min(ys)+2*g)],sign=[520,434,520,291] if shape=='wide' else [250,640,580,325],tiles=T)
    print(shape,data[shape]['box'],os.path.getsize(f'{OUT}/{shape}.webp')//1024,'KB')
Image.open('p/lg1.png').convert('RGBA').resize((1200,672),Image.LANCZOS).save(OUT+'/sign.webp',quality=90,method=6)
with open(SITE+'/js/data/capisle.js','w') as f:
    f.write('// Made by tools/capitalism/city/pack.py. Capitalism\'s 40-space board (Kevin 2026-12-28): for each screen shape the picture\'s size, the part of it\n// the board needs (box), where the Welcome to Greedwich logo goes, and the four corners of every space (top left, top right, bottom right,\n// bottom left).\n')
    f.write('export const ISLE = {\n'+''.join(f' {k}: '+json.dumps({a:b for a,b in v.items() if a!='tiles'})[:-1]+', "tiles": [\n'+''.join('  '+json.dumps(t)+',\n' for t in v['tiles'])+' ] },\n' for k,v in data.items())+'};\n')
