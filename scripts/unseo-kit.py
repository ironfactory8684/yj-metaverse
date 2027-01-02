# Builds assets/models/unseo.glb, placed by src/landmarks/unseo.js.
# python3 scripts/unseo-kit.py   (needs Pillow and Blender, path in $BLENDER; draws two sheets, then starts Blender on itself)
# Metres, y up. Buildings keep the axes of the map (x east, z south) around the origins below. The station uses its own axis.
# Shapes, colours and heights are estimated by eye from street views and photographs; every texture is drawn here.
import json,math,os,random,subprocess,sys,tempfile
from math import sin,cos,pi,hypot,atan2,ceil
HERE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SIZE=2048
# Patches: left, top, width, height.
patch={'curtain':(0,64,512,512),'teal':(512,64,512,256),'greendark':(512,320,512,256),'hotel':(1024,64,512,512),'perf':(1536,64,512,512),
 'panel':(0,576,512,256),'louver':(512,576,256,256),'stone':(768,576,256,256),'seam':(1024,576,256,256),'slats':(1280,576,256,256),'doors':(1536,576,512,256),
 'podium':(0,832,512,256),'strip':(896,1680,512,128),'vent':(512,960,256,128),'log':(768,832,256,256),'plank':(1024,832,256,256),'rail':(1280,832,256,256),'leaf':(1536,832,256,256),'fascia':(1792,832,256,128),
 'howard':(0,1152,1024,160),'lotte':(0,1312,1024,160),'lottebox':(1024,1152,512,160),'woori':(1536,1152,512,160),'mega':(1024,1312,768,96),'welcome':(1024,1408,768,96),
 'arex':(0,1472,1024,200),'forest':(0,1680,640,336),'yard':(640,1680,192,336),'hana':(1792,1312,256,96),'kb':(1792,1408,256,96)}
flat=dict(white='#e9eaea',silver='#b9bfc4',steel='#8f989f',dark='#2b3136',black='#15181a',cream='#d9cdb4',grey='#77787a',blue='#1f63ad',wood='#7a4a2c',bark='#4a2f20',paving='#8f8b84',green='#4f6b35',soil='#57493a',red='#c8242f',navy='#22396b',roof='#8c9194')
flats=list(flat)

def paint(day,night):
 from PIL import Image,ImageDraw,ImageFont
 rnd=random.Random(1427);im=Image.new('RGBA',(SIZE,SIZE),'#808080ff');lit=Image.new('RGB',(SIZE,SIZE),'black');d=ImageDraw.Draw(im);n=ImageDraw.Draw(lit)
 for i,k in enumerate(flats):d.rectangle((i*64,0,i*64+63,63),fill=flat[k])
 shade=lambda c,k:tuple(max(0,min(255,int(int(c[i:i+2],16)*k))) for i in(1,3,5))
 warm=['#ffd89a','#ffe7c0','#f4c985','#dfeaf2']
 def glaze(name,nx,ny,tone,line,w,p,mix=.12,every=1):
  x,y,W,H=patch[name];a,b=W/nx,H/ny
  for i in range(nx):
   for j in range(ny):
    q=(x+i*a,y+j*b,x+(i+1)*a-1,y+(j+1)*b-1);c=tone(i,j);d.rectangle(q,fill=shade(c,rnd.gauss(1,mix)))
    d.polygon([(q[0],q[3]),(q[0]+a*.5,q[1]),(q[0]+a*.8,q[1]),(q[0]+a*.3,q[3])],fill=shade(c,rnd.gauss(1.13,mix)))
    if rnd.random()<p(i,j):n.rectangle(q,fill=shade(rnd.choice(warm),rnd.uniform(.35,.9)))
  for i in range(nx+1):
   for g,c in((d,line),(n,'black')):g.rectangle((min(x+W-w,x+i*a-w/2),y,min(x+W,x+i*a+w/2),y+H-1),fill=c)
  for j in range(ny+1):
   for g,c in((d,line),(n,'black')):g.rectangle((x,min(y+H-w,y+j*b-w/2),x+W-1,min(y+H,y+j*b+w/2)),fill=c)
 # Blue vision glass between turquoise spandrels: four floors of eight panes.
 glaze('curtain',8,12,lambda i,j:('#3e7f97','#234a6e','#2b5579')[j%3] if (i*5+j)%17 else '#57a3b0','#9fb0b8',3,lambda i,j:.0 if j%3==0 else .22)
 glaze('teal',10,5,lambda i,j:('#5f9f9c','#3d7376','#4f8c8a','#47807f','#67a7a2')[j],'#b7cfcb',3,lambda i,j:.16)
 glaze('greendark',10,5,lambda i,j:'#2c5154' if j%2 else '#386367','#8fa9a8',3,lambda i,j:.16)
 glaze('strip',12,2,lambda i,j:'#25425f' if j else '#3a5d7c','#1b2024',4,lambda i,j:.35)
 glaze('podium',12,5,lambda i,j:('#2b3d47','#374d57','#4a8d93','#8c8340','#243038')[0 if (i*7+j*3)%5 else (i+j)%5],'#14181b',4,lambda i,j:.5)
 # Hotel wall: pale panels with scattered grey ones, a wide dark window in every bay. Four bays, three floors.
 x,y,W,H=patch['hotel'];d.rectangle((x,y,x+W,y+H),fill='#c9cacb')
 for i in range(4):
  for j in range(3):
   X,Y=x+i*128,y+j*171
   for _ in range(4):
    a=rnd.randrange(0,7)*16;v0,v1=rnd.choice(((2,52),(100,160),(112,168)));d.rectangle((X+12+a,Y+v0,X+26+a,Y+v1),fill=rnd.choice(['#9b9ea3','#a9acb0','#8d9197']))
   d.rectangle((X+14,Y+54,X+127-4,Y+98),fill='#33383d')
   for a,b,c in((18,44,'#555b61'),(47,91,'#5f86ab'),(94,119,'#555b61')):d.rectangle((X+a,Y+58,X+b,Y+94),fill=c)
   d.line((X+69,Y+58,X+69,Y+94),fill='#2a2f34',width=2);d.rectangle((X,Y,X+5,Y+171),fill='#dcdddd');d.line((X,Y+168,X+128,Y+168),fill='#adafb2',width=3)
   if rnd.random()<.55:n.rectangle((X+47,Y+58,X+91,Y+94),fill=shade(rnd.choice(warm),.85))
 # Perforated aluminium: 4 m square, a hole every 25 cm.
 x,y,W,H=patch['perf'];d.rectangle((x,y,x+W,y+H),fill='#d6d4d8')
 for i in range(16):
  for j in range(16):r=10;cx,cy=x+i*32+16,y+j*32+16;d.ellipse((cx-r,cy-r,cx+r,cy+r),fill='#77757e');n.ellipse((cx-r,cy-r,cx+r,cy+r),fill='#1d1a16')
 d.rectangle((x,y,x+W-1,y+2),fill='#b9b7bc')
 def joints(name,base,nx,ny,line,w=2,mix=.03):
  x,y,W,H=patch[name]
  for i in range(nx):
   for j in range(ny):d.rectangle((x+W*i/nx,y+H*j/ny,x+W*(i+1)/nx-1,y+H*(j+1)/ny-1),fill=shade(base,rnd.gauss(1,mix)))
  for i in range(nx):d.rectangle((x+W*i/nx,y,x+W*i/nx+w-1,y+H-1),fill=line)
  for j in range(ny):d.rectangle((x,y+H*j/ny,x+W-1,y+H*j/ny+w-1),fill=line)
 joints('panel','#a9b2bf',4,4,'#76808d',3);joints('stone','#8a8684',2,5,'#6b6866',3,.05);joints('fascia','#b8bdc0',2,1,'#7d8488',4)
 for name,base,gap,step,across in(('louver','#aeb5ba','#3b4247',16,0),('vent','#7d8184','#2e3235',16,1),('seam','#b4bbc0','#7f878d',32,0),('plank','#8a5a38','#3b2415',32,1)):
  x,y,W,H=patch[name];d.rectangle((x,y,x+W-1,y+H-1),fill=base);N=(H if across else W)//step
  for i in range(N):
   c=shade(base,rnd.gauss(1,.05));a=i*step;g=step//2 if name in('louver','vent') else 3
   d.rectangle((x,y+a,x+W-1,y+a+step-1) if across else (x+a,y,x+a+step-1,y+H-1),fill=c);d.rectangle((x,y+a,x+W-1,y+a+g-1) if across else (x+a,y,x+a+g-1,y+H-1),fill=gap)
   if name=='seam':d.rectangle((x+a+3,y,x+a+6,y+H-1),fill='#d5dadd')
 x,y,W,H=patch['slats'];d.rectangle((x,y,x+W,y+H),fill='#274641')
 for j in range(8):d.rectangle((x,y+j*32,x+W-1,y+j*32+5),fill='#a8b4b2');d.rectangle((x,y+j*32+6,x+W-1,y+j*32+9),fill='#16302c');n.rectangle((x,y+j*32+10,x+W-1,y+j*32+31),fill='#4c4632')
 for i in(0,127):d.rectangle((x+i,y,x+i+3,y+H-1),fill='#6d7c7a')
 # Glazed entrance: four leaves with steel frames, lit hall behind.
 x,y,W,H=patch['doors'];d.rectangle((x,y,x+W,y+H),fill='#26383c');n.rectangle((x,y,x+W-1,y+H-1),fill='#201c17')
 # The lit hall: bright ceiling, dim floor, downlights and a few people.
 for j in range(H):n.line((x,y+j,x+W-1,y+j),fill=shade('#c8ab78',.95-.72*j/H))
 for i in range(11):n.ellipse((x+14+i*46,y+68+i%3*9,x+34+i*46,y+76+i%3*9),fill='#fff0cf')
 for i in(121,331,352):h=rnd.randint(84,104);n.ellipse((x+i-7,y+H-h-22,x+i+7,y+H-h-6),fill='#2c2219');n.rectangle((x+i-11,y+H-h-5,x+i+11,y+H-6),fill='#2a2119')
 for i in range(8):
  X=x+i*64;d.rectangle((X+6,y+66,X+58,y+H-6),fill=shade('#3a5356',rnd.gauss(1,.12)));d.polygon([(X+10,y+H-8),(X+34,y+68),(X+50,y+68),(X+26,y+H-8)],fill='#4e6a6d');d.rectangle((X+52,y+140,X+55,y+190),fill='#d7dbdc')
 d.rectangle((x+4,y+6,x+W-5,y+56),fill='#36525a')
 for g,c in((d,'#c3c9cb'),(n,'#000000')):
  for i in range(9):g.rectangle((min(x+W-5,x+i*64),y,min(x+W-1,x+i*64+5),y+H-1),fill=c)
  for j in(0,58,H-6):g.rectangle((x,y+j,x+W-1,y+j+5),fill=c)
 x,y,W,H=patch['rail'];d.rectangle((x,y,x+W,y+H),fill='#a9c4c0')
 for i in range(0,W,64):d.rectangle((x+i,y,x+i+7,y+H-1),fill='#dfe3e3')
 for j in(0,120,246):d.rectangle((x,y+j,x+W-1,y+j+8),fill='#dfe3e3')
 x,y,W,H=patch['log'];d.rectangle((x,y,x+W,y+H),fill='#4b2c1d')
 for _ in range(260):a,b=rnd.randrange(W),rnd.randrange(H);l=rnd.randint(20,120);d.line((x+a,y+b,x+a+rnd.randint(-2,2),min(y+H-1,y+b+l)),fill=shade('#4b2c1d',rnd.gauss(1,.28)),width=rnd.randint(1,4))
 x,y,W,H=patch['leaf'];d.rectangle((x,y,x+W,y+H),fill='#3e5a2b')
 for _ in range(1500):a,b=rnd.randrange(W-8),rnd.randrange(H-8);d.ellipse((x+a,y+b,x+a+8,y+b+6),fill=shade('#4f7136',rnd.gauss(1,.22)))
 # Lettering. Cut-out signs are clear outside the strokes.
 bold='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc';black='/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc';black=black if os.path.exists(black) else bold
 def text(name,lines,bg=None,glow=1):
  x,y,W,H=patch[name];t=Image.new('RGBA',(W,H),bg or (0,0,0,0));g=ImageDraw.Draw(t)
  for s,cx,cy,size,c,wide in lines:
   while True:
    f=ImageFont.truetype(black,size);l=g.textlength(s,font=f)
    if l<=wide*W or size<8:break
    size-=2
   g.text((cx*W,cy*H),s,font=f,fill=c,anchor='mm')
  if bg is None: # Keep the strokes' colour in the clear part, so edges do not darken.
   a=t.getchannel('A');base=Image.new('RGBA',(W,H),lines[0][4]);base.paste(t,(0,0),a);base.putalpha(a.point(lambda v:255 if v>110 else 0));t=base
  im.paste(t,(x,y));k=Image.new('RGB',(W,H));k.paste(t.convert('RGB'),(0,0),t.getchannel('A'));lit.paste(k.point(lambda v:int(v*glow)),(x,y))
 text('howard',[('Howard Johnson',.5,.46,150,'#f4f6f8',.98)]);text('lotte',[('LOTTE MART',.5,.46,180,'#d3202f',.98)]);text('woori',[('우리은행',.56,.46,140,'#eef3fa',.8)])
 text('lottebox',[('롯데마트',.58,.46,112,'#d3202f',.7)],'#f6f6f4');text('mega',[('MEGA STAR YEONGJONG',.5,.34,50,'#e9edf0',.9),('Officetel & Multi Shopping Mall',.5,.78,24,'#c5ccd1',.9)],'#54595c',.7)
 text('welcome',[('WELCOME !      매장입구  ENTRANCE',.5,.46,54,'#27323c',.94)],'#eef0ef',.8)
 text('hana',[('하나은행',.5,.46,58,'#ffffff',.84)],'#15806f');text('kb',[('KB국민은행',.5,.46,50,'#ffc62e',.9)],'#55504a')
 text('arex',[('AREX',.2,.3,100,'#1f63ad',.3),('Unseo Station',.2,.76,56,'#22396b',.38),('운서역',.72,.47,190,'#1c2f63',.56)])
 x,y,W,H=patch['lottebox'];d.ellipse((x+22,y+40,x+118,y+118),fill='#d3202f');d.text((x+70,y+76),'e',font=ImageFont.truetype(black,70),fill='white',anchor='mm')
 # Park board: dark map panel under white lettering.
 x,y,W,H=patch['forest'];F=lambda s:ImageFont.truetype(black,s);d.rectangle((x,y,x+W,y+H),fill='#241d1a');d.text((x+30,y+34),'World Peace Forest',font=F(24),fill='#e8e4d8',anchor='lm');d.text((x+W-30,y+34),'세계평화의숲',font=F(46),fill='#ffffff',anchor='rm')
 d.rectangle((x+20,y+70,x+W-20,y+H-38),fill='#20343c')
 shape=[(x+60,y+120),(x+150,y+96),(x+210,y+150),(x+270,y+205),(x+380,y+190),(x+470,y+236),(x+560,y+218),(x+566,y+256),(x+470,y+276),(x+370,y+236),(x+260,y+252),(x+170,y+226),(x+80,y+200)]
 d.polygon(shape,fill='#4d7a46');d.ellipse((x+86,y+120,x+166,y+196),fill='#3f86a0');d.ellipse((x+196,y+172,x+234,y+210),fill='#d2a64a');d.line([(x+110,y+108),(x+200,y+160),(x+280,y+225),(x+400,y+215),(x+540,y+238)],fill='#e9ddba',width=4)
 for k in range(6):d.rectangle((x+330+k*46,y+92,x+362+k*46,y+98),fill='#8fa8a8');d.rectangle((x+330+k*46,y+108,x+356+k*46,y+111),fill='#6f8888')
 d.text((x+W/2,y+H-18),'인천국제공항공사 · 영종구',font=F(18),fill='#bdb7a8',anchor='mm')
 x,y,W,H=patch['yard'];d.rectangle((x,y,x+W,y+H),fill='#1d4638');d.text((x+W/2,y+48),'평화의뜰',font=F(42),fill='#f2efe2',anchor='mm')
 for k in range(16):a=2*pi*k/16;cx,cy=x+W/2+58*cos(a),y+190+58*sin(a);d.ellipse((cx-13,cy-13,cx+13,cy+13),fill='#dfe5d2')
 d.ellipse((x+W/2-22,y+168,x+W/2+22,y+212),outline='#dfe5d2',width=7)
 im.save(day);lit.save(night)

try:import bpy
except ImportError:
 tmp=tempfile.mkdtemp();a,b=tmp+'/unseo.png',tmp+'/unseo-night.png';paint(a,b)
 sys.exit(subprocess.call([os.environ.get('BLENDER','blender'),'-b','--factory-startup','-P',os.path.abspath(__file__),'--',a,b]))
from mathutils import Vector as V
bpy.ops.wm.read_factory_settings(use_empty=True);scene=bpy.context.scene
day,night=[bpy.data.images.load(p) for p in sys.argv[-2:]];day.name='unseo';night.name='unseo-night'
def material(name,rough,metal,cut=False):
 m=bpy.data.materials.new(name);m.use_nodes=True;t=m.node_tree;s=t.nodes['Principled BSDF'];s.inputs['Roughness'].default_value=rough;s.inputs['Metallic'].default_value=metal
 a=t.nodes.new('ShaderNodeTexImage');a.image=day;t.links.new(a.outputs['Color'],s.inputs['Base Color']);b=t.nodes.new('ShaderNodeTexImage');b.image=night
 t.links.new(b.outputs['Color'],s.inputs['Emission Color']);s.inputs['Emission Strength'].default_value=1;m.use_backface_culling=not cut
 if cut:
  r=t.nodes.new('ShaderNodeMath');r.operation='ROUND';t.links.new(a.outputs['Alpha'],r.inputs[0]);t.links.new(r.outputs[0],s.inputs['Alpha'])
 return m
mats=[material('solid',.72,0),material('glass',.16,.35),material('letter',.6,0,True),material('metal',.42,.35)]
of=lambda n:2 if n in('howard','lotte','woori','arex') else 1 if n in('curtain','teal','greendark','strip','podium','slats','doors','rail') else 3 if n in('seam','panel','perf','silver','steel') else 0
QUAD=((0,0),(1,0),(1,1),(0,1))
def uv(n,u,v):
 if n in flat:return (flats.index(n)*64+32)/SIZE,1-32/SIZE
 x,y,w,h=patch[n];return (x+1.5+u*(w-3))/SIZE,1-(y+1.5+(1-v)*(h-3))/SIZE
def clip(poly,axis,at,keep):
 out=[]
 for i,p in enumerate(poly):
  q=poly[(i+1)%len(poly)];a,b=(p[axis]-at)*keep,(q[axis]-at)*keep
  if a>=0:out.append(p)
  if (a>0 and b<0) or (a<0 and b>0):t=a/(a-b);out.append((p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t))
 return out
class Part:
 def __init__(s,name):s.name=name;s.v=[];s.f=[];s.uv=[];s.m=[]
 def face(s,pts,n,at=QUAD,both=False):
  for p,a in((pts,at),(pts[::-1],at[::-1]))[:2 if both else 1]:
   k=len(s.v);s.v+=[(q[0],-q[2],q[1]) for q in p];s.f.append(tuple(range(k,k+len(p))));s.uv.append([uv(n,*a[i%len(a)]) for i in range(len(p))]);s.m.append(of(n))
 def beam(s,a,b,w,h,n,up=(0,1,0)):
  a,b=V(a),V(b);f=(b-a).normalized();r=f.cross(V(up)).normalized()*w/2;u=r.cross(f).normalized()*h/2;P=lambda q,i,j:q+r*i+u*j
  for q in([P(a,1,-1),P(b,1,-1),P(b,1,1),P(a,1,1)],[P(b,-1,-1),P(a,-1,-1),P(a,-1,1),P(b,-1,1)],[P(a,1,1),P(b,1,1),P(b,-1,1),P(a,-1,1)],[P(a,-1,-1),P(b,-1,-1),P(b,1,-1),P(a,1,-1)],[P(a,-1,-1),P(a,1,-1),P(a,1,1),P(a,-1,1)],[P(b,1,-1),P(b,-1,-1),P(b,-1,1),P(b,1,1)]):s.face(q,n)
 def box(s,x,y,z,w,h,d,n):s.beam((x-w/2,y+h/2,z),(x+w/2,y+h/2,z),d,h,n)
 def tube(s,a,b,r,n,k=10,r2=None):
  a,b=V(a),V(b);f=(b-a).normalized();u=f.orthogonal().normalized();v=f.cross(u);r2=r if r2 is None else r2;q=[u*cos(2*pi*i/k)+v*sin(2*pi*i/k) for i in range(k)]
  for i in range(k):j=(i+1)%k;s.face([a+q[i]*r,a+q[j]*r,b+q[j]*r2,b+q[i]*r2],n,((i/k,0),((i+1)/k,0),((i+1)/k,1),(i/k,1)))
  s.face([b+c*r2 for c in q],'bark' if n=='log' else n,[(.5,.5)]*k);s.face([a+c*r for c in q[::-1]],n,[(.5,.5)]*k)
 # Convex outline of (along, height) pairs on the vertical plane from a to b, cut into tiles of one patch. Outdoors lies right of a to b on the map seen from above... z south.
 def tiled(s,a,b,poly,n,tw,th,o=0,y0=0,both=False):
  L=hypot(b[0]-a[0],b[1]-a[1]);dx,dz=(b[0]-a[0])/L,(b[1]-a[1])/L;xs=[p[0] for p in poly];ys=[p[1] for p in poly]
  i0,i1,j0,j1=math.floor(min(xs)/tw+1e-6),ceil(max(xs)/tw-1e-6),math.floor((min(ys)-y0)/th+1e-6),ceil((max(ys)-y0)/th-1e-6)
  for i in range(i0,i1):
   for j in range(j0,j1):
    q=poly
    for axis,at,keep in((0,i*tw,1),(0,(i+1)*tw,-1),(1,y0+j*th,1),(1,y0+(j+1)*th,-1)):
     q=clip(q,axis,at,keep)
     if len(q)<3:break
    if len(q)>2:s.face([(a[0]+dx*u-dz*o,v,a[1]+dz*u+dx*o) for u,v in q],n,[(u/tw-i,(v-y0)/th-j) for u,v in q],both)
 # Full-length wall. The tile width is fitted to the wall, so patterns meet at corners.
 def wall(s,a,b,y0,y1,n,tw,th,o=0,ends=(0,0)):
  L=hypot(b[0]-a[0],b[1]-a[1])
  if L<.05:return
  k=max(1,round(L/tw));s.tiled(a,b,[(-ends[0],y0),(L+ends[1],y0),(L+ends[1],y1),(-ends[0],y1)],n,L/k,th,o,y0)
 def line(s,a,b,p,q,w,h,n,o):
  """Bar on a wall between two (along, height) points."""
  L=hypot(b[0]-a[0],b[1]-a[1]);dx,dz=(b[0]-a[0])/L,(b[1]-a[1])/L;P=lambda r:(a[0]+dx*r[0]-dz*o,r[1],a[1]+dz*r[0]+dx*o);s.beam(P(p),P(q),h,w,n,up=(-dz,.001,dx)) if abs(p[0]-q[0])<.01 else s.beam(P(p),P(q),h,w,n)
 def sign(s,a,b,at,y,w,h,n,o,back=None):
  L=hypot(b[0]-a[0],b[1]-a[1]);dx,dz=(b[0]-a[0])/L,(b[1]-a[1])/L;P=lambda u,v,o:(a[0]+dx*u-dz*o,v,a[1]+dz*u+dx*o)
  if back:s.line(a,b,(at-w/2-.1,y+h/2),(at+w/2+.1,y+h/2),h+.2,.3,back,o-.16)
  s.face([P(at-w/2,y,o),P(at+w/2,y,o),P(at+w/2,y+h,o),P(at-w/2,y+h,o)],n)
 def cap(s,ring,y,n,down=False):
  t=[(p[0],y,p[1]) for p in ring];s.face(t[::-1] if down else t,n,[(.5,.5)]*len(t))
 def done(s):
  me=bpy.data.meshes.new(s.name);me.from_pydata(s.v,[],s.f)
  for m in mats:me.materials.append(m)
  l=me.uv_layers.new(name='UVMap').data;i=0
  for k,f in enumerate(s.uv):
   me.polygons[k].material_index=s.m[k]
   for q in f:l[i].uv=q;i+=1
  o=bpy.data.objects.new(s.name,me);scene.collection.objects.link(o);print(s.name,sum(len(f)-2 for f in s.f),'triangles')
def outline(ring):
 """Order in which outdoors is on the (-dz, dx) side, together with its edges."""
 r=[tuple(p) for p in ring]
 if sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(r,r[1:]+r[:1]))>0:r=r[::-1]
 return r,list(zip(r,r[1:]+r[:1]))
def grow(r,o):
 out=[]
 for i,p in enumerate(r):
  a,b=r[i-1],r[(i+1)%len(r)];l,m=hypot(p[0]-a[0],p[1]-a[1]),hypot(b[0]-p[0],b[1]-p[1]);n1=(-(p[1]-a[1])/l,(p[0]-a[0])/l);n2=(-(b[1]-p[1])/m,(b[0]-p[0])/m);k=max(.35,1+n1[0]*n2[0]+n1[1]*n2[1])
  out.append((p[0]+(n1[0]+n2[0])*o/k,p[1]+(n1[1]+n2[1])*o/k))
 return out
land=json.load(open(HERE+'/assets/data/island.json'))['buildings']
def footprint(x,z,ox,oz):return [(a-ox,b-oz) for a,b in next(r for _,r in land if r[0]==[x,z])]

# --- Megastar Yeongjong: a glass tower with a slanted lattice beside patterned hotel wings.
p=Part('megastar');ring,edges=outline(footprint(-677.4,-413.1,-750,-380))
for a,b in edges:
 p.wall(a,b,0,11,'podium',12,5.5);p.wall(a,b,11,41,'hotel',14.4,10)
 p.wall(a,b,41,44.8,'teal',12,3.8,-.5);p.wall(a,b,10.7,11.15,'fascia',4,.45,.25)
p.cap(ring,41,'roof');p.cap(grow(ring,-.55),44.6,'roof')
tower,te=outline([(17,-37.2),(74.6,-35),(78.4,-21),(66,-7),(17,-10)]);T0,T1=10.6,47.5
p.cap(tower,T0,'silver',True);p.cap(tower,T1-.6,'roof')
for a,b in te:
 L=hypot(b[0]-a[0],b[1]-a[1]);p.wall(a,b,T0+.7,T1,'curtain',12,14.4);p.wall(a,b,T0-.1,T0+.75,'fascia',4,.85,.12)
 if L<12:continue
 for y in(T0+.7,T1):p.line(a,b,(0,y),(L,y),.5,.4,'silver',.15)
 # Steep bars fall one way, flatter ones climb the other way.
 for rise,gap in((-1.75,20),(.42,13.5)):
  c=-90
  while c<150:
   pts=[]
   for u,v in((0,c),(L,c+rise*L)):pts.append((u,v))
   (u0,v0),(u1,v1)=pts;lo,hi=0,1
   for bound,keep in((T0+.7,1),(T1,-1)):
    s0,s1=(v0-bound)*keep,(v1-bound)*keep
    if s0<0 and s1<0:lo=2
    elif s0<0:lo=max(lo,s0/(s0-s1))
    elif s1<0:hi=min(hi,s0/(s0-s1))
   if hi-lo>.02:p.line(a,b,(u0+(u1-u0)*lo,v0+(v1-v0)*lo),(u0+(u1-u0)*hi,v0+(v1-v0)*hi),.42,.36,'steel',.2)
   c+=gap
for a in tower:p.tube((a[0],T0,a[1]),(a[0],T1+.2,a[1]),.34,'silver',8)
for x,z in((73,-33.5),(75.6,-22),(66.5,-34)):p.box(x,0,z,1.1,T0,1.1,'cream')
n=next(e for e in te if min(e[0][1],e[1][1])<-36 and hypot(e[1][0]-e[0][0],e[1][1]-e[0][1])>40);east=next(e for e in te if {e[0],e[1]}=={(74.6,-35),(78.4,-21)})
p.sign(*n,14,42.6,18,2.9,'howard',.75);p.sign(*east,7.2,42.8,13,2.03,'howard',.75);p.sign(*n,40,11.4,8,1.5,'hana',.62,'dark');p.sign(*n,10,11.4,8,1.5,'hana',.62,'dark')
west=max(edges,key=lambda e:-(e[0][0]+e[1][0]));L=hypot(west[1][0]-west[0][0],west[1][1]-west[0][1])
# Car and foot passage through the west wing.
p.tiled(*west,[(3,0),(23,0),(23,9.6),(3,9.6)],'black',40,40,.12)
p.line(*west,(2.6,5.6),(23.4,5.6),1.6,1,'grey',.6);p.sign(*west,9,4.85,11,1.38,'mega',1.15);p.sign(*west,18.5,4.95,6,1.3,'kb',1.15)
for u in(3,14.6,23):p.line(*west,(u,0),(u,10),1.1,1,'cream',.5)
p.done()

# --- Lotte Mart: a green glass drum under a broad ring, on the corner of two panelled wings.
p=Part('lottemart');ring,edges=outline(footprint(-823.5,-341.2,-780,-300));CX,CZ,R=-34.2,23.4,11.2;H=27
for a,b in edges:
 L=hypot(b[0]-a[0],b[1]-a[1]);m=((a[0]+b[0])/2,(a[1]+b[1])/2)
 if hypot(m[0]-CX,m[1]-CZ)<12.5 and L<7:continue
 p.wall(a,b,0,H,'panel',9.6,4.8);p.wall(a,b,0,1,'stone',5,2.5,.06)
 if L<20:continue
 if m[0]<-35: # West front: glass bands below a deep roof.
  for y,h in((7.4,2.6),(13.2,2.6),(18.6,2.6)):p.tiled(a,b,[(6,y),(L-9,y),(L-9,y+h),(6,y+h)],'greendark',12,2.6,.1,y)
  p.tiled(a,b,[(6,1),(L-9,1),(L-9,5.4),(6,5.4)],'podium',12,4.4,.1,1)
  p.line(a,b,(2,H+.3),(L,H+.3),.6,5.4,'steel',1.2);p.tiled(a,b,[(6,22.4),(L-9,22.4),(L-9,26.4),(6,26.4)],'louver',4,4,.12,22.4)
  for k in range(9):p.line(a,b,(7+k*(L-17)/8,22),(7+k*(L-17)/8,H),.35,.6,'silver',.9)
 elif m[1]>20: # South front, towards the park.
  p.tiled(a,b,[(9,8),(L-9,8),(L-9,H-3),(9,H-3)],'greendark',12,4,.1,8);p.line(a,b,(0,H+.3),(L-2,H+.3),.6,5.4,'steel',1.2);p.tiled(a,b,[(3,1),(L-4,1),(L-4,5),(3,5)],'podium',12,4,.1,1)
 elif m[0]>20 and L>40: # Station side: parking louvres between two pylons, a planted lower box in front.
  p.tiled(a,b,[(10,16),(L-9,16),(L-9,H-1),(10,H-1)],'louver',5,5,.15,16)
  for k in range(5):p.line(a,b,(10+k*(L-19)/4,16),(10+k*(L-19)/4,H-.6),.4,.5,'steel',.3)
  for u,w in((4,9),(L-4,9)):p.line(a,b,(u,0),(u,H+2.5),w,1.2,'panel',.3)
  p.line(a,b,(12,9.6),(L-14,9.6),8.4,3,'panel',1.6);p.line(a,b,(13,14.6),(L-15,14.6),1.7,2,'leaf',1.6)
  p.sign(a,b,L-5.4,H-2.3,10,3,'woori',1.1);p.line(a,b,(14,1.9),(L-24,1.9),3.6,.5,'louver',.2)
p.cap(ring,H,'roof');p.box(-6,H,4,20,3.4,14,'vent');p.box(-22,H,-26,8,4.6,8,'panel')
K=40;at=lambda r,i,y:(CX+r*cos(2*pi*i/K),y,CZ+r*sin(2*pi*i/K))
def drum(r,y0,y1,n,rows,span=5):
 for i in range(K):
  for j in range(rows):
   a,b=y0+(y1-y0)*j/rows,y0+(y1-y0)*(j+1)/rows;u=(i%span)/span
   p.face([at(r,i+1,a),at(r,i,a),at(r,i,b),at(r,i+1,b)],n,((1-u-1/span,0),(1-u,0),(1-u,1),(1-u-1/span,1)))
def disc(r,y,n,down=False):
 q=[at(r,i,y) for i in range(K)];p.face(q if down else q[::-1],n,[(.5,.5)]*K)
drum(R,6.4,33,'teal',5);drum(R-2,0,5,'doors',1,8);disc(R+3.4,5,'white',True);drum(R+3.4,5,6.5,'fascia',1,4);disc(R+3.4,6.5,'silver')
for y in(33,36.2):disc(R+2.3,y-1 if y==33 else y-1.6,'steel' if y==33 else 'silver',y==33)
drum(R+2.3,32,34.6,'dark',1);disc(R-.1,33,'roof')
for i in range(0,K,2):p.beam(at(R,i,31.2),at(R+2.1,i,32.2),.16,.5,'silver')
for i in(8,10,20,22,24):p.tube(at(R+2.4,i,0),at(R+2.4,i,5.1),.32,'silver',10)
# Red letters bent around the drum, read from the south-west corner.
N=14;A0,A1=pi*.47,pi*1.03
for i in range(N):
 q=[];t0,t1=A1+(A0-A1)*i/N,A1+(A0-A1)*(i+1)/N
 g=lambda t,y:(CX+(R+.5)*cos(t),y,CZ+(R+.5)*sin(t));p.face([g(t0,26.4),g(t1,26.4),g(t1,29.9),g(t0,29.9)],'lotte',((i/N,0),((i+1)/N,0),((i+1)/N,1),(i/N,1)))
dx,dz=cos(pi*.75),sin(pi*.75);c=(CX+dx*(R+1.2),CZ+dz*(R+1.2))
a,b=(c[0]-7*dz,c[1]+7*dx),(c[0]+7*dz,c[1]-7*dx)
if -(b[1]-a[1])*dx+(b[0]-a[0])*dz<0:a,b=b,a
p.sign(a,b,7,3.7,13,1.1,'welcome',.2,'white');p.tiled(a,b,[(.5,0),(13.5,0),(13.5,3.6),(.5,3.6)],'doors',6.5,3.6,.05)
# Lit white box sign on the roof.
p.box(-20,H,18,11,5.4,5,'white')
for a,b in(((-25.5,20.55),(-14.5,20.55)),((-14.5,15.4),(-25.5,15.4))):p.sign(a,b,5.5,H+1,10.2,3.2,'lottebox',.05)
p.done()

# --- Yeongjong P Tower with GS The Fresh: stone piers, a ribbon of windows, and a folded box of perforated metal.
p=Part('ptower');ring,edges=outline(footprint(-39.2,-174.2,-72,-169));KX,KZ=-60+72,-138.4+169
for a,b in edges:
 L=hypot(b[0]-a[0],b[1]-a[1]);k=round(L/6.4);w=L/k;near=lambda q:hypot(q[0]-KX,q[1]-KZ)<1
 p.wall(a,b,0,5.2,'doors',w,4.4);p.wall(a,b,4.4,5.3,'vent',2,.9,.1);p.wall(a,b,5.3,7.1,'stone',4,2.4,.25);p.wall(a,b,7.1,9.7,'strip',12,2.6,.1);p.wall(a,b,9.7,11.4,'vent',4,.85,.3)
 for i in range(k+1):p.line(a,b,(min(L-.6,max(.6,i*w)),0),(min(L-.6,max(.6,i*w)),5.4),1.15,.5,'stone',.12)
 O=.9;F,Y0,Y1,YC=15,11.4,24.2,15.8;box=[(-O,Y0),(L+O,Y0),(L+O,Y1),(-O,Y1)]
 if near(a):box=[(F,Y0),(L+O,Y0),(L+O,Y1),(-O,Y1),(-O,YC)]
 if near(b):box=[(-O,Y0),(L-F,Y0),(L+O,YC),(L+O,Y1),(-O,Y1)]
 p.tiled(a,b,box,'perf',4,4,O,Y1-16)
 if near(a) or near(b):
  q=[(0,Y0),(F,Y0),(0,YC)] if near(a) else [(L-F,Y0),(L,Y0),(L,YC)];p.tiled(a,b,q,'vent',4,1.6,.1,Y0)
  e=((F,Y0),(-O,YC)) if near(a) else ((L-F,Y0),(L+O,YC));p.line(a,b,*e,.35,.3,'silver',O)
 for s in((.18,.5),(.86,.55)):p.line(a,b,(L*s[0],Y0 if F<L*s[0]<L-F else Y0+2.6),(L*s[1],Y1),.13,.12,'white',O+.03)
 p.line(a,b,(L*.34,Y0),(L*.34,Y1),1.3,.14,'dark',O-.02)
 p.wall(a,b,Y1,26.6,'rail',4,2.4,O);p.line(a,b,(-O,26.65),(L+O,26.65),.14,.16,'silver',O)
g=grow(ring,.9);p.cap(g,11.42,'grey',True);p.cap(g,Y1,'roof');p.box(-4,Y1,-6,16,3,9,'vent')
p.done()

# --- Unseo station. x runs along the tracks, the square lies towards -z.
p=Part('station');C=22
eave=lambda u:.9+11*max(0,1-((u-C)/64)**2);crest=lambda u:6.4+9.6*max(0,1-((u-C)/78)**2)
U0,U1,VF,VR,VB=-42,86,-17.4,2,18
def top(u,v):
 t=(v-VF)/(VR-VF) if v<=VR else (VB-v)/(VB-VR);return eave(u)+(crest(u)-eave(u))*sin(t*pi/2)**.9
nu,vs=64,[VF+(VR-VF)*i/8 for i in range(9)]+[VR+(VB-VR)*i/6 for i in range(1,7)]
us=[U0+(U1-U0)*i/nu for i in range(nu+1)]
for a,b in zip(us,us[1:]):
 for c,d in zip(vs,vs[1:]):p.face([(a,top(a,d),d),(b,top(b,d),d),(b,top(b,c),c),(a,top(a,c),c)],'seam',((0,1),(.5,1),(.5,0),(0,0)))
 # Panelled lip and its soffit.
 p.face([(b,top(b,VF)-.75,VF+.25),(a,top(a,VF)-.75,VF+.25),(a,top(a,VF)+.06,VF-.05),(b,top(b,VF)+.06,VF-.05)],'fascia')
 p.face([(a,top(a,VF)-.75,VF+.25),(b,top(b,VF)-.75,VF+.25),(b,top(b,VF)-.7,-13.9),(a,top(a,VF)-.7,-13.9)],'steel')
for i in range(0,nu+1,2):
 u=us[i]
 for c,d in zip(vs[:9],vs[1:9]):p.beam((u,top(u,c)+.04,c),(u,top(u,d)+.04,d),.07,.12,'silver')
for u,s in((U0,1),(U1,-1)):
 q=[(u,0,VF+.5)]+[(u,top(u,v)-.05,v) for v in vs]+[(u,0,VB)];p.face(q if s>0 else q[::-1],'fascia',[(.3,.5)]*len(q));p.face(q[::-1] if s>0 else q,'fascia',[(.3,.5)]*len(q))
p.face([(U1,0,VB),(U0,0,VB),(U0,top(U0,VB),VB),(U1,top(U1,VB),VB)],'fascia')
# Glazed arch with louvre fins, in slices that follow the edge. a to b runs right to left on the plan, facing the square.
W=-14;a,b=(U1,W),(U0,W)
for i in range(0,nu):
 u,v=us[i],us[i+1];p.tiled(a,b,[(U1-v,0),(U1-u,0),(U1-u,eave(u)-.3),(U1-v,eave(v)-.3)],'slats',8,3.2,0,.1)
# Lower entrance hall: sloping metal canopy, panelled box above it, lit doors below.
E0,E1=-22,42
for i in range(32):
 u,v=E0+2*i,E0+2*i+2;q=[(v,4.75,-21.2),(u,4.75,-21.2),(u,6.3,-15.2),(v,6.3,-15.2)];p.face(q,'seam',((0,0),(.5,0),(.5,1),(0,1)));p.face([(u,4.3,-21.15),(v,4.3,-21.15),(v,4.5,-14),(u,4.5,-14)],'steel')
 p.face([(v,4.25,-21.2),(u,4.25,-21.2),(u,4.8,-21.2),(v,4.8,-21.2)],'silver')
for i in range(12):u=E0+4+i*4.7;p.box(u,5.75,-16.6,4.55,1.25,.9,'fascia')
for u in(E0,E1):p.face([(u,4.3,-21.2),(u,4.3,-14),(u,6.3,-14),(u,6.3,-15.2),(u,4.75,-21.2)],'fascia',both=True)
p.tiled((E1,-14.9),(E0,-14.9),[(0,0),(E1-E0,0),(E1-E0,4.3),(0,4.3)],'doors',6.4,4.3)
for u in range(-20,42,8):p.box(u,0,-15,.5,4.4,.5,'steel')
p.face([(E0,0,-20.5),(E0-8,0,-16),(E0-8,2.4,-16),(E0,4.4,-20.5)],'white',both=True)
for x in(-21.4,21.4):p.tube((x,0,-22.3),(x,.62,-22.3),.42,'dark',16,.72);p.tube((x,.6,-22.3),(x,.66,-22.3),.64,'soil',16)
# Open sign frame on the roof.
z=-9.5;x0,x1=33,11;y=max(top(x,z) for x in(x0,x1,C))+.5
for x in[x1+(x0-x1)*i/8 for i in range(9)]:p.beam((x,top(x,z)-.1,z),(x,y+4.2,z),.14,.14,'steel',up=(1,0,0));p.beam((x,y+3.6,z),(x,top(x,z+2.6),z+2.6),.1,.1,'steel',up=(1,0,0))
for h in(0,2,4.2):p.beam((x1,y+h,z),(x0,y+h,z),.12,.12,'steel')
p.face([(x0,y,z-.2),(x1,y,z-.2),(x1,y+4.3,z-.2),(x0,y+4.3,z-.2)],'arex')
p.tube((40,crest(40)-.2,VR),(40,crest(40)+6,VR),.05,'steel',6)
p.done()

# --- World Peace Forest: park board between dark logs, trail marker, picnic shelter, low stage and stump seat. Fronts face +z.
p=Part('board')
for s in(-1,1):
 p.tube((s*1.72,0,0),(s*1.72,2.75,0),.2,'log',12,.18);p.tube((s*2.06,0,.06),(s*2.06,2.2,.06),.17,'log',12,.16);p.tube((s*1.95,0,-.3),(s*1.95,1.3,-.3),.15,'log',10)
p.box(0,.62,0,3.2,1.72,.12,'bark');p.face([(-1.54,.68,.07),(1.54,.68,.07),(1.54,2.28,.07),(-1.54,2.28,.07)],'forest')
p.beam((-1.6,2.42,0),(1.6,2.42,0),.2,.16,'log');p.beam((-1.6,.52,0),(1.6,.52,0),.18,.14,'log');p.done()
p=Part('marker')
for s in(-1,1):p.tube((s*.17,0,0),(s*.17,2.1,0),.165,'log',12)
p.box(0,1.02,.1,.6,.84,.16,'bark');p.face([(-.27,1.06,.19),(.27,1.06,.19),(.27,1.82,.19),(-.27,1.82,.19)],'yard');p.done()
p=Part('shelter')
for x in(-2,2):
 for z in(-1.3,1.3):p.beam((x,0,z),(x,2.6,z),.17,.17,'wood',up=(1,0,0))
for z in(-1.3,1.3):p.beam((-2.6,2.62,z),(2.6,2.62,z),.1,.2,'wood')
for i in range(8):p.beam((-2.6+.74*i,2.77,-1.9),(-2.6+.74*i,2.77,1.9),.08,.12,'wood')
p.box(0,2.84,0,5.8,.1,4.1,'plank')
for z in(-.95,.95):p.box(0,.42,z,3.2,.07,.42,'plank');[p.box(x,0,z,.1,.42,.36,'bark') for x in(-1.3,1.3)]
p.box(0,.7,0,2.6,.07,.8,'plank');[p.box(x,0,0,.12,.7,.6,'bark') for x in(-1,1)];p.done()
p=Part('stage');p.box(0,0,0,9,.42,6,'bark')
for i in range(20):p.box(-4.28+.45*i,.42,0,.43,.06,6.2,'wood')
p.done()
p=Part('stump');p.tube((0,0,0),(0,.44,0),.23,'log',12,.21);p.done()

out=HERE+'/assets/models/unseo.glb'
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_yup=True,export_animations=False,export_image_format='WEBP',export_image_quality=86)
print(out,os.path.getsize(out))
