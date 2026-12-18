import * as T from '../../node_modules/three/build/three.module.js'
import {elevation,hikes,terrainGrid} from './baegun-layout.js'

export function mountainside(group,duff){
 const {cols,rows,step,north}=terrainGrid,w=(cols-1)*step,d=(rows-1)*step
 const land=new T.PlaneGeometry(w,d,cols-1,rows-1).rotateX(-Math.PI/2).translate(w/2,0,north+d/2)
 const rock=new T.Color(0x867969)
 const pos=land.attributes.position,colors=[],color=new T.Color(),contours=[]
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i),h=elevation(x,z)
  pos.setY(i,h-(h<.2?.16:.045))
  const slope=Math.hypot(elevation(x+5,z)-elevation(x-5,z),elevation(x,z+5)-elevation(x,z-5))/10
  const mottling=.024*Math.sin(x*.052+z*.031)+.016*Math.cos(z*.122-x*.17)
  color.setHSL(.244-.033*h/255,.34,.294+mottling+.037*h/255)
  color.lerp(rock,Math.max(0,Math.min(.82,(slope-.38)*2.25)))
  colors.push(color.r,color.g,color.b)
 }
 // Intersect the actual terrain triangles for 25 m contours on the in-game map.
 const indices=land.index.array
 for(let i=0;i<indices.length;i+=3){
  const a=indices[i],b=indices[i+1],c=indices[i+2]
  const low=Math.min(pos.getY(a),pos.getY(b),pos.getY(c)),high=Math.max(pos.getY(a),pos.getY(b),pos.getY(c))
  const level=Math.max(25,Math.ceil(low/25)*25)
  if(level>high||level>250)continue
  const points=[]
  for(const [u,v] of [[a,b],[b,c],[c,a]]){
   const y=pos.getY(u),h=pos.getY(v)
   if((y<level)===(h<level))continue
   const t=(level-y)/(h-y)
   points.push([pos.getX(u)+(pos.getX(v)-pos.getX(u))*t,pos.getZ(u)+(pos.getZ(v)-pos.getZ(u))*t])
  }
  if(points.length===2)contours.push(points)
 }
 land.setAttribute('color',new T.Float32BufferAttribute(colors,3));land.computeVertexNormals()
 group.add(new T.Mesh(land,new T.MeshLambertMaterial({vertexColors:true,map:duff})))
 return contours
}

export function footpaths(group,box,sign,earth,asphalt){
 const verts=[],uv=[],indices=[],paved=[],colors=[],clear=new Set()
 const cell=(x,z)=>Math.floor(x/4)*1000+Math.floor(z/4)
 for(const [name,path] of hikes){
  const samples=[]
  for(let i=1;i<path.length;i++){
   const [x,z]=path[i-1],[u,v]=path[i],n=Math.ceil(Math.hypot(u-x,v-z)/.84)
   for(let j=0;j<n;j++)samples.push([x+(u-x)*j/n,z+(v-z)*j/n])
  }
  samples.push(path.at(-1))
  let distance=0,next=14
  samples.forEach(([x,z],i)=>{
   const [a,b]=samples[Math.max(0,i-3)],[c,d]=samples[Math.min(samples.length-1,i+3)]
   const yaw=Math.atan2(d-b,c-a),dx=Math.cos(yaw),dz=Math.sin(yaw)
   if(name==='백운사'&&x>1605)return
   const road=name==='용궁사'&&x>=2257
   const y=elevation(x,z),width=road?2.23+.13*Math.cos(i*.13):(name==='용궁사'&&x>2170?1.72:1.22)+.13*Math.sin(i*.082)
   if(i)distance+=Math.hypot(x-samples[i-1][0],z-samples[i-1][1])
   const start=verts.length/3
   for(let j=0;j<=4;j++){
    const s=width*(road?[-1,-.77,0,.77,1][j]:j/2-1),u=x-s*dz,v=z+s*dx
    const lift=Math.abs(u-1280)<5&&v> -333&&v< -325.6?-.024:.074
    verts.push(u,elevation(u,v)+lift,v);uv.push(j/4,distance/3.4)
    const k=start+j
    const lane=road&&j>0&&j<4
    const edge=Math.min(1,Math.max(0,(x-2257)/5))
    const shade=lane?(x<2290?.50:.94)*(j===2?1:.86):1
    if(lane)colors.push(shade*edge+2.1*(1-edge),shade*edge+1.7*(1-edge),shade*edge+1.42*(1-edge))
    else colors.push(1,1,1)
    if(i&&j)(road&&(j===2||j===3)?paved:indices).push(k-6,k-5,k-1,k-1,k-5,k)
   }
   const id=cell(x,z)
   for(let m=-1;m<=1;m++)for(let k=-1;k<=1;k++)clear.add(id+1000*m+k)
   if(road||y<1||Math.hypot(x-2240,z+730)<51||Math.hypot(x-1400,z+400)<39) return
   const grade=Math.abs(elevation(c,d)-elevation(a,b))/Math.hypot(c-a,d-b)
   if(distance>=next){
    const u=x-(width+.43)*dz,v=z+(width+.43)*dx,h=elevation(u,v)
    box(0x69472d,u,h+.43,v,.15,1.09,.15,-yaw)
    box(0xf2bd54,u,h+.86,v,.16,.11,.16,-yaw)
    next=distance+(grade>.29?5:24)
   }
   if(i>0&&grade>.29&&i%2===0)box(0x866043,x,y+.09,z,.17,.16,width*1.72,-yaw)
  })
 }
 const strip=new T.BufferGeometry()
 strip.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 strip.setAttribute('position',new T.Float32BufferAttribute(verts,3));strip.setIndex(indices.concat(paved));strip.computeVertexNormals()
 strip.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 strip.addGroup(0,indices.length,0)
 strip.addGroup(indices.length,paved.length,1)
 const pathMesh=new T.Mesh(strip,[earth,asphalt].map(map=>new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})))
 pathMesh.receiveShadow=true
 group.add(pathMesh)
 for(const [x,z,text] of [[463,-978,'운서동  ·  하늘고'],[1334,-359,'← 전망대   정상 →'],[1375,18,'정상  ·  영종중 방면'],[1307,269,'← 운서초   남쪽 숲길'],[2083,-843,'정상  ·  운남동'],[2206,-694,'← 백운산   용궁사 →']]){
  const y=elevation(x,z)
  box(0x60412a,x,y+1,z,.17,2.2,.17)
  box(0x60412a,x,y+1.9,z,3.83,.71,.17)
  for(const s of [-1,1])sign(s>0?text:text.replace(/[←→]/g,''),x,y+1.9,z+s*.1,3.73,.63,s>0?0:Math.PI)
 }
 return (x,z)=>clear.has(cell(x,z))
}
