# The winner's gold statue in the win film: python statue.py <glbdir> <outdir> <scale%> <samples> names...   each tycoon cast in gold, seen a little from below
import bpy, sys, math, os
src = open(os.path.dirname(os.path.abspath(__file__)) + "/../../profile-chips/render.py").read().split("\nfor i, n in"); exec(src[0])
import textwrap; body = textwrap.dedent(src[1].split("\n", 1)[1].replace("bpy.ops.render.render(write_still=True)", "").replace("o.location = (1.5, -15, 2.2)", "o.location = (.9, -15, -1.6)"))
for n in names:
    exec(body)
    for m in bpy.data.materials:
        if not m.use_nodes: continue
        T = m.node_tree; b = next((x for x in T.nodes if x.type == "BSDF_PRINCIPLED"), None)
        if not b: continue
        ramp = T.nodes.new("ShaderNodeValToRGB"); e = ramp.color_ramp.elements; e[0].color = (*lin("#7a4a10"), 1); e[1].color = (*lin("#ffd978"), 1); e[1].position = .75; c = b.inputs["Base Color"]
        if c.links: T.links.new(c.links[0].from_socket, ramp.inputs[0])
        else: v = c.default_value; ramp.inputs[0].default_value = .3*v[0]+.59*v[1]+.11*v[2]
        T.links.new(ramp.outputs[0], c); b.inputs["Metallic"].default_value = 1
        for k, v in (("Roughness", .2), ("Coat Weight", 0), ("Transmission Weight", 0), ("Emission Strength", 0)):
            for l in list(b.inputs[k].links): T.links.remove(l)
            b.inputs[k].default_value = v
    N = w.node_tree; tc = N.nodes.new("ShaderNodeTexCoord"); x = N.nodes.new("ShaderNodeSeparateXYZ"); r = N.nodes.new("ShaderNodeValToRGB"); q = r.color_ramp.elements; N.links.new(tc.outputs["Generated"], x.inputs[0]); N.links.new(x.outputs[2], r.inputs[0]); N.links.new(r.outputs[0], N.nodes["Background"].inputs[0]); N.nodes["Background"].inputs[1].default_value = 1
    q[0].position = 0; q[0].color = (*lin("#6a3c1c"), 1); q[1].position = 1; q[1].color = (*lin("#fff0d0"), 1)
    for p, c in ((.46, "#8a5a30"), (.52, "#ffe6b8"), (.7, "#c79a62")): k = q.new(p); k.color = (*lin(c), 1)
    bpy.ops.render.render(write_still=True)
