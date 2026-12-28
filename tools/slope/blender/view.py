"""The view from high up as an ordinary picture, for the talking scenes (chat.py). python view.py day|sunrise|dawn yaw out.png samples   (1600 x 1700, the horizon 600 down, lens 34)"""
import sys, math
when, yaw, out, samples = sys.argv[1], float(sys.argv[2]), sys.argv[3], sys.argv[4]
src = open("pano.py").read(); sys.argv = ["pano.py", "sunrise" if when != "dawn" else "dawn", out, "1600", samples]
src = src.replace('width, round(width * 82 / 360)', '1600, 1700'); i, j = src.index('c.data.type = "PANO"'), src.index("c.location = (0, 0, 2.4)")
src = src[:i] + f'c.data.sensor_fit = "HORIZONTAL"; c.data.lens = 34; c.data.shift_y = -(850 - 600) / 1600; ' + src[j:].replace("c.rotation_euler = (math.pi / 2, 0, 0)", f"c.rotation_euler = (math.pi / 2, 0, math.radians({-yaw}))")
if when == "day":
    src = src.replace("(.95, .50, .30)", "(.50, .66, .95)").replace("math.radians(7 if", "math.radians(30 if").replace("Vector((-.18 * 0, -math.cos(el), -math.sin(el)))", f"Vector((math.sin(math.radians({yaw + 65})) * math.cos(el), math.cos(math.radians({yaw + 65})) * math.cos(el), -math.sin(el)))").replace("6.5 if sunny", "4.6 if sunny").replace("(1, .52, .24) if sunny", "(1, .90, .76) if sunny").replace("(.42, .48, .95, 1) if sunny", "(.36, .55, 1, 1) if sunny")
exec(src)
