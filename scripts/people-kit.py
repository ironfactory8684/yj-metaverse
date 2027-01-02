# Heads, hair, clothes and shoes for the walking people, modelled as distance fields in the
# rest pose of pedestrian/actor.glb (T-pose, metres, +y up, facing +z, shoulders moved out by WIDER).
# blender -b --factory-startup -P scripts/people-kit.py [-- part part]   builds all parts, or the named ones again, and writes assets/models/people.glb
import bpy,openvdb,json,struct,os,sys,time
import numpy as np
WIDER=.022                                         # src/player/avatar.js moves the arm joints by the same amount
F=np.float32;sin,cos,mn,mx=np.sin,np.cos,np.minimum,np.maximum
def st(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def smin(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k):return -smin(-a,-b,k)
def union(k,*d):
 o=d[0]
 for e in d[1:]:o=smin(o,e,k)
 return o
def ell(p,c,r):
 x,y,z=((q-a)/b for q,a,b in zip(p,c,r));k0=np.sqrt(x*x+y*y+z*z)+1e-6
 k1=np.sqrt((x/r[0])**2+(y/r[1])**2+(z/r[2])**2)+1e-6;return k0*(k0-1)/k1
def rod(p,a,b,ra,rb=None,flat=1):                  # capsule with two radii
 rb=ra if rb is None else rb;d=np.subtract(b,a);v=[q-c for q,c in zip(p,a)]
 t=np.clip(sum(q*c for q,c in zip(v,d))/float(d@d),0,1)
 return np.sqrt((v[0]-t*d[0])**2+(v[1]-t*d[1])**2+((v[2]-t*d[2])/flat)**2)-(ra+(rb-ra)*t)
def chain(p,pts,k=.012,flat=1):return union(k,*[rod(p,a[:3],b[:3],a[3],b[3],flat) for a,b in zip(pts,pts[1:])])
def box(p,c,h,r=.004):
 q=[abs(a-b)-e+r for a,b,e in zip(p,c,h)];return np.sqrt(sum(mx(a,0)**2 for a in q))+mn(mx(q[0],mx(q[1],q[2])),0)-r
def column(p,rows,power=2.3):                      # y, half width, front, back
 r=np.array(rows);y=p[1];w,f,b=(np.interp(y,r[:,0],r[:,i]).astype(F) for i in(1,2,3))
 d=np.where(p[2]>0,f,b);k=(abs(p[0]/w)**power+abs(p[2]/d)**power+1e-9)**(1/power);return (k-1)*mn(w,d)*.9
def mirror(p):return(abs(p[0]),p[1],p[2])
SX,EX,WX=.102+WIDER,.344+WIDER,.56+WIDER            # shoulder, elbow, wrist

# --- Head
EYE=(.0315,1.4505)
def lids(x):                                       # upper and lower edge of the eye opening
 u=(abs(x)-EYE[0])/.0160;c=EYE[1]+.0012*u;s=mx(1-u*u,0);return c+.0067*s**.62,c-.0047*s**.8
def skull(p,g=0):return ell(p,(0,1.487,-.014),(.0735+g,.088+g,.0915+g))
def head(p,male):
 m=mirror(p);x,y,z=m
 d=skull(p)
 d=smin(d,ell(p,(0,1.432,.014),(.0615 if male else .0585,.074,.0615)),.03)
 d=smin(d,ell(m,(.033,1.425,.042),(.0275,.029,.027)),.026)                     # cheeks
 d=smin(d,ell(p,(0,1.3685,.0505),(.018 if male else .0125,.014,.0185)),.03)  # chin
 if male:d=smin(d,ell(m,(.040,1.392,.012),(.0165,.02,.025)),.028)
 d=smin(d,ell(m,(.027,1.478,.0605),(.026,.008,.0125)),.016)                  # brow
 d=smax(d,-ell(m,(.030,1.4515,.0915),(.021,.0125,.0165)),.013)               # sockets
 d=smin(d,rod(p,(0,1.460,.0690),(0,1.4225,.0838),.0046,.0060),.017)          # nose
 d=smin(d,ell(p,(0,1.4172,.0868),(.0088,.0074,.0084)),.007)
 d=smin(d,ell(m,(.0102,1.4150,.0785),(.0056,.0054,.0074)),.006)
 d=smax(d,-ell(m,(.0055,1.4085,.0865),(.0032,.0024,.0042)),.002)
 d=smin(d,ell(p,(0,1.3925,.0655),(.026,.014,.0135)),.02)                     # mouth
 lip=.0008 if male else 0
 d=smin(d,chain(m,[(0,1.3955,.0783,.0034-lip),(.008,1.3966,.0765,.0034-lip),(.0215,1.3942,.066,.0012)],.004),.0035)
 d=smin(d,chain(m,[(0,1.3872,.0762,.0047-lip),(.010,1.3882,.0735,.0042-lip),(.0205,1.3934,.0662,.0012)],.004),.0035)
 d=smax(d,-chain(m,[(0,1.3915,.0845,.0011),(.012,1.3922,.081,.0011),(.0235,1.3940,.069,.0009)],.001),.0018)
 ball=(EYE[0],EYE[1],.0545);r=np.sqrt((x-ball[0])**2+(y-ball[1])**2+(z-ball[2])**2)
 d=smin(d,r-.0146,.006)
 hi,lo=lids(x);d=smax(d,-mx(mx(y-hi,lo-y)*.85,.056-z),.0012);d=mx(d,-(r-.0127))
 d=smin(d,abs(ell(m,(.0745,1.447,-.012),(.0085,.0305,.0185)))-.0005,.007)   # ears
 d=smax(d,-ell(m,(.0845,1.452,-.0065),(.006,.019,.0105)),.004)
 n=.050 if male else .043
 d=smin(d,rod(p,(0,1.24,-.022),(0,1.40,-.016),n+.004,n),.016)
 return mx(d,1.262-y)
# --- Hair: a cap over the skull, cut along a hairline that runs round the head, with combed locks.
def angle(p):return np.arctan2(p[0],p[2]+.012)
def locks(p,amount=1,twist=4):
 a=angle(p)+twist*.06*sin(p[1]*38);w=st(1.585,1.55,p[1])
 return amount*w*(.0024*sin(a*17+1.3*sin(a*5))+.0013*sin(a*43+p[1]*60)+.0005*sin(a*97))
def hairline(a,front,temple,side,back):
 a=abs(a);return np.interp(a,[0,.55,.95,1.25,1.5,1.9,2.4,3.15],[front,front-.004,temple,side,side+.014,side,back,back]).astype(F)
def cap(p,line,g=.0125,top=.006,jag=.006,thin_=.003):
 a=angle(p);d=smin(skull(p,g),ell(p,(0,1.51,-.008),(.077+top,.072+top,.095+top)),.02)
 edge=line(a)+jag*(.6*sin(a*13+1)+.4*sin(a*29));return smax(d+locks(p)+thin_*st(.022,0,p[1]-edge),edge-p[1],.007)
def crop(p):return cap(p,lambda a:hairline(a,1.487,1.472,1.44,1.398),.0115,.01)
def parted(p):
 a=angle(p);rise=.05*np.exp(-((a-.2)/.34)**2)
 d=cap(p,lambda a:hairline(a,1.474,1.462,1.44,1.398)+rise,.0125,.014,.004)
 return smin(d,ell(p,(.0,1.556,.035),(.062,.026,.05))+locks(p,1.2),.02)
def curtain(p,bottom,inner=.95,back=0):
 y=p[1];t=st(1.40,1.28,y)*back;q=(p[0],y,p[2]+.012+.035*t)
 d=column(q,[(1.0,.088,.085,.07),(1.3,.1,.09,.085),(1.40,.0955,.092,.1),(1.487,.089,.09,.105),(1.6,.06,.06,.07)],2)+locks(p,1.25,6)
 a=abs(angle(p));d=smax(d,y-1.50,.02);d=smax(d,bottom+.006*sin(a*15)+.004*sin(a*31)-y,.008)
 open_=(inner+.55*t-a)*.085;d=smax(d,open_,.008)
 # Hollow towards the neck so the jaw and collar stay clear.
 return smax(d,-ell(p,(0,1.33,.0),(.07,.12,.072)),.008)
def bob(p):return union(.014,cap(p,lambda a:hairline(a,1.481,1.455,1.40,1.38),.0125,.008,.004),curtain(p,1.352,.93))
def long(p):
 a=angle(p);rise=.046*np.exp(-((a+.12)/.3)**2)
 d=cap(p,lambda a:hairline(a,1.482,1.445,1.40,1.38)+rise,.012,.009,.003);return smin(d,curtain(p,1.17,1.0,1),.014)
def sleek(p):
 a=angle(p);d=cap(p,lambda a:hairline(a,1.541,1.508,1.452,1.398),.0085,.003,.0015,.0072)
 m=mirror(p);return smin(d,chain(m,[(.052,1.53,.056,.007),(.0695,1.485,.043,.0055),(.073,1.425,.036,.003)],.01),.008)
def pony(p):return union(.01,sleek(p),chain(p,[(0,1.515,-.1,.02),(0,1.50,-.137,.026),(0,1.42,-.152,.031),(0,1.33,-.142,.022),(0,1.275,-.132,.006)],.03)+.0022*sin(p[0]*420+p[1]*25))
def bun(p):return union(.008,sleek(p),ell(p,(0,1.553,-.088),(.039,.034,.036))+.0022*sin(np.arctan2(p[0],p[1]-1.553)*9+p[2]*150))
def perm(p):
 d=cap(p,lambda a:hairline(a,1.512,1.478,1.425,1.388),.02,.014,.004);return d+.0052*sin(p[0]*165+1.5*sin(p[1]*70))*sin(p[1]*150)*sin(p[2]*160+1)
def thin(p):return cap(p,lambda a:hairline(a,1.541,1.512,1.452,1.398),.0065,.002,.003,.005)
# --- Clothes
TORSO=[(.84,.158,.108,.118),(.91,.157,.108,.116),(1.0,.139,.1,.102),(1.08,.136,.1,.1),(1.16,.149,.112,.106),(1.215,.146,.104,.106),(1.262,.122,.084,.093),(1.300,.079,.062,.076),(1.335,.055,.05,.06),(1.5,.06,.05,.06)]
def folds(p,n=1):                                 # creases gather at elbows, waist and knees
 x,y,z=abs(p[0]),p[1],p[2];arm=st(.17,.23,x)*st(1.15,1.2,y)
 e=np.exp(-((x-EX)/.06)**2)+.5*np.exp(-((x-WX+.03)/.03)**2);w=np.exp(-((y-.985)/.07)**2)
 return n*(arm*.0030*e*sin(x*125+2*sin(np.arctan2(y-1.27,z)))*(.5+.5*sin(np.arctan2(y-1.27,z)*2+x*9))+(1-arm)*.0026*w*sin(y*105+x*26*np.sign(p[0])+1.7*sin(p[0]*24+z*30)))
def torso(p,g,bottom,wrist,arm=(.058,.05,.041),neck=.064,k=.035,shape=TORSO):
 m=mirror(p);d=column((p[0],p[1],p[2]+.006),[(a,b+g,c+g,e+g) for a,b,c,e in shape])
 s=union(.01,rod(m,(SX-.03,1.256,-.007),(EX,1.271,-.005),arm[0]-.004+g*.8,arm[1]+g),rod(m,(EX,1.271,-.005),(WX+.03,1.271,.002),arm[1]+g,arm[2]+g))
 d=smin(d,s,k);d=smax(d,m[0]-wrist,.006);d=smax(d,bottom-p[1],.008)
 d=smax(d,p[1]-1.332+.25*p[2],.008);return smax(d,-rod(p,(0,1.302,-.002),(0,1.5,.05),neck,neck+.02),.006)
def tee(p):return torso(p,.006,.868,.262,(.056,.055,.05))+folds(p,.8)
def knit(p):return torso(p,.013,.872,WX-.012,(.054,.047,.037),.066)+folds(p,1.1)
def band(f,g=.003):return lambda p:f(p)-g
def knitrib(p):
 m=mirror(p);d=knit(p)-.0035
 hem=mx(d,p[1]-.903);cuff=mx(d,WX-.055-m[0])
 return mn(mn(hem,cuff),ring(p,1.318,.0665,.008))
def ring(p,y,r,t,tilt=.22,h=1):                    # collar that follows the neck, forward as the head leans
 z=p[2]-.004-.25*mx(p[1]-1.30,0);yy=p[1]-y+tilt*z;q=np.sqrt((p[0]/1.06)**2+z*z);return np.sqrt((q-r)**2+(yy/h)**2)-t
def quilt(p,step,amount,shift=0):
 m=mirror(p);arm=st(.155,.2,m[0])*st(1.13,1.19,p[1])
 pil=lambda s:np.sqrt(abs(sin(np.pi*s))+.002)-.62
 body=pil((p[1]+.009*sin(p[0]*11)+shift)/step);sleeve=pil((m[0]+.1*(p[1]-1.271))/(step*1.02))
 puck=.0016*sin(p[0]*95+p[2]*70)*sin(p[1]*140+p[0]*40)
 return -amount*(body*(1-arm)+sleeve*arm)+puck
def puffer(p):
 d=torso(p,.021,.845,WX-.006,(.056,.051,.041),.07,.035)+quilt(p,.064,.0115);return union(.014,d,hood(p))
def hood(p,s=1):
 d=ell(p,(0,1.288,-.108),(.104*s,.062*s,.05*s));return smin(d,chain(mirror(p),[(0,1.318,-.104,.027),(.06,1.318,-.066,.027),(.079,1.302,-.005,.021),(.058,1.28,.054,.014)],.03),.03)
def standcollar(p):return smin(ring(p,1.327,.0735,.0125,.16,2.5),ring(p,1.295,.077,.017,.1,1.3),.02)
def strip(f,half,lo,hi,g=.0035):return lambda p:smax(smax(smax(f(p)-g,abs(p[0])-half,.002),mx(lo-p[1],p[1]-hi),.002),-p[2],.002)
LONG=[(.47,.184,.142,.15),(.6,.18,.136,.146),(.8,.172,.122,.134),*[(a,b,c,d) for a,b,c,d in TORSO[1:]]]
def longpad(p):
 d=torso(p,.021,.50,WX-.002,(.056,.052,.042),.07,.035,LONG)+quilt(p,.076,.0115,.02);return union(.014,d,hood(p,1.08))
def coat(p):
 d=torso(p,.016,.56,WX-.006,(.054,.049,.042),.072,.03,LONG)+folds(p,.7)
 flare=.005*st(.9,.6,p[1])*sin(np.arctan2(p[0],p[2])*6+.5);return d+flare
def vee(p,wide=0):return abs(p[0])-wide-.34*mx(p[1]-1.085,0)
def inner(p):return mx(mx(mx(coat(p)-.0015,vee(p)),1.085-p[1]),-p[2])
def lapel(p):
 d=coat(p)-.007;v=vee(p);notch=1.235+.35*(abs(p[0])-.06)
 flap=mx(mx(mx(d,-v),vee(p,.041)),mx(1.09-p[1],-p[2]));flap=smax(flap,-(abs(p[1]-notch)-.0022),.001)
 return smin(flap,smax(ring(p,1.308,.076,.010,.16,2.1),p[2]-.045,.006),.004)
def buttons(p):return mn(mn(ell(p,(.022,1.03,.139),(.0095,.0095,.007)),ell(p,(.022,.93,.145),(.0095,.0095,.007))),ell(p,(.022,.83,.152),(.0095,.0095,.007)))
def flaps(f,y,x=.095):
 return lambda p:mx(mx(f(p)-.005,box((abs(p[0]),p[1]-.16*(abs(p[0])-x),p[2]),(x,y,.1),(.036,.011,.14),.003)),-p[2])
def legs(p,r,low,g=0):
 m=mirror(p);d=column((p[0],p[1],p[2]+.005),[(.8,.15,.09,.11),(.86,.155+g,.1,.116),(.92,.152+g,.1,.113),(.985,.133,.096,.1),(1.05,.128,.094,.098)])
 d=smax(d,.845-p[1],.03)
 s=union(.03,rod(m,(.078,.895,-.006),(.094,.577,.0),r[0],r[1]),rod(m,(.094,.577,.0),(.105,low,-.004),r[1],r[2]))
 d=smin(d,s,.022);y=p[1];side=np.sign(p[0])
 cre=np.exp(-((y-.585)/.055)**2)+.95*np.exp(-((y-low-.045)/.045)**2)+.6*np.exp(-((y-.86)/.04)**2)
 t=np.arctan2(p[2],m[0]-.1);d=d+.0030*cre*sin(y*105+2.2*sin(t+side)+1.2*sin(2*t-side))*(.55+.45*sin(t*1.5+y*20+side))
 return smax(smax(d,low-y,.005),y-1.03,.005)
def slim(p):return legs(p,(.083,.061,.05),.062)
def wide(p):return legs(p,(.086,.074,.07),.04,.003)
def foot(p):
 m=mirror(p);c=lambda a,b,ra,rb:rod((m[0],m[2],0*m[0]),a+(0,),b+(0,),ra,rb)
 return union(.02,c((.104,-.036),(.1,.06),.036,.039),c((.1,.06),(.101,.158),.039,.041))
def sole(p):y=p[1];return smax(smax(foot(p)-.0025-.002*cos(y*260),y-.027-.03*st(.12,.2,p[2])*.3,.004),.001-y,.003)
def upper(p):
 m=mirror(p);d=union(.03,rod(m,(.104,.055,-.03),(.101,.04,.145),.037,.036),rod(m,(.105,.055,-.022),(.105,.105,-.016),.041,.04),rod(m,(.103,.088,.02),(.101,.055,.1),.032,.03))
 d=smax(d,foot(p)-.001,.008);return smax(smax(d,.018-p[1],.003),p[1]-.128,.006)
def laces(p):
 m=mirror(p);t=(p[2]-.03)/.066;stripe=abs(((p[2]-.03)/.0165)%1-.5)*.0165-.0032
 return mx(mx(mx(upper(p)-.0032,stripe),abs(m[0]-.102)-.017),mx(mx(p[2]-.095,.028-p[2]),.05-p[1]))
def arms(p):
 m=mirror(p);return smax(union(.02,rod(m,(SX+.075,1.27,-.007),(EX-.03,1.27,-.006),.036,.036),rod(m,(EX-.03,1.27,-.005),(EX+.06,1.27,-.003),.038,.036),rod(m,(EX+.06,1.27,-.003),(WX,1.271,.002),.036,.0245,.9)),m[0]-WX-.006,.004)
# --- Things to wear
def hatshape(p,g=0):return ell(p,(0,1.495,-.014),(.0885+g,.0965+g,.1065+g))
def rim(p):return p[1]-1.489-.16*(p[2]+.01)
def beanie(p):
 a=angle(p);d=hatshape(p,.003)+.0014*sin(a*52);return smax(smin(d,ell(p,(0,1.552,-.024),(.068,.040,.078)),.03),-rim(p)-.004,.006)
def cuff(p):return smax(smax(hatshape(p,.0095)+.0019*sin(angle(p)*52),abs(rim(p)-.013)-.0215,.008),-hatshape(p,-.006),.003)
def pompom(p):return ell(p,(0,1.612,-.036),(.03,.029,.03))+.0035*sin(p[0]*330)*sin(p[1]*310)*sin(p[2]*320)
def ballcap(p):return smax(smax(hatshape(p,.003),-(p[1]-1.502-.05*(p[2]+.01)),.005),-hatshape(p,-.006),.002)+.0008*(abs(sin(angle(p)*3))<.03)
def peak(p):
 q=np.sqrt((p[0]/.083)**2+((p[2]-.072)/.098)**2);y=1.514-.0042*((p[0]/.03)**2)-.14*(p[2]-.08)
 return smax(smax((q-1)*.07,abs(p[1]-y)-.0028,.003),-hatshape(p,-.002),.002)
def sunhat(p):
 q=np.sqrt(p[0]**2+(p[2]+.008)**2);y=1.506-.9*mx(q-.1,0)**1.25*.55+.004*sin(angle(p)*3)
 return smin(smax(hatshape(p,.004)+.0008*sin(p[1]*500),1.50-p[1],.004),smax(abs(p[1]-y)-.003+.0006*sin(q*520),q-.19,.004),.012)
def ribbon(p):return smax(smax(hatshape(p,.0075),abs(p[1]-1.522)-.012,.003),-hatshape(p),.002)
def helmet(p):return smin(smax(hatshape(p,.011),1.505-p[1],.004),smax(abs(p[1]-1.508)-.003,ell(p,(0,1.508,.01),(.112,.05,.142)),.003),.008)
def glasses(p):
 m=mirror(p);r=np.sqrt(((m[0]-.0325)/1.08)**2+((p[1]-1.448)/.9)**2);d=np.sqrt((r-.0185)**2+(p[2]-.0815+1.2*(m[0]-.02)**2*4)**2)-.0014
 return mn(mn(d,rod(m,(0,1.4525,.0845),(.0145,1.452,.0825),.0014)),rod(m,(.0525,1.453,.0765),(.0785,1.4555,-.012),.0016))
def scarf(p):
 d=ring(p,1.326,.078,.021,.2,1.2)+.0028*sin(np.arctan2(p[0],p[2])*5+p[1]*150);e=ring(p,1.302,.086,.019,-.05,1)+.002*sin(angle(p)*7)
 tail=box((p[0]+.045,p[1],p[2]-.155+.3*mx(p[1]-1.17,0)),(0,1.205,0),(.033,.1,.011),.01)+.0012*sin(p[0]*330)
 return union(.008,d,e,tail)
def rucksack(p):return union(.02,box(p,(0,1.115,-.212),(.118,.165,.062),.045),box(p,(0,1.045,-.27),(.088,.075,.025),.022))+.0018*sin(p[1]*60+p[0]*30)
def straps(p):
 m=mirror(p);return chain(m,[(.085,1.30,-.15,.011),(.083,1.355,-.06,.011),(.083,1.348,.03,.011),(.088,1.25,.126,.011),(.108,1.14,.131,.010),(.137,1.05,.104,.009),(.180,1.01,.03,.009),(.182,1.0,-.05,.009),(.14,1.0,-.16,.009)],.012)
def zips(p):return mn(chain(mirror(p),[(0,1.283,-.262,.0032),(.08,1.262,-.258,.0032),(.113,1.19,-.245,.0032)],.004),box(p,(0,1.095,-.297),(.07,.0028,.004),.002))
def apron(p):
 d=knit(p)-.009;q=legs(p,(.1,.095,.1),.40,.012)-.012;body=smin(mx(d,.9-p[1]),mx(mx(q,p[1]-.96),.55-p[1]),.03)
 wide_=np.interp(p[1],[.5,.93,.98,1.2],[.16,.16,.105,.08]).astype(F);bib=mx(mx(body,abs(p[0])-wide_),mx(p[1]-1.2,-p[2]+.0))
 neck=mx(mx(d-.0,abs(abs(p[0])-.068-.1*mx(1.33-p[1],0)*.0)-.009),mx(mx(1.18-p[1],p[1]-1.318),-p[2]-.02))
 return mn(mn(bib,neck),mx(d,abs(p[1]-.965)-.011))
def pocket(p):return mx(apron(p)-.004,box(p,(0,.83,.13),(.088,.055,.12),.004))
def hivis(p):
 d=torso(p,.034,.855,.172,(.07,.066,.05),.083,.035);return smax(d,mx(.006-abs(p[0])+0*p[1],-p[2]),.002)
def tapes(p):
 b=mn(abs(p[1]-.94)-.022,abs(p[1]-1.06)-.022);b=mn(b,mx(abs(abs(p[0])-.088)-.019,1.06-p[1]));return mx(hivis(p)-.0025,b)
def zone(x0,x1,y0,y1,z0,z1):return((x0,y0,z0),(x1,y1,z1))
HEAD=zone(-.1,.1,1.25,1.60,-.13,.12);HAIR=zone(-.125,.125,1.10,1.63,-.2,.125);BODY=zone(-.66,.66,.83,1.42,-.22,.2);LONGB=zone(-.66,.66,.44,1.42,-.24,.2)
LEG=zone(-.22,.22,.02,1.05,-.15,.15);FEET=zone(-.17,.17,-.01,.15,-.1,.22);HAT=zone(-.21,.21,1.40,1.68,-.22,.2);CHEST=zone(-.22,.22,.9,1.42,-.34,.2)
#      part      slot     shape   box   voxel triangles
parts=[('head-f','skin',lambda p:head(p,0),HEAD,.001,9000),('head-m','skin',lambda p:head(p,1),HEAD,.001,9000),
 *[('hair-'+n,'hair',f,HAIR,.0015,t) for n,f,t in(('crop',crop,4200),('part',parted,4600),('bob',bob,5200),('long',long,6000),('pony',pony,5200),('bun',bun,4800),('perm',perm,6500),('thin',thin,3600))],
 ('tee','top',tee,BODY,.003,4200),('arms','skin',arms,BODY,.003,1500),('knit','top',knit,BODY,.003,5200),('knit','trim',knitrib,BODY,.002,4200),
 ('puffer','top',puffer,BODY,.003,10500),('puffer','trim',standcollar,BODY,.003,1600),('puffer','metal',strip(puffer,.0045,.852,1.30),BODY,.002,900),
 ('longpad','top',longpad,LONGB,.003,12500),('longpad','trim',standcollar,BODY,.003,1600),('longpad','metal',strip(longpad,.0045,.51,1.30),LONGB,.002,1100),
 ('coat','top',coat,LONGB,.003,7500),('coat','collar',lapel,BODY,.002,2600),('coat','trim',inner,BODY,.002,900),('coat','metal',buttons,BODY,.0015,500),('coat','collar',flaps(coat,.86),BODY,.002,600),
 ('slim','pants',slim,LEG,.0025,4200),('wide','pants',wide,LEG,.0025,4600),
 ('shoes','sole',sole,FEET,.0015,1800),('shoes','shoe',upper,FEET,.0015,2400),('shoes','lace',laces,FEET,.001,900),
 ('beanie','hat',beanie,HAT,.0015,3000),('beanie','brim',cuff,HAT,.0015,4200),('pompom','brim',pompom,HAT,.0015,1400),
 ('cap','hat',ballcap,HAT,.0015,1800),('cap','brim',peak,HAT,.0015,900),('sunhat','hat',sunhat,HAT,.0015,3600),('sunhat','brim',ribbon,HAT,.0015,900),('helmet','hat',helmet,HAT,.002,2400),
 ('glasses','frame',glasses,HEAD,.0007,1500),('scarf','scarf',scarf,CHEST,.002,3800),
 ('pack','pack',rucksack,CHEST,.003,2200),('pack','strap',straps,CHEST,.002,1800),('pack','strap',zips,CHEST,.0015,500),
 ('apron','apron',apron,LONGB,.0025,4200),('apron','pocket',pocket,LONGB,.0025,500),('vest','vest',hivis,BODY,.003,3200),('vest','tape',tapes,BODY,.0025,2600)]

# --- Field to triangles. Only cells near the surface are evaluated finely.
def sample(f,P,n=600000):
 o=np.empty(len(P),F)
 for i in range(0,len(P),n):q=P[i:i+n].astype(F);o[i:i+n]=f((q[:,0],q[:,1],q[:,2]))
 return o
def surface(f,bounds,h,want):
 lo,hi=map(np.array,bounds);C=4;n=np.ceil((hi-lo)/(h*C)).astype(int)
 centre=lo+(np.stack(np.meshgrid(*[np.arange(k) for k in n],indexing='ij'),-1).reshape(-1,3)+.5)*h*C
 d=sample(f,centre);near=abs(d)<h*C*2.2
 grid=np.repeat(np.repeat(np.repeat(np.where(d<0,-3*h,3*h).reshape(n),C,0),C,1),C,2).astype(F)
 cell=np.stack(np.unravel_index(np.flatnonzero(near),n),-1)*C
 off=np.stack(np.meshgrid(*[np.arange(C)]*3,indexing='ij'),-1).reshape(-1,3);I=(cell[:,None]+off).reshape(-1,3)
 grid[I[:,0],I[:,1],I[:,2]]=np.clip(sample(f,lo+I*h),-3*h,3*h)
 g=openvdb.FloatGrid(3*h);g.copyFromArray(grid);v,t,q=g.convertToPolygons(0,0);v=v*h+lo
 faces=[*t.tolist(),*q.tolist()]
 me=bpy.data.meshes.new('m');me.from_pydata(v.tolist(),[],faces);ob=bpy.data.objects.new('m',me);bpy.context.scene.collection.objects.link(ob)
 count=len(t)+2*len(q);m=ob.modifiers.new('d','DECIMATE');m.ratio=min(1,want/count);m.use_collapse_triangulate=True
 e=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();e.calc_loop_triangles()
 V=np.empty(len(e.vertices)*3,F);e.vertices.foreach_get('co',V);V=V.reshape(-1,3);T=np.empty(len(e.loop_triangles)*3,np.int32);e.loop_triangles.foreach_get('vertices',T);T=T.reshape(-1,3)
 bpy.data.objects.remove(ob);V=V.astype(np.float64)
 def grad(V,s):return np.stack([sample(f,V+np.eye(3)[i]*s)-sample(f,V-np.eye(3)[i]*s) for i in range(3)],-1)
 N=grad(V,h*.6);l=np.linalg.norm(N,axis=1,keepdims=True);step=(sample(f,V)[:,None]/np.maximum(l/(1.2*h),.3))*N/np.maximum(l,1e-9);V-=np.clip(step,-h,h)
 N=grad(V,h*.9);N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
 a,b,c=(V[T[:,i]] for i in range(3))
 if np.einsum('ij,ij->i',np.cross(b-a,c-a),N[T].mean(1)).sum()<0:T=T[:,::-1]
 return V,N,T
def occlusion(V,N,fields,reach):
 o=np.ones(len(V))
 for k in(1,2,3,4,5):
  s=reach*k/5;d=np.min([sample(f,V+N*s) for f in fields],0);o-=np.clip(1-d/s,0,1)*(.36/1.25**k)
 return np.clip(o,.25,1)
# --- Weights follow the joints, four per corner.
joints=['Hips','Spine','Spine1','Spine2','Neck','Head']+[s+n for s in('Left','Right') for n in('Shoulder','Arm','ForeArm','Hand','UpLeg','Leg','Foot','ToeBase')]
J={n:i for i,n in enumerate(joints)}
fixed={'beanie':'Head','pompom':'Head','cap':'Head','sunhat':'Head','helmet':'Head','glasses':'Head','pack':'Spine2'}
def weigh(name,V):
 x,y,z=V.T;X=abs(x);W=np.zeros((len(V),len(joints)))
 if name in fixed:W[:,J[fixed[name]]]=1;return W
 if name.startswith('hair'):
  t=st(1.37,1.27,y);W[:,J['Head']]=1-t;W[:,J['Neck']]=t*(1-t);W[:,J['Spine2']]=t*t;return W
 ys=[(.0,'Hips'),(1.055,'Spine'),(1.115,'Spine1'),(1.18,'Spine2'),(1.325,'Neck'),(1.372,'Head')];edge=[1]
 for v,_ in ys[1:]:edge.append(st(v-.03,v+.03,y) if v<1.3 else st(v-.022,v+.022,y))
 edge.append(0*y);rows=[edge[i]-edge[i+1] for i in range(6)]
 if name in('scarf','puffer','longpad','coat','vest','knit','tee','apron'):  # collars stay with the chest
  rows[3]=rows[3]+rows[4]*.3+rows[5]*.3;rows[4]=rows[4]*.7+rows[5]*.7;rows[5]=0*y
 leg=st(.985,.845,y)*(name!='scarf');skirt=name in('longpad','coat','apron','puffer','vest','knit','tee')
 left=st(-.1,.1,x) if skirt else st(-.016,.016,x)
 arm=st(SX-.062,SX+.048,X+.25*(y-1.271)-1.5*mx(y-1.31,0))*st(1.15,1.205,y)*(name!='scarf');cl=st(.02,SX-.02,X)*st(1.2,1.27,y)*.55*st(1.345,1.315,y)*(name!='scarf')
 if name.startswith('head'):arm=arm*0;cl=cl*0;leg=leg*0
 core=(1-arm)*(1-leg)
 for (v,n),r in zip(ys,rows):W[:,J[n]]+=r*core*((1-cl) if n=='Spine2' else 1)
 for s,side in((1,'Left'),(-1,'Right')):
  on=(x*s>0);W[:,J[side+'Shoulder']]+=rows[3]*core*cl*on
  f=st(EX-.045,EX+.045,X);h=st(WX-.018,WX+.022,X)
  W[:,J[side+'Arm']]+=arm*(1-f)*on;W[:,J[side+'ForeArm']]+=arm*f*(1-h)*on;W[:,J[side+'Hand']]+=arm*h*on
  share=leg*(left if s>0 else 1-left);k=0*y if skirt else st(.635,.52,y);a=0*y if skirt else st(.135,.085,y);toe=st(.085,.13,z)*(a>0)
  W[:,J[side+'UpLeg']]+=share*(1-k);W[:,J[side+'Leg']]+=share*k*(1-a);W[:,J[side+'Foot']]+=share*k*a*(1-toe);W[:,J[side+'ToeBase']]+=share*k*a*toe
 return W
def morphs(V):                                     # blink, and the jaw dropping for a bite
 x,y,z=V.T;hi,lo=lids(x);X=abs(x);front=st(.045,.056,z)
 inside=st(.0166,.0135,abs(X-EYE[0]));up=(y>(hi+lo)/2)*front*inside
 dy=-(hi-lo+.0008)*up*st(.0115,.0,y-hi);ball=np.sqrt(np.maximum(.0144**2-(X-EYE[0])**2-(y+dy-EYE[1])**2,0))+.0545
 blink=np.stack([0*x,dy,np.maximum(ball-z,0)*(dy<-.0005)],-1)
 lower=st(1.3925,1.3905,y)*st(1.345,1.378,y)*st(.034,.008,X)*st(.03,.06,z);above=(y>=1.3915)*st(1.404,1.3925,y)*st(.022,.0,X)*st(.055,.07,z)
 return[blink,np.stack([0*x,-.0125*lower+.0028*above,-.004*lower],-1)]
def eyes():                                        # rings round the line of sight, so the iris edge is exact
 out=[]
 for slot,r0,r1,lift in(('white',.0067,.0125,0),('iris',.0029,.0069,.0002),('pupil',0,.0033,.0004)):
  V=[];N=[];T=[]
  for s in(1,-1):
   rings=7;seg=28;base=len(V)
   for i in range(rings+1):
    a0,a1=np.arcsin(min(1,r0/.0125)),np.arcsin(min(1,r1/.0125));a=a0+(a1-a0)*i/rings
    for j in range(seg):
     b=2*np.pi*j/seg;n=np.array([np.sin(a)*np.cos(b),np.sin(a)*np.sin(b),np.cos(a)]);V.append(n*(.0125+lift)+[s*EYE[0]-s*.0006,EYE[1],.0545]);N.append(n)
     if i<rings:k=base+i*seg+j;l=base+i*seg+(j+1)%seg;T+=[[k,k+seg,l+seg],[k,l+seg,l]]
  V,N,T=np.array(V),np.array(N),np.array(T);hi,_=lids(V[:,0]);out.append((slot,V,N,T,np.clip(.55+(hi-V[:,1])/.006,.55,1)))
 V=[];T=[]
 for s in(1,-1):
  b=len(V);c=np.array([s*EYE[0]+.0021,EYE[1]+.0022,.0545]);V.append(c)
  for j in range(12):V.append(c+.00115*np.array([np.cos(j*np.pi/6),np.sin(j*np.pi/6),0]));T.append([b,b+1+j,b+1+(j+1)%12])
 V=np.array(V);q=V-[0,EYE[1],.0545];q[:,0]-=np.sign(V[:,0])*EYE[0];V[:,2]+=np.sqrt(.0131**2-q[:,0]**2-q[:,1]**2)
 out.append(('glint',V,np.tile([0,0,1.],(len(V),1)),np.array(T),np.ones(len(V))));return out

only=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
here=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));cache=here+'/prev/people';os.makedirs(cache,exist_ok=True)
if only and only[0].isdigit():                     # one worker per part
 for k in map(int,only):
  name,slot,f,bounds,h,want=parts[k];t=time.time();V,N,T=surface(f,bounds,h,want)
  near=[f]+([lambda p:head(p,0)] if name.startswith('hair') or name in('puffer','longpad','scarf','coat','knit','tee') else [])
  if name.startswith('head'):near.append(lambda p:ring(p,1.325,.075,.012))
  if slot in('slim','pants'):near.append(tee)
  ao=occlusion(V,N,near,.016 if h<.0016 else .05)
  np.savez(cache+'/%d.npz'%k,V=V,N=N,T=T,ao=ao);print(k,name,slot,len(V),len(T),'%.0fs'%(time.time()-t),flush=True)
 sys.exit()
from concurrent.futures import ThreadPoolExecutor
import subprocess
todo=[k for k,q in enumerate(parts) if not only or q[0] in only or any(o.endswith('*') and q[0].startswith(o[:-1]) for o in only)]
def work(k):
 r=subprocess.run([bpy.app.binary_path,'-b','--factory-startup','-P',os.path.abspath(__file__),'--',str(k)],capture_output=True,text=True,env={**os.environ,'OMP_NUM_THREADS':'2'})
 print('\n'.join(l for l in (r.stdout+r.stderr).splitlines() if l and not l.startswith('Blender')),flush=True)
list(ThreadPoolExecutor(12).map(work,todo))

# --- Pack: 16-bit positions, 8-bit normals, shade in the vertex colour.
blob=bytearray();views=[];acc=[];meshes=[];nodes=[];mats=[]
def put(a,comp,typ,stride=None,**k):
 while len(blob)%4:blob.append(0)
 v=dict(buffer=0,byteOffset=len(blob),byteLength=a.nbytes);v.update({'byteStride':stride} if stride else {});views.append(v);blob.extend(a.tobytes());acc.append(dict(bufferView=len(views)-1,componentType=comp,count=len(a),type=typ,**k));return len(acc)-1
pad=lambda a,t:np.hstack([a,np.zeros((len(a),1))]).astype(t)
def quant(V,half,mid,**k):q=np.round((V-mid)/half*32767).astype(np.int16);return put(pad(q,np.int16),5122,'VEC3',8,normalized=True,min=q.min(0).tolist(),max=q.max(0).tolist())
groups={}
for k,(name,slot,*_) in enumerate(parts):
 z=np.load(cache+'/%d.npz'%k);groups.setdefault(name,[]).append((slot,z['V'],z['N'],z['T'],z['ao']))
groups['eyes']=eyes();total=0
for name,prims in groups.items():
 A=np.vstack([p[1] for p in prims]);mid=(A.max(0)+A.min(0))/2;half=float(abs(A-mid).max())*1.02;out=[]
 for slot,V,N,T,ao in prims:
  W=weigh('head-f' if name=='eyes' else name,V);order=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,order,1);w/=w.sum(1,keepdims=True);w=np.round(w*255);w[:,0]+=255-w.sum(1)
  if slot not in mats:mats.append(slot)
  c=np.round(np.stack([ao,ao,ao,np.ones(len(ao))],-1)*255).astype(np.uint8)
  p=dict(attributes=dict(POSITION=quant(V,half,mid),NORMAL=put(pad(np.round(N*127),np.int8),5120,'VEC3',4,normalized=True),COLOR_0=put(c,5121,'VEC4',4,normalized=True),
   JOINTS_0=put(order.astype(np.uint8),5121,'VEC4',4),WEIGHTS_0=put(w.astype(np.uint8),5121,'VEC4',4,normalized=True)),indices=put(T.astype(np.uint16).ravel(),5123,'SCALAR'),material=mats.index(slot))
  if name.startswith('head'):p['targets']=[dict(POSITION=quant(m,half,0*mid)) for m in morphs(V)]
  out.append(p);total+=len(T)
 meshes.append(dict(name=name,primitives=out,**({'extras':{'targetNames':['blink','open']}} if name.startswith('head') else {})))
 nodes.append(dict(name=name,mesh=len(meshes)-1,translation=mid.tolist(),scale=[half]*3));print(name,sum(len(p[3]) for p in prims))
while len(blob)%4:blob.append(0)
doc=dict(asset=dict(version='2.0',generator='scripts/people-kit.py'),scene=0,scenes=[dict(nodes=list(range(len(nodes))),extras=dict(joints=joints))],nodes=nodes,meshes=meshes,materials=[dict(name=m) for m in mats],
 accessors=acc,bufferViews=views,buffers=[dict(byteLength=len(blob))],extensionsUsed=['KHR_mesh_quantization'],extensionsRequired=['KHR_mesh_quantization'])
text=json.dumps(doc,separators=(',',':')).encode();text+=b' '*(-len(text)%4);out=here+'/assets/models/people.glb'
with open(out,'wb') as f:f.write(struct.pack('<4sII',b'glTF',2,28+len(text)+len(blob))+struct.pack('<II',len(text),0x4E4F534A)+text+struct.pack('<II',len(blob),0x4E4942)+blob)
print('triangles',total,out,os.path.getsize(out))
