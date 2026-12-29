import {cityNight,streetLights} from '../environment/city-lights.js'
import {officeExterior} from '../landmarks/office.js'
import * as T from '../../node_modules/three/build/three.module.js'

// Local x runs northwest along Jayeon-daero. Local z points northeast.
export const direction=Math.atan2(-110.1,-132.9)
const base=new T.Vector3(5355,0,191)
export const cityPoint=(x,y,z)=>new T.Vector3(x,y,z).applyAxisAngle(new T.Vector3(0,1,0),-direction).add(base)
export const cityViews=[
 null,
 [74,2.65,-8,Math.PI/2,.29,'비젼프라자 II'],
 [36,2.75,-6,-1.61,.24,'스카이가든'],
 [-17,2.55,-2,1.48,.18,'그랜드블루'],
 [41,2.55,65,-.45,.11,'상가 뒷길'],
 [-71,2.5,149,-.27,.054,'하늘별빛로65번길'],
 [185,2.55,94,2.17,.25,'하늘중앙로']
]
export const replaces=new Set(['5019.4,272.1','5343.8,116.1','5355.7,170.1','5269.1,204','5333.2,192.7','5365.1,258.9','5407.6,173.6','5426.9,188.7','5308.2,58.1','5331.6,29.9','5373.8,113.3','5454,112.8','5561.8,151.4'])
export function avenue(e){
 return e.name==='자연대로'&&Math.min(e.a.x,e.b.x)>5212&&Math.max(e.a.x,e.b.x)<5406
}
const source=await new T.TextureLoader().loadAsync('assets/textures/skycity.webp')
function surface(x,y,w,h){
 const c=document.createElement('canvas')
 c.width=768;c.height=h===.25?384:768
 const n=source.image.width
 c.getContext('2d').drawImage(source.image,n*x+2,n*y+2,n*w-4,n*h-4,0,0,c.width,c.height)
 const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping
 map.anisotropy=8;map.colorSpace=T.SRGBColorSpace
 return new T.MeshStandardMaterial({map,roughness:.37,metalness:.06})
}
const panels=[surface(0,0,.5,.5),surface(.5,0,.5,.5),surface(0,.5,.5,.25),surface(0,.75,.5,.25),surface(.5,.5,.5,.25),surface(.5,.75,.5,.25)]
// Upper-storey glass uses a repeating four-floor texture.
for(const panel of panels.slice(0,2))panel.onBeforeCompile=shader=>{
 shader.uniforms.cityNight=cityNight
 shader.fragmentShader='uniform float cityNight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
  if(cityNight>.0){
   vec2 room=vMapUv*vec2(6.,4.);
   float id=fract(sin(dot(floor(room),vec2(73.43,18.77)))*724.1);
   vec2 pane=1.-smoothstep(vec2(.31,.24),vec2(.43,.38),abs(fract(room)-.5));
   float glass=smoothstep(.005,.06,diffuseColor.b-diffuseColor.r);
   vec3 bulb=mix(vec3(1.,.59,.23),vec3(.55,.74,1.),step(.83,id));
   outgoingLight+=bulb*cityNight*pane.x*pane.y*glass*step(.57,id)*.52;
  }
  #include <opaque_fragment>
 `)
}
const PI=Math.PI,slate=0x383b45,steel=0x636976,pale=0xdcdcd8,cream=0xded3bf,ink=0x161d2a
const dark='#212534',gold='#ffdc69',white='#fffaf2',wine='#9a2336',navy='#183377'
export function district(scene,car,data){
 data.cityTrees=[]
 function tree(x,z,h,y=0){
  const p=cityPoint(x,y,z)
  const n=Math.sin(x*.71+z*.25)*17341.71
  data.cityTrees.push({x:p.x,y,z:p.z,h,kind:'street',seed:n-Math.floor(n)})
 }
 const root=new T.Group();root.position.copy(base);root.rotation.y=-direction;scene.add(root)
 const boxes=[],tmp=new T.Object3D()
 function block(x,y,z,w,h,d,c,ry=0,rz=0){
  tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(0,ry,rz);tmp.updateMatrix()
  boxes.push([tmp.matrix.clone(),new T.Color(c)])
 }
 function face(x,y,z,w,h,rot,material,repeatX=1,repeatY=1){
  const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
  for(let i=0;i<4;i++)uv.setXY(i,uv.getX(i)*repeatX,uv.getY(i)*repeatY)
  const m=new T.Mesh(g,material);m.position.set(x,y,z);m.rotation.y=rot;m.receiveShadow=true;root.add(m)
  return m
 }
 const fixtures=[]
 const signs=new Map()
 function board(text,x,y,z,w,h,rot,bg=dark,fg=white,sub=''){
  const key=[text,bg,fg,sub].join('/')
  if(!signs.has(key)){
   const c=document.createElement('canvas');c.width=768;c.height=160
   const ctx=c.getContext('2d')
   ctx.fillStyle=bg;ctx.fillRect(0,0,768,160)
   ctx.textAlign='center';ctx.fillStyle=fg;ctx.shadowColor='#0009';ctx.shadowBlur=4;ctx.shadowOffsetY=3
   ctx.font='900 '+(sub?86:111)+'px sans-serif'
   if(text==='60'){ctx.scale(4.65,1);ctx.fillText(text,82.6,119,147)}
   else ctx.fillText(text,384,sub?92:119,716)
   if(sub){ctx.font='bold 37px sans-serif';ctx.fillText(sub,384,144,716)}
   const map=new T.CanvasTexture(c);map.anisotropy=8;map.colorSpace=T.SRGBColorSpace
   signs.set(key,new T.MeshBasicMaterial({map}))
  }
  if(bg!=='transparent')block(x-.09*Math.sin(rot),y,z-.09*Math.cos(rot),w+.08,h+.07,.16,slate,rot)
  return face(x,y,z,w,h,rot,signs.get(key))
 }
 function tower(a,b,start,end,height,type,paint,accent,baseH=11){
  const w=b-a,d=end-start,x=(a+b)/2,z=(start+end)/2
  block(x,height/2-.13,z,w,height+.26,d,paint)
  block(x,height,z,w+.46,.59,d+.46,pale)
  block(x,height+1.4,z,w*.54,2.6,d*.59,steel)
  const hh=height-baseH
  for(const s of [-1,1]){
   const r=s>0?0:PI
   const side=z+s*(d/2+.04)
   face(x,baseH+hh/2,side,w-.66,hh,r,panels[type],Math.max(1,Math.round(w/13)),Math.round(hh/3.28)/4)
   face(x+s*(w/2+.04),height/2,z,d-.45,height,s*PI/2,panels[type],Math.max(1,Math.round(d/14)),Math.round(height/3.3)/4)
   const bays=Math.max(3,Math.round(w/4))
   for(let i=0;i<=bays;i++)block(a+.26+(w-.52)*i/bays,baseH+hh/2,side,.35,hh,.51,i%5===2?accent:paint)
   for(let h=baseH;h<height;h+=type?3.4:13.2)block(x,h,side,w,.19,.47,paint)
   if(!type){
    block(x-w*.21,baseH+hh/2,side,1.2,hh,.65,accent)
    face(x+w*.18,baseH+hh/2,side+s*.39,3.7,hh,r,panels[1],.28,hh/13)
    for(let h=baseH;h<height;h+=3.35)block(x+w*.18,h,side+s*.45,4,.18,.4,slate)
   }
  }
 }
 // Recessed shop windows and the arcade columns in front of them.
 function shops(a,b,z,arr,tone=slate,height=10){
  const s=z>0?1:-1,r=s===1?PI:0,w=b-a,step=w/arr.length
  block((a+b)/2,height/2,z+s*.32,w,height,.75,tone)
  face((a+b)/2,6.27,z-s*.11,w-.1,3.5,r,panels[1],w/18,.25)
  for(let i=0;i<arr.length;i++){
   const [text,bg,fg,tex,sub]=arr[i],x=a+step*(i+.5)
   face(x,1.82,z-s*.17,step-.27,3.7,r,panels[tex??2])
   board(text,x,4.02,z-s*.53,step*.89,1.04,r,bg,fg,sub)
   block(x,3.45,z-s*.42,step-.29,.11,.93,ink)
   // Deep door reveals, brushed frames and illuminated soffits under the arcade.
   const door=x+(i%2?-1:1)*step*.18
   for(const dx of [-.9,0,.9])block(door+dx,1.32,z-s*.26,.074,2.64,.18,steel)
   for(const dx of [-.09,.09])block(door+dx,1.19,z-s*.4,.035,.56,.08,pale)
   block(door,2.64,z-s*.26,1.92,.12,.15,ink)
   block(x,.12,z-s*.29,step-.3,.23,.27,slate)
   block(x,3.31,z-s*.75,step*.71,.07,.12,0xffedc5)
   block(x,3.12,z-s*.26,step-.38,.1,.24,steel)
   if(i%2===0){
    block(x,3.4,z-s*1.22,step-.49,.15,1.35,0x283f50)
    block(x,3.19,z-s*1.88,step-.48,.32,.12,0x344e63)
    block(x,3.05,z-s*1.96,step-.48,.045,.04,0xc4b58f)
   }
  }
  for(let i=0;i<=arr.length;i++)block(a+i*step,height/2,z-s*.78,.51,height,1.54,tone)
  block((a+b)/2,8.96,z-s*.78,w+.54,1.84,1.56,tone)
  for(let j=0;j<4;j++)block((a+b)/2,8.28+j*.42,z-s*1.58,w+.48,.15,.07,steel)
 }
 tower(56,95,24,50,39,1,cream,slate)
 shops(56,95,24,[['식사연구소',white,dark,3],['Goobne',dark,'#ff5439',3],['미소야',navy,white,3],['flower',dark,gold,2],['공개토 부동산',gold,dark,5],['김덕후 Pizza',dark,white,3]])
 board('통통 돈까스',67,7.68,22.31,9,1.18,PI,dark,gold)
 board('비젼프라자 II',85,9.74,22.26,14,1.9,PI,dark,white,'자연대로 40')
 board('영종스카이가든',34,9.4,-22.23,14,1.68,0,navy,white)
 board('일성트루엘에디션',32,9.4,22.22,15,1.66,PI,navy,white)
 board('수학전문학원',75,17,23.39,13,1.55,PI,white,navy)
 board('강한영어수학  교육전문',69,22.3,23.36,23,2.25,PI,'#43394a',gold)
 board('다이어트  명품  실내골프장',83,30,23.36,21,1.56,PI,navy,gold)
 for(let k=0;k<5;k++)block(59+k*7.7,27,23.78,.54,17,.63,cream)
 tower(13,52,24,51,75,0,pale,0x556d82)
 shops(13,52,24,[['트루엘',dark,white,5],['부동산','#952855',white,5],['일성 트루엘',dark,gold,2],['공인중개사',wine,white,5],['카페',dark,white,2]])
 tower(-29,8,24,47,78,0,pale,0x416ab1)
 shops(-29,8,24,[['GRANDBLEU HOTEL',dark,white,2],['BÁNH MÌ',dark,white,3],['부동산',navy,gold,5],['HAIR STUDIO',dark,white,2],['블루 PC',navy,white,4]])
 board('GRANDBLEU HOTEL',-21,7.83,22.2,15,1.45,PI,dark,'#9fcfff')
 board('오피스텔 임대가격으로 호텔 숙박',-10,10,22.12,34,1.9,PI,white,navy)
 tower(15,51,-62,-24,84,0,0xe7e6e1,0xc58270)
 shops(15,51,-24,[['이룸푸드',dark,white,3],['요기요PC',dark,'#ff854b',4],['아담',dark,gold,2],['7-ELEVEN',dark,white,4]],0x737682)
 tower(56,91,-61,-24,72,1,slate,0x9b735d)
 shops(56,91,-24,[['Healing Shop',dark,white,2],['세탁365',navy,white,4],['영종스카이스타',dark,gold,2],['스카이 부동산',wine,white,5]],steel)
 tower(-53,-16,-60,-23,79,0,0xe2e4e6,0x37589a)
 shops(-53,-16,-23,[['CU','#762f98','#aafd79',4],['THE',dark,gold,2],['CAFE',dark,white,2],['부동산',gold,dark,5]],steel)
 // Back of the office towers along the shopping lane.
 for(const [a,b,z,titles] of [[56,95,50,['아바타PC','PhoTrees  쌀국수','로스터리랩 나무','남매네갈비']],[13,52,51,['카페','공인중개사','트루엘','헤어'] ],[-29,8,47,['김돼지 짬뽕소','부동산','HOTEL','PC']]]){
  const w=(b-a)/titles.length
  for(let i=0;i<titles.length;i++){
   const x=a+w*(i+.5)
   face(x,1.8,z+.11,w-.18,3.7,0,panels[i%2?3:2])
   board(titles[i],x,4.23,z+.27,w-.3,1.12,0,i?dark:wine,gold)
  }
  face((a+b)/2,7.43,z+.07,b-a,5.08,0,panels[1],2,.41)
 }
 tower(121,164,109,135,43,1,0x524945,cream,0)
 for(const [z,h,w,t,bg,fg] of [[121,6,17,'분양 / 임대','#c33578',white],[120,10,23,'임플란트  심미보철  사랑니  턱관절',gold,dark],[122,13,17,'더바른 치과의원',dark,gold]]){
  board(t,164.46,h,z,w,2.1,PI/2,bg,fg)
 }
 // E-eun Square and its portholes.
 block(64,7.9,105,59,16,60,0xafb3c0)
 shops(34.5,93.5,75,[['로스터리랩 나무',dark,gold,3],['이은스퀘어',dark,white,2],['카페',dark,white,2],['부동산',gold,dark,5],['식당',wine,white,3]],steel)
 for(let k=0;k<6;k++){
  for(let y of [8.1,12.2]){
   const m=new T.Mesh(new T.CircleGeometry(.74,24),new T.MeshStandardMaterial({color:ink}))
   m.rotation.y=PI;m.position.set(39+9.5*k,y,74.93);root.add(m)
  }
  block(39+9.5*k,8,74.87,.05,16,.14,steel)
 }
 // Low retail block and parking lanes behind the central plaza.
 tower(-134,-82,163,218,17,1,steel,pale,0)
 shops(-134,-82,163,[['MG새마을금고',white,navy,5],['Kids Zone',white,wine,2],['학원',navy,white,5],['한양 정육식당',dark,gold,3],['커피',gold,dark,2]])
 // Alternating pavers and tactile strip along Jayeon-daero.
 const tile=document.createElement('canvas');tile.width=tile.height=512
 const c=tile.getContext('2d')
 c.fillStyle='#86817e';c.fillRect(0,0,512,512)
 for(let i=0;i<16;i++)for(let j=0;j<16;j++){
  c.fillStyle=['#ac9082','#baa094','#c8b4ac','#b19287','#beb6ad'][(i*3+j*7+i*j)%5]
  c.fillRect(32*i+1,32*j+1,30,30)
 }
 const paving=new T.CanvasTexture(tile);paving.colorSpace=T.SRGBColorSpace;paving.wrapS=paving.wrapT=T.RepeatWrapping;paving.anisotropy=8
 const walk=new T.MeshStandardMaterial({map:paving})
 for(const s of [-1,1]){
  const sidewalk=face(54,.118,18.3*s,239,8.1,0,walk,53,1.8)
  sidewalk.rotation.x=-PI/2
  block(54,.071,14.24*s,239,.18,.23,0xaaa7a2)
  block(54,.131,17.7*s,239,.018,.33,0xe1b844)
  for(let x=-59;x<170;x+=12){
   if(s>0&&Math.abs(x-74)<5||s<0&&Math.abs(x-36)<5)continue
   if(Math.abs(x-(s>0?57:23))<10)continue
   block(x,.21,15.02*s,7.5,.2,1.14,0x817671)
   for(let j=0;j<18;j++)block(x-3.45+j*.4,.47,15.02*s,.43,.39+.15*Math.sin(j*6.4),.69,0x54692f)
   tree(x,15.02*s,6.9+.55*Math.sin(x),.28)
  }
  for(let x=-52;x<176;x+=32){
   if(s>0&&x===-20)continue
   block(x,5,14.65*s,.19,10,.19,steel)
   block(x,10,12.7*s,.22,.17,4.1,steel)
   fixtures.push([x,9.74,11.24*s])
   block(x,9.9,11.24*s,.44,.21,1.65,slate)
  }
  block(55,.022,14*s,241,.008,.14,0xeeb627)
  for(let lane=1;lane<=3;lane++){
   for(let x=-65;x<168;x+=9)block(x,.019,s*(1.23+lane*3.18),4.35,.008,.14,0xeeeae2)
  }
  for(const x of [s>0?17:0,132])for(let lane=0;lane<4;lane++){
   const m=board('60',x,.037,s*(2.82+lane*3.18),2.44,4.25,-s*PI/2,'transparent','#ede9df')
   m.material.transparent=true;m.material.depthWrite=false;m.rotation.order='YXZ';m.rotation.x=-PI/2
  }
 }
 // Green median to the southeast, black rail and hatched buffer to the northwest.
 block(-10,.19,0,110,.39,2.21,0xa69687)
 block(-10,.42,0,110,.19,1.86,0x847047)
 for(let x=-62;x<45;x+=3.2){
  for(let j=0;j<50;j++)block(x-1.6+j*.064,.86,.73*Math.sin(j*14),.037,.48+.18*Math.sin(x*j),.032,0x826c43,0,Math.sin(j)*.48)
  block(x,.72,0,2.89,.37,1.45,0x6d5838)
  if(Math.sin(x)>.8&&Math.abs(x+17)>5){
   block(x,1.32,0,.17,1.88,.18,0x594336)
   for(let j=0;j<4;j++){
    const pine=new T.Mesh(new T.IcosahedronGeometry(1,2),new T.MeshLambertMaterial({color:j%2?0x2d462e:0x364a30}))
    const pos=pine.geometry.attributes.position
    for(let v=0;v<pos.count;v++){
     const q=new T.Vector3().fromBufferAttribute(pos,v)
     q.multiplyScalar(1+.23*Math.sin(q.x*323+q.y*167+q.z*216))
     pos.setXYZ(v,q.x,q.y,q.z)
    }
    pine.geometry.computeVertexNormals()
    pine.position.set(x+Math.sin(j*4)*.52,1.8+j*.28,Math.cos(j*3)*.37);pine.scale.set(.93,.46,.68);pine.castShadow=true;root.add(pine)
   }
  }
 }
 for(let x=46;x<165;x+=3){
  for(const o of [-.16,.16]){
   block(x+o,.54,0,.094,1.08,.094,ink)
   for(let y of [.58,.94])block(x+o,y,0,.102,.092,.102,0xffc740)
  }
  block(x,.018,0,.12,.008,2.55,0xf5bb46,.7)
  block(x,.4,.94,.082,.8,.082,0xca5129)
  block(x,.66,.94,.09,.11,.09,pale)
 }
 for(let y of [.36,.68,.95])block(105,y,0,119,.085,.085,ink)
 for(const s of [-1,1])block(55,.02,s*1.16,238,.009,.14,0xe7b744)
 for(let i=-13;i<=13;i++)block(171,.024,i,4.2,.01,.53,pale)
 block(167,.024,7,.45,.01,13,pale)
 for(const z of [-14,14]){
  block(176,4,z,.23,8,.23,steel)
  block(176,7.8,z*.53,.13,.16,14.3,steel)
  block(176,7.39,z*.52,.32,.88,3.42,ink)
  block(175.8,7.39,z*.52-.91,.075,.36,.37,0x43ed80)
 }
 board('하늘중앙로',175.58,6.35,10,5.35,1.44,-PI/2,'#1a5591',white,'Haneuljungang-ro')
 const shelterGlass=new T.MeshStandardMaterial({color:0x84b7bb,transparent:true,opacity:.38,side:T.DoubleSide})
 for(const [x,s] of [[50,1],[28,-1]]){
  block(x,3,15.93*s,7.45,.19,2.78,ink)
  for(let j=-3;j<=3;j+=1.5)block(x+j,1.55,16.86*s,.085,2.9,.1,ink)
  block(x,1.53,15.94*s,.11,2.9,2.07,ink)
  face(x,1.57,16.81*s,6.4,2.75,0,shelterGlass)
  face(x-3.14,1.57,15.95*s,1.94,2.8,PI/2,shelterGlass)
  block(x,.6,16.2*s,5.6,.15,.62,0x885738)
  block(x-3.25,1.51,15.5*s,.22,2.93,.51,0xe0bf31)
  board('영종하늘도시',x,2.77,14.51*s,5.58,.51,s>0?PI:0,'#205548')
  block(x,.024,10.89*s,12,.009,.16,pale)
 }
 // Raised plaza and heart-shaped arcade seen from the shopping street.
 block(-14,.035,106,77,.18,66,0xa09086)
 block(-17,.155,106,62,.09,51,0xc2b8ae)
 for(let i=0;i<4;i++){
  const pts=[]
  for(let j=0;j<=80;j++){
   const t=2*PI*j/80
   pts.push(new T.Vector3(-44+1.45*Math.sin(t)**3-i*.65,2.9+.156*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t)),131+2.6*Math.sin(t)**3+i*.36))
  }
  const heart=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),80,.13,7),new T.MeshStandardMaterial({color:i===0?0xe6a0ad:slate}))
  root.add(heart)
 }
 for(let i=0;i<7;i++)block(-49+i*10,.5,78,5.8,.88,1,0x988577)
 for(let z=76;z<139;z+=3.2)block(-67,.44,z,.1,.88,.1,0xe0602d)
 for(let x=-139;x<83;x+=9){
  if(Math.abs(x+63)<12)continue
  block(x,.022,148,4,.009,.13,0xebe3c9)
 }
 for(let x=-69;x<=-57;x++)block(x,.026,140,.5,.01,3.4,pale)
 for(const x of [-74,-52])for(let z=143;z<154;z++)block(x,.026,z,3.6,.01,.49,pale)
 for(const [i,[x,z,r]] of [[-24,152,1],[-34,152,1],[-13,152,1],[64,61,-1],[39,67,1],[177,109,0],[177,122,0]].entries()){
  const o=car([0xebebea,0x232636,0x81838a][i%3]);root.add(o);o.position.set(x,0,z);o.rotation.y=-r*PI/2
 }
 // The plaza is bordered by a construction fence and planted seating.
 for(let i=0;i<7;i++){
  block(-54+i*3.1,1.53,26,3.04,3.32,.15,0xbac1c9)
  block(-54+i*3.1,1.53,53,3.04,3.32,.15,0xc4c9d0)
  block(-55.5+i*3.1,1.65,53,.07,3.7,.26,steel)
  if(i%3===1)board('영종하늘도시',-54+i*3.1,1.82,53.22,3,1.02,0,'#39709a')
 }
 for(let i=0;i<8;i++){
  const x=-47+i*8
  block(x,.37,117,6.6,.55,3.6,0xb0a79c)
  block(x,.71,117,6.3,.27,3.25,0x726446)
  block(x,.63,119,5.6,.13,.62,0x805f45)
  for(let j=-2;j<=2;j++)block(x+j,.89,117,.96,.38,2.54,0x59613d)
 }
 for(const z of [55.2,71.8]){
  const m=face(15,-.033,z,191,7,0,walk,41,1.6)
  m.rotation.x=-PI/2
  block(15,-.017,z,190,.018,.25,0xd4a434)
 }
 for(const x of [172,201]){
  const m=face(x,-.028,103,8,159,0,walk,2,35)
  m.rotation.x=-PI/2
 }
 // Exposed sides of the buildings on the plaza intersection.
 for(const x of [34.43,93.57]){
  const rot=x<50?-PI/2:PI/2
  for(let j=0;j<7;j++){
   const z=79.4+j*8.48
   face(x,1.8,z,8.2,3.68,rot,panels[2+j%3])
   block(x,4.15,z,.25,1.32,8.43,slate)
   for(let y of [8,12]){
    const disc=new T.Mesh(new T.CircleGeometry(.73,20),new T.MeshStandardMaterial({color:ink}))
    disc.rotation.y=rot;disc.position.set(x,y,z);root.add(disc)
   }
  }
 }
 for(let j=0;j<6;j++)block(43+j*9,2.37,72,.17,4.9,.17,slate)
 for(let j=0;j<6;j++)block(43+j*9,4.8,73,8.98,.15,3.4,0x1a3468)
 // Planted edges of the central square and guard rail at Haneuljungang-ro.
 officeExterior(block,board,tree)
 for(let x=-44;x<27;x+=9){tree(x,112,5.5+Math.cos(x));tree(x,83,6.7+Math.sin(x))}
 for(let z=28;z<141;z+=16)tree(202,z,7)
 for(let z=32;z<137;z+=3.2){
  block(186.6,.51,z,.094,1.02,.094,ink)
  for(let y of [.58,.93])block(186.6,y,z,.11,.095,.11,0xdbac46)
 }
 for(const y of [.42,.73,.94])block(186.6,y,84,.07,.06,105,ink)
 for(const z of [73,100,120,135]){
  block(168,.29,z,1.27,.56,9,0x8f8479)
  block(168,.74,z,1.1,.55,8.9,0x5f5030)
 }
 for(let j=5;j<9;j++){
  block(164.6,2.1,75+j*7,.86,4.2,.42,slate)
  block(164.6,.21,75+j*7,1.23,.42,.89,pale)
 }
 for(const x of [-109,-96,-83,-42,-27,-8,8,23,40,55,70,85,101]){
  block(x,.018,147.9,7,.009,.12,0xffbc2c)
 }
 // Small stainless-steel sculptures in the arcade forecourts.
 for(const [x,z] of [[11,-20],[-32,20],[54,-20]]){
  const shape=new T.Mesh(new T.TorusKnotGeometry(.76,.11,80,8,2,3),new T.MeshStandardMaterial({metalness:.52,roughness:.21,color:0xd1dbe8}))
  shape.scale.y=1.64;shape.position.set(x,2.5,z);shape.castShadow=true;root.add(shape)
  block(x,.48,z,2.5,.85,1.63,steel)
 }
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.71}),boxes.length)
 boxes.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
 mesh.castShadow=mesh.receiveShadow=true;root.add(mesh)
 streetLights(root,fixtures)
 return root
}
