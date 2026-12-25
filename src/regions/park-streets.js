import {streetLights} from '../environment/city-lights.js'
import {phaseAt,streets} from './park-signals.js'
import * as T from '../../node_modules/three/build/three.module.js'
import {park,local} from './football.js'

// Mark only the segments for which the park supplies its own crossings,
// planting and lights. Existing road geometry and route links stay intact.
export function parkStreet(e){
 if(Math.abs(e.a.x-park.x)>350||Math.abs(e.a.z-park.z)>350)return false
 const {x,z}=local(park,{x:(e.a.x+e.b.x)/2,z:(e.a.z+e.b.z)/2})
 return e.name==='하늘중앙로'&&x> -177&&x<122&&Math.abs(z-155)<4||
  e.name==='하늘달빛로'&&z> -177&&z<157&&Math.abs(x+176)<3||
  e.name==='자연대로'&&z> -111&&z<153&&Math.abs(x-121)<3
}

export function parkStreets({box,tree,pole,group}){
 const white=0xf5f2df,yellow=0xeeb631,steel=0x535962,black=0x22272b
 const fixtures=[]
 const lamps=[[],[]],walkers=[[],[]],lens=new T.CircleGeometry(.135,16)
 const materials=[0xff3821,0xffb512,0x15ff90,0x172324].map(color=>new T.MeshBasicMaterial({color}))
 const signs=new Map()
 function text(label,x,y,z,w,h,angle,flat=false){
  if(!signs.has(label)){
   const canvas=document.createElement('canvas');canvas.width=512;canvas.height=160
   const c=canvas.getContext('2d')
   if(label==='40'){
    c.strokeStyle='#d43125';c.lineWidth=21;c.beginPath();c.ellipse(256,80,238,68,0,0,2*Math.PI);c.stroke()
   }
   if(!flat){c.fillStyle='#174886';c.fillRect(0,0,512,160);c.strokeStyle='white';c.lineWidth=6;c.strokeRect(4,4,504,152)}
   c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='bold 115px sans-serif';c.fillText(label,256,83,label==='40'?285:472)
   const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
   signs.set(label,new T.MeshBasicMaterial({map,alphaTest:.4}))
  }
  const o=new T.Mesh(new T.PlaneGeometry(w,h),signs.get(label))
  o.position.set(x,y,z);o.rotation.set(flat?-Math.PI/2:0,angle,0,'YXZ');group.add(o)
 }
 // u is distance along the centreline, v is the transverse offset.
 function street({axis,origin,slope,width,name,lines},start,end,junctions,stops,access){
  const vertical=axis===1
  const half=width/2,angle=vertical?-Math.PI/2:0
  function pos(u,v){return vertical?[origin+slope*u+v,u]:[u,origin+slope*u+v]}
  function part(u,v,y,l,d,h,color,geo){
   const [x,z]=pos(u,v)
   box(x,y,z,vertical?d:l,h,vertical?l:d,color,0,0,geo)
  }
  const paint=(u,v,l,d,color=white,y=.046)=>part(u,v,y,l,d,.013,color)
  const near=(list,u,margin)=>list.some(k=>Math.abs(k-u)<margin)
  const shrub=new T.IcosahedronGeometry(1,0)
  for(const side of [-1,1]){
   const verge=side*(half+1)
   for(let u=start+1;u<end;u+=2){
    const crossing=near(junctions,u,4)
    if(near(access,u,4))continue
    part(u,side*(half+1.95),.026,2.01,3.9,.09,0xaaa79f)
    part(u,side*(half+.12),crossing?.035:.105,2,.24,crossing?.06:.2,0xd2d0c4)
    part(u,side*(half+3.1),.085,2,1.32,.022,0x986056)
    if(crossing){
     part(u,side*(half+.68),.09,1.88,.52,.032,yellow)
     continue
    }
    if(near(stops,u,6)||near(junctions,u,7))continue
    const [x,z]=pos(u,verge)
    if((u-start-1)%10===0){
     part(u,verge,.093,1.44,1.12,.035,0x645747)
     tree(x,.1,z,6.9+1.6*Math.sin(u))
     part(u,verge,1.51,.19,.19,2.96,0x574434,pole)
    }else if(!vertical||name==='자연대로'){
     for(const t of [-.53,.53])part(u+t,verge,.39,1.45,.98,.7,0x53643a,shrub)
    }
   }
   for(let u=start+13;u<end;u+=30){
    if(near(junctions,u,6)||near(stops,u,5)||near(access,u,4))continue
    part(u,verge,4.15,.15,.15,8.3,steel,pole)
    part(u,verge-side*1.5,8.2,.11,3.2,.11,steel)
    part(u,verge-side*3,8.14,.39,1.18,.17,0x424956)
    const [x,z]=pos(u,verge-side*3)
    fixtures.push([x,7.99,z])
    part(u,verge-side*3,8.04,.31,1,.06,white)
   }
  }
  for(const u of stops){
   const s=vertical?(u< -8?-1:1):(u<0?1:-1)
   const v=s*(half-1.65)
   for(const k of [-1,1])paint(u+k*7,v,.15,2.95)
   paint(u,v-s*1.46,14,.14)
   const [x,z]=pos(u,v)
   text('버스',x,.065,z,2.14,3,angle+(s<0?Math.PI:0),true)
  }
  // Speed markings and approach arrows from the park-side lanes.
  if(name!=='자연대로')for(const s of [-1,1]){
   const u=vertical?(s>0?-28:68):(s>0?-119:67)
   for(let j=0;j<3;j++){
    const v=(vertical?-1:1)*s*half*(j+.5)/3
    const [x,z]=pos(u,v)
    text(vertical?'40':'50',x,.067,z,2.42,3.85,vertical?(s>0?Math.PI:0):-s*Math.PI/2,true)
    paint(u+s*9,v,3,.16)
    for(let i=0;i<8;i++)paint(u+s*(10.45+i*.16),v,.18,1.26-i*.15)
   }
  }
  function cross(u,school=false){
   const color=school?yellow:white
   paint(u-3,0,1.65,width,0xa4514c,.055)
   for(let v=-half+.6;v<half-.3;v+=.92)paint(u,v,4,.5,color,.063)
   for(const s of [-1,1]){
    if(!vertical&&(u===-39&&s===1||u===-23&&s===-1))continue
    const edge=(vertical?s:-s)*(half+.45)
    part(u,edge,3.28,.2,.2,6.56,steel,pole)
    part(u,edge*.52,6.41,.17,half,.17,steel)
    const a=vertical?(s>0?0:Math.PI):s*Math.PI/2
    for(const t of [.24,.76]){
     const v=edge*t
     part(u,v,6.11,.37,1.74,.53,black)
     for(let j=0;j<3;j++){
      const [x,z]=pos(u+s*.2,v+(j-1)*.53*(vertical?s:-s))
      const lamp=new T.Mesh(lens,materials[3])
      lamp.position.set(x,6.11,z);lamp.rotation.y=a;group.add(lamp)
      lamps[vertical?1:0].push([lamp,j])
     }
    }
    for(const k of [-1,1]){
     part(u+k*.17,edge,2.45,.29,.43,.79,black)
     for(const j of [0,1]){
      const [x,z]=pos(u+k*.17,edge-s*.23)
      const light=new T.Mesh(lens,materials[3])
      light.scale.setScalar(.75);light.rotation.y=vertical?-s*Math.PI/2:s===1?Math.PI:0
      light.position.set(x,2.61-j*.33,z);group.add(light)
      walkers[vertical?1:0].push([light,j])
     }
    }
    const [x,z]=pos(u+s*.12,edge*.51)
    text(name,x,6.92,z,3.45,.91,a)
    part(u,edge*.51,6.47,.1,.1,.29,steel)
   }
  }
  for(const [first,last] of lines){
   const side=vertical?-1:1
   // The road narrows beyond the church corner.
   const approachHalf=name==='하늘중앙로'&&first<start?3.95:half
   const returnHalf=name==='하늘달빛로'&&last>end?3.95:half
   paint(first,side*approachHalf/2,.38,approachHalf-.34,white,.06)
   paint(last,-side*returnHalf/2,.38,returnHalf-.34,white,.06)
  }
  for(const u of junctions)cross(u,name==='하늘달빛로'&&u<40)
 }
 street(streets[0],-161,105,[-158,-39,-23,102],[-76,30],[-96,-31,47])
 street(streets[1],-176,146,[19,141],[-14,-2],[-102,-82,-56,-5])
 street(streets[2],-110,142,[138],[],[88,106,116,128])
 streetLights(group,fixtures)
 let phase=-1
 group.userData.signals=time=>{
  const next=phaseAt(time)
  if(phase===next)return
  phase=next
  lamps.forEach((set,i)=>{
   const lit=Math.floor(next/3)===i?2-next%3:0
   for(const [lamp,j] of set)lamp.material=materials[lit===j?j:3]
   const walk=Math.floor(next/3)!==i&&next%3===0
   for(const [lamp,j] of walkers[i])lamp.material=materials[j===Number(walk)?j*2:3]
  })
 }
 group.userData.signals(0)
}
