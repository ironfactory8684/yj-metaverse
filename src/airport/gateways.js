import * as T from '../../node_modules/three/build/three.module.js'
const {sin,cos,PI}=Math
// Local +Z faces the public approach. Road anchors are in island metres.
export const sites=[
 ['t1','인천공항 제1터미널 출발 3F',-4299,4584,.63,25],
 ['t2','인천공항 제2터미널 출발 3F',-5860,2415,.63-PI,27],
 ['paradise','파라다이스시티',-4005,5781,-2.14,43],
 ['inspire','인스파이어',-9833,2879,-.05,155]
].map(([key,label,x,z,a,d],i)=>{
 const X=x-d*sin(a),Z=z-d*cos(a)
 function view(u,v,h,y,name,target=0){
  return [X+u*cos(a)+v*sin(a),h,Z-u*sin(a)+v*cos(a),Math.atan2(-v,target-u)-a,.045+(y-h)/Math.hypot(target-u,v),name]
 }
 const views=[null,...(i<2?[view(i?27:-34,i?63:47,12,i?23:18,'3F 출발'),view(9,35,2.3,3.4,'1F 도착',-24),view(35,192,76,14,'여객터미널 전경')]:
 i===2?[view(-7,87,4,18,'호텔 정면'),view(7,31,2,6,'호텔 현관'),view(-28,159,62,15,'리조트 전경')]:
 [view(4,162,5,24,'리조트 정면'),view(-23,62,3,12,'호텔 입구'),view(85,310,91,19,'리조트 전경')])]
 return {key,label,x,z,a,X,Z,views}
})
export function prepareGateways(data){
 const removed=new Set(['-4049.2,5859.2','-4066.1,5867.7','-3929,5734.9','-9901.4,2710.8','-9611,2791','-9663.8,2758.5','-9730.7,2884.6','-3973.2,5840.5','-9879.2,2729.2'])
 data.buildings=data.buildings.filter(([,ring])=>!removed.has(ring[0].join(',')))
}
export function outsideGateways(x,z){
 for(const s of sites){
  const dx=x-s.X,dz=z-s.Z
  if(Math.abs(dx)>450||Math.abs(dz)>450)continue
  const u=dx*cos(s.a)-dz*sin(s.a),v=dx*sin(s.a)+dz*cos(s.a)
  if(s.key[0]==='t'){
   const r=s.key==='t1'?430:980,d=Math.hypot(u,r-v)
   if(d>r-.5&&d<r+88&&Math.abs(Math.atan2(u,r-v))<(r>500?.26:.55))return false
  }else if(s.key==='paradise'){
   if(Math.abs(u)<28&&v>-14&&v<10.5||Math.abs(u)<100&&Math.abs(v-.76*(Math.abs(u)-57)+14)<15)return false
  }else if(Math.abs(u)<36&&Math.abs(v)<13.5||Math.abs(u)<180&&v< -8&&v> -34)return false
 }
 return true
}
export function gateways(scene,x,z){
 let active
 for(const s of sites){
  const r=Math.hypot(x-s.x,z-s.z)
  if(r<1550&&!s.group)s.group=build(scene,s)
  if(s.group)s.group.visible=r<1550
  if(r<340)active=s.views
 }
 return active
}
function build(scene,s){
 const g=new T.Group(),blocks=[],o=new T.Object3D()
 scene.add(g);g.position.set(s.X,0,s.Z);g.rotation.y=s.a
 const white=0xe5e8e7,silver=0xb2bec4,steel=0x485563,gold=0xe2b376,ink=0x242536
 function box(x,y,z,w,h,d,c,a=0,roll=0){
  o.position.set(x,y,z);o.rotation.set(0,a,roll,'YXZ');o.scale.set(w,h,d);o.updateMatrix()
  blocks.push([o.matrix.clone(),new T.Color(c)])
 }
 function panel(x,y,z,w,h,a,paint,lit=false){
  const canvas=document.createElement('canvas')
  canvas.width=lit?768:w<20?256:1024;canvas.height=Math.max(96,Math.round(canvas.width*h/w))
  const c=canvas.getContext('2d');paint(c,canvas.width,canvas.height)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const mat=lit?new T.MeshBasicMaterial({map,transparent:true}):new T.MeshStandardMaterial({map,roughness:.28})
  const m=new T.Mesh(new T.PlaneGeometry(w,h),mat)
  m.position.set(x,y,z);m.rotation.y=a;g.add(m)
 }
 function sign(x,y,z,w,h,text,bg,color='#fff',a=0){
  panel(x,y,z,w,h,a,(c,W,H)=>{
   if(bg){c.fillStyle=bg;c.fillRect(0,0,W,H)}
   c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
   c.font='bold '+H*.75+'px sans-serif';c.fillText(text,W/2,H*.53,W*.94)
  },true)
 }
 function glass(x,y,z,w,h,a,n,m,warm=false){
  panel(x,y,z,w,h,a,(c,W,H)=>{
   const grad=c.createLinearGradient(0,0,0,H)
   const colors=warm?['#806d66','#433d48','#1f202b','#413843']:['#80b1c5','#468294','#1c3643','#517982']
   colors.forEach((v,i)=>grad.addColorStop([0,.48,.8,1][i],v))
   c.fillStyle=grad;c.fillRect(0,0,W,H)
   for(let j=0;j<m;j++)for(let i=0;i<n;i++){
    const f=Math.sin(i*97+j*338)
    c.fillStyle=f>.89&&warm?'#f5c48470':f>0?'#dcefff18':'#02101f22'
    c.fillRect(i*W/n,j*H/m,W/n,H/m)
    c.strokeStyle='#bac5c9aa';c.lineWidth=1.5;c.strokeRect(i*W/n,j*H/m,W/n,H/m)
   }
  })
 }
 function trees(x,z,count,step){
  const geo=new T.IcosahedronGeometry(1,1),leaves=new T.InstancedMesh(geo,new T.MeshStandardMaterial({flatShading:true}),count*4)
  for(let i=0;i<count;i++){
   const u=x+i*step,v=z+sin(i*7)*1.4,h=4+cos(i*3)
   box(u,h/2,v,.32,h,.32,0x594134)
   for(let j=0;j<4;j++){
    o.position.set(u+sin(j*2),h+1+j*.48,v+cos(j*2));o.scale.set(1.8,2,1.7);o.rotation.set(i,j,0);o.updateMatrix()
    leaves.setMatrixAt(i*4+j,o.matrix);leaves.setColorAt(i*4+j,new T.Color([0x324d28,0x486532,0x57753b,0x627a46][j]))
   }
  }
  leaves.castShadow=true;g.add(leaves)
 }
 if(s.key[0]==='t'){
  const two=s.key==='t2'
  // Segmented curtain wall follows the curve of the departure road.
  for(let k=-15;k<=15;k++){
   const a=-k*(two?.017:.037),R=two?980:430,x=-R*sin(a),z=R*(1-cos(a))
   const w=R*(two?.017:.037),h=two?31+2*cos(k*.24):23+6*cos(k*.57)
   const at=(u,v)=>[x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)]
   function part(u,y,v,W,H,D,c,roll=0){
    const [X,Z]=at(u,v);box(X,y,Z,W,H,D,c,a,roll)
   }
   part(0,h/2,-44,w+4,h,88,steel)
   glass(x+.12*sin(a),h/2,z+.12*cos(a),w,h,a,8,9)
   for(let j=-4;j<4;j++)part(j*w/8,h/2,.16,.13,h,.34,silver)
   for(let j=1;j<9;j++)part(0,j*h/9,.2,w,.12,.24,white)
   const slope=(two?-.48*sin(k*.24):-3.42*sin(k*.57))/w
   part(0,h,-35,w+4,1.1,92,white,slope)
   part(0,h-1,11,w+.2,two?5.3:1.4,.5,white,slope)
   for(let j=-4;j<4;j++)part(j*w/8,h-1+slope*j*w/8,11.26,.045,two?5.3:1.4,.05,silver)
   part(0,8.58,8,w+.6,1.16,16,silver)
   part(0,-.12,39,w+.6,.12,22,0x515861)
   for(const u of [-5,0,5])part(u,.024,33,2.8,.03,.14,white)
   if(two){
    const lip=32+cos(k*.42)
    part(0,h-1.8,lip/2,w+.5,1,lip,white,slope)
    part(0,h-1,lip,w+.4,4.4,.6,white,slope)
    for(let j=-4;j<4;j++){
     const u=j*w/8
     part(u,h-1+slope*u,lip+.32,.055,4.35,.06,silver)
     part(u,h-2.54+slope*u,lip/2,.19,.22,lip,gold)
    }
    part(0,h-3.17,lip,w,.12,.66,steel,slope)
    for(let j=-4;j<4;j++)part(j*w/8,h-2.4+slope*j*w/8,16,.16,.2,28,steel)
    for(const d of [-1,1])part(6+d*2,19,13,.64,20,.7,white,-d*.21)
    part(0,15.5,18,w+.2,.18,7.5,0x77b6bc)
    for(let j=-3;j<=3;j++)part(j*2.4,15.7,18,.14,.22,7.5,silver)
    part(6,12.25,19,.25,6.5,.25,white)
   }else{
    for(let j=-4;j<4;j++)part(j*w/8,h+.45+slope*j*w/8,4,.22,.6,17,white)
    if(k%3===0){
     part(0,h+3,7,.48,13,.48,white)
     for(const dir of [-1,1]){
      const rise=9-dir*slope*7
      part(dir*3.5,h+9-rise/2,7,.12,Math.hypot(7,rise),.12,steel,dir*Math.atan2(7,rise))
     }
    }
    part(0,15,8,w+.45,.42,16,silver)
    part(6,12,14,.42,6,.42,white)
   }

   part(0,-.13,24,w+.45,.1,24,0x515861)
   part(0,.023,14,w+.45,.035,.16,0xffc341)
   for(const u of [-5,0,5])part(u,.025,18,2.6,.025,.13,white)
   if(two){
    part(-.9,3.6,10,.68,7.35,.68,white,.25)
    part(.9,3.6,10,.68,7.35,.68,white,-.25)
   }
   for(let j=-2;j<=2;j++)part(j*3,7.07,6,.25,.13,9,0xfff2d6)
   part(0,7.8,12.5,w+.35,.8,.45,white)
   if(!two)part(0,3.7,10,1,7.4,1,white)
   if(!two)for(const dir of [-1,1])part(dir*1.25,6,10,.3,3.7,.35,white,-dir*.76)
   part(0,-.09,7,w+.35,.17,14,0xa7a9aa)
   for(let j=-3;j<=3;j++)part(j*2,.44,13,.32,.9,.32,silver)
   if(two?Math.abs(k)%2===1&&Math.abs(k)<12:Math.abs(k)%2===1&&Math.abs(k)<14){
    const gate=two?(13-k)/2:(15-k)/2
    part(0,2.4,.52,8,4.8,.6,0x1c3447)
    for(let i=-2;i<=2;i++)part(i*1.8,2,.88,.12,4,.12,white)
    const [X,Z]=at(0,1.18)
    sign(X,4.55,Z,8,1.1,'도착  Arrivals     '+gate,'#234993','#fff',a)
    const [u,v]=at(0,5)
    part(0,11.5,.55,9,5,.8,0x14354a)
    for(let j=-2;j<=2;j++)part(j*2,11.3,1,.13,4.6,.15,silver)
    sign(X,13.6,Z+.08,8,1,'출발   Departures    '+gate,'#20498a','#fff',a)
    sign(u,14.1,v,3,1.7,String(gate),'#173477','#fff',a)
    sign(u,6.2,v,3,2.1,String(gate),'#173477','#fff',a)
   }
  }
  sign(0,two?32:21,two?33.6:1,29,4,two?'제2여객터미널   Terminal 2':'제1여객터미널   Terminal 1',null,two?'#193c58':'#ffffff')
  if(!two){
   box(42,1.85,19,12,2.85,2.6,0x2456ab)
   box(42,2.25,19,12.05,1.18,2.66,0x192a3b)
   box(42,3.35,19,12,.25,2.68,white)
   for(let x=37;x<=47;x++)box(x,2.25,19,.045,1.18,2.72,silver)
   for(const x of [38,46]){
    const wheel=new T.Mesh(new T.CylinderGeometry(.58,.58,2.72,20),new T.MeshStandardMaterial({color:0x17191c}))
    wheel.rotation.x=PI/2;wheel.position.set(x,.58,19);g.add(wheel)
   }
   sign(42,1.14,20.34,9,.78,'Incheon Airport   •   Shuttle Bus','#2255ac')
  }else{
   box(-38,19,61,13,5,123,white)
   box(-38,19.5,61,13.2,2.8,123,0x427187)
   for(let z=18;z<120;z+=24)box(-38,8.5,z,1.8,17,2,white)
   for(let z=1;z<123;z+=3)box(-38,19.5,z,13.26,2.85,.12,white)
   box(-38,11,124,16,22,6,silver)
  }
 }else{
  const rose=s.key==='inspire'
  function wing(x,z,a,w,h){
   const X=x-12*sin(a),Z=z-12*cos(a)
   box(X,h/2,Z,w,h,24,rose?0xb18471:0xd9c7ab,a)
   glass(x,h/2,z+.04,w,h,a,Math.round(w/2),Math.round(h/3.6),true)
   const n=Math.round(w/(rose?2.4:3.5))
   for(let j=0;j<=n;j++){
    const u=w*(j/n-.5)
    box(x+u*cos(a),h/2,z-u*sin(a),rose?.22:1.05,h,.85,rose?0xe5ab90:0xe6d6ba,a)
   }
   for(let y=4;y<h;y+=3.6)box(x,y,z,w,rose?1.25:.46,1,rose?0xc88d75:0xe0d0b3,a)
   box(X,h,Z,w+.6,rose?1.4:3.7,25,rose?0xe6ad90:steel,a)
  }
  if(rose){
   wing(-119,-15,.25,145,43);wing(24,-7,-.12,137,50);wing(211,-54,-.34,141,46)
   box(143,16,-29,96,32,59,0xc4c3c7)
   for(let i=0;i<17;i++)box(103+i*5,26+cos(i)*2,1,.9,10+sin(i)*5,1,gold)
   box(0,10,0,72,20,26,ink)
   for(let j=-34;j<=34;j+=2)box(j,14,13.1,.32,12,.42,0x785950)
   sign(0,14,13.5,31,4,'I N S P I R E',null,'#ffd6a7')
   trees(-88,38,9,7);trees(36,38,10,7)
   for(let i=-21;i<=21;i++)if(Math.abs(i)>4){
    box(i*3,.008,91,.1,.015,5,white)
    if(i%3){
     const x=i*3+1.5,c=[silver,white,steel,ink][Math.abs(i)%4]
     box(x,.58,91,1.88,.74,4.35,c)
     box(x,1.14,90.8,1.72,.51,2.7,0x1d2b39)
     box(x,1.44,90.8,1.7,.1,2.54,c)
     for(const side of [-1,1]){
      box(x+side*.68,.69,93.19,.44,.19,.05,0xa32325)
      for(const z of [89.6,92.4])box(x+side*.84,.32,z,.28,.64,.62,0x212127)
     }
    }
   }
  }else{
   wing(-57,1,.65,111,39);wing(58,1,-.65,114,39)
   box(0,9,-2,56,18,24,0xcdbda6)
   sign(0,14,10.2,37,3.6,'P A R A D I S E   C I T Y','#393331','#f7dda9')
   trees(-51,31,7,5);trees(22,33,7,5)
   box(-18,1.55,42,19,3.1,1,ink)
   sign(-18,2,42.55,18,1.5,'PARADISE HOTEL & RESORT',null,'#f8d991')
  }
  const front=rose?13:10
  box(0,-.165,45,rose?360:192,.14,rose?198:140,rose?0x77777a:0x718559)
  box(0,-.105,front+17,60,.08,30,0x817872)
  for(const x of [-7,0,7]){
   box(x,2.8,front+.42,6,5.6,.24,0x181d28)
   for(const u of [-3,0,3])box(x+u,2.8,front+.62,.1,5.6,.14,gold)
   box(x,5.6,front+.6,6,.22,.2,gold)
   for(const u of [-.25,.25])box(x+u,1.6,front+.68,.08,1.1,.14,gold)
  }
  if(rose){
   for(let x=-90;x<=90;x+=30){
    box(x,3.5,107,.19,7,.19,steel)
    for(const d of [-1,1])box(x+d,7,107,2.2,.18,.3,steel,d*.1,d*.33)
   }
  }
  glass(0,4,front+.22,45,8,0,18,2,true)
  box(0,8.5,front+6,49,1,13,0x382c2b)
  box(0,8,front+12.6,49,.19,.22,gold)
  for(const x of [-21,-12,12,21]){
   box(x,4,front+10,1.6,8,1.6,rose?steel:0xd6c8b4)
   box(x,7.91,front+5,1,.2,8,0xffde95)
  }
  box(0,-.12,front+7,52,.22,15,0x887e75)
 }
 const batch=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),blocks.length)
 blocks.forEach(([m,c],i)=>{batch.setMatrixAt(i,m);batch.setColorAt(i,c)})
 batch.receiveShadow=batch.castShadow=true;g.add(batch)
 return g
}
