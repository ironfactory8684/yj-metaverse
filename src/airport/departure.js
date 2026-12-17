import * as T from '../../node_modules/three/build/three.module.js'
import {sites} from './gateways.js'
const {sin,cos,abs}=Math
export function local(s,x,z){
 const dx=x-s.X,dz=z-s.Z
 return [dx*cos(s.a)-dz*sin(s.a),dx*sin(s.a)+dz*cos(s.a)]
}
export function world(s,u,v){
 return {x:s.X+u*cos(s.a)+v*sin(s.a),z:s.Z-u*sin(s.a)+v*cos(s.a)}
}
export const crossing=u=>abs(u-Math.round(u/60)*60)<3.4
// Intersect the two independent road polylines with the same terminal cross section.
export function departures(edges){
 return sites.slice(0,2).map((site,i)=>{
  const limit=i?160:202,r=i?980:430,inner=[],outer=[]
  for(const e of edges){
   if(!e.name.includes('제'+(i+1)+'터미널고가')||e.a.level!==9||e.b.level!==9)continue
   const [u,v]=local(site,e.a.x,e.a.z),[end,last]=local(site,e.b.x,e.b.z)
   if(u< -limit-14||u>limit+14||end>=u)continue
   const dist=r-Math.hypot(u,r-v)
   if(dist<18||dist>60)continue
   const row=dist<37?inner:outer
   row.push({u,v,end,last,e})
   if(Math.abs((u+end)/2)<limit+3)e.platform=row===inner?'inside':'taxi'
  }
  function at(row,u){
   const seg=row.find(t=>t.end<=u&&t.u>=u)
   if(!seg)return null
   const f=(u-seg.u)/(seg.end-seg.u)
   return {v:seg.v+f*(seg.last-seg.v),s:f*seg.e.length,e:seg.e}
  }
  function bounds(u){
   if(abs(u)>limit)return
   const a=at(inner,u),b=at(outer,u)
   if(!a||!b)return
   const half=t=>4.6*t.e.length/abs((t.e.b.x-t.e.a.x)*cos(site.a)-(t.e.b.z-t.e.a.z)*sin(site.a))
   const bay=Math.min(...[-105,-42,23,95].map(x=>abs(u-x)))
   const recess=Math.max(0,Math.min(2.9,6-bay))
   return {a,b,left:a.v+half(a),road:b.v-half(b),right:b.v-half(b)-recess,facade:r-Math.sqrt(r*r-u*u)}
  }
  function floor(x,z){
   const [u,v]=local(site,x,z),p=bounds(u)
   if(!p||v<p.facade+1.5||v>p.right-.3)return
   if(v>p.a.v-4.9&&v<p.left+.25)return crossing(u)?9.04:undefined
   return 9.16
  }
  return {site,limit,bounds,floor}
 })
}
export function islands(platforms,quad,scene,car){
 for(const {site,limit,bounds} of platforms){
  function point(u,v,h){
   const {x,z}=world(site,u,v)
   return [x,9+h,z]
  }
  function band(u,t,from,to,h,c){
   const p=bounds(u),q=bounds(t)
   if(p&&q)quad(point(u,from(p),h),point(u,to(p),h),point(t,to(q),h),point(t,from(q),h),c)
  }
  const left=p=>p.left-.32,right=p=>p.right+.32
  for(let u=-limit;u<limit;u++){
   const p=bounds(u),q=bounds(u+1)
   if(!p||!q)continue
   band(u,u+1,p=>p.right,p=>p.road,0,0x484e55)
   band(u,u+1,p=>p.right,p=>p.road,-1.06,0x9c9d99)
   band(u,u+1,left,right,.16,0xbabbb7)
   band(u,u+1,left,right,-1.06,0x9c9d99)
   for(const edge of [left,right]){
    const a=edge(p),b=edge(q)
    quad(point(u,a,.16),point(u,a,-1.06),point(u+1,b,-1.06),point(u+1,b,.16),0xd8d7d1)
   }
   band(u,u+1,p=>p.right-1.6,p=>p.right-1.22,.174,0xf1bb34)
   band(u,u+1,p=>p.right-.12,p=>p.right+.24,.18,0xffbf31)
   if(crossing(u+.5)){
    band(u,u+.52,p=>p.a.v-4.6,p=>p.left,.044,0xfdfbf3)
    band(u,u+1,p=>p.left,p=>p.left+.45,.18,0xf3ba30)
   }
   if(u%60===0)band(u-.22,u+.22,left,p=>p.right-1.25,.18,0xf3ba30)
   if(u===-limit||u+1===limit){
    const t=u<0?u:u+1,d=bounds(t)
    quad(point(t,left(d),.16),point(t,right(d),.16),point(t,right(d),-1.06),point(t,left(d),-1.06),0xa3a39e)
   }
  }
  if(!car)continue
  const group=new T.Group()
  group.position.set(site.X,9.16,site.Z);group.rotation.y=site.a;scene.add(group)
  const box=(x,y,z,w,h,d,color,parent=group)=>{
   const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color}))
   m.position.set(x,y,z);m.castShadow=true;parent.add(m)
  }
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=180
  const c=canvas.getContext('2d')
  c.fillStyle='#103558';c.fillRect(0,0,768,180);c.fillStyle='#ffc836';c.fillRect(0,0,214,180)
  c.font='bold 77px sans-serif';c.fillStyle='#152a40';c.fillText('TAXI',14,117)
  c.fillStyle='white';c.font='bold 60px sans-serif';c.fillText('택시 하차 전용',250,80)
  c.font='35px sans-serif';c.fillText('Drop-off   ·   Departures ↑',250,142)
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace
  const mat=new T.MeshBasicMaterial({map:texture})
  for(let x=-120;x<=120;x+=60){
   const z=bounds(x-9).right-2.6
   box(x-9,1.6,z,.14,3.2,.14,0x515c64)
   for(const side of [-1,1]){
    const sign=new T.Mesh(new T.PlaneGeometry(4.4,1.04),mat)
    sign.position.set(x-9,3.34,z+side*.12);sign.rotation.y=side===1?0:Math.PI;group.add(sign)
   }
   for(const d of [-5,5])box(x+d,.43,bounds(x+d).left+.55,.21,.86,.21,0x4e5d6a)
  }
  if(car)for(const u of [-105,-42,23,95]){
   const p=bounds(u),taxi=car(u>0?0xf6a52a:0xe8e7e4)
   group.add(taxi);taxi.position.set(u,-.16,p.right+1.65)
   taxi.rotation.y=-p.b.e.angle-Math.PI/2-site.a
   box(0,1.6,0,.76,.23,.33,0xffc523,taxi)
  }
 }
}
