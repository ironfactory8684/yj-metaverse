import * as T from '../../node_modules/three/build/three.module.js'
import {spans} from './incheon-span.js'
import {heightAt,section} from '../airport/airport-roads.js'
import {point} from '../map/graph.js'
const {hypot,abs,sin,cos}=Math
export const crossings=[
 {key:'incheon',label:'인천대교',road:'인천대교고속도로',x:5890,z:8460,top:78,span:800},
 {key:'yeongjong',label:'영종대교',road:'인천국제공항고속도로',x:7350,z:-6130,top:44,span:300},
 {key:'sky',label:'청라하늘대교',road:'청라하늘대로',x:8530,z:-2960,top:54,span:540}
]
export function seaRoads(data){
 data.roads=data.roads.filter(([n,,,,,p])=>!(n===crossings[0].road&&p.some(([x,z])=>x>5000&&z===8400)))
 spans.forEach((p,i)=>data.roads.push([crossings[0].road,'motorway',i>=3&&i<=7?7.9:11.4,1,1,p]))
 for(const r of data.roads){
  const [n,,w,,b,p]=r
  const id=crossings.findIndex(c=>n===c.road)
  if(!b||id<0||w<7)continue
  const [x,z]=p[0]
  if(!(id===0?z>=2362&&x>=1230:id===1?x>=5400&&x<9500:x>=6490&&x<9700))continue
  const path=[p[0]]
  for(let j=1;j<p.length;j++){
   const a=p[j-1],b=p[j],num=Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/24)
   for(let k=1;k<num;k++)path.push(a.map((v,i)=>v+(b[i]-v)*k/num))
   path.push(b)
  }
  r[5]=path
 }
}
function profile(c,x,z,lower){
 const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
 let ramp
 if(c.key==='incheon')ramp=Math.min((z-2374)/1350,(11960-x)/1380)
 else if(c.key==='yeongjong')ramp=Math.min((x-5760)/1350,((lower?8655:9410)-x)/1050)
 else ramp=Math.min((x-6515)/1550,(9554-x)/1030)
 const crest=smooth((hypot(x-c.x,z-c.z)-c.span*.54)/(c.key==='incheon'?2950:900))
 return smooth(ramp)*(c.top-(lower?10:0)-(c.top*.44)*crest)
}
export function seaBridges(scene,net){
 const anchor=new T.Object3D(),up=new T.Vector3(0,1,0)
 for(const c of crossings){
  const ic=c.key==='incheon',yj=c.key==='yeongjong',sky=c.key==='sky'
  const edges=net.edges.filter(e=>e.name===c.road&&e.bridge&&e.width>=7&&(ic?e.a.z>=2362&&e.a.x>=1230:yj?e.a.x>5400&&e.a.x<9500:e.a.x>=6490&&e.a.x<9700))
  for(const e of edges){
   e.crossing=e.reverse.crossing=c
   for(const v of [e.a,e.b])v.level=profile(c,v.x,v.z,yj&&e.width<10)
  }
  const group=new T.Group(),verts=[],col=[],beams=[],boxes=[]
  scene.add(group)
  const white=0xe9e9e3,gray=0x939ea7,steel=0x556779
  function bar(a,b,r,color,list=beams){
   const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A)
   anchor.position.copy(A).lerp(B,.5);anchor.scale.set(r,v.length(),r)
   anchor.quaternion.setFromUnitVectors(up,v.normalize());anchor.updateMatrix()
   list.push([anchor.matrix.clone(),new T.Color(color)])
  }
  function quad(a,b,d,f,t){
   const rgb=new T.Color(t)
   for(const p of [a,b,d,a,d,f]){verts.push(...p);col.push(rgb.r,rgb.g,rgb.b)}
  }
  let offset=0
  for(const e of edges){
   const l=e.length,w=e.width/2,low=yj&&e.width<10
   const [ax,az]=section(e),[bx,bz]=section(e.reverse)
   function pos(s,y=0,r=0){
    const t=s/l
    return [(e.a.x+r*ax)*(1-t)+(e.b.x-r*bx)*t,heightAt(e,s)+y,(e.a.z+r*az)*(1-t)+(e.b.z-r*bz)*t]
   }
   function strip(a,y,b,h,color,i=0,j=l){quad(pos(i,y,a),pos(j,y,a),pos(j,h,b),pos(i,h,b),color)}
   const outer=w+(sky&&e.b.x>e.a.x?4.6:.45)
   strip(outer,0,-w-.45,0,ic?0x918e85:0x464d54)
   strip(-w-.45,-2,outer,-2,gray)
   for(const s of [-1,1]){
    const r=s<0?-w-.45:outer
    strip(r,0,r,-2,gray)
    strip(s*(w-.35),.022,s*(w-.52),.022,s<0?0xffc12e:white)
    const edge=s*w
    strip(edge,0,edge,s<0?.88:.43,0xcaccc7)
    strip(edge,.43,edge+s*.24,.43,white)
    if(s>0){
     for(const h of [.57,.91])bar(pos(0,h,w),pos(l,h,w),.077,steel)
     for(let d=0;d<l;d+=4)bar(pos(d,.3,w),pos(d,.99,w),.07,gray)
    }
   }
   if(sky&&e.b.x>e.a.x){
    strip(w+.3,.06,outer,.06,0x93857c)
    for(const h of [.6,1.22,2.4])bar(pos(0,h,outer),pos(l,h,outer),.055,steel)
    for(let d=0;d<l;d+=3)bar(pos(d,0,outer),pos(d,2.4,outer),.056,steel)
   }
   for(const r of e.width>10?[-1.9,1.9]:[0])for(let d=-(offset%12);d<l;d+=12)
    if(d+5>0)strip(r-.085,.025,r+.085,.025,white,Math.max(0,d),Math.min(l,d+5))
   for(let d=(42-offset%42)%42;d<l;d+=42){
    const p=pos(d),h=p[1]
    if(!low){
     bar(pos(d,0,w),pos(d,10,w),.125,steel)
     bar(pos(d,10,w),pos(d,10.35,w-3),.11,steel)
     bar(pos(d,10.35,w-3),pos(d,10.35,w-4.3),.19,white)
    }
    if(h>5&&!low&&hypot(p[0]-c.x,p[2]-c.z)>c.span/2){
     const y=yj&&h>15?-13:-3
     bar(pos(d,-h-4),pos(d,y),2.1,0xa2a6a4)
     bar(pos(d,y,-w),pos(d,y,w),1.26,gray,boxes)
    }
   }
   if(yj&&!low&&heightAt(e,0)>24){
    const r=w+4.5
    bar(pos(0,-11,r),pos(l,-11,r),.49,steel)
    bar(pos(0,-1,r),pos(l/2,-11,r),.31,gray)
    bar(pos(l/2,-11,r),pos(l,-1,r),.31,gray)
    strip(w,-.1,r,-.1,gray)
   }
   offset+=l
  }
  const road=dir=>net.nearest(c.x,c.z,e=>e.crossing===c&&e.width>10&&(e.b.x-e.a.x)*dir>0)
  const east=road(1),a=point(east),b=point(road(-1)),angle=east.e.angle
  const x=(a.x+b.x)/2,z=(a.z+b.z)/2
  const pos=(d,h,r)=>[x+d*cos(angle)-r*sin(angle),h,z+d*sin(angle)+r*cos(angle)]
  // Anchor each stay on its own curved carriageway instead of a straight tower axis.
  const lanes=net.edges.filter(e=>e.crossing===c&&e.width>10)
  function attachment(d,s){
   const [px,,pz]=pos(d,0,s*11)
   const lane=net.nearest(px,pz,e=>(e.b.x-e.a.x)*s>0,lanes)
   const q=point(lane),r=lane.e.width/2+.12
   return [q.x-r*sin(lane.e.angle),heightAt(lane.e,lane.s)+.3,q.z+r*cos(lane.e.angle)]
  }
  const side=sky?20:ic?18:17
  for(const dir of [-1,1]){
   const d=dir*c.span/2,top=ic?238:sky?185:118
   for(const s of [-1,1]){
    const foot=s*side
    bar(pos(d,-4,foot),pos(d,c.top,foot),3.4,white,boxes)
    bar(pos(d,c.top,foot),pos(d,top,ic?s*2:foot),ic?5:4,white,boxes)
    if(!yj)for(let i=1;i<=22;i++)for(const sign of [-1,1]){
     const f=i/22,m=d+sign*f*(c.span/2-12)
     const end=attachment(m,s)
     bar(pos(d,c.top+22+f*(top-c.top-29),ic?foot*(1-f*.83):foot),end,.16,white)
    }
   }
   bar(pos(d,top-4,ic?-3:-side),pos(d,top-4,ic?3:side),4.7,white,boxes)
   bar(pos(d,c.top-4,-side),pos(d,c.top-4,side),4,gray,boxes)
   if(sky&&dir>0)bar(pos(d,top-6,0),pos(d,top,0),9,steel)
   if(yj)bar(pos(d,top-16,-side),pos(d,top-16,side),2,white,boxes)
  }
  if(yj)for(const s of [-1,1]){
   let last
   for(let d=-275;d<=275;d+=5){
    const h=abs(d)<=150?8+62*(d/150)**2:70*(275-abs(d))/125
    const p=pos(d,c.top+h,s*side)
    if(last)bar(last,p,.52,white)
    if(d%10===0)bar(pos(d,c.top-1,s*side),p,.13,gray)
    last=p
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.computeVertexNormals()
  const deck=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}));deck.receiveShadow=true;group.add(deck)
  for(const items of [beams,boxes]){
   const mesh=new T.InstancedMesh(items===boxes?new T.BoxGeometry():new T.CylinderGeometry(1,1,1,8),new T.MeshStandardMaterial(),items.length)
   items.forEach(([m,t],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,t)})
   group.add(mesh)
  }
  c.group=group
  const view=(d,h,r,target,name)=>{const p=pos(d,h,r),t=pos(target,c.top,0);return [...p,Math.atan2(t[2]-p[2],t[0]-p[0]),.045+(c.top-h)/hypot(target-d,r),name]}
  c.views=[null,view(-c.span*.52,c.top+76,c.span*.74,0,c.label+' 해상 전경'),view(-c.span*.7,10,120,-c.span*.5,'해수면에서 보기')]
 }
}
