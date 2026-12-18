import {habitats,deerAt,scareDeer} from './deer-motion.js'
export {habitats}
import * as T from '../../node_modules/three/build/three.module.js'
import {coastPoint} from './coast-trail.js'
const {sin,cos,PI,hypot}=Math
const oval=new T.SphereGeometry(1,12,8),limb=new T.CylinderGeometry(.86,.57,1,8)
const palette=new Map()
function group(parent,x,y,z){
 const o=new T.Group()
 o.position.set(x,y,z);parent.add(o);return o
}
function shape(parent,x,y,z,w,h,d,color,geometry=oval){
 if(!palette.has(color))palette.set(color,new T.MeshStandardMaterial({color,roughness:.92}))
 const o=new T.Mesh(geometry,palette.get(color))
 o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=true;parent.add(o);return o
}
function model(root,seed){
 const coat=seed%2?0x95613b:0xaa7547,dark=0x583a2a,cream=0xecd3ab
 const animal=group(root,0,0,0),body=group(animal,0,.535,0)
 shape(body,0,0,0,.395,.178,.141,coat)
 shape(body,-.216,.022,0,.189,.181,.149,coat)
 shape(body,.015,-.091,0,.284,.096,.115,cream)
 shape(body,-.364,.052,0,.062,.076,.061,0xd4ae79)
 shape(body,-.407,.05,0,.027,.065,.023,dark).rotation.z=-.49
 const neck=group(body,.23,.04,0)
 shape(neck,.144,0,0,.243,.106,.108,coat)
 shape(neck,.196,-.064,0,.184,.047,.08,cream)
 const head=group(neck,.344,0,0)
 shape(head,0,0,0,.126,.099,.089,coat)
 shape(head,.099,-.035,0,.115,.061,.068,0xae8157).rotation.z=-.24
 shape(head,.125,-.072,0,.088,.031,.054,cream)
 shape(head,.199,-.056,0,.036,.028,.05,0x221c19)
 const ears=[],legs=[]
 for(const s of [-1,1]){
  const ear=group(head,-.053,.075,s*.049)
  shape(ear,0,.081,0,.043,.107,.054,dark)
  shape(ear,.013,.084,0,.036,.095,.05,cream)
  shape(ear,.024,.088,0,.026,.073,.036,0xa56f52)
  ears.push(ear)
  shape(head,.054,.003,s*.078,.021,.019,.013,0x181411)
  shape(head,.06,.009,s*.089,.005,.005,.003,0xfff5e2)
  for(const front of [true,false]){
   const x=front?.233:-.249,z=s*.087
   shape(body,x,-.053,z,front?.079:.104,.138,.066,coat)
   legs.push({x,front,s,
    upper:shape(animal,x,0,z,.058,1,.049,coat,limb),
    lower:shape(animal,x,0,z,.034,1,.028,0x805336,limb),
    hoof:shape(animal,x,0,z,.044,.032,.028,0x392820)})
  }
 }
 function bone(o,x,y,u,v){
  o.position.x=(x+u)/2;o.position.y=(y+v)/2
  o.rotation.z=Math.atan2(u-x,y-v);o.scale.y=hypot(u-x,y-v)+.026
 }
 function pose(time,stride,pace,graze){
  body.position.y=.535+pace*.025*sin(2*stride)
  neck.rotation.z=.94-1.99*graze+.032*sin(time*3+seed)
  head.rotation.z=-neck.rotation.z-.25-.56*graze
  head.rotation.y=.14*sin(time*1.46+seed)
  ears.forEach((ear,i)=>{
   ear.rotation.x=(i?1:-1)*(.53+.12*sin(time*2+i))
   ear.rotation.z=.32+.18*sin(time*3.6+seed+i)
  })
  for(const {x,front,s,upper,lower,hoof} of legs){
   const a=stride+(s>0?PI:0)+(front?0:PI*.84)
   const foot=x+pace*.177*cos(a),lift=.034+pace*.115*Math.max(0,sin(a))
   const hip=body.position.y-.074
   const knee=(x+foot)/2+(front?1:-1)*(.032+lift*.53),h=(hip+lift)/2
   bone(upper,x,hip,knee,h);bone(lower,knee,h,foot,lift)
   hoof.position.x=foot+.013;hoof.position.y=lift
  }
 }
 return {animal,pose}
}

let shared
export function syncDeer(events,now){
 shared=events?{events,now}:null
}
export function herd(root){
 const animals=habitats.map(([d,b])=>({center:coastPoint(d,b)}))
 const local={}
 return (x,z,time)=>{
  const ms=shared?shared.now():time*1000
  if(!shared)scareDeer(local,[{state:{room:'world',x,z}}],ms)
  const events=shared?.events??local
  for(const [i,a] of animals.entries()){
   if(hypot(x-a.center.x,z-a.center.z)>105){if(a.rig)a.rig.animal.visible=false;continue}
   a.rig??=model(root,i)
   const {animal,pose}=a.rig
   const {point,d,t,angle,phase,pace,graze}=deerAt(i,ms,events[i])
   animal.visible=true
   animal.position.set(point.x,d<1380?-.175:d<2800?-.166:-.10,point.z)
   animal.rotation.y=-point.yaw-angle
   pose(t,phase,pace,graze)
  }
 }
}
