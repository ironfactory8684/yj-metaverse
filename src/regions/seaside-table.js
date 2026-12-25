import * as T from 'three'
import {avatar} from '../player/avatar.js'

// Playable world's waterfront, with a close camera for the food inserts.
export function seasideTable(scene){
 const V=T.Vector3,stage=new T.Group()
 scene.add(stage)
 const fill=new T.PointLight(0xffe0bd,1.45,2.8)
 fill.position.set(.32,1.68,.86);stage.add(fill)
 const diner=avatar(scene,0),items=[],sticks=[],steam=[]
 const timber=0x965833,ivory=0xffefce,steel=0x354453
 let current,food,noodles,cup,pastry
 function add(geo,color,x,y,z,parent=stage){
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.65}))
  mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh)
  items.push(mesh)
  return mesh
 }
 const box=(x,y,z,w,h,d,c)=>add(new T.BoxGeometry(w,h,d),c,x,y,z)
 const disc=(x,y,z,r,h,c,r2=r)=>add(new T.CylinderGeometry(r,r2,h,48),c,x,y,z)
 function oval(x,y,z,w,h,d,c){
  const m=add(new T.SphereGeometry(1,24,14),c,x,y,z);m.scale.set(w,h,d);return m
 }
 function curve(points,r,c){
  return add(new T.TubeGeometry(new T.CatmullRomCurve3(points),28,r,7,false),c,0,0,0)
 }
 let seed
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 // Shell surface grows from the hinge, with fluting and a scalloped edge.
 function shell(x,y,z,a,r,open,clam=false){
  const pos=[],cols=[],idx=[]
  const n=36,steps=12
  for(let j=0;j<=steps;j++)for(let i=0;i<=n;i++){
   const u=j/steps,v=i/n-.5,angle=v*(clam?2.74:2.15)
   const ridge=Math.cos(v*Math.PI*(clam?46:28))
   const radius=u*r*(1.64-.98*v*v+.034*ridge)
   const X=radius*Math.sin(angle)*.82,Z=radius*Math.cos(angle)-r*.67
   const Y=r*(.28*(2*u-1)**2+.48*v*v+.028*ridge*u)
   pos.push(X,Y,Z)
   const edge=u>.91
   const c=new T.Color(edge?(clam?0x503e2f:0xaf7255):clam?0xc1b3a3:0xffead2)
   c.multiplyScalar(.91+.07*ridge+.04*Math.sin(u*22))
   cols.push(...c.toArray())
   const k=pos.length/3-1
   if(i&&j)idx.push(k-n-2,k-1,k,k-n-2,k,k-n-1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(cols,3))
  g.setIndex(idx);g.computeVertexNormals()
  const m=add(g,0xffffff,x,y,z)
  m.material.vertexColors=true;m.material.side=T.DoubleSide;m.material.roughness=.32
  m.rotation.set(open,a,0,'YXZ')
 }
 function scallop(x,y,z,k){
  const a=k*.91
  shell(x,y,z,a,.052+rand()*.005,.05)
  oval(x,y+.009,z,.036,.008,.033,0xcd782a).material.roughness=.21
  oval(x,y+.014,z,.022,.012,.02,0xf7c38a)
  for(let j=0;j<23;j++){
   const t=j*2.4,r=Math.sqrt(rand())*.029
   const c=[0xe6be79,0xffe2a6,0xffedb8,0xc26e25,0xfff2d6,0x518633,0xc93412][j%7]
   const topping=oval(x+r*Math.cos(t),y+.026-r*.25,z+r*Math.sin(t),j%7<3?.012:.005,.003,.004,c)
   topping.rotation.y=t;topping.material.roughness=.32
  }
 }
 function shrimp(x,z,b){
  const path=[]
  for(let j=0;j<10;j++){
   const t=b+j*.24,X=x+.037*Math.cos(t),Z=z+.037*Math.sin(t)
   path.push(new V(X,.921,Z))
   const segment=oval(X,.922,Z,.014-j*.0006,.012-j*.00045,.012,j%2?0xffab73:0xf07738)
   segment.rotation.y=-t
   if(!j){
    oval(X,.93,Z,.003,.003,.003,0x211711)
    for(const s of [-1,1])curve([new V(X,.93,Z),new V(X+.022,.931,Z+s*.01),new V(X+.04,.913,Z+s*.038)],.0008,0xcc5928)
   }
  }
  const tail=path.at(-1)
  for(const s of [-1,1])oval(tail.x-.006,.928,tail.z+s*.005,.014,.003,.006,0xe66022).rotation.y=s*.52
 }
 function build(id){
  current=id;seed=418
  for(let k=-6;k<=6;k++)box(k*.112,.707,.57,.11,.047,.78,k%2?timber:0x9e603c)
  for(let k=-80;k<=80;k++)box(k*.0088,.731,.57,.0009,.0006,.75,k%3?0x834326:0xb6794b)
  box(0,.41,0,.47,.05,.43,timber)
  box(0,.73,-.21,.47,.6,.055,timber)
  if(id===10||id===13){
   if(id===13){
    // Projecting bay facing the ferry landing.
    box(0,-.085,.32,5,.17,2.86,timber)
    box(0,2.69,.32,5,.14,2.86,ivory)
    for(const d of [-1,1]){
     box(d*2.43,1.3,.32,.14,2.6,2.86,0x715443)
     box(d*1.05,1.3,1.57,.055,2.6,.09,steel)
     box(d*1.9,.68,1.43,.93,.06,.48,timber)
     disc(d*1.9,.84,1.35,.1,.28,ivory,.071)
     for(let i=-3;i<=3;i++)oval(d*1.9+i*.022,1.04,1.35,.035,.147,.04,0x577343).rotation.z=-i*.33
    }
    box(0,1.25,-.95,4.86,2.65,.12,0x885e43)
    for(let i=-18;i<=18;i++)box(i*.13,1.25,-.86,.106,2.65,.065,i%3?0xbd9568:0xac815a)
    for(const y of [.92,1.54]){
     box(2.25,y,.15,.33,.055,1.56,timber)
     for(let j=-2;j<3;j++)disc(2.22,y+.13,.16+j*.24,.088,.19,j%2?ivory:0x5a7472,.072)
    }
    box(0,.61,1.57,4.86,.06,.12,steel)
    box(0,.26,1.57,4.86,.52,.1,0x967456)
   }
   cup=new T.Group();pastry=new T.Group();stage.add(cup,pastry)
   disc(-.125,.744,.39,.108,.015,ivory)
   const mug=add(new T.LatheGeometry([[0,0],[.045,0],[.058,.015],[.069,.107],[.068,.112],[.064,.112],[.063,.106],[.055,.021],[0,.015]].map(p=>new T.Vector2(...p)),48),ivory,0,0,0,cup)
   mug.material.roughness=.23
   const handle=add(new T.TorusGeometry(.037,.009,10,32),ivory,-.067,.055,0,cup)
   handle.scale.x=.87
   add(new T.CylinderGeometry(.062,.062,.002,48),0x693820,0,.097,0,cup)
   for(let j=0;j<6;j++){
    const foam=add(new T.TorusGeometry(.039-.005*j,.002,6,36),0xf9d6a3,0,.099,.003*j,cup)
    foam.rotation.x=Math.PI/2;foam.scale.y=.62
   }
   disc(.102,.743,.43,.13,.022,ivory)
   for(let j=-6;j<=6;j++){
    const piece=oval(.016*j,0,.0014*j*j,.024,.039-.004*Math.abs(j),.055-.005*Math.abs(j),j%2?0xb35315:0xe18527)
    piece.rotation.y=j*.18
    pastry.add(piece)
    for(let n=-1;n<=1;n++){
     const crust=oval(.016*j+n*.003,.031-.0035*Math.abs(j),.0014*j*j,.002,.008,.03-.002*Math.abs(j),n?0xbd6515:0xffbe57)
     crust.rotation.y=j*.18;pastry.add(crust)
    }
   }
   box(0,-.07,.4,5,.14,3.1,timber)
   for(const x of [-1.4,1.4])box(x,.53,1.72,.085,1.06,.085,timber)
   for(const y of [.55,.98])box(0,y,1.72,5,.054,.056,timber)
   return
  }
  if(id===12){
   box(0,-.08,0,9,.15,7,timber)
   for(let i=-10;i<=10;i++)box(i*.43,-.014,0,.425,.025,7,i%2?0xbb926f:0xb58c69)
   box(0,3,0,9,.1,7,ivory)
   box(0,1.45,-2.4,9,3,.12,ivory)
   box(0,.5,-2.31,9,1,.1,timber)
   for(let i=-8;i<=8;i++)box(i*.5,.52,-2.23,.035,1.04,.08,0x60381e)
   for(const x of [-3,0,3]){
    disc(x,2.67,.36,.015,.7,steel)
    disc(x,2.26,.36,.29,.27,0xab4224,.1)
    disc(x,2.125,.36,.23,.02,ivory).material.emissive.setHex(0xffbb63)
    for(const s of [-1,1]){
     box(x+s*.59,.34,.56,.067,.68,.56,0x482e23)
     box(x+s*.17,.208,0,.041,.42,.36,timber)
    }
    if(x===0)continue
    box(x,.704,.56,1.45,.06,.82,timber)
    box(x,.41,0,.5,.06,.44,timber)
    box(x,.71,-.21,.5,.62,.05,timber)
    disc(x,.79,.63,.15,.117,ivory,.085)
    disc(x+.43,.837,.63,.061,.2,steel)
   }
   for(const s of [-1,1]){
    box(4.4*s,.47,0,.14,.94,7,timber)
    for(let j=-3;j<=3;j++)box(4.4*s,1.9,j,.13,2.15,.07,steel)
    for(let j=0;j<3;j++){
     box(s*(1+j*.65),1.84,-2.3,.52,.96,.05,0x6e321e)
     const plaque=box(s*(1+j*.65),1.84,-2.26,.45,.88,.04,0xffffff)
     const canvas=document.createElement('canvas')
     canvas.width=192;canvas.height=384
     const ctx=canvas.getContext('2d')
     ctx.fillStyle='#f7e4bf';ctx.fillRect(0,0,192,384)
     ctx.textAlign='center';ctx.font='bold 56px sans-serif'
     ctx.fillStyle='#492d22'
     const name=(s<0?['해물칼국수','해물파전','보리밥']:['왕만두','바지락탕','새우구이'])[j]
     Array.from(name).forEach((ch,n)=>ctx.fillText(ch,96,208+(n-(name.length-1)/2)*65))
     plaque.material.map=new T.CanvasTexture(canvas)
     plaque.material.map.colorSpace=T.SRGBColorSpace
    }
   }
  }
  if(id===11){
   disc(0,.756,.45,.211,.051,steel)
   for(let j=0;j<46;j++){
    const r=.026*Math.sqrt(j),a=j*2.399
    const coal=add(new T.DodecahedronGeometry(.029),j%3?0x341e19:0x5b4132,r*Math.cos(a),.764,.45+r*Math.sin(a))
    coal.material.emissive.setHex(j%4?0x771a02:0xff5003)
    coal.scale.y=.8
   }
   for(let j=-17;j<=17;j++){
    const len=Math.sqrt(.04-(j*.0116)**2)*2
    box(j*.0116,.791,.45,.0027,.003,len,0x84736c)
    box(0,.789,.45+j*.0116,len,.003,.0027,0x84736c)
   }
   for(let j=0;j<6;j++)scallop(.134*Math.cos(j*.91),.801,.45+.134*Math.sin(j*.91),j)
   scallop(0,.801,.45,1)
   disc(.069,.816,.34,.048,.049,0xb3b4b9,.039)
   disc(.069,.842,.34,.044,.002,0xb0300d)
   for(let k=0;k<12;k++)oval(.069+.033*Math.cos(k*2),.844,.34+.03*Math.sin(k*4),.006,.002,.004,k%2?0xded487:0x509328)
  }else{
   const bowl=add(new T.LatheGeometry([[0,0],[.084,0],[.096,.024],[.14,.061],[.17,.117],[.181,.161],[.183,.167],[.177,.17],[.17,.151],[.16,.108],[.131,.066],[0,.038]].map(([x,y])=>new T.Vector2(x,y)),72),0xe7e2d7,0,.733,.446)
   bowl.material.roughness=.26
   const broth=disc(0,.889,.446,.171,.005,0xe1cd9d)
   broth.material.roughness=.19
   for(let j=0;j<22;j++){
    const path=[]
    for(let k=0;k<=26;k++){
     const a=k*.245+j*.44,r=.019+.0054*j+.018*Math.sin(a*4+j)
     path.push(new V(r*Math.cos(a),.893+.006*Math.sin(a*5+j),.446+r*Math.sin(a)))
    }
    curve(path,.0042,0xffe9bc).scale.y=1
   }
   for(let j=0;j<12;j++){
    const a=j*2.4,r=.11+.035*rand(),x=r*Math.cos(a),z=.446+r*Math.sin(a)
    shell(x,.899,z,a,.026,.05,true)
    shell(x-.018*Math.sin(a),.911,z-.018*Math.cos(a),a,.025,-1.14,true)
    oval(x,.906,z,.016,.009,.013,0xe2b06b)
   }
   shrimp(.065,.506,1.2);shrimp(-.083,.406,2.8)
   for(let j=0;j<56;j++){
    const a=j*2.398,r=.12*Math.sqrt(rand())
    const x=r*Math.cos(a),z=.446+r*Math.sin(a)
    if(j%3===0){
     const onion=add(new T.TorusGeometry(.008,.0023,5,14),j%2?0x83a532:0x457c22,x,.914,z)
     onion.rotation.set(1.45,rand(),a);onion.scale.x=.62
    }else oval(x,.91,z,.015,.002,.003,j%4?0x40732a:0xed6e2c).rotation.y=j
   }
   noodles=Array.from({length:5},()=>Array.from({length:10},()=>disc(0,0,0,.003,1,0xffe0a6)))
  }
  for(const x of [-.31,.31]){
   disc(x,.76,.5,.085,.055,ivory,.057)
   for(let j=0;j<13;j++)box(x+.048*Math.sin(j),.79+.009*Math.cos(j),.5+.04*Math.cos(4*j),.031,.018,.02,x<0?0xc74617:0x4a902f).rotation.y=j
  }
  for(let j=0;j<2;j++)sticks.push(disc(0,0,0,.0027,1,0x392514))
  food=oval(0,0,0,.017,.012,.014,id===11?0xf0b774:0xfbe0a2)
  for(let j=0;j<14;j++){
   const mist=oval(0,0,0,1,1,1,0xfff2e0)
   mist.material.transparent=true;mist.material.depthWrite=false;mist.castShadow=false;steam.push(mist)
  }
 }
 return (id,t,cam,origin,dt,action)=>{
  stage.visible=!!id
  if(!id){diner(origin,0,0,'walk',0,false);return}
  if(id!==current){
   cup?.removeFromParent();pastry?.removeFromParent()
   items.splice(0).forEach(m=>{m.removeFromParent();m.geometry.dispose();m.material.map?.dispose();m.material.dispose()})
   sticks.length=steam.length=0;noodles=null
   build(id)
  }
  stage.position.copy(origin);stage.position.y=id===10?3.7:origin.y;fill.visible=true
  stage.rotation.y=id===13?Math.PI-.136:id===10?-2.47:2.06
  const world=(x,y,z)=>stage.localToWorld(new V(x,y,z))
  if(id===10||id===13){
   const smooth=T.MathUtils.smoothstep
   const eating=action==='bread',drinking=action==='coffee'
   const grip=smooth(t,0,.16)-smooth(t,.86,1)
   const lift=smooth(t,.16,.46)-smooth(t,.66,.88)
   const sip=smooth(t,.45,.54)-smooth(t,.6,.69)
   const touch=smooth(t,.32,.46)-smooth(t,.65,.77)
   const cupRest=new V(-.125,.752,.39),breadRest=new V(.102,.792,.43)
   const cupLip=new V(0,.111,-.066),breadEdge=new V(.082,.002,.022)
   cup.rotation.x=drinking?-.54*sip:0
   const bite=eating?smooth(t,.53,.62):0
   for(let i=0;i<pastry.children.length;i++){
    const fragment=pastry.children[i]
    if(i>=44)fragment.visible=bite<.65
   }
   pastry.rotation.set(0,eating?.88*lift:0,eating?.46*lift:0)
   cup.position.copy(cupRest);pastry.position.copy(breadRest)
   const item=eating?pastry:cup
   const edge=(eating?breadEdge:cupLip).clone().applyQuaternion(item.quaternion)
   const target=new V(0,1.137,.148).sub(edge)
   item.position.lerp(target,lift)
   item.position.y+=.05*Math.sin(Math.PI*lift)
   const hold=(eating?new V(-.091,-.031,-.019):new V(-.143,.051,-.018)).applyQuaternion(item.quaternion)
   const hand=new V(-.23,.78,.24).lerp(item.position.clone().add(hold),grip)
   const chew=eating?smooth(t,.6,.68)*(1-smooth(t,.94,1))*(.5+.5*Math.cos(t*58)):0
   const open=eating?smooth(t,.34,.47)-smooth(t,.53,.61)+.23*chew:.24*touch
   const nod=(grip-lift)*.6+(eating?.47*touch+.1*chew:-.74*sip)
   diner(world(0,0,0),Math.PI/2-stage.rotation.y,0,'walk',dt,true,{seat:1,bite:hand,pinch:grip,nod,open})
   if(diner.lips&&touch>0){
    const lips=stage.worldToLocal(diner.lips()).sub(edge)
    lips.z+=.006
    item.position.lerp(lips,touch)
   }
   const overview=!action
   if(overview){
    if(diner.root)diner.root.visible=false
    cam.position.copy(world(-.038,1.155,-.315))
    cam.lookAt(world(.08,.726,1.65))
   }else{
    const drift=eating?.17:-.06
    cam.position.copy(world(-1.03,1.19+.035*lift,.52+drift+.14*t))
    cam.lookAt(world(0,1.045,.137))
   }
   return
  }
  const smooth=T.MathUtils.smoothstep
  if(id===12&&t<0){
   const u=1+t*4.5/2.5
   const approach=smooth(u,0,.78),sit=smooth(u,.74,1)
   const yaw=Math.PI/2-stage.rotation.y
   diner(world(-1.84*(1-approach),0,0),yaw-Math.PI/2*(1-smooth(u,.56,.81)),u<.74?1.09:0,'walk',dt,true,{seat:sit,resting:true})
   for(const stick of sticks)stick.visible=false
   for(const mist of steam)mist.visible=false
   food.visible=false
   cam.position.copy(world(-1.6+2.43*u,1.54,3.23-.88*u))
   cam.lookAt(world(-1.19*(1-approach),1.13-.17*sit,.13))
   return
  }
  if(id===12){
   for(const stick of sticks)stick.visible=true
   for(const mist of steam)mist.visible=true
   food.visible=true
  }
  const lift=smooth(t,.12,.61),withdraw=smooth(t,.73,.97)
  const pinch=smooth(t,.055,.15)-smooth(t,.65,.73)
  const open=smooth(t,.46,.60)-smooth(t,.643,.74)
  const chew=smooth(t,.735,.775)*(1-smooth(t,.94,1))*(.5+.5*Math.cos(55*t))
  const nod=.45*(1-lift)+.72*smooth(t,.36,.61)-.53*withdraw+.1*chew
  const start=new V(0,id===11?.831:.916,.446)
  const tip=start.clone().lerp(new V(0,1.151,.14),lift)
  tip.y+=.048*Math.sin(lift*Math.PI)+.027*(1-smooth(t,0,.1))
  const hand=tip.clone().add(new V(-.194,.066-.122*lift,-.078+.166*lift))
  hand.addScaledVector(new V(-.023,-.158,.108),withdraw)
  diner(world(0,0,0),Math.PI/2-stage.rotation.y,0,'walk',dt,true,{seat:1,bite:hand,pinch,nod,open:open+.21*chew})
  if(!diner.bones){cam.position.copy(world(.37,1.23,1.12));cam.lookAt(world(0,.94,.33));return}
  const mouth=stage.worldToLocal(diner.lips()).add(new V(0,0,.009))
  tip.lerp(mouth,smooth(t,.34,.607))
  tip.addScaledVector(new V(-.062,-.164,.181),withdraw)
  const joint=name=>stage.worldToLocal(diner.bones['RightHand'+name].getWorldPosition(new V()))
  const anchor=joint('Thumb3').lerp(joint('Index2'),.62)
  const up=new V(0,1,0)
  function segment(m,a,b){
   m.position.lerpVectors(a,b,.5)
   m.scale.y=Math.max(.0001,a.distanceTo(b))
   m.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize())
  }
  for(const [j,stick] of sticks.entries()){
   const side=j?1:-1
   const grip=anchor.clone().lerp(joint(j?'Index2':'Middle2'),.34)
   grip.y+=side*.005
   const end=tip.clone();end.z+=side*(.003+.007*pinch+.013*(1-pinch)*(1-lift))
   const axis=grip.clone().sub(end).normalize()
   segment(stick,end,end.clone().addScaledVector(axis,.235))
  }
  food.position.copy(start).lerp(tip,smooth(t,.09,.14))
  food.scale.set(.014,.01,.012).multiplyScalar(1-smooth(t,.606,.697))
  food.visible=id===11&&t<.7
  noodles?.forEach((line,j)=>{
   const pull=smooth(t,.435,.68)
   const bottom=start.clone().lerp(mouth,pull)
   bottom.z+=.087*Math.sin(Math.PI*pull)
   bottom.x+=(j-2)*.012*(1-pull)
   let prev=bottom
   for(const [k,m] of line.entries()){
    const u=(k+1)/line.length
    const next=bottom.clone().lerp(tip,u)
    next.x+=((j-2)*.004*u+.006*Math.sin(u*8+j+t*9)*Math.sin(Math.PI*u))*(1-pull)
    next.y-=.038*Math.sin(Math.PI*u)*(1-pull)
    next.z+=.061*Math.sin(Math.PI*u)*(1-pull)
    m.visible=t>.11&&t<.713
    if(m.visible)segment(m,prev,next)
    prev=next
   }
  })
  steam.forEach((m,j)=>{
   const v=(t*2+j/14)%1
   m.position.set(Math.cos(j*13)*.095+v*.032,start.y+.22*v,.45+.07*Math.sin(j))
   m.scale.setScalar(.013+v*.04);m.material.opacity=.088*(1-v)
  })
  const wide=1-smooth(t,0,.44)
  cam.position.copy(world(.43+.055*t,1.28+.077*wide,1.076-.18*wide))
  cam.lookAt(world(0,.972+.093*lift-.055*wide,.29))
 }
}
