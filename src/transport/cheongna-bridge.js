import * as T from '../../node_modules/three/build/three.module.js'
import {heightAt,section} from '../airport/airport-roads.js'
import {bridgeKit,led,limitSign,signSheet} from './bridge-kit.js'

const {sin,cos,abs,PI,min,max}=Math
const ivory=0xecece7,silver=0xbac6cb,steel=0x687881,black=0x25313b,glass=0x264e67,yellow=0xf5ba22
export const skyTollX=6640
const clamp=(v,a,b)=>min(b,max(a,v))

// Each lane is measured from its own mapped centre line. Use the same
// mitres as the asphalt, including on the bends near the toll gantry.
function alignment(edges,side){
 const spans=edges.filter(e=>(e.b.x-e.a.x)*side>0).sort((a,b)=>side*(a.a.x-b.a.x))
 let length=0
 for(const e of spans){
  e.skyStart=length
  length+=e.length
 }
 function at(d){
  d=clamp(d,0,length)
  let i=0,j=spans.length-1
  while(i<j){
   const k=(i+j+1)>>1
   if(spans[k].skyStart<=d)i=k
   else j=k-1
  }
  const e=spans[i],s=d-e.skyStart,t=s/e.length
  const [ax,az]=section(e),[bx,bz]=section(e.reverse)
  const pos=(r,h)=>[(e.a.x+r*ax)*(1-t)+(e.b.x-r*bx)*t,heightAt(e,s)+h,(e.a.z+r*az)*(1-t)+(e.b.z-r*bz)*t]
  return {e,s,pos,a:e.angle}
 }
 function station(x){
  const e=spans.find(e=>(e.a.x-x)*(e.b.x-x)<=0)
  return e.skyStart+(x-e.a.x)/cos(e.angle)
 }
 return {length,at,station}
}

export function skyMarkings({e,l,strip,pos,w,outer,kit}){
 const {bar,block}=kit
 const approach=e.a.x<6900
 if(approach){
  strip(-w,.031,w,.031,0xaaa9a1)
  strip(-w,.55,-w,.78,0x5085ba)
  for(const r of [-1.85,1.85])for(let d=0;d<l;d+=12)strip(r-.08,.044,r+.08,.044,black,d,min(d+6,l))
  if(e.b.x<e.a.x)for(const [r,col] of [[3.15,0x299d81],[3.79,0xe581a7]])strip(r-.24,.043,r+.24,.043,col)
 }
 for(const s of [-1,1])strip(s*(w-.34),.049,s*(w-.5),.049,yellow)
 for(const h of [.62,1.02,1.23])bar(pos(0,h,w),pos(l,h,w),.092,silver)
 if(e.b.x<e.a.x)return
 strip(w+.27,.07,w+2.6,.07,0x825758)
 strip(w+2.6,.07,outer,.07,0xafa596)
 strip(w+2.55,.083,w+2.65,.083,ivory)
 for(const h of [.25,1.24,2.15])bar(pos(0,h,outer),pos(l,h,outer),.067,black)
 bar(pos(0,2.46,outer-.2),pos(l,2.46,outer-.2),.077,black)
 for(let d=0;d<l;d+=2.6){
  bar(pos(d,0,outer),pos(d,2.15,outer),.079,black)
  bar(pos(d,2.15,outer),pos(d,2.46,outer-.2),.079,black)
  block(pos(d,.88,w),[.09,.94,.14],e.angle,silver)
  block(pos(d,1.13,w),[.11,.09,.16],e.angle,yellow)
 }
}

function gantry(path,sheet,kit,side){
 const d=path.station(skyTollX),{block,bar,boxes}=kit
 for(const delta of [-8,0,9]){
  const {a,pos}=path.at(d+delta)
  for(const r of [-5.96,5.96]){
   block(pos(r,.77),[1.24,1.54,.69],a,steel)
   bar(pos(r,1),pos(r,6.5),.34,silver)
   bar(pos(r,6.5),pos(r*.88,7.17),.34,silver)
  }
  bar(pos(-5.25,7.17),pos(5.25,7.17),.38,silver,boxes)
  if(!delta){
   block(pos(0,7.6),[2,.23,12.3],a,steel)
   for(let j=-6;j<=6;j++)bar(pos(j,7.7),pos(j,8.58),.06,steel)
   bar(pos(-6,8.58),pos(6,8.58),.069,steel)
   block(pos(0,8.73),[.45,2.08,9.8],a,black)
   sheet.board(path.at(d-.26).pos(0,8.73),a,9.55,1.96,'toll'+side,[640,130],led([['청라하늘대교   무정차 통행','#ffc33d'],[side>0?'청라 방면   Hi-Pass':'영종 방면   Hi-Pass','#70fb9e']],52))
  }
  for(const r of [-3.6,0,3.6]){
   block(pos(r,6.86),[.85,.29,.95],a,ivory)
   for(const k of [-.66,.66]){
    block(pos(r+k,6.68),[.56,.33,.29],a,steel)
    block(path.at(d+delta-.29).pos(r+k,6.62),[.06,.19,.19],a,black)
   }
  }
 }
 const {pos,a}=path.at(d-35)
 bar(pos(5.77,.2),pos(5.77,5.8),.15,steel)
 sheet.board(path.at(d-35.12).pos(5.77,4.48),a,1.1,1.1,'60',[128,128],limitSign(60))
 block(pos(5.77,5.84),[1.2,.12,2.1],a,glass)
}

// The roof is an outdoor platform. The glazed gallery is a separate floor.
function towers({c,kit,frame,sheet,group}){
 const {pos,angle,attachment}=frame,{block,bar,boxes}=kit
 const views=[]
 for(const dir of [-1,1]){
  const d=dir*c.span/2,deck=184.2
  const P=(u,h,r)=>pos(d+u,h,r),B=(u,h,r,size,col)=>block(P(u,h,r),size,angle,col)
  for(const s of [-1,1]){
   const foot=s*20.9
   B(0,1,foot,[22,6,13],0x879299)
   B(0,25,foot,[9,46,6.7],0xb0b6b3)
   // Slightly raked legs with a narrow silver reveal on each outer face.
   const leg=h=>P(dir*max(0,h-100)*.046,h,foot-s*max(0,h-100)*.047)
   for(const [lo,hi] of [[46,100],[100,184]]){
    bar(leg(lo),leg(hi),5.5,ivory,boxes)
    for(const k of [-1,1]){
     const inset=h=>{const p=leg(h);p[0]+=k*cos(angle)*2.78;p[2]+=k*sin(angle)*2.78;return p}
     bar(inset(lo),inset(hi),.26,silver,boxes)
    }
   }
   for(let i=1;i<=19;i++)for(const sign of [-1,1]){
    const end=attachment(d+sign*(20+i*12.65),s,s>0?4.63:.36)
    const start=leg(80+i*4.7)
    bar(start,end,.205,ivory)
    const sleeve=end.map((v,j)=>v+.026*(start[j]-v))
    bar(end,sleeve,.42,silver)
   }
   B(dir*3.9,184.85,s*17,[.45,.55,.45],0xe53c32)
  }
  B(0,47.1,0,[10,4.8,43],silver)
  B(dir*3.5,177.3,0,[9,2.8,38.8],ivory)
  if(dir<0)B(dir*3.5,181.1,0,[8.4,4.9,37.8],glass)
  else{
   B(3.5,178.73,0,[8.55,.12,37.8],0x344552)
   for(const s of [-1,1]){
    B(3.5,181,18.9*s,[8.4,4.9,.2],glass)
    B(3.5+4.15*s,179.13,0,[.23,.75,37.8],steel)
    B(3.5+4.15*s,183,0,[.23,.98,37.8],glass)
    B(3.5+3.88*s,179.9,0,[.08,.08,37.8],silver)
    B(3.5+2.94*s,183.5,0,[.26,.04,37.5],0xb2e7ff)
    B(3.5+2.94*s,178.81,0,[.085,.02,37.5],0x89d2e2)
   }
   const globe=new T.SphereGeometry(1,20,14)
   for(const r of [-13,-8,-3,3,8,13]){
    bar(P(3.5,183.56,r),P(3.5,182.45,r),.035,silver)
    const color=abs(r)===3?0x7a96ce:r>0?0xdba956:0x55b4bf
    const planet=new T.Mesh(globe,new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.24}))
    planet.position.set(...P(3.5,182.42,r));planet.scale.setScalar(.29+abs(r)*.014)
    group.add(planet)
    if(abs(r)===8){
     const orbit=new T.Mesh(new T.TorusGeometry(.65,.036,6,36),new T.MeshStandardMaterial({color:ivory}))
     orbit.position.copy(planet.position);orbit.rotation.x=1.1;group.add(orbit)
    }
    B(1,179.34,r,[.21,1.12,.25],steel)
    B(1,179.99,r,[.25,.52,.88],black)
    B(1.14,180,r,[.05,.4,.75],0x6192a8)
   }
  }
  B(dir*3.5,183.87,0,[9.8,.66,39],ivory)
  for(const s of [-1,1]){
   for(let k=-18;k<=18;k+=2)B(dir*3.5+s*4.25,181,k,[.18,4.85,.11],silver)
   if(dir>0){
    for(let k=-19;k<=19;k++)B(3.5+s*4.74,184.78,k,[.07,1.16,.07],steel)
    for(const h of [184.56,185.34])bar(P(3.5+s*4.74,h,-19),P(3.5+s*4.74,h,19),.078,steel)
    bar(P(-1.24,185.34,s*19),P(8.24,185.34,s*19),.085,steel)
   }
  }
  if(dir>0){
   B(-.96,181,0,[.3,2.68,12],black)
   sheet.board(P(-1.14,181,0),angle,11.7,2.45,'sky184',[480,100],led([['S K Y   1 8 4','#a6ebff']],78))
   for(const r of [-11,-6,6,11]){
    B(.35,184.83,r,[.15,1.25,.15],steel)
    B(.35,185.47,r,[.75,.3,.37],glass)
   }
   views.push([...P(-1.12,185.85,1),angle+PI,-.28,'SKY184 전망대'])
   views.push([...P(2.35,180.43,10.9),angle-PI/2-.31,.02,'SKY184 전망실'])
  }
 }
 return views
}

export function skyBridge({edges,c,group,kit,frame}){
 const east=alignment(edges,1),west=alignment(edges,-1),sheet=signSheet()
 for(const [path,side] of [[east,1],[west,-1]])gantry(path,sheet,kit,side)
 const views=towers({c,kit,frame,sheet,group})
 const {block,bar}=kit
 const start=east.station(7960)
 for(let d=(start+6)%120;d<east.length-15;d+=120){
  const {pos,a,e}=east.at(d)
  bar(pos(10.25,0),pos(10.25,5.36),.098,black)
  bar(pos(10.25,5.3),pos(9.53,5.3),.1,black)
  block(pos(9.53,5.15),[.31,.27,.25],a,ivory)
  block(pos(9.53,5),[.19,.15,.18],a,black)
  block(pos(10.22,3.57),[.31,.66,.29],a,black)
  for(const bike of [true,false]){
   const r=bike?7.14:9.26
   sheet.flat(pos(r,.1),a,1.43,2.55,bike?'bike':'walk',[160,256],ctx=>{
    ctx.fillStyle=ctx.strokeStyle='white';ctx.lineWidth=7
    ctx.font='bold 74px sans-serif';ctx.fillText('↑',80,46)
    ctx.beginPath()
    if(bike){
     for(const x of [38,122]){ctx.moveTo(x+27,184);ctx.arc(x,184,27,0,PI*2)}
     ctx.moveTo(38,184);ctx.lineTo(64,136);ctx.lineTo(84,184);ctx.closePath()
     ctx.moveTo(84,184);ctx.lineTo(108,139);ctx.lineTo(122,184);ctx.moveTo(64,136);ctx.lineTo(108,139)
    }else{
     ctx.arc(80,115,13,0,PI*2);ctx.moveTo(80,130);ctx.lineTo(75,175);ctx.lineTo(48,218)
     ctx.moveTo(75,175);ctx.lineTo(108,215);ctx.moveTo(51,164);ctx.lineTo(80,138);ctx.lineTo(109,161)
    }
    ctx.stroke()
   },(e.b.level-e.a.level)/e.length)
  }
 }
 const camera=(x,r,h,label)=>{const {pos,a}=east.at(east.station(x));return [...pos(r,h),a,.025,label]}
 const walk=camera(7960,9.25,1.69,'보행로'),bike=camera(7960,7.12,1.51,'자전거도로')
 c.skyViews={road:camera(8030,0,2.4,'청라하늘대교 본선'),top:views[0],bike,walk,toll:camera(6594,0,2.5,'청라하늘대교 요금소')}
 c.skyViews.gallery=views[1]
 c.skyViews.lower=waterfront(east,kit,sheet)
 c.updateUsers=pathUsers(group,east,start)
 let distance=start
 c.pathView=v=>v===bike||v===walk
 c.movePath=(v,input,dt)=>{
  distance=clamp(distance+input*dt*(v===bike?20/3.6:1.55),1,east.length-1)
  const {pos,a}=east.at(distance)
  const r=v===bike?7.14:9.26
  const p=pos(r,v===bike?1.51:1.69),next=east.at(min(east.length,distance+5)).pos(r,v===bike?1.51:1.69)
  v.splice(0,5,...p,a,.045+(next[1]-p[1])/5)
 }
 sheet.finish(group)
}

// A receipt requires a continuous crossing of the reader in the legal direction.
// Reversing under an antenna cannot charge a second time.
export function skyPass(){
 let paid=false
 return {
  reset(){paid=false},
  cross(e,from,to,notify){
   if(e.crossing?.key!=='sky'||abs(to-skyTollX)>120){paid=false;return}
   const side=Math.sign(e.b.x-e.a.x)
   if(!paid&&(from-skyTollX)*side<0&&(to-skyTollX)*side>=0){
    paid=true
    notify('청라하늘대교 · 하이패스 2,000원 결제 완료')
   }
  }
 }
}

// Local +X is forward. Each rider's shoes follow the crank; solve the knee
// joint from the two link lengths so the feet stay attached to the pedals.
function pathUsers(parent,path,start){
 const people=[],wheel=new T.TorusGeometry(.335,.031,6,28)
 const tire=new T.MeshStandardMaterial({color:0x202631})
 const pin=new T.Object3D(),up=new T.Vector3(0,1,0)
 for(let i=0;i<16;i++){
  const bike=i%2===0,dir=i%4<2?1:-1
  const group=new T.Group(),model=bridgeKit(),{bar,block}=model
  const jacket=[0x118998,0xf59139,0xe4c235,0x34588b][i%4],skin=0xd19971
  const shoulder=bike?.25:0,h=bike?1.36:1.44
  bar([0,.92,0],[shoulder,h,0],.31,jacket)
  bar([0,.89,0],[0,.99,0],.28,black)
  bar([shoulder,h,0],[shoulder,h+.16,0],.106,skin)
  bar([shoulder,h+.1,0],[shoulder,h+.33,0],.215,skin,model.rounds)
  bar([shoulder,h+.26,0],[shoulder,h+.39,0],.247,bike?ivory:black,model.rounds)
  block([shoulder-.098,h+.245,0],[.06,.17,.19],black)
  for(const k of [-1,1]){
   if(bike){
    const rim=new T.Mesh(wheel,tire)
    rim.position.set(.54*k,.34,0);group.add(rim)
    for(let n=0;n<6;n++)bar([.54*k,.34,0],[.54*k+.32*cos(n*PI/3),.34+.32*sin(n*PI/3),0],.009,silver)
    bar([.54*k,.34,0],[0,.34,0],.042,jacket)
    bar([.54*k,.34,0],[k>0?.39:0,.84,0],.044,steel)
    bar([shoulder,h,k*.155],[.38,1.15,k*.22],.095,jacket)
    bar([.38,1.15,k*.22],[.48,1,k*.22],.077,skin)
   }
  }
  if(bike){
   bar([0,.34,0],[0,.94,0],.055,steel)
   bar([0,.34,0],[.39,.84,0],.052,jacket)
   bar([0,.81,0],[.39,.84,0],.055,jacket)
   bar([.39,.84,0],[.48,1,0],.045,steel)
   bar([.48,1,-.26],[.48,1,.26],.04,black)
   block([0,.91,0],[.23,.065,.19],black)
  }
  model.finish(group)
  const limbs=new T.InstancedMesh(new T.CylinderGeometry(.5,.5,1,7),new T.MeshStandardMaterial(),bike?6:10)
  limbs.frustumCulled=false;group.add(limbs)
  parent.add(group)
  const origin=i<2?start+10+7*i:i<4?start+68+6*i:path.length*(i-4)/12
  const speed=bike?4.35:1.26
  people.push((time,focus)=>{
   const d=(origin+dir*speed*time%path.length+path.length)%path.length
   const {pos,a,e}=path.at(d),p=pos(bike?7.15+dir*.49:9.26+dir*.42,.078)
   group.visible=Math.hypot(p[0]-focus.x,p[2]-focus.z)<220
   if(!group.visible)return
   group.position.set(...p);group.rotation.set(0,-a+(dir<0?PI:0),dir*Math.atan((e.b.level-e.a.level)/e.length),'YXZ')
   let index=0
   function limb(A,B,r,color){
    const u=new T.Vector3(...A),v=new T.Vector3(...B)
    pin.position.copy(u).lerp(v,.5);pin.scale.set(r,u.distanceTo(v),r)
    pin.quaternion.setFromUnitVectors(up,v.sub(u).normalize());pin.updateMatrix()
    limbs.setMatrixAt(index,pin.matrix);limbs.setColorAt(index++,new T.Color(color))
   }
   for(const k of [-1,1]){
    const phase=time*(bike?7:5.6)+k*PI/2
    const x=(bike?.17:.32)*cos(phase),y=bike?.35+.17*sin(phase):.08+.16*max(0,sin(phase)),z=k*.108
    const length=Math.hypot(x,y-.92),bend=Math.sqrt(max(0,.445**2-length**2))
    const knee=[x/2+bend*(.92-y)/length,(.92+y)/2+bend*x/length,z]
    limb([0,.92,z],knee,.133,black);limb(knee,[x,y,z],.1,black);limb([x-.045,y,z],[x+.14,y,z],.084,ivory)
    if(!bike){
     const elbow=[-.09-x*.52,1.18,k*.19]
     limb([0,h,k*.16],elbow,.113,jacket);limb(elbow,[.07-x*.77,.99,k*.19],.086,skin)
    }
   }
   limbs.instanceMatrix.needsUpdate=true;limbs.instanceColor.needsUpdate=true
  })
 }
 return (time,focus)=>{for(const update of people)update(time,focus)}
}

function waterfront(east,kit,sheet){
 const {pos,a}=east.at(east.station(9340)),[x,y,z]=pos(10,0)
 const p=(u,h,r)=>[x+u*cos(a)-r*sin(a),h,z+u*sin(a)+r*cos(a)]
 const B=(u,h,r,size,col)=>kit.block(p(u,h,r),size,a,col)
 B(0,y/2+1,6,[5,y+4,5],silver)
 B(0,y/2+1,8.53,[3.9,y+3,.12],glass)
 B(0,y+.04,2,[4,.14,5],steel)
 B(0,4,11,[37,1,24],silver)
 B(0,7,6,[22,5,10],glass)
 B(0,9.65,6,[24,.38,12],ivory)
 sheet.board(p(-11.1,8,6),a,8,1.2,'lower',[384,58],led([['청라하늘대교 하부전망대','#9aeafa']],31))
 for(const i of [-15,-5,5,15])for(const r of [2,20])B(i,0,r,[1.3,8,1.3],steel)
 for(let i=-18;i<=18;i++){
  B(i,4.52,17,[.97,.09,11.8],i%2?0x976e50:0xa87d5c)
  B(i,5.1,22.87,[.08,1.18,.08],black)
 }
 for(const h of [4.82,5.25,5.7])B(0,h,22.87,[37,.07,.07],black)
 for(const i of [-18.4,18.4]){
  B(i,5.1,11,[.1,1.2,23.8],steel)
  for(const j of [2,7,12,17])B(i,7,j,[.14,4.7,.14],steel)
 }
 for(const i of [-12,0,12]){
  B(i,4.96,19,[3,.28,.64],0x74523c);B(i,5.36,18.7,[3,.7,.09],0x805d42)
  for(const k of [-1,1])B(i+k,4.71,19,[.13,.41,.42],black)
 }
 return [...p(16,6.26,21),a+PI+.25,.09,'하부전망대']
}
