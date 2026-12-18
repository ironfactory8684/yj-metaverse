import * as T from '../../node_modules/three/build/three.module.js'
import {panel} from './library.js'

// 영종구청 총무과, 용유별관 1층 안내도 (2026-07-15, 공공누리 제1유형)
// https://www.yeongjong.go.kr/main/content/view.do?sn=921
// The four desks share the open space east of the two corridor openings.
// Furniture, vertical circulation and the 2F meeting room are illustrative.
export function yongyuHall(n){return civicInterior(n,false)}
export function yongyuCenterHall(n){return civicInterior(n,true)}

function civicInterior(n,center){
 const first=n===1,scene=new T.Scene(),items=[],blocks=[],seats=[],labels=[],o=new T.Object3D()
 const white=0xf7f5eb,blue=0x285981,steel=0x81909c,ink=0x253d51,oak=0xc29467
 const title=first?center?'통합민원 · 복지상담':'세무1과 · 건축과 · 해양수산과 · 도시농업과':'회의실'
 scene.add(new T.HemisphereLight(0xfffbf6,0xe3e6e5,2))
 const sun=new T.DirectionalLight(0xfff1d6,1.21);sun.position.set(5,10,4);scene.add(sun)
 function box(x,y,z,w,h,d,c,solid=false){
  o.position.set(x,y,z);o.scale.set(w,h,d);o.updateMatrix()
  items.push([o.matrix.clone(),new T.Color(c)])
  if(solid)blocks.push([x,z,w/2,d/2])
 }
 function sign(text,x,y,z,w,h,a=0,bg='#21527a'){
  panel(scene,text,x,y,z,w,h,bg,'#ffffff',a)
 }
 function bench(x,z,count){
  for(let i=0;i<count;i++){
   const u=x+(i-(count-1)/2)*.76
   box(u,.45,z,.7,.13,.57,blue,true)
   box(u,.77,z+.27,.7,.62,.12,blue)
   box(u,.21,z,.15,.42,.37,steel)
   seats.push({x:u,z,yaw:-Math.PI/2})
  }
 }
 function wall(x,z,w,d){
  box(x,1.64,z,w,3.28,d,white,true)
  box(x,.18,z,w+.03,.36,d+.03,steel)
 }
 box(3,-.06,3,30,.12,13,0xe9e4d9)
 box(3,3.4,3,30,.2,13,white)
 for(const x of [-12,18])wall(x,3,.18,13)
 for(const z of [-3.5,9.5]){
  wall(3,z,30,.18)
  for(let x=-6;x<18;x+=3){
   if(x===0&&z>0)continue
   const v=z>0?9.38:-3.38
   box(x,1.92,v,2.21,1.62,.08,0x9fbed1)
   box(x,1.92,v,.07,1.63,.13,steel)
   for(let i=0;i<4;i++)box(x,2.73-i*.09,v,2.28,.068,.19,white)
  }
 }
 for(let x=-11;x<18;x+=2)box(x,.003,3,.018,.004,13,0xcac7be)
 for(let z=-3;z<10;z+=2)box(3,.003,z,30,.004,.018,0xcac7be)
 for(let x=-10;x<18;x+=4)for(const z of [-1,3,7]){
  box(x,3.25,z,2.1,.09,.68,steel)
  box(x,3.19,z,2.02,.04,.59,0xffffff)
 }
 if(center){
  centerRooms({first,box,wall,bench,sign,labels,white,oak,ink,blue,steel})
 }else{
  // L-shaped restrooms in the northwest corner.
  wall(-10,-2.3,4,2.4);wall(-10.8,.91,2.4,4)
  for(const [x,z] of [[-8.98,-1],[-10.8,3]]){
   box(x,1.18,z,1.36,2.36,.13,oak)
   sign('화장실',x,2.6,z+.09,1.77,.39)
   labels.push(['화장실',x,z-1])
  }
  wall(-5,-2.34,3.7,2.32)
  for(const x of [-5.53,-4.47])box(x,1.21,-1.11,1.02,2.42,.17,steel)
  sign(n+'F   승강기',-5,2.69,-1,2.5,.42)
  labels.push(['승강기',-5,-2])
  for(let i=0;i<9;i++)box(-1.91,.09*(i+1),-.5-i*.31,1.79,.18*(i+1),.32,0xb5b6b6,true)
  box(-1.91,2.1,-3.28,1.84,2.33,.15,ink)
  sign('계단',-1.9,2.64,-.54,1.62,.44)
  labels.push(['계단',-1.8,-2])
  if(first){
   for(const x of [-.8,.8])box(x,1.41,9.32,1.54,2.82,.12,0x668699)
   sign('출구   EXIT',0,2.99,9.18,3.12,.46,Math.PI,'#126b57')
   wall(11.6,-1.24,12.8,.15)
   for(const [lo,hi] of [[-1.24,2.14],[3.57,8.05]]){
    wall(5.2,(lo+hi)/2,.15,hi-lo)
    box(5.2,1.52,(lo+hi)/2,.18,1.18,hi-lo-.28,0xaac1c4)
   }
   for(const z of [2.85,8.72]){
    sign('종합민원실',5.09,2.82,z,2.26,.42,-Math.PI/2)
    box(5.2,3,z,.2,.6,1.48,blue)
    box(2.62,.012,z,5.3,.02,.16,blue)
   }
   box(0,.012,5.79,.16,.02,6.1,blue)
   sign('종합민원실    ▶',.12,2.99,4.24,3.5,.46)
   for(const x of [.28,3.4])box(x,2.43,2.48,.026,1.72,.026,steel)
   box(1.84,2.07,2.49,3.63,.79,.05,ink)
   sign('세무1과  ·  건축과    ▶',1.84,2.26,2.52,3.6,.34,0,'#426571')
   sign('해양수산과  ·  도시농업과    ▶',1.84,1.88,2.52,3.6,.34,0,'#426571')
   bench(-5,6.63,5);bench(-5,4.27,5)
   for(const [x,z,name,team] of [[8.9,.78,'세무1과','세무지원팀'],[15,.78,'건축과','건축지도팀'],[8.9,5.96,'해양수산과','해양수산팀'],[15,5.96,'도시농업과','농축산팀']]){
    box(x,.45,z,4.38,.9,.84,oak,true)
    box(x,.94,z,4.5,.09,.97,white)
    box(x,.25,z+.43,4.31,.15,.04,blue)
    sign(name,x,2.64,z,3.38,.65)
    sign(team,x,.61,z+.45,2.08,.42)
    for(const s of [-1,1]){
     box(x+s,3.08,z,.032,.4,.032,steel)
     box(x+s,1.14,z,.1,.34,.13,ink)
     box(x+s,1.44,z,.77,.52,.09,ink)
     box(x+s,1.44,z+.05,.66,.41,.03,0x86b7d1)
    }
    labels.push([name,x,z])
   }
   for(const x of [2.69,-8.63]){
    box(x,.39,.01,.74,.78,.74,oak,true)
    for(let k=-1;k<=1;k++)box(x+.16*k,1.12,0,.19,1.2-.27*Math.abs(k),.36,0x658657)
   }
  }else{
   wall(3.95,-.31,.17,6.39);wall(3.95,7.38,.17,4.24)
   sign('회의실   ▶',.67,2.99,4.24,3.7,.46)
   sign('회의실',3.84,2.79,4.07,2.48,.54,-Math.PI/2)
   box(10.94,1.95,-3.11,9.72,2.54,.2,ink)
   sign('영종구청 용유별관   ·   회의실',10.94,1.95,-2.98,9.45,2.26)
   for(const x of [7.97,14.06])for(const z of [1.35,4.35,7.35]){
    box(x,.77,z,4.15,.11,.76,oak,true)
    for(const s of [-1,1])box(x+s*1.8,.36,z,.12,.72,.57,steel)
    bench(x,z+.85,5)
   }
   labels.push(['회의실',11,3])
  }
 }
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),items.length)
 items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
 scene.add(mesh)
 function free(f,x,z){
  return !blocks.some(([u,v,w,d])=>Math.abs(x-u)<w+.26&&Math.abs(z-v)<d+.26)&&x> -12&&x<18&&z> -3.5&&z<9.5
 }
 function mini(canvas,h,yaw){
  const c=canvas.getContext('2d')
  c.save();c.fillStyle='#193449';c.fillRect(0,0,300,300)
  c.translate(123,123);c.scale(9,9);c.fillStyle='#f5efe2';c.fillRect(-12,-3.5,30,13)
  c.fillStyle='#8b9ea6'
  for(const [x,z,w,d] of blocks)c.fillRect(x-w,z-d,2*w,2*d)
  c.textAlign='center';c.font='bold 1.15px sans-serif'
  for(const [name,x,z] of labels){
   const w=!center&&x<0?3.2:5.95
   c.fillStyle='#21527a';c.fillRect(x-w/2,z-.9,w,1.8)
   c.fillStyle='white';c.fillText(name,x,z+.42,w-.24)
  }
  c.translate(h.x,h.z);c.rotate(yaw);c.fillStyle='#ff512d';c.beginPath()
  c.moveTo(1.22,0);c.lineTo(-.8,.76);c.lineTo(-.8,-.76);c.fill();c.restore()
 }
 return {scene,title,seats,mini,free,exitX:123,exitY:211,nearest(){},video(){}}
}

// 용유동 민원·복지 업무 및 2층 회의실. Interior partitions and furniture are estimates.
function centerRooms({first,box,wall,bench,sign,labels,white,oak,ink,blue,steel}){
 function table(x,z,w){
  box(x,.78,z,w,.1,.9,oak,true)
  for(const i of [-1,1])box(x+i*(w/2-.19),.37,z,.12,.74,.74,steel)
 }
 function overhead(text,x,z,w,bg){
  for(const i of [-1,1])box(x+i*w*.4,2.99,z,.03,.61,.03,steel)
  sign(text,x,2.4,z,w,.6,0,bg)
 }
 for(const x of [-10.9,16.9]){
  box(x,.34,7,.71,.68,.71,oak,true)
  for(let i=-2;i<=2;i++)box(x+i*.18,1.15,7,.24,1.83-.38*Math.abs(i),.51,0x537958)
 }
 if(first){
  for(const i of [-1,1])box(i*.87,1.43,9.31,1.7,2.86,.13,0x577888)
  sign('출구   EXIT',0,2.97,9.19,3.4,.45,Math.PI,'#126b57')
  for(const [x,name] of [[-6,'주민등록'],[-2,'인감 · 제증명'],[2,'통합민원'],[6,'복지상담']]){
   const welfare=x===6
   box(x,.45,0,3.98,.9,.94,oak,true)
   box(x,.92,0,4,.1,1.08,white)
   box(x,.27,.48,3.98,.14,.03,welfare?0x26796f:blue)
   overhead(name,x,0,3.73,welfare?'#176954':'#245675')
   labels.push([name,x,-1])
   box(x-.88,1.14,0,.15,.34,.14,ink)
   box(x-.88,1.41,0,.87,.53,.11,ink)
   box(x-.88,1.41,.066,.73,.4,.03,0x719ab0)
   box(x+.48,.99,.21,.42,.03,.54,white)
   box(x+1.7,1.26,0,.07,.6,.87,0x99b7bf)
   bench(x,1.22,1)
  }
  for(const x of [4,8])box(x,1,.21,.11,2,4.3,0xb1cbc9,true)
  wall(12,-1,7.8,.16)
  sign('복지상담',12,2.34,-.89,3.45,.6,0,'#176954')
  table(12,1.2,3.2);bench(12,2.1,2)
  labels.push(['상담석',12,1.3])
  for(const z of [4,6.34])bench(4.8,z,5)
  labels.push(['대기석',4.8,5])
  table(-4.4,5,4.2)
  for(let i=0;i<5;i++){
   const x=-6+i*.8
   box(x,.86,4.97,.49,.06,.61,white)
   for(let j=0;j<5;j++)box(x,.894,4.8+j*.07,.32,.005,.009,steel)
   box(x+.29,.86,5,.025,.03,.34,ink)
  }
  overhead('민원서식 작성대',-4.4,5,2.9)
  labels.push(['작성대',-4.4,5])
  box(-10,1,1,1.38,2,.96,white,true)
  box(-10,1.32,1.5,1.17,.82,.08,ink)
  box(-10,1.32,1.56,.96,.62,.05,0x4f9cbf)
  box(-10,.63,1.51,.87,.14,.1,ink)
  sign('무인민원발급기',-10,1.87,1.51,1.36,.28)
  labels.push(['발급기',-9,2.8])
 }else{
  wall(11,2,.19,11)
  sign('외부 계단   ▶',9,2.75,7.1,2.75,.4)
  box(16,1.3,9.31,2.46,2.6,.14,oak)
  labels.push(['계단',15,8])
  box(0,1.67,-3.1,12,3.28,.28,0x825739)
  for(let i=-19;i<=19;i++)box(i*.3,1.67,-2.93,.06,3.25,.1,oak)
  box(0,1.91,-2.78,7.68,2.5,.17,ink)
  box(0,1.91,-2.68,7.46,2.27,.06,0x21527a)
  sign('용유동 행정복지센터',0,2.36,-2.63,5.85,.71)
  sign('회  의  실',0,1.55,-2.63,3.04,.66)
  box(-4.7,.62,-1.7,1.23,1.24,.77,oak,true)
  box(-4.7,1.48,-1.7,.04,.48,.04,ink)
  for(const x of [-5.6,0,5.6])for(const z of [.1,2.78,5.46]){
   table(x,z,4)
   bench(x,z+.85,4)
   for(const i of [-1,1])box(x+i,.85,z,.52,.04,.36,white)
  }
  labels.push(['회의실',0,2.8])
 }
}
