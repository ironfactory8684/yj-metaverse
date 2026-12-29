import {roadHeight} from '../player/steering.js'
import * as T from '../../node_modules/three/build/three.module.js'
// Proportions follow the published 80+260+800+260+80 m cable-stayed section,
// 145 m approach spans and 50 m viaduct spans, checked against site photographs.
import {heightAt,section} from '../airport/airport-roads.js'
import {limitSign,laneSignal,led,signSheet} from './bridge-kit.js'
const {hypot,abs,sin,cos,min,max,PI}=Math
const concrete=0xbdb5a3,shade=0xa39c8d,pave=0x99968e,asphalt=0x3a3e43,blue=0x3d6cab,rail=0x8d9aa5,pole=0x5c6166,white=0xf0f0ea
const shoulder=3
const half=[660,740,822,967,1112,1257,1402,1547,1629]
// Signed distance from midspan of every support except the two towers.
export const supports=[...half,...Array.from({length:130},(_,i)=>1679+i*50)].flatMap(d=>[-d,d])
// Structural depth of the deck. Balanced cantilevers thicken over each pier.
export function girderDepth(station){
 const d=abs(station)
 if(d<=740||d>=1629)return 2.8
 const i=half.findIndex(v=>v>=d),a=half[i-1],b=half[i]
 if(a===740)return 2.8+5.2*((d-a)/(b-a))**2
 if(b===1629)return 2.8+5.2*((b-d)/(b-a))**2
 return 2.8+5.2*((2*d-a-b)/(b-a))**2
}
// Cable anchor distances from a tower: the back stays gather over the end piers.
export const stays=Array.from({length:26},(_,i)=>[15*(i+1),i<17?15*(i+1):255+(i-16)*9.2])

function stationing(edges,net,c){
 const master=edges.filter(e=>e.b.x>e.a.x),starts=new Map()
 const next=e=>e.b.links.find(l=>!l.wrong&&l!==e.reverse&&edges.includes(l)&&cos(l.angle-e.angle)>0)
 const ends=new Set(master.map(next))
 let s=0
 for(let e=master.find(e=>!ends.has(e));e&&!starts.has(e);e=next(e)){starts.set(e,s);s+=e.length}
 const chain=[...starts.keys()]
 const at=(x,z)=>{const q=net.nearest(x,z,()=>true,chain);return starts.get(q.e)+q.s}
 const zero=at(c.x,c.z)
 return (x,z)=>at(x,z)-zero
}

export function incheonBridge({kit,group,net,crossing:c,edges,frame}){
 const {bar,block,quad,beams,boxes,rounds}=kit,sheet=signSheet(1024,1024)
 const station=stationing(edges,net,c)
 const gantries=[-6200,-4300,-2600,-1500,-790,790,1500,2600,4300]
 for(const e of edges){
  const l=e.length,w=e.width/2,out=w+shoulder,edge=out+.45,inner=-w-.45,mid=(out-w)/2
  const st0=station(e.a.x,e.a.z),st1=station(e.b.x,e.b.z),centre=(st0+st1)/2
  const main=abs(centre)<740,haunch=!main&&abs(centre)<1629
  const [ax,az]=section(e),[bx,bz]=section(e.reverse)
  function pos(s,y=0,r=0){
   const t=s/l
   return [(e.a.x+r*ax)*(1-t)+(e.b.x-r*bx)*t,heightAt(e,s)+y,(e.a.z+r*az)*(1-t)+(e.b.z-r*bz)*t]
  }
  const strip=(a,y,b,h,color,i=0,j=l)=>quad(pos(i,y,a),pos(j,y,a),pos(j,h,b),pos(i,h,b),color)
  // Fixed stations along the whole bridge, independent of map vertices.
  const lo=min(st0,st1),hi=max(st0,st1)
  const at=(list,fn)=>{for(const d of list)if(d>=lo&&d<hi)fn(l*(d-st0)/(st1-st0),d)}
  const every=(step,offset,fn)=>{for(let d=Math.ceil((lo-offset)/step)*step+offset;d<hi;d+=step)fn(l*(d-st0)/(st1-st0),d)}

  if(st0< -6250&&st1>= -6250)at([-6250],s=>{
   c.approachView=[...pos(s,2.4,0),e.angle,.015,'인천대교 본선']
  })
  strip(edge,0,inner,0,main?asphalt:pave)
  if(main){
   // Shallow aerodynamic steel box with a pointed blue fairing.
   strip(edge,0,edge+.7,-1.15,blue)
   strip(edge+.7,-1.15,edge-3.4,-2.8,0x2b4f80)
   strip(edge-3.4,-2.8,inner,-2.8,0x4b6484)
   strip(inner,0,inner,-2.8,blue)
  }else{
   for(const r of [edge,inner])strip(r,0,r,-.45,concrete)
   const n=haunch?3:1
   for(let i=0;i<n;i++){
    const f=l*i/n,g=l*(i+1)/n
    const [d,D]=[i,i+1].map(k=>girderDepth(st0+(st1-st0)*k/n))
    const top=haunch?3.9:4.3,foot=haunch?3.6:2.7
    const panel=(r,y,R,h,Y,H,color)=>quad(pos(f,y,r),pos(g,Y,r),pos(g,H,R),pos(f,h,R),color)
    panel(edge,-.45,mid+top,-1,-.45,-1,shade);panel(inner,-.45,mid-top,-1,-.45,-1,shade)
    panel(mid+top,-1,mid+foot,-d,-1,-D,concrete);panel(mid-top,-1,mid-foot,-d,-1,-D,concrete)
    panel(mid+foot,-d,mid-foot,-d,-D,-D,shade)
   }
  }
  // Markings, then the solid median and the open sea-side railing.
  strip(-w+.55,.022,-w+.38,.022,main?0xf39a1c:white)
  strip(w-.12,.022,w+.05,.022,white)
  every(20,0,s=>{for(const r of [-1.75,1.85])strip(r-.075,.025,r+.075,.025,white,max(0,s-4),min(l,s+4))})
  if(main){
   strip(-w,0,-w,.32,blue)
   for(const h of [.5,.78,1.02])strip(-w+.04,h-.075,-w+.04,h+.075,rail)
   every(4,2,s=>block(pos(s,.55,-w-.08),[.12,1.1,.14],e.angle,rail))
   strip(-w-.2,0,-w-.2,1.25,0xb7bdc0);strip(-w-.2,1.25,-w-.45,1.25,rail)
  }else{
   strip(-w,0,-w-.18,.35,concrete);strip(-w-.18,.35,-w-.26,1.25,concrete)
   strip(-w-.26,1.25,-w-.45,1.25,0xd0cabc);strip(-w-.45,1.25,-w-.45,0,concrete)
   // The blue band wraps the battered face of the median.
   strip(-w-.202,.72,-w-.224,.98,0x438bc2)
   if(centre< -5600){
    every(16,0,s=>{
     for(const r of [-3.8,-3.55])strip(r,.032,r+.16,.032,0x359fe0,max(0,s-4),min(l,s+4))
    })
    every(200,60,s=>sheet.flat(pos(s,.045,-3.55),e.angle,2.6,6,'hipass',[256,320],(ctx,w,h)=>{
     ctx.fillStyle='#fff';ctx.font='bold 66px sans-serif';ctx.fillText('↑',w/2,72)
     ctx.scale(1,2);ctx.fillText('하이패스',w/2,116,w)
    }))
   }
   every(500,20,s=>{
    for(let j=0;j<16;j++){
     const a=s+j*.4
     if(a+.7>l)break
     quad(pos(a,.71,-w-.19),pos(a+.4,.71,-w-.19),pos(a+.7,1,-w-.219),pos(a+.3,1,-w-.219),j%2?white:0x262830)
    }
   })
  }
  every(20,7,s=>block(pos(s,1,-w+.02),[.1,.13,.13],e.angle,0xff8b24))
  strip(out,0,out,.42,main?blue:concrete);strip(out,.42,edge,.42,main?blue:0xd0cabc);strip(edge,.42,edge,0,main?blue:concrete)
  for(const h of [.66,.94,1.22])bar(pos(0,h,out+.16),pos(l,h,out+.16),.06,rail)
  every(4,0,s=>block(pos(s,.82,out+.24),[.1,.84,.16],e.angle,rail))
  // Curved single-arm lamps, as on both outer edges of the real deck.
  every(50,25,s=>{
   const r=out+.22
   block(pos(s,.72,r),[.32,.64,.34],e.angle,rail)
   block(pos(s,2.3,r-.12),[.22,.52,.12],e.angle,0x313940)
   for(const h of [1.2,1.4])block(pos(s,h,r),[.16,.08,.16],e.angle,white)
   if(!main&&Math.round((st0+(st1-st0)*s/l-25)/50)%10===0){
    bar(pos(s,5.1,r),pos(s,5.1,r-1),.075,pole)
    sheet.board(pos(s-.12,5.1,r-1),e.angle,1,1,'noTurn',[128,128],(ctx,w,h)=>{
     ctx.fillStyle='white';ctx.strokeStyle='#d42a21';ctx.lineWidth=12
     ctx.beginPath();ctx.arc(64,64,57,0,2*PI);ctx.fill();ctx.stroke()
     ctx.fillStyle='#191e25';ctx.font='bold 86px sans-serif';ctx.fillText('↶',64,65)
     ctx.beginPath();ctx.moveTo(25,24);ctx.lineTo(103,104);ctx.stroke()
    })
   }
   bar(pos(s,.4,r),pos(s,6.5,r),.14,pole);bar(pos(s,6.5,r),pos(s,11.3,r),.095,pole)
   const curve=[[0,10],[.75,10.75],[1.8,11.15],[3.3,11.3]]
   for(let i=1;i<4;i++)bar(pos(s,curve[i-1][1],r-curve[i-1][0]),pos(s,curve[i][1],r-curve[i][0]),.06,pole)
   bar(pos(s,11.05,r),pos(s,11.2,r-1.8),.035,pole)
   block(pos(s,11.28,r-3.75),[.34,.17,1.05],e.angle,0x3f454b)
   block(pos(s,11.18,r-3.8),[.24,.05,.7],e.angle,0xfff4d2)
  })
  // Red and white wind cones above the outer rail.
  every(750,210,s=>{
   const r=out+.23
   bar(pos(s,.4,r),pos(s,4.9,r),.085,pole)
   for(let j=0;j<5;j++)bar(pos(s,4.8-j*.08,r+j*.46),pos(s,4.72-j*.08,r+(j+1)*.46),.54-.07*j,j%2?white:0xd53a32,rounds)
  })
  // Emergency telephones and average-speed enforcement boards.
  every(500,120,s=>{
   const p=pos(s,1.85,out-.25)
   block(pos(s,.8,out-.25),[.1,1.6,.1],e.angle,pole);block(p,[.4,.75,.5],e.angle,0xe8641b)
   sheet.board([p[0]-.22*cos(e.angle),p[1]+.65,p[2]-.22*sin(e.angle)],e.angle,.55,.5,'sos',[96,88],(c,w,h)=>{c.fillStyle='#146b45';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='bold 42px sans-serif';c.fillText('SOS',w/2,h/2)})
  })
  every(1000,425,s=>{
   const p=pos(s,0,out+.02),u=[-.3*cos(e.angle),-.3*sin(e.angle)]
   sheet.board([p[0]+u[0],p[1]+4.8,p[2]+u[1]],e.angle,1.2,1.2,'100',[128,128],limitSign(100))
   sheet.board([p[0]+u[0],p[1]+3.45,p[2]+u[1]],e.angle,1.35,1.25,'camera',[176,160],(c,w,h)=>{
    c.fillStyle='#f5b324';c.fillRect(0,0,w,h);c.fillStyle='#17191b';c.font='bold 44px sans-serif';c.fillText('구간',w/2,45);c.fillText('단속중',w/2,108)
   })
  })
  at(gantries,(s,d)=>{
   for(const r of [-w-.3,edge])bar(pos(s,0,r),pos(s,7.6,r),.17,rail)
   for(const [h,o] of [[6.5,-.35],[7.5,-.35],[6.5,.35],[7.5,.35]])bar(pos(s+o,h,-w-.3),pos(s+o,h,edge),.07,rail)
   for(let r=-w,flip=0;r<edge-1;r+=1.45,flip=1-flip)bar(pos(s-.35,flip?6.5:7.5,r),pos(s-.35,flip?7.5:6.5,r+1.45),.045,rail)
   for(const r of [-3.6,.05,3.65]){
    block(pos(s-.52,7,r),[.18,.95,.95],e.angle,0x181c20)
    sheet.board(pos(s-.64,7,r),e.angle,.8,.8,'open',[96,96],laneSignal(true))
   }
   block(pos(s-.4,8.75,0),[.3,1.9,7.4],e.angle,0x22282d)
   if(abs(d)>=4300){
    const east=e.b.x>e.a.x
    sheet.board(pos(s-.57,8.75,0),e.angle,7.25,1.8,'direction'+east,[512,128],(ctx,w,h)=>{
     ctx.fillStyle='#086747';ctx.fillRect(0,0,w,h)
     ctx.strokeStyle=ctx.fillStyle='white';ctx.lineWidth=4;ctx.strokeRect(4,4,w-8,h-8)
     ctx.font='bold 49px sans-serif';ctx.fillText(east?'송도 · 연수':'영종 · 인천공항',w/2,44)
     ctx.font='bold 25px sans-serif';ctx.fillText(east?'Songdo    Yeonsu':'Yeongjong   Incheon Airport',w/2,96)
     ctx.font='bold 62px sans-serif';for(const x of [45,w-45])ctx.fillText('↑',x,68)
    })
    return
   }
   const text=e.b.x>e.a.x?[['인천대교 구간단속 100km/h','#ffb52e'],['안전거리 확보 · 강풍 주의','#38e07b']]:[['인천국제공항 · 영종','#38e07b'],['인천대교 요금소 전방 서행','#ffb52e']]
   sheet.board(pos(s-.57,8.75,0),e.angle,7.1,1.65,'vms'+(e.b.x>e.a.x),[512,119],led(text,42))
  })
  // Each carriageway stands on its own column line.
  at(supports,(s,d)=>{
   const p=pos(s,0,mid),y=p[1],[x,,z]=p,D=abs(d),a=e.angle
   if(y<4.5)return
   const depth=girderDepth(d),top=y-depth
   if(D<1629.5){
    const long=D<800?4.6:3.6
    for(let h=4;h<top;h+=6){
     const g=min(6,top-h)
     block([x,h+g/2,z],[long,g,6.4],a,Math.round(h/6)%2?concrete:0xb7af9d)
    }
    // Pile caps stand clear of the water at low tide.
    block([x,2.6,z],[11,2.8,14],a,0x9c968a)
    for(const u of [-3.6,3.6])for(const v of [-4.6,0,4.6]){
     const X=x+u*cos(a)-v*sin(a),Z=z+u*sin(a)+v*cos(a)
     bar([X,-6,Z],[X,1.3,Z],1.15,0x77736a,rounds)
    }
   }else{
    bar([x,-5,z],[x,top+.1,z],1.55,0xaaa798,rounds)
    if(top>4)bar([x,-3,z],[x,.7,z],1.58,0x7c5f4a,rounds)
   }
  })
 }

 // ---- Cable-stayed section, in the straight frame of the main span ----
 const {pos,attachment,angle}=frame
 // Tapered concrete shaft in 4 m lifts; rings are [height, offset, half width, half length].
 function shaft(d,rings,side=1){
  for(let i=1;i<rings.length;i++){
   const [a,b]=[rings[i-1],rings[i]],n=max(1,Math.round((b[0]-a[0])/4))
   for(let k=0;k<n;k++){
    const [p,q]=[k/n,(k+1)/n].map(t=>a.map((v,j)=>v+(b[j]-v)*t))
    const ring=([h,r,w,l])=>[[-l,-w],[l,-w],[l,w],[-l,w]].map(([u,v])=>pos(d+u,h,side*r+v))
    const A=ring(p),B=ring(q),tone=[0xc3bba9,0xbbb3a1,0xc7c0af][Math.round(p[0]/4)*7%3]
    for(let j=0;j<4;j++)quad(A[j],A[(j+1)%4],B[(j+1)%4],B[j],tone)
   }
  }
  const [h,r,w,l]=rings.at(-1)
  quad(pos(d-l,h,side*r-w),pos(d+l,h,side*r-w),pos(d+l,h,side*r+w),pos(d-l,h,side*r+w),concrete)
 }
 const lines=[]
 // Concrete-filled sheet pile cells that take a ship's impact before the pile caps.
 function dolphins(d,list){
  for(const [u,v] of list){
   const [x,,z]=pos(d+u,0,v)
   bar([x,-8,z],[x,1.6,z],12.5,0x6d6a62,rounds);bar([x,1.6,z],[x,3,z],12.7,0xaaa497,rounds)
  }
 }
 for(const dir of [-1,1]){
  const d=dir*c.span/2,deck=attachment(d,1)[1]-.3,knee=deck-5
  // The legs lean outwards up to the crossbeam, then close into a single shaft.
  for(const s of [-1,1]){
   shaft(d,[[7,15.2,4.6,6.6],[knee,19.6,3.1,4.9],[deck+2,19.4,2.8,4.6],[160,2.75,2.75,3.9]],s)
   shaft(d,[[3,15.2,11,13],[7,15.2,5.4,7.4]],s)
   block(pos(d,.5,s*15.2),[32,5,28],angle,0x9c968a)
  }
  shaft(d,[[160,0,5.5,3.9],[181,0,3.7,3.6],[232,0,3.6,3.4],[238.5,0,3.6,3.4]])
  block(pos(d,deck-6.4,0),[7.4,5.6,36],angle,shade)
  for(const s of [-1,1]){
   for(const y of [214,238.7])block(pos(d+dir*3.1,y+.4,s*3.2),[.5,.8,.5],angle,0xe12a24)
   bar(pos(d,238.5,s*2.8),pos(d,243,s*2.8),.09,pole)
   // Inspection platforms at deck level.
   block(pos(d,deck-3.2,s*23.6),[8,.2,2],angle,rail)
   for(const u of [-4,0,4])bar(pos(d+u,deck-3.1,s*24.5),pos(d+u,deck-2,s*24.5),.06,rail)
   for(const h of [-2.6,-2])bar(pos(d-4,deck+h,s*24.5),pos(d+4,deck+h,s*24.5),.05,rail)
   for(const sign of [-1,1])stays.forEach((reach,i)=>{
    const m=d+sign*reach[sign===dir?1:0]
    const [x,y,z]=attachment(m,s,shoulder+.75)
    const top=pos(d+sign*3.2,177+i*2.15,s*2.2)
    bar(top,[x,y,z],.115,0xeceae2);lines.push(...top,x,y,z)
    const lean=[0,1,2].map(k=>[x,y,z][k]+(top[k]-[x,y,z][k])*min(1,2.6/hypot(top[0]-x,top[1]-y,top[2]-z)))
    bar([x,y-.5,z],lean,.24,white);bar([x,y-.9,z],[x,y+.3,z],.4,white)
    if(i%2){
     // Floodlights that wash the stays at night.
     const [X,Y,Z]=attachment(m+3,s,shoulder+.7)
     bar([X,Y-.3,Z],[X,Y+2.5,Z],.09,white)
     block([X,Y+2.85,Z],[.6,.62,.55],angle,0x24292d)
    }
   })
  }
  const ring=Array.from({length:12},(_,i)=>{const a=(i+.5)*PI/6;return [34*cos(a),60*sin(a)]})
  dolphins(d,ring)
  for(const reach of [260,340])dolphins(d+dir*reach,[[0,-31],[0,31],[-22,-14],[-22,14],[22,-14],[22,14]].filter(([u])=>!u||(reach===260)===(u*dir<0)))
 }
 // One-pixel cores keep the thin stays continuous from across the channel.
 const cores=new T.BufferGeometry();cores.setAttribute('position',new T.Float32BufferAttribute(lines,3))
 group.add(new T.LineSegments(cores,new T.LineBasicMaterial({color:0xd9d8d0,transparent:true,opacity:.6})))
 sheet.finish(group)
}

// The protected side faces the housing north-east of Yeongjong IC.
// Independent mesh so it remains visible beyond the sea bridge's draw radius.
export function approachWall(scene,net,kit){
 const group=new T.Group()
 group.name='yeongjong-ic-screen'
 const {block,bar,quad}=kit
 let view,spacing=0
 for(const e of net.edges){
  if(e.name!=='인천대교고속도로'||e.width<10||e.a.x<e.b.x||e.a.x>545||e.b.x< -554)continue
  const r=e.width/2+1.3
  const p=(s,h,d=r)=>{
   const x=e.a.x+cos(e.angle)*s-sin(e.angle)*d,z=e.a.z+sin(e.angle)*s+cos(e.angle)*d
   return [x,roadHeight(e,s,x,z)+h,z]
  }
  if(e.a.x>=320&&e.b.x<320)view=[...p((320-e.a.x)/cos(e.angle),2.6,-2),e.angle+.13,-.02,'영종IC 방음벽']
  const n=Math.ceil(e.length/3.8)
  for(let i=0;i<n;i++){
   const a=i*e.length/n,b=(i+1)*e.length/n
   const median=-e.width/2-.65
   for(const offset of [-.25,.25])quad(p(a,-.25,median+offset),p(b,-.25,median+offset),p(b,1.1,median+offset),p(a,1.1,median+offset),concrete)
   quad(p(a,1.1,median-.25),p(b,1.1,median-.25),p(b,1.1,median+.25),p(a,1.1,median+.25),0xd7d5cc)
   if(spacing<=0){
    const d=r-.5
    bar(p(a,0,d),p(a,11,d),.16,pole)
    bar(p(a,10.4,d),p(a,11.3,d-3),.1,pole)
    bar(p(a,9.7,d),p(a,10.85,d-1.5),.07,pole)
    block(p(a,11.3,d-3.4),[.48,.19,1.05],e.angle,0x414b53)
    block(p(a,11.18,d-3.4),[.38,.06,.87],e.angle,white)
    spacing+=44
   }
   spacing-=b-a
   const panel=(low,high,col)=>quad(p(a,low),p(b,low),p(b,high),p(a,high),col)
   panel(-.35,.75,shade);panel(.75,1.53,0x384553)
   panel(1.53,2.84,0xd4d6d1);panel(2.84,3.48,0x6096be)
   panel(3.48,4.95,0xdadcd7);panel(4.95,6.1,0x92aeb8)
   block(p(a,3),[.14,6.3,.22],e.angle,rail)
   for(const h of [1.53,4.95,6.1])bar(p(a,h),p(b,h),.12,0xe1e4e0)
   for(let j=1;j<5;j++){
    const s=a+(b-a)*j/5
    bar(p(s,1.55,r-.03),p(s,4.94,r-.03),.036,0x9ca9ac)
   }
  }
 }
 kit.finish(group);scene.add(group)
 return view
}
