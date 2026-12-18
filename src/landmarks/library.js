import * as T from '../../node_modules/three/build/three.module.js'
const {PI,cos,sin,abs,hypot}=Math
const ivory=0xf6f2e9,oak=0xb57d4d,birch=0xe8bd86,ink=0x263c40,green=0x147569,orange=0xde7739
export function panel(group,label,x,y,z,w,h,bg='#11695d',fg='#fff7dc',angle=0){
 const canvas=document.createElement('canvas')
 canvas.width=768;canvas.height=Math.max(76,Math.round(768*h/w))
 const c=canvas.getContext('2d')
 c.fillStyle=bg;c.fillRect(0,0,768,canvas.height)
 c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle'
 c.font='700 '+Math.round(canvas.height*.59)+'px sans-serif'
 c.fillText(label,384,canvas.height*.52,706)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
 m.position.set(x,y,z);m.rotation.y=angle;group.add(m)
}

export function libraryExterior({box,tree,group,rand}){
 const stone=0xd2d1c9,frame=0x657379
 box(0,.004,28,48,.035,23,0xc3bdb2)
 box(0,2,0,49,4,37,stone)
 box(-14,5.2,-1,19,10.4,36,0x8c9599)
 box(0,6.72,0,51.8,4.85,39.1,ivory)
 for(const s of [-1,1]){
  for(let i=-11;i<=11;i++){
   const x=i*2.12
   box(x,6.54,s*19.6,2.05,2.94,.12,i%3?0x5a8494:0x496e80)
   box(x-1.04,6.54,s*19.72,.095,3.15,.22,frame)
   if(abs(i)>2)box(x,2.04,s*18.52,1.94,2.87,.12,0x3b5965)
  }
  for(let i=-8;i<=8;i++){
   box(s*25.94,6.6,i*2.1,.14,2.87,2,0x608899)
   box(s*26.05,6.6,i*2.1+.98,.32,3.25,.12,ivory)
  }
  for(const y of [4.38,8.44,9.35])box(0,y,s*19.66,52.5,.28,.71,ivory)
  for(let i=0;i<7;i++)tree(s*(19+rand()*6),0,22+rand()*6,5+rand()*4)
  box(s*13,.23,23,8.5,.46,1.8,0x878889)
  box(s*13,.54,23,8,.28,1.52,0x64824b)
  for(const x of [7,16]){
   box(s*x,.43,26,3,.12,.55,oak)
   for(const dx of [-1,1])box(s*x+dx,.19,26,.12,.4,.52,ink)
  }
 }
 for(let i=0;i<22;i++)box(6+i*.85,6.54,19.96,.105,3.4,.52,0xe9e6dc)
 box(-14,4.87,19.8,9.2,9.74,.96,0x848f94)
 for(let i=0;i<9;i++)box(-18+i,4.87,20.29,.025,9.65,.05,0x626f74)
 panel(group,'YEONGJONG HANEUL LIBRARY',-14,6.2,20.34,8.5,.8,'#445559')
 box(0,1.75,19,9.2,3.5,2,frame)
 for(let i=-2;i<=2;i++)box(i*1.72,1.56,20.06,1.65,3.06,.09,0x294956)
 for(const s of [-1,1]){
  box(s*4.5,1.84,20.3,.54,3.7,.92,stone)
  box(s*.19,1.36,20.21,.05,.88,.08,ivory)
  box(s*2.16,1.13,20.14,4.23,.09,.04,0xc5d6c8)
 }
 box(0,3.79,20.65,10.8,.34,4.15,ivory)
 panel(group,'영종하늘도서관',0,3.72,22.76,8.5,1.04,'#f7f6f2','#087443')
 panel(group,'132',-4.5,2.05,20.79,.58,.36,'#235486')
 for(let x=-23;x<=23;x+=1.5)box(x,.025,30,.018,.005,19,0xa8a398)
 for(let z=21;z<40;z+=1.5)box(0,.025,z,48,.005,.018,0xa8a398)
 for(let i=0;i<36;i++)box(0,.04,20.4+i*.43,.54,.036,.41,0xe8af26)
 box(0,.04,21.3,3.4,.04,.42,0xe8af26)
}

const stories=[
 ['달을 빌린 게','어린이 동화','갯벌에 물이 빠지자 작은 웅덩이마다 달이 하나씩 떴어요. 아기 게는 집게를 담가 가장 작은 달을 집었지요. 달은 동그랗게 흔들리더니 열 조각이 되었어요.\n\n“엄마, 오늘은 친구들한테도 하나씩 줄 수 있겠어!”'],
 ['두 번째 발자국','그림책 이야기','모래 위에 길쭉한 발자국이 한 줄 있었어요. 나는 그 옆에 내 발자국을 찍으며 걸었어요. 방파제 끝에는 한쪽 다리로 서 있는 갈매기가 나를 기다리고 있었어요.'],
 ['비행기 우체국','어린이 동화','구름이 낮게 내려온 아침, 하늘에서 봉투 한 장이 날아왔어요. 받는 사람은 ‘오늘 처음 비행기를 타는 아이’. 나는 주머니 속 탑승권을 만지며 조심스레 편지를 펼쳤어요.\n\n“창가에 앉으면 손을 흔들어 줘. 나는 왼쪽 두 번째 구름이야.”'],
 ['책갈피 속의 섬','짧은 소설','빌린 책의 백이십 쪽에서 바다 냄새가 났다. 접힌 귀퉁이를 펴 보니 연필로 그린 지도가 나타났다. 도서관에서 시작한 점선이 구읍뱃터까지 이어져 있었다. 나는 책을 덮고 운동화 끈을 다시 묶었다.'],
 ['창가의 오후','산문','활주로 쪽으로 기우는 햇빛이 서가 사이를 천천히 건넌다. 비행기 한 대가 창틀을 지나가는 동안 나는 겨우 한 줄을 읽었다. 그 한 줄이 마음에 들어, 다음 비행기가 올 때까지 다시 읽었다.'],
 ['썰물의 도서관','시','물이 빠진 자리마다\n새들이 남긴 글씨\n\n나는 몇 줄을 더듬어 읽다가\n신발을 벗었다\n\n밀물이 지우기 전에\n나도 짧은 답장을 썼다']
]
export function libraryHall(n){
 const scene=new T.Scene(),blocks=[],spots=[],items=[],o=new T.Object3D()
 const junior=n===1,accent=junior?orange:green
 const round=new T.CylinderGeometry(.5,.5,1,24),leaf=new T.DodecahedronGeometry(.5)
 const forms=new Map()
 function form(g,x,y,z,w,h,d,color){
  if(!forms.has(g))forms.set(g,[])
  o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(0,0,0);o.updateMatrix()
  forms.get(g).push([o.matrix.clone(),new T.Color(color)])
 }
 scene.background=new T.Color(0xbbdded)
 scene.add(new T.HemisphereLight(0xfff8ed,0xffe2c1,1.95))
 const sun=new T.DirectionalLight(0xfff7e6,1.5);sun.position.set(4,9,6);scene.add(sun)
 function box(x,y,z,w,h,d,color,angle=0){
  o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=angle;o.updateMatrix()
  items.push([o.matrix.clone(),new T.Color(color)])
 }
 function block(x,z,w,d){blocks.push([x,z,w/2+.27,d/2+.27])}
 function label(text,x,y,z,w,h,bg,angle){panel(scene,text,x,y,z,w,h,bg,undefined,angle)}
 function story(x,z,i,r=2.75){
  const [title,sub,body]=stories[i]
  spots.push({x,z,i,r,title,sub,body,stat:'창작 글'})
 }
 box(0,-.09,-2,44,.18,23,0xe1cfb6)
 for(let i=-26;i<=26;i++)box(i*.82,.003,-2,.012,.006,23,0xb9a88f)
 box(0,4.52,-2,44,.16,23,ivory)
 for(let x=-20;x<22;x+=4){
  box(x,4.38,-2,.19,.13,22,0xdedbd1)
  for(let z=-11;z<9;z+=4)box(x+1.7,4.38,z,2.6,.11,.28,0xfffef0)
 }
 for(const s of [-1,1]){
  box(s*22,2,-2,.2,5,23,ivory)
  box(0,2,s<0?-13.4:9.45,44,4.6,.2,ivory)
  for(let i=-10;i<=10;i+=2){
   box(s*21.85,2,i-2,.15,2.95,1.86,0x94c5cd)
   box(s*21.64,.63,i-2,.52,.2,2,birch)
  }
  for(let i=1;i<=9;i++)box(s*(i*2+1),2.1,9.31,1.94,2.9,.12,0xb4d7de)
 }
 box(0,1.6,9.26,3.4,3.2,.15,0x4d7881)
 label(junior?'나가는 곳':'1층으로 ↓',0,3.45,9.15,3.4,.56,'#234555',PI)
 // Glazed central light court, with seating along its curved perimeter.
 const glass=new T.Mesh(new T.CylinderGeometry(1,1,4.36,48,1,true),new T.MeshPhongMaterial({color:0xbce5e8,transparent:true,opacity:.2,depthWrite:false}))
 glass.position.set(5,2.2,-2.6);glass.scale.set(5,1,3.2);scene.add(glass)
 for(let i=0;i<40;i++){
  const a=i*PI/20,x=5+5*cos(a),z=-2.6+3.2*sin(a),r=Math.atan2(3.2*cos(a),5*sin(a))
  box(x,.21,z,.85,.42,.62,oak,r)
  box(x,4.17,z,.87,.45,.46,ivory,r)
  if(i%4===0)box(x,2.2,z,.07,4.4,.07,ink)
 }
 box(5,4.38,-2.6,8,.08,5,0xcceafb)
 for(const x of [3,6.3,8]){
  box(x,1.2,-2.7,.19,2.5,.18,oak)
  for(let i=0;i<9;i++)form(leaf,x+sin(i)*.74,2.4+sin(i*4)*.56,-2.6+cos(i)*.7,1.54,1.45,1.63,i%2?0x86ab64:0x46744a)
 }
 const palette=[0x284e68,0xa7422e,0xdc9440,0xe7cb87,0x467976,0xe9dfcd,0x8e5261,0x395748]
 let seed=83
 function random(){seed=seed*16807%2147483647;return seed/2147483647}
 function shelf(x,z,num){
  const rows=junior?3:5,h=.36*rows+.22
  block(x,z,3.7,.66)
  for(const s of [-1,1])box(x+s*1.83,h/2,z,.095,h,.62,birch)
  box(x,h/2,z,3.64,h,.11,oak)
  for(let j=0;j<=rows;j++){
   box(x,.12+j*.36,z,3.74,.082,.66,birch)
   if(j===rows)break
   for(let a=-1.75;a<1.7;){
    const w=.05+random()*.064,b=.215+random()*.09
    box(x+a+w/2,.16+j*.36+b/2,z,w-.007,b,.53,palette[Math.floor(random()*palette.length)])
    a+=w
   }
   box(x,.21+j*.36,z,3.54,.037,.54,0xf5ead7)
  }
  const i=(junior?0:3)+num%3
  label(stories[i][0],x,h+.08,z+.31,2.42,.29,junior?'#af5026':'#215c59')
  story(x,z,i)
 }
 const seats=[]
 function desk(x,z,pc=false){
  block(x,z,3.45,1.86)
  box(x,.77,z,3.25,.105,1.05,birch)
  for(const s of [-1,1]){
   box(x+s*1.45,.37,z,.1,.76,.9,ink)
   seats.push({x:x+s*.81,z:z+.87,yaw:-PI/2})
   box(x+s*.81,.45,z+.87,.52,.11,.54,accent)
   box(x+s*.81,.74,z+1.08,.5,.56,.09,accent)
   box(x+s*.81,.21,z+.87,.15,.42,.15,ink)
   if(pc){
    box(x+s*.81,1.2,z-.18,.9,.55,.08,ink)
    box(x+s*.81,1.22,z-.13,.81,.44,.02,0x567d9a)
    box(x+s*.81,.9,z-.2,.12,.2,.1,ink)
    box(x+s*.81,.85,z+.23,.65,.04,.22,ink)
   }else box(x+s*.81,.85,z,.48,.06,.32,0x477c82)
  }
  story(x,z,(junior?0:3)+Math.abs(Math.round(x))%3,2.2)
 }
 function room(x,z,w,d,text){
  box(x,2,z,w,4,d,0xe8e3d7);block(x,z,w,d)
  box(x,1.46,z+d/2+.025,w-.22,2.81,.07,0x6d9297)
  for(let i=-w/2;i<w/2;i+=1.4)box(x+i,1.5,z+d/2+.08,.07,3,.08,ivory)
  label(text,x,3.21,z+d/2+.08,w*.8,.57,'#36565a')
 }
 if(junior){
  room(-19,-4,5.6,17,'사무실');room(-8,-11,11,4,'영유아실')
  room(13.8,-10,5.7,6,'세미나실 1');room(19.4,-10,5.3,6,'세미나실 2')
  box(-9,.012,-1,12,.02,13,0x96bfaf)
  label('어린이자료실',-6.2,3.05,2.72,4.2,.78,'#bd5d29')
  for(let j=0;j<4;j++)for(let i=0;i<2;i++)shelf(-12.8+i*5.6,2-j*2.8,i+j)
  desk(-12,6);desk(-6.5,6)
  const playful=[0xf5b344,0x72aeac,0xd96944,0x78a054]
  for(let i=0;i<6;i++){
   const x=-4-i*1.74,y=2.66+sin(i)*.26
   form(round,x,(y+4.4)/2,4.9,.027,4.4-y,.027,ink)
   form(leaf,x,y,4.9,.72,.68,.72,playful[i%4])
  }
  for(let i=0;i<4;i++){
   const x=3+i*1.36,z=3.5+sin(i)*.56
   seats.push({x,z,yaw:PI/2})
   form(round,x,.035,z,1.72,.05,1.72,playful[i])
   form(round,x,.24,z,.88,.44,.88,playful[(i+1)%4])
   form(round,x,.47,z,.91,.08,.91,birch);block(x,z,.79,.79)
  }
  for(let i=0;i<7;i++)form(round,-.12+sin(i)*.16,.017,8.1-i*.92,.33,.022,.33,playful[i%4])
  desk(11,5);desk(16.5,5);desk(16.5,.6)
  box(17, .55,-3,6,1.1,1.25,oak);block(17,-3,6,1.25)
  label('북카페',16.5,2.9,-2.25,3,.64,'#784730')
  label('과제지원센터',-12,2.64,8.16,4,.63,'#266b78',PI)
 }else{
  room(-12,-11.6,5,3.4,'정리실');room(-6.6,-11.6,5.6,3.4,'연속간행물');room(-1,-11.6,5,3.4,'서버실')
  label('종합자료실',-6.2,3.05,3,4,.78)
  for(let i=-36;i<=36;i++)box(i*.58,4.21,5.1,.13,.21,8.25,oak)
  for(const x of [-18,-13,-8,-3,3,8,13,18]){
   for(const dx of [-.86,.86])box(x+dx,3.76,5.7,.02,1,.02,ink)
   box(x,3.26,5.7,2.16,.14,.28,ink)
   box(x,3.18,5.7,2.12,.04,.26,0xffffeb)
  }
  for(let j=0;j<5;j++)for(let i=0;i<3;i++)shelf(-17+i*5.45,2.9-j*2.64,i+j)
  for(const z of [-9,-4,.9])desk(17,z,true)
  label('디지털 코너',16.8,2.8,1.47,3.6,.63,'#2b526a')
  for(const x of [-16,-10,-4,4,10,16])desk(x,6.3)
  for(const x of [6,11])desk(x,-10)
  label('열람공간',7,3.07,7.12,3.5,.64)
 }
 box(-2.5,.53,4,2.95,1.06,1.24,oak);block(-2.5,4,2.95,1.24)
 box(-2.5,1.1,4,3.09,.1,1.31,birch)
 box(-2.4,1.41,3.82,.76,.52,.1,ink)
 label('안내 · 대출',-2.5,.76,4.66,2.26,.38)
 label(junior?'1F   어린이자료실  ←':'2F   종합자료실  ←',0,3.23,2,3.44,.67,junior?'#a64a24':'#16554f')
 for(const x of [-1.36,1.36])box(x,3.92,2,.025,.77,.025,ink)
 for(const [g,list] of forms){
  const mesh=new T.InstancedMesh(g,new T.MeshStandardMaterial(),list.length)
  list.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
  scene.add(mesh)
 }
 story(-1.8,4.72,junior?0:3,2.7)
 const batch=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),items.length)
 items.forEach(([m,c],i)=>{batch.setMatrixAt(i,m);batch.setColorAt(i,c)})
 scene.add(batch)
 function free(f,x,z){
  return abs(x)<21.55&&z> -12.98&&z<9.05&&hypot((x-5)/5.6,(z+2.6)/3.84)>1&&!blocks.some(([u,v,w,d])=>abs(x-u)<w&&abs(z-v)<d)
 }
 function nearest(f,x,z){
  return spots.filter(p=>hypot(p.x-x,p.z-z)<p.r).sort((a,b)=>hypot(a.x-x,a.z-z)-hypot(b.x-x,b.z-z))[0]
 }
 function mini(canvas,h,yaw){
  const c=canvas.getContext('2d'),k=canvas.width/48
  c.save();c.fillStyle='#203740';c.fillRect(0,0,canvas.width,canvas.height)
  c.translate(canvas.width/2,canvas.height/2);c.scale(k,k)
  c.fillStyle='#eaddc4';c.fillRect(-22,-13,44,22)
  c.fillStyle='#916a4b';for(const [x,z,w,d] of blocks)c.fillRect(x-w,z-d,2*w,2*d)
  c.fillStyle='#639976';c.beginPath();c.ellipse(5,-2.6,5,3.2,0,0,2*PI);c.fill()
  c.textAlign='center';c.font='bold 1.95px sans-serif'
  for(const [x,title] of [[-11,junior?'어린이자료실':'종합자료실'],[14,junior?'북카페':'디지털 코너']]){
   c.fillStyle='#153345df';c.fillRect(x-6,-4,12,3)
   c.fillStyle='white';c.fillText(title,x,-1.8)
  }
  c.fillStyle='#176898'
  for(const seat of seats)c.fillRect(seat.x-.38,seat.z-.38,.76,.76)
  c.translate(h.x,h.z);c.rotate(yaw);c.fillStyle='#f04931';c.beginPath()
  c.moveTo(1.55,0);c.lineTo(-.94,-.88);c.lineTo(-.94,.88);c.fill();c.restore()
 }
 return {scene,seats,free,nearest,mini,spots,video(){}}
}
