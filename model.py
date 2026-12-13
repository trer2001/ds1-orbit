import bpy,math,os,struct,gzip
from math import *
from mathutils import Vector
import numpy as np
from pathlib import Path
p=Path(__file__).parent.resolve()
os.chdir(p)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.name='01   •   DS-1   /   Orbit'
sc.unit_settings.scale_length=800
sc.render.engine='CYCLES'
sc.cycles.samples=32
sc.render.resolution_x=1920;sc.render.resolution_y=1080
sc.world=bpy.data.worlds.new('Deep space')
sc.world.use_nodes=True
sc.world.node_tree.nodes.get('Background').inputs[0].default_value=(.011,.016,.03,1)
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
R=100
ang=.417
D=30.7;level=sqrt(1e4-D*D)
axis=Vector((0,sin(ang),cos(ang)))
ey=Vector((0,cos(ang),-sin(ang)));ex=Vector((1,0,0))
def convert(v):return (v[0],-v[2],v[1])
def surf(a,b,r=R):
 return Vector((r*cos(b)*sin(a),r*sin(b),r*cos(b)*cos(a)))
def revolve(t,r,z):return axis*z+ex*(sin(t)*r)+ey*(cos(t)*r)
def xyz(v):return atan2(v.x,v.z)/tau+.5,asin(max(-1,min(1,v.normalized().y)))/pi+.5
def tex(n,l,name,uv,scale):
 im=bpy.data.images.get(name) or bpy.data.images.load(str(p/name))
 im.colorspace_settings.name='Non-Color'
 t=n.new('ShaderNodeTexImage'); t.image=im
 t.location=(-600,200-len(n)*47)
 if scale!=1:
  m=n.new('ShaderNodeVectorMath');m.operation='MULTIPLY';m.inputs[1].default_value=(scale*2,scale,1);m.location=(-880,t.location.y)
  l.new(uv,m.inputs[0]);uv=m.outputs[0]
 l.new(uv,t.inputs[0])
 return t.outputs[0]
def material(name,typ):
 mat=bpy.data.materials.new(name);mat.use_nodes=True
 n=mat.node_tree.nodes;l=mat.node_tree.links
 bs=n.get('Principled BSDF');bs.inputs['Metallic'].default_value=.36;bs.inputs['Roughness'].default_value=.63
 scale=[.7,.3,.13,.28,.05,.22,.52,.11][typ]
 mat.diffuse_color=(scale*.83,scale*.91,scale,1)
 bs.inputs['Base Color'].default_value=mat.diffuse_color
 if typ==0 or typ==1 or typ==3 or typ==6:
  uv=n.new('ShaderNodeTexCoord');uv.location=(-1140,-50)
  c=tex(n,l,'hull.png',uv.outputs['UV'],1)
  mul=n.new('ShaderNodeMixRGB');mul.blend_type='MULTIPLY';mul.inputs[0].default_value=1
  mul.inputs[2].default_value=(scale*.74,scale*.81,scale*.91,1);mul.location=(-240,280)
  l.new(c,mul.inputs[1]);l.new(mul.outputs[0],bs.inputs['Base Color'])
  ht=tex(n,l,'height.png',uv.outputs['UV'],14 if typ==0 else 6)
  bump=n.new('ShaderNodeBump');bump.location=(-230,-340);bump.inputs['Distance'].default_value=.025;bump.inputs['Strength'].default_value=.65
  l.new(ht,bump.inputs['Height']);l.new(bump.outputs[0],bs.inputs['Normal'])
  if typ==0:
   lt=tex(n,l,'lights.png',uv.outputs['UV'],1)
   l.new(lt,bs.inputs['Emission Color']);bs.inputs['Emission Strength'].default_value=3
 return mat
data=bytearray()
def emit(title,typ,verts,faces,smooth=False):
 if typ in [1,2,3,6]:faces=[q[::-1] for q in faces]
 mesh=bpy.data.meshes.new(title);mesh.from_pydata([convert(v) for v in verts],[],faces);mesh.update()
 ob=bpy.data.objects.new(title,mesh);sc.collection.objects.link(ob)
 mesh.materials.append(material(title,typ))
 if smooth:mesh.polygons.foreach_set('use_smooth',np.ones(len(mesh.polygons),dtype=bool))
 uv=mesh.uv_layers.new(name='Surface')
 base=np.array([xyz(q) if typ in [0,2,4,5,7] else (atan2(q.dot(ex),q.dot(ey))/tau+.5,(q-axis*q.dot(axis)).length/D) for q in verts],np.float32)
 ids=np.empty(len(mesh.loops),dtype=np.int32);mesh.loops.foreach_get('vertex_index',ids)
 uvdata=base[ids].copy()
 for f in mesh.polygons:
  s=f.loop_start;e=s+f.loop_total;a=uvdata[s:e,0]
  if max(a)-min(a)>.5:a[a<.5]+=1
 uv.data.foreach_set('uv',uvdata.reshape(-1))
 mesh.calc_loop_triangles()
 idx=np.empty(len(mesh.loop_triangles)*3,dtype=np.uint32)
 mesh.loop_triangles.foreach_get('vertices',idx)
 vs=np.array(verts,np.float32)
 data.extend(struct.pack('<III',typ,len(verts),len(idx)));data.extend(vs.tobytes());data.extend(idx.tobytes())
 print(title,len(verts),'vertices',len(idx)//3,'triangles',flush=True)
 return ob
N=640;M=160;edge=.0068
verts=[];faces=[];ring=[];cache={}
def cut(a,b):
 key=(min(a,b),max(a,b))
 if key in cache:return cache[key]
 x,y=verts[a],verts[b]
 if x.dot(axis)>level:x,y=y,x
 for _ in range(25):
  m=(x+y).normalized()*R
  if m.dot(axis)>level:y=m
  else:x=m
 cache[key]=len(verts);ring.append(atan2(m.dot(ex),m.dot(ey)));verts.append(m)
 return cache[key]
for h in [-1,1]:
 start=len(verts)
 for j in range(M+1):
  lat=h*(edge+(pi/2-edge)*j/M)
  for i in range(N):verts.append(surf(tau*i/N,lat))
 for j in range(M):
  for i in range(N):
   a=start+j*N+i;b=start+j*N+(i+1)%N
   f=[a,b,b+N,a+N]
   if h<0:f.reverse()
   if h<0 or j<8 or j>78 or 60<i<N-61:faces.append(f);continue
   g=[]
   for k,v in enumerate(f):
    last=f[k-1];outside=verts[v].dot(axis)<=level
    if outside!=(verts[last].dot(axis)<=level):g.append(cut(last,v))
    if outside:g.append(v)
   if len(g)>=3:faces.append(g)
emit('01   Double hemisphere',0,verts,faces,True)
ring.sort()
def lathe(title,t,profile,angles=ring,func=revolve,smooth=False,reverse=False):
 v=[];f=[];n=len(angles)
 for j,(r,z) in enumerate(profile):
  v.extend(func(a,r,z) for a in angles)
  if j:
   for i in range(n):
    a=(j-1)*n+i;b=(j-1)*n+(i+1)%n
    q=[a,a+n,b+n,b]
    if reverse:q.reverse()
    f.append(q)
 return emit(title,t,v,f,smooth)
def bowl(r):return level-.44-7.5*(1-(r/30)**2)
lathe('02   Circular recess',1,[(30-.5*i,bowl(30-.5*i)) for i in range(57)],smooth=True,reverse=True)
lathe('03   Stepped border',2,[(D,level),(30.64,level+.015),(30.55,level-.06),(30.53,level-.19),(30.42,level-.18),(30.41,level-.36),(30.1,level-.36),(30,bowl(30))],reverse=True)
lathe('04   Concentric inlays',3,[(2,bowl(2)),(1.95,bowl(2)+.04),(1.88,bowl(2)+.08),(1.82,bowl(2)-.35),(1.34,bowl(2)-.47),(1.3,bowl(2)-.78),(.85,bowl(2)-.82),(.8,bowl(2)-1.4),(0,bowl(2)-1.4)],reverse=True)
def around(a,r,y):return Vector((r*sin(a),y,r*cos(a)))
aa=[tau*i/N for i in range(N)]
lathe('05   Equatorial gallery',4,[(99.996,-.683),(99.96,-.66),(99.96,-.61),(99.87,-.61),(99.87,-.58),(99.1,-.58),(99.08,-.55),(99.08,.55),(99.1,.58),(99.87,.58),(99.87,.61),(99.96,.61),(99.96,.66),(99.996,.683)],aa,around,reverse=True)
# Eaves and independent silver trim
vs=[];fs=[]
for s in (-1,1):
 for y,r,t in [(.70,100.009,.047),(.82,100.004,.012),(1.15,100.006,.022),(1.20,100.012,.011),(4.5,100.009,.016),(12,100.006,.025),(18,100.003,.022),(27,100.007,.014),(37,100.007,.015),(43,100.008,.022),(63,100.006,.032)]:
  st=len(vs)
  for j in range(2):
   for a in aa:vs.append(surf(a,asin(y*s/100)+t*(j-.5)/100,r))
  for i in range(N):
   a=st+i;b=st+(i+1)%N;fs.append([a,b,b+N,a+N])
emit('06   Latitude bands',5,vs,fs,True)
vs=[];fs=[]
for rad,w in [(30.60,.045),(29.94,.085),(28.92,.024),(26.42,.032),(24.53,.022),(21.93,.031),(15.3,.018),(11.3,.018),(7.7,.026),(3.1,.031),(2.02,.08)]:
 st=len(vs)
 for j in range(2):
  r=rad-j*w
  for a in ring:vs.append(revolve(a,r,level+.02 if r>30 else bowl(r)+.014))
 n=len(ring)
 for i in range(n):
  a=st+i;b=st+(i+1)%n;fs.append([a,b,b+n,a+n])
emit('07   Silver seams',6,vs,fs,True)
with gzip.open('mesh.bin.gz','wb',compresslevel=7) as file:file.write(data)
def sun(name,pos,power,color):
 l=bpy.data.lights.new(name,'SUN');l.energy=power;l.angle=.045;l.color=color
 o=bpy.data.objects.new(name,l);sc.collection.objects.link(o);o.location=convert(Vector(pos)*300);o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler()
sun('Key',(-.81,.49,.28),6,(1,.96,.91));sun('Earthlight',(.7,-.3,-.48),1.25,(.29,.5,1))
cam=bpy.data.objects.new('Orbital camera',bpy.data.cameras.new('56 mm'));sc.collection.objects.link(cam);sc.camera=cam
cam.location=convert(Vector((119,31,360)).normalized()*425)
cam.rotation_euler=(-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.clip_end=3000;cam.data.lens=32
bpy.ops.file.pack_all()
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(p/'orbit.blend'),compress=True)
