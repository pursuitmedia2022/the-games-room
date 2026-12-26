# The pictures for Ride the Bus's intro film (site/js/lib/rbfilm.js), made small enough for the app. usage: python3 filmpack.py   -> site/brand/ride-the-bus/film/*.webp
# From project files concepts/ride-the-bus/intro/src/: stop.png (the bus stop, painted with ElevenLabs gpt-image-2.5-sunburst) and driver-3d/, the driver's three
# faces (tools/profile-chips/driver.js, rendered by draft.sh at 100% and 64 samples).
import os
from PIL import Image
SRC, OUT = "/mnt/project-files/concepts/ride-the-bus/intro/src/", os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/ride-the-bus/film/"); os.makedirs(OUT, exist_ok=True)
def save(i, name, q=84): i.save(f"{OUT}{name}.webp", quality=q, method=6); print(name, i.size, os.path.getsize(f"{OUT}{name}.webp") // 1024, "KB")
save(Image.open(SRC + "stop.png").convert("RGB"), "stop")
# every chip is 550 wide with its middle at 600, 901 in the render: 390, 501 in the cut picture, 312, 401 in the small one
for n in ("driver", "driver1", "driver2"): save(Image.open(f"{SRC}driver-3d/{n}.png").crop((210, 400, 990, 1280)).resize((624, 704), Image.LANCZOS), n, 88)
# the parachute in the winner's film (concepts/ride-the-bus/victory/src/chute.png, same painter), cut off its green
import numpy as np
a = np.asarray(Image.open(SRC.replace("intro", "victory") + "chute.png").convert("RGB")).astype(np.float32); over = a[..., 1] - np.maximum(a[..., 0], a[..., 2])
al = np.clip(1 - (over - 10) / 110, 0, 1); a[..., 1] = np.minimum(a[..., 1], np.maximum(a[..., 0], a[..., 2])); c = Image.fromarray(np.dstack([a, al * 255]).astype(np.uint8)); save(c.crop(c.getchannel("A").point(lambda v: 255 * (v > 60)).getbbox()), "chute", 88)
