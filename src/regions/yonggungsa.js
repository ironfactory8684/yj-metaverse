import {buildBaegunsa} from './baegunsa.js'
import * as T from '../../node_modules/three/build/three.module.js'
import {halls,zelkovas,hermitageHalls} from './baegun-layout.js'
import {templeGarden} from './yonggungsa-garden.js'

// Based on the courtyard, belfry and upper terrace photographs published by
// Yeongjong-gu (trspt_sn=110) and Incheon Tour (ITD21122714413216128).
// All surfaces and geometry are generated locally. Dimensions are illustrative.
const red=0x742c25,green=0x20574a,blue=0x317569,gold=0xd4a251,tile=0x33333c,stone=0xb2a99a
export function buildYonggungsa(parent,shadow){
 const group=new T.Group(),batches=new Map(),o=new T.Object3D()
 parent.add(group)
 let seed=885
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const cube=new T.BoxGeometry(),post=new T.CylinderGeometry(.5,.5,1,16),orb=new T.SphereGeometry(.5,14,10)
 const stoneShapes=Array.from({length:7},()=>{
  const g=new T.BoxGeometry(1,1,1,3,3,3),p=g.attributes.position
  const phase=rand()*9
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   const f=1-.076*Math.max(0,Math.abs(x)+Math.abs(y)+Math.abs(z)-.89)+.035*Math.sin(x*8+y*5+z*13+phase)
   p.setXYZ(i,x*f,y*f,z*f)
  }
  g.computeVertexNormals();return g
 })
 const solid=new T.MeshStandardMaterial({roughness:.84})
 function texture(w,h,paint){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
  const c=canvas.getContext('2d');paint(c,w,h)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return map
 }
 let transform
 function item(g,c,mat){
  if(!batches.has(mat))batches.set(mat,new Map())
  const batch=batches.get(mat)
  if(!batch.has(g))batch.set(g,[])
  o.updateMatrix();if(transform)o.matrix.premultiply(transform);batch.get(g).push([o.matrix.clone(),new T.Color(c)])
 }
 function box(c,x,y,z,w,h,d,ry=0,rz=0,rx=0,g=cube,mat=solid){
  o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz,'YXZ');item(g,c,mat)
 }
 const column=(c,x,y,z,w,h)=>box(c,x,y,z,w,h,w,0,0,0,post)
 const ball=(c,x,y,z,w,h,d)=>box(c,x,y,z,w,h,d,0,0,0,orb)
 const axis=new T.Vector3(0,1,0),taper=new T.CylinderGeometry(.33,.5,1,10)
 function rod(c,a,b,w,g=post,mat=solid){
  const v=new T.Vector3(...b).sub(new T.Vector3(...a))
  o.position.set(...a).addScaledVector(v,.5)
  o.scale.set(w,v.length(),w);o.quaternion.setFromUnitVectors(axis,v.normalize());item(g,c,mat)
 }
 const plane=new T.PlaneGeometry()
 function sheet(mat,x,y,z,w,h,angle=0){
  box(0xffffff,x,y,z,w,h,1,angle,0,0,plane,mat)
 }
 function pigment(base,grain,streak){
  return new T.MeshStandardMaterial({map:texture(256,256,c=>{
   c.fillStyle=base;c.fillRect(0,0,256,256)
   for(let i=0;i<grain;i++){
    c.fillStyle=i%2?'#24181033':'#fff3de3a'
    c.fillRect(rand()*256,rand()*256,rand()*3+.5,rand()*streak+1)
   }
  })})
 }
 const granite=pigment('#c3bbaf',18000,2),bark=pigment('#655043',4700,44)
 function block(x,y,z,w,h,d){
  box([0xe0dfd9,0xfffbee,0xf1f3f3,0xc4c6bf][Math.floor(rand()*4)],x,y,z,w,h,d,0,0,0,w<2.4?stoneShapes[Math.floor(rand()*7)]:cube,granite)
 }
 function flower(c,x,y,r){
  c.save();c.translate(x,y)
  for(let i=0;i<8;i++){
   c.rotate(Math.PI/4);c.fillStyle='#b53929';c.strokeStyle='#f6cb78';c.lineWidth=r*.064
   c.beginPath();c.ellipse(0,-r*.55,r*.185,r*.42,0,0,Math.PI*2);c.fill();c.stroke()
  }
  c.fillStyle='#f1bc46';c.beginPath();c.arc(0,0,.28*r,0,7);c.fill();c.restore()
 }
 const painted=new T.MeshLambertMaterial({map:texture(768,128,c=>{
  c.fillStyle='#194535';c.fillRect(0,0,768,128)
  for(const s of [-1,1]){
   for(const [i,color] of ['#cc5943','#192d32','#e6b367','#388c82'].entries()){
    c.fillStyle=color;c.fillRect(0,61+s*(60-i*5),768,5)
    c.strokeStyle=color;c.lineWidth=4;c.beginPath()
    for(let x=0;x<=768;x+=2)c.lineTo(x,64+s*(23+i*4+10*Math.cos(x*Math.PI/48)))
    c.stroke()
   }
  }
  for(let i=0;i<8;i++)flower(c,48+i*96,64,i%2?26:40)
 })})
 const lattice=new T.MeshLambertMaterial({map:texture(256,640,c=>{
  c.fillStyle='#b5bdab';c.fillRect(0,0,256,640)
  c.strokeStyle='#326149';c.lineWidth=8
  for(let x=-640;x<900;x+=49)for(const s of [-1,1]){
   c.beginPath();c.moveTo(x,0);c.lineTo(x+s*640,640);c.stroke()
  }
  for(let y=0;y<640;y+=49)for(let x=0;x<256;x+=49)flower(c,x,y,12)
  c.fillStyle='#315b4b';c.fillRect(0,525,256,115)
  for(let x=40;x<256;x+=85)flower(c,x,581,36)
 })})
 const blinds=new T.MeshLambertMaterial({map:texture(256,512,c=>{
  c.fillStyle='#846448';c.fillRect(0,0,256,512)
  for(let i=0;i<512;i+=4){c.fillStyle=i%8?'#35251f':'#c6a276';c.fillRect(0,i,256,1)}
  for(let i=12;i<256;i+=46){c.fillStyle='#372926';c.fillRect(i,0,2,512)}
 })})
 const slats=new T.MeshLambertMaterial({map:texture(256,640,c=>{
  c.fillStyle='#a7b5ac';c.fillRect(0,0,256,640)
  c.fillStyle='#1f574e'
  for(let x=0;x<256;x+=15)c.fillRect(x,0,6,640)
  for(const y of [0,33,220,247,460,505])c.fillRect(0,y,256,12)
  c.fillStyle='#2e5683';c.fillRect(0,520,256,120)
  for(const x of [48,128,208])flower(c,x,580,x===128?40:24)
 })})
 function plaque(name,x,y,z,w){
  const mat=new T.MeshBasicMaterial({map:texture(768,192,c=>{
   c.fillStyle='#201915';c.fillRect(0,0,768,192)
   c.strokeStyle='#957145';c.lineWidth=6;c.strokeRect(8,8,752,176)
   c.font='bold 122px serif';c.textAlign='center';c.fillStyle='#dfbf74'
   c.fillText(name,384,140,674)
  })})
  box(0x613725,x,y,z,w+.14,.92,.15);sheet(mat,x,y,z+.081,w,.81)
 }
 // Curved tiled surfaces with separate hip ridges or vertical timber gables.
 function roof(x,y,z,w,d,gable){
  const a=w/2+1.45,b=d/2+1.42,ridge=gable?a:Math.max(.42,a-b*.75)
  const height=Math.min(2.85,1.22+d*.18),curl=gable?.21:.89
  const verts=[],colors=[],idx=[],color=new T.Color()
  function point(side,u,t){
   const front=side%2===0,s=side<2?1:-1,A=a+(ridge-a)*t,B=b*(1-t)
   return [x+s*A*(front?u:1),y+height*(.47*t+.53*t*t)+curl*(front?u**6*(1-.63*t):u**6*(1-t)+.37*t),z+s*B*(front?1:u)]
  }
  for(let side=0;side<4;side++){
   if(gable&&side%2)continue
   const n=Math.ceil((side%2?b:a)*7)*2
   for(let j=0;j<=14;j++)for(let i=0;i<=n;i++){
    const p=point(side,2*i/n-1,j/14),k=verts.length/3
    p[1]+=i%2?.082:0
    verts.push(...p);colors.push(...color.set(i%2?0x444753:0x262a33).multiplyScalar(.83+rand()*.32).toArray())
    if(j&&i)idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
   }
   for(let i=0;i<=n;i+=2){
    const u=i*2/n-1,[X,Y,Z]=point(side,u,0),angle=side*Math.PI/2
    const dx=Math.sin(angle),dz=Math.cos(angle)
    rod(tile,[X-dx*.64,Y+.13,Z-dz*.64],[X+dx*.1,Y+.04,Z+dz*.1],.205)
    rod(green,[X-dx*1.65,Y-.61,Z-dz*1.65],[X,Y-.18,Z],.212)
    ball(i%4?0xc48b44:0x9a4430,X+dx*.04,Y-.17,Z+dz*.04,.144,.148,.14)
    box(red,X,Y-.045,Z,.36,.105,.16,angle)
    if(i%4===0)for(const [r,c] of [[.19,0x162b2a],[.145,0xa23726],[.078,0xe5b657]]){
     const l=.19-r
     rod(c,[X+dx*l,Y-.17,Z+dz*l],[X+dx*(l+.045),Y-.17,Z+dz*(l+.045)],r)
    }
   }
   if(side%2===0)for(const s of [-1,1]){
    for(let j=0;j<14;j++)rod(tile,point(side,s,j/14),point(side,s,(j+1)/14),.32)
   }
  }
  for(const s of [-1,1]){
   if(gable)for(let j=0;j<40;j++){
    const t=1-Math.abs((j+.5)/20-1),h=height*(.47*t+.53*t*t)
    box(red,x+s*(a-.4),y+h/2,z+(j-19.5)*b/20,.12,h+.1,b/20-.009)
   }
   for(let j=0;j<18;j++){
    const u=j/18,v=(j+1)/18
    rod(tile,[x+s*ridge*u,y+height+.13+curl*.37*u**6,z],[x+s*ridge*v,y+height+.13+curl*.37*v**6,z],.39)
   }
   ball(tile,x+s*ridge,y+height+.32+curl*.37,z,.38,.56,.38)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(idx);g.computeVertexNormals()
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
  mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)
 }
 function hall(x,z,w,d,name,hermitage=false){
  const smallHall=name==='대웅전',open=name==='지장전'

  const main=name==='대웅보전',bell=name==='범종각'||name==='종각',house=name==='요사채',upper=name==='관음전'||name==='삼성각'
  const base=hermitage?0:main?45.2:upper?46.24:44,front=z+d/2,n=bell?1:smallHall?4:w<10?3:5
  const y=base+(bell?.16:.38),h=main?4.63:bell?3.76:3.43,beam=y+h
  block(x,(base+y)/2,z,w+1,y-base,d+1)
  shadow(x,base+.042,z+1,w*1.68,d*1.84)
  if(!bell&&!open){
   box(0xdecfb2,x,y+h*.42,z,w,h*.84,d)
   box(red,x,y+1.46,front+.02,w,2.94,.12)
   for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5),leaves=smallHall&&i===2?4:main?3:2,span=(w/n-.39)/leaves
    for(let j=0;j<leaves;j++){
     const v=u+span*(j-(leaves-1)/2),dh=main?2.8:2.19
     box(green,v,y+dh/2+.08,front+.13,span-.014,dh,.1)
     sheet(smallHall?slats:house?blinds:lattice,v,y+dh/2+.08,front+.191,span-.126,dh-.15)
     ball(0x423528,v+.23,y+1.08,front+.208,.078,.078,.062)
    }
    sheet(painted,u,beam-1.19,front+.16,w/n-.24,.39)
   }
   for(const s of [-1,1]){
    for(let i=0;i<4;i++)column(red,x+s*w/2,y+h*.4,z-d/2+i*d/3,.34,h*.8)
    box(red,x+s*(w/2+.04),y+2.29,z,.09,1.43,d)
    for(let i=0;i<3;i++)for(let j=0;j<9;j++)ball(0x927359,x+s*w/2,y+.29+i*.43,z+(j-4)*d/10,.13,.27,.48)
   }
  }
  for(const s of [-1,1])for(let i=0;i<=n;i++){
   const u=x+w*(i/n-.5),v=z+s*d/2
   column(red,u,y+(h-.49)/2,v,.42,h-.49)
   column(stone,u,y+.12,v,.63,.26)
   for(const [j,c] of [blue,gold,red,green,blue].entries()){
    column(c,u,beam-1.1+j*.081,v,.46,.081)
    box(c,u,beam-1+j*.145,v,.68+j*.17,.142,.74+j*.31)
   }
   if(!bell&&!house&&s===1){
    box(0x30201d,u,y+1.47,v+.217,.291,2.23,.063)
    for(let k=0;k<9;k++)ball(gold,u,y+.54+k*.233,v+.257,.098,.13,.019)
   }
  }
  for(let j=0;j<5;j++)box([green,red,gold,green,inkColor][j],x,beam-.71+j*.14,z,w+.6+j*.29,.145,d+.61+j*.28)
  sheet(painted,x,beam-.64,front+.86,w+1.38,.51)
  for(let i=0;i<=n;i++){
   const u=x+w*(i/n-.5)
   for(let j=0;j<3;j++){
    const t=beam-1.24+.247*j
    box(green,u,t,front+.74,.57+.18*j,.22,.76+.18*j)
    sheet(painted,u,t,front+1.13+.09*j,.56+.18*j,.2)
    for(const s of [-1,1])rod(blue,[u+s*.11,t-.07,front+.75],[u+s*(.56+j*.11),t+.36,front+1.04],.13)
   }
  }
  for(const s of [-1,1])sheet(painted,x+s*(w/2+.91),beam-.62,z,d+1.46,.54,s*Math.PI/2)
  roof(x,beam,z,w,d,name==='관음전'||house||name==='용황각')
  if(name!=='종각')plaque(({대웅전:'殿 雄 大',지장전:'殿 藏 地',칠성각:'閣 星 七',요사채:'龍 宮 寺',범종각:'閣 鐘 梵',삼성각:'閣 聖 三',관음전:'殿 音 觀'})[name]||name,x,beam-.95,front+1.15,main?3.14:2.23)
 }
 const inkColor=0x232429
 for(const h of halls)hall(...h)
 hall(2256,-722,5,4,'범종각')
 templeGarden({setTransform:m=>{transform=m},group,box,ball,column,rod,block,shadow,rand,bark,taper,texture,sheet,zelkovas})
 for(const h of hermitageHalls)hall(...h,true)
 buildBaegunsa({group,box,ball,column,rod,texture,rand})
 for(const [mat,geometries] of batches)for(const [geo,items] of geometries){
  const mesh=new T.InstancedMesh(geo,mat,items.length)
  items.forEach(([matrix,c],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,c)})
  mesh.castShadow=geo!==plane||!!mat.alphaTest;mesh.receiveShadow=true
  group.add(mesh)
 }
}
