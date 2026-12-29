import {departures,islands,crossing,local} from './departure.js'
import {sites} from './gateways.js'
import * as T from '../../node_modules/three/build/three.module.js'
export const raised=e=>e.bridge&&e.name.includes('터미널고가도로')
export const heightAt=(e,s)=>(e.a.level||0)+((e.b.level||0)-(e.a.level||0))*s/e.length
export function gradeAirport(edges){
 const deck=edges.filter(raised),queue=[]
 for(const e of deck){
  e.width=e.reverse.width=9.2
  for(const v of [e.a,e.b]){
   if(v.level!==undefined)continue
   v.level=v.links.filter(raised).length===1?0:9
   if(!v.level)queue.push(v)
  }
 }
 // Grade each approach by distance along the road, including shared ramps.
 for(const v of queue)for(const e of v.links){
  if(raised(e)&&e.b.level>v.level+.042*e.length){
   e.b.level=v.level+.042*e.length;queue.push(e.b)
  }
 }
 // Ease out of the slope at the pavement and at the upper deck.
 for(const v of new Set(deck.flatMap(e=>[e.a,e.b]))){
  const f=v.level/9
  v.level=9*f*f*(3-2*f)
 }
 // Keep the whole merge apron level, including the outer edge of angled ramps.
 const branches=deck.flatMap(e=>[e.a,e.b])
 const distance=new Map(branches.map(v=>[v,0]))
 for(const v of branches)for(const e of v.links){
  if(raised(e)||v.level===0)continue
  const d=distance.get(v)+e.length
  if(d>=(distance.get(e.b)??Infinity))continue
  const level=9-.065*Math.max(0,d-17)
  if(level<=0)continue
  distance.set(e.b,d)
  e.b.level=level
  branches.push(e.b)
 }
}
const above=e=>e.a.level||e.b.level
const main=e=>e.name.includes('터미널고가도로')
const {sin,cos}=Math

// At a bend both spans share the intersection of their offset lines.
export function section(e){
 const other=e.a.links.find(l=>l!==e&&main(l)===main(e)&&cos(l.angle-e.angle)<-.55)
 const x=-sin(e.angle),z=cos(e.angle)
 if(!other)return [x,z]
 const scale=1-cos(other.angle-e.angle)
 return [(x+sin(other.angle))/scale,(z-cos(other.angle))/scale]
}
function insideRoad(p,e,pad){
 const x=p[0]-e.a.x,z=p[2]-e.a.z
 const s=Math.max(0,Math.min(e.length,x*cos(e.angle)+z*sin(e.angle)))
 return Math.hypot(x-s*cos(e.angle),z-s*sin(e.angle))<e.width/2+pad
}
// Distance from each curb to the circular terminal facade in its local frame.
function frontage(v,site){
 const dx=v.x-site.X,dz=v.z-site.Z,r=site.key==='t1'?430:980
 const x=dx*cos(site.a)-dz*sin(site.a),z=dx*sin(site.a)+dz*cos(site.a)
 const d=r-Math.hypot(x,r-z)
 if(Math.abs(x)>(r===430?222:182)||d<19||d>37||v.level!==9)return 0
 return d
}
export function bridges(scene,edges,car){
 const platforms=departures(edges)

 const deck=edges.filter(above),pieces=[],o=new T.Object3D(),xyz=[],colors=[]
 const nearby=edges.filter(e=>!above(e)&&(e.a.x< -3200&&e.a.x> -6600&&e.a.z>1500&&e.a.z<5500||Math.hypot(e.a.x-2144,e.a.z+2448)<420))
 function quad(a,b,c,d,color){
  const rgb=new T.Color(color)
  for(const pt of [a,b,c,a,c,d]){
   xyz.push(...pt);colors.push(rgb.r,rgb.g,rgb.b)
  }
 }
 islands(platforms,quad,scene,car)
 // Accumulate chainage across graph nodes so markings and supports never restart at a seam.
 const distances=new Map()
 function trace(e){
  let s=0
  while(e&&!distances.has(e)){
   distances.set(e,s);s+=e.length
   e=e.b.links.find(l=>!l.wrong&&above(l)&&main(l)===main(e)&&l!==e.reverse&&!distances.has(l))
  }
 }
 for(const e of deck)if(!e.a.level)trace(e)
 for(const e of deck)if(!distances.has(e))trace(e)
 const supports=[]
 for(const e of deck){
  const l=e.length,w=e.width/2,start=distances.get(e)
  const [ax,az]=section(e),[bx,bz]=section(e.reverse)
  function pt(s,r,y){
   const f=s/l,g=1-f
   return [g*(e.a.x+r*ax)+f*(e.b.x-r*bx),heightAt(e,s)+y,g*(e.a.z+r*az)+f*(e.b.z-r*bz)]
  }
  function strip(r,h,R,H,color,a=0,b=l){
   quad(pt(a,r,h),pt(b,r,h),pt(b,R,H),pt(a,R,H),color)
  }
  function post(s,r,y,x,h,z,c){
   o.position.fromArray(pt(s,r,y));o.rotation.y=-e.angle;o.scale.set(x,h,z);o.updateMatrix()
   pieces.push([o.matrix.clone(),new T.Color(c)])
  }
  function repeat(interval,offset,fn){
   for(let s=(offset-start%interval+interval)%interval;s<l-1e-6;s+=interval)fn(s)
  }
  const site=sites[e.name.includes('제1')?0:1]
  const da=frontage(e.a,site),db=frontage(e.b,site)
  const curb=main(e)&&da&&db
  if(curb){
   // The terminal slab ends at 16 m. Join it to the exact curb at each end.
   quad(pt(0,w,.16),pt(l,w,.16),pt(l,db-15.5,.16),pt(0,da-15.5,.16),0xbdbdb9)
   quad(pt(0,w,-.86),pt(l,w,-.86),pt(l,db-15.5,-.86),pt(0,da-15.5,-.86),0xafaead)
   strip(w,0,w,.16,0xe3e2d9)
   strip(w-.26,.018,w-.1,.018,0xfab524)
   repeat(3,1,s=>{
    const [x,,z]=pt(s,w,0)
    if(!crossing(local(site,x,z)[0]))post(s,w+.85,.58,.23,.85,.23,0x59616a)
   })
  }
  const span=w+.26
  const top=main(e)?0:-.004
  strip(span,top,-span,top,0x414651)
  strip(-span,-1.1,span,-1.1,0xa6a49e)
  for(const side of [-1,1]){
   const r=w*side
   strip(side*span,0,side*span,-.35,0xc6c5ba)
   strip(side*span,-.35,side*(w-.45),-1.1,0x969999)
   if(curb&&side===1||e.platform==="inside"&&side===-1||e.platform==="taxi"&&side===1)continue
   const joins=deck.filter(lane=>main(lane)!==main(e)&&Math.hypot(lane.a.x-e.a.x,lane.a.z-e.a.z)<l+lane.length+15)
   const open=s=>joins.some(lane=>insideRoad(pt(s,r,0),lane,1.6))
   const n=joins.length?Math.ceil(l/.5):1
   for(let i=0;i<n;i++){
    const a=i*l/n,b=(i+1)*l/n
    if(open(a)||open(b))continue
    strip(r-.18,0,r-.18,.44,0xbdbcb4,a,b)
    strip(r+.18,0,r+.18,.44,0xbdbcb4,a,b)
    strip(r-.18,.44,r+.18,.44,0xe4e2da,a,b)
    for(const h of [.72,1.01])strip(r,h,r,h+.085,0xc1cbd0,a,b)
    strip(r-side*.48,.014,r-side*.62,.014,side<0?0xf7ba39:0xf9f7ec,a,b)
   }
   repeat(3,1,s=>{if(!open(s))post(s,r,.76,.085,.66,.085,0x92999d)})
   if(side===1&&(main(e)||e.stationRamp))repeat(34,17,s=>{
    if(open(s)||open(Math.min(l,s+2))||open(Math.max(0,s-2)))return
    post(s,r,4.4,.13,8.8,.13,0x939da7)
    post(s,r-1,8.8,.21,.14,2.1,0xe7eff0)
   })
  }
  if(e.stationRamp)for(const side of [-1,1]){
   const r=side*w*.61
   strip(r,-1.08,r,-1.95,0x617d70)
   strip(r-.28,-1.96,r+.28,-1.96,0x496154)
  }
  if(main(e))for(let s=-(start%8);s<l;s+=8){
   if(s+3>0)strip(-.075,.018,.075,.018,0xf7f6ef,Math.max(s,0),Math.min(l,s+3))
  }
  repeat(28,14,s=>{
   const h=heightAt(e,s),p=pt(s,0,0)
   if(e.stationRamp&&Math.abs(p[0]-2162)<17&&Math.abs(p[2]+2412)<21)return
   if(h<2||nearby.some(road=>insideRoad(p,road,1.25))||supports.some(q=>Math.hypot(p[0]-q[0],p[2]-q[2])<14))return
   supports.push(p)
   post(s,0,-h/2-.6,1.55,h-.6,1.6,0xaaa9a4)
   post(s,0,-1.42,2,.8,w*1.62,0xc8c5bc)
  })
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geometry.computeVertexNormals()
 const road=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}))
 const batch=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),pieces.length)
 pieces.forEach(([m,c],i)=>{batch.setMatrixAt(i,m);batch.setColorAt(i,c)})
 for(const mesh of [road,batch]){mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)}
 return platforms
}
