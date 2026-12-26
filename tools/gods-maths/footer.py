# Cuts the two pictures of the bottom row in Sum of the Gods (css/sumgods.css) out of one picture of blue stone with a gold Greek key along the top.
# usage: python3 footer.py <project files>/concepts/gods-maths/footer/src/lapis-big.png   -> site/brand/gods/key.webp (one repeat of the border) and lapis.webp (the stone)
import sys; from PIL import Image
i = Image.open(sys.argv[1]).convert("RGB"); out = __file__.rsplit("/tools/", 1)[0] + "/site/brand/gods/"
i.crop((252, 17, 492, 285)).resize((120, 134), Image.LANCZOS).save(out + "key.webp", quality=92, method=6)
i.crop((0, 300, 2880, 720)).resize((2400, 350), Image.LANCZOS).save(out + "lapis.webp", quality=82, method=6)
