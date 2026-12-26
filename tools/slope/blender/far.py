"""The mountains far away and the sky. python far.py"""
import numpy as np, sys
src = open("land.py").read(); exec(src[:src.index("# --- the trail, drawn")].replace('int(1600 * scale), int(900 * scale)', '1600, 900').replace("import map_coordinates", "import map_coordinates"))
i, j = src.index("def grid("), src.index("GT = cKD"); exec(src[i:j].replace('land = grid("land"', '0 and grid("land"')) if 0 else None
exec(src[i:src.index("land = grid(")])
exec(src[src.index("def normals"):src.index("nz = normals")])
exec(src[src.index("def mat("):src.index('M, n, l, B = mat("land")')])
nx, ny = 1500, 700; gx, gy = np.meshgrid(np.linspace(-120, 130, nx), np.linspace(60, 230, ny)); x, y = gx * .021, gy * .021
wx, wy = x + .25 * fbm(x * 2, y * 2, 5), y + .25 * fbm(x * 2, y * 2, 6); h = np.clip(fbm(wx * 1.25 + 3, wy * 1.25, 12, 9, True) + .32, 0, None) ** 1.45 * 11 * np.clip((gy - 58) / 50, 0, 1) - 18 + gy * .045
nz = normals(gx, gy, h)[..., 2]; snow = np.clip((nz - .60 + .2 * fbm(x * 9, y * 9, 91)) * 5, 0, 1)
o = grid("far", gx, gy, h, {"snow": snow}); M, n, l, B = mat("far"); a = n.new("ShaderNodeAttribute"); a.attribute_name = "snow"; rk = ramp(n, [(.3, (.09, .1, .14)), (.7, (.27, .26, .28))]); l.new(tex(n, l, .35, 9, .7), rk.inputs[0]); l.new(mix(n, l, a.outputs["Fac"], rk.outputs[0], (.86, .9, .97)), B.inputs["Base Color"]); B.inputs["Roughness"].default_value = .8; o.data.materials.append(M)
exec(src[src.index("sun = bpy.data.lights"):src.index("S.render.filepath")])
S.render.filepath = out; S.render.image_settings.color_mode = "RGBA"; S.view_layers[0].use_pass_z = True; bpy.ops.render.render(write_still=True)
