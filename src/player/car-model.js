import {finish} from '../environment/finishes.js'
import * as T from 'three'
import {cabin} from './vehicle-access.js'

// Builds the shared road car. `part` adds a coloured primitive to a group.
export function carFactory(scene,part){
let carIndex=0
function coachwork(parent,color,access,wagon){
 // Longitudinal sections of the body and greenhouse.
 function shell(rows,material,cut=false){
  if(access&&cut){
   for(const z of [-1.02,.30]){
    const k=rows.findIndex(r=>r[0]>z),a=rows[k-1],b=rows[k]
    rows.splice(k,0,a.map((v,i)=>T.MathUtils.lerp(v,b[i],(z-a[0])/(b[0]-a[0]))))
   }
  }
  const geometry=new T.BufferGeometry(),positions=[],indices=[],uv=[]
  rows.forEach(([z,bottom,top,w,crown],j)=>{
   const points=[[-w*.86,bottom],[-w,bottom+.12],[-w,top-.11],[-crown,top-.025],[0,top],[crown,top-.025],[w,top-.11],[w,bottom+.12],[w*.86,bottom]]
   let arc=0
   points.forEach(([x,y],i)=>{
    if(i)arc+=Math.hypot(x-points[i-1][0],y-points[i-1][1])
    positions.push(x,y,z)
    uv.push(arc,z)
   })
   if(j)for(let i=0;i<9;i++){
    if(access&&cut&&z> -1.019&&z<.301&&(i!==8||material!==paint))continue
    const a=(j-1)*9+i,b=(j-1)*9+(i+1)%9
    indices.push(a,a+9,b,b,a+9,b+9)
   }
  })
  const last=rows.length*9-9
  for(let i=1;i<8;i++)indices.push(0,i,i+1,last,last+i+1,last+i)
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setIndex(indices);geometry.computeVertexNormals()
  material.side=T.DoubleSide
  parent.add(new T.Mesh(geometry,material))
 }
 const paint=new T.MeshPhysicalMaterial({color,roughness:.43,metalness:0,clearcoat:1,
  ...finish('alloy',.055),clearcoatRoughness:.24,clearcoatRoughnessMap:finish('alloy',0).roughnessMap})
 shell([[-2.29,.28,.71,.91,.76],[-2.06,.22,.88,1.02,.77],[-1.4,.21,.99,1.06,.74],[-.7,.22,.97,1,.79],[.6,.22,.96,1,.81],[1.39,.22,1.02,1.09,.79],[2.09,.26,.98,1.05,.84],[2.3,.33,.91,.96,.79]],paint,true)
 if(wagon){
  shell([[-1.38,.84,1,.9,.76],[-.55,.83,1.68,.96,.79],[1.74,.83,1.7,.95,.8],[2.18,.83,1.16,.9,.79]],new T.MeshPhysicalMaterial({color:0x1f303b,roughness:.18,metalness:0}))
  shell([[-.62,1.54,1.69,.81,.72],[.14,1.62,1.78,.84,.74],[1.83,1.58,1.74,.84,.78]],paint)
  for(const d of [-1,1]){
   part(parent,d*.65,1.79,.65,.07,.065,2.19,0x454545)
   for(const z of [.31,1.47])part(parent,d*.886,1.31,z,.085,.67,.1,color)
  }
 }else{
 shell([[-1.27,.79,1.01,.89,.78],[-.47,.83,1.43,.9,.69],[.44,.83,1.46,.92,.72],[.86,.83,1.38,.92,.72],[1.66,.82,1.01,.88,.75]],new T.MeshPhysicalMaterial({color:0x152333,roughness:.13,metalness:0}),true)
 shell([[-.53,1.34,1.45,.72,.58],[.38,1.36,1.49,.76,.63],[.8,1.3,1.42,.73,.65]],paint)
 }
 parent.userData.paint=paint
 if(access)cabin(parent,paint)
}
return function car(color,access=false){
 const serial=carIndex++
 let o=new T.Group();scene.add(o)
 const p=(...args)=>part(o,...args)
 coachwork(o,color,access,!access&&serial%3===1)
 p(0,.69,2.304,1.86,.205,.04,0x111217)
 p(0,.32,2.291,1.86,.14,.09,0x181921)
 p(0,.925,2.21,1.92,.047,.225,0x181921)
 p(0,.71,2.331,1.72,.026,.024,0xff2331).material.emissive.set(0xff1222)
 const plate=document.createElement('canvas');plate.width=256;plate.height=64
 const c=plate.getContext('2d');c.fillStyle='white';c.fillRect(0,0,256,64)
 c.fillStyle='#172334';c.font='bold 45px sans-serif';c.fillText(access?'126가 0931':(101+serial%120)+'가 '+(1000+serial*73%9000),16,49)
 const number=p(0,.49,2.32,.58,.145,.019,0xf3f4ed)
 number.material.map=new T.CanvasTexture(plate)
 for(let s of [-1,1]){
 if(!access)p(s*1.04,1.09,-.71,.17,.085,.15,color,new T.SphereGeometry())
 for(const y of [.654,.76])p(s*.7,y,2.34,.366,.043,.024,0xfd1313).material.emissive.set(0xff1218)
 for(const x of [.67,.82]){
 const exhaust=new T.CylinderGeometry(.067,.067,.16,18);exhaust.rotateX(Math.PI/2)
 p(x*s,.318,2.31,1,1,1,0x333339,exhaust).material.setValues({...finish('alloy',.14),metalness:.92,roughness:.65})
 }
 p(s*.72,.72,-2.28,.51,.13,.04,0xfff1bc).material.emissive.set(0xffedb4)
 for(let t of [-1,1]){
 let wheel=new T.CylinderGeometry(.38,.38,.28,18);wheel.rotateZ(Math.PI/2)
 p(s*.96,.39,t*1.43,1,1,1,0x111118,wheel).material.setValues({...finish('rubber',.32),roughness:.96})
 p(s*.98,.39,t*1.43,1,.59,.59,0x777780,wheel).material.setValues({...finish('alloy',.12),metalness:.95,roughness:.48})
 }
 }
 const shadow=new T.Mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:0x15121a,transparent:true,opacity:.71}))
 o.add(shadow)
 shadow.rotation.x=-Math.PI/2;shadow.scale.set(1.16,2.45,1);shadow.position.y=.04
 return o
}
}
