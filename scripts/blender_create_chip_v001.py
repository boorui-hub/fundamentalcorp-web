import bpy, math, os, json
from mathutils import Vector
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
def mat(name,color,metal=0,rough=.4):
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough;return m
green=mat('Substrate',(0.018,.075,.06),.3,.6); black=mat('NAND graphite',(.025,.03,.04),.4,.3);silver=mat('Solder silver',(.55,.62,.7),.95,.15);gold=mat('Gold contacts',(.65,.4,.12),.85,.25)
def cube(name,loc,scale,material,bevel=.06):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.dimensions=scale;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(material)
 if bevel:
  m=o.modifiers.new('Precision edges','BEVEL');m.width=bevel;m.segments=3;bpy.ops.object.modifier_apply(modifier=m.name)
 return o
cube('Base_Substrate',(0,0,0),(11.5,13,.8),green)
balls=[]
for x in range(14):
 for y in range(14):
  bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=6,radius=.23,location=((x-6.5)*.76,(y-6.5)*.86,-.58));o=bpy.context.object;o.data.materials.append(silver);balls.append(o)
bpy.ops.object.select_all(action='DESELECT')
for o in balls:o.select_set(True)
bpy.context.view_layer.objects.active=balls[0];bpy.ops.object.join();balls[0].name='Solder_Balls'
cube('Controller_Die',(0,-3.9,.8),(8.5,2.2,.55),gold)
cube('NAND_Stack',(0,1.4,1.15),(9.9,8.6,1.2),black)
cube('Package_Lid',(0,0,2.1),(11,12.5,.65),black,.14)
# Physical silk-screen text, exported as mesh.
bpy.ops.object.text_add(location=(-3.8,1.7,2.44));o=bpy.context.object;o.name='Brand_Marking';o.data.body='IC';o.data.size=2.8;o.data.extrude=.001;o.data.materials.append(silver);bpy.ops.object.convert(target='MESH')
bpy.ops.object.text_add(location=(-3.8,-1.3,2.44));o=bpy.context.object;o.name='Part_Marking';o.data.body='eMMC 5.1\nEMBEDDED STORAGE';o.data.size=.52;o.data.space_line=1.5;o.data.materials.append(silver);bpy.ops.object.convert(target='MESH')
meshes=[o for o in bpy.context.scene.objects if o.type=='MESH'];verts=sum(len(o.data.vertices) for o in meshes);tri=0
for o in meshes:o.data.calc_loop_triangles();tri+=len(o.data.loop_triangles)
os.makedirs(os.path.join(ROOT,'blend-output'),exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,'blend-output/chip-v001.blend'))
out=os.path.join(ROOT,'public/models/chip-base-v001.glb')
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_draco_mesh_compression_enable=True,export_image_format='WEBP',export_yup=True)
report={'vertices':verts,'triangles':tri,'bytes':os.path.getsize(out),'textureNote':'Procedural solid materials; no raster textures required.'}
open(os.path.join(ROOT,'docs/model-report.json'),'w').write(json.dumps(report,indent=2));print(report)
# Render native 3D fallback (not AI image generation).
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=32
scene.world.color=(.12,.14,.2)
for loc,power,size in [((0,-8,16),1800,9),((12,4,8),2200,8),((-9,5,5),1600,7)]:
 bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.data.energy=power;o.data.shape='DISK';o.data.size=size;o.rotation_euler=(Vector((0,0,0))-o.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(18,-22,25));cam=bpy.context.object;cam.rotation_euler=(Vector((0,0,0))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=24;scene.camera=cam
scene.render.resolution_x=1400;scene.render.resolution_y=1200;scene.render.resolution_percentage=100;scene.render.film_transparent=True;scene.render.filepath=os.path.join(ROOT,'public/images/chip.png');bpy.ops.render.render(write_still=True)
