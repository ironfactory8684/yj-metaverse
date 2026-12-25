// Yeongjong-gu's floor list and the two doorway diagrams establish the zones.
// Dimensions, objects and illustrated graphics are interpretive models.
import * as T from '../../node_modules/three/build/three.module.js'
import {museumPoint} from './history-approach.js'
const [doorX,doorZ]=museumPoint(0,13.5)
export const historySite={key:'history',x:7102+doorX,z:23+doorZ}
export const historyTitles=['','제1전시실 · 선사와 고려','제2전시실 · 영종의 변천','기획전시실 · 세계여행']
const {PI,sin,cos,abs,hypot}=Math
const zones=[null,
 [[-7,-12,8,16,'#a78059','02 자연도'],[1,-12,12,16,'#925233','01 선사']],
 [[-13,-12,9,16,'#43879a','05 생활'],[-4,-12,9,10,'#90796d','04 개항'],[5,-12,8,16,'#779553','03 영종진'],[-4,-2,9,6,'#335781','06 공항']],
 [[-13,-12,26,16,'#467673','여행의 기록']]]
export function historyHall(n){
 const scene=new T.Scene(),spots=[],blocks=[],batches=new Map()
 const cube=new T.BoxGeometry(),pole=new T.CylinderGeometry(.5,.5,1,24),stone=new T.DodecahedronGeometry(.5)
 const ball=new T.SphereGeometry(.5,24,16),o=new T.Object3D()
 const chalk=0xeee9da,iron=0x293239,wood=0x885735,gold=0xbb9256,gray=0x53565a
 const dark='#26323d',ivory='#f2ecdc',blue='#1a475b'
 const solid=new T.MeshStandardMaterial({roughness:.7})
 const luminous=new T.MeshBasicMaterial()
 const glass=new T.MeshPhongMaterial({color:0xbfdedb,opacity:.13,transparent:true,depthWrite:false,shininess:90})
 const white=new T.HemisphereLight(0xfff6e7,0xe0d1c2,1.62)
 const key=new T.DirectionalLight(0xffebce,1.12);key.position.set(5,9,7)
 scene.add(white,key)
 function box(x,y,z,w,h,d,c,ry=0,g=cube,mat=solid,rz=0){
  o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(0,ry,rz,'YXZ');o.updateMatrix()
  const id=g.id+'-'+mat.id
  if(!batches.has(id))batches.set(id,{g,mat,list:[]})
  batches.get(id).list.push([o.matrix.clone(),new T.Color(c)])
 }
 function block(x,z,w,d){blocks.push([x,z,w/2+.24,d/2+.24])}
 function wall(x,z,w,d,c=chalk){
  box(x,2.05,z,w,4.1,d,c);box(x,.07,z,w+.03,.14,d+.03,iron);block(x,z,w,d)
 }
 function spot(x,z,title,stat,sub,body,r=3.2){
  spots.push({i:spots.length,x,z,title,stat,sub,body,r})
 }
 function panel(x,y,z,w,h,a,paint){
  const c=document.createElement('canvas')
  c.width=1024;c.height=Math.round(1024*h/w)
  const ctx=c.getContext('2d');ctx.scale(c.width/1024,c.height/(1024*h/w))
  paint(ctx,1024,1024*h/w)
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}))
  m.position.set(x,y,z);m.rotation.y=a;scene.add(m)
 }
 function label(x,y,z,w,h,text,bg=dark,fg=ivory,a=0){
  panel(x,y,z,w,h,a,(c,W,H)=>{
   c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle=fg;c.font='bold '+H*.55+'px sans-serif'
   c.textAlign='center';c.textBaseline='middle';c.fillText(text,W*.5,H*.52,W*.93)
  })
 }
 function panorama(x,y,z,w,h,title,a=0){
  panel(x,y,z,w,h,a,(c,W,H)=>{
   const sky=c.createLinearGradient(0,0,0,H)
   sky.addColorStop(0,'#609ab7');sky.addColorStop(.65,'#ffdda2');sky.addColorStop(1,'#458795')
   c.fillStyle=sky;c.fillRect(0,0,W,H)
   c.fillStyle='#ffebba';c.beginPath();c.arc(770,H*.36,H*.14,0,2*PI);c.fill()
   for(let j=0;j<4;j++){
    c.fillStyle=['#839a8d','#587b78','#365c62','#173749'][j]
    c.beginPath();c.moveTo(0,H)
    for(let i=0;i<=W;i+=4)c.lineTo(i,H*(.53+j*.107+.11*sin(i*.013+j)+.04*sin(i*.036-j)+.018*sin(i*.09)))
    c.lineTo(W,H);c.fill()
   }
   c.font='bold 46px serif';c.fillStyle='#fff';c.fillText(title,55,76,930)
  })
 }
 function drawPlan(c){
  c.fillStyle='#33404c';c.fillRect(-14,-12.5,28,22.5)
  for(const [x,z,w,d,col] of zones[n]){c.fillStyle=col;c.fillRect(x,z,w,d)}
  c.fillStyle='#202933'
  for(const [x,z,w,d] of blocks)c.fillRect(x-w,z-d,w*2,d*2)
 }
 function mini(canvas,h,a){
  const c=canvas.getContext('2d')
  c.save();c.fillStyle='#162534';c.fillRect(0,0,300,300);c.translate(150,160);c.scale(9,9);drawPlan(c)
  for(const p of spots){
   c.fillStyle='#ffdc91';c.beginPath();c.arc(p.x,p.z,.82,0,PI*2);c.fill()
   c.fillStyle='#172738';c.textAlign='center';c.font='bold 1.32px sans-serif';c.fillText(p.i+1,p.x,p.z+.46)
  }
  c.translate(h.x,h.z);c.rotate(a);c.fillStyle='#79fff8'
  c.beginPath();c.moveTo(1.5,0);c.lineTo(-1,1);c.lineTo(-1,-1);c.fill();c.restore()
 }
 // Recessed lights in the lobby, black track lighting inside the galleries.
 const tile=document.createElement('canvas');tile.width=tile.height=128
 const ctx=tile.getContext('2d')
 for(let i=0;i<128;i++)for(let j=0;j<128;j++){
  const b=i*j===0?123:181+Math.floor(15*sin(i*31+j*123)*cos(j*2+i))
  ctx.fillStyle='rgb('+b+','+b+','+b+')';ctx.fillRect(i,j,1,1)
 }
 const map=new T.CanvasTexture(tile)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(34,27);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const floorMat=new T.MeshPhongMaterial({map,specular:0x716456,shininess:34})
 box(0,-.08,-1.25,28,.16,22,0xa5a29e,0,cube,floorMat)
 box(0,4.19,-1.25,28,.2,22,0x6c655e)
 box(0,4.05,6.8,28,.14,5.6,chalk)
 for(const s of [-1,1])wall(13.9*s,-1.25,.2,22)
 wall(0,-12.14,28,.2,n===1?0xbba184:chalk)
 wall(0,9.55,28,.2)
 for(let x=-12;x<=12;x+=4)box(x,3.97,7,1.4,.045,.84,0xfffdec,0,cube,luminous)
 for(let x=-12;x<=12;x+=3){
  box(x,3.88,-4,.05,.07,15,iron)
  for(let z=-10;z<=3;z+=3){
   box(x,3.72,z,.18,.31,.18,iron,0,pole)
   box(x,3.55,z,.14,.024,.14,0xffefcc,0,pole,luminous)
  }
 }
 for(const [x,z] of [[2,1],[-6,-6],[8,-9],[-9,7],[3,7]]){
  const lamp=new T.PointLight(z>4?0xf5fbff:0xffcd88,z>4?18:27,8,1.8)
  lamp.position.set(x,3.32,z);scene.add(lamp)
 }
 wall(-2,4,4,.44,n===1?gray:chalk);wall(9.2,4,9.2,.44)
 wall(-10.8,4,6,.44)
 box(.3,3.62,4,27,.78,.5,gray)
 box(.3,3.23,4.32,27,.09,.38,iron)
 label(-2,2.08,4.236,3.25,.55,'영종역사관',n===1?'#3a4146':blue)
 label(6.42,2.3,4.237,3.05,.52,n===3?'기 획 전 시 실':'제 '+n+' 전 시 실',ivory,dark)
 for(const s of [-1,1]){
  box(s*2.1,1.56,9.35,4.1,3.1,.12,0x547581)
  box(s*1.8,1.55,9.19,.1,3.1,.16,iron)
 }
 label(0,3.26,9.09,3.8,.48,n===1?'출구    EXIT':n===3?'야외전시장   ↑':'영종진  /  바다 전망',blue,ivory,PI)
 box(10.5,1.58,4.26,2.3,3.16,.14,0x83898f)
 box(10.5,1.54,4.35,.034,3,.02,iron)
 label(10.5,2.93,4.36,1.6,.37,'↕    '+n+'F')
 box(-2,.38,4.72,2.1,.76,.83,wood);block(-2,4.72,2.1,.83)
 for(let i=0;i<13;i++){
  const a=i*2.4
  box(-2+.74*sin(a),1.13+.22*cos(i),4.69+.23*cos(a),.29,1.15,.26,i%2?0x44672d:0x678a48,a,ball,solid,sin(i)*.48)
 }
 function display(x,z,w,d){
  block(x,z,w,d)
  box(x,.34,z,w,.68,d,0x463c34)
  box(x,.7,z,w+.04,.07,d+.04,0xe8ce9c)
  box(x,1.49,z,w,1.52,d,0xc0e6ed,0,cube,glass)
  for(const s of [-1,1])for(const t of [-1,1])box(x+s*w/2,1.5,z+t*d/2,.025,1.5,.025,iron)
  box(x,2.27,z,w,.05,d,iron)
  box(x,2.23,z,w-.1,.025,d-.1,0xffedce,0,cube,luminous)
 }
 const potGeo=new T.LatheGeometry([[.06,0],[.25,.24],[.39,.67],[.4,.98],[.36,1],[.33,.7],[.22,.28],[0,.06]].map(p=>new T.Vector2(...p)),32)
 function pot(x,y,z,h){
  box(x,y,z,h,h,h,0xb57c54,0,potGeo)
  for(let i=0;i<38;i++){
   const a=i*PI/19
   box(x+.395*h*sin(a),y+.81*h,z+.395*h*cos(a),.017,.23*h,.016,0x593b2a,a,cube,solid,i%2?.31:-.31)
  }
 }
 function house(x,y,z,h){
  box(x,y+.27*h,z,1.5*h,.54*h,.84*h,wood)
  for(const s of [-1,1])box(x+s*.44*h,y+.7*h,z,.99*h,.09*h,1.1*h,gold,0,cube,solid,-s*.4)
  box(x,y+.2*h,z+.425*h,.35*h,.4*h,.03,iron)
 }
 if(n===1){
  wall(-7.6,-5,.2,13.9)
  wall(-11.5,5.47,.15,2.93);wall(-7.7,5.4,.18,2.8)
  label(-9.7,2.7,4.22,2.82,.52,'키즈룸',blue)
  label(-5.9,3,4.26,3.3,.51,'어린이 선사시대 체험마을',blue)
  panorama(-5.8,1.86,-3.7,3.5,2.9,'선사시대 체험마을')
  wall(-5.8,-3.86,3.6,.2)
  wall(-3.91,-1.06,.2,5.7)
  for(let i=0;i<3;i++)box(-6.75+i,.21,-1,.8,.42,.8,[0x56809c,0xe69c46,0x799d72][i],0,pole)
  block(-5.75,-1,2.8,.8)
  spot(-5.8,1,'어린이 선사시대 체험마을','체험','마을을 그려 보세요','물과 먹을거리를 구하고 바람을 피할 곳을 찾아보세요. 바닷가 가까이에 움집을 짓는다면 어디에 출입구를 내고 싶나요?',2.65)
  panorama(-10.7,2,-12,4.4,2.45,'영종역사관   교육실')
  for(const x of [-12,-9.25])for(const z of [-8,-5,-2,1]){
   box(x,.77,z,1.92,.09,.8,chalk)
   for(const s of [-1,1]){
    box(x+s*.78,.37,z,.07,.74,.6,iron)
    box(x+s*.43,.43,z+.66,.52,.09,.52,iron)
    box(x+s*.43,.72,z+.91,.53,.55,.07,iron)
    box(x+s*.43,.2,z+.66,.1,.4,.1,gray)
   }
   block(x,z+.33,1.95,1.45)
  }
  // Right-hand prehistoric gallery and the smaller maritime exchange zone.
  wall(-.08,.24,.19,7.38,0xc3a57f)
  label(.04,2.3,.35,5.3,.77,'01    섬에 자리 잡은 사람들','#805634',ivory,PI/2)
  display(3.2,-1.25,3.8,1.64)
  for(let i=0;i<4;i++)pot(1.97+i*.8,.75,-1.25,[.53,.91,1.14,.66][i])
  label(3.2,.43,-.41,3.5,.34,'빗살무늬토기    │    신석기')
  spot(3.2,.1,'빗살무늬토기','01','흙 위에 남은 무늬','뾰족한 밑바닥과 비스듬한 선을 살펴보세요. 흙이 굳기 전에 도구로 표면을 긋거나 눌러 무늬를 새겼습니다.')
  panorama(6.5,2,-11.98,12.6,3.84,'01   선사인의 삶')
  box(6,.11,-8,6.1,.24,6.1,0xb4976f,0,pole);block(6,-8,5.9,5.9)
  const roof=new T.ConeGeometry(2.44,2.4,32)
  box(6,1.9,-8,1,1,1,0xb58a53,0,roof)
  for(let i=0;i<24;i++){
   const a=i*PI/12
   box(6+sin(a)*1.13,1.88,-8+cos(a)*1.13,.065,3.3,.07,wood,a+PI/2,pole,solid,-.76)
  }
  box(6,.52,-8,4.32,.7,4.32,wood,0,pole)
  box(6,.75,-5.89,.96,1.13,.53,0x31241c)
  spot(6,-5.14,'움집과 바닷가 생활','01','낮은 지붕 아래','움집은 바닥을 파고 기둥을 세운 뒤 지붕을 덮은 집입니다. 작은 출입구와 지붕의 경사를 따라 구조를 살펴보세요.')
  display(11.2,-2.8,3,1.5)
  for(let i=0;i<5;i++)box(10.2+i*.46,.89,-2.8,.39,.32,.75,0x838078,i,stone)
  spot(11.2,-1.7,'발굴된 생활 도구','02','돌에 남은 생활의 흔적','발굴지에서는 토기와 함께 돌로 만든 생활 도구도 나옵니다. 재료와 형태가 다른 도구들을 비교해 보세요.')
  label(11.2,.43,-2.02,2.8,.32,'돌과 흙으로 만든 도구')
  panorama(-3.8,2,-11.98,7.2,3.82,'02   바닷길의 중간 기착지, 자연도')
  display(-3.7,-8.3,4.4,1.7)
  box(-3.7,.98,-8.3,3.41,.56,1.26,wood,0,ball)
  box(-3.7,1.65,-8.3,.04,1.2,.04,wood)
  box(-3.15,1.72,-8.3,1,.76,.06,chalk)
  for(let i=0;i<5;i++)box(-3.15,1.4+i*.16,-8.24,1,.027,.02,wood)
  label(-3.7,.37,-7.43,4,.34,'자연도와 고려의 바닷길')
  spot(-3.7,-7,'자연도를 거쳐 간 배','02','고려의 바닷길','자연도는 영종도의 옛 이름입니다. 고려와 중국을 오가는 바닷길에서 배가 쉬어 가던 섬의 모습을 상상해 보세요.')
 }else if(n===2){
  wall(-1.6,1,.25,5.8)
  label(-1.45,1.95,1.2,4,.78,'조선에서 오늘까지','#96754b',ivory,PI/2)
  panorama(9.3,2,-12,8.7,3.6,'03   자연도와 영종진')
  display(8.7,-4.8,5,2.1)
  for(const u of [-1.45,0,1.45])house(8.7+u,.76,-4.8,u===0?1.05:.72)
  label(8.7,.4,-3.72,4.6,.38,'03   자연도에 자리한 영종진')
  spot(8.7,-3.2,'자연도와 영종진','03','섬의 이름이 바뀌다','영종진이 자연도로 옮겨 오면서 섬은 영종도라는 이름으로 불리게 되었습니다. 바다를 향한 누각과 주변 건물을 모형으로 재구성했습니다.')
  wall(1,-6,4.5,.24,0x82614c)
  panorama(1,2,-5.86,4.36,2.62,'04   1875년, 영종진 앞바다')
  label(1,.43,-5.85,4.3,.39,'운요호 사건과 개항',dark)
  spot(1,-5.1,'운요호 사건','04','영종진에 남은 기억','1875년 운요호 사건 당시 영종진에서도 희생자가 발생했습니다. 공원에 있는 영종진기념비와 복원된 태평루를 함께 둘러보세요.')
  panorama(-8.6,2,-11.98,9.8,3.7,'05   영종과 용유의 생활')
  display(-8.6,-9.28,9,2.66)
  house(-10.6,.78,-9.3,1.43)
  for(let i=0;i<4;i++){
   box(-8.8+i*.54,1.16,-9.1,.47,.8,.47,wood,0,pole)
   for(const y of [.9,1.36])box(-8.8+i*.54,y,-9.1,.48,.06,.48,iron,0,pole)
  }
  for(let i=0;i<3;i++)pot(-6+i*.65,.76,-9,.62)
  label(-8.6,.41,-7.92,6,.42,'05   삶의 터전, 영종과 용유')
  spot(-8.6,-7.36,'섬마을의 살림살이','05','바다와 함께한 일상','집과 저장 용기, 나무통을 살펴보세요. 바다에서 나는 것을 거두고 저장하던 생활을 떠올릴 수 있습니다.',4)
  display(-5.6,.24,4.8,2.1)
  box(-5.6,.99,.24,4.28,.12,1.72,gray)
  for(let i=-5;i<=5;i++)box(-5.6+i*.34,1.06,.24,.18,.01,.03,chalk)
  box(-5.6,1.55,.24,2.38,.22,.22,chalk,0,ball)
  box(-5.6,1.54,.24,.47,.066,1.94,chalk)
  box(-6.5,1.72,.24,.24,.46,.08,0x326c90)
  label(-5.6,.4,1.32,4.4,.4,'06   세계의 관문, 영종도')
  spot(-5.6,1.8,'세계의 관문','06','바닷길에서 하늘길로','섬을 잇는 다리와 인천국제공항은 사람과 물자가 드나드는 방식을 바꿨습니다. 1층의 배와 이곳의 비행기 모형을 비교해 보세요.')
 }else{
  panorama(0,2,-12,17,3.84,'김찬삼  /  세계를 여행하다')
  for(const s of [-1,1]){
   wall(s*7,-3,5.3,.22,0x275254)
   panorama(s*7,2,-2.86,5.1,2.64,s<0?'01   길 위의 기록':'02   여행의 도구')
  }
  display(2,-1,4.4,1.7)
  for(const s of [-1,1]){
   box(2+s,1.16,-1,1.53,.85,.64,s===1?0x875538:0xa87446)
   for(const t of [-1,1])box(2+s+t*.46,1.16,-1,.08,.87,.67,iron)
   box(2+s,1.67,-1,.52,.13,.1,gold)
  }
  label(2,.38,-.12,4,.4,'김찬삼    │    세계를 여행하다')
  spot(2,.43,'여행 가방','기획전','김찬삼의 세계여행','세계여행가 김찬삼을 주제로 한 기획전을 게임용으로 재구성했습니다. 제한된 짐 안에 어떤 물건을 담아 먼 길을 떠날지 생각해 보세요.')
  box(-6,.43,-7,2.35,.86,1.58,wood);block(-6,-7,2.35,1.58)
  for(let j=0;j<4;j++)box(-6.7+j*.43,.9,-7,.4,.08,.67,j%2?chalk:gold,.1*j)
  spot(-6,-6.1,'길 위의 기록','기획전','기록으로 남은 풍경','가상 전시대에 놓인 여행 수첩입니다. 같은 장소를 걸어도 사람마다 기억하는 풍경이 달라집니다.')
  box(7,.54,-7,1.74,1.1,1.74,iron);block(7,-7,2,2)
  box(7,1.58,-7,1.45,.88,.73,gray)
  box(7,1.58,-6.46,.73,.55,.73,iron,0,new T.CylinderGeometry(.365,.365,1,32).rotateX(PI/2))
  box(7,1.58,-6.17,.39,.39,.1,0x275254,0,ball)
  spot(7,-5.98,'여행자의 시선','기획전','한 장의 사진','기록을 상징하는 사진기 모형입니다. 전시실을 천천히 돌며 한 장면만 남긴다면 어느 방향을 고를지 찾아보세요.')
 }
 // Classroom doorway opens into the children's area. The alcove in the
 // lobby is separate so its visitors can return to the exit directly.
 if(n===1){
  box(-10.65,3.46,-4.1,6.12,.14,15.8,chalk)
  for(const x of [-12,-9.35]){
   for(const z of [-10,-6,-2,2])box(x,3.37,z,1.51,.045,.84,0xf5fcff,0,cube,luminous)
   box(x,1.33,-11.9,1.6,.78,.12,wood)
  }
  for(let i=0;i<24;i++)box(-13.7,.49,-11.64+i*.66,.13,.98,.63,0xb78355)
  box(-7.56,2.89,2.94,.29,.78,2.05,iron)
  label(-7.39,2.89,2.94,1.85,.44,'교육실',blue,ivory,PI/2)
  spot(-10.5,2.64,'교육실','교육','역사 수업이 열리는 곳','전시를 돌아본 뒤 함께 이야기를 나누는 공간입니다. 가장 기억에 남은 유물을 하나 골라 모양과 쓰임새를 설명해 보세요.',2.35)
  box(-9.77,.04,5.56,3.24,.06,2.66,0xe2b27b)
  for(let i=0;i<4;i++)box(-10.7+i*.62,.28,5.11,.5,.55,.5,[gold,0x77999c,wood,chalk][i])
  block(-9.73,5.11,2.42,.5)
  spot(-9.55,6.22,'키즈룸','편의시설','로비 옆 휴식 공간','어린이와 함께 온 가족을 위한 휴식 공간입니다. 교육실은 옆 체험마을 안쪽에 있습니다.',1.95)
  for(let i=0;i<9;i++){
   const x=-12.75+i*.58
   box(x,.39,-11.62,.5,.78,.58,0xbe9364)
  }
  box(9.92,2.02,-11.86,2.5,2.78,.11,0x916748)
  label(9.92,2.4,-11.79,2.4,.57,'바닷가에 살다','#8b5138')
  label(9.92,1.94,-11.79,2.35,.26,'움집과 빗살무늬토기','#8b5138')
  for(let j=0;j<18;j++){
   const a=j*PI/9
   box(6+cos(a)*2.78,.36,-8+sin(a)*2.78,.27,.24,.26,0x898074,a,stone)
  }
  for(const s of [-1,1])box(6+s*.5,.74,-5.58,.12,1.28,.12,wood,0,pole)
  box(6,1.4,-5.72,1.32,.18,.96,wood)
  for(let i=0;i<6;i++)box(-4.9+i*.43,1.12,-7.8,.05,.72,.06,wood,0,cube,solid,-.66)
 }else if(n===2){
  for(let i=0;i<13;i++){
   box(-11.48+i*.15,1.06,-8.65,.12,.6,.12,0x71401e)
   box(-11.48+i*.15,1.83,-9.32,.13,.078,1.7,0x54412d)
  }
  for(let j=0;j<4;j++){
   const x=11.82,y=1.32+j*.08
   box(x,y, -4.73,1.36-j*.26,.09,.85-j*.14,0x36423f)
  }
  // Timber battlements on the fortress model.
  for(let i=0;i<18;i++)box(6.6+i*.25,.89,-3.94,.23,i%2?.2:.27,.18,0x978c7e)
  box(1,.3,-4.34,4.7,.61,1.8,wood);block(1,-4.34,4.7,1.8)
  box(1,.63,-4.34,4.66,.08,1.78,0x36616a)
  box(1,.9,-4.34,3.85,.57,1.16,iron,0,ball)
  box(1,1.25,-4.34,1.35,.38,.74,chalk)
  box(.9,1.72,-4.34,.23,.77,.23,iron,0,pole)
  for(const s of [-1,1]){
   box(1+s*1.18,1.69,-4.34,.046,1.59,.046,wood)
   box(1+s*1.18,2.12,-4.34,.68,.05,.06,wood)
  }
  label(1,.4,-3.41,3.52,.28,'1875    /    운요호 사건')
  spots.find(p=>p.stat==='04').z=-2.96
 }else{
  for(let i=0;i<7;i++){
   const x=-4.8+i*1.6
   box(x,1.4,-11.84,1.42,1.14,.16,wood)
   panorama(x,1.4,-11.74,1.3,1.02,'')
  }
  spot(0,8,'야외전시장으로','야외','고인돌과 토기 조형물','출입문을 향해 걸어가면 영종진 공원의 선사문화마당으로 이어집니다.',2.4)
 }
 // Two-tone threshold bands and embedded floor shadows.
 for(const z of [3.87,4.09])box(0,.008,z,27.5,.014,.062,iron)
 const shade=document.createElement('canvas');shade.width=1024;shade.height=800
 const c=shade.getContext('2d')
 c.fillStyle='#ffffff';c.fillRect(0,0,1024,800)
 c.scale(1024/28,800/22);c.translate(14,12.25)
 c.shadowBlur=19;c.shadowColor='#181416';c.fillStyle='#625c55'
 for(const [x,z,w,d] of blocks)c.fillRect(x-w+.22,z-d+.22,2*w-.44,2*d-.44)
 const aoMap=new T.CanvasTexture(shade)
 floorMat.aoMap=aoMap;floorMat.aoMapIntensity=.72
 // Diagram at the entrance and the live minimap share the collision footprints.
 panel(6.45,1.48,4.26,2.75,1.06,0,(c,W,H)=>{
  c.fillStyle=dark;c.fillRect(0,0,W,H);c.save();c.translate(223,180);c.scale(13,13);drawPlan(c);c.restore()
  c.font='bold 39px sans-serif';c.fillStyle=ivory
  zones[n].forEach((z,i)=>c.fillText(z[5],455,96+62*i))
  c.fillStyle='#224982';c.fillRect(0,H-26,W,26)
 })
 for(const {g,mat,list} of batches.values()){
  const m=new T.InstancedMesh(g,mat,list.length)
  list.forEach(([matrix,c],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,c)})
  scene.add(m)
 }
 function free(f,x,z){
  return abs(x)<13.52&&z> -11.73&&z<9.03&&!blocks.some(([u,v,w,d])=>abs(x-u)<w&&abs(z-v)<d)
 }
 function nearest(f,x,z){
  let result,best=Infinity
  for(const p of spots){
   const d=hypot(x-p.x,z-p.z)
   if(d<p.r&&d<best){best=d;result=p}
  }
  return result
 }
 return {scene,mini,free,nearest,spots,video(){}}
}
