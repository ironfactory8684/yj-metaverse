import * as T from '../../node_modules/three/build/three.module.js'

const radius=.25,cache=new Map(),paints=new Map(),labels=new Map(),box=new T.BoxGeometry()
// One palette supplies independent roughness/metalness for rubber, plastic, steel and alloy.
const finish=new T.DataTexture(new Uint8Array([255,238,0,255,255,170,10,255,255,112,190,255,255,78,235,255]),4,1)
finish.needsUpdate=true
const hardware=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1,roughnessMap:finish,metalnessMap:finish})
const led=new T.MeshBasicMaterial({color:0x28e3c7})
function paint(color){
 if(!paints.has(color))paints.set(color,new T.MeshStandardMaterial({color,roughness:.32,metalness:.28}))
 return paints.get(color)
}
const v=p=>new T.Vector3(...p)
function merge(parts){
 const count=parts.reduce((n,g)=>n+g.attributes.position.count,0),out=new T.BufferGeometry()
 for(const [key,size] of [['position',3],['normal',3],['uv',2],['color',3]]){
  const data=new Float32Array(count*size)
  let offset=0
  for(const g of parts){data.set(g.attributes[key].array,offset);offset+=g.attributes[key].array.length}
  out.setAttribute(key,new T.BufferAttribute(data,size))
 }
 for(const g of parts)g.dispose()
 out.computeBoundingBox();out.computeBoundingSphere()
 return out
}
function builder(){
 const batches=new Map()
 function add(key,geometry,color=0xffffff,surface=1,position=[0,0,0],rotation=[0,0,0],scale=[1,1,1]){
  const g=geometry.index?geometry.toNonIndexed():geometry
  if(g!==geometry)geometry.dispose()
  g.applyMatrix4(new T.Matrix4().compose(v(position),new T.Quaternion().setFromEuler(new T.Euler(...rotation)),v(scale)))
  const n=g.attributes.position.count,c=new T.Color(color),colors=new Float32Array(n*3)
  for(let i=0;i<n;i++)colors.set([c.r,c.g,c.b],i*3)
  g.setAttribute('color',new T.BufferAttribute(colors,3))
  if(key!=='label'){
   const uv=new Float32Array(n*2)
   for(let i=0;i<n;i++){uv[i*2]=(surface+.5)/4;uv[i*2+1]=.5}
   g.setAttribute('uv',new T.BufferAttribute(uv,2))
  }
  if(!batches.has(key))batches.set(key,[])
  batches.get(key).push(g)
 }
 function block(key,p,size,color=0xffffff,surface=1,rotation=[0,0,0]){add(key,box.clone(),color,surface,p,rotation,size)}
 function rod(key,a,b,r,color=0xffffff,surface=2,segments=8){
  const start=v(a),end=v(b),delta=end.clone().sub(start)
  const g=new T.CylinderGeometry(r,r,delta.length(),segments)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize()))
  g.translate(...start.add(end).multiplyScalar(.5).toArray());add(key,g,color,surface)
 }
 function tube(key,points,r,color=0xffffff,surface=1,steps=points.length*4,sides=7){
  add(key,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v),false,'centripetal'),steps,r,sides,false),color,surface)
 }
 function prism(key,points,depth,color=0xffffff,surface=1){
  const p=points.concat(points.map(a=>a.map((x,i)=>x+depth[i]))),indices=[0,1,2,0,2,3,4,6,5,4,7,6]
  for(let i=0;i<4;i++){const j=(i+1)%4;indices.push(i,i+4,j+4,i,j+4,j)}
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p.flat(),3));g.setIndex(indices)
  const flat=g.toNonIndexed();g.dispose();flat.computeVertexNormals();add(key,flat,color,surface)
 }
 function decal(p,w,h,rotation,region){
  const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i),region[0]+uv.getY(i)*(region[1]-region[0]))
  add('label',g,0xffffff,1,p,rotation)
 }
 return {add,block,rod,tube,prism,decal,finish:()=>new Map([...batches].map(([key,parts])=>[key,merge(parts)]))}
}
let wheelGeometry,steeringGeometry,guardGeometry
function rollingGeometry(){
 if(wheelGeometry)return wheelGeometry
 const b=builder(),rubber=0x16191d,silver=0xbfc7ce
 // Rounded shoulders, inset rim wells, and three staggered rows of tread blocks.
 const profile=[[.133,-.094],[.185,-.104],[.224,-.096],[.241,-.075],[.243,-.052],[.243,.052],[.241,.075],[.224,.096],[.185,.104],[.133,.094],[.133,-.094]]
 b.add('hardware',new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),32).rotateZ(Math.PI/2),rubber,0)
 for(let row=-1;row<=1;row++)for(let i=0;i<28;i++){
  const a=(i+(row===0?.5:0))*Math.PI/14
  b.block('hardware',[row*.052,.245*Math.cos(a),.245*Math.sin(a)],[.045,.008,.034],0x22252a,0,[a,row*.25,0])
 }
 for(const s of [-1,1]){
  b.add('hardware',new T.CylinderGeometry(.133,.133,.012,24).rotateZ(Math.PI/2),0x353a40,2,[s*.084,0,0])
  b.add('hardware',new T.TorusGeometry(.137,.012,5,24).rotateY(Math.PI/2),silver,3,[s*.099,0,0])
  b.add('hardware',new T.TorusGeometry(.119,.006,4,20).rotateY(Math.PI/2),0x818b94,3,[s*.105,0,0])
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4
   b.block('hardware',[s*.102,.081*Math.cos(a),.081*Math.sin(a)],[.018,.082,.018],silver,3,[a+.18,0,0])
  }
  b.add('hardware',new T.CylinderGeometry(.046,.046,.025,12).rotateZ(Math.PI/2),0x87909a,3,[s*.105,0,0])
  b.add('hardware',new T.CylinderGeometry(.021,.021,.028,10).rotateZ(Math.PI/2),0x373d42,2,[s*.108,0,0])
  for(let i=0;i<4;i++){
   const a=i*Math.PI/2
   b.add('hardware',new T.CylinderGeometry(.006,.006,.009,6).rotateZ(Math.PI/2),silver,3,[s*.122,.032*Math.cos(a),.032*Math.sin(a)])
  }
 }
 wheelGeometry=b.finish().get('hardware')
 return wheelGeometry
}
function mudguard(){
 if(guardGeometry)return guardGeometry
 const b=builder(),ink=0x1b2026
 b.add('hardware',new T.CylinderGeometry(.281,.281,.235,24,1,true,-1.12,2.24).rotateZ(Math.PI/2).rotateX(-Math.PI/2),ink)
 for(const x of [-.1175,.1175]){
  const pts=[]
  for(let i=0;i<=12;i++){const a=-1.12+i*2.24/12;pts.push([x,.281*Math.cos(a),.281*Math.sin(a)])}
  b.tube('hardware',pts,.009,ink,1,16,5)
 }
 b.rod('hardware',[-.12,.02,0],[-.12,.24,0],.006,0x69747e)
 guardGeometry=b.finish().get('hardware')
 return guardGeometry
}
function steering(){
 if(steeringGeometry)return steeringGeometry
 const b=builder()
 b.add('hardware',new T.TorusGeometry(.177,.018,7,28),0x171b20,0)
 for(const a of [.25,Math.PI-.25,Math.PI*1.5])b.rod('hardware',[0,0,0],[.16*Math.cos(a),.16*Math.sin(a),0],.013,0x929ba3,3,6)
 b.block('hardware',[0,0,.003],[.085,.064,.026],0x242a31)
 b.block('hardware',[0,0,.018],[.031,.022,.006],0xb6bec6,3)
 steeringGeometry=b.finish().get('hardware')
 return steeringGeometry
}
function chassis(kind){
 if(cache.has(kind))return cache.get(kind)
 const b=builder(),{add,block,rod,tube,prism,decal}=b,duo=kind==='GR-D',rear=duo?-1.42:-.8,engine=duo?-1.72:-.98
 const ink=0x1b2026,steel=0x69747e,alloy=0xbac2c8
 block('hardware',[0,.14,(1.1+rear)/2],[.72,.045,1.28-rear],ink)
 for(const s of [-1,1]){
  tube('frame',[[s*.37,.2,engine],[s*.4,.2,-.45],[s*.4,.2,.7],[s*.32,.21,1.25]],.025)
  tube('frame',[[s*.38,.47,engine],[s*.43,.43,rear+.25],[s*.43,.41,.27],[s*.4,.4,.81],[s*.29,.26,1.3],[0,.24,1.37]],.027)
  rod('frame',[s*.39,.21,engine],[s*.38,.47,engine],.024)
  // Broad satin side guards sit outside the hips, below the side rails.
  const side=[[s*.445,.19,.25],[s*.445,.18,-.53],[s*.445,.44,-.51],[s*.445,.36,.18]]
  prism('hardware',s>0?side:side.reverse(),[-s*.014,0,0],0x8e989e,2)
  block('hardware',[s*.47,.16,(rear+.1)/2],[.13,.055,.7-rear],ink)
  for(const z of [-.43,.13])block('hardware',[s*.456,.3,z],[.014,.018,.018],alloy,3)
 }
 for(const z of [rear,.78])rod('hardware',[-.53,.245,z],[.53,.245,z],.024,steel)
 // Low, rounded bumper loops have broad plastic impact faces and open centres.
 for(const [z,direction,width] of [[1.51,-1,.61],[engine-.31,1,.59]]){
  tube('hardware',[[-width+.12,.14,z+direction*.28],[-width,.14,z+direction*.2],[-width,.14,z+direction*.045],[-width+.07,.14,z],[0,.14,z],[width-.07,.14,z],[width,.14,z+direction*.045],[width,.14,z+direction*.2],[width-.12,.14,z+direction*.28]],.048,ink,1,36,8)
  block('hardware',[0,.14,z],[width*1.7,.14,.065],ink)
  for(const s of [-1,1]){
   block('hardware',[s*(width-.045),.16,z+direction*.16],[.115,.17,.22],ink)
   rod('hardware',[s*.28,.17,z],[s*.28,.17,z+direction*.25],.025,steel)
  }
 }
 function seat(z,raise=0){
  block('hardware',[0,.252+raise,z],[.44,.065,.43],0x252a30,0)
  block('hardware',[0,.265+raise,z+.05],[.35,.05,.29],0x30353b,0,[-.06,0,0])
  // The reclined back and stowed harness remain behind the driver's torso.
  block('hardware',[0,.635+raise,z-.36],[.43,.69,.065],ink,1,[-.17,0,0])
  block('hardware',[0,.65+raise,z-.315],[.33,.52,.028],0x30363e,0,[-.17,0,0])
  block('hardware',[0,.99+raise,z-.423],[.29,.16,.075],ink,0,[-.12,0,0])
  for(const s of [-1,1]){
   tube('hardware',[[s*.24,.31+raise,z+.19],[s*.265,.39+raise,z-.02],[s*.26,.51+raise,z-.23],[s*.24,.88+raise,z-.39]],.038,ink,0,16)
   block('hardware',[s*.19,.67+raise,z-.298],[.044,.48,.012],0x11151b,0,[-.17,0,s*.035])
   block('hardware',[s*.205,.3+raise,z+.015],[.045,.012,.29],0x101419,0)
   block('hardware',[s*.19,.48+raise,z-.254],[.052,.035,.014],steel,3)
   block('hardware',[s*.205,.312+raise,z+.11],[.052,.014,.035],steel,3)
  }
 }
 seat(-.15)
 if(duo)seat(-1.02,.18)
 const hoopZ=duo?-1.56:-.65,hoopY=duo?1.37:1.28
 tube('frame',[[-.32,.36,hoopZ+.07],[-.3,.93,hoopZ],[-.26,hoopY-.1,hoopZ],[-.15,hoopY,hoopZ],[.15,hoopY,hoopZ],[.26,hoopY-.1,hoopZ],[.3,.93,hoopZ],[.32,.36,hoopZ+.07]],.039,0xffffff,1,36,8)
 if(!duo)tube('hardware',[[-.244,.97,hoopZ-.002],[-.21,1.16,hoopZ-.002],[0,1.218,hoopZ-.002],[.21,1.16,hoopZ-.002],[.244,.97,hoopZ-.002]],.047,ink,0,22,8)
 for(const s of [-1,1])rod('frame',[s*.3,.88,hoopZ],[s*.37,.4,engine-.05],.023)
 // Two tapered shells, not a full-width fairing: pedals and knees stay underneath.
 for(const s of [-1,1]){
  const points=[[s*.048,.35,1.28],[s*.24,.35,1.28],[s*.23,1.025,.63],[s*.047,1.025,.63]]
  prism('nose',s>0?points:points.reverse(),[0,-.045,-.025])
  rod('hardware',[s*.09,.32,1.27],[s*.09,.19,1.39],.025,ink)
  rod('hardware',[s*.16,.9,.65],[s*.3,.25,.91],.017,steel)
  // Printed along the upward-facing slope, with a separate rear number region.
  decal([s*.145,.691,.959],.135,.67,[-Math.atan2(.65,.675),0,0],[.5,1])
 }
 prism('hardware',[[-.037,.332,1.265],[.037,.332,1.265],[.037,1.007,.615],[-.037,1.007,.615]],[0,-.018,-.012],0x0b1016)
 for(const z of [.72,1.12]){
  const y=1.025-(z-.63)*.675/.65
  rod('hardware',[-.055,y-.025,z],[.055,y-.025,z],.014,ink)
 }
 rod('hardware',[0,.74,.36],[0,.59,.68],.019,steel)
 rod('hardware',[0,.59,.68],[0,.27,.98],.022,ink)
 // Double wishbones, track rods, and real helical springs, all below the cockpit.
 for(const s of [-1,1]){
  for(const y of [.19,.32])for(const z of [.53,1.02])rod('hardware',[s*.24,y,z],[s*.49,y+.015,.78],.012,steel,2,6)
  rod('hardware',[s*.12,.235,.98],[s*.5,.27,.83],.009,alloy,3,6)
  rod('hardware',[s*.48,.22,.78],[s*.48,.37,.78],.022,steel)
  const bottom=v([s*.43,.24,.76]),top=v([s*.28,.59,.71]),axis=top.clone().sub(bottom),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.clone().normalize())
  rod('hardware',bottom.toArray(),top.toArray(),.017,0x20252b)
  rod('hardware',bottom.clone().lerp(top,.65).toArray(),top.toArray(),.009,alloy,3)
  const points=[]
  for(let i=0;i<=56;i++){
   const a=i/56*Math.PI*14,p=new T.Vector3(.031*Math.cos(a),axis.length()*(.12+.7*i/56),.031*Math.sin(a)).applyQuaternion(q).add(bottom)
   points.push(p.toArray())
  }
  tube('hardware',points,.0065,alloy,3,56,5)
  tube('hardware',[[s*.4,.42,.22],[s*.37,.43,.48],[s*.42,.36,.68],[s*.49,.3,.8]],.005,0x0d1116,0,14,5)
  block('hardware',[s*.54,.45,rear],[.235,.035,.48],ink,1,[.06,0,0])
 }
 block('hardware',[0,.525,engine],[.62,.43,.37],ink)
 block('hardware',[0,.751,engine],[.66,.035,.4],0x303840)
 block('hardware',[0,.34,engine],[.65,.04,.4],steel,2)
 for(const s of [-1,1]){
  block('hardware',[s*.319,.53,engine],[.018,.29,.29],0x3d4750,2)
  for(let i=0;i<7;i++)block('hardware',[s*.333,.42+i*.032,engine],[.014,.009,.23],0x11171d)
  block('led',[s*.347,.55,engine+.13],[.009,.235,.016])
  block('hardware',[s*.24,.59,engine-.192],[.11,.13,.024],0x0c1015)
  block('brake',[s*.24,.59,engine-.208],[.082,.095,.016])
  for(const z of [engine-.13,engine+.13])block('hardware',[s*.24,.775,z],[.024,.009,.024],alloy,3)
  tube('hardware',[[s*.33,.63,engine+.14],[s*.36,.62,engine+.28],[s*.35,.25,engine+.32],[s*.25,.22,rear+.18]],.009,0x10151a,0,16,5)
 }
 block('hardware',[0,.53,engine-.202],[.36,.18,.018],0x0e141a)
 decal([0,.53,engine-.214],.35,.16,[0,Math.PI,0],[0,.5])
 rod('hardware',[.27,.77,engine],[.27,1.13,engine],.008,steel,2,6)
 block('hardware',[.27,1.15,engine],[.068,.047,.045],ink)
 add('hardware',new T.CylinderGeometry(.013,.013,.012,10).rotateX(Math.PI/2),0x5b7280,3,[.27,1.15,engine+.025])
 const result=b.finish()
 result.set('paint',merge([result.get('frame').clone(),result.get('nose').clone()]))
 cache.set(kind,result)
 return result
}
function lettering(number){
 const key=String(number)
 if(labels.has(key))return labels.get(key)
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=512
 const c=canvas.getContext('2d')
 c.clearRect(0,0,256,512);c.fillStyle='#f4f5f2';c.textAlign='center';c.textBaseline='middle'
 c.save();c.translate(128,128);c.rotate(-Math.PI/2);c.font='900 30px Arial';c.fillText('GRAVITY RACER',0,0,242);c.restore()
 c.fillStyle='#111820';c.fillRect(0,256,256,256)
 c.fillStyle='#26d7c3';c.font='bold 22px Arial';c.fillText('GRAVITY',128,300)
 c.fillStyle='#f4f5f2';c.font='900 104px Arial';c.fillText(key,128,389,238)
 c.fillStyle='#94a2ad';c.font='18px Arial';c.fillText('R A C E R',128,465)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2
 const material=new T.MeshStandardMaterial({map,roughness:.68,metalness:.08,transparent:false,alphaTest:.35})
 labels.set(key,material)
 return material
}
export function gravityKart(kind,number='912',tint){
 const g=new T.Group(),duo=kind==='GR-D',frame=tint??(duo?0xef681f:0xe62630),nose=tint??(duo?0x1767cf:kind==='GR-X'?0x222831:0xe62630)
 // Lamps are deliberately per kart; paint, textures and immutable geometry are shared.
 const brake=new T.MeshStandardMaterial({color:0x941c20,emissive:0x510408,emissiveIntensity:.35,roughness:.3})
 const materials={frame:paint(frame),nose:paint(nose),paint:paint(frame),hardware,led,brake,label:lettering(number)}
 g.name=kind
 for(const [key,geometry] of chassis(kind)){
  if(frame===nose?key==='frame'||key==='nose':key==='paint')continue
  const mesh=new T.Mesh(geometry,materials[key]);mesh.name=key;mesh.castShadow=true;mesh.receiveShadow=true;g.add(mesh)
 }
 const front=[],spin=[]
 for(const z of [.78,duo?-1.42:-.8])for(const s of [-1,1]){
  const pivot=new T.Group();pivot.position.set(s*.545,radius,z);pivot.name=z===.78?'front steering':'rear axle';g.add(pivot)
  const wheel=new T.Mesh(rollingGeometry(),hardware);wheel.name='tyre and rim';wheel.castShadow=true;pivot.add(wheel);spin.push(wheel)
  if(z===.78){
   const guard=new T.Mesh(mudguard(),hardware);guard.name='front mudguard';guard.scale.x=s;guard.castShadow=true;pivot.add(guard);front.push(pivot)
  }
 }
 const wheel=new T.Mesh(steering(),hardware);wheel.name='steering wheel';wheel.position.set(0,.74,.36);wheel.rotation.x=-.45;wheel.castShadow=true;g.add(wheel)
 Object.assign(g.userData,{wheel,front,spin,radius,brake})
 return g
}
