import bpy,math,os
from pathlib import Path
from mathutils import Vector
p=Path(__file__).parent.resolve()
os.chdir(p)
bpy.ops.wm.open_mainfile(filepath=str(p/'orbit.blend'))
orbit=bpy.context.scene
bpy.ops.scene.new(type='NEW')
scene=bpy.context.scene
scene.name='02   •   DS-1   /   Decks'
scene.world=bpy.data.worlds.new('Reflected skylight')
scene.world.use_nodes=True
scene.world.node_tree.nodes.get('Background').inputs[0].default_value=(.24,.275,.36,1)
scene.render.engine='CYCLES';scene.cycles.samples=48;scene.cycles.use_denoising=True
scene.render.resolution_x=1920;scene.render.resolution_y=1080;scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast'
bpy.ops.import_scene.gltf(filepath=str(p/'decks.glb'),merge_vertices=False,import_shading='NORMALS')
def pos(p):return Vector((p[0],-p[2],p[1]))
for o in scene.objects:
 if o.type=='LIGHT':o.data.energy*=125
def camera(name,origin,aim,lens):
 d=bpy.data.cameras.new(name);d.lens=lens;d.clip_start=.035;d.clip_end=500
 ob=bpy.data.objects.new(name,d);scene.collection.objects.link(ob)
 ob.location=pos(origin);ob.rotation_euler=(pos(aim)-ob.location).to_track_quat('-Z','Y').to_euler()
 return ob
cams=[('A   •   Hangar 327',(-4,4.2,33),(8,7,-10),21),('B   •   Gallery',(0,1.58,-50),(0,1.96,-74),17),('C   •   Bridge',(9.4,4,-94),(0,0,-106),17),('D   •   Council',(1.83,2.4,-127.6),(0,1.7,-134.25),19),('E   •   Depths',(1.5,17,-104),(0,-5,-101),16)]
for i,tup in enumerate(cams):
 c=camera(*tup);m=scene.timeline_markers.new(tup[0],frame=i*50+1);m.camera=c
 if i==0:scene.camera=c
for i,(l,x,y,z,w,h,power) in enumerate([('Hangar',0,26,0,49,68,6100),('Gallery',0,4.7,-69,3.8,37,500),('Council',0,5.9,-134.25,8,8,430),('Bridge',0,11,-103,10,26,1100)]):
 d=bpy.data.lights.new(l,'AREA');d.shape='RECTANGLE';d.size=w;d.size_y=h;d.energy=power;d.color=(.72,.83,1)
 o=bpy.data.objects.new(l,d);scene.collection.objects.link(o);o.location=pos((x,y,z))
for ob in scene.objects:ob.select_set(False)
bpy.context.view_layer.objects.active=scene.camera
bpy.context.window.scene=orbit
for screen in bpy.data.screens:
 for area in screen.areas:
  if area.type=='VIEW_3D':
   v=area.spaces.active;v.clip_end=5000;v.clip_start=.05;v.overlay.show_overlays=False;v.region_3d.view_perspective='CAMERA';v.shading.color_type='MATERIAL';v.shading.show_cavity=True
notes=bpy.data.texts.new('О проекте.txt')
notes.write("""ЗВЕЗДА СМЕРТИ    •    DS-1

В меню сцен справа сверху выберите Orbit (корпус) или Decks (помещения).
На шкале времени Decks ракурсы на кадрах 1, 51, 101, 151 и 201.
Для рендера в Blender используйте Cycles. Модель собрана в двух масштабах.
Файл содержит редактируемую основу корпуса и статические интерьеры.
Космос, анимация, подробный фасад шлюза, финальный свет, отражения и эффекты рассчитываются отдельно в Three.js.
Это художественная реконструкция. Схема переходов и обстановка условны.
""")
bpy.ops.file.pack_all()
bpy.context.preferences.filepaths.save_version=0
print([(x.name,len(x.objects)) for x in bpy.data.scenes])
bpy.ops.wm.save_as_mainfile(filepath=str(p/'DS-1-export.blend'),compress=True)
