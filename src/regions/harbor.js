import {streetLights} from '../environment/city-lights.js'
import {floatingParts} from '../ocean/floating.js'
import * as T from '../../node_modules/three/build/three.module.js'

// Street frame: +x toward the seafront, +z toward the south shopfronts.
const origin=new T.Vector3(7111.3,0,-212.9),angle=.136
export const street=(x,y,z)=>new T.Vector3(x,y,z).applyAxisAngle(new T.Vector3(0,1,0),-angle).add(origin)
export const harborRoad=e=>e.name==='은하수로'&&Math.max(e.a.x,e.b.x)>7110
const sheet=await new T.TextureLoader().loadAsync('assets/textures/waterfront.png')
sheet.colorSpace=T.SRGBColorSpace;sheet.anisotropy=8
const rows=[0,.277,.545,.79,1]
export function harbor(scene,car){
 const group=new T.Group();scene.add(group);group.position.copy(origin);group.rotation.y=-angle
 const parts=[],obj=new T.Object3D(),unit=new T.BoxGeometry()
 const steel=0x52575b,ivory=0xe5e0d6,black=0x1b232d,blue=0x244b74
 function box(x,y,z,w,h,d,c,ry=0,rz=0){
  obj.position.set(x,y,z);obj.rotation.set(0,ry,rz);obj.scale.set(w,h,d);obj.updateMatrix()
  parts.push([obj.matrix.clone(),new T.Color(c)])
 }
 const glass=new T.MeshStandardMaterial({map:sheet,roughness:.29,metalness:.12})
 function plane(x,y,z,w,h,rot,mat){
  const o=new T.Mesh(new T.PlaneGeometry(w,h),mat)
  o.position.set(x,y,z);o.rotation.y=rot;o.receiveShadow=true;group.add(o);return o
 }
 function windowRow(x,y,z,w,h,rot,index,copies=1){
  for(let i=0;i<copies;i++){
   const a=((i+.5)/copies-.5)*w
   const o=plane(x+a*Math.cos(rot),y,z-a*Math.sin(rot),w/copies,h,rot,glass)
   const uv=o.geometry.attributes.uv
   for(let j=0;j<4;j++)uv.setY(j,1-rows[index+(uv.getY(j)?0:1)]+(uv.getY(j)?-.003:.003))
  }
 }
 function sign(text,x,y,z,w,h,bg,fg='#fff',rot=Math.PI,sub=''){
  const c=document.createElement('canvas');c.width=1024;c.height=192
  const ctx=c.getContext('2d')
  ctx.fillStyle=bg;ctx.fillRect(0,0,1024,192)
  ctx.fillStyle=fg;ctx.textAlign='center';ctx.shadowColor='#0005';ctx.shadowBlur=5;ctx.shadowOffsetY=4
  ctx.font='900 '+(sub?107:131)+'px sans-serif'
  if(text==='30'){ctx.scale(5.3,1);ctx.fillText(text,96.6,144,179)}
  else ctx.fillText(text,512,sub?111:144,962)
  if(sub){ctx.font='bold 43px sans-serif';ctx.fillText(sub,512,172,944)}
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  const o=plane(x,y,z,w,h,rot,new T.MeshBasicMaterial({map}))
  if(bg!=='transparent')box(x-.08*Math.sin(rot),y,z-.08*Math.cos(rot),w+.1,h+.1,.14,steel,rot)
  return o
 }
 function building(start,end,z,depth,floors,stores,tone,style){
  const dir=Math.sign(z),rot=dir>0?Math.PI:0,w=end-start,x=(start+end)/2
  const height=4.6+(floors-1)*3.55
  const at=d=>z-dir*d
  box(x,height/2-.15,z+dir*depth/2,w,height+.3,depth,tone)
  box(x,height,z+dir*depth/2,w+.34,.38,depth+.36,ivory)
  for(let j=0;j<stores.length;j++){
   const [text,bg,fg,sub]=stores[j],sw=w/stores.length,u=start+sw*(j+.5)
   windowRow(u,1.72,at(.06),sw-.2,3.56,rot,/7-ELEVEN|커피|COFFEE|뽑기|Del|DOG/.test(text)?0:1)
   sign(text,u,3.77,at(.36),sw-.26,1.28,bg,fg,rot,sub)
   box(u,3.04,at(.58),sw-.09,.14,1.24,black)
   box(u-sw/2+.12,2,at(.13),.27,4.3,.35,steel)
   const door=u+sw*.21
   for(const dx of [-.82,0,.82])box(door+dx,1.32,at(.16),.065,2.64,.11,black)
   box(door,2.58,at(.16),1.72,.09,.12,steel)
   for(const dx of [-.11,.11])box(door+dx,1.23,at(.25),.044,.54,.09,ivory)
   box(u,.14,at(.14),sw-.2,.28,.28,steel)
   box(u,2.82,at(.82),sw*.83,.055,.1,0xffe3aa)
  }
  for(const side of [-1,1]){
   const edge=x+side*(w/2+.07),facing=side*Math.PI/2
   windowRow(edge,1.68,z+dir*depth/2,depth-.22,3.63,facing,1,2)
   box(edge,3.95,z+dir*depth/2,.12,1.04,depth,0x393b41)
   for(let j=1;j<depth;j+=3.2)box(edge,2.05,z+dir*j,.24,4.1,.19,steel)
  }
  for(let i=1;i<floors;i++){
   const y=6.27+(i-1)*3.55
   const k=i===1||style==='glass'?2:3
   windowRow(x,y,at(.04),w-.35,k===2?3.17:3.54,rot,k,Math.ceil(w/17))
   for(const s of [-1,1])windowRow(x+s*(w/2+.04),y,z+dir*depth/2,depth-.4,3.28,s*Math.PI/2,k,Math.ceil(depth/17))
   if(k===2)box(x,y-1.67,at(.15),w,.26,.37,tone)
  }
  box(x,height+.47,z+dir*.28,w,.56,.34,tone)
  box(x,height+.78,z+dir*.28,w+.12,.1,.51,steel)
  box(x-w*.17,height+1.18,z+dir*depth*.56,w*.23,2.44,depth*.34,tone)
  for(let bay=1;bay<w/4;bay++)box(start+bay*4,2.3+height/2,at(.14),.13,height-4.6,.28,steel)
  for(const s of [-1,1])box(x+s*(w/2-.2),height/2,at(.09),.47,height,.36,tone)
 }
 const red='#aa2633',cream='#f4ecdb',navy='#18283c',gold='#fad050'
 building(-43,-6,-13,24,7,[['Del Mar',cream,navy],['푸드스퀘어',cream,red],['영종하늘시티',navy,gold],['구읍뱃터 미역국집','#7f492f',cream]],0x514848)
 sign('모로모로   초밥 참치 생선회',-29,14,-12.4,19,1.6,navy,cream,0)
 sign('칼국수',-29,7.4,-12.4,9,1.52,navy,'#ff6354',0)
 building(9,35,-13,19,5,[['MEGA MGC COFFEE',gold,'#352a24'],['메가커피',gold,'#392310']],0xcfc5af,'glass')
 for(const x of [14,20,26]){
  box(x,1.25,-10.7,.075,2.5,.075,black)
  const o=new T.Mesh(new T.ConeGeometry(1.67,.55,8),new T.MeshStandardMaterial({color:0xffc625}))
  o.position.set(x,2.45,-10.7);group.add(o)
  box(x,.65,-10.7,1.5,.09,1.5,0x59433c)
 }
 building(6,35,13,24,12,[['7-ELEVEN',navy],['낚시용품 · 매점',red],['두바이',navy,gold]],0x9e9b94)
 sign('7-ELEVEN',5.65,5.4,18,9,1.6,navy,cream,-Math.PI/2)
 for(let i=0;i<11;i++){
  const y=4.6+i*3.55
  box(33.6,y,12.36,3.1,.24,1.65,0xada59d)
  box(33.6,y+.57,11.58,3.1,.96,.09,0x434853)
  for(let j=-1.35;j<1.5;j+=.26)box(33.6+j,y+.6,11.52,.025,1,.045,0x9da0a3)
 }
 box(35.1,21,12.26,.22,40,1.8,0x888780)
 building(47,68,12,22,2,[['PANDORA.DOG',cream,navy],['9coco','#221e1b','#e7cf98'],['왕새우튀김',cream,navy]],0xd9d0c2)
 sign('INTERNATIONAL HOTEL',53,7.65,11.6,12,1.65,red,cream,Math.PI,'Yeong-Jong')
 sign('콘서트  ♫  노래연습장',63.4,7.68,11.6,8.4,1.58,'#e8dfd7','#7d3464')
 sign('♪    ♫    ♩',63,5.58,11.8,8,1.7,'#394355','#bbc6cc')
 building(82,124,10,25,3,[['뽑기왕','#d53383'],['라면공방',cream,red,'무인라면전문점'],['점핑트리',gold,navy],['활어 · 해산물',navy,cream],['회센터  1F','#134c73',cream]],0xc7bdac)
 sign('조개구이  무한리필',89,7.67,9.62,14,1.8,'#dd833d','#142e60')
 sign('바지락  칼국수',104,7.67,9.62,15,1.75,cream,red)
 sign('구읍뱃터어시장',111,12.89,9.75,24,2.1,'#123247',cream,Math.PI,'GUEUP FISH MARKET')
 sign('식당가   2F · 3F',118,7.64,9.62,11,1.63,'#134c73',cream)
 // Glazed upper dining floor, projecting blue sunshades and market tanks.
 for(let j=0;j<14;j++){
  const x=83.5+j*3
  box(x,9.86,9.7,2.9,2.66,.22,j%3===1?0x476271:0x344c5c)
  box(x,9.84,9.52,.07,2.62,.08,0xa3b3b6)
  box(x,10.7,9.5,2.96,.08,.14,0xbecbcb)
  box(x,9.24,9.54,2.91,.11,.14,0x273845)
  box(x,11.3,9.37,3,.19,1.38,0x435463)
 }
 for(let j=0;j<4;j++){
  const x=109.1+j*3.9
  box(x,2.96,9.08,3.84,.15,1.77,0x163959)
  for(let k=0;k<8;k++)box(x-1.68+k*.48,2.82,8.23,.48,.36,.1,k%2?0x205b7a:0xe8e3ce)
  if(j===2)continue
  box(x,.36,9.13,3.44,.72,1.17,0x183a52)
  for(let k=-1;k<=1;k++){
   const u=x+k*1.13
   box(u,1.02,9.13,1.09,.6,1.08,0x286574)
   box(u,1.21,8.58,1.05,.14,.04,0x62adac)
   box(u,1.38,9.13,1.14,.12,1.15,0xb5c4c5)
   box(u,.89,8.55,.68,.055,.04,0x558b97)
   box(u,.47,8.53,.58,.22,.04,0xf2d898)
  }
 }
 for(const x of [108,115,122])box(x,11.99,10,.14,2,.15,steel)

 sign('라면공방',81.65,3.87,15,9.2,1.22,cream,red,-Math.PI/2,'무인라면전문점')
 sign('조개구이 무한리필',81.65,7.57,16,11.5,1.57,'#dd833d',navy,-Math.PI/2)
 for(let j=0;j<3;j++){
  const x=83.3+j*1.2
  box(x,1.02,9.3,1.05,2.1,.97,0xdb4289)
  box(x,1.25,8.79,.89,.88,.06,0x4f3858)
  sign('뽑기왕',x,1.89,8.73,1,.37,'#e54996')
  box(x,.56,8.78,.5,.21,.08,0x282430)
 }
 building(166,194,10,20,11,[['88 조개구이',cream,red],['타워 횟집',navy,gold],['바다뷰',navy,'#76cef6']],0x81868c,'glass')
 for(let j=0;j<10;j++)windowRow(165.91,6.25+j*3.55,20,19.8,3.48,-Math.PI/2,2,2)
 box(165.5,20,25,1.3,40,7,0xb6b0a5)
 for(let j=0;j<9;j++)box(164.8,6+j*3.62,25,.22,1.85,2.9,0x263043)
 for(const [name,y,bg,fg] of [['88 조개구이',3.65,cream,red],['타워 횟집',7,navy,gold],['뷰카페',13.3,cream,red],['cafe ULT',17,navy,cream],['RENDEJAVOUS',26,navy,cream],['bread&co.',34,navy,cream]]){
  sign(name,164.63,y,18,13,1.85,bg,fg,-Math.PI/2)
 }
 // Promenade and parking entrance.
 box(92,1.98,-19,15,4.18,7,0x39383e)
 box(92,1.6,-15.44,12.7,2.5,.18,0x26384b)
 sign('프 리 마 켓',84.36,3.38,-19,6.96,1.15,'#c74492',gold,-Math.PI/2)
 sign('프 리 마 켓',92,3.43,-15.2,10,1.12,'#c74492',gold,0)
 for(let j=0;j<13;j++){
  const x=55+j*5
  box(x,-.015,-31,.12,.018,6,ivory)
 }
 for(let j=0;j<15;j++){
  const x=-46+j*3.32
  box(x,.85,10.9,.068,1.8,.068,0x35654b)
  for(let k=0;k<8;k++)box(x+1.66,.16+k*.21,10.9,3.32,.016,.014,0x436e57)
 }
 // Road furniture and reflective paint.
 function line(a,b,z,w,c=ivory,y=.023){box((a+b)/2,y,z,b-a,.007,w,c)}
 for(const s of [-1,1]){
  line(-55,37,.87*s,.14,0xe7ad2d)
  line(46,68,.8*s,.14,0xe7ad2d)
  line(83,145,.22*s,.13,0xe7ad2d)
  line(-55,65,7.55*s,.12,0xe9b93e)
  line(83,144,5.85*s,.12,0xe9b93e)
  for(let x=-53;x<65;x+=8)line(x,x+3.2,4.14*s,.14)
 }
 for(const z of [-1,1]){
  for(const [a,b,w] of [[-54,-5,7.89],[6,35,7.89],[47,67,7.89],[81,140,6.22]]){
   box((a+b)/2,.056,w*z,b-a,.156,.25,0x9b9996)
   box((a+b)/2,.037,(w+1.31)*z,b-a,.08,.29,0xd4a744)
  }
 }
 for(let x=-55;x<145;x+=2.85){
  if(Math.abs(x)<5||Math.abs(x-41)<6||Math.abs(x-74)<10)continue
  if(x<67)box(x,.019,0,.12,.009,2.13,0xe7ad2d,.68)
  box(x,.42,0,.105,.84,.105,0xe24919)
  box(x,.045,0,.29,.09,.29,0x45332c)
  for(const y of [.59,.74])box(x,y,0,.115,.07,.115,0xfff1df)
 }
 for(const x of [4,69,78,143]){
  const half=x<70?7.35:5.75
  for(let z=-half+.43;z<half;z+=.93)line(x-1.65,x+1.65,z,.49,0xe8e5dd,.031)
  if(x===69||x===78)for(let z=-half+.43;z<half;z+=.93)line(x-1.65,x+1.65,z+.46,.42,0xd6a644,.03)
  line(x-2.75,x-2.39,half/2,half)
 }
 for(const [x,z] of [[ -8,2.52],[-8,5.95],[14,2.54],[14,5.95],[120,-2.35]]){
  const o=sign('30',x,.064,z,2.65,5.2,'transparent','#e3dfd3')
  o.material.transparent=true;o.material.depthWrite=false
  o.rotation.order='YXZ';o.rotation.y=z>0?-Math.PI/2:Math.PI/2;o.rotation.x=-Math.PI/2
 }
 const fixtures=[]
 for(const x of [-31,12,44,83,115,149]){
  for(const s of [-1,1]){
   const z=s*(x<70?8.6:6.6)
   box(x,4.1,z,.155,8.2,.155,steel)
   box(x,8,z-1.55*s,.16,.14,3.3,steel)
   box(x,7.91,z-2.98*s,.42,.2,1.17,black)
   fixtures.push([x,7.75,z-2.98*s])
   box(x,7.8,z-2.98*s,.36,.04,1.09,ivory)
  }
 }
 streetLights(group,fixtures)
 for(const x of [62,142]){
  box(x,3.05,-6.5,.18,6.1,.18,steel)
  box(x,6,-2,.12,.12,9,steel)
  for(const z of [-4,1]){
   box(x,5.7,z,.32,.59,1.35,black)
   box(x-.18,5.7,z,.06,.29,.29,0xffb300)
  }
 }
 sign('은하수로',141.75,4.65,-5,4,1.15,'#205298',cream,-Math.PI/2,'Eunhasu-ro')
 // Small leafless street trees, matching the March panorama.
 for(const [x,z] of [[-15,9],[-23,-9],[7,-10],[32,9.1],[56,-10],[66,9],[87,-8.3],[105,7.8],[125,-8.6],[137,7.8]]){
  box(x,1.45,z,.15,3,.14,0x60504a)
  for(let j=0;j<8;j++){
   const a=j*2.4,b=2.2+.12*j
   const length=1.1+.5*Math.sin(j*34+x)
   const start=new T.Vector3(x,b,z),end=new T.Vector3(x+length*Math.cos(a),b+1.7,z+length*Math.sin(a))
   const twig=(p,q,r)=>{
    obj.position.copy(p).lerp(q,.5);obj.scale.set(r,p.distanceTo(q),r)
    obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),q.clone().sub(p).normalize());obj.updateMatrix()
    parts.push([obj.matrix.clone(),new T.Color(0x493933)])
   }
   twig(start,end,.056)
   for(let k=0;k<5;k++){
    const root=start.clone().lerp(end,.52+k*.12)
    const tip=root.clone().add(new T.Vector3(.45*Math.sin(k*7+a),.62+.28*Math.cos(k),.57*Math.cos(k*5+a)))
    twig(root,tip,.024);twig(tip,tip.clone().add(new T.Vector3(.34*Math.sin(k),.46,.25*Math.cos(j))),.015)
   }
  }
 }
 const parked=[[-33,-6.2],[-16,-6.25],[-27,6],[-19,6],[17,6.4],[31,6.4],[50,6.35],[87,4.68],[94,4.68],[107,4.68],[113,4.68],[105,-4.7],[112,-4.7],[119,-4.7],[133,-4.65],[20,-6.35],[-23,-6.24]]
 for(const [i,[x,z]] of parked.entries()){
  const o=car([0xededeb,0x222832,0xb6bbc0,0xf6f5f1][i%4]);group.add(o)
  o.rotation.y=z>0?-Math.PI/2:Math.PI/2;o.position.set(x,0,z)
 }
 waterfront(group,box,sign)
 const batch=new T.InstancedMesh(unit,new T.MeshStandardMaterial({roughness:.72}),parts.length)
 parts.forEach(([m,c],i)=>{batch.setMatrixAt(i,m);batch.setColorAt(i,c)})
 batch.castShadow=batch.receiveShadow=true;group.add(batch)
 return group
}

function waterfront(group,box,sign){
 const metal=0x3f5058,white=0xe8eef1
 const rim=[[211,6],[141,-43],[32,-84],[9,-34]]
 for(let i=1;i<rim.length;i++){
  const [x,z]=rim[i-1],[a,b]=rim[i],len=Math.hypot(a-x,b-z),r=-Math.atan2(b-z,a-x)
  const beam=(y,h,d,c)=>box((x+a)/2,y,(z+b)/2,len,h,d,c,r)
  beam(-1.26,2.63,.56,0x777673)
  for(let j=0;j<len;j+=2.4)box(x+j*Math.cos(r),.59,z-j*Math.sin(r),.095,1.18,.095,metal)
  for(const y of [.24,.42,.6,.78,1.09])beam(y,y>1?.083:.028,.068,metal)
 }
 for(let x=157;x<173;x+=.98)for(let z=-18;z<9;z+=.98){
  const r=Math.hypot(x-162,z+5)
  box(x,-.032,z,.957,.035,.957,Math.floor(r/2)%2?0xd3cfc6:0x999b9b)
 }
 // The wave sculpture on Eunhasu Plaza faces the approach.
 for(let j=0;j<3;j++){
  const points=[[6,.26],[4,.55],[2,1.65],[0,2.31],[-2,1.93],[-4,.66],[-6,.58],[-7,1.6],[-6.75,3.1],[-5.7,3.56],[-4.95,3.13]].map(([z,y])=>new T.Vector3(164.6,y+j*.31,z-5))
  const wave=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),72,.23,8,false),new T.MeshStandardMaterial({color:[0x173f8d,0x1baabd,white][j]}))
  wave.castShadow=true;group.add(wave)
 }
 sign('은하수광장',164.26,3.27,-5,5.7,.88,'#176596','#fff',-Math.PI/2)
 for(let i=0;i<7;i++)box(158,.48,-16+i*2,.16,.96,.16,metal)
 // Pontoon, ferry and harbour crane north of the street.
 box(74,-.75,-90,13,1.58,62,0x73767a)
 box(73,4,-74,1.2,8,1.2,0x257fa4)
 box(73,8,-75,2,1.1,10,0x276588)
 for(let i=0;i<8;i++)box(70,-.07,-70-i*5,2,.55,.57,0xf4bb26)
 const ferry=floatingParts(group)
 ferry.put(93,-.62,-102,18,2.72,41,0x253448)
 ferry.put(93,.98,-102,18.2,.52,41.1,0xc04739)
 ferry.put(93,2.6,-102,17,3,38,white)
 ferry.put(93,4.6,-103,15,1.42,35,0x204364)
 ferry.put(93,5.54,-103,16,.49,36,white)
 ferry.put(93,7,-94,12,2.56,10,white)
 ferry.put(93,7.45,-94,12.16,.91,10.12,0x27394a)
 ferry.put(93,10,-94,.19,4,.19,metal)
 for(let i=0;i<12;i++)ferry.put(101.57,2.91,-118+i*2.83,.16,1.1,1.62,0x1a2e39)
 ferry.finish(true)
 // Atmospheric distant waterfront silhouettes.
 for(let i=0;i<128;i++){
  const a=-2.22+i*.023,r=1010+90*Math.sin(i*23)
  if(a<-.72&&a> -1.22)continue
  const h=15+45*(.5+.5*Math.sin(i*57))**2
  box(160+Math.cos(a)*r,h/2-4,Math.sin(a)*r,17+i%13,h,26,0x667481)
 }
 // Railings and two pylons visible in the northern haze.
 box(-245,13,-800,670,3,14,0x8394a6)
 for(let x=-560;x<75;x+=40)box(x,6,-800,3,16,6,0x9a9fa3)
 for(const x of [-360,-140]){
  box(x,44,-800,4,91,5,white)
  for(let i=1;i<14;i++)for(const s of [-1,1]){
   const span=i*7.6,dh=34+i*3
   box(x+s*span/2,15+dh/2,-800,Math.hypot(span,dh),.63,.8,white,0,-s*Math.atan2(dh,span))
  }
 }
 for(let i=0;i<30;i++){
  const a=-1.14+i*.009
  const o=new T.Mesh(new T.SphereGeometry(1,16,9),new T.MeshLambertMaterial({color:i%2?0x455c47:0x4b6148}))
  o.position.set(160+Math.cos(a)*565,-5,Math.sin(a)*565);o.scale.set(46,14+Math.sin(i*.111)*29+Math.sin(i*7)*4,45);group.add(o)
 }
}
export function makeSea(sun){
 // The memorial hall has its own sky and fixed sun direction.
 const light=new T.Vector3(.63,.42,1).normalize()
 const mat=new T.ShaderMaterial({
  fog:true,
  uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),time:{value:0},lightDir:{value:light},
   night:{value:0},overcast:{value:0}},
  vertexShader:`varying vec3 wp;
  #include <fog_pars_vertex>
  void main(){
   wp=(modelMatrix*vec4(position,1.)).xyz;
   vec4 mvPosition=viewMatrix*vec4(wp,1.);
   gl_Position=projectionMatrix*mvPosition;
   #include <fog_vertex>
  }`,
  fragmentShader:`varying vec3 wp;
  uniform float time,night,overcast;
  uniform vec3 lightDir;
  #include <fog_pars_fragment>
  float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  // Value and analytic slope of one ripple layer.
  vec3 ripple(vec2 p){
   vec2 a=floor(p),b=fract(p),u=b*b*(3.-2.*b);
   float i=hash(a),j=hash(a+vec2(1.,0.)),k=hash(a+vec2(0.,1.)),l=hash(a+1.);
   vec2 row=mix(vec2(i,k),vec2(j,l),u.x);
   return vec3(mix(row.x,row.y,u.y),6.*b*(1.-b)*vec2(mix(j-i,l-k,u.y),row.y-row.x));
  }
  void main(){
   vec3 view=normalize(cameraPosition-wp);
   vec2 p=wp.xz;
   float t=time*.44;
   // Fade subpixel ripples before they shimmer at grazing angles.
   float footprint=length(fwidth(p));
   float fine=1.-smoothstep(.08,.49,footprint);
   float mid=1.-smoothstep(.35,2.1,footprint);
   float broad=1.-smoothstep(1.4,12.,footprint);
   vec3 swell=ripple(p*vec2(.23,.12)+vec2(-t*.43,t*.17));
   vec3 chop=ripple(p*vec2(.93,.56)+vec2(-t,t*.63));
   vec3 detail=ripple(p.yx*vec2(2.6,4.3)-t*1.7);
   vec2 slope=swell.yz*vec2(.095,.05)*broad+chop.yz*vec2(.16,.1)*mid+detail.zy*vec2(.19,.12)*fine;
   vec3 n=normalize(vec3(-slope.x,1.,-slope.y));
   vec3 r=reflect(-view,n);
   float f=pow(1.-clamp(dot(n,view),0.,1.),4.);
   float silt=ripple(p*.012).x;
   vec3 water=mix(vec3(.11,.32,.36),vec3(.32,.41,.37),silt);
   water+=.075*((swell.x-.5)*broad+(chop.x-.5)*mid);
   vec3 sky=mix(vec3(.62,.72,.77),vec3(.22,.46,.67),smoothstep(.0,.68,r.y));
   vec3 col=mix(water,sky,.11+.7*f);
   float spec=clamp(dot(r,lightDir),0.,1.);
   col+=vec3(1.,.93,.78)*(.19*pow(spec,32.)+.95*pow(spec,320.));
   float low=1.-smoothstep(.15,.35,lightDir.y);
   float swellLight=clamp(.45+2.*slope.y+.26*(chop.x-.5),0.,1.);
   vec3 warm=mix(vec3(.018,.032,.057),vec3(.29,.122,.105),f*swellLight);
   warm+=vec3(.23,.092,.05)*pow(spec,8.)*f;
   warm+=vec3(1.,.43,.12)*(.24*pow(spec,52.)+2.4*pow(spec,980.));
   col=mix(col,warm,low);
   // The low moon uses the same wave normals and light direction as the sky.
   if(night>0.){
    vec3 dark=mix(vec3(.018,.047,.09),vec3(.12,.20,.29),f*swellLight);
    dark+=vec3(.025,.046,.055)*(silt-.25);
    dark+=vec3(.57,.78,1.)*(.07*pow(spec,7.)+.24*pow(spec,42.)+1.15*pow(spec,440.));
    col=mix(col,dark,night);
   }
   if(overcast>0.){
    vec3 gray=mix(vec3(.165,.239,.26),vec3(.5,.57,.61),.14*silt+f*.78);
    gray*=.82+.36*swellLight;
    col=mix(col,gray*mix(vec3(1.),vec3(.17,.23,.31),night),overcast);
   }
   gl_FragColor=vec4(col,1.);
   #include <fog_fragment>
  }`
 })
 const o=new T.Mesh(new T.PlaneGeometry(4600,4600),mat);o.rotation.x=-Math.PI/2
 if(sun)o.onBeforeRender=()=>light.subVectors(sun.position,sun.target.position).normalize()
 return o
}
