import {marketStreet} from './market-street.js'
import {entrance} from './port-entrance.js'
import {shops,vacantLot,approach,pier,quayStart,quaySlope,rampLength,portAngle,portOrigin,portWorld} from './port-layout.js'
import {gangway} from '../ocean/floating.js'
import {pierGate} from './port-gate.js'
import {wharfFronts,art,fishMural} from './wharf-fronts.js'
import {skyHotel} from './sky-hotel.js'
import {facadeKit} from './facade-kit.js'
import {portShore} from './port-shore.js'
import {terraceCafe,wall} from './terrace-cafe.js'
import {glazing,portSurface,pavement,kerbs,visitors,storefrontDetails} from './port-detail.js'
import {cityNight,streetLights} from '../environment/city-lights.js'
import {carFerry} from './port-ferry.js'
import * as T from '../../node_modules/three/build/three.module.js'

// Street frame: +x toward the seafront, +z toward the south shopfronts.
const origin=new T.Vector3(portOrigin[0],0,portOrigin[1]),angle=portAngle
export function street(x,y,z){const [a,b]=portWorld(x,z);return new T.Vector3(a,y,b)}
export const harborRoad=e=>e.name==='은하수로'&&Math.max(e.a.x,e.b.x)>7110
const sheet=await new T.TextureLoader().loadAsync('assets/textures/waterfront.webp')
sheet.colorSpace=T.SRGBColorSpace;sheet.anisotropy=8
const rows=[0,.277,.545,.79,1]
export function harbor(scene,car){
 const group=new T.Group();scene.add(group);group.position.copy(origin);group.rotation.y=-angle
 const parts=[],obj=new T.Object3D(),unit=new T.BoxGeometry()
 const steel=0x52575b,ivory=0xe5e0d6,black=0x1b232d,blue=0x244b74
 function box(x,y,z,w,h,d,c,ry=0,rz=0){
  obj.position.set(x,y,z);obj.rotation.set(0,ry,rz);obj.scale.set(w,h,d);obj.updateMatrix()
  parts.push([obj.matrix.clone(),new T.Color(c),c===steel?1:0])
 }
 const glass=glazing(sheet)
 function plane(x,y,z,w,h,rot,mat){
  const o=new T.Mesh(new T.PlaneGeometry(w,h),mat)
  o.position.set(x,y,z);o.rotation.y=rot;o.receiveShadow=true;group.add(o);return o
 }
 const kit=facadeKit(glass,sheet)
 const windowRow=(x,y,z,w,h,rot,index,copies)=>kit.bays(x,y,z,w,h,rot,index,copies)
 // Large boxes are walls and take a scanned surface; trim stays in the box batch.
 const walls=pick=>(x,y,z,w,h,d,c,ry=0,rz=0)=>{
  if(rz||h<1||Math.max(w,d)*h<9)return box(x,y,z,w,h,d,c,ry,rz)
  kit.skin(pick||(tint.set(c).getHSL(hsl).l>.36?'stucco':'stone'),x,y,z,w,h,d,c,ry)
 }
 const tint=new T.Color(),hsl={},clad=walls()
 function sign(text,x,y,z,w,h,bg,fg='#fff',rot=Math.PI,sub=''){
  const c=document.createElement('canvas');c.width=1024;c.height=192
  const ctx=c.getContext('2d')
  ctx.fillStyle=bg;ctx.fillRect(0,0,1024,192)
  ctx.fillStyle=fg;ctx.textAlign='center';ctx.shadowColor='#0005';ctx.shadowBlur=5;ctx.shadowOffsetY=4
  ctx.font='900 '+(sub?107:131)+'px sans-serif'
  if(text.length===1||text==='30'){ctx.scale(5.3,1);ctx.fillText(text,96.6,144,179)}
  else ctx.fillText(text,512,sub?111:144,962)
  if(sub){ctx.font='bold 43px sans-serif';ctx.fillText(sub,512,172,944)}
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  const panel=new T.MeshBasicMaterial({map})
  if(bg!=='transparent')panel.onBeforeCompile=shader=>{
   shader.uniforms.night=cityNight
   shader.fragmentShader='uniform float night;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    diffuseColor.rgb*=.84+night*1.2;
   `)
  }
  const o=plane(x,y,z,w,h,rot,panel)
  if(bg!=='transparent')box(x-.08*Math.sin(rot),y,z-.08*Math.cos(rot),w+.1,h+.1,.14,steel,rot)
  return o
 }
 function flat(x,y,z,w,h,rot){
  const o=plane(x,y,z,w,h,rot,glass),uv=o.geometry.attributes.uv
  for(let j=0;j<4;j++)uv.setY(j,1-rows[1]-(uv.getY(j)?.003:rows[2]-rows[1]-.003))
 }
 function building(start,end,z,depth,floors,stores,tone,style,kind='stucco'){
  const dir=Math.sign(z),rot=dir>0?Math.PI:0,w=end-start,x=(start+end)/2
  const height=4.6+(floors-1)*3.55
  const at=d=>z-dir*d,back=d=>z+dir*(depth+d)
  kit.skin(kind,x,height/2-.15,z+dir*depth/2,w,height+.3,depth,tone)
  box(x,height,z+dir*depth/2,w+.34,.38,depth+.36,ivory)
  for(let j=0;j<stores.length;j++){
   const [text,bg,fg,sub]=stores[j],sw=w/stores.length,u=start+sw*(j+.5)
   if(!text.trim())flat(u,1.72,at(.06),sw-.2,3.56,rot)
   else kit.bays(u,1.72,at(.04),sw-.3,3.4,rot,/7-ELEVEN|커피|CU|뽑기|DOG/.test(text)?0:1)
   if(!text)continue // drawn in wharf-fronts.js
   sign(text,u,3.77,at(.36),sw-.26,1.28,bg,fg,rot,sub)
   box(u,3.04,at(.58),sw-.09,.14,1.24,black)
   box(u-sw/2+.12,2,at(.13),.27,4.3,.35,steel)
   box(u,2.82,at(.82),sw*.83,.055,.1,0xffe3aa)
   if(/조개|횟집|바다뷰|치킨|어시장/.test(text)){
    kit.place('tank',u+sw*.31,0,at(.24),rot,{index:1});kit.place('stools',u-sw*.36,0,at(.3),rot)
   }
  }
  for(const side of [-1,1]){
   const edge=x+side*(w/2+.07),facing=side*Math.PI/2
   // wharf-fronts.js fills the side street front of the hotel.
   if(start!==shops.hotel[0]||side>0)windowRow(edge,1.76,z+dir*depth/2,depth-.6,3.5,facing,1)
   box(edge,3.95,z+dir*depth/2,.12,1.04,depth,0x393b41)
   for(let j=1;j<depth;j+=6.4)box(edge,2.05,z+dir*j,.24,4.1,.19,steel)
  }
  for(let i=1;i<floors;i++){
   const y=6.27+(i-1)*3.55
   const k=i===1||style==='glass'?2:3
   const strip=(...a)=>kit.bays(...a,k,1,{tone,kind})
   strip(x,y,at(.04),w-.35,k===2?3.1:3.54,rot)
   for(const s of [-1,1])strip(x+s*(w/2+.04),y,z+dir*depth/2,depth-.4,k===2?3.1:3.54,s*Math.PI/2)
   strip(x,y,back(.04),w-.35,k===2?3.1:3.54,rot+Math.PI)
   if(k===2)box(x,y-1.67,at(.15),w,.26,.37,tone)
   for(let u=start+3+i%2*2,j=i;u<end-2;u+=6.7,j++)if(j*j%5<2)kit.place('ac',u,y-1.6,back(.24),rot+Math.PI)
  }
  kit.service(x,back(.02),rot+Math.PI,w-1,height)
  kit.roof(x,height+.19,z+dir*depth/2,w+.3,depth+.3,rot,floors<4?0x5f7d68:0x8d8f8e,tone,kind)
  for(let y=0;y<height-2;y+=3)kit.place('duct',end-1.6,y,back(.2),rot+Math.PI)
  for(let u=start+4;u<end-3;u+=6)kit.place('cooler',u,height+.2,z+dir*depth*.84,rot)
  clad(x,height+.47,z+dir*.28,w,.56,.34,tone)
  box(x,height+.78,z+dir*.28,w+.12,.1,.51,steel)
  clad(x-w*.17,height+1.18,z+dir*depth*.56,w*.23,2.44,depth*.34,tone)
  for(const s of [-1,1])clad(x+s*(w/2-.2),height/2,at(.09),.47,height,.36,tone)
 }
 const red='#aa2633',cream='#f4ecdb',navy='#18283c',gold='#fad050'
 entrance(clad,sign,windowRow,(...a)=>art(group,...a,fishMural),kit)
 wharfFronts(group,box)
 skyHotel(clad,sign,kit)
 for(let j=0;j<40;j++)box(35.47,26,13.35+j*.7,.07,37.6,.1,0xa9aeb0)
 pierGate(group,box,sign)
 for(let i=0;i<11;i++){
  const y=4.6+i*3.55
  box(58.6,y,12.36,3.1,.24,1.65,0xada59d)
  box(58.6,y+.57,11.58,3.1,.96,.09,0x434853)
  for(let j=-1.35;j<1.5;j+=.26)box(58.6+j,y+.6,11.52,.025,1,.045,0x9da0a3)
 }
 box(60.1,21,12.26,.22,40,1.8,0x888780)
 // The shopfronts face across the street, so the sign order reverses
 // between the CU corner and the market side.
 function row([a,b,l,r,h],tenants,tone,style,kind){
  building(a,b,l<0?r:l,r-l,1+Math.round((h-4.6)/3.55),tenants,tone,style,kind)
 }
 row(shops.seven,[['7-ELEVEN',navy],['낚시용품 · 매점',red],['WESTERN','#33363d','#c9ccd2'],['']],0x5b5d63,'','stone')
 // Ribbed pale panels on the west wall, with one column of small windows.
 kit.skin('metal',35.7,26,27,.4,37.6,28,0xb4b8ba)
 for(let j=0;j<10;j++)kit.bays(35.49,9.6+j*3.55,35,1.1,1.5,-Math.PI/2,2)
 sign('7-ELEVEN',35.6,6,17,7,1.3,navy,cream,-Math.PI/2)
 sign('낚시용품 · 매점',35.6,4.5,17,7,1.3,red,cream,-Math.PI/2)
 const [la,lb,lc,ld]=vacantLot
 box((la+lb)/2,.03,(lc+ld)/2,lb-la,.06,ld-lc,0x9c9384)
 box(22,1.28,38,12.2,2.5,2.45,0x3b6c8c)
 for(let j=0;j<26;j++)box(la+1+j*1.08,.3,12.4+.3*Math.sin(j*2.7),.95,.45+.2*Math.sin(j*5),.8,j%3?0x6f6149:0x5f6a45,j)
 const cafe=shops.coffee
 terraceCafe(group,clad,sign,windowRow,cafe)
 row([cafe[0],cafe[1],wall,cafe[3],cafe[4]],[['메가MGC커피',gold,'#392310'],[' ','#a39f99'],['Nice to CU','#543486','#f3f7e8'],['달임빵',cream,navy]],0xd7d3c7,'glass')
 sign('바다앞테라스',75,12.1,-11.44,10,.86,'#d8d4cb','#4b5052',0)
 for(let i=0;i<4;i++){
  const y=6.28+i*3.55
  box(73.5,y-1.36,-11.8,27.3,.76,.46,ivory)
 }
 for(const x of [62,66]){
  box(x,1.15,-10,.07,2.3,.07,black)
  box(x,.76,-10,1.45,.12,1.05,steel)
  const shade=new T.Mesh(new T.ConeGeometry(1.63,.53,10),new T.MeshStandardMaterial({color:0xe6bc37}))
  shade.position.set(x,2.44,-10);group.add(shade)
 }
 row(shops.hotel,[['타겟 헌터','#a4a9a9','#fff'],['9coco','#221e1b','#e7cf98'],['PANDORA.DOG',cream,navy],['대한치킨',cream,red]],0xd9d0c2,'glass')
 sign('INTERNATIONAL HOTEL',98,7.64,11.5,15.7,1.36,'#863437',cream,Math.PI,'Yeong-Jong')
 sign('콘서트  ♫  노래연습장',85,7.64,11.5,9.8,1.36,'#ded4cd','#763563')
 sign('♪    ♫    ♩',85,5.77,11.75,9.6,1.85,'#394355','#bbc6cc')
 sign('슈바인학센',98,5.87,11.75,9,1.23,cream,red)
 sign('Lucky Plaza',101,9.03,11.54,9,.93,'#c4b7aa','#303146')
 sign('INTERNATIONAL HOTEL',79.69,7.4,22,18,1.8,red,cream,-Math.PI/2)

 row(shops.market,[['뽑기왕','#d53383'],['라면공방',cream,red,'무인라면전문점'],[''],['영종관광어시장','#153d60',cream,'1F   활어회센터'],['조개92',navy,gold]],0x49464b,'glass','stone')
 for(let j=0;j<=24;j++){
  const x=116+j*1.5
  box(x,8.67,9.88,.065,1.82,.13,steel)
 }
 for(const y of [5.02,7.69,9.48])box(134,y,9.79,36,.105,.19,steel)
 for(const [x,w,text,bg,fg] of [
  [120,7.9,'조개구이 무한리필','#e18a3b','#192953'],
  [128,7.9,'바지락 칼국수',cream,red],
  [137,9.9,'회  8가지 해산물',cream,'#882c28'],
  [147,9.9,'영종도 조개92','#222f4b',cream]
 ])sign(text,x,8.63,9.5,w,1.67,bg,fg)
 // Individual rooftop letters on an open steel truss.
 for(const y of [9.6,11.35])box(134,y,10,21,.085,.13,steel)
 for(const [i,ch] of [...'영종관광어시장'].entries()){
  const x=142.7-i*2.91
  box(x,9.98,10.06,.11,3.04,.11,steel)
  const o=sign(ch,x,10.52,9.72,2.2,2.26,'transparent',i<4?'#9b2738':'#124383')
  o.material.transparent=true;o.material.depthWrite=false
 }
 sign('라면공방',115.63,3.87,15,9.2,1.22,cream,red,-Math.PI/2,'무인라면전문점')
 sign('조개구이 무한리필',115.63,7.57,16,11.5,1.57,'#dd833d',navy,-Math.PI/2)
 sign('영종관광어시장',152.32,7.2,22,18,1.63,cream,navy,Math.PI/2)
 for(let j=0;j<3;j++){
  const x=117.1+j*1.2
  box(x,1.02,9.3,1.05,2.1,.97,0xdb4289)
  box(x,1.25,8.79,.89,.88,.06,0x4f3858)
  sign('뽑기왕',x,1.89,8.73,1,.37,'#e54996')
  box(x,.56,8.78,.5,.21,.08,0x282430)
 }
 // Split glazed and stone elevations on the west face of the plaza tower.
 row(shops.plaza,[['88 조개구이',cream,red],['타워 횟집',navy,gold],['바다뷰',navy,'#76cef6']],0x556071,'glass','siding')
 kit.skin('stone',170.54,20.1,24.44,1.12,40.2,9.22,0xbcb4a8)
 for(let j=0;j<10;j++){
  const y=6.25+j*3.55
  box(170.68,y-1.5,14.9,.71,.46,9.98,j%3?0xcfd6d8:0x5d6a75)
  for(let k=0;k<3;k++)kit.bays(169.96,y,22.3+k*2.15,1.1,1.94,-Math.PI/2,2)
 }
 for(const [name,y,z,w,bg,fg,sub] of [
  ['88 조개구이',3.7,15,9.6,cream,red],['오션뷰 횟집',7.9,12.6,4.6,'#e9edf2','#2a4fae'],['해물찜 칼국수',7.9,17.4,4.6,'#1d1a17','#e3b45a'],
  ['와인BAR',11.8,12.4,4,'#1b1410','#ff8a2b'],['뷰노래연습장',15.35,14.95,9,'#20232b','#7fb4ff'],['영해식당 활어회',18.9,14.95,9,'#1f2c3a','#ff8d70'],
  ['puzzle.withme',26,14.9,9.3,'#1d2f66',cream],['RENDÉJÀ-VOUS',29.55,14.9,9.3,'#16181d',cream],['바다를 품은 카페',33.1,14.9,9.3,'#8fd0dc','#1d3b55'],['bread&co.',36.65,14.9,8.4,'#d6dadb','#6d7376','BAKERY CAFE'],
  ['어시장횟집',9.7,24.4,8.8,'#2f86b5',cream,'오션뷰 3F'],['cafe ULT',13.25,24.4,6.4,'#7d8084',cream],['대한수산 조개구이',16.8,24.4,8.8,gold,'#7c1f4e','전체 바다가 보이는'],
  ['Cafe Baetteo',23.9,24.4,7.6,'#1a1b20','#ff8a5c'],['RENDÉJÀ-VOUS',27.45,24.4,8.4,'#7d8084',cream],['카페아테라토 9F',31,24.4,8,'#26282d',cream],['bread&co.',34.55,24.5,8.2,'#7d8084',cream,'BAKERY CAFE']
 ])sign(name,z>20?169.74:170.22,y,z,w,1.15,bg,fg,-Math.PI/2,sub)
 // The stone shaft ends in an open frame above the roof.
 for(const z of [20.3,28.6])box(172.5,42.2,z,5,4,.9,0xa9a49b)
 box(172.5,44.6,24.44,5,.9,9.2,0xa9a49b)
 sign('은하수로',173.9,10.6,9.22,5.6,1.11,'#17568d',cream,Math.PI,'Eunhasu-ro')
 const [ka,kb,kl,kr,kh]=shops.kiosk
 const kx=(ka+kb)/2,kz=(kl+kr)/2
 kit.skin('siding',kx,kh/2,kz,kb-ka,kh,kr-kl,0xc1c1b7)
 box(kx,kh,kz,kb-ka+.9,.21,kr-kl+.9,0x707c84)
 windowRow(ka-.02,1.73,kz,kr-kl-1,3,-Math.PI/2,0,2)
 // Shopfront towards the street, service side towards the square.
 windowRow(kx,1.73,kr+.02,kb-ka-.6,3,0,0,1)
 box(kx,3.32,kr+.6,kb-ka-.2,.1,1.3,blue);box(ka-.6,3.32,kz,1.3,.1,kr-kl-.4,blue)
 kit.service(kb+.02,kz,Math.PI/2,kr-kl-1,3)
 for(const s of [-1,1]){kit.place('louver',kx+s*1.6,1.9,kl-.02,Math.PI);kit.place('ac',kx+s*1.6,.1,kl-.02,Math.PI)}
 kit.place('cooler',kx,kh+.1,kz+4,Math.PI/2)
 for(let j=0;j<8;j++)box(94+j*3,-.015,-31,.12,.018,6,ivory)
 for(let j=0;j<24;j++){
  const x=-46+j*3.32
  if(x>1&&x<6)continue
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
  for(const [a,b,w] of kerbs(z)){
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
 for(const x of [-31,12,44,83,104,128,149]){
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
 for(const x of [62,150]){
  box(x,3.05,-6.5,.18,6.1,.18,steel)
  box(x,6,-2,.12,.12,9,steel)
  for(const z of [-4,1]){
   box(x,5.7,z,.32,.59,1.35,black)
   box(x-.18,5.7,z,.06,.29,.29,0xffb300)
  }
 }
 sign('은하수로',149.75,4.65,-5,4,1.15,'#205298',cream,-Math.PI/2,'Eunhasu-ro')
 pavement(group,box,[[-15,9],[-23,-9],[18,-10],[32,9.1],[46,-10],[66,9],[87,-8.3],[105,7.8],[125,-8.6],[112,7.8]])
 const parked=[[-33,-6.2],[-16,-6.25],[-27,6],[-19,6],[17,6.4],[31,6.4],[50,6.35],[87,4.68],[95,4.68],[104,4.68],[127,4.68],[105,-4.7],[112,-4.7],[119,-4.7],[133,-4.65],[20,-6.35],[-23,-6.24]]
 for(const [i,[x,z]] of parked.entries()){
  const o=car([0xededeb,0x222832,0xb6bbc0,0xf6f5f1][i%4]);group.add(o)
  o.rotation.y=z>0?-Math.PI/2:Math.PI/2;o.position.set(x,0,z)
 }
 for(const x of [139.68,142.72])box(x,1.51,9.45,.16,3,.68,steel)
 sign('입구   ENTER',141.2,2.69,9.09,2.91,.46,'#ffca36',navy)
 const fair=marketStreet(group)
 storefrontDetails(box,sign)
 const visit=visitors(group)
 group.userData.visit=(t,dt,range)=>{visit(t,dt,range);fair(t,dt,range)}
 waterfront(group,box,sign)
 unit.setAttribute('isSteel',new T.InstancedBufferAttribute(new Float32Array(parts.map(p=>p[2])),1))
 const batch=new T.InstancedMesh(unit,portSurface(),parts.length)
 parts.forEach(([m,c],i)=>{batch.setMatrixAt(i,m);batch.setColorAt(i,c)})
 batch.castShadow=batch.receiveShadow=true;group.add(batch)
 kit.finish(group)
 return group
}

function waterfront(group,box,sign){
 const metal=0x3f5058,white=0xe8eef1
 const rim=[[211,6],[141,-43],quayStart]
 for(let i=1;i<rim.length;i++){
  const [x,z]=rim[i-1],[a,b]=rim[i],len=Math.hypot(a-x,b-z),r=-Math.atan2(b-z,a-x)
  const beam=(y,h,d,c)=>box((x+a)/2,y,(z+b)/2,len,h,d,c,r)
  beam(-1.26,2.63,.56,0x777673)
  for(let j=0;j<len;j+=2.4){
   const u=x+j*Math.cos(r)
   box(u,.59,z-j*Math.sin(r),.095,1.18,.095,metal)
  }
  for(const y of [.24,.42,.6,.78,1.09])beam(y,y>1?.083:.028,.068,metal)
 }
 // Concentric granite bands and staggered pavers.
 for(let x=156;x<193;x+=.72)for(let z=-15;z<9;z+=.72){
  if(z< -42+(x-141)*.7)continue
  const r=Math.hypot(x-164,z+4)
  box(x,.013,z,.708,.05,.708,Math.sin(x*37+z*71)>.2?0x928d89:0x807f80)
 }
 for(const radius of [6.6,10.8]){
  const band=new T.Mesh(new T.RingGeometry(radius-.52,radius+.52,112),new T.MeshStandardMaterial({color:0xe0d9ca}))
  band.rotation.x=-Math.PI/2;band.position.set(164,.044,-4);band.receiveShadow=true;group.add(band)
 }
 for(const [x,z] of [[160,-14],[178,-10],[190,-4],[178,6]]){
  box(x,3,z,.12,6,.12,metal)
  box(x,6,z+.56,.19,.13,1.26,metal)
  box(x,5.92,z+.85,.18,.04,.65,white)
 }
 for(const x of [170,174]){
  box(x,.49,-11,3.2,.14,.65,0x765342)
  for(const d of [-1,1])box(x+d*1.28,.25,-11,.15,.5,.51,metal)
 }
 // Layered wave, crescent and perforations on the freestanding sign.
 const curve=new T.CatmullRomCurve3([[6,.23],[4,.58],[2,1.46],[0,1.68],[-2,1.28],[-4,.47],[-6,.35],[-7,1.28],[-6.75,2.54],[-5.7,3.12],[-4.95,2.72]].map(([z,y])=>new T.Vector3(164.6,y,z-5)))
 for(let j=0;j<3;j++){
  const wave=new T.Mesh(new T.TubeGeometry(curve,96,.18,10,false),new T.MeshStandardMaterial({color:[0x13276d,0x23aec1,white][j]}))
  wave.position.y=j*.23;wave.castShadow=true;group.add(wave)
 }
 for(let i=0;i<88;i++){
  const {y,z}=curve.getPoint(i/145)
  box(164.6,y/2,z,.37,y,.2,0x16245c)
  if(i%3===0)for(let k=.28;k<y-.13;k+=.28)box(164.4,k,z,.05,.052,.052,white)
 }
 const moon=new T.Mesh(new T.TorusGeometry(1.54,.14,10,60,3.46),new T.MeshStandardMaterial({color:0xffbb38}))
 moon.rotation.order='YXZ';moon.rotation.y=-Math.PI/2;moon.rotation.z=1.13
 moon.position.set(164.78,2.39,-10.78);group.add(moon)
 for(const [i,ch] of [...'은하수광장'].entries()){
  const z=-6.68+i*.84,y=2.66-.081*(i-2)**2
  const shadow=sign(ch,164.4,y-.038,z+.017,1.04,1.04,'transparent','#153555',-Math.PI/2)
  shadow.material.transparent=true;shadow.material.depthWrite=false
  const o=sign(ch,164.31,y,z,1,1,'transparent','#fff5da',-Math.PI/2)
  o.renderOrder=2
  o.material.transparent=true;o.material.depthWrite=false
  box(164.58,y-.32,z,.06,.42,.055,metal)
 }
 for(let i=0;i<7;i++)box(158,.48,-16+i*2,.16,.96,.16,metal)
 terminal(box,sign)
 portShore(group,box)
 const ramp=group.userData.ramp=new T.Group()
 group.add(ramp)
 const [x,z]=pier.at(pier.length),[u,v]=pier.at(pier.length+rampLength)
 gangway(ramp,x,-.035,z,u,.48,v,6,0x456d87)
 group.userData.ship=carFerry(group)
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
function terminal(box,sign){
 const cream=0xece8dc,gold=0xefba42
 function beam(frame,d,r,y,length,h,width,color){
  const [x,z]=frame.at(d,r)
  box(x,y,z,length,h,width,color,frame.yaw)
 }
 for(const frame of [approach,pier]){
  const start=frame===pier?0:10,end=frame.length
  const line=(r,y,h,w,color)=>beam(frame,(start+end)/2,r,y,end-start,h,w,color)
  line(0,-1.23,2.54,13,0x797c7e)
  line(0,.063,.013,.12,gold)
  line(4.95,.052,.018,2.23,0xb2aaa2)
  line(3.84,.073,.012,.13,cream)
 }
}
export function makeSea(sun){
 // The memorial hall has its own sky and fixed sun direction.
 const light=new T.Vector3(.63,.42,1).normalize()
 const mat=new T.ShaderMaterial({
  fog:true,
  uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),time:{value:0},lightDir:{value:light},
   wake:{value:new T.Vector4()},thrust:{value:0},mirrorOn:{value:0},mirrorMap:{value:null},mirrorVP:{value:new T.Matrix4()},
   night:{value:0},overcast:{value:0},glow:{value:new T.Color(0)},glowFrom:{value:new T.Vector3()}},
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
  uniform vec3 lightDir,glow,glowFrom;
  uniform vec4 wake;
  uniform float thrust,mirrorOn;
  uniform sampler2D mirrorMap;
  uniform mat4 mirrorVP;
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
   // Short wind ripples crossing the longer swell off Yeongjongjin.
   vec2 localSea=p-vec2(7075.,94.);
   float shoreWind=1.-smoothstep(115.,235.,length(localSea));
   if(shoreWind>.001){
    vec3 wind=ripple(mat2(.94,.34,-.34,.94)*localSea*vec2(1.8,7.6)+vec2(.63*t,2.2*t));
    slope+=shoreWind*wind.yz*vec2(.065,.13)*(1.-smoothstep(.07,.32,footprint));
   }
   vec3 n=normalize(vec3(-slope.x,1.,-slope.y));
   vec3 r=reflect(-view,n);
   float f=pow(1.-clamp(dot(n,view),0.,1.),4.);
   float silt=ripple(p*.012).x;
   vec3 water=mix(vec3(.11,.32,.36),vec3(.32,.41,.37),silt);
   water+=.075*((swell.x-.5)*broad+(chop.x-.5)*mid);
   vec3 sky=mix(vec3(.62,.72,.77),vec3(.22,.46,.67),smoothstep(.0,.68,r.y));
   vec3 col=mix(water,sky,.11+.7*f);
   col+=shoreWind*vec3(.075,.084,.093)*(slope.y+.43*slope.x)*mid;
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
    // Fireworks stretch into coloured streaks on the ripples.
    float fire=clamp(dot(r,normalize(glowFrom-wp)),0.,1.);
    col+=glow*(.05*pow(fire,5.)+.3*pow(fire,40.));
   }
   if(overcast>0.){
    vec3 gray=mix(vec3(.165,.239,.26),vec3(.5,.57,.61),.14*silt+f*.78);
    gray*=.82+.36*swellLight;
    col=mix(col,gray*mix(vec3(1.),vec3(.17,.23,.31),night),overcast);
   }
   if(mirrorOn>.5){
    vec4 proj=mirrorVP*vec4(wp,1.);
    vec2 uv=proj.xy/max(proj.w,.001)*.5+.5;
    float edgeFade=smoothstep(0.,.028,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
    vec2 bend=vec2(slope.x*.036,slope.y*.16+.021*(swell.x-.5));
    vec4 mirrored=texture2D(mirrorMap,uv+bend);
    vec3 tint=pow(max(mirrored.rgb,vec3(0.)),vec3(.4545))*vec3(.8,.91,.94);
    col=mix(col,tint,edgeFade*mirrored.a*(.43+.49*f)*(1.-smoothstep(95.,310.,proj.w)));
   }
   // Transform to the quay's street frame and follow the breakwater segments.
   vec2 q=mat2(.99077,-.13558,.13558,.99077)*(p-vec2(7111.3,-212.9));
   if(q.x>${quayStart[0]} && q.x<211.){
    float edge=q.x<141.?${quayStart[1]}+(q.x-${quayStart[0]})*${quaySlope}:-43.+(q.x-141.)*.7;
    float dist=edge-q.y;
    float foam=(1.-smoothstep(.1,1.45,abs(dist)+.55*swell.x))*
      smoothstep(.29,.79,chop.x+.19*sin(t*4.+q.x));
    col*=1.-.25*exp(-abs(dist)*.54);
    col=mix(col,vec3(.83,.91,.87),foam*(.72-.61*night));
   }
   if(thrust>.001){
    vec2 delta=p-wake.xy;
    float aft=dot(delta,wake.zw);
    float side=abs(dot(delta,vec2(wake.w,-wake.z)));
    float turbulence=.44*swell.x+.56*chop.x;
    float trail=smoothstep(19.,28.,aft)*(1.-smoothstep(26.,135.,aft));
    float churn=trail*(1.-smoothstep(4.,9.+aft*.06,side));
    float bow=smoothstep(-24.,-14.,aft)*(1.-smoothstep(0.,89.,aft));
    float ridge=abs(side-7.2-(aft+18.)*.18+1.5*(swell.x-.5));
    float wash=bow*(1.-smoothstep(.25,2.+.028*(aft+24.),ridge));
    float foam=clamp(churn+wash,0.,1.)*thrust;
    col=mix(col,vec3(.42,.69,.69),foam*.44*(1.-night*.85));
    col=mix(col,vec3(.91,.98,1.)*(1.-night*.8),foam*smoothstep(.19,.8,turbulence));
   }
   gl_FragColor=vec4(col,1.);
   #include <fog_fragment>
  }`
 })
 const o=new T.Mesh(new T.PlaneGeometry(4600,4600),mat);o.rotation.x=-Math.PI/2
 if(sun)o.onBeforeRender=()=>light.subVectors(sun.position,sun.target.position).normalize()
 return o
}
