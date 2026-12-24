# Puts the game's own recordings under the film: python3 sound.py <silent.mp4> <out.mp4>
import subprocess, sys, os
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/audio/s/")
E = [("tick", t, .7, "") for t in (.6, .85, 1.1, 1.35, 1.6, 1.95)] + [("cannon", 3.0, 1, ""), ("incoming", 3.15, .5, ""), ("boom", 4.35, 1.1, "")]
E += [("cannon", 7.7 + i * .17, .62, "") for i in range(7)] + [("boom", 7 + t, .8, "") for t in (1.55, 1.95, 2.3, 2.6)] + [("splash", 7 + t, .6, "") for t in (2.25, 2.42, 2.6)]
E += [("boom", 13.1, 1.1, ""), ("sunk", 13.9, 1, "")]
E += [("rain", 17.4, .5, "afade=t=in:d=0.4,"), ("boom", 17.85, .8, "lowpass=f=260,"), ("cannon", 17.95, .9, ""), ("boom", 18.5, 1, ""), ("boom", 19.1, .8, ""), ("boom", 20.0, .8, ""), ("sunk", 19.6, .8, ""), ("boom", 20.9, .8, "lowpass=f=260,"), ("finale", 22.05, .9, "")]
c = ["ffmpeg", "-v", "error", "-y", "-i", sys.argv[1]]
for n, *_ in E: c += ["-i", A + n + ".m4a"]
f = "".join(f"[{i+1}]{x}volume={v},adelay={int(t*1000)}:all=1[a{i}];" for i, (n, t, v, x) in enumerate(E)) + "".join(f"[a{i}]" for i in range(len(E))) + f"amix=inputs={len(E)}:normalize=0,alimiter=limit=.9,atrim=0:25,afade=t=out:st=24.3:d=0.7[a]"
subprocess.run(c + ["-filter_complex", f, "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", sys.argv[2]], check=True)
