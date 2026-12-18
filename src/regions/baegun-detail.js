import * as T from '../../node_modules/three/build/three.module.js'

// Seeded grain keeps the gravel, weathered stone and soil stable between visits.
export function surfaces(group,random){
 function texture(base,contrast,repeat){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=512
  const ctx=canvas.getContext('2d')
  ctx.fillStyle=base;ctx.fillRect(0,0,512,512)
  for(let n=0;n<65000;n++){
   const r=1+random()**5*5
   ctx.fillStyle=random()<.5?'#241808':'#fffbea'
   ctx.globalAlpha=random()*contrast
   ctx.fillRect(512*random(),512*random(),r,r*.75)
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.set(...repeat)
  return map
 }
 function ground(x,y,z,w,d,map){
  const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshLambertMaterial({map}))
  m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;group.add(m)
 }
 ground(2240,44.025,-727,76,61,texture('#b9aa94',.64,[24,20]))
 const soil=texture('#aa8763',.49,[5,5])
 const summit=new T.Mesh(new T.CircleGeometry(1,60),new T.MeshLambertMaterial({map:soil}))
 summit.rotation.x=-Math.PI/2;summit.scale.set(21,19,1);summit.position.set(1400,255.005,-397);group.add(summit)
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=128
 const ctx=canvas.getContext('2d'),grad=ctx.createRadialGradient(64,64,1,64,64,64)
 grad.addColorStop(0,'#170f08a0');grad.addColorStop(.52,'#190f0760');grad.addColorStop(1,'#0000')
 ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
 const shade=new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false})
 const plane=new T.PlaneGeometry(1,1)
 function shadow(x,y,z,w,d){
  const m=new T.Mesh(plane,shade)
  m.rotation.x=-Math.PI/2;m.scale.set(w,d,1);m.position.set(x,y,z);group.add(m)
 }
 const slab=new T.Shape()
 slab.moveTo(-.61,0);slab.lineTo(-.56,1.52)
 slab.bezierCurveTo(-.5,2.78,.32,2.91,.44,2.05)
 slab.lineTo(.51,1.17);slab.lineTo(.69,0);slab.closePath()
 const rock=new T.Mesh(new T.ExtrudeGeometry(slab,{depth:.65,bevelThickness:.09,bevelSize:.065,bevelSegments:4}),
  new T.MeshLambertMaterial({map:texture('#606570',.42,[1,.56])}))
 rock.position.set(1400,255.28,-400.35);group.add(rock)
 const face=document.createElement('canvas')
 face.width=256;face.height=1024
 const ink=face.getContext('2d')
 ink.textAlign='center';ink.font='bold 174px serif'
 ink.shadowColor='#16191d';ink.shadowOffsetX=5;ink.shadowOffsetY=6
 ink.fillStyle='#fff9e8'
 Array.from('백운산').forEach((c,i)=>ink.fillText(c,128,188+i*268))
 ink.font='bold 69px serif';ink.fillText('255 m',128,924)
 const letters=new T.Mesh(plane,new T.MeshBasicMaterial({map:new T.CanvasTexture(face),transparent:true}))
 letters.scale.set(.6,2.21,1);letters.position.set(1400,256.57,-399.6);group.add(letters)
 shadow(1400,255.025,-400,4,3)
 return {shadow,asphalt:texture('#7b7976',.37,[1,1]),earth:texture('#b59771',.47,[1,1]),duff:texture('#c4b795',.72,[400,288])}
}

// Sweep each face from the flared eave to the ridge, with alternating tile ribs.
export function tiledRoof(group,x,y,z,w,d){
 const points=[],indices=[],colors=[]
 const shade=new T.Color()
 for(let side=0;side<4;side++){
  const sign=side<2?1:-1,front=side%2===0
  const n=Math.ceil((front?w:d)*4)*2,base=points.length/3
  for(let j=0;j<=12;j++)for(let i=0;i<=n;i++){
   const t=j/12,u=i*2/n-1,r=1-t
   const a=(w-d+(d+3)*r)*.5,b=(d+3)*r*.5
   const h=4+1.05*t+1.43*t*t+.79*u**6*(.22+.78*r)+(i%2?.052:0)
   points.push(x+sign*a*(front?u:1),y+h,z+sign*b*(front?1:u))
   colors.push(...shade.set(i%2?0x59606a:0x272f38).toArray())
   const k=base+j*(n+1)+i
   if(i&&j)indices.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(indices);geo.computeVertexNormals()
 group.add(new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})))
}
