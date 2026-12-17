// Layout references: Incheon Bridge Memorial Hall's official 1F–4F guides.
// Local +Z points out of the glass facade. Distances and display graphics are illustrative.
import * as T from '../../node_modules/three/build/three.module.js'
import {makeSea} from '../regions/harbor.js'
const {sin,cos,PI,hypot,abs}=Math
const H=4.4,R=9.6,steps=28,turn=2*PI-1.16
const navy=0x142236,metal=0x8094a3,ivory=0xeceae2,blue=0x335989,black=0x1a202a
export const floors=['','종합안내 · 교량의 의미','설계와 건설 기술','역사와 포토존','전망대']
const exhibits=[null,[
 ['종합안내','다리를 만나는 네 개의 층','1층에서 다리의 형태를 살펴보고 2층 모형에서 구조를 비교해 보세요. 3층은 개통까지의 기록, 4층은 서해를 향한 전망대입니다.','4 FLOORS'],
 ['Best of the Best','영종에서 송도까지','주탑 사이의 넓은 공간은 인천항으로 드나드는 배들의 통로입니다. 화면 속 두 주탑의 간격과 양쪽 교각의 간격을 비교해 보세요.','800 m'],
 ['진화하는 다리','무엇이 도로를 받칠까요?','거더교에서는 교각 위에 놓인 보가 도로를 받칩니다. 사장교에서는 주탑에서 비스듬히 내려온 케이블이 도로를 여러 지점에서 붙잡습니다.','GIRDER  /  CABLE'],
 ['도전과 극복의 기록','바다 위의 공사 시간표','공사는 2005년 7월부터 2009년 10월까지 이어졌습니다. 바다에서 작업하는 시간을 줄이기 위해 육상에서 만든 긴 교량 부재를 배로 옮겼습니다.','52 MONTHS'],
 ['영상실','다리 위를 달리는 시선','도로 위로 다가오는 주탑과 양옆으로 펼쳐지는 케이블을 관찰해 보세요. 화면은 기념관 체험용으로 제작한 주행 애니메이션입니다.','YEONGJONG   →   SONGDO']
],[
 ['인천대교 구간별 구성','모형으로 따라가는 길','실제 전시관의 디오라마는 1대 5,000 축척입니다. 이곳의 축약 모형에서 촘촘한 교각이 사라지고 케이블이 나타나는 지점을 찾아보세요.','1 : 5,000'],
 ['다리가 만들어지기까지','바다 밑을 조사하다','바닥의 흙과 암반은 위치마다 다릅니다. 지반을 조사하고 시험용 말뚝에 하중을 가해 구조물을 지탱할 수 있는지 확인합니다.','FOUNDATION'],
 ['설계의 기술','바람을 만나는 모형','축소 모형에 여러 방향으로 바람을 불어 흔들림을 살피는 실험이 풍동 실험입니다. 다리의 단면 모양에 따라 공기가 흐르는 방식이 달라집니다.','WIND TUNNEL'],
 ['건설 과정','한 구간을 한 번에','길이 50m의 콘크리트 거더 한 구간은 약 1,350톤입니다. 제작장에서 만든 부재를 해상으로 운반해 교각 위에 한 번에 올렸습니다.','50 m   /   1,350 t'],
 ['구간별 특징','주탑 사이를 비워 둔 이유','항로를 가로지르는 사장교의 주경간은 800m입니다. 높이 238.5m의 두 주탑과 케이블 덕분에 그 사이에 교각을 세우지 않아도 됩니다.','238.5 m'],
 ['교량 자재','강선과 콘크리트','케이블에 쓰이는 강선은 잡아당기는 힘을 잘 견딥니다. 콘크리트는 압축에 강합니다. 단면 모형의 작은 원들이 모여 하나의 케이블이 됩니다.','STEEL  +  CONCRETE'],
 ['유지관리 시스템','개통 이후에도 이어지는 관찰','교량의 움직임은 바람과 온도, 통행량에 따라 달라집니다. 여러 지점에서 얻은 기록을 시간에 따라 비교하면 변화를 파악할 수 있습니다.','MONITORING']
],[
 ['인천대교의 시작','영종도와 송도를 잇다','인천국제공항이 자리한 영종도와 송도국제도시를 직접 연결하려는 계획에서 출발했습니다. 2009년 10월 바다를 가로지르는 길이 열렸습니다.','2005   —   2009'],
 ['인천대교 사업의 특징','시행과 시공을 나누다','인천대교는 민간투자사업으로 추진됐습니다. 사업을 이끄는 시행과 실제로 다리를 만드는 시공을 분리하고 공개 입찰로 시공자를 선정했습니다.','18.38 km'],
 ['전망대 · 포토존','프레임에 담는 사장교','난간 너머로 교각이 이어지는 방향을 따라가 보세요. 주탑에서 뻗어 나온 케이블이 두 개의 부채꼴을 만듭니다.','PHOTO POINT']
],[
 ['인천대교 주변 둘러보기','서해를 사이에 둔 도시들','영종도에서 다리를 따라가면 송도국제도시로 이어집니다. 실제 전망대에서는 날씨에 따라 월미도와 청라 일대도 조망할 수 있습니다.','YEONGJONG  /  SONGDO'],
 ['전망대','망원경으로 보는 주탑','망원경 가까이에서 관측을 선택하세요. 화면 속 교량과 도시의 거리는 조망을 위해 축소했습니다.','OBSERVATORY']
]]
function stairPoint(t){
 const a=-.58-turn*t
 return {x:2.65*sin(a),z:2.65*cos(a),a}
}
export function createMuseum(){
 const scene=new T.Scene(),objects=[],spots=[],walls=[],displays=[]
 scene.background=new T.Color(0xb8def5)
 scene.fog=new T.Fog(0xc9dce7,80,385)
 const sky=new T.Mesh(new T.SphereGeometry(820,32,16),new T.ShaderMaterial({
  side:T.BackSide,
  vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);}`,
  fragmentShader:`varying vec3 v;void main(){
   vec3 d=normalize(v);
   float a=pow(max(0.,dot(d,normalize(vec3(.63,.42,1.)))),42.);
   gl_FragColor=vec4(mix(vec3(.84,.9,.93),vec3(.16,.47,.77),smoothstep(0.,.55,d.y))+.24*a,1.);
  }`
 }))
 scene.add(sky)
 scene.add(new T.HemisphereLight(0xfffbf5,0xc1ccd8,2.05))
 const sun=new T.DirectionalLight(0xfff3d6,1.18)
 sun.position.set(5,12,8);scene.add(sun)
 const cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(.5,.5,1,32),obj=new T.Object3D()
 let y0=0,f=0
 function box(x,y,z,w,h,d,color,ry=0,rz=0,geo=cube,rx=0){
  obj.position.set(x,y+y0,z);obj.rotation.set(rx,ry,rz,'YXZ')
  obj.scale.set(w,h,d);obj.updateMatrix()
  objects.push([geo,obj.matrix.clone(),new T.Color(color)])
 }
 function solid(x,z,w,d){walls.push({f,x,z,w:w/2+.26,d:d/2+.26})}
 function panel(x,y,z,w,h,a,paint,width=768){
  const c=document.createElement('canvas');c.width=width;c.height=Math.round(width*h/w)
  const ctx=c.getContext('2d');ctx.scale(width/768,width/768)
  paint(ctx,768,768*h/w)
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}))
  m.position.set(x,y0+y,z);m.rotation.y=a;scene.add(m)
  return {tex,ctx}
 }
 function label(x,y,z,w,h,a,text,bg='#16273c',fg='#fff'){
  panel(x,y,z,w,h,a,(c,W,L)=>{
   c.fillStyle=bg;c.fillRect(0,0,W,L);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle'
   c.font='bold '+Math.round(L*.56)+'px sans-serif';c.fillText(text,W/2,L*.51,W*.9)
  },512)
 }
 function addSpot(i,x,z,kind='read'){
  const [title,sub,body,stat]=exhibits[f][i]
  const p={i,f,x,z,title,sub,body,stat,kind};spots.push(p);return p
 }
 function exhibit(i,x,z,a,w=4.15){
  const p=addSpot(i,x,z)
  const dark=f===2
  panel(x,1.86,z,w,1.97,a,(c,W,L)=>{
   c.fillStyle=dark?'#102239':'#eef1f3';c.fillRect(0,0,W,L)
   c.fillStyle=dark?'#5bdbf3':'#166ba1';c.fillRect(0,0,10,L)
   c.font='bold 21px monospace';c.fillText('0'+(i+1)+'    /    INCHEON BRIDGE',32,42)
   c.fillStyle=dark?'#fff':'#132642';c.font='bold 40px sans-serif';c.fillText(p.title,31,99,698)
   c.font='bold 22px sans-serif';c.fillText(p.sub,33,150,335)
   c.font='17px sans-serif'
   const lines=p.body.match(/.{1,20}/gu)
   lines.slice(0,7).forEach((s,j)=>c.fillText(s,33,184+j*24,330))
   c.fillStyle=dark?'#274661':'#d5e4eb';c.fillRect(385,127,355,L-149)
   c.strokeStyle=dark?'#8fdcf3':'#297695';c.lineWidth=2
   if(f===2&&i===3){
    for(let j=0;j<5;j++){
     c.fillStyle='#7798b6';c.fillRect(405,148+j*23,316,1)
     c.fillStyle=['#63c3ce','#accfc4','#ffd370','#75b8e6','#bcdfaa'][j]
     c.fillRect(409+j*48,154+j*23,65+37*(j%3),9)
    }
   }else if(f===2&&i===2){
    for(let j=-4;j<=4;j++){
     c.beginPath()
     for(let k=-155;k<155;k++)c.lineTo(562+k,210+j*(12+10*Math.exp(-k*k/1500)))
     c.stroke()
    }
    c.fillStyle='#b7d7e2';c.fillRect(505,202,110,14)
   }else if(f===2&&i===5){
    for(let k=0;k<19;k++){const a=k*2.4,r=14*Math.sqrt(k);c.beginPath();c.arc(565+r*cos(a),210+r*sin(a),8,0,PI*2);c.stroke()}
   }else{
    c.beginPath();c.moveTo(399,245);c.lineTo(729,245)
    for(const u of [489,639]){
     c.moveTo(u,272);c.lineTo(u,150)
     for(let j=1;j<8;j++)for(const b of [-1,1]){c.moveTo(u,204-j*7);c.lineTo(u+b*j*10,245)}
    }
    c.stroke()
   }
   c.fillStyle=dark?'#fff':'#164968';c.font='bold 24px monospace';c.textAlign='center';c.fillText(p.stat,562,L-44,326)
  })
 }
 function model(x,z){
  solid(x,z,5.3,1.6)
  box(x,.45,z,5.3,.9,1.6,ivory);box(x,.93,z,5.21,.06,1.5,0x39728e)
  box(x,1.18,z,5,.055,.28,metal)
  for(let i=-10;i<=10;i++)if(abs(i)>4)box(x+i*.24,1.07,z,.05,.22,.14,ivory)
  for(const b of [-1,1]){
   const u=x+b
   box(u,1.42,z,.06,.94,.12,ivory)
   for(let j=1;j<=9;j++)for(const side of [-1,1]){
    const dx=j*.104*side,h=.27+.042*j
    box(u+dx/2,1.2+h/2,z,.012,hypot(h,dx),.012,ivory,0,Math.atan(dx/h))
   }
  }
 }
 // Circular stairwell and the rear exhibition wing share the same footprint on each level.
 for(f=1;f<=4;f++){
  y0=(f-1)*H
  const deep=f<3?17:9,wall=f===2?0x304e78:ivory,base=f===2?0x202935:f===4?0x88939e:0xc5c6c3
  box(0,2,-deep,19.3,4.1,.2,wall)
  for(const b of [-1,1])box(b*R,2,-deep/2,.2,4.1,deep,wall)
  // Slabs leave a central opening for the stairs.
  for(const b of [-1,1])box(b*6.55,-.13,-deep/2,6.1,.26,deep,base)
  box(0,-.13,-(deep+3.5)/2,7,.26,deep-3.5,base)
  box(0,4.09,-(deep+3.5)/2,19.2,.16,deep-3.5,f<3?black:ivory)
  for(let j=0;j<32;j++){
   const a=(j+.5)*PI/32-PI/2
   const arc=(r,y,w,h,d,color)=>box(r*sin(a),y,r*cos(a),w,h,d,color,a)
   arc(6.55,-.13,.66,.26,6.1,base)
   arc(6.55,4.07,.98,.14,6.1,f<3?black:ivory)
   if(f<3){
    arc(R,2,.98,4.14,.19,wall)

   }else{
    arc(R,.24,.98,.48,.2,ivory)
    arc(R,3.88,.98,.46,.24,ivory)
    if(j%2===0)arc(R,2,.088,4,.14,metal)
    arc(R,1.12,.98,.06,.13,metal)
   }
   if(j%4===0)arc(7.6,4,.65,.04,.26,0xffffee)
  }
  // Fill the gaps between radial planks with an annular floor.
  const ring=new T.Mesh(new T.RingGeometry(3.42,R,96,1,0,2*PI),new T.MeshLambertMaterial({color:base,side:T.DoubleSide}))
  ring.rotation.x=PI/2;ring.position.y=y0-.004;scene.add(ring)
  const soffit=ring.clone();soffit.position.y=y0+4.06
  soffit.material=new T.MeshLambertMaterial({color:f<3?black:ivory,side:T.DoubleSide});scene.add(soffit)
  if(f===4)box(0,4.12,0,7.1,.12,7.1,ivory,0,0,cyl)
  for(let i=0;i<48;i++){
   const a=i*PI/24
   box(3.54*sin(a),3.86,3.54*cos(a),.49,.26,.12,f<3?navy:metal,a)
   box(3.56*sin(a),3.73,3.56*cos(a),.49,.035,.15,0xffedc2,a)
  }
  for(const side of [-1,1])box(6.5*side,4.09,-1.76,6.25,.16,3.6,f<3?black:ivory)
  for(let j=-9;j<=9;j++){
   box(j,.009,-deep/2,.011,.009,deep,f===2?0x78818a:0x989fa1)
   if(f<3)box(j,3.96,-deep/2,.064,.11,deep,0x383d45)
  }
  for(let j=0;j<deep;j++)box(0,.009,-j,19,.009,.012,f===2?0x79848d:0x989fa1)
  for(let j=-2;j<=2;j++)for(let k=1;k<deep;k+=4)box(j*3.65,3.85,-k,.095,.045,2.45,0xfff9e4)
  box(0,2.2,0,3.39,H,3.39,ivory,0,0,cyl)
  label(0,1.91,1.74,2.2,1.46,0,f+'F','#13304b','#ffd485')
  label(0,.92,1.76,2.58,.45,0,floors[f])
  if(f===1)box(0,-.15,0,7,.29,7,base)
  if(f>1)for(let j=0;j<54;j++){
   const a=-.58-turn*j/53
   box(3.56*sin(a),.49,3.56*cos(a),.036,1,.038,metal,a)
   box(3.56*sin(a),1,3.56*cos(a),.36,.082,.075,0x855e47,a)
  }
  box(0,-.12,2.57,3.72,.24,2.02,base)
  if(f<4)for(let j=0;j<steps;j++){
   const t=(j+.5)/steps,{x,z,a}=stairPoint(t),rise=(j+1)*H/steps
   box(x,rise-.105,z,.68,.21,1.77,j%2?0xd3c9b8:0xe9dfcb,a)
   box(3.43*sin(a),rise+.46,3.43*cos(a),.042,1,.045,metal,a)
   box(3.43*sin(a),rise+.97,3.43*cos(a),.69,.08,.077,0x876247,a,-.25)
  }
  if(f===1){
   // Freestanding floor directory adjacent to the lobby.
   box(4.7,1.35,2.2,1.94,2.7,.26,navy)
   solid(4.7,2.2,1.94,.26)
   label(4.7,2.38,2.34,1.85,.44,0,'층별 안내   DIRECTORY','#14547c')
   for(let j=1;j<=4;j++)label(4.7,.1+j*.46,2.34,1.88,.43,0,j+'F    '+floors[j],j%2?'#23374b':'#193049')
   // Reception, light strips and a dark screening room.
   box(-5.65,.56,-2.6,4.4,1.1,1.28,metal);solid(-5.65,-2.6,4.4,1.3)
   box(-5.65,1.14,-2.6,4.65,.12,1.45,0xf6f5f0)
   box(-5.7,2,-4.35,5,4,.19,black);solid(-5.7,-4.35,5,.2)
   for(let i=-5;i<=5;i++){
    box(-5.7+i*.44,2,-4.23,.046,4,.04,0xffecd0)
    box(-5.7+i*.44,3.88,-2.4,.046,.04,3.72,0xffecd0)
   }
   label(-5.65,2.35,-4.17,3.8,.68,0,'INFORMATION   종합안내')
   addSpot(0,-5.65,-1.9)
   box(-5.7,.024,1,3.8,.025,5.1,black)
   for(const x of [-7,-5.8,-4.5])box(x,.042,1,.06,.01,5,ivory)
   for(const x of [-7.6,-5.5,-3.4])box(x,.28,-12,1,.56,.78,0x566d88)
   solid(-5.5,-12,5.2,.8)
   box(-5.65,1.98,-16.84,7.7,4,.22,black)
   box(-1.84,1.95,-13.2,.16,3.9,7.5,black);solid(-1.84,-13.2,.18,7.5)
   for(const [i,x,z,a] of [[1,9.44,-3.4,-PI/2],[4,-5.7,-16.7,0]]){
    const video=panel(x,2,z,6,2.7,a,()=>{},512)
    displays.push(video);addSpot(i,x,z)
   }
   exhibit(2,9.43,-10,-PI/2);exhibit(3,4,-16.84,0)
   label(-5.4,3.32,-9.5,4,.5,0,'영상실   CINEMA')
   for(let j=0;j<3;j++){
    box(7.72,.32,-1-j*1.78,.69,.64,.69,0x576473,0,0,cyl)
    solid(7.72,-1-j*1.78,.69,.69)
   }
   // Cafe counter and seating on the curved edge of the lobby.
   box(-6.1, .52,4.9,2.75,1.04,1.05,0x87654b)
   box(-6.1,1.08,4.9,2.9,.09,1.19,ivory);solid(-6.1,4.9,2.95,1.2)
   label(-6.1,1.89,5.5,2.3,.46,PI,'CAFE  /  1F')
   for(const x of [-4.7,4.7]){
    box(x,.74,6.2,1.07,.08,1.07,ivory,0,0,cyl)
    box(x,.35,6.2,.11,.7,.11,metal,0,0,cyl);solid(x,6.2,1.07,1.07)
    for(const b of [-1,1])box(x+b*.84,.24,6.2,.52,.48,.52,0x384b60,0,0,cyl)
   }
   for(let i=-2;i<=2;i++)box(i*.83,1.45,8.89,.05,2.9,.06,metal)
   label(0,3.14,8.84,3.4,.56,PI,'나가는 곳    EXIT')
  }else if(f===2){
   model(0,-7);addSpot(0,0,-6.24)
   exhibit(1,-9.41,-10.5,PI/2);exhibit(2,-5.3,-16.82,0)
   for(const [i,a] of [[3,.98],[4,.42],[5,-.21]]){
    exhibit(i,9.14*sin(a),9.14*cos(a),PI+a)
   }
   exhibit(6,5.15,-16.82,0)
   model(5.4,-13)
   for(let i=0;i<19;i++){
    const r=.087*Math.sqrt(i),a=i*2.4
    box(-1.83+r*sin(a),1.16+r*cos(a),7.95,.083,1.16,.083,metal,0,0,cyl,PI/2)
   }
   box(-1.83,.42,7.95,1.5,.84,1.32,ivory);solid(-1.83,7.95,1.5,1.32)
   for(let i=-2;i<=2;i++){
    const a=i*.48
    label(9.18*sin(a),3.33,9.18*cos(a),3.98,.48,PI+a,['유지관리','교량 자재','BRIDGE  TECHNOLOGY','구간별 특징','건설 과정'][i+2])
   }
  }else{
   if(f===3){
    exhibit(0,-9.4,-2.5,PI/2);exhibit(1,9.4,-2.5,-PI/2)
    addSpot(2,4.8,5.5)
    for(const x of [3.4,6.2])box(x,1.3,5.5,.15,2.6,.16,blue)
    label(4.8,2.53,5.5,2.95,.35,PI,'INCHEON BRIDGE   •   PHOTO')
   }else{
    exhibit(0,0,-8.84,0,5.4);addSpot(1,0,7.5,'zoom')
    box(0,4.12,0,19.4,.2,19.4,ivory,0,0,cyl)
   }
   for(const x of f===4?[-4,0,4]:[-3]){
    if(f===4){
     const z=abs(x)>3?6.5:7.55
     box(x-.88,.59,z,.24,1.16,.16,metal)
     label(x-.88,1.1,z-.12,.85,.36,PI,'망원경  Q')
    }
    const z=abs(x)>3?6.5:7.55
    box(x,.08,z,.82,.15,.75,metal)
    box(x,.77,z,.16,1.42,.16,metal,0,0,cyl)
    for(const b of [-1,1])box(x+.105*b,1.51,z,.18,.62,.18,black,0,0,cyl,PI/2)
    solid(x,z,.64,.66)
   }
   for(const x of [-6.8,6.8]){
    box(x,.32,-6,2.7,.64,1.24,0x287783);solid(x,-6,2.7,1.24)
   }
  }
 }
 // A compressed seaward view keeps the navigation span visible from the windows.
 y0=0
 const sea=makeSea()
 sea.position.y=-1;scene.add(sea)
 box(0,1.3,300,950,2.4,68,0x839781)
 for(let i=-70;i<=70;i++){
  const h=6+32*(.5+.5*sin(i*123.47))**3
  const z=280+18*sin(i*3)
  box(i*5,h/2,z,4,h,7,i%2?0xadb6bd:metal)
  for(let u=4;u<h;u+=2)box(i*5,u,z-3.6,3.9,.6,.3,0x486586)
 }
 
 function span(x,y,w,h,d,c,a=0){box(x,y,128,w,h,d,c,0,a)}
 span(0,5,400,1.06,6,0x77818a)
 for(let j=-18;j<=18;j++)if(abs(j)>=4)span(j*10,2,1,6,2.8,0x97a2a6)
 for(const side of [-1,1]){
  const x=side*30
  span(x,10,1.15,22,2,ivory)
  span(x,1,4.2,2.5,7,metal)
  for(const j of [-1,1]){
   box(x,12,128+j*2.1,1.08,19,1.1,ivory,0,0,cube,-j*.19)
   box(x,2,128+j*3.6,1.28,5,1.25,ivory)
  }
  for(let j=1;j<=15;j++)for(const b of [-1,1]){
   const dx=j*b*1.91,h=5+j*.67
   span(x+dx/2,5.5+h/2,hypot(dx,h),.078,.15,ivory,Math.atan2(-h,dx))
  }
 }
 for(let j=-20;j<=20;j++){
  box(j*5,6.2,125.24,.065,1.46,.064,metal)
  box(j*5,6.95,125.32,.07,.045,.38,ivory)
 }
 for(const g of [cube,cyl]){
  const items=objects.filter(q=>q[0]===g)
  const mesh=new T.InstancedMesh(g,new T.MeshLambertMaterial(),items.length)
  items.forEach(([,matrix,c],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,c)})
  scene.add(mesh)
 }
 let frame=-1
 function video(time){
  sea.material.uniforms.time.value=time
  if(frame===Math.floor(time*18))return
  frame=Math.floor(time*18)
  for(const {ctx:c,tex} of displays){
   const sky=c.createLinearGradient(0,0,0,170)
   sky.addColorStop(0,'#417dae');sky.addColorStop(1,'#cfe4e8')
   c.fillStyle=sky;c.fillRect(0,0,768,180)
   c.fillStyle='#39789b';c.fillRect(0,172,768,180)
   function line(x,y,u,v,w,color){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=color;c.stroke()
   }
   for(let j=4;j>=0;j--){
    const s=1/(.3+j+1-time*.2%1)
    for(const b of [-1,1]){
     const x=384+b*146*s
     line(x,172+79*s,384+b*65*s,172-192*s,13*s,'#e0e6e9')
     for(let i=1;i<=9;i++)line(384+b*85*s,172-(58+i*14)*s,384+b*(143+i*19)*s,172+(79+i*12)*s,1.2*s,'#f6fbff')
    }
   }
   c.beginPath();c.moveTo(384,170);c.lineTo(706,346);c.lineTo(62,346);c.fillStyle='#434f60';c.fill()
   for(const b of [-1,1])line(384,172,384+b*310,346,4,'#fff')
   for(let j=0;j<16;j++){
    const s=((j+time*4)%16/16)**3
    line(384,172+155*s,384,172+179*s,7*s,'#fff')
   }
   tex.needsUpdate=true
  }
 }
 function free(n,x,z){
  if(z<-(n<3?16.54:8.54)||hypot(x,Math.max(z,0))>9.04||hypot(x,z)<3.71)return false
  return !walls.some(w=>w.f===n&&abs(w.x-x)<w.w&&abs(w.z-z)<w.d)
 }
 function nearest(n,x,z){
  let result,best=4.5
  for(const p of spots)if(p.f===n){
   const dist=hypot(x-p.x,z-p.z)
   if(dist<best){result=p;best=dist}
  }
  if(n===4&&z>4.9&&abs(x)<5.6)return spots.at(-1)
  return result
 }
 function mini(canvas,h,heading){
  const c=canvas.getContext('2d')
  c.fillStyle='#12273a';c.fillRect(0,0,300,300)
  c.save();c.translate(150,h.floor<3?184:150);c.scale(9,9)
  c.fillStyle='#47637a';c.beginPath();c.arc(0,0,R,0,PI)
  const back=h.floor<3?-17:-9
  c.lineTo(-R,back);c.lineTo(R,back);c.fill()
  c.fillStyle='#152c41'
  for(const w of walls)if(w.f===h.floor)c.fillRect(w.x-w.w,w.z-w.d,w.w*2,w.d*2)
  c.beginPath();c.arc(0,0,3.55,0,2*PI);c.fill()
  c.fillStyle='#fff';c.font='bold 1.55px sans-serif';c.textAlign='center';c.fillText('계단',0,.5)
  for(const p of spots)if(p.f===h.floor){
   c.fillStyle='#ffd283';c.beginPath();c.arc(p.x,p.z,.89,0,2*PI);c.fill()
   c.fillStyle='#102137';c.font='bold 1.4px sans-serif';c.fillText(p.i+1,p.x,p.z+.5)
  }
  c.translate(h.x,h.z);c.rotate(heading);c.fillStyle='#53fff4'
  c.beginPath();c.moveTo(1.62,0);c.lineTo(-1,1);c.lineTo(-1,-1);c.fill();c.restore()
 }
 return {scene,free,mini,nearest,video}
}

// Find a walkable route to the landing, then trace the visible stair treads.
export function stairPath(h,dir){
 if(h.floor+dir<1||h.floor+dir>4)return
 const target={x:-dir*1.5,z:3.75},queue=[{x:h.x,z:h.z}],seen=new Set()
 for(let k=0;k<queue.length;k++){
  let p=queue[k]
  if(hypot(p.x-target.x,p.z-target.z)<.65){
   const path=[target]
   while(p.prev){path.unshift(p);p=p.prev}
   for(let i=0;i<=steps;i++){
    const t=dir>0?i/steps:1-i/steps
    path.push({...stairPoint(t),y:(h.floor-1+(dir>0?t:t-1))*H})
   }
   path.push({x:dir*1.5,z:3.95,y:(h.floor-1+dir)*H})
   return {dir,path}
  }
  for(const [dx,dz] of [[.4,0],[-.4,0],[0,.4],[0,-.4]]){
   const x=p.x+dx,z=p.z+dz,key=Math.round((x-h.x)*2.5)*1000+Math.round((z-h.z)*2.5)
   if(seen.has(key)||!h.hall.free(h.floor,x,z))continue
   seen.add(key);queue.push({x,z,prev:p})
  }
 }
}
export function museumWalk(h,dt,gas,turnInput,yaw,pitch,cam,clock,angle=0,air=0){
 const beforeX=h.x,beforeZ=h.z
 h.hall.video(clock)
 if(h.stair){
  const {path,dir}=h.stair
  let remaining=dt*3.8
  while(remaining>0&&path.length){
   const p=path[0],dx=p.x-h.x,dz=p.z-h.z,d=hypot(dx,dz),s=Math.min(remaining/(d||1),1)
   h.x+=dx*s;h.z+=dz*s
   h.y+=((p.y??h.y)-h.y)*s
   remaining-=d
   if(s===1||!d)path.shift()
  }
  const aim=path[Math.min(path.length-1,3)]
  if(aim){
   const a=Math.atan2(aim.z-h.z,aim.x-h.x)-yaw
   yaw+=Math.atan2(sin(a),cos(a))*(1-Math.exp(-dt*9))
   pitch=dir>0?.05:-.32
  }else{
   h.floor+=dir;h.y=H*(h.floor-1);h.stair=null;yaw=PI/2;pitch=-.08
  }
 }else if(!h.reading){
  yaw+=turnInput*dt*1.85
  const x=h.x+gas*dt*cos(yaw+angle),z=h.z+gas*dt*sin(yaw+angle)
  if(h.floor===1&&gas&&abs(h.x)<1.69&&z>9)h.exit=true
  if(h.hall.free(h.floor,x,h.z))h.x=x
  if(h.hall.free(h.floor,h.x,z))h.z=z
 }
 const speed=dt?hypot(h.x-beforeX,h.z-beforeZ)/dt:0
 // In binocular view use the optical axis beyond the window mullions.
 cam.position.set(h.x,h.y+1.61+air,h.zoom?9.95:h.z)
 cam.lookAt(cam.position.x+cos(yaw),cam.position.y+Math.tan(pitch),cam.position.z+sin(yaw))
 const fov=h.zoom?Math.max(28,2*Math.atan(.32/cam.aspect)*180/PI):72
 if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
 return {yaw,pitch,speed}
}
