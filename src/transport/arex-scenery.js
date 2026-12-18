import * as T from 'three'

// Distances are compressed game metres. The train stays at the origin and
// stations, terrain and tunnel share one coordinate along the line.
export const legLength=420
const portal=legLength*1.55
export const tunnelBlend=position=>T.MathUtils.smoothstep(position,portal-19,portal+18)
const daylight=new T.Color(0xa9d5ef),underground=new T.Color(0x141e2c)
const greens=[0x477653,0x6b945c,0x8ca45f,0x467356]
const paint=[0xf3f2e9,0x82919f,0x355a88,0xcbd4d8,0x933e36]

export function routeScenery(scene,kit){
 const line=new T.Group(),chunks=[],traffic=[]
 scene.add(line)
 const crown=new T.SphereGeometry(1,9,6)
 const leaf=new T.MeshStandardMaterial({roughness:1})
 // A stable layout makes every landmark repeat in reverse on the return trip.
 let seed=241
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const pick=list=>list[Math.floor(random()*list.length)]
 for(let start=-168;start<4*legLength+140;start+=84){
  const group=new T.Group(),{box,sign,finish}=kit(group),trees=[]
  line.add(group);chunks.push({start,group})
  function round(x,y,z,w,h,d,color){
   const m=new T.Matrix4().makeScale(w,h,d)
   m.setPosition(x,y,z);trees.push([m,color])
  }
  function building(x,z,h,w,city){
   const side=Math.sign(z),front=z-side*4.05
   box(x,h/2-2,z,w,h,8,pick([0xc7c9c9,0xe4ddd1,0xd4dce4,0xb4c0c8]))
   box(x,h-1.9,z,w+.4,.32,8.35,city?0xadb9bc:pick([0x385978,0x9b6351]))
   box(x+1,h-1.37,z,2,.86,2,0x8796a3)
   for(let y=.3;y<h-2.5;y+=2.65)box(x,y,front,w-.86,1.36,.11,city?0x52778c:0x566676)
   for(let u=-w/2+1;u<w/2;u+=2)box(x+u,h/2-2,front,.17,h,.18,0xc9d2d4)
   if(city)box(x,.25,front-side*.16,w-.3,.75,.22,pick([0x28787f,0x9c553d,0x275079]))
  }
  for(let x=start;x<start+84;x+=3){
   const outside=x<portal,station=Math.abs(x-legLength*Math.round(x/legLength))<54
   box(x,-.88,-1.9,3.02,.24,15,0x56595b)
   for(const z of [-6.3,-4.85,-2.55,-1.1])box(x,-.58,z,3.02,.14,.1,0xa3a7ab)
   for(let j=-1;j<=1;j++)box(x+j,-.71,-3.7,.23,.13,6.9,0x726963)
   if(!outside){
    // Separate linings, cable runs and emergency walkways on each leg.
    const terminal=x>3*legLength,wall=terminal?0x404b54:x>2*legLength?0x36414d:0x414b51
    for(const side of [-1,1]){
     const z=side<0?-8.4:10
     box(x,2.2,z,3.01,7.2,.3,wall)
     if(station&&side>0)continue
     box(x,2.25,z-side*.23,.12,6.7,.21,0x222e37)
     box(x,-.37,z-side*.77,3,.36,1.44,0x747979)
     for(const y of [.38,.56,3.52])box(x,y,z-side*.32,3.01,.095,.15,0x18242e)
     box(x,1.25,z-side*.34,3,.09,.1,terminal?0x47837e:0x497999)
     if(x%15===0){
      box(x,2.56,z-side*.4,1.92,.29,.2,0x243039)
      box(x,2.55,z-side*.52,1.68,.15,.08,0xfff9d9)
     }
     if(x%69===0){
      box(x,1.05,z-side*.46,1.6,2.52,.26,0x192b34)
      box(x,2.23,z-side*.62,.87,.26,.1,0x4fc69c)
      box(x+1.18,.84,z-side*.46,.5,.81,.31,0xac4430)
     }
    }
    if(!station)box(x,5.44,.6,3.02,.32,19,0x242e39)
    continue
   }
   const city=x>265&&x<495
   for(const side of [-1,1]){
    const road=side*17
    box(x,-2.33,side*42,3.04,.5,77,0x88965e)
    box(x,-1.48,road,3.02,.34,11,0x687177)
    for(const dz of [-5,5])box(x,-1.29,road+dz,3.02,.04,.12,whiteLine)
    for(const dz of [-1.7,1.7])box(x,-1.29,road+dz,1.55,.04,.09,whiteLine)
    box(x,-1.17,side*11.4,3.03,.54,.38,0xadb0aa)
    if(x%12===0)box(x,-.66,side*11.4,.1,.58,.13,0x89939a)
    box(x,-.38,side*11.4,3.03,.12,.15,0xdde1df)
    if(!station&&x%30===0){
     box(x,3.4,side*8.8,.17,8.5,.19,0x717d82)
     box(x,6.65,side*4.4,.23,.24,8.9,0x747e82)
    }
    if(x%12===0){
     if(city||x<144&&random()>.31)building(x,side*(33+random()*5),city?11+random()*16:5+random()*4,8+random()*3,city)
     if(city&&x%24===0)building(x+5,side*53,19+random()*14,14,true)
     if(x>513&&x<602&&x%24===0){
      building(x,side*39,7,21,false)
      box(x,1,side*34.8,19,.72,.16,0x397694)
     }
    }
    if(!city&&x%21===0)round(x,-5,side*58,27,10+random()*12,19,pick(greens))
    if(!city||x%9===0){
     const h=1.7+random()*2.9,z=side*(24+random()*3)
     box(x,-1,z,.25,2.4,.25,0x775640)
     round(x,h*.53-1,z,h*.52,h*.72,h*.52,pick(greens))
    }
    if(x>555){
     const height=Math.min(7,(x-555)*.08)
     box(x,height/2-1,side*9.9,3.02,height,.55,0x929b9c)
     box(x,height-1,side*9.9,3,.2,.72,0x646f78)
    }
   }
  }
  for(const [x,name,en] of [[95,'영종','Yeongjong'],[319,'운서','Unseo'],[530,'인천국제공항','Incheon Int’l Airport']]){
   if(x<start||x>=start+84)continue
   for(const side of [-1,1]){
    for(const k of [-1,1])box(x+k*4,1.16,side*21.7,.17,5,.18,0x878e93)
    sign(x,3.52,side*21.7,9,2.2,name,en,side<0?0:Math.PI,'#136448')
   }
  }
  if(trees.length){
   const mesh=new T.InstancedMesh(crown,leaf,trees.length)
   trees.forEach(([m,c],j)=>{mesh.setMatrixAt(j,m);mesh.setColorAt(j,new T.Color(c))})
   group.add(mesh)
  }
  finish()
 }
 for(let i=0;i<26;i++){
  const side=i%2?1:-1,car=new T.Group(),{box,finish}=kit(car),color=pick(paint)
  if(i%6<2){
   // Airport coaches have a high window band visible above the crash barrier.
   box(0,1.47,0,10.6,2.52,2.32,0xe4eae9)
   box(0,.91,0,10.65,.57,2.36,i%2?0x167698:0x355898)
   for(let k=-3;k<=3;k++)box(k*1.48,2,0,1.39,.89,2.37,0x263c4c)
   box(0,2.86,0,4,.31,1.76,0xbecbce)
   for(const x of [-3.5,3.5])box(x,.41,0,.9,.85,2.41,0x202830)
  }else{
   box(0,.48,0,4.4,.74,1.86,color)
   box(0,1,0,2.7,.54,1.75,0x31495d)
   box(0,1.32,0,2.65,.1,1.78,color)
   for(const x of [-1.42,1.42])box(x,.26,0,.65,.53,1.94,0x202830)
   box(side*2.22,.53,0,.06,.18,1.5,0xfff4cd)
  }
  finish();line.add(car)
  car.position.set(0,-1.26,side*(13.7+3.3*(i%3)))
  traffic.push({car,offset:random()*830,velocity:side*(9+random()*7)})
 }
 return (position,time,below)=>{
  line.position.x=-position
  for(const {group,start} of chunks)group.visible=start<position+135&&start+84>position-135
  for(const {car,offset,velocity} of traffic){
   car.position.x=((offset+time*velocity)%830+830)%830-150
   car.visible=Math.abs(car.position.x-position)<110
  }
  line.visible=!below
  const blend=tunnelBlend(position)
  scene.background.copy(daylight).lerp(underground,blend)
  scene.fog.far=100-37*blend
  scene.fog.color.copy(scene.background)
 }
}
const whiteLine=0xe1e2d8
