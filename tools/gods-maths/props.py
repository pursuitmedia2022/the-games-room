# ortho renders: hydra, lapis block
import bpy,sys,math
from mathutils import Vector
what,out,spp=sys.argv[1],sys.argv[2],int(sys.argv[3])
lin=lambda h:tuple((int(h[i:i+2],16)/255)**2.2 for i in(1,3,5))
bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene
def light(loc,to,e,c,z):
    l=bpy.data.lights.new("L","AREA");l.energy=e;l.color=lin(c);l.size=z;o=bpy.data.objects.new("L",l);s.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat("-Z","Y").to_euler()
w=bpy.data.worlds.new("W");s.world=w;w.use_nodes=True;b=w.node_tree.nodes["Background"];b.inputs[0].default_value=(.75,.85,1,1);b.inputs[1].default_value=.5
c=bpy.data.cameras.new("C");o=bpy.data.objects.new("C",c);s.collection.objects.link(o);s.camera=o;c.type="ORTHO"
if what.startswith("hydra"):
    bpy.ops.import_scene.gltf(filepath="/tmp/w/glb/%s.glb"%what)
    light((-7,-14,12),(0,0,1.5),3200,"#fff1dc",7);light((10,-11,2),(0,0,1),800,"#cfe0ff",8);light((5,8,10),(0,0,2),2200,"#ffe2b0",6);light((-9,7,4),(0,0,1),1100,"#ffd0f0",6)
    o.location=(0,-30,1.2);o.rotation_euler=(math.pi/2,0,0);c.ortho_scale=12;R=(1500,1250)
    if what[-1].isdigit(): o.location=(0,-30,.25);c.ortho_scale=3.6;R=(450,450) # one head on its own, at the same 125 pixels to the unit
else:
    bpy.ops.mesh.primitive_cube_add(size=2);q=bpy.context.object;m=q.modifiers.new("b","BEVEL");m.width=.2;m.segments=8;bpy.ops.object.shade_smooth()
    M=bpy.data.materials.new("m");M.use_nodes=True;N=M.node_tree.nodes;L=M.node_tree.links;P=N["Principled BSDF"];P.inputs["Roughness"].default_value=.16;P.inputs["Coat Weight"].default_value=1
    t=N.new("ShaderNodeTexNoise");t.inputs["Scale"].default_value=1.7;t.inputs["Detail"].default_value=9;t.inputs["Distortion"].default_value=.7
    a=N.new("ShaderNodeValToRGB");E=a.color_ramp.elements;E[0].position=.3;E[0].color=(.004,.012,.10,1);E[1].position=.75;E[1].color=(.02,.09,.55,1)
    v=N.new("ShaderNodeTexNoise");v.inputs["Scale"].default_value=.9;v.inputs["Detail"].default_value=7;v.inputs["Distortion"].default_value=1.6
    r=N.new("ShaderNodeValToRGB");F=r.color_ramp.elements;F[0].position=.488;F[0].color=(0,0,0,1);F[1].position=.5;F[1].color=(.8,.8,.8,1);e=F.new(.512);e.color=(0,0,0,1)
    x=N.new("ShaderNodeMix");x.data_type="RGBA";L.new(t.outputs[0],a.inputs[0]);L.new(v.outputs[0],r.inputs[0]);L.new(r.outputs[0],x.inputs[0]);L.new(a.outputs[0],x.inputs[6]);x.inputs[7].default_value=(.75,.42,.09,1);L.new(x.outputs[2],P.inputs["Base Color"]);L.new(r.outputs[0],P.inputs["Metallic"]);q.data.materials.append(M)
    light((-3,-7,7),(0,0,0),420,"#fff1dc",4);light((6,-5,2),(0,0,0),120,"#cfe0ff",5);light((2,4,6),(0,0,0),400,"#ffe2b0",3)
    o.location=(0,-11,5.2);o.rotation_euler=(Vector((0,0,0))-o.location).to_track_quat("-Z","Y").to_euler();c.ortho_scale=3.2;R=(480,480)
s.render.engine="CYCLES";y=s.cycles;y.samples=spp;y.use_adaptive_sampling=True;y.adaptive_threshold=.05;y.use_denoising=True;y.max_bounces=5;y.diffuse_bounces=2;y.glossy_bounces=3
r=s.render;r.film_transparent=True;r.resolution_x,r.resolution_y=R;r.image_settings.color_mode="RGBA";r.filepath=out;s.view_settings.view_transform="Khronos PBR Neutral";bpy.ops.render.render(write_still=True)
