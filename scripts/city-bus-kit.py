# Builds assets/models/city-bus.glb, used by src/transport/city-bus.js.
# blender -b --factory-startup -P scripts/city-bus-kit.py   (run it on the 5090, see the other kits)
# The high-floor, single-door coach of Incheon 304 and 307. Length, width and wheelbase follow the published
# figures (10.995, 2.49, 5.4 m), everything else is estimated from photographs.
# Metres, y up from the road. The bus faces -z, its door is on +x. Lettering is drawn in the browser.
import bpy,bmesh,math,os
from math import sin,cos,pi
from mathutils import Vector as V,Matrix
from mathutils.bvhtree import BVHTree
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
B=lambda p:V((p[0],-p[2],p[1]))           # game to Blender
G=lambda p:V((p[0],p[2],-p[1]))           # and back
AXLES=(-3.0,2.4);WHEEL=.5
def step(a,b,x):
 t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)

mats={}
def mat(name,color,rough=.5,metal=0,alpha=1,glow=0):
 m=bpy.data.materials.new(name);m.use_nodes=True;s=m.node_tree.nodes['Principled BSDF']
 c=[int(color[i:i+2],16)/255 for i in(1,3,5)];c=[v/12.92 if v<.04045 else ((v+.055)/1.055)**2.4 for v in c]+[1]
 s.inputs['Base Color'].default_value=c;s.inputs['Roughness'].default_value=rough;s.inputs['Metallic'].default_value=metal;s.inputs['Alpha'].default_value=alpha
 if glow:s.inputs['Emission Color'].default_value=c;s.inputs['Emission Strength'].default_value=glow
 m.use_backface_culling=True;mats[name]=m
for a in(('paint','#1f66cc',.27),('black','#0b0d10',.16),('trim','#15171a',.7),('bumper','#2c2f33',.55),('glass','#0c1316',.05,0,.6),('screen','#1a2a2c',.04,0,.2),
 ('lens','#dfe9ee',.05,0,.22),('chrome','#d5d9dc',.16,1),('alloy','#b9bdc0',.32,.9),('tyre','#17181a',.88),('amber','#ff8a12',.25,0,1,.35),('red','#c3160f',.25,0,1,.25),
 ('lamp','#fff6e0',.2,0,1,1.2),('lining','#cfd0cb',.7),('floor','#5b6066',.8),('seat','#27509c',.75),('seatback','#1b3260',.6),('steel','#c4c8ca',.3,.8),('yellow','#f2b51d',.5),
 ('under','#0c0c0d',.95),('pod','#dfe2e2',.5),('coat','#4a5160',.9),('skin','#c99a78',.7),('hair','#1b1512',.8),
 ('led-front','#050607',.4),('led-side','#050607',.4),('led-rear','#050607',.4),('decal','#ffffff',.5),('slogan','#ffffff',.5),('plate','#f4bd1a',.5)):mat(*a)

def obj(name,bm,material=None):
 me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();o=bpy.data.objects.new(name,me);scene.collection.objects.link(o)
 if material:me.materials.append(mats[material])
 return o

# --- Body surface: a rounded box, bent to the photographed profile.
def bend(p):
 x,y,z=p;q=x/1.245
 f=step(-3.9,-5.2,z);r=step(4.2,5.3,z)
 z+=f*(.24*q*q+.27*max(0,(y-1.15)/1.9)**1.5)-r*(.1*q*q+.12*max(0,(y-1.4)/1.6)**1.4)
 cap=.25*step(-3.1,-4.15,p[2])+.2*step(4.0,4.6,p[2])
 top=step(2.72,3.0,y);y+=top*(cap+.035*(1-q*q))
 x*=1-.04*step(1.3,3.1,y)
 return x,y,z
def solid(t=0):
 bm=bmesh.new();lo,hi=(-1.245+t,.33-(.2 if t else 0),-5.4975+t),(1.245-t,2.99-t,5.4975-t)
 bmesh.ops.create_cube(bm,size=1)
 for v in bm.verts:v.co=V([(a+b)/2+(b-a)*c for a,b,c in zip(lo,hi,v.co)])
 edge=[e for e in bm.edges if not all(v.co.y<1 for v in e.verts)]
 bmesh.ops.bevel(bm,geom=edge,offset=.17-t*.6,offset_type='OFFSET',segments=5,profile=.5,affect='EDGES')
 cuts=[((0,0,1),z) for z in [-5.5+.1*i for i in range(1,26)]+[-2.5+.5*i for i in range(0,13)]+[3.9+.1*i for i in range(1,16)]]
 cuts+=[((1,0,0),-1.2+.12*i) for i in range(21)]+[((0,1,0),.45+.1*i) for i in range(26)]
 for n,d in cuts:bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=V(n)*d,plane_no=V(n),dist=1e-5)
 for v in bm.verts:v.co=B(bend(v.co))
 bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
 if bm.calc_volume(signed=True)<0:bmesh.ops.reverse_faces(bm,faces=bm.faces)
 return bm
skin=solid();skin.normal_update()
bmesh.ops.triangulate(skin,faces=skin.faces)
print('volume',skin.calc_volume(signed=True));skin.verts.ensure_lookup_table();skin.faces.ensure_lookup_table();skin.normal_update()
outer=BVHTree.FromBMesh(skin)
def normal(co):
 """Smooth normal of the undamaged body at the nearest point."""
 p,n,i,d=outer.find_nearest(co);f=skin.faces[i];a,b,c=[v.co for v in f.verts];ab,ac,ap=b-a,c-a,p-a
 d00,d01,d11,d20,d21=ab@ab,ab@ac,ac@ac,ap@ab,ap@ac;k=d00*d11-d01*d01
 if abs(k)<1e-14:return n,d
 s,t=(d11*d20-d01*d21)/k,(d00*d21-d01*d20)/k;m=f.verts[0].normal*(1-s-t)+f.verts[1].normal*s+f.verts[2].normal*t
 return m.normalized(),d
def surface(a,b):
 """First point of the body from a towards b, game coordinates."""
 p,n,_,_=outer.ray_cast(B(a),(B(b)-B(a)).normalized());return G(p),G(n)

def boolean(a,b,how):
 m=a.modifiers.new('b','BOOLEAN');m.object=b;m.operation=how;m.solver='EXACT'
 dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(a.evaluated_get(dg));a.modifiers.clear();a.data=me
def prism(line,axis,a,b):
 """Outline extruded from a to b. axis x: points are (z,y). axis z: points are (x,y)."""
 P=(lambda p,t:B((t,p[1],p[0]))) if axis=='x' else (lambda p,t:B((p[0],p[1],t)))
 bm=bmesh.new();r=[[bm.verts.new(P(p,t)) for p in line] for t in(a,b)];n=len(line)
 bm.faces.new(r[0]);bm.faces.new(r[1][::-1])
 for i in range(n):bm.faces.new((r[0][i],r[1][i],r[1][(i+1)%n],r[0][(i+1)%n]))
 bmesh.ops.recalc_face_normals(bm,faces=bm.faces);return obj('cut',bm)
def rect(a,b,c,d,r=0,n=5):
 """a..b across, c..d up, with round corners."""
 if not r:return[(a,c),(b,c),(b,d),(a,d)]
 return[(x+r*cos(t),y+r*sin(t)) for x,y,s in((b-r,d-r,0),(a+r,d-r,1),(a+r,c+r,2),(b-r,c+r,3)) for t in[(s+i/n)*pi/2 for i in range(n+1)]]
mirror=lambda l:[(-x,y) for x,y in l]
SIDE=dict(r=('x',1.0,1.6),l=('x',-1.6,-1.0),f=('z',-7,-4.5),b=('z',4.6,7))
shell=obj('shell',solid());inside=obj('inside',solid(.045));boolean(shell,inside,'DIFFERENCE');bpy.data.objects.remove(inside)
pieces=[]
def take(line,side,material,into='body',keep=True):
 """Cut an outline out of the shell. keep puts the same piece back in another material."""
 k=prism(line,*SIDE[side]) if isinstance(side,str) else prism(line,*side)
 if keep:
  p=shell.copy();p.data=shell.data.copy();scene.collection.objects.link(p);boolean(p,k,'INTERSECT');pieces.append((p,material,into))
 boolean(shell,k,'DIFFERENCE');bpy.data.objects.remove(k)
def split(line,side,material,into,source):
 """The same, out of a piece already taken."""
 k=prism(line,*SIDE[side]);p=source.copy();p.data=source.data.copy();scene.collection.objects.link(p);boolean(p,k,'INTERSECT');boolean(source,k,'DIFFERENCE')
 bpy.data.objects.remove(k);pieces.append((p,material,into));return p

# Openings. Wheel arches first.
for z in AXLES:
 for s in'rl':take([(z+.62*cos(t),.5+.62*sin(t)) for t in[2*pi*i/32 for i in range(32)]],s,None,keep=False)
# Front: screen in a black surround, marker strip, garnish, lamps, bumper.
take(rect(-1.15,1.15,1.2,2.83,.17,7),'f','black');split(rect(-1.1,1.1,1.25,2.79,.14,7),'f','screen','glass',pieces[-1][0])
take([(-1.0,2.9),(1.0,2.9),(1.05,3.03),(.86,3.06),(-.86,3.06),(-1.05,3.03)],'f','black');strip=pieces[-1][0]
for m in(1,-1):split([(m*x,y) for x,y in((.66,2.94),(.93,2.94),(.96,3.01),(.72,3.02))][::m],'f','amber','body',strip)
take([(-.76,1.05),(-.5,1.0),(.5,1.0),(.76,1.05),(.64,.84),(-.64,.84)],'f','chrome');split([(-.67,1.01),(-.48,.965),(.48,.965),(.67,1.01),(.6,.875),(-.6,.875)],'f','black','body',pieces[-1][0])
for m in(1,-1):
 lamp=[(1.3,1.17),(1.17,1.15),(1.05,.97),(.9,.79),(.7,.66),(1.3,.66)];take([(m*x,y) for x,y in lamp],('z',-7,-4.97),'lens','glass')
take([(-1.3,.2),(1.3,.2),(1.3,.645),(-1.3,.645)],('z',-7,-4.9),'bumper')
for m in(1,-1):split([(m*x,y) for x,y in((.28,.44),(.5,.44),(.5,.56),(.28,.56))],'f','trim','body',pieces[-1][0])
# Door: two leaves, each a rubber-edged frame around tall glass.
DOOR=(-4.82,-3.74)
take(rect(DOOR[0]-.03,-3.68,2.6,2.8,.03),'r','black')
mid=sum(DOOR)/2;leaves=[]
for i,(a,b) in enumerate(((DOOR[0],mid),(mid,DOOR[1]))):
 take(rect(a+.006,b-.006,.4,2.58,.02,2),'r','paint','door-'+'ab'[i]);f=pieces[-1][0];split(rect(a+.035,b-.035,.44,2.54,.03,3),'r','trim','door-'+'ab'[i],f);f=pieces[-1][0]
 split(rect(a+.075,b-.075,.55,2.48,.05),'r','glass','door-'+'ab'[i]+'-glass',f)
take(rect(*DOOR,.39,2.6),'r',None,keep=False)
# Side glass: one black band, panes cut into it, sliding lights above some of them.
for s in'rl':
 take(rect(-3.62,5.06,1.56,2.75,.05),s,'black');band=pieces[-1][0];w=8.5/7
 for i in range(7):
  a,b=-3.54+w*i+.025,-3.54+w*(i+1)-.025
  if i in(1,2,4,5):split(rect(a,b,1.61,2.27,.03,3),s,'glass','glass',band);split(rect(a,b,2.32,2.7,.03,3),s,'glass','glass',band)
  else:split(rect(a,b,1.61,2.7,.03,3),s,'glass','glass',band)
take(rect(-4.84,-3.72,1.32,2.74,.09),'l','black');split(rect(-4.77,-3.79,1.38,2.68,.06),'l','screen','glass',pieces[-1][0])
# Louvres, hatch gaps and side markers.
for s in'rl':
 for a,b,c,d in((3.5,3.98,.6,1.06),(4.16,4.68,.6,1.06),(4.78,5.02,1.14,1.5)):take(rect(a,b,c,d,.02,2),s,'trim')
 for z in(-2.18,-1.1,0,1.1,1.72,3.3,4.08,4.74):take(rect(z-.004,z+.004,.36,1.0 if z<4.7 else 1.5),s,'under')
 for a,b in((-2.18,1.74),(3.06,4.74)):take(rect(a,b,1.1,1.108),s,'under')
 for z in(-2.27,-1.3,.5,3.18):take(rect(z-.045,z+.045,.99,1.035,.018,3),s,'amber')
take(rect(-5.3,-5.0,.33,.34),'l',None,keep=False)
# Tail.
take(rect(-1.0,1.0,1.72,2.72,.12),'b','black');split(rect(-.94,.94,1.78,2.42,.09),'b','glass','glass',pieces[-1][0])
for m in(1,-1):
 for c,d,k in((.78,1.0,'red'),(1.02,1.2,'amber'),(1.22,1.44,'red')):take([(m*x,y) for x,y in rect(.95,1.12,c,d,.03,3)],'b',k)
take([(-1.3,.2),(1.3,.2),(1.3,.62),(-1.3,.62)],('z',5.05,7),'bumper')
for i in range(6):take(rect(-.62,.62,1.02+i*.07,1.05+i*.07),'b','trim')
for c in(.72,1.56):take(rect(-.82,.82,c,c+.008),'b','under')
pieces.append((shell,'paint','body'))

# Sort the cut faces: outside keeps its material and the smooth body normal, inside becomes lining, edges rubber.
groups={}
def collect(o,material,into):
 bm=bmesh.new();bm.from_mesh(o.data);bm.normal_update()
 for f in bm.faces:
  c=f.calc_center_median();n,d=normal(c);side=f.normal.dot(n)
  if side>.35 and d<.012:k=material
  elif 'glass' in into:continue
  elif side<-.35:k='lining' if material!='bumper' else None
  else:k='trim'
  if k is None:continue
  g=groups.setdefault(into,{'v':[],'n':[],'f':[],'m':[]});base=len(g['v'])
  for l in f.loops:g['v'].append(l.vert.co.copy());g['n'].append(normal(l.vert.co)[0] if k==material else f.normal.copy())
  g['f'].append(list(range(base,base+len(f.loops))));g['m'].append(k)
 bm.free()
for p in pieces:collect(*p)

# --- Everything bolted on is added straight to those groups.
def group(name):return groups.setdefault(name,{'v':[],'n':[],'f':[],'m':[]})
def add(name,bm,material,smooth=40):
 """bm in game coordinates."""
 g=group(name);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.normal_update();lim=cos(math.radians(smooth))
 for f in bm.faces:
  base=len(g['v'])
  for l in f.loops:
   n=V()
   for h in l.vert.link_faces:
    if h.normal.dot(f.normal)>lim:n+=h.normal*h.calc_area()
   g['v'].append(B(l.vert.co));g['n'].append(B(n.normalized()))
  g['f'].append(list(range(base,base+len(f.loops))));g['m'].append(material)
 bm.free()
def box(name,x,y,z,w,h,d,material,r=0,seg=2,turn=None):
 bm=bmesh.new();bmesh.ops.create_cube(bm,size=1)
 for v in bm.verts:v.co=V((v.co.x*w,v.co.y*h,v.co.z*d))
 if r:bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(r,w*.49,h*.49,d*.49),segments=seg,profile=.5,affect='EDGES')
 m=Matrix.Translation((x,y,z))@(turn or Matrix())
 bmesh.ops.transform(bm,matrix=m,verts=bm.verts);add(name,bm,material,80 if r else 30)
def tube(name,pts,r,material,n=8):
 pts=[V(p) for p in pts];bm=bmesh.new();rings=[]
 for i,p in enumerate(pts):
  t=(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).normalized();u=t.cross(V((0,1,0)) if abs(t.y)<.9 else V((1,0,0))).normalized();w=t.cross(u)
  rings.append([bm.verts.new(p+u*r*cos(2*pi*k/n)+w*r*sin(2*pi*k/n)) for k in range(n)])
 for a,b in zip(rings,rings[1:]):
  for k in range(n):bm.faces.new((a[k],a[(k+1)%n],b[(k+1)%n],b[k]))
 bm.faces.new(rings[0]);bm.faces.new(rings[-1]);add(name,bm,material,50)
def lathe(name,profile,material,at=(0,0,0),n=40,axis='x',smooth=35):
 """profile: (along, radius) pairs."""
 bm=bmesh.new();rings=[]
 P={'x':lambda a,r,t:(a,r*cos(t),r*sin(t)),'y':lambda a,r,t:(r*cos(t),a,r*sin(t)),'z':lambda a,r,t:(r*cos(t),r*sin(t),a)}[axis]
 for a,r in profile:rings.append([bm.verts.new(V(P(a,r,2*pi*k/n))+V(at)) for k in range(n)] if r>1e-4 else [bm.verts.new(V(P(a,0,0))+V(at))]*n)
 for a,b in zip(rings,rings[1:]):
  for k in range(n):
   q=[];[q.append(v) for v in(a[k],a[(k+1)%n],b[(k+1)%n],b[k]) if v not in q]
   if len(q)>2:bm.faces.new(q)
 add(name,bm,material,smooth)
def patch(name,line,side,material,lift=.004):
 """A label lying on the body, mapped 0..1 across its outline."""
 axis=SIDE[side][0];xs=[p[0] for p in line];ys=[p[1] for p in line];n=24;g=group(name);uv=g.setdefault('uv',{})
 def at(u,v):
  a=min(xs)+(max(xs)-min(xs))*u;y=min(ys)+(max(ys)-min(ys))*v
  far={'r':(3,y,a),'l':(-3,y,a),'f':(a,y,-8),'b':(a,y,8)}[side];near={'r':(0,y,a),'l':(0,y,a),'f':(a,y,0),'b':(a,y,0)}[side]
  p,nn=surface(far,near);return p+nn*lift,nn
 flip=side in'lb'                                             # keep lettering readable from outside
 for i in range(n):
  q=[at(u,v) for u,v in((i/n,0),((i+1)/n,0),((i+1)/n,1),(i/n,1))];t=[(i/n,0),((i+1)/n,0),((i+1)/n,1),(i/n,1)]
  if side in'rf':t=[(1-u,v) for u,v in t]
  if (q[1][0]-q[0][0]).cross(q[3][0]-q[0][0]).dot(q[0][1])<0:q=q[::-1];t=t[::-1]
  base=len(g['v'])
  for (p,nn),c in zip(q,t):uv[len(g['v'])]=c;g['v'].append(B(p));g['n'].append(B(nn))
  g['f'].append([base,base+1,base+2,base+3]);g['m'].append(material)
def board(name,x0,x1,y0,y1,z,material,face):
 """Flat sign. face: -1 looks ahead, 1 looks back, 'r' out of the right side."""
 g=group(name);uv=g.setdefault('uv',{})
 q=[(x1,y0,z),(x0,y0,z),(x0,y1,z),(x1,y1,z)] if face==-1 else [(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)] if face==1 else [(z,y0,x1),(z,y0,x0),(z,y1,x0),(z,y1,x1)]
 n={-1:(0,0,-1),1:(0,0,1),'r':(1,0,0)}[face];base=len(g['v'])
 for p,c in zip(q,((0,0),(1,0),(1,1),(0,1))):uv[len(g['v'])]=c;g['v'].append(B(p));g['n'].append(B(n))
 g['f'].append([base,base+1,base+2,base+3]);g['m'].append(material)

patch('decal',rect(-2.1,-.12,1.1,1.5),'r','decal');patch('decal',rect(-2.1,-.12,1.1,1.5),'l','decal')
patch('slogan',rect(-.84,-.44,1.075,1.19),'f','slogan')
patch('plate',rect(-.19,.19,.45,.64),'f','plate',.03);patch('plate',rect(-.19,.19,.64,.83),'b','plate',.012)
board('led-front',-.97,.97,2.44,2.73,-5.02,'led-front',-1);board('led-side',-3.42,-2.5,1.66,1.86,1.17,'led-side','r');board('led-rear',-.6,.6,2.48,2.68,5.47,'led-rear',1)
box('body',0,2.6,-4.92,2.06,.36,.16,'trim',.02)
box('body',1.1,1.76,-2.96,.06,.24,.98,'trim')
# Headlamp bowls behind the clear lens.
for m in(1,-1):
 for x,y,r in((1.03,.765,.083),(.86,.725,.05)):
  p,_=surface((m*x,y,-8),(m*x,y,0));z=p.z
  lathe('body',[(z+.1,.001),(z+.1,r*.45),(z+.02,r),(z+.03,r+.012),(z+.11,r+.012)],'chrome',(m*x,y,0),20,'z');lathe('body',[(z+.055,.001),(z+.065,r*.42),(z+.1,r*.42)],'lamp',(m*x,y,0),14,'z')
 for x,y in((1.1,.98),(1.13,1.05)):p,_=surface((m*x,y,-8),(m*x,y,0));lathe('body',[(p.z+.03,.001),(p.z+.035,.045),(p.z+.07,.05)],'amber',(m*x,y,0),14,'z')
 tilt=Matrix.Rotation(-m*.42,4,'Y');box('body',m*1.0,.9,-5.03,.5,.5,.02,'alloy',turn=tilt)
# Emblem: a plain slanted H in an oval.
p,n=surface((0,.925,-8),(0,.925,0));z=p.z-.018;ring=[(.115*cos(t),.925+.06*sin(t),z) for t in[2*pi*i/28 for i in range(29)]];tube('body',ring,.011,'chrome',6)
for s in(-1,1):tube('body',[(s*.045-.012,.885,z),(s*.045+.012,.965,z)],.009,'chrome',6)
tube('body',[(.05,.918,z),(-.05,.932,z)],.008,'chrome',6)
# Wipers and mirrors.
def onscreen(x,y,lift=.02):p,n=surface((x,y,-8),(x,y,0));return p+n*lift
for a,b in(((.1,1.17),(.62,1.78)),((-.72,1.17),(-.2,1.78))):
 pts=[onscreen(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,.045) for t in(0,.25,.5,.75,1)];tube('body',pts,.013,'trim',6)
 m=.5*(V((a[0],a[1],0))+V((b[0],b[1],0)));tube('body',[onscreen(b[0]+(x-.5)*.34,b[1]+(x-.5)*.9) for x in(0,.25,.5,.75,1)],.011,'under',6)
for m in(1,-1):
 y=2.52;root=V((m*1.12,2.66,-5.02));head=V((m*1.3,2.58,-5.42))
 tube('body',[root,root+V((m*.1,.02,-.16)),head+V((0,.06,.08)),head],.022,'trim',8)
 box('body',m*1.33,2.5,-5.45,.34,.2,.17,'bumper',.06,3);tube('body',[(m*1.33,2.42,-5.43),(m*1.33,2.2,-5.43)],.018,'trim')
 box('body',m*1.33,2.13,-5.43,.23,.42,.11,'black',.045,3);box('body',m*1.33,2.13,-5.371,.19,.36,.006,'chrome');box('body',m*1.33,1.98,-5.487,.11,.025,.01,'amber')
# Roof: air conditioner, gas cowl and hatch.
box('body',0,3.06,-1.0,1.66,.2,3.3,'pod',.09,3);box('body',0,3.09,2.3,1.5,.2,2.3,'pod',.09,3)
for i in range(14):box('body',0,3.163,-2.25+i*.19,1.2,.008,.07,'trim')
# Louvre slats.
for s in(1,-1):
 for a,b,c,d in((3.5,3.98,.6,1.06),(4.16,4.68,.6,1.06),(4.78,5.02,1.14,1.5)):
  for i in range(int((d-c)/.055)):box('body',s*1.244,c+.035+i*.055,(a+b)/2,.02,.02,b-a-.03,'paint',turn=Matrix.Rotation(-s*.5,4,'Z'))
 # Arch lip, liner and mud flap.
 for z in AXLES:
  tube('body',[(s*1.247,.5+.62*sin(t),z+.62*cos(t)) for t in[-.26+(pi+.52)*i/24 for i in range(25)]],.014,'trim',6)
  bm=bmesh.new();r=[[bm.verts.new((x,.5+.63*sin(t),z+.63*cos(t))) for t in[-.3+(pi+.6)*i/18 for i in range(19)]] for x in(s*1.22,s*.62)]
  for i in range(18):bm.faces.new((r[0][i],r[0][i+1],r[1][i+1],r[1][i]))
  bm.faces.new(r[1]);g=group('body');bm.normal_update()
  for f in bm.faces:
   for flip in(0,1):
    base=len(g['v']);ls=f.loops[:] if not flip else f.loops[:][::-1];k=-1 if flip else 1
    for l in ls:g['v'].append(B(l.vert.co));g['n'].append(B(f.normal*k))
    g['f'].append(list(range(base,base+len(ls))));g['m'].append('under')
  bm.free();box('body',s*.98,.34,z+.66,.42,.36,.02,'under')
# Chassis, steps and floor. The floor stops short of the wheels.
for a,b in((-4.85,-3.66),(-2.34,1.74),(3.06,5.1)):box('body',0,.5,(a+b)/2,2.2 if a>-4 else 1.5,.36,b-a,'under')
for z in AXLES:tube('body',[(-.9,.5,z),(.9,.5,z)],.09,'under',10)
box('body',0,.88,.8,2.36,.05,8.9,'floor');box('body',-.3,.88,-4.25,1.7,.05,1.3,'floor')
box('body',.86,.66,-3.64,.66,.44,.03,'lining')
for i,(w,y) in enumerate(((.66,.42),(.4,.64))):box('body',1.19-w/2,y,-4.28,w,.04,1.08,'floor');box('body',1.19-w+.015,y+.11,-4.28,.03,.22,1.08,'lining')
for i,(w,y) in enumerate(((.66,.44),(.4,.66))):box('body',1.19-.02-(0 if i==0 else .26),y+.003,-4.28,.03,.01,1.06,'yellow')
# Seats: pairs either side of the aisle, all facing ahead.
ROWS=[-2.72+.8*i for i in range(10)]
def seat(x,z):
 box('cabin',x,1.27,z,.42,.13,.44,'seat',.05);box('cabin',x,1.2,z+.02,.38,.06,.4,'trim')
 lean=Matrix.Rotation(.16,4,'X');box('cabin',x,1.62,z+.26,.42,.62,.12,'seat',.055,3,lean);box('cabin',x,1.6,z+.325,.4,.56,.03,'seatback',.014,1,lean)
 box('cabin',x,2.0,z+.32,.32,.2,.11,'seat',.05,3,lean)
for z in ROWS:
 for s in(1,-1):
  for x in(.92,.47):seat(s*x,z)
  for x in(.97,.5):tube('cabin',[(s*x,.9,z),(s*x,1.2,z)],.02,'steel',6)
  tube('cabin',[(s*.27,1.3,z+.2),(s*.245,1.46,z+.05),(s*.245,1.46,z-.16)],.022,'trim',6);tube('cabin',[(s*.3,2.03,z+.38),(s*.52,2.08,z+.4)],.014,'yellow',6)
for s in(1,-1):
 tube('cabin',[(s*.36,2.52,-3.5),(s*.36,2.52,5.0)],.016,'steel',6);box('cabin',s*.98,2.78,.8,.34,.16,8.5,'lining',.05)
 for z in(-2.3,.1,2.5):tube('cabin',[(s*.25,.9,z+.42),(s*.25,2.9,z+.42)],.016,'yellow',6)
box('cabin',0,2.86,.8,.5,.02,8.3,'lamp')
# Driver's place, fare reader and dash.
seat(-.62,-3.98);box('cabin',-.1,1.25,-4.86,2.0,.42,.34,'trim',.08,3);box('cabin',-.62,1.5,-4.8,.5,.12,.18,'trim',.05)
tube('cabin',[(-.62+.22*cos(t),1.5+.1*sin(t),-4.5+.2*sin(t)) for t in[2*pi*i/24 for i in range(25)]],.016,'under',6);tube('cabin',[(-.62,1.5,-4.5),(-.62,1.25,-4.72)],.03,'under')
box('cabin',-.2,1.45,-3.6,.03,1.1,.05,'steel');box('cabin',-.72,1.36,-3.58,1.0,.9,.03,'lining')
box('cabin',.24,1.42,-4.5,.16,.26,.12,'yellow',.03);tube('cabin',[(.24,.9,-4.5),(.24,1.3,-4.5)],.022,'steel')
tube('cabin',[(.3,.9,-3.62),(.3,2.9,-3.62)],.018,'yellow');tube('cabin',[(1.12,1.0,-3.66),(.34,1.3,-3.66)],.018,'yellow')

# --- Wheels turn about their own centre, and the outside is at +x.
def wheel(name,dish):
 tyre=[(-.13,.31),(-.14,.4),(-.135,.47),(-.11,.497),(.11,.497),(.135,.47),(.14,.4),(.13,.31)];lathe(name,tyre,'tyre',n=48)
 for k in(-.07,0,.07):lathe(name,[(k-.008,.4985),(k+.008,.4985)],'under',n=48)
 if dish:rim=[(.13,.31),(.12,.285),(-.02,.27),(-.04,.2),(-.02,.16),(.02,.13),(.1,.12),(.11,.09),(.11,.001)]
 else:rim=[(.13,.31),(.135,.285),(.1,.27),(.12,.22),(.15,.16),(.15,.12),(.19,.11),(.2,.08),(.2,.001)]
 lathe(name,rim,'alloy',n=48)
 f=(lambda r:-.03+.0*r) if dish else (lambda r:.15+(.16-r)*.5)
 for i in range(10):
  a=2*pi*i/10;r=.235 if not dish else .225;x=(.117 if not dish else -.028);lathe(name,[(x-.02,.03),(x+.012,.03),(x+.012,.001)],'under',(0,r*cos(a),r*sin(a)),12)
  a+=pi/10;lathe(name,[(x+.01,.014),(x+.05,.012),(x+.05,.001)],'chrome',(0,.165*cos(a),.165*sin(a)),6)
 lathe(name,[(-.13,.31),(-.1,.001)],'under',n=24)
wheel('wheel-front',False);wheel('wheel-rear',True)

# --- A seated passenger seen through the glass. Origin on the cushion, facing ahead.
def blob(x,y,z,w,h,d,material,turn=None):
 bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=14,v_segments=9,radius=.5)
 for v in bm.verts:v.co=V((v.co.x*w,v.co.z*h,v.co.y*d))
 bmesh.ops.transform(bm,matrix=Matrix.Translation((x,y,z))@(turn or Matrix()),verts=bm.verts);add('rider',bm,material,180)
blob(0,.3,.06,.42,.66,.28,'coat');blob(0,.48,.06,.46,.24,.25,'coat');tube('rider',[(0,.55,.05),(0,.68,.04)],.05,'skin',10)
blob(0,.77,.02,.17,.24,.2,'skin');blob(0,.815,.045,.2,.21,.22,'hair');blob(0,.72,.1,.19,.24,.12,'hair')
for s in(1,-1):
 tube('rider',[(s*.21,.5,.06),(s*.25,.28,.02),(s*.13,.16,-.2)],.052,'coat',8);blob(s*.1,.16,-.23,.08,.07,.1,'skin');tube('rider',[(s*.1,.06,.02),(s*.11,.06,-.4),(s*.11,-.34,-.42)],.075,'hair',8)

# --- Write the groups as meshes with their own normals. Doors pivot on their outer posts.
pivots={'door-a':(1.2,0,DOOR[0]+.02),'door-b':(1.2,0,DOOR[1]-.02)}
total=0
for name,g in groups.items():
 o=pivots.get(name[:6],(0,0,0));o=B(o);keep=[i for i,m in enumerate(g['m']) if m]
 me=bpy.data.meshes.new(name);me.from_pydata([v-o for v in g['v']],[],g['f'])
 names=sorted(set(g['m']));[me.materials.append(mats[n]) for n in names]
 me.polygons.foreach_set('material_index',[names.index(m) for m in g['m']]);me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
 if 'uv' in g:
  l=me.uv_layers.new(name='UVMap').data
  for p in me.loops:l[p.index].uv=g['uv'][p.vertex_index]
 me.update();me.normals_split_custom_set([g['n'][l.vertex_index] for l in me.loops])
 ob=bpy.data.objects.new(name,me);ob.location=o;scene.collection.objects.link(ob)
 me.calc_loop_triangles();total+=len(me.loop_triangles);print(name,len(me.loop_triangles))
for o in list(scene.objects):
 if o.name not in groups:bpy.data.objects.remove(o)
print('triangles',total)
# Welding is left to the exporter, which shares corners with equal normals.
out=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'assets/models/city-bus.glb')
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_yup=True,export_animations=False,export_texcoords=True)

# Store positions as 16-bit and normals as 8-bit numbers (KHR_mesh_quantization). Each part keeps its pivot
# in an outer node, the scaled numbers sit in a child.
import json,struct
import numpy as np
raw=open(out,'rb').read();n=struct.unpack('<I',raw[12:16])[0];doc=json.loads(raw[20:20+n]);data=raw[28+n:];blob=bytearray();views=[];accessors=[]
kind={5121:np.uint8,5123:np.uint16,5125:np.uint32,5126:np.float32};wide=dict(SCALAR=1,VEC2=2,VEC3=3,VEC4=4)
def put(b,**k):
 while len(blob)%4:blob.append(0)
 views.append(dict(buffer=0,byteOffset=len(blob),byteLength=len(b),**k));blob.extend(b);return len(views)-1
def read(i):
 a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']];c=wide[a['type']]
 return np.frombuffer(data,kind[a['componentType']],a['count']*c,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,c)
def store(arr,comp,typ,view,**k):accessors.append(dict(bufferView=view,componentType=comp,count=len(arr),type=typ,**k));return len(accessors)-1
pad=lambda a,t:np.hstack([a,np.zeros((len(a),1),t)]).astype(t)
for node in doc['nodes'][:]:
 prims=doc['meshes'][node['mesh']]['primitives'];allP=np.vstack([read(q['attributes']['POSITION']) for q in prims])
 middle=(allP.max(0)+allP.min(0))/2;half=float(np.abs(allP-middle).max())
 doc['nodes'].append(dict(mesh=node.pop('mesh'),translation=middle.tolist(),scale=[half]*3));node['children']=[len(doc['nodes'])-1]
 for prim in prims:
  A=prim['attributes'];P=read(A['POSITION']);q=np.round((P-middle)/half*32767).astype(np.int16);N=np.round(read(A['NORMAL'])*127).astype(np.int8);I=read(prim['indices']).ravel()
  new=dict(POSITION=store(q,5122,'VEC3',put(pad(q,np.int16).tobytes(),byteStride=8,target=34962),normalized=True,min=q.min(0).tolist(),max=q.max(0).tolist()),
   NORMAL=store(N,5120,'VEC3',put(pad(N,np.int8).tobytes(),byteStride=4,target=34962),normalized=True))
  if 'TEXCOORD_0' in A:U=np.round(np.clip(read(A['TEXCOORD_0']),0,1)*65535).astype(np.uint16);new['TEXCOORD_0']=store(U,5123,'VEC2',put(U.tobytes(),byteStride=4,target=34962),normalized=True)
  prim['attributes']=new;t=np.uint32 if len(P)>65535 else np.uint16;prim['indices']=store(I,5125 if t==np.uint32 else 5123,'SCALAR',put(I.astype(t).tobytes(),target=34963))
while len(blob)%4:blob.append(0)
doc.update(accessors=accessors,bufferViews=views,buffers=[dict(byteLength=len(blob))])
for k in('extensionsUsed','extensionsRequired'):doc[k]=sorted(set(doc.get(k,[]))|{'KHR_mesh_quantization'})
text=json.dumps(doc,separators=(',',':')).encode();text+=b' '*(-len(text)%4)
with open(out,'wb') as f:f.write(struct.pack('<4sII',b'glTF',2,28+len(text)+len(blob))+struct.pack('<II',len(text),0x4E4F534A)+text+struct.pack('<II',len(blob),0x4E4942)+blob)
print(out,os.path.getsize(out))
