import * as T from '../../node_modules/three/build/three.module.js'
import {panel} from './library.js'

// 영종구청 총무과, 청사안내 (2026-08-24, 공공누리 제1유형)
// https://www.yeongjong.go.kr/main/content/view.do?sn=888
// Each wing follows the diagram from top to bottom. 4F has a central office.
export const officePlans={
 3:[['대중교통과','민원지적과'],['세무1과','세무2과']],
 4:[[],['기획예산실','총무과'],'감사실'],
 5:[['안전관리과','경제지원과','미래사업추진단'],['홍보미디어실','문화관광체육과']],
 6:[['재무과','교통행정과'],['환경위생과','자원순환과']],
 7:[['가족복지과','복지정책과','평생교육과'],['생활보장과','노인장애인과']],
 8:[['건설과','공원녹지과'],['건축과','도시계획과']]
}
export function officeHall(n){
 const scene=new T.Scene(),o=new T.Object3D(),items=[],blocks=[],seats=[],labels=[]
 const plan=officePlans[n],landing=!plan&&n!==1&&n!==10
 const half=landing?8:21,level=n?n+'F':'B1'
 const navy=0x173956,wood=0xc39869,white=0xf8f6ed,steel=0x96a6b0
 const accent=[0x335b77,0x104d79,0x335b77,0x096f87,0x345289,0x796152,0x236d64,0x84526f,0x39658c,0x335b77,0x234c76][n]
 const bg='#'+accent.toString(16).padStart(6,'0')
 scene.add(new T.HemisphereLight(0xfffdf7,0xd7e1ed,2.12))
 const sun=new T.DirectionalLight(0xfff3e1,1.16);sun.position.set(3,9,4);scene.add(sun)
 function box(x,y,z,w,h,d,color,solid=false){
  o.position.set(x,y,z);o.scale.set(w,h,d);o.updateMatrix()
  items.push([o.matrix.clone(),new T.Color(color)])
  if(solid)blocks.push([x,z,w/2,d/2])
 }
 function sign(text,x,y,z,w,h,angle=0,color=bg){
  panel(scene,text,x,y,z,w,h,color,'#ffffff',angle)
 }
 function bench(x,z,count){
  for(let i=0;i<count;i++){
   const u=x+(i-(count-1)/2)*.75
   box(u,.42,z,.69,.13,.6,accent,true)
   box(u,.76,z+.28,.69,.61,.1,accent)
   box(u,.2,z,.15,.4,.42,steel)
   seats.push({x:u,z,yaw:-Math.PI/2})
  }
 }
 function counter(x,z,w){
  box(x,.46,z,w,.92,.78,wood,true)
  box(x,.94,z,w+.09,.09,.91,white)
  box(x,.18,z+.4,w,.14,.03,navy)
  for(const u of [-.26,.26]){
   box(x+u*w,1.13,z,.1,.36,.13,steel)
   box(x+u*w,1.39,z,.69,.46,.1,navy)
   box(x+u*w,1.39,z+.06,.61,.37,.025,0x88b2c9)
  }
 }
 box(0,-.1,0,2*half,.2,19,0xe2ded6)
 box(0,3.62,0,2*half,.24,19,white)
 for(const s of [-1,1]){
  box(half*s,1.75,0,.18,3.5,19,white)
  box(0,1.75,9.5*s,half*2,3.5,.18,white)
  if(!landing)for(let x=-19;x<=19;x+=2){
   if(s>0&&Math.abs(x)<3)continue
   box(x,1.84,s*9.38,1.89,2.14,.08,0x92b2cb)
   box(x,1.98,s*9.3,1.89,.07,.08,steel)
   box(x,2.81,s*9.23,1.93,.23,.14,white)
  }
 }
 for(let x=1-half;x<half;x+=2)box(x,.002,0,.016,.004,19,0xbdbbb9)
 for(let z=-9;z<=9;z+=2)box(0,.002,z,half*2,.004,.016,0xbdbbb9)
 for(let x=2-half;x<half;x+=4)for(let z=-7;z<=8;z+=3.5){
  box(x,3.48,z,2.3,.04,.66,steel)
  box(x,3.44,z,2.22,.04,.57,0xffffff)
 }
 function lift(x,z){
  box(x,1.52,z,2.5,3.04,.23,navy)
  for(const s of [-1,1])box(x+s*.51,1.26,z+.14,.99,2.5,.12,steel)
  sign('▲  '+level+'  ▼',x,2.79,z+.15,1.51,.36,0,'#1b3043')
  box(x+1.15,1.27,z+.16,.11,.33,.1,0xe4ae48)
 }
 if(n===1){
  box(0,1.75,-9.19,9,3.5,.78,white,true)
  for(const x of [-3,0,3])lift(x,-8.98)
  sign('영종구청   YEONGJONG-GU OFFICE',-2,3.02,-4.5,8,.81)
  counter(-6,1,5)
  sign('종합안내',-6,.59,1.41,3,.46)
  for(const x of [-12,12])bench(x,4,6)
  for(let i=0;i<6;i++){
   const f=i+3
   sign(f+'F   '+officePlans[f].flat().join('  ·  '),7,2.76-.4*i,-1.82,8,.38,0,i%2?'#22537a':'#153753')
  }
  box(7,1.72,-2,8.3,3.4,.3,navy,true)
  box(0,.013,0,.33,.02,18,accent)
  for(const x of [-.82,.82])box(x,1.43,9.21,1.59,2.86,.16,0x51788a)
  sign('출구   EXIT',0,2.98,9.1,3.45,.49,Math.PI,'#06684d')
  labels.push(['안내',-6,1],['층별 안내',7,-2],['승강기',0,-7])
 }else if(landing){
  lift(0,-4)
  box(0,1.75,-4.31,16,3.5,.3,white,true)
  sign(level+'   승강기 홀',0,2.85,.2,4.9,.69)
  bench(-4,3,4);bench(4,3,4)
  labels.push(['승강기',0,-3])
 }else if(n===10){
  box(0,.19,-6.9,26,.38,5,wood,true)
  box(0,1.85,-9,24,3.3,.4,navy)
  for(let i=-9;i<=9;i++)box(i,1.65,-8.68,.05,3,.07,wood)
  sign('영종구청    대회의실',0,2.38,-8.59,9,.97)
  box(-6,1,-5.6,1.2,1.25,.8,wood)
  for(const z of [-2,.75,3.5,6.25])for(const x of [-10,-4,4,10]){
   bench(x,z,6)
   box(x,.71,z-.66,4.8,.09,.48,wood,true)
   for(const s of [-1,1])box(x+2*s,.35,z-.66,.13,.7,.33,steel)
  }
  labels.push(['대회의실',0,-6])
 }else{
  // Lift, washrooms and stair enclosure leave two parallel passages.
  const wide=n===3
  for(const [x,w] of [[wide?-5.1:-4,wide?7.4:5.2],[3.1,2.8]]){
   box(x,1.75,2.35,w,3.5,3.35,0xd6d3c8,true)
   box(x,.28,4.05,w,.52,.09,wood)
  }
  lift(-2.85,4.08)
  sign('화장실',wide?-6.4:-5.45,2.17,4.09,1.79,.48)
  box(3.1,1.22,4.06,1.61,2.44,.11,steel)
  sign('계단',3.1,2.68,4.13,1.61,.39)
  labels.push(['승강기',-4,2.5],['계단',3.1,2.5])
  const left=wide?11.3:8.3,right=wide?10.3:7.6
  function wing(names,s,bound){
   const wall=s*bound,w=half-bound,cx=s*(bound+w/2)
   if(!names.length)return
   const cuts=names.length===3?[-6.3,-.9,4.7,9.4]:n===4?[-6.3,3,9.4]:[-6.3,.65,9.4]
   names.forEach((name,i)=>{
    const a=cuts[i],b=cuts[i+1],mid=(a+b)/2
    const door=names.length===3&&i===1?mid:mid+.62
    box(cx,1.75,a,w,3.5,.15,white,true)
    for(const [lo,hi] of [[a,door-1],[door+1,b]]){
     const z=(lo+hi)/2
     box(wall,1.75,z,.18,3.5,hi-lo,white,true)
     box(wall-s*.11,1.46,z,.08,1.31,hi-lo-.1,0xa8bfc9)
    }
    box(wall,3,door,.22,1,2.1,accent)
    for(const edge of [-1,1])box(wall,1.25,door+edge,.24,2.5,.12,wood)
    sign(name,wall-s*.16,2.94,door,2.78,.54,-s*Math.PI/2)
    sign(name,cx,2.39,a+.12,Math.min(5,w-.5),.74)
    const deskX=s*(bound+4.8)
    counter(deskX,mid-.61,4.4)
    if(wide){
     sign(i?'02':'01',deskX,2.13,mid-.61,.86,.46)
     bench(deskX,mid+1.61,4)
    }
    for(let j=0;j<3;j++)box(s*(half-.53),.79,mid-1+j,.82,1.58,.93,wood,true)
    labels.push([name,cx,mid])
   })
   sign((s<0?'◀  ':'')+names.join(' · ')+(s>0?'  ▶':''),.48+s*1.93,3.06,4.34,3.06,.46)
   bench(s*(bound-2.77),7.91,4)
  }
  wing(plan[0],-1,left);wing(plan[1],1,right)
  if(plan[2]){
   for(const x of [-4.5,3])box(x,1.75,-1.65,5.37,3.5,.18,white,true)
   for(const x of [-7.2,5.7])box(x,1.75,-4.66,.18,3.5,6,white,true)
   box(-.75,1.75,-7.66,13,3.5,.18,white,true)
   sign(plan[2],-.75,2.81,-1.51,3.6,.59)
   counter(-1,-5,5)
   labels.push([plan[2],-.75,-5])
  }
  box(0,.014,4.91,1.5,.018,8.8,accent)
  box(0,.013,5.18,right+left,.015,.25,accent)
  sign(level,.48,3.06,4.34,.74,.46)
  box(.48,3.06,4.26,7,.54,.1,navy)
 }
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),items.length)
 items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)})
 scene.add(mesh)
 function free(f,x,z){
  return Math.abs(x)<half-.38&&z>(landing?-3.53:-9.05)&&z<9.06&&!blocks.some(([u,v,w,d])=>Math.abs(x-u)<w+.26&&Math.abs(z-v)<d+.26)
 }
 function mini(canvas,h,yaw){
  const c=canvas.getContext('2d')
  c.save();c.fillStyle='#19344a';c.fillRect(0,0,300,300)
  c.translate(150,150);c.scale(6.8,6.8);c.fillStyle='#eee9dd';c.fillRect(-half,landing?-4:-9.5,2*half,landing?13.5:19)
  c.fillStyle='#8d9da5'
  for(const [x,z,w,d] of blocks)c.fillRect(x-w,z-d,2*w,2*d)
  c.font='bold 1.76px sans-serif';c.textAlign='center'
  for(const [name,x,z] of labels){
   const w=Math.min(10.3,name.length*1.8+.6)
   c.fillStyle=bg;c.fillRect(x-w/2,z-1.2,w,2.5)
   c.fillStyle='white';c.fillText(name,x,z+.63,w-.32)
  }
  c.translate(h.x,h.z);c.rotate(yaw);c.fillStyle='#fb522f';c.beginPath()
  c.moveTo(1.48,0);c.lineTo(-1,.94);c.lineTo(-1,-.94);c.fill();c.restore()
 }
 const title=plan?plan.flat().join(' · '):landing?'승강기 홀':n===1?'종합안내 · 민원 업무 3층':'대회의실'
 return {scene,title,seats,mini,free,exitY:215,nearest(){},video(){}}
}
