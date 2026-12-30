# Builds assets/models/sky-plaza.glb, placed by src/regions/sky-plaza.js.
# blender -b --factory-startup -P scripts/sky-plaza-kit.py
# Game axes: x runs along the shore towards the boarding platform, y up, z towards the sea.
import bpy,bmesh,math,os,random
from math import sin,cos,pi,sqrt,hypot
from mathutils import Vector,noise
from mathutils.bvhtree import BVHTree
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
colors={'rock':(.5,.36,.31),'boulder':(.5,.47,.43),'white':(.86,.87,.86),'glass':(.06,.12,.17),'teal':(.02,.25,.36),'steel':(.8,.82,.81),
 'dark':(.05,.055,.06),'timber':(.4,.23,.13),'membrane':(.9,.89,.84),'roof':(.23,.13,.1),'lawn':(.4,.42,.16),'stone':(.66,.64,.6),
 'yellow':(.9,.45,.02),'red':(.62,.03,.02),'orange':(.85,.3,.03),'blue':(.03,.16,.5),'lamp':(1,.05,.02)}
mats={}
for k,c in colors.items():
 m=mats[k]=bpy.data.materials.new(k);m.use_nodes=True
 m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*c,1)
B=lambda p:Vector((p[0],-p[2],p[1]))

class Part:
 def __init__(s,name):s.name=name;s.v=[];s.f=[];s.m=[]
 def face(s,pts,mat):
  n=len(s.v);s.v+=[B(p) for p in pts];s.f.append(list(range(n,n+len(pts))));s.m.append(mat)
 # Thin surface. The loader draws every material from both sides.
 def sheet(s,pts,mat):s.face(pts,mat)
 def box(s,x,y,z,w,h,d,mat,turn=0):
  c,q=cos(turn),sin(turn)
  P=lambda a,b,e:(x+a*w/2*c+e*d/2*q,y+b*h/2,z-a*w/2*q+e*d/2*c)
  for f in([(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)],[(1,-1,-1),(-1,-1,-1),(-1,1,-1),(1,1,-1)],[(1,-1,1),(1,-1,-1),(1,1,-1),(1,1,1)],
   [(-1,-1,-1),(-1,-1,1),(-1,1,1),(-1,1,-1)],[(-1,1,1),(1,1,1),(1,1,-1),(-1,1,-1)],[(-1,-1,-1),(1,-1,-1),(1,-1,1),(-1,-1,1)]):s.face([P(*p) for p in f],mat)
 def tube(s,a,b,r,mat,n=8,r2=None):
  a,b=Vector(a),Vector(b);w=(b-a).normalized();u=w.orthogonal().normalized();v=w.cross(u);r2=r if r2 is None else r2
  A=[a+(u*cos(2*pi*i/n)+v*sin(2*pi*i/n))*r for i in range(n)];C=[b+(u*cos(2*pi*i/n)+v*sin(2*pi*i/n))*r2 for i in range(n)]
  for i in range(n):j=(i+1)%n;s.face([A[i],A[j],C[j],C[i]],mat)
  s.face(A[::-1],mat);s.face(C,mat)
 def path(s,pts,r,mat,n=8):
  for a,b in zip(pts,pts[1:]):s.tube(a,b,r,mat,n)
 # Horizontal polygon with a rim.
 def slab(s,ring,y0,y1,mat,side=None):
  area=sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(ring,ring[1:]+ring[:1]))
  if area>0:ring=ring[::-1]
  s.face([(x,y1,z) for x,z in ring],mat);s.face([(x,y0,z) for x,z in ring[::-1]],mat)
  for a,b in zip(ring,ring[1:]+ring[:1]):s.face([(a[0],y0,a[1]),(b[0],y0,b[1]),(b[0],y1,b[1]),(a[0],y1,a[1])],side or mat)
 def done(s,smooth=32):
  me=bpy.data.meshes.new(s.name);me.from_pydata(s.v,[],s.f)
  names=sorted(set(s.m))
  for n in names:me.materials.append(mats[n])
  for p,m in zip(me.polygons,s.m):p.material_index=names.index(m)
  return finish(s.name,me,smooth,.0005)

def finish(name,me,smooth,weld=0,flat=True):
 o=bpy.data.objects.new(name,me);scene.collection.objects.link(o)
 bpy.context.view_layer.objects.active=o
 for q in scene.objects:q.select_set(q is o)
 b=bmesh.new();b.from_mesh(me)
 if weld:bmesh.ops.remove_doubles(b,verts=b.verts,dist=weld)
 # Metre-scale box projection, so every material tiles at its own real size.
 uv=b.loops.layers.uv.verify() if flat else None
 for f in b.faces if flat else ():
  n=[abs(c) for c in f.normal];k=n.index(max(n))
  for l in f.loops:
   p=l.vert.co;l[uv].uv=(p.y,p.z) if k==0 else (p.x,p.z) if k==1 else (p.x,p.y)
 b.to_mesh(me);b.free()
 bpy.ops.object.shade_smooth_by_angle(angle=math.radians(smooth))
 return o

# ---- Falls: coursed artificial rock, fused into one skin ----
H=13.5
def cliff(name,side,seed,z0,z1,half,top,cuts,faces,crest):
 R=random.Random(seed);b=bmesh.new()
 def block(x,y,z,w,h,d,turn=0,lean=0):
  m=bmesh.ops.create_cube(b,size=1)['verts'];c,q=cos(turn),sin(turn)
  jit=[Vector((R.uniform(-.06,.06)*w,R.uniform(-.09,.09)*h,R.uniform(-.06,.06)*d)) for _ in m]
  for v,j in zip(m,jit):
   p=Vector((v.co.x*w,v.co.z*h,v.co.y*d))+j;p.x+=lean*p.y
   v.co=B((x+p.x*c+p.z*q,y+p.y,side*(z-p.x*q+p.z*c)))
 zm,dz=(z0+z1)/2,z1-z0
 block(0,top/2-.6,zm,half*2-1.6,top-1.2,dz-1.6)
 # Rail face flares out above the riders, the other faces lean the way broken strata do.
 flare=lambda y:max(0,(y/top-.42)/.58)**1.5
 y=-.4;row=0
 while y<top:
  h=R.uniform(.55,1.5)*(1.15 if y<4 else 1);h=min(h,top-y+.05)
  for face in range(4):
   length=2*half if face<2 else dz
   a=-length/2-.3
   while a<length/2+.3:
    w=R.uniform(.8,3.1);u=a+w/2;a+=w*R.uniform(.86,1)
    big=noise.noise(Vector((u*.21+face*7,y*.17,seed)))*1.9
    out=big*.62+R.uniform(-.28,.42)+(1.75 if face==0 else .7)*flare(y+h/2)-(.75 if face==0 and y<8 else .15)
    if R.random()<.07:out-=.4
    d=2.2
    turn=R.uniform(-.13,.13);lean=R.uniform(-.1,.1)
    hh=h*R.uniform(.9,1.2)
    if face==0:block(u,y+h/2,z0+.55-out+d/2-.4,w,hh,d,turn,lean)
    elif face==1:block(u,y+h/2,z1-.55+out-d/2+.4,w,hh,d,turn,lean)
    else:
     s=1 if face==2 else -1
     block(s*(half-.55+out-d/2+.4),y+h/2,zm+u,d,hh,w,turn,lean)
  y+=h*.93;row+=1
 for x,z,w,h,d in crest:block(x,top+h/2-.35,z,w,h+.7,d,R.uniform(-.2,.2),R.uniform(-.1,.1))
 me=bpy.data.meshes.new(name);b.to_mesh(me);b.free();me.materials.append(mats['rock'])
 o=bpy.data.objects.new(name,me);scene.collection.objects.link(o)
 bpy.context.view_layer.objects.active=o
 for q in scene.objects:q.select_set(q is o)
 def modifier(kind,**k):
  m=o.modifiers.new(kind,kind)
  for a,v in k.items():setattr(m,a,v)
  bpy.ops.object.modifier_apply(modifier=m.name)
 modifier('REMESH',mode='VOXEL',voxel_size=.15)
 # Weathered faces. Finer grain comes from the normal map.
 # Written back in one go, because every single write makes Blender recompute all normals.
 moved=[]
 for v in o.data.vertices:
  p=v.co;moved.extend(p+v.normal*(noise.noise(p*.8)*.09+noise.noise(Vector((p.x*.4,p.y*.4,p.z*2.6)))*.05))
 o.data.vertices.foreach_set('co',moved);o.data.update()
 for lo,hi in cuts['boxes']:
  c=bpy.data.meshes.new('cut');k=bmesh.new();vs=[k.verts.new(B((x,y,side*z))) for x in(lo[0],hi[0]) for y in(lo[1],hi[1]) for z in(lo[2],hi[2])]
  bmesh.ops.convex_hull(k,input=vs);k.to_mesh(c);k.free();carve(o,c)
 for profile,a,e in cuts['prisms']:
  c=bpy.data.meshes.new('cut');k=bmesh.new()
  L=[k.verts.new(B((x,y,side*a))) for x,y in profile];M=[k.verts.new(B((x,y,side*e))) for x,y in profile]
  k.faces.new(L);k.faces.new(M[::-1])
  for i in range(len(L)):j=(i+1)%len(L);k.faces.new((L[j],L[i],M[i],M[j]))
  bmesh.ops.recalc_face_normals(k,faces=k.faces);k.to_mesh(c);k.free();carve(o,c)
 modifier('TRIANGULATE')
 modifier('DECIMATE',ratio=faces/len(o.data.polygons),use_collapse_triangulate=True)
 # Bake sky visibility into the vertex colours. Overhangs and joints keep their depth in flat light.
 me=o.data;b=bmesh.new();b.from_mesh(me)
 for f in list(b.faces):
  if max(v.co.z for v in f.verts)<-.25:b.faces.remove(f)
 b.to_mesh(me);me.validate();tree=BVHTree.FromBMesh(b);b.free()
 rays=[Vector((sqrt(1-t*t)*cos(i*2.39996),sqrt(1-t*t)*sin(i*2.39996),t)) for i in range(40) for t in [1-(i+.5)/40]]
 layer=me.color_attributes.new('Color','BYTE_COLOR','POINT')
 for i,v in enumerate(me.vertices):
  n=v.normal;q=n.to_track_quat('Z','Y');o0=v.co+n*.05;hit=0
  for r in rays:
   d=tree.ray_cast(o0,q@r,5)[3]
   if d is not None:hit+=1-d/5
  a=max(.16,1-1.25*hit/len(rays));layer.data[i].color_srgb=(a,a,a,1)
 bpy.data.objects.remove(o)
 return finish(name,me,38,flat=False)
def carve(o,c):
 k=bpy.data.objects.new('cut',c);scene.collection.objects.link(k)
 m=o.modifiers.new('b','BOOLEAN');m.operation='DIFFERENCE';m.solver='MANIFOLD';m.object=k
 bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier=m.name);bpy.data.objects.remove(k)

# Park side: the public stair climbs through z -13.55..-10.45 to an open gallery at the top.
stair=[(14,-.6),(8.2,-.6),(-6.9,H-.3),(-9.45,H-.3),(-9.45,H+6),(-5.5,H+6),(8,3.5),(14,3.5)]
cliff('cliff-park',-1,11,5.4,15.6,10.9,H,{'boxes':[((-9.4,H-.06,5.62),(9.45,H+7,10.1))],'prisms':[(stair,10.42,13.58)]},22000,
 [(-10.6,6.4,2.4,1.9,2.6),(-10.5,9.2,2.2,1.2,2.6),(10.6,6.6,2.4,1.5,2.4),(10.5,9.4,2.3,2.4,2.8),(-7,15,3,1.4,2),(-3.6,15.1,2.6,.8,1.8),(1.2,15,3.4,1.7,2),(5,15,2.6,.7,2),(8.8,14.9,3.2,2.2,2.2),(-10.4,14.4,2.6,2,2.6)])
# Sea side: taller, with a sunken terrace on the crown and a chimney block at one corner.
cliff('cliff-sea',1,29,5.4,16.8,10.4,14.8,{'boxes':[((-6.6,14.1,7.6),(7,21,14.4))],'prisms':[]},22000,
 [(7.6,15,3,3.4,2.6),(4.9,15.8,2.6,2.2,2.2),(9.4,12,2.4,1.5,3),(-8.6,15,3,1.7,3),(-9,8,2.6,1.3,3),(-3,6,3.4,.9,1.8),(3,6.1,4,1.3,1.8),(8.6,7,2.6,1.9,2.6),(-4,16,4,1,1.8),(.6,16,3,1.5,2)])

# ---- Loose rock for the breakwater, three shapes ----
for i in range(3):
 b=bmesh.new();bmesh.ops.create_icosphere(b,subdivisions=2,radius=.62);R=random.Random(50+i)
 for _ in range(9):
  n=Vector((R.uniform(-1,1),R.uniform(-1,1),R.uniform(-1,1))).normalized();d=R.uniform(.34,.5)
  for v in b.verts:
   k=v.co.dot(n)-d
   if k>0:v.co-=n*k
 bmesh.ops.dissolve_degenerate(b,edges=b.edges,dist=.03)
 me=bpy.data.meshes.new('boulder');b.to_mesh(me);b.free();me.materials.append(mats['boulder']);finish('boulder-%d'%i,me,30)

# ---- Cafe Geon: an open lens-shaped drum with a low crescent wing towards the sea ----
p=Part('cafe')
A,C=20.3,7.9
P=lambda t,k=0:((A+k)*cos(t),(C+k)*sin(t))
N=240;ts=[2*pi*i/N for i in range(N+1)];S=[0]
for a,b in zip(ts,ts[1:]):S.append(S[-1]+math.dist(P(a),P(b)))
total=S[-1]
arches=[(S[N//2],5,8.6),(S[N*13//16],4.2,7),(S[N*3//32],3.6,6.4)]
def foot(s):
 y=0
 for c,w,h in arches:
  d=min(abs(s-c),total-abs(s-c))
  if d<w:y=max(y,h*sqrt(1-(d/w)**2)*.55+h*.45)
 return y
rim=lambda t:12+.9*cos(t-.5)
for i in range(N):
 t,u=ts[i],ts[i+1];a,b=foot((S[i]+.001)),foot(S[i+1]-.001);y,z=rim(t),rim(u)
 o,q,m,n=P(t,.28),P(u,.28),P(t,-.28),P(u,-.28)
 p.face([(o[0],y,o[1]),(q[0],z,q[1]),(q[0],b,q[1]),(o[0],a,o[1])],'white')
 p.face([(m[0],a,m[1]),(n[0],b,n[1]),(n[0],z,n[1]),(m[0],y,m[1])],'white')
 p.face([(m[0],y,m[1]),(n[0],z,n[1]),(q[0],z,q[1]),(o[0],y,o[1])],'white')
 p.face([(o[0],a,o[1]),(q[0],b,q[1]),(n[0],b,n[1]),(m[0],a,m[1])],'white')
 if i%4==0:p.box(o[0],(a+y)/2,o[1],.07,y-a-.02,.07,'white',-math.atan2(C*cos(t),-A*sin(t)))
inner=[P(t,-1.5) for t in ts[:-1:4]]
for i,(a,b) in enumerate(zip(inner,inner[1:]+inner[:1])):
 for y0,y1 in((.1,4.5),(4.9,9.6)):p.face([(b[0],y0,b[1]),(a[0],y0,a[1]),(a[0],y1,a[1]),(b[0],y1,b[1])],'glass')
 p.tube((a[0],0,a[1]),(a[0],9.7,a[1]),.07,'white',6)
p.slab(inner,0,.1,'stone');p.slab(inner,4.5,4.9,'white');p.slab(inner,9.6,9.9,'white')
# Glazed louvres over the hall, between two curved roof lights.
for i in range(15):
 x=-12.6+i*1.8;w=5.2*sqrt(max(0,1-(x/16.5)**2))
 p.box(x,10.25,0,1.45,.12,2*w,'glass');p.box(x+.85,10.3,0,.16,.36,2*w,'white')
wing=lambda t,k=0:(-3+(16+k)*cos(t),(16.2+k)*sin(t))
M=72;w0,w1=.13*pi,.93*pi
arc=[wing(w0+(w1-w0)*i/M) for i in range(M+1)]
back=[P(pi*(.12+.8*i/20),.2) for i in range(20,-1,-1)]
for i in range(M):
 a,b=arc[i],arc[i+1];turn=math.atan2(-(b[1]-a[1]),b[0]-a[0]);mid=((a[0]+b[0])/2,(a[1]+b[1])/2);L=math.dist(a,b)
 pane=6<i<30 and i%6 or i>58
 y0,y1=(.5,3.1) if i<=58 else (.1,3.9)
 if pane:
  p.box(mid[0],(y0+y1)/2,mid[1],L+.02,y1-y0,.12,'glass' if i<=58 else 'teal',turn)
  p.box(mid[0],y0/2,mid[1],L+.02,y0,.4,'white',turn);p.box(mid[0],(y1+5.1)/2,mid[1],L+.02,5.1-y1,.4,'white',turn)
  p.box(a[0],(y0+y1)/2,a[1],.08,y1-y0,.2,'white',turn)
 else:p.box(mid[0],2.55,mid[1],L+.02,5.1,.4,'white',turn);p.box(a[0],2.55,a[1],.07,5.1,.5,'white',turn)
 if i%2==0:p.tube((a[0],5.1,a[1]),(a[0],6,a[1]),.03,'steel',5)
p.path([(x,6,z) for x,z in arc[::2]],.035,'steel',6);p.path([(x,5.55,z) for x,z in arc[::2]],.02,'steel',5)
p.slab(arc+back,4.3,4.55,'timber','white')
p.done()

# ---- Lookout: flared white tower with stacked decks reaching towards the sea ----
p=Part('lookout')
def loft(rings,mat):
 for a,b in zip(rings,rings[1:]):
  for i in range(4):j=(i+1)%4;p.face([a[i],b[i],b[j],a[j]],mat)
 p.face(rings[-1][::-1],mat)
R4=lambda y,x0,x1,z0,z1:[(x0,y,z0),(x1,y,z0),(x1,y,z1),(x0,y,z1)]
loft([R4(0,-1.9,1.9,-7,-3.4),R4(7,-2.1,2.1,-7.7,-2.7),R4(14,-2.7,2.7,-9.4,-1.3)],'white')
p.box(-2.9,8.6,-6.6,.45,17.2,4.6,'white',.06)
p.box(2.35,1.5,-5.1,.2,2.4,1.6,'dark')
for y,z0,z1,h in((8.4,-2,9.4,3.1),(5.2,-3,5.6,2.6)):
 zc,L=(z0+z1)/2,z1-z0
 p.box(0,y,zc,4.6,.3,L,'white');p.box(0,y+.65,zc,4.7,1,L+.1,'teal');p.box(0,y+1.2,zc,4.8,.12,L+.2,'white')
 p.box(0,y+h,zc,4.8,.22,L+.6,'white')
 for i in range(int(L/1.4)+1):
  z=z0+.1+i*(L-.2)/int(L/1.4)
  for x in(-2.3,2.3):p.box(x,y+h/2+.5,z,.1,h-1,.1,'white')
 for x in(-2.28,2.28):p.box(x,y+(h+1.2)/2,zc,.04,h-1.4,L-.3,'glass')
 p.box(0,y+(h+1.2)/2,z1-.12,4.4,h-1.4,.04,'glass')
# Swept roof edge that ties the upper deck to the tower.
sweep=[(z,11.6+.022*(z-3)**2) for z in [-2+i for i in range(13)]]
for x in(-2.5,2.5):p.path([(x,y,z) for z,y in sweep],.17,'white')
for z,y in sweep[::2]:p.tube((-2.5,y,z),(2.5,y,z),.08,'white',6)
for x in(-1,1):
 p.tube((x*2.3,0,8.2),(x*1.9,8.3,5.4),.3,'white',10,.2);p.tube((x*2.3,0,5.4),(x*1.9,5.2,4.4),.24,'white',10,.17)
for y0,y1,z0,z1 in((.6,3.9,7.9,6.9),(3.9,7.6,6.9,5.7)):
 for x in(-1,1):p.tube((x*2.2,y0,z0),(-x*2,y1,z1),.12,'white',8)
for i in range(18):p.box(3.4,.17+i*.31,-7.6+i*.32,1.5,.12,.36,'timber')
for x in(2.65,4.15):p.tube((x,1,-7.6),(x,6.4,-2),.04,'steel',6)
p.box(3.4,5.4,-1.4,1.7,.16,1.6,'timber')
p.done()

# ---- Main stage: twin-tube arch, tensioned canopy and a sail mast ----
p=Part('stage')
arch=lambda t,o=0:(-14+25*t,.3+(9.6+o)*sin(pi*min(1,t*.93+.02))**.8,-3.4+2.2*t+o*.4)
n=28
low=[arch(i/n) for i in range(n+1)];high=[arch(i/n,1.15) for i in range(n+1)]
low[0]=(-14.3,.3,-3);high[0]=(-15.4,.3,-3.4)
p.path(low,.17,'white',10);p.path(high,.17,'white',10)
for i in range(1,n):
 p.tube(low[i],high[i],.07,'white',6)
 p.tube(low[i],high[i+1] if i%2 else high[i-1],.05,'white',6)
sail=lambda t,o:(11.6+o*2.6*sin(pi*t),.3+12.6*t,-1+1.2*sin(pi*t)*(.3 if o else 1))
for o in(0,1):p.path([sail(i/16,o) for i in range(17)],.16 if o else .2,'white',10)
for i in range(2,16,2):p.tube(sail(i/16,0),sail(i/16,1),.06,'white',6)
for i in range(16):
 a,b=sail(i/16,0),sail((i+1)/16,0);q=lambda v,t:(v[0]-1.5*sin(pi*t)*.35,v[1],v[2]+.25)
 p.sheet([a,b,q(b,(i+1)/16),q(a,i/16)],'white')
hub=(9.2,7.2,3.6)
for x,z in((7.6,4.6),(10.2,1.4),(8.4,.6),(10.6,4.2)):p.tube((x,.3,z),(9.2+(x-9.2)*.35,7.2,2.6+(z-2.6)*.35),.19,'white',10)
for y in(2.6,4.8):
 k=1-.65*y/7.2;c=[(9.2+(x-9.2)*k,y,2.6+(z-2.6)*k) for x,z in((7.6,4.6),(8.4,.6),(10.2,1.4),(10.6,4.2))]
 p.path(c+c[:1],.08,'white',6)
# Canopy hangs between the arch and a front cable that dips at mid span.
def cloth(i,j):
 s,t=i/24,j/10
 back=Vector((-9+18*s,3.6+4.6*sin(pi*(s*.75+.12)),-1.7+.6*s));front=Vector((-7.5+17*s,4.3+2.4*s-1.1*sin(pi*s),5.4+1.6*sin(pi*s)-1.4*s))
 return tuple(back.lerp(front,t)+Vector((0,.85*sin(pi*t)*sin(pi*s)**.7,0)))
for i in range(24):
 for j in range(10):p.sheet([cloth(i,j),cloth(i,j+1),cloth(i+1,j+1),cloth(i+1,j)],'membrane')
for j in(0,10):p.path([cloth(i,j) for i in range(25)],.06,'white',6)
for s in(6,12,18):p.path([cloth(s,j) for j in range(11)],.075,'white',6)
for i in range(0,25,4):p.tube(cloth(i,0),low[4+int(i*.85)],.025,'steel',5)
p.tube(cloth(0,10),low[3],.04,'steel',6);p.tube(cloth(24,10),hub,.05,'steel',6)
p.slab([(-13,-4.6),(11,-4.6),(12.5,-1),(11.5,5.4),(6,7.6),(-7,7.6),(-12.4,5)],0,.62,'timber','stone')
p.slab([(-7,7.6),(6,7.6),(6,8.5),(-7,8.5)],0,.31,'stone')
for x in(-13.2,-15.3):p.box(x,.25,-3.2,1,.5,1,'stone')
p.done(40)

# ---- Outdoor theatre: stone benches around a round floor under a peaked canopy ----
p=Part('theatre')
for k in range(7):
 r,y=15.5+k*2.7,.12+k*.34;a0,a1=(-1.18+.02*k,1.05-.015*k);n=34
 for i in range(n):
  a,b=a0+(a1-a0)*i/n,a0+(a1-a0)*(i+1)/n
  q=lambda t,d,h:(d*sin(t),h,-d*cos(t))
  for d0,d1,h0,h1,mat in((r,r+.62,0,y+.42,'white'),(r+.62,r+2.7,0,y+.2,'lawn')):
   p.face([q(a,d0,h1),q(b,d0,h1),q(b,d1,h1),q(a,d1,h1)],mat)
   p.face([q(a,d0,h0),q(b,d0,h0),q(b,d0,h1),q(a,d0,h1)],mat)
   if mat=='white':p.face([q(b,d1,h0),q(a,d1,h0),q(a,d1,h1),q(b,d1,h1)],mat)
  if k==6:p.face([q(b,r+2.7,0),q(a,r+2.7,0),q(a,r+2.7,y+.2),q(b,r+2.7,y+.2)],'lawn')
 for t,s in((a0,1),(a1,-1)):
  for d0,d1,h in((r,r+.62,y+.42),(r+.62,r+2.7,y+.2)):p.sheet([(d0*sin(t),0,-d0*cos(t)),(d1*sin(t),0,-d1*cos(t)),(d1*sin(t),h,-d1*cos(t)),(d0*sin(t),h,-d0*cos(t))],'stone')
p.slab([(10.8*cos(i*pi/24),10.8*sin(i*pi/24)) for i in range(48)],0,.34,'timber','stone')
def peak(i,j):
 t=i*pi/24;e=abs(sin(3*t+.3));r=(6.9+1.5*(1-e)**2)*j/8
 return (r*cos(t)*1.06,8.7-2.7*(j/8)**1.35+1.35*cos(2*t+.6)*(j/8)**2,r*sin(t)*.92+1)
for i in range(48):
 for j in range(8):
  q=[peak(i,j),peak(i,j+1),peak(i+1,j+1),peak(i+1,j)]
  if j:p.sheet(q,'membrane')
  else:p.sheet(q[:3],'membrane')
p.path([peak(i,8) for i in range(49)],.05,'steel',6)
for t in(.35,2.45,3.7,5.4):
 x,z=8.6*cos(t),1+7.6*sin(t);e=peak(int(round(t*24/pi))%48,8)
 p.tube((x,.3,z),(x*.96,9.4,z*.96),.2,'white',12,.14);p.tube((x*.96,9,z*.96),e,.03,'steel',5)
p.done(40)

# ---- Garden pavilion, tea-house brown ----
p=Part('pavilion')
for x in(-4.4,0,4.4):
 for z in(-2.4,2.4):p.box(x,1.5,z,.22,3,.22,'roof')
for s in(-1,1):p.sheet([(-5.2,3,s*3.3),(5.2,3,s*3.3),(5.2,4.1,0),(-5.2,4.1,0)],'roof')
for i in range(22):
 x=-5.1+i*.486
 for s in(-1,1):p.tube((x,3.05,s*3.3),(x,4.14,0),.04,'roof',4)
p.box(0,2.95,0,9.4,.16,.2,'roof');p.box(0,.12,0,9.6,.24,5.6,'timber')
for x in(-4.35,4.35):
 for i in range(14):p.box(x,1.25,-2.2+i*.34,.06,2,.16,'timber')
for z in(-2.1,2.1):p.box(-1,.5,z,5.6,.1,.5,'timber')
p.done()

# ---- Level crossing: signal mast and gate. The arm is separate so it can swing ----
p=Part('signal')
for i in range(12):p.tube((0,i*.36,0),(0,(i+1)*.36,0),.085,'yellow' if i%2 else 'dark',10)
for z in(.28,.5):p.tube((-.16,.2,z),(-.16,4,z),.02,'dark',5)
for i in range(12):p.tube((-.16,.4+i*.31,.28),(-.16,.4+i*.31,.5),.015,'dark',5)
for s in(-1,1):
 for k in range(5):
  u=(k-2)*.42;c=.7071
  p.box(.14 if s>0 else .1,3.72+u*c*s,u*c,.04,.26,.3,'yellow' if k%2==0 else 'dark')
 a=Vector((.12,3.72-.75*s,-.75));b=Vector((.12,3.72+.75*s,.75));p.tube(a,b,.05,'yellow',4)
 p.tube((0,2.86,0),(.1,2.8,s*.36),.035,'dark',6)
 p.tube((.02,2.8,s*.38),(.2,2.8,s*.38),.2,'dark',16);p.tube((.2,2.96,s*.38),(.42,2.94,s*.38),.17,'dark',10,.13)
 p.tube((.2,2.8,s*.38),(.22,2.8,s*.38),.14,'lamp',16)
p.box(.05,2.3,0,.24,.3,.7,'dark');p.box(.1,1.2,.22,.24,.5,.4,'white');p.tube((0,4.32,0),(0,4.6,0),.14,'dark',12,.05)
p.done()
p=Part('gate')
p.box(0,.62,0,.46,1.24,.42,'orange');p.box(0,1.27,0,.5,.06,.46,'dark');p.box(.236,.75,0,.01,.3,.26,'white')
p.done()
p=Part('arm')
for i in range(10):p.box(.02,0,.3+i*.56+.28,.05,.12,.56,'red' if i%2 else 'white')
p.box(.02,0,-.2,.12,.26,.6,'dark')
p.done()

# ---- Small inshore boat, waterline at zero, and the harbour hut ----
p=Part('boat')
sec=[(-4,.95,.75),(-2.5,1.18,.78),(0,1.25,.82),(2,1.05,.98),(3.4,.6,1.2),(4.5,.05,1.42)]
for (x,w,h),(X,W,G) in zip(sec,sec[1:]):
 for s in(-1,1):
  for a,b,mat in((((w*.62,-.35),(w*.96,.35)),((W*.62,-.35),(W*.96,.35)),'blue'),(((w*.96,.35),(w,h)),((W*.96,.35),(W,G)),'white')):
   q=[(x,a[0][1],s*a[0][0]),(X,b[0][1],s*b[0][0]),(X,b[1][1],s*b[1][0]),(x,a[1][1],s*a[1][0])];p.sheet(q,mat)
  p.tube((x,h,s*w),(X,G,s*W),.05,'blue',6)
 p.face([(x,.45,-w*.95),(x,.45,w*.95),(X,.45,W*.95),(X,.45,-W*.95)],'stone')
p.sheet([(-4,-.35,-.6),(-4,.75,-.95),(-4,.75,.95),(-4,-.35,.6)],'white')
p.box(-1.6,1.25,0,1.9,1.6,1.5,'white');p.box(-1.6,1.55,0,1.94,.55,1.54,'glass');p.box(-1.5,2.1,0,2.3,.1,1.8,'blue')
p.tube((-2.3,2.1,0),(-2.3,3.9,0),.035,'steel',6);p.tube((-2.3,3.3,-.6),(-2.3,3.3,.6),.02,'steel',5)
p.box(-4.2,.6,0,.45,.95,.4,'dark');p.box(1.3,.7,.3,.8,.5,.6,'orange');p.box(.4,.65,-.4,.7,.4,.5,'teal')
p.done()
p=Part('hut')
p.box(0,1.3,0,9,2.6,2.5,'blue')
for i in range(30):
 for s in(-1,1):p.box(-4.4+i*.303,1.3,s*1.27,.13,2.3,.05,'blue')
p.box(0,2.68,0,9.3,.12,2.9,'steel')
for x in(-2.7,1.9):p.box(x,1.5,1.3,1.5,.9,.08,'glass');p.box(x,1.5,1.32,1.62,.06,.08,'white')
p.box(-.4,1.08,1.31,.95,2.1,.08,'white')
p.done()

out=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'assets/models/sky-plaza.glb')
for o in scene.objects:print(o.name,len(o.data.polygons))
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_yup=True,export_animations=False,export_vertex_color='ACTIVE',export_all_vertex_colors=True)
