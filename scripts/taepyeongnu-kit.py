# Builds assets/models/taepyeongnu.glb, placed by src/landmarks/taepyeongnu.js.
# python3 scripts/taepyeongnu-kit.py   (needs Pillow and Blender, path in $BLENDER; draws the paint sheet, then starts Blender on itself)
# Metres, y up from the paving. x runs along the front, +z faces the sea. Sizes are estimated from photographs, the paintwork is drawn here.
import math,os,random,subprocess,sys,tempfile
from math import sin,cos,pi,hypot,atan2
SIZE=1024
# Patches of the paint sheet: left, top, width, height.
patch={'beam':(0,64,1024,128),'frieze':(0,192,1024,128),'flower':(0,320,128,128),'tip':(128,320,128,128),'slot':(256,320,256,128),'stripe':(512,320,256,128),
 'scroll':(768,320,256,128),'granite':(0,448,256,256),'redwood':(256,448,256,256),'tile':(512,448,256,256),'plaster':(768,448,256,256),
 'floor':(0,704,512,256),'plank':(512,704,256,256),'sign':(768,704,256,112),'gable':(768,816,256,144)}
flat=dict(green='#3d7350',deep='#1c4434',mint='#8fc3a4',pink='#c07f63',red='#7d2320',dark='#3c1613',orange='#bf6a3a',white='#dcd9cf',black='#191817',iron='#23282a',brown='#5a372a',cream='#e6d8b4',soffit='#4a7a50',shade='#22201f',jade='#5da287',gold='#c99a3e')
flats=list(flat)

def paint(out):
 from PIL import Image,ImageDraw,ImageFont,ImageFilter
 K=2;rnd=random.Random(1875);im=Image.new('RGB',(SIZE*K,SIZE*K),'#7d2320');d=ImageDraw.Draw(im)
 for i,n in enumerate(flats):d.rectangle((i*64*K,0,(i+1)*64*K,64*K),fill=flat[n])
 def area(n):x,y,w,h=patch[n];return x*K,y*K,w*K,h*K
 def disc(x,y,r,c):d.ellipse((x-r,y-r,x+r,y+r),fill=c)
 def bloom(x,y,r,out='#d8d3bd',petal='#c9674a',core='#e0bd63',n=6):
  disc(x,y,r,out);disc(x,y,r*.9,'#24523c')
  for i in range(n):a=2*pi*i/n+.3;disc(x+r*.52*cos(a),y+r*.52*sin(a),r*.3,'#e8dcc4');disc(x+r*.52*cos(a),y+r*.52*sin(a),r*.2,petal)
  disc(x,y,r*.24,core)
 # Lintel: a green field between painted heads of nested colour bands and lotus halves.
 for name,field in(('beam','#4f7d42'),('frieze','#37694a')):
  x,y,w,h=area(name);d.rectangle((x,y,x+w,y+h),fill=field)
  bands=['#e6dcc0','#b5472f','#e2a17f','#e6dcc0','#2d4f86','#8bb7c9','#e6dcc0','#1d4634','#8fc3a4']
  for side in(0,1):
   for k,c in enumerate(bands[::-1] if 0 else bands):
    reach=w*.29-k*9*K
    for q in range(3):
     cy=y+h*(q+.5)/3;ex=x+reach if side==0 else x+w-reach
     if side==0:d.rectangle((x,cy-h/6,ex-h/6,cy+h/6),fill=c);d.ellipse((ex-h/3,cy-h/6,ex,cy+h/6),fill=c)
     else:d.rectangle((ex+h/6,cy-h/6,x+w,cy+h/6),fill=c);d.ellipse((ex,cy-h/6,ex+h/3,cy+h/6),fill=c)
   base=x if side==0 else x+w-w*.2
   d.rectangle((base,y,base+w*.2,y+h),fill='#1d4634')
   for i in range(3):bloom(base+w*(.035+.065*i),y+h/2,h*.36,petal=('#b5472f','#2d4f86','#b5472f')[i])
   for i in range(4):
    cx=base+w*(.0025+.065*i)
    for s in(.06,.94):disc(cx,y+h*s,h*.2,'#8fc3a4');disc(cx,y+h*s,h*.13,'#b5472f')
  if name=='frieze':
   for i in range(5):
    cx=x+w*(.36+.07*i);d.polygon([(cx-h*.4,y+h/2),(cx,y+h*.14),(cx+h*.4,y+h/2),(cx,y+h*.86)],fill='#d8cba0');bloom(cx,y+h/2,h*.24)
  for s,c in((0,'#e6dcc0'),(.05,'#1a2f28'),(.9,'#1a2f28'),(.95,'#d99a78')):d.rectangle((x,y+h*s,x+w,y+h*(s+.05)),fill=c)
 for name,bg in(('flower','#e9e0cb'),('tip','#24523c')):
  x,y,w,h=area(name);d.rectangle((x,y,x+w,y+h),fill='#2f6b4a')
  if name=='flower':bloom(x+w/2,y+h/2,w*.5,petal='#7d2320',core='#24523c')
  else:d.rectangle((x+w*.1,y+h*.1,x+w*.9,y+h*.9),fill='#e6dcc0');d.rectangle((x+w*.17,y+h*.17,x+w*.83,y+h*.83),fill='#b5472f');bloom(x+w/2,y+h/2,w*.3)
 x,y,w,h=area('slot');d.rectangle((x,y,x+w,y+h),fill='#7d2320');d.rectangle((x+w*.04,y+h*.1,x+w*.96,y+h*.9),fill='#a9cdb4')
 for a,r in((.3,.17),(.42,.12),(.58,.12),(.7,.17)):disc(x+w*a,y+h*.5,h*r*1.25,'#120d0b')
 d.rectangle((x+w*.3,y+h*.42,x+w*.7,y+h*.58),fill='#120d0b')
 x,y,w,h=area('stripe')
 for i,c in enumerate(['#24523c','#e6dcc0','#e2a17f','#1a1a18','#e2a17f','#e6dcc0','#e2a17f','#1a1a18','#e2a17f','#e6dcc0','#24523c']):d.rectangle((x,y+h*i/11,x+w,y+h*(i+1)/11),fill=c)
 # Carved brackets: pale outlines curling over dark green.
 x,y,w,h=area('scroll');d.rectangle((x,y,x+w,y+h),fill='#235240')
 for i in range(9):
  cx,cy,r=x+w*(.06+.11*i),y+h*(.3 if i%2 else .68),h*.3
  for k,(c,t) in enumerate((('#9fcdb0',7),('#dd9d80',4))):
   a0=rnd.uniform(0,360);d.arc((cx-r+k*r*.35,cy-r+k*r*.35,cx+r-k*r*.35,cy+r-k*r*.35),a0,a0+265,fill=c,width=t*K)
 d.line((x,y+h*.03,x+w,y+h*.03),fill='#a9d2b8',width=8*K);d.line((x,y+h*.97,x+w,y+h*.97),fill='#dd9d80',width=8*K)
 def grain(name,base,n,long,spread,seam=0,seamc=None,down=False):
  x,y,w,h=area(name);b=Image.new('RGB',(w,h),base);g=ImageDraw.Draw(b);c0=b.getpixel((0,0))
  for _ in range(n):
   k=rnd.gauss(1,spread);c=tuple(max(0,min(255,int(v*k))) for v in c0);px,py=rnd.randrange(w),rnd.randrange(h);l,t=rnd.randint(2,long)*K,rnd.randint(1,2)*K
   g.rectangle((px,py,px+(t if down else l),py+(l if down else t)),fill=c)
  b=b.filter(ImageFilter.GaussianBlur(.8*K));g=ImageDraw.Draw(b)
  for i in range(seam):
   if down:g.rectangle((w*i/seam,0,w*i/seam+2*K,h),fill=seamc)
   else:g.rectangle((0,h*i/seam,w,h*i/seam+2*K),fill=seamc)
  im.paste(b,(x,y))
 grain('granite','#c2c0b9',9000,3,.07);grain('redwood','#86251f',1500,46,.16);grain('tile','#55585c',2600,8,.2);grain('plaster','#dedbd2',900,30,.07)
 grain('floor','#7c4a31',2600,60,.16,8,'#3d2116');grain('plank','#4c1b17',1300,40,.18,8,'#1f0b09');grain('gable','#7a221e',900,40,.14,11,'#3f110f',True)
 x,y,w,h=area('sign');d.rectangle((x,y,x+w,y+h),fill='#3b1712');d.rectangle((x+w*.045,y+h*.1,x+w*.955,y+h*.9),fill='#0f0e0d')
 font=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc',int(h*.6))
 for i,ch in enumerate('樓平太'):d.text((x+w*(.215+.285*i),y+h*.49),ch,font=font,fill='#ece6d4',anchor='mm',stroke_width=2*K,stroke_fill='#ece6d4') # read from right to left, as on the real board
 im.resize((SIZE,SIZE),Image.LANCZOS).save(out)

try:import bpy
except ImportError:
 sheet=os.path.join(tempfile.mkdtemp(),'taepyeongnu.png');paint(sheet)
 sys.exit(subprocess.call([os.environ.get('BLENDER','blender'),'-b','--factory-startup','-P',os.path.abspath(__file__),'--',sheet]))
import bmesh
from mathutils import Vector
from mathutils.bvhtree import BVHTree
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
image=bpy.data.images.load(sys.argv[-1]);image.name='taepyeongnu'
mat=bpy.data.materials.new('painted');mat.use_nodes=True;shader=mat.node_tree.nodes['Principled BSDF'];tex=mat.node_tree.nodes.new('ShaderNodeTexImage');tex.image=image
mat.node_tree.links.new(tex.outputs['Color'],shader.inputs['Base Color']);shader.inputs['Roughness'].default_value=.78
V=Vector;B=lambda p:V((p[0],-p[2],p[1]))
def uv(name,u,v):
 """u right and v up inside a patch, kept off its edge."""
 if name in flat:return (flats.index(name)*64+32)/SIZE,1-32/SIZE
 x,y,w,h=patch[name];return (x+4+u*(w-8))/SIZE,1-(y+4+(1-v)*(h-8))/SIZE
QUAD=((0,0),(1,0),(1,1),(0,1))

class Part:
 def __init__(s,name):s.name=name;s.v=[];s.f=[];s.uv=[]
 def face(s,pts,name,at=QUAD):
  n=len(s.v);s.v+=[B(p) for p in pts];s.f.append(tuple(range(n,n+len(pts))));s.uv.append([uv(name,*at[i%len(at)]) for i in range(len(pts))])
 # Box between two points. up is the direction of its height.
 def beam(s,a,b,w,h,name,end=None,up=(0,1,0),top=None):
  a,b=V(a),V(b);f=(b-a).normalized();r=f.cross(V(up)).normalized()*w/2;u=r.cross(f).normalized()*h/2
  P=lambda q,i,j:q+r*i+u*j
  s.face([P(a,1,-1),P(b,1,-1),P(b,1,1),P(a,1,1)],name);s.face([P(b,-1,-1),P(a,-1,-1),P(a,-1,1),P(b,-1,1)],name)
  s.face([P(a,1,1),P(b,1,1),P(b,-1,1),P(a,-1,1)],top or name);s.face([P(a,-1,-1),P(b,-1,-1),P(b,1,-1),P(a,1,-1)],top or name)
  s.face([P(a,-1,-1),P(a,1,-1),P(a,1,1),P(a,-1,1)],end or name);s.face([P(b,1,-1),P(b,-1,-1),P(b,-1,1),P(b,1,1)],end or name)
 def box(s,x,y,z,w,h,d,name):s.beam((x-w/2,y,z),(x+w/2,y,z),d,h,name)
 def tube(s,a,b,r,name,n=8,end=None,r2=None):
  a,b=V(a),V(b);f=(b-a).normalized();u=f.orthogonal().normalized();v=f.cross(u);r2=r if r2 is None else r2
  q=[u*cos(2*pi*i/n)+v*sin(2*pi*i/n) for i in range(n)]
  for i in range(n):j=(i+1)%n;s.face([a+q[i]*r,a+q[j]*r,b+q[j]*r2,b+q[i]*r2],name,((i/n,0),((i+1)/n,0),((i+1)/n,1),(i/n,1)))
  ring=[(.5+.5*cos(2*pi*i/n),.5+.5*sin(2*pi*i/n)) for i in range(n)]
  s.face([b+k*r2 for k in q],end or name,ring);s.face([a+k*r for k in q[::-1]],end or name,ring[::-1])
 # Smooth closed outline of (out, up) pairs cut from a board standing on the line from o along dir.
 def cut(s,o,dir,line,thick,name,edge,k=3):
  n=len(line);pts=[]
  for i in range(n):
   p0,p1,p2,p3=[line[(i+j)%n] for j in(-1,0,1,2)]
   for q in range(k):
    t=q/k;pts.append(tuple(.5*(2*p1[c]+(p2[c]-p0[c])*t+(2*p0[c]-5*p1[c]+4*p2[c]-p3[c])*t*t+(3*p1[c]-p0[c]-3*p2[c]+p3[c])*t**3) for c in(0,1)))
  if sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(pts,pts[1:]+pts[:1]))<0:pts=pts[::-1]
  dx,dz=dir;L=hypot(dx,dz);dx/=L;dz/=L;sx,sz=-dz*thick/2,dx*thick/2;xs=[p[0] for p in pts];ys=[p[1] for p in pts]
  P=lambda p,m:(o[0]+dx*p[0]+sx*m,o[1]+p[1],o[2]+dz*p[0]+sz*m)
  at=[((p[0]-min(xs))/(max(xs)-min(xs)),(p[1]-min(ys))/(max(ys)-min(ys))) for p in pts]
  s.face([P(p,1) for p in pts],name,at);s.face([P(p,-1) for p in pts[::-1]],name,at[::-1])
  for a,b in zip(pts,pts[1:]+pts[:1]):s.face([P(a,1),P(a,-1),P(b,-1),P(b,1)],edge)
 def done(s,smooth=34,rays=20):
  me=bpy.data.meshes.new(s.name);me.from_pydata(s.v,[],s.f);me.materials.append(mat)
  layer=me.uv_layers.new(name='UVMap').data;i=0
  for f in s.uv:
   for q in f:layer[i].uv=q;i+=1
  bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0004);bmesh.ops.dissolve_degenerate(bm,dist=.0002,edges=bm.edges)
  bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4])
  for f in bm.faces:f.smooth=True
  for e in bm.edges:e.smooth=len(e.link_faces)==2 and e.calc_face_angle(4)<math.radians(smooth)
  bm.to_mesh(me)
  # Contact shade: how much open air each corner sees, above the ground.
  tree=BVHTree.FromBMesh(bm);rnd=random.Random(5);dirs=[]
  while len(dirs)<rays:
   q=V([rnd.uniform(-1,1) for _ in range(3)])
   if .2<q.length<1:dirs.append(q.normalized())
  col=me.color_attributes.new('Color','BYTE_COLOR','CORNER').data;seen={}
  for f in me.polygons:
   for li in f.loop_indices:
    vi=me.loops[li].vertex_index;key=vi,tuple(round(c,1) for c in f.normal)
    if key not in seen:
     p=me.vertices[vi].co;o=p+(f.center-p)*.04+f.normal*.012;hit=tot=0
     for q in dirs:
      w=q.dot(f.normal);q=q if w>0 else -q;w=abs(w);tot+=w;at=tree.ray_cast(o,q,2.2)
      if at[0]:hit+=w*(1-at[3]/2.2)**.6
     seen[key]=1-.72*hit/tot
    c=seen[key];col[li].color=(c,c,c,1)
  bm.free();o=bpy.data.objects.new(s.name,me);scene.collection.objects.link(o);print(s.name,sum(len(f.vertices)-2 for f in me.polygons),'triangles');return o

PX=[-7.2,-4.95,-1.65,1.65,4.95,7.2];PZ=[-4.2,-2.1,0,2.1,4.2];DX,DZ=8.6,5.6
outer=[(x,z) for x in PX for z in PZ if abs(x)>7 or abs(z)>4]
def out(x,z):return ((x>7)-(x<-7),(z>4)-(z<-4))
p=Part('taepyeongnu')
# --- Tapered granite posts, with eight slimmer ones inside.
def post(x,z,a,b,h):
 r=a*.54
 p.box(x,.14,z,2*r,.28,2*r,'granite')
 q=[(-1,1),(1,1),(1,-1),(-1,-1)]
 for i in range(4):
  j=(i+1)%4;p.face([(x+q[i][0]*a/2,.28,z+q[i][1]*a/2),(x+q[j][0]*a/2,.28,z+q[j][1]*a/2),(x+q[j][0]*b/2,h,z+q[j][1]*b/2),(x+q[i][0]*b/2,h,z+q[i][1]*b/2)],'granite')
for x,z in outer:post(x,z,.86,.58,2.62)
for x in PX[1:5]:
 for z in(-2.1,2.1):post(x,z,.6,.46,2.62)
corbel=[(.24,2.66),(.62,2.66),(.6,2.5),(.5,2.42),(.5,2.3),(.4,2.22),(.38,2.1),(.27,2.05)]
for x,z in outer:
 a,b=out(x,z)
 for d in([(a,0)] if a else [])+([(0,b)] if b else []):p.cut((x,0,z),d,corbel,.24,'redwood','red')
# --- Deck. Two stairs climb below the end bays.
SX,SW,Z0,TREAD,N=6.05,.6,-3.4,.27,18;RISE=3.12/N;H0,H1=-2.5,1.45
for x0,x1,z0,z1 in([-DX,DX,-DZ,H0],[-DX,DX,H1,DZ],[-DX,-SX-.65,H0,H1],[-SX+.65,SX-.65,H0,H1],[SX+.65,DX,H0,H1]):
 nx=max(1,round((x1-x0)/2.4));nz=max(1,round((z1-z0)/1.3))
 for i in range(nx):
  for j in range(nz):
   a,b=x0+(x1-x0)*i/nx,x0+(x1-x0)*(i+1)/nx;c,d=z0+(z1-z0)*j/nz,z0+(z1-z0)*(j+1)/nz
   p.face([(a,3.12,d),(b,3.12,d),(b,3.12,c),(a,3.12,c)],'floor');p.face([(a,2.98,c),(b,2.98,c),(b,2.98,d),(a,2.98,d)],'plank')
for x in [i*.55 for i in range(-15,16)]:
 for a,b in([(-DZ+.15,H0),(H1,DZ-.15)] if SX-.66<abs(x)<SX+.66 else [(-DZ+.15,DZ-.15)]):p.beam((x,2.9,a),(x,2.9,b),.12,.17,'redwood')
for z in PZ:
 for a,b in([(-DX+.15,-SX-.65),(-SX+.65,SX-.65),(SX+.65,DX-.15)] if H0<z<H1 else [(-DX+.15,DX-.15)]):p.beam((a,2.74,z),(b,2.74,z),.26,.24,'redwood')
for x in PX:
 p.beam((x,2.73,-DZ+.15),(x,2.73,DZ-.15),.26,.23,'redwood')
for s in(-1,1):
 for x in(SX-.65,SX+.65):p.beam((s*x,3.03,H0),(s*x,3.03,H1),.06,.2,'redwood')
 for z in(H0,H1):p.beam((s*(SX-.65),3.03,z),(s*(SX+.65),3.03,z),.06,.2,'redwood')
 for i in range(N):
  y,z=RISE*(i+1),Z0+TREAD*i;p.beam((s*SX-SW,y-.03,z+TREAD/2),(s*SX+SW,y-.03,z+TREAD/2),TREAD+.03,.06,'floor');p.face([(s*SX-SW,y-RISE,z),(s*SX+SW,y-RISE,z),(s*SX+SW,y-.05,z),(s*SX-SW,y-.05,z)][::-1],'dark')
 end=Z0+TREAD*N
 for q in(-1,1):
  x=s*SX+q*(SW+.02);p.cut((x,0,Z0),(0,1),[(-.02,0),(-.02,.2),(TREAD*N,3.05),(TREAD*N,0)],.05,'plank','dark',1)
  rail=[(x,.95,Z0+.1),(x,3.12+.9,end-.15)]
  p.tube(rail[0],rail[1],.035,'red',6);p.beam((x,.1,Z0+.1),(x,.98,Z0+.1),.08,.08,'red',up=(1,0,0))
  for z in(-2.45,-1.5,-.5,.5,1.4):p.beam((x,3.1,z),(x,4.02,z),.07,.07,'red',up=(1,0,0))
  for y in(3.55,4.02):p.tube((x,y,H0+.03),(x,y,H1-.03),.03,'red' if y>4 else 'orange',6)
 for y in(3.55,4.02):p.tube((s*SX-SW,y,H0+.03),(s*SX+SW,y,H0+.03),.03,'red' if y>4 else 'orange',6)
 p.beam((s*SX-SW,1.5,end),(s*SX+SW,1.5,end),.05,3,'plank')
# --- Leaning skirt boards and the curved balustrade above them.
def loop(o):return [(-DX-o,DZ+o),(DX+o,DZ+o),(DX+o,-DZ-o),(-DX-o,-DZ-o)]
def ring(o0,y0,o1,y1,name,parts=(8,5),both=False):
 a,b=loop(o0),loop(o1)
 for i in range(4):
  j=(i+1)%4;n=parts[i%2]
  for k in range(n):
   L=lambda c,t:(c[i][0]+(c[j][0]-c[i][0])*t,c[i][1]+(c[j][1]-c[i][1])*t)
   u,v,w,x=L(a,k/n),L(a,(k+1)/n),L(b,(k+1)/n),L(b,k/n);q=[(u[0],y0,u[1]),(v[0],y0,v[1]),(w[0],y1,w[1]),(x[0],y1,x[1])]
   p.face(q,name)
   if both:p.face(q[::-1],name)
ring(-.17,2.56,-.02,3.13,'redwood');ring(-.02,3.13,-.1,3.13,'red');ring(-.27,2.98,-.17,2.56,'dark')
ring(-.06,3.13,-.03,3.37,'slot',(30,20),True)
for o,y,r,name in((-.02,3.41,.035,'dark'),(.05,3.7,.032,'orange'),(.2,4.02,.046,'red')):
 c=loop(o)
 for i in range(4):
  a,b=c[i],c[(i+1)%4];e=V((b[0]-a[0],0,b[1]-a[1])).normalized()*(.14 if y>4 else 0);p.tube((a[0]-e.x,y,a[1]-e.z),(b[0]+e.x,y,b[1]+e.z),r,name,8)
leg=[(-.12,2.74),(.0,2.7),(.07,2.8),(.0,2.88),(.1,2.97),(.03,3.05),(.13,3.14),(.07,3.23),(.17,3.34),(.12,3.46),(.16,3.62),(.27,3.9),(.14,3.92),(.05,3.7),(-.02,3.5),(-.04,3.3),(-.06,3.0)]
c=loop(0)
for i in range(4):
 a,b=c[i],c[(i+1)%4];n=(30,20)[i%2];o=(0,1) if i==0 else (1,0) if i==1 else (0,-1) if i==2 else (-1,0)
 for k in range(1,n):
  x,z=a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n
  p.cut((x,0,z),o,leg,.085,'redwood','red',2);X,Z=x+o[0]*.2,z+o[1]*.2
  p.box(X,3.945,Z,.17 if o[1] else .12,.06,.12 if o[1] else .17,'jade')
 L=hypot(*a);d=(1 if a[0]>0 else -1,1 if a[1]>0 else -1);p.cut((a[0],0,a[1]),d,[(u*1.35,v) for u,v in leg],.11,'redwood','red',2);p.box(a[0]+d[0]*.2,3.945,a[1]+d[1]*.2,.18,.07,.18,'jade')
# --- Upper columns, painted beams and carved brackets.
wing=[(.1,.0),(.36,-.05),(.58,.03),(.8,.24),(.98,.33),(.86,.42),(.66,.33),(.52,.39),(.36,.33),(.1,.36)]
drop=[(.1,.36),(.3,.36),(.6,.42),(.52,.24),(.36,.2),(.36,.04),(.24,-.02),(.26,-.2),(.16,-.34),(.1,-.3)]
stand=[(-.3,.34),(-.33,.24),(-.2,.2),(-.18,.1),(-.1,.09),(-.1,0),(.1,0),(.1,.09),(.18,.1),(.2,.2),(.33,.24),(.3,.34)]
def wall(a,b,face):
 """One bay between two columns. face is the outward direction."""
 L=hypot(b[0]-a[0],b[1]-a[1]);A=lambda t,y,o=0:(a[0]+(b[0]-a[0])*t+face[0]*o,y,a[1]+(b[1]-a[1])*t+face[1]*o)
 p.beam(A(0,5.94),A(1,5.94),.24,.38,'beam',top='pink');p.beam(A(0,6.59),A(1,6.59),.2,.19,'frieze',top='pink')
 p.tube(A(0,6.86),A(1,6.86),.17,'green',10)
 p.beam(A(0,6.79,.175),A(1,6.79,.175),.02,.2,'frieze')
 p.beam(A(0,6.32),A(1,6.32),.03,.36,'shade')
 for t in((.5,) if L<2.6 else (.32,.68)):p.cut(A(t,6.14),(b[0]-a[0],b[1]-a[1]),stand,.17,'scroll','mint',2)
for s in(-1,1):
 for a,b in zip(PX,PX[1:]):wall((a,s*4.2),(b,s*4.2),(0,s))
 for a,b in zip(PZ,PZ[1:]):wall((s*7.2,a),(s*7.2,b),(s,0))
for x,z in outer:
 p.box(x,3.2,z,.56,.16,.56,'granite');p.tube((x,3.12,z),(x,5.76,z),.215,'red',14,r2=.2);p.tube((x,5.74,z),(x,6.9,z),.2,'green',12)
 a,b=out(x,z);dirs=([(a,0)] if a else [])+([(0,b)] if b else [])
 if a and b:dirs.append((a,b))
 for d in dirs:
  k=1.3 if d[0] and d[1] else 1
  p.cut((x,5.62,z),d,[(u*k,v) for u,v in drop],.15,'scroll','pink',3);p.cut((x,6.02,z),d,[(u*k,v) for u,v in wing],.15,'scroll','mint',3)
  n=V((d[0],0,d[1])).normalized();c=V((x,6.62,z));p.beam(c,c+n*.62*k,.21,.3,'scroll','flower')
 if not(a and b):
  for q in(-1,1):p.cut((x,6.1,z),(0,q) if a else (q,0),[(u*.72,v*.9) for u,v in wing],.17,'scroll','mint',3)
for x in PX[1:5]:
 p.beam((x,6.75,-4.2),(x,6.75,4.2),.4,.46,'beam',top='green')
 for z in(-2,2):p.box(x,7.35,z,.5,.8,.34,'green')
 p.beam((x,7.8,-2.2),(x,7.8,2.2),.3,.36,'beam',top='green');p.box(x,8.4,0,.36,.9,.3,'green')
for z,y in((-2,7.86),(2,7.86),(0,8.98)):p.tube((-6.2,y,z),(6.2,y,z),.16,'green',10)
# Name board towards the sea.
q=[V((sx*.98,5.84+(sy>0)*.8,4.5+(sy>0)*.2)) for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1))];n=V((0,-.24,.97))
p.face([v+n*.05 for v in q],'sign')
for a,b in zip(q,q[1:]+q[:1]):p.beam(a,b,.1,.09,'brown',up=n)
p.face([v-n*.02 for v in q[::-1]],'brown')
# --- Hip-and-gable roof, a concave slope with lifted corners.
EX,EZ,GX,Y0=10.2,7.2,6.2,6.42
def height(x,z):
 x,z=abs(x),abs(z);s=EZ-z if x<=GX else min(EZ-z,EX-x);s=max(0,s)
 return Y0+.34*s+.0125*s*s+.98*(min(1,x/EX)*min(1,z/EZ))**0*(max(min(1,x/EX)**3.4*min(1,z/EZ)**3.4,0))+.26*(x/GX)**2*max(0,1-z/EZ)**2*(x<=GX+.01)
def at(x,z,o=0):
 k=.26*(min(1,abs(x)/EX)*min(1,abs(z)/EZ))**3;return V((x+math.copysign(k,x),height(x,z)+o,z+math.copysign(k,z)))
def slope(s0,s1,rows,cols,off,name,down=False,inner=False):
 for q in(-1,1):
  for kind in(0,1):
   top=min(s1,4.35 if kind else s1);bottom=s0
   if bottom>=top:continue
   def P(i,j):
    s=bottom+(top-bottom)*i/rows;half=(EZ-s) if kind else (EX-s if s<4 else GX);t=-1+2*j/cols
    return (q*(EX-s),t*max(half,.01)) if kind else (t*half,q*(EZ-s))
   for i in range(rows):
    for j in range(cols):
     f=[at(*P(i,j),off),at(*P(i,j+1),off),at(*P(i+1,j+1),off),at(*P(i+1,j),off)]
     if (f[1]-f[0]).cross(f[3]-f[0]).y<0:f=f[::-1]
     p.face(f[::-1] if down else f,name)
slope(0,7.2,9,18,0,'tile');slope(.12,1.32,2,18,-.2,'soffit',True);slope(1.25,7.1,6,18,-.33,'soffit',True)
def roll(P,smax):
 n=max(1,round(smax/.68));last=None;side=None
 for i in range(n+1):
  s=smax*i/n;a,b=at(*P(s)),at(*P(min(smax,s+.05)) if s<smax else P(s-.05));f=(b-a if s<smax else a-b).normalized();w=f.cross(V((0,1,0))).normalized();u=w.cross(f)
  R=lambda r:[a+w*r*cos(pi*k/4)+u*(r*sin(pi*k/4)+.015) for k in range(5)]
  if last:
   e=R(.082)
   for k in range(4):p.face([last[k],last[k+1],e[k+1],e[k]],'tile',((k/4,(i%3)/3),((k+1)/4,(i%3)/3),((k+1)/4,(i%3+1)/3),(k/4,(i%3+1)/3)))
  last=R(.1)
  if i==0:p.tube(a-f*.05+u*.02,a+f*.02+u*.02,.105,'tile',10)
STEP=.3
for q in(-1,1):
 for i in range(-33,34):
  x=i*STEP;roll(lambda s:(x,q*(EZ-s)),7.05 if abs(x)<=GX else max(.15,EX-abs(x)))
 for i in range(-23,24):
  z=i*STEP;roll(lambda s:(q*(EX-s),z),min(4.0,max(.15,EZ-abs(z))))
# Drip tiles hang between the rolls, over a painted edge board.
def eave(P,n):
 for i in range(n):
  a,b=P(i/n),P((i+1)/n);A,C=at(*a),at(*b);m=(A+C)/2;d=V((0,-.13,0));z=V((0,.0,0))
  for w in(1,-1):p.face([A+V((0,-.03,0)),m+d,C+V((0,-.03,0)),C+V((0,.05,0)),A+V((0,.05,0))][::w],'tile')
 k=16
 for i in range(k):
  a,b=at(*[c*.988 for c in P(i/k)],-.13),at(*[c*.988 for c in P((i+1)/k)],-.13);p.beam(a,b,.1,.11,'green',top='pink')
eave(lambda t:(-9.9+19.8*t,EZ),66);eave(lambda t:(9.9-19.8*t,-EZ),66);eave(lambda t:(EX,6.9-13.8*t),46);eave(lambda t:(-EX,-6.9+13.8*t),46)
# Round rafters with flowered ends, square flying rafters above, fanning out at the corners.
def rafter(P,Q,k):
 """P gives the eave point for a distance from the edge, Q the inner end."""
 a,b=at(*Q,-.43),at(*P(1.12),-.43);p.tube(a,b,.078,'green',7,'flower')
 a,b=at(*P(1.75),-.31),at(*P(.1),-.255);p.beam(a,b,.1,.1,'green','tip',top='pink')
def fan(half,inner,along):
 k=round(2*half/.33)
 for i in range(k+1):
  t=-half+2*half*i/k;m=abs(t);yield t,(t if m<=inner else math.copysign(inner+(m-inner)*.1,t))
for q in(-1,1):
 for t,i in fan(9.72,6.7,0):
  far=abs(t)>6.7
  rafter(lambda s,t=t,i=i:(i+(t-i)*(1-s/3.6) if far else t,q*(EZ-s)),(i,q*(3.55 if far else 2)),0)
  if not far and abs(t)<6.1:p.tube(at(t,q*2.1,-.45),at(t,q*.05,-.45),.07,'green',6)
 for t,i in fan(6.72,3.7,1):
  far=abs(t)>3.7
  rafter(lambda s,t=t,i=i:(q*(EX-s),i+(t-i)*(1-s/3.6) if far else t),(q*(6.55 if far else 6.3),i),0)
 for w in(-1,1):
  pts=[at(w*(EX-s),q*(EZ-s),-.47) for s in(3.7,2.9,2.2,1.6,1.1,.6,.08)]
  for a,b in zip(pts,pts[1:]):p.beam(a,b+(b-a)*(.03 if b is not pts[-1] else 0),.27,.36,'stripe','flower',top='stripe')
# White plastered ridges with a tile cap, and guardian heads.
def ridge(pts,w,h,lift=0):
 for a,b in zip(pts,pts[1:]):
  u=V((0,1,0));p.beam(a+u*(h/2+lift),b+u*(h/2+lift),w,h,'plaster');p.beam(a+u*(lift+.03),b+u*(lift+.03),w+.1,.09,'tile')
  p.beam(a+u*(h+lift+.02),b+u*(h+lift+.02),w+.08,.05,'tile');p.tube(a+u*(h+lift+.05),b+u*(h+lift+.05),.095,'tile',8)
head=[(-.32,0),(-.38,.24),(-.26,.44),(-.12,.58),(.04,.54),(.12,.4),(.3,.44),(.44,.34),(.4,.2),(.3,.14),(.32,0)]
def beast(o,d,k):p.cut(o,d,[(a*k,b*k) for a,b in head],.26*k**.5,'tile','tile',2)
ridge([at(-GX+2*GX*i/12,0) for i in range(13)],.3,.46)
for w in(-1,1):
 beast(at(w*(GX-.15),0,.44),(w,0),.95)
 for q in(-1,1):
  ridge([at(w*(GX-.02),q*z,.02) for z in(.1,.8,1.6,2.4,3.15)],.26,.34);beast(at(w*(GX-.02),q*3.3,.1),(0,q),.85)
  hip=[at(w*(EX-s),q*(EZ-s),.02) for s in(3.85,3,2.2,1.4,.7,.12)];ridge(hip,.24,.3);beast(at(w*(EX-1.05),q*(EZ-1.05),.34),(w,q),.62)
 # Gable: red boards behind a green bargeboard.
 x=w*5.95;zs=[-2.95+5.9*i/12 for i in range(13)]
 for a,b in zip(zs,zs[1:]):
  f=[(x,7.95,b),(x,7.95,a),(x,height(GX,a)-.1,a),(x,height(GX,b)-.1,b)];u0,u1=(b+2.95)/5.9,(a+2.95)/5.9
  if height(GX,(a+b)/2)>8.1:p.face(f if w>0 else f[::-1],'gable',((u0,0),(u1,0),(u1,1),(u0,1)))
 for q in(-1,1):
  for a,b in zip((0,.8,1.6,2.4),(.8,1.6,2.4,3.1)):p.beam(at(w*(GX-.02),q*a,-.2),at(w*(GX-.02),q*b,-.2),.07,.34,'green',top='pink')
p.done()

# --- Iron field gun on a spoked carriage, muzzle towards +z.
p=Part('cannon')
A=lambda t,o=0:V((0,1.02+t*.27+o,.05+t*.96))
for a,b,r,r2 in((-.95,-.9,.13,.2),(-.9,-.2,.2,.18),(-.2,.75,.17,.145),(.75,1.45,.14,.115),(1.45,1.62,.13,.165)):p.tube(A(a),A(b),r,'iron',14,r2=r2)
for t in(-.88,-.2,.75,1.4):p.tube(A(t),A(t+.06),.225-.05*(t+.88),'iron',14)
p.tube(A(1.621),A(1.624),.085,'black',12);p.tube(A(-1.1),A(-.95),.07,'iron',10);p.tube((-.5,1.03,.05),(.5,1.03,.05),.06,'iron',10)
for s in(-1,1):
 p.beam((s*.24,.95,.3),(s*.24,.16,-1.9),.1,.26,'iron');W=s*.55
 for i in range(16):
  a,b=2*pi*i/16,2*pi*(i+1)/16;p.beam((W,.62+.56*sin(a),.1+.56*cos(a)),(W,.62+.56*sin(b),.1+.56*cos(b)),.09,.1,'iron',up=(0,sin((a+b)/2),cos((a+b)/2)))
 for i in range(10):a=2*pi*i/10;p.beam((W,.62,.1),(W,.62+.54*sin(a),.1+.54*cos(a)),.05,.05,'iron',up=(1,0,0))
 p.tube((W-.09,.62,.1),(W+.09,.62,.1),.1,'iron',10)
p.tube((-.55,.62,.1),(.55,.62,.1),.05,'iron',8);p.box(0,.2,-1.8,.6,.1,.16,'iron')
p.done(rays=14)

out=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'assets/models/taepyeongnu.glb')
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_yup=True,export_animations=False,export_vertex_color='ACTIVE',export_all_vertex_colors=True,export_image_format='WEBP',export_image_quality=88)

# Store positions as 16-bit, normals and shade as 8-bit numbers (KHR_mesh_quantization), a third of the size.
import json,struct
import numpy as np
raw=open(out,'rb').read();n=struct.unpack('<I',raw[12:16])[0];doc=json.loads(raw[20:20+n]);data=raw[28+n:];blob=bytearray();views=[]
kind={5121:np.uint8,5123:np.uint16,5125:np.uint32,5126:np.float32};wide=dict(SCALAR=1,VEC2=2,VEC3=3,VEC4=4)
def put(b,**k):
 while len(blob)%4:blob.append(0)
 views.append(dict(buffer=0,byteOffset=len(blob),byteLength=len(b),**k));blob.extend(b);return len(views)-1
def read(i):
 a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']];c=wide[a['type']]
 return np.frombuffer(data,kind[a['componentType']],a['count']*c,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,c)
accessors=[]
def add(arr,comp,typ,view,**k):accessors.append(dict(bufferView=view,componentType=comp,count=len(arr),type=typ,**k));return len(accessors)-1
pad=lambda a,t:np.hstack([a,np.zeros((len(a),1),t)]).astype(t)
for node in doc['nodes']:
 for prim in doc['meshes'][node['mesh']]['primitives']:
  A=prim['attributes'];P=read(A['POSITION']);mid=(P.max(0)+P.min(0))/2;half=float(np.abs(P-mid).max())
  node['translation']=mid.tolist();node['scale']=[half]*3
  q=np.round((P-mid)/half*32767).astype(np.int16);N=np.round(read(A['NORMAL'])*127).astype(np.int8);U=np.round(np.clip(read(A['TEXCOORD_0']),0,1)*65535).astype(np.uint16);C=read(A['COLOR_0'])
  C=np.round(C/(65535 if C.dtype==np.uint16 else 1 if C.dtype==np.float32 else 255)*255).astype(np.uint8)[:,:3];I=read(prim['indices']).ravel()
  prim['attributes']=dict(POSITION=add(q,5122,'VEC3',put(pad(q,np.int16).tobytes(),byteStride=8,target=34962),normalized=True,min=q.min(0).tolist(),max=q.max(0).tolist()),
   NORMAL=add(N,5120,'VEC3',put(pad(N,np.int8).tobytes(),byteStride=4,target=34962),normalized=True),TEXCOORD_0=add(U,5123,'VEC2',put(U.tobytes(),byteStride=4,target=34962),normalized=True),
   COLOR_0=add(C,5121,'VEC3',put(pad(C,np.uint8).tobytes(),byteStride=4,target=34962),normalized=True))
  t=np.uint32 if len(P)>65535 else np.uint16;prim['indices']=add(I,5125 if t==np.uint32 else 5123,'SCALAR',put(I.astype(t).tobytes(),target=34963))
for i in doc['images']:v=doc['bufferViews'][i['bufferView']];o=v.get('byteOffset',0);i['bufferView']=put(data[o:o+v['byteLength']])
while len(blob)%4:blob.append(0)
doc.update(accessors=accessors,bufferViews=views,buffers=[dict(byteLength=len(blob))])
for k in('extensionsUsed','extensionsRequired'):doc[k]=sorted(set(doc.get(k,[]))|{'KHR_mesh_quantization'})
text=json.dumps(doc,separators=(',',':')).encode();text+=b' '*(-len(text)%4)
with open(out,'wb') as f:f.write(struct.pack('<4sII',b'glTF',2,28+len(text)+len(blob))+struct.pack('<II',len(text),0x4E4F534A)+text+struct.pack('<II',len(blob),0x4E4942)+blob)
print(out,os.path.getsize(out))
