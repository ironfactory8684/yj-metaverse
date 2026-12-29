import * as T from '../../node_modules/three/build/three.module.js'
import {doubleDeck,airportRoads} from './yeongjong-bridge.js'
import {skyBridge,skyMarkings} from './cheongna-bridge.js'
import {spans} from './incheon-span.js'
import {heightAt,section} from '../airport/airport-roads.js'
import {point} from '../map/graph.js'
import {bridgeKit} from './bridge-kit.js'
import {incheonBridge,approachWall} from './incheon-bridge.js'
import {tollRoads,tollPlaza,tollViews} from './toll-plaza.js'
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
 tollRoads(data)
 airportRoads(data)
}
function profile(c,x,z,lower){
 const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
 let ramp
 if(c.key==='incheon')ramp=Math.min((z-2374)/1350,(11960-x)/1380)
 else if(c.key==='yeongjong'){
  const base=smooth(Math.min((x-5760)/1360,(8655-x)/1120))*34
  return base+(lower?0:10*smooth(Math.min((x-5760)/660,(9410-x)/780)))
 }
 else ramp=Math.min((x-6515)/1550,(9554-x)/1030)
 const ic=c.key==='incheon',d=hypot(x-c.x,z-c.z)
 // Incheon Bridge crowns over the channel, then runs low across the tidal flats.
 const crest=ic?smooth((d-60)/3500):smooth((d-c.span*.54)/900)
 return smooth(ramp)*(c.top-(lower?10:0)-c.top*(ic?.78:.44)*crest)
}
export function seaBridges(scene,net){
 for(const c of crossings){
  const ic=c.key==='incheon',yj=c.key==='yeongjong',sky=c.key==='sky'
  const edges=net.edges.filter(e=>e.name===c.road&&e.bridge&&e.width>=7&&(ic?e.a.z>=2362&&e.a.x>=1230:yj?e.a.x>5400&&e.a.x<9500:e.a.x>=6490&&e.a.x<9700))
  for(const e of edges){
   e.crossing=e.reverse.crossing=c
   for(const v of [e.a,e.b])v.level=profile(c,v.x,v.z,yj&&e.width<10)
  }
  const group=new T.Group(),kit=bridgeKit(),{bar,quad,boxes,beams}=kit
  scene.add(group)
  const white=0xe9e9e3,gray=0x939ea7,steel=0x556779
  let offset=0
  if(!ic)for(const e of edges){
   const l=e.length,w=e.width/2,low=yj&&e.width<10
   const [ax,az]=section(e),[bx,bz]=section(e.reverse)
   function pos(s,y=0,r=0){
    const t=s/l
    return [(e.a.x+r*ax)*(1-t)+(e.b.x-r*bx)*t,heightAt(e,s)+y,(e.a.z+r*az)*(1-t)+(e.b.z-r*bz)*t]
   }
   function strip(a,y,b,h,color,i=0,j=l){quad(pos(i,y,a),pos(j,y,a),pos(j,h,b),pos(i,h,b),color)}
   const outer=w+(sky&&e.b.x>e.a.x?4.6:.45)
   const depth=yj&&!low?-.52:-2
   strip(outer,0,-w-.45,0,low?0x272e38:0x464d54)
   strip(-w-.45,depth,outer,depth,gray)
   for(const s of [-1,1]){
    const r=s<0?-w-.45:outer
    strip(r,0,r,depth,gray)
    strip(s*(w-.35),.022,s*(w-.52),.022,s<0&&!yj?0xffc12e:white)
    const edge=s*w
    strip(edge,0,edge,s<0&&!low?.88:.43,0xcaccc7)
    strip(edge,.43,edge+s*.24,.43,white)
    if(s>0){
     for(const h of [.57,.91])bar(pos(0,h,w),pos(l,h,w),.077,steel)
     for(let d=0;d<l;d+=4)bar(pos(d,.3,w),pos(d,.99,w),.07,gray)
    }
   }
   if(sky)skyMarkings({e,l,strip,pos,w,outer,kit})
   for(const r of !yj&&e.width>10?[-1.9,1.9]:[0])for(let d=-(offset%12);d<l;d+=12)
    if(d+5>0)strip(r-.085,.025,r+.085,.025,white,Math.max(0,d),Math.min(l,d+5))
   for(let d=(42-offset%42)%42;d<l;d+=42){
    const p=pos(d),h=p[1]
    if(!low){
     bar(pos(d,0,w),pos(d,10,w),.125,steel)
     bar(pos(d,10,w),pos(d,10.35,w-3),.11,steel)
     bar(pos(d,10.35,w-3),pos(d,10.35,w-4.3),.19,white)
    }
    if(h>5&&!low&&hypot(p[0]-c.x,p[2]-c.z)>c.span/2){
     const y=yj&&p[0]>6420&&p[0]<8590?-12:-2
     bar(pos(d,-h-4),pos(d,y),2.1,0xa2a6a4)
     bar(pos(d,y,-w),pos(d,y,w),1.26,gray,boxes)
    }
   }
   if(yj&&!low)for(let d=0;d<l;d+=1.35){
    kit.block(pos(d,1.23,-w),[.18,.76,.43],e.angle+.26,0x2a655e)
   }
   offset+=l
  }
  const road=dir=>net.nearest(c.x,c.z,e=>e.crossing===c&&e.width>10&&(e.b.x-e.a.x)*dir>0)
  const east=road(1),a=point(east),b=point(road(-1)),angle=east.e.angle
  const x=(a.x+b.x)/2,z=(a.z+b.z)/2
  const pos=(d,h,r)=>[x+d*cos(angle)-r*sin(angle),h,z+d*sin(angle)+r*cos(angle)]
  // Anchor each stay on its own curved carriageway instead of a straight tower axis.
  const lanes=net.edges.filter(e=>e.crossing===c&&e.width>10)
  function attachment(d,s,out=.12){
   const [px,,pz]=pos(d,0,s*11)
   const lane=net.nearest(px,pz,e=>(e.b.x-e.a.x)*s>0,lanes)
   const q=point(lane),r=lane.e.width/2+out
   return [q.x-r*sin(lane.e.angle),heightAt(lane.e,lane.s)+.3,q.z+r*cos(lane.e.angle)]
  }
  const side=21
  if(yj)for(const dir of [-1,1]){
   const d=dir*c.span/2,top=118
   for(const s of [-1,1]){
    const foot=s*side
    bar(pos(d,-4,foot),pos(d,c.top,foot),3.4,white,boxes)
    bar(pos(d,c.top,foot),pos(d,top,s*3.5),4,white,boxes)
   }
   const cap=5
   bar(pos(d,top-4,-cap),pos(d,top-4,cap),4.7,white,boxes)
   bar(pos(d,c.top-4,-side),pos(d,c.top-4,side),4,gray,boxes)
   bar(pos(d,top-16,-8),pos(d,top-16,8),2,white,boxes)
  }
  if(yj)for(const s of [-1,1]){
   let last
   for(let d=-275;d<=275;d+=5){
    const h=abs(d)<=150?8+62*(d/150)**2:70*(275-abs(d))/125
    const r=s*(side-(side-3.5)*h/74),p=pos(d,c.top+h,r)
    if(last)bar(last,p,.52,white)
    if(d%10===0)bar(pos(d,c.top-1,s*15),p,.13,gray)
    last=p
   }
  }
  if(sky)skyBridge({edges,c,group,kit,frame:{pos,attachment,angle}})
  if(yj)doubleDeck({edges,group,kit,c})
  if(ic){
   incheonBridge({kit,group,net,crossing:c,edges,frame:{pos,attachment,angle}})
   tollPlaza(group,net)
  }
  kit.finish(group)
  c.group=group
  const view=(d,h,r,target,name)=>{const p=pos(d,h,r),t=pos(target,c.top,0);return [...p,Math.atan2(t[2]-p[2],t[0]-p[0]),.045+(c.top-h)/hypot(target-d,r),name]}
  c.views=[null,view(-c.span*.52,c.top+76,c.span*.74,0,c.label+' 해상 전경'),view(-c.span*.7,10,120,-c.span*.5,'해수면에서 보기')]
  if(sky)c.views.push(...Object.values(c.skyViews))
  if(yj)c.views.push(...c.deckViews)
  if(ic)c.views.push(...tollViews,c.approachView)
 }
}

// This landward section needs the terrain grid, built after grading the bridge.
export function bridgeApproach(scene,net){
 const view=approachWall(scene,net,bridgeKit())
 if(view)crossings[0].views.push(view)
}
