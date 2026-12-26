# The intro film's props: python filmpack.py <sprites.py renders of cake teacup puff duster bowl>   -> site/brand/motive/film/*.webp
import sys, os; from PIL import Image
O = os.path.dirname(os.path.abspath(__file__))+"/../../site/brand/motive/film/"; os.makedirs(O, exist_ok=True)
for n in "cake teacup puff duster bowl".split(): i = Image.open(f"{sys.argv[1]}/{n}.png"); i = i.crop(i.getbbox()); i.save(O+n+".webp", quality=84, method=5); print(n, i.size, os.path.getsize(O+n+".webp")//1024, "KB")
