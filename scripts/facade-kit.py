# Builds assets/models/facade-kit.glb, the modules placed by src/regions/facade-kit.js.
# blender -b --factory-startup -P scripts/facade-kit.py
# x runs right, z up and out() comes off the wall. The loader stretches a module by
# moving everything beyond a quarter of its size outwards, so profiles keep their width.
import bpy,math,os
bpy.ops.wm.read_factory_settings(use_empty=True)
colors={'wall':(1,1,1),'frame':(1,1,1),'glass':(1,1,1),'steel':(.55,.58,.6),'white':(.85,.86,.85),
 'dark':(.03,.033,.038),'red':(.55,.02,.025),'blue':(.03,.13,.36),'grille':(.16,.17,.18),'yellow':(.78,.5,.03),'linen':(.36,.34,.3)}
mats={}
for k,c in colors.items():
 m=mats[k]=bpy.data.materials.new(k);m.use_nodes=True
 m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*c,1)

class Part:
 def __init__(s,name):s.name=name;s.v=[];s.f=[];s.m=[];s.uv=[]
 def face(s,pts,mat,uv=None):
  n=len(s.v);s.v+=[(x,-o,z) for x,z,o in pts];s.f.append(range(n,n+len(pts)));s.m.append(mat);s.uv+=uv or [(0,0)]*len(pts)
 # Box between x0..x1, z0..z1 and out0..out1. The side against the wall is left open.
 def box(s,x0,x1,z0,z1,o0,o1,mat,slope=0):
  t=z1-slope
  s.face([(x0,z0,o1),(x1,z0,o1),(x1,t,o1),(x0,t,o1)],mat)
  s.face([(x0,z1,o0),(x0,t,o1),(x1,t,o1),(x1,z1,o0)],mat)
  s.face([(x0,z0,o0),(x1,z0,o0),(x1,z0,o1),(x0,z0,o1)],mat)
  s.face([(x1,z0,o1),(x1,z0,o0),(x1,z1,o0),(x1,t,o1)],mat)
  s.face([(x0,z0,o0),(x0,z0,o1),(x0,t,o1),(x0,z1,o0)],mat)
 def solid(s,x0,x1,z0,z1,o0,o1,mat):
  s.box(x0,x1,z0,z1,o0,o1,mat);s.face([(x1,z0,o0),(x0,z0,o0),(x0,z1,o0),(x1,z1,o0)],mat)
 # Glass carries its pane number in the whole part of u.
 def glass(s,x0,x1,z0,z1,o,pane=0):
  s.face([(x0,z0,o),(x1,z0,o),(x1,z1,o),(x0,z1,o)],'glass',[(pane+.001,0),(pane+.999,0),(pane+.999,1),(pane+.001,1)])
 def ring(s,x0,x1,z0,z1,t,o0,o1,mat):
  s.box(x0,x1,z0,z0+t,o0,o1,mat);s.box(x0,x1,z1-t,z1,o0,o1,mat)
  s.box(x0,x0+t,z0+t,z1-t,o0,o1,mat);s.box(x1-t,x1,z0+t,z1-t,o0,o1,mat)
 def rod(s,x,z,o,r,length,axis,mat,n=10):
  def p(a,e):
   c,d=r*math.cos(a),r*math.sin(a)
   return {'x':(x+e,z+d,o+c),'z':(x+d,z+e,o+c),'o':(x+c,z+d,o+e)}[axis]
  a=[2*math.pi*i/n for i in range(n)]
  for i in range(n):s.face([p(a[i],0),p(a[i],length),p(a[(i+1)%n],length),p(a[(i+1)%n],0)][::-1 if axis=='o' else 1],mat)
  s.face([p(t,length) for t in a],mat);s.face([p(t,0) for t in a[::-1]],mat)
 def done(s):
  me=bpy.data.meshes.new(s.name);me.from_pydata(s.v,[],s.f)
  names=sorted(set(s.m))
  for n in names:me.materials.append(mats[n])
  layer=me.uv_layers.new()
  for i,uv in enumerate(s.uv):layer.data[i].uv=uv
  for p,m in zip(me.polygons,s.m):p.material_index=names.index(m)
  me.validate();me.update()
  bpy.context.scene.collection.objects.link(bpy.data.objects.new(s.name,me))

# Curtain wall bay with a tilting sash at the bottom left.
p=Part('curtain')
p.glass(-1.46,1.46,-1.46,1.46,.02)
p.ring(-1.5,1.5,-1.5,1.5,.06,0,.17,'frame')
p.box(-.035,.035,-1.44,1.44,0,.17,'frame');p.box(-1.44,1.44,-.84,-.78,0,.13,'frame')
p.ring(-1.42,-.055,-1.42,-.86,.05,.02,.1,'frame');p.box(-.78,-.68,-1.34,-1.31,.1,.13,'steel')
p.box(-1.5,1.5,-1.56,-1.5,0,.24,'frame',.03)
p.done()

p=Part('slim')
p.glass(-.96,.96,-.96,.96,.02);p.ring(-1,1,-1,1,.05,0,.14,'frame');p.box(-1,1,-1.05,-1,0,.2,'frame',.02)
p.done()

# Masonry bay with a deep opening, sliding sashes and a sloped sill.
p=Part('punched')
W,H,w0,z0,z1,o=1.45,1.77,.82,-1.05,1.05,.24
p.face([(-W,-H,o),(W,-H,o),(W,z0,o),(-W,z0,o)],'wall');p.face([(-W,z1,o),(W,z1,o),(W,H,o),(-W,H,o)],'wall')
p.face([(-W,z0,o),(-w0,z0,o),(-w0,z1,o),(-W,z1,o)],'wall');p.face([(w0,z0,o),(W,z0,o),(W,z1,o),(w0,z1,o)],'wall')
p.face([(-w0,z0,0),(-w0,z1,0),(-w0,z1,o),(-w0,z0,o)],'wall');p.face([(w0,z0,o),(w0,z1,o),(w0,z1,0),(w0,z0,0)],'wall')
p.face([(-w0,z1,0),(w0,z1,0),(w0,z1,o),(-w0,z1,o)],'wall')
for s in(-1,1):p.face([(s*W,-H,o if s>0 else 0),(s*W,-H,0 if s>0 else o),(s*W,H,0 if s>0 else o),(s*W,H,o if s>0 else 0)],'wall')
p.face([(-W,-H,0),(W,-H,0),(W,-H,o),(-W,-H,o)],'wall');p.face([(-W,H,o),(W,H,o),(W,H,0),(-W,H,0)],'wall')
p.box(-w0-.08,w0+.08,z0-.09,z0+.02,0,o+.09,'steel',.035)
p.glass(-.78,.78,z0,z1,.03);p.ring(-w0,w0,z0+.02,z1,.055,0,.12,'frame')
p.box(-.03,.03,z0+.07,z1-.05,.02,.1,'frame');p.box(-.77,.77,-.62,-.56,.02,.12,'frame')
p.done()

# Hotel room: sliding balcony door behind a rail.
p=Part('balcony')
p.glass(-1.36,1.36,-1.5,1.2,.03);p.ring(-1.4,1.4,-1.55,1.25,.07,0,.14,'frame')
p.box(-.045,.045,-1.48,1.18,.02,.12,'frame');p.box(.09,.12,-.5,-.1,.12,.16,'steel')
p.box(-1.5,1.5,-.5,-.44,.9,.97,'white');p.box(-1.5,1.5,-1.44,-1.4,.91,.96,'white')
for i in range(13):
 x=-1.44+i*.24;p.box(x-.012,x+.012,-1.4,-.5,.92,.945,'white')
p.done()

# Shopfront with double doors in the middle.
p=Part('shopfront')
T=1.75
for i,(a,b) in enumerate([(-2.95,-2),(-2,-.98),(-.94,0),(0,.94),(.98,2),(2,2.95)]):
 door=i in(2,3);p.glass(a,b,-1.62 if door else -1.32,1.02,.03,i);p.glass(a,b,1.08,1.7,.03,i)
p.ring(-3,3,-T,T,.07,0,.2,'frame')
p.box(-2.93,-.98,-1.68,-1.32,0,.18,'wall');p.box(.98,2.93,-1.68,-1.32,0,.18,'wall')
p.box(-2.93,2.93,1.02,1.09,0,.18,'frame')
for x in(-2,2):p.box(x-.03,x+.03,-1.32,1.68,0,.17,'frame')
for s in(-1,1):
 p.box(s*.98-.05,s*.98+.05,-1.68,1.68,0,.2,'frame')
 a,b=(-.93,-.01) if s<0 else(.01,.93)
 p.ring(a,b,-1.66,1.01,.06,.03,.14,'frame')
 h=s*.12;p.rod(h,-.75,.2,.017,1,'z','steel',8)
 for z in(-.62,.12):p.box(h-.012,h+.012,z,z+.024,.14,.2,'steel')
p.box(-1.1,1.1,-1.75,-1.68,.02,.42,'steel',.03)
p.done()

# Two tier fish tank. Pane 6 is the lower tier and pane 7 the upper.
p=Part('tank')
p.box(-1.1,1.1,0,.16,0,.52,'blue')
for i,z in enumerate((.16,.78)):
 p.glass(-1.06,1.06,z+.04,z+.52,.5,6+i);p.ring(-1.1,1.1,z,z+.56,.04,.46,.54,'white')
 for s in(-1,1):p.box(s*1.08-.02,s*1.08+.02,z,z+.56,0,.5,'white')
 p.box(-1.1,1.1,z+.54,z+.6,0,.52,'white')
for x in(-.7,.4):p.rod(x,.7,.56,.022,.75,'z','steel',8)
p.rod(-.7,1.45,.56,.022,1.1,'x','steel',8)
p.done()

# A stack of plastic stools.
p=Part('stools')
for i in range(5):
 z=.38+i*.075;p.box(-.15,.15,z,z+.03,.08,.38,'red')
 for x in(-.17,.13):
  for o in(.06,.36):p.box(x,x+.04,z-.38 if i==0 else z-.06,z,o,o+.04,'red')
p.done()

# Outdoor unit with its fan guard, bracket and pipe.
p=Part('ac')
p.box(-.42,.42,.08,.72,.04,.36,'white')
p.rod(-.1,.4,.355,.27,.012,'o','grille',20)
for r in(.09,.18,.26):
 for i in range(16):
  a,b=2*math.pi*i/16,2*math.pi*(i+1)/16
  q=lambda t,k:(-.1+k*math.cos(t),.4+k*math.sin(t),.385)
  p.face([q(a,r),q(a,r+.012),q(b,r+.012),q(b,r)],'white')
for i in range(5):p.box(.24,.38,.2+i*.09,.23+i*.09,.36,.37,'grille')
for x in(-.34,.3):p.box(x,x+.04,0,.08,0,.38,'steel')
p.rod(.46,.1,.12,.02,.5,'z','white',8)
p.done()

# Rooftop cooling unit with two fans.
p=Part('cooler')
p.solid(-1.2,1.2,.2,1.75,-.55,.55,'white')
for i in range(9):p.solid(-1.1,1.1,.34+i*.14,.41+i*.14,-.575,.575,'grille')
for x in(-.6,.6):p.rod(x,1.75,0,.44,.2,'z','grille',20)
for x in(-1.1,1):p.solid(x,x+.1,0,.2,-.5,.5,'steel')
p.rod(1.3,.1,.2,.06,1.3,'z','steel',8)
p.done()

# Kitchen extract duct that climbs a wall in three metre lengths.
p=Part('duct')
p.box(-.19,.19,0,3,.1,.46,'steel')
for z in(.02,1.48,2.94):p.box(-.22,.22,z,z+.05,.07,.49,'steel');p.box(-.24,.24,z+.01,z+.04,0,.1,'dark')
p.done()

# Roller blind half way down behind a curtain wall frame.
p=Part('blind')
p.face([(-1.45,.3,.04),(1.45,.3,.04),(1.45,1.45,.04),(-1.45,1.45,.04)],'linen');p.box(-1.45,1.45,.27,.31,.03,.06,'steel')
p.done()

# Steel service door under a small hood and lamp.
p=Part('door')
p.ring(-.55,.55,0,2.25,.07,0,.12,'steel');p.box(-.48,.48,.05,2.18,0,.07,'frame')
for z in(.35,1.25):p.box(-.34,.34,z,z+.65,.07,.085,'frame')
p.box(.3,.42,1.02,1.06,.07,.14,'steel');p.box(-.75,.75,2.42,2.5,0,.62,'steel',.05);p.box(-.12,.12,2.3,2.4,0,.16,'yellow')
p.done()

# Rolling shutter with guides and its housing.
p=Part('shutter')
for i in range(20):p.box(-1.4,1.4,.06+i*.13,.18+i*.13,0,.09,'steel',.03)
for s in(-1,1):p.box(s*1.45-.06,s*1.45+.06,0,2.7,0,.15,'dark')
p.box(-1.55,1.55,2.66,3.02,0,.32,'steel',.04);p.box(-1.4,1.4,0,.06,0,.12,'dark')
p.done()

p=Part('louver')
p.ring(-.7,.7,0,.9,.06,0,.12,'steel');p.face([(-.64,.06,.02),(.64,.06,.02),(.64,.84,.02),(-.64,.84,.02)],'dark')
for i in range(8):p.box(-.64,.64,.07+i*.097,.13+i*.097,.02,.11,'steel',.05)
p.done()

# Gas meters on their riser.
p=Part('meter')
for i in range(3):
 x=-.5+i*.5;p.box(x-.15,x+.15,1.05,1.42,.06,.26,'white');p.box(x-.09,x+.09,1.27,1.36,.26,.27,'dark')
 p.rod(x-.08,1.42,.15,.02,.3,'z','yellow',8)
p.rod(-.8,1.72,.15,.025,1.6,'x','yellow',8);p.rod(.8,0,.15,.025,1.74,'z','yellow',8)
p.done()

p=Part('pipe')
p.rod(0,0,.12,.055,3,'z','steel',8)
for z in(.5,2):p.box(-.09,.09,z,z+.05,0,.19,'dark')
p.done()

# Panelled rooftop water tank on a frame, with a ladder.
p=Part('cistern')
p.solid(-1.5,1.5,.35,2.35,-1,1,'white')
for i in range(4):
 x=-1.5+i;p.solid(x-.03,x+.03,.35,2.38,-1.03,1.03,'steel')
for z in(.35,1.33,2.32):p.solid(-1.53,1.53,z,z+.05,-1.03,1.03,'steel')
for x in(-1.4,-.05,1.3):p.solid(x,x+.1,0,.35,-1,1,'dark')
for x in(.8,1.2):p.box(x,x+.04,0,2.7,1.06,1.1,'steel')
for i in range(8):p.box(.8,1.24,.3+i*.3,.33+i*.3,1.06,1.1,'steel')
p.done()

out=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'assets/models/facade-kit.glb')
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_yup=True,export_animations=False)
