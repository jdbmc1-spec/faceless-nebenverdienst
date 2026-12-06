import bpy, math, bmesh
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
def mat(name, col, rough=0.6, emit=None, alpha=1.0, trans=0.0, sss=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1)
    b.inputs['Roughness'].default_value = rough
    if trans: b.inputs['Transmission Weight'].default_value = trans
    if alpha < 1: b.inputs['Alpha'].default_value = alpha; m.blend_method = 'BLEND'
    if sss: b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value=(1,0.4,0.3)
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = 2
    return m
def hx(h): h=h.lstrip('#'); return tuple((int(h[i:i+2],16)/255)**2.2 for i in (0,2,4))
def setm(o, m): o.data.materials.append(m); return o
def smooth(o, lvl=2, bevel=None, seg=4):
    if bevel:
        b=o.modifiers.new('b','BEVEL'); b.width=bevel; b.segments=seg
    if lvl: s=o.modifiers.new('s','SUBSURF'); s.levels=lvl; s.render_levels=lvl
    for p in o.data.polygons: p.use_smooth=True
    return o
def cube(loc, scale, m, bevel=0.08, lvl=1, rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot); o=bpy.context.object; o.scale=scale
    bpy.ops.object.transform_apply(scale=True); return smooth(setm(o,m),lvl,bevel)
def cyl(loc, r, d, m, rot=(0,0,0), v=48, bevel=0.02):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d, location=loc, rotation=rot, vertices=v); o=bpy.context.object
    return smooth(setm(o,m),0,bevel,3)
def sph(loc, r, m, scale=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=48, ring_count=24); o=bpy.context.object; o.scale=scale
    for p in o.data.polygons: p.use_smooth=True
    return setm(o,m)

SNOW=mat('snow',hx('#f2f6fb'),0.85,sss=0.2); BLUE=mat('car',hx('#2f6fd0'),0.2)
DARK=mat('tyre',hx('#2a2c36'),0.7); RIM=mat('rim',hx('#c9ccd6'),0.3)
ICE=mat('ice',hx('#dbeaf6'),0.35)
nt=ICE.node_tree; nz=nt.nodes.new('ShaderNodeTexVoronoi'); nz.inputs['Scale'].default_value=14
cr=nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color=(*hx('#ffffff'),1); cr.color_ramp.elements[1].color=(*hx('#a9d3ee'),1)
nt.links.new(nz.outputs['Distance'],cr.inputs[0]); nt.links.new(cr.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color'])
bm=nt.nodes.new('ShaderNodeBump'); bm.inputs['Strength'].default_value=0.4; nt.links.new(nz.outputs['Distance'],bm.inputs['Height']); nt.links.new(bm.outputs[0],nt.nodes['Principled BSDF'].inputs['Normal']); GLASS=mat('glass',hx('#8fc7ea'),0.05)
SKIN=mat('skin',hx('#f1c4a3'),0.5,sss=0.3); ROBE=mat('robe',hx('#8fc8ec'),0.9)
WHITE=mat('kettle',hx('#e8433f'),0.25); BLACK=mat('blk',hx('#33364a'),0.4)
WATER=mat('water',hx('#2fa4ee'),0.05,emit=hx('#5bbcf5')); LIGHT=mat('lamp',hx('#fff2b0'),0.2,emit=hx('#fff2b0'))
RED=mat('red',hx('#d8343f'),0.3); WALL=mat('wall',hx('#f4d6a8'),0.8); ROOF=mat('roof',hx('#c8553d'),0.7)
DOOR=mat('door',hx('#7b4fd6'),0.5); WIN=mat('win',hx('#ffe28a'),0.3,emit=hx('#ffd27a'))
SHOE=mat('shoe',hx('#7a4e36'),0.6); STEAM=mat('steam',(1,1,1),0.9,alpha=0.55)

# Boden
bpy.ops.mesh.primitive_plane_add(size=80); setm(bpy.context.object,SNOW)
# Schneehügel
for x,y,r in [(-9,9,3),(8,10,3.5),(-4,12,2.5),(10,4,2)]:
    sph((x,y,-r*0.6),r,SNOW,(1.4,1,0.6))

# Auto (Front zeigt nach -Y, Richtung Kamera links)
car=[]
car.append(cube((0,0,0.75),(1.0,2.2,0.42),BLUE,0.2,2))
# Kabine: Würfel, obere Fläche schmaler
bpy.ops.mesh.primitive_cube_add(location=(0,0.25,1.45)); cab=bpy.context.object; cab.scale=(0.92,1.25,0.38)
bpy.ops.object.transform_apply(scale=True)
for v in cab.data.vertices:
    if v.co.z>1.6: v.co.y = v.co.y*0.62+0.18; v.co.x*=0.88
smooth(setm(cab,ICE),2,0.12)
# Dach-Blech + Schnee
cube((0,0.4,1.86),(0.78,0.75,0.05),BLUE,0.05,2)
cube((0,0.4,1.95),(0.74,0.72,0.08),SNOW,0.07,2)
cube((0,-1.35,1.2),(0.92,0.75,0.05),SNOW,0.05,2)  # Schnee auf Motorhaube
# Räder
for x in (-0.98,0.98):
    for y in (-1.35,1.35):
        cyl((x,y,0.42),0.42,0.32,DARK,rot=(0,math.pi/2,0))
        cyl((x*1.06,y,0.42),0.22,0.06,RIM,rot=(0,math.pi/2,0))
# Scheinwerfer, Rücklicht, Kennzeichen
for x in (-0.65,0.65): sph((x,-2.17,0.9),0.18,LIGHT,(1,0.3,0.6))
cube((0,-2.22,0.62),(0.38,0.03,0.1),mat('pl',(0.95,0.95,0.95),0.4),0.02,0)
cube((0,-2.18,0.72),(0.6,0.05,0.06),BLACK,0.02,0)
# Spiegel
for x in (-1.0,1.0): cube((x,-0.75,1.25),(0.12,0.08,0.08),BLUE,0.03,1)

# Herr Wolf (steht links vor dem Auto, gießt auf die Scheibe)
wx,wy=-1.75,0.15
robe=cyl((wx,wy,1.05),0.36,1.1,ROBE,v=48); 
bpy.ops.mesh.primitive_cone_add(radius1=0.46,radius2=0.32,depth=1.1,location=(wx,wy,0.95)); setm(bpy.context.object,ROBE); smooth(bpy.context.object,1)
sph((wx,wy,1.55),0.38,ROBE,(1,0.85,0.6))
cyl((wx,wy,0.98),0.40,0.09,mat('belt',hx('#6fb0dc'),0.9))
for dx in (-0.14,0.14):
    cyl((wx+dx,wy,0.25),0.07,0.5,SKIN); sph((wx+dx,wy-0.08,0.04),0.1,SHOE,(1,1.6,0.6))
sph((wx,wy,1.78),0.11,SKIN)  # Hals
sph((wx,wy,2.05),0.27,SKIN,(1,0.95,1.1))  # Kopf
for dx in (-0.25,0.25): sph((wx+dx,wy,2.02),0.07,SKIN)  # Ohren
for dx in (-0.2,0.2): sph((wx+dx,wy-0.08,2.08),0.08,mat('hair',hx('#d6d0c8'),0.9),(0.6,1,0.9))
sph((wx,wy-0.27,2.0),0.05,SKIN)  # Nase
sph((wx,wy-0.22,1.88),0.12,mat('bart',hx('#d8d2ca'),0.9),(1.3,0.5,0.4))
for dx in (-0.1,0.1):
    bpy.ops.mesh.primitive_torus_add(major_radius=0.075,minor_radius=0.012,location=(wx+dx,wy-0.255,2.08),rotation=(math.pi/2,0,0)); setm(bpy.context.object,BLACK)
    sph((wx+dx,wy-0.24,2.08),0.03,BLACK)
# Arme: linker hängt, rechter streckt zum Auto mit Kocher
cyl((wx-0.42,wy,1.25),0.1,0.7,ROBE,rot=(0,0.15,0)); sph((wx-0.47,wy,0.88),0.09,SKIN)
arm_s=Vector((wx+0.4,wy,1.6)); arm_e=Vector((-1.05,-0.55,2.3))
d=arm_e-arm_s; mid=(arm_s+arm_e)/2
bpy.ops.mesh.primitive_cylinder_add(radius=0.1,depth=d.length,location=mid); a=bpy.context.object
a.rotation_mode='QUATERNION'; a.rotation_quaternion=d.to_track_quat('Z','Y'); setm(a,ROBE)
sph(arm_e,0.1,SKIN)
# Wasserkocher (gekippt)
k=Vector((-0.85,-0.75,2.4))
bpy.ops.mesh.primitive_cylinder_add(radius=0.24,depth=0.46,location=k,rotation=(0.9,0,-0.8),vertices=48); ko=bpy.context.object; smooth(setm(ko,WHITE),1,0.04)
bpy.ops.mesh.primitive_torus_add(major_radius=0.15,minor_radius=0.035,location=(-1.0,-0.6,2.5),rotation=(math.pi/2,0,math.pi/4)); setm(bpy.context.object,BLACK)
bpy.ops.mesh.primitive_cone_add(radius1=0.06,radius2=0.03,depth=0.22,location=(-0.62,-0.98,2.28),rotation=(2.0,0,-0.8)); setm(bpy.context.object,WHITE)

# Wasserstrahl
cu=bpy.data.curves.new('strahl','CURVE'); cu.dimensions='3D'; cu.bevel_depth=0.07; cu.bevel_resolution=4
sp=cu.splines.new('BEZIER'); sp.bezier_points.add(2)
for p,(co) in zip(sp.bezier_points,[(-0.55,-1.05,2.22),(-0.4,-1.05,1.95),(-0.2,-0.95,1.62)]):
    p.co=co; p.handle_left_type=p.handle_right_type='AUTO'
o=bpy.data.objects.new('strahl',cu); sc.collection.objects.link(o); cu.materials.append(WATER)
# Pfütze/Wasser auf Scheibe + Dampf
for i,(x,y,z,r) in enumerate([(0.1,-0.95,1.7,0.2),(0.4,-0.9,1.85,0.15),(-0.15,-0.85,1.95,0.13),(0.25,-0.95,2.1,0.11)]):
    sph((x,y,z),r,STEAM)
# Haus im Hintergrund
hx0,hy0=-3.5,9
cube((hx0,hy0,1.6),(3.2,2,1.6),WALL,0.05,0)
bpy.ops.mesh.primitive_cone_add(vertices=4,radius1=4.1,depth=1.8,location=(hx0,hy0,4.1),rotation=(0,0,math.pi/4)); r=bpy.context.object; r.scale=(1.15,0.75,1); setm(r,ROOF)
cube((hx0,hy0-2.02,1.0),(0.45,0.05,1.0),DOOR,0.02,0)
for x in (-2.0,1.6): cube((hx0+x,hy0-2.02,2.0),(0.5,0.05,0.5),WIN,0.02,0)
# Laterne / Bäume
for x,y in [(5,8),(7,12)]:
    cyl((x,y,1),0.15,2,mat('st',hx('#6b4a33'),0.8))
    bpy.ops.mesh.primitive_cone_add(radius1=1.2,depth=2.6,location=(x,y,2.8)); setm(bpy.context.object,mat('tanne',hx('#3f7a4f'),0.8))
    bpy.ops.mesh.primitive_cone_add(radius1=1.0,depth=0.8,location=(x,y,3.6)); setm(bpy.context.object,SNOW)

# Welt + Licht
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True
bg=w.node_tree.nodes['Background']; bg.inputs[0].default_value=(*hx('#8fcaf2'),1); bg.inputs[1].default_value=0.9
bpy.ops.object.light_add(type='SUN',rotation=(math.radians(50),math.radians(-20),math.radians(-35))); s=bpy.context.object.data; s.energy=2.6; s.angle=math.radians(8); s.color=(1,0.96,0.9)
# Kamera: 3/4 von vorn links, ein paar Meter weg
bpy.ops.object.camera_add(location=(-4.6,-7.4,2.6)); cam=bpy.context.object; sc.camera=cam
tgt=Vector((-0.7,-0.3,1.75)); cam.rotation_mode='QUATERNION'; cam.rotation_quaternion=(tgt-cam.location).to_track_quat('-Z','Y')
cam.data.lens=40
sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=int(__import__('os').environ.get('SAMPLES','48'))
sc.cycles.use_denoising=False
sc.render.resolution_x=1080; sc.render.resolution_y=1450; sc.render.resolution_percentage=int(__import__('os').environ.get('PCT','50'))
sc.view_settings.view_transform='Standard'; sc.view_settings.look='Medium High Contrast'
sc.render.filepath=__import__('os').environ.get('OUT','/tmp/out.png')
bpy.ops.render.render(write_still=True)
