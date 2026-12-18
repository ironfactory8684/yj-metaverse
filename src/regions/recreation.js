import {parkStreets} from './park-streets.js'
import {parkBlock} from './park-block.js'
import {pitches} from './football.js'
import * as T from '../../node_modules/three/build/three.module.js'
const {PI}=Math
const white=0xf7f5e9,metal=0x435864,oak=0x93603b

// A small seeded grain tile avoids a full-size per-pixel pass over each pitch.
function surfaceGrain(c){
 const tile=document.createElement('canvas')
 tile.width=tile.height=256
 const ctx=tile.getContext('2d'),pixels=ctx.createImageData(256,256)
 let seed=93
 for(let i=0;i<pixels.data.length;i+=4){
  seed=seed*16807%2147483647
  pixels.data.fill(seed%256,i,i+3)
  pixels.data[i+3]=255
 }
 ctx.putImageData(pixels,0,0)
 c.save();c.resetTransform();c.globalCompositeOperation='source-atop'
 c.fillStyle=c.createPattern(tile,'repeat')
 for(const scale of [1,5,24]){
  c.globalAlpha=scale===1?.14:.033
  c.setTransform(scale,0,0,scale,0,0)
  c.fillRect(0,0,c.canvas.width/scale,c.canvas.height/scale)
 }
 c.restore()
}

// Painted ground markings share a single canvas per field.
function field({group,box},x,z,small){
 const w=small?48:178,h=small?26:96
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
 const scale=small?24:16
 canvas.width=w*scale;canvas.height=h*scale
 c.scale(scale,scale);c.translate(w/2,h/2)
 if(small){c.fillStyle='#326351';c.fillRect(-w/2,-h/2,w,h)}
 c.strokeStyle='#fff6e4';c.lineWidth=.115
 function line(x1,y1,x2,y2){
  c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()
 }
 function arc(x,y,r,a=0,b=2*PI){
  c.beginPath();c.arc(x,y,r,a,b);c.stroke()
 }
 if(!small){
  // 400 m at 30 cm from the kerb, with eight 1.22 m lanes.
  for(let lane=8;lane>=0;lane--){
   const r=36.5+lane*1.22
   c.beginPath();c.roundRect(-42.195-r,-r,84.39+2*r,2*r,r)
   c.fillStyle=lane?(lane%2?'#b65445':'#b25747'):'#c6b690'
   c.fill();c.stroke()
   if(lane){
    line(31,r-1.22,31,r)
    line(-28+lane,r-1.22,-28+lane,r)
    c.fillStyle='white';c.font='bold .9px Arial';c.fillText(lane,29.7,r-.32)
   }
  }
 }
 const l=small?20:52.5,b=small?10:34
 for(let i=0;i<14;i++){
  c.fillStyle=i%2?'#305a40':'#355f46'
  c.fillRect(-l+i*l/7,-b,l/7+.02,b*2)
 }
 c.lineWidth=.16;c.strokeRect(-l,-b,l*2,b*2);line(0,-b,0,b)
 arc(0,0,small?3:9.15);arc(0,0,.15)
 for(let i=0;i<2;i++){
  c.save();c.translate(-l,0)
  if(small)arc(0,0,6,-PI/2,PI/2)
  else{
   c.strokeRect(0,-20.16,16.5,40.32);c.strokeRect(0,-9.16,5.5,18.32)
   arc(11,0,9.15,-.922,.922)
   arc(0,-b,1,0,PI/2);arc(0,b,1,-PI/2,0)
  }
  arc(small?6:11,0,.15)
  c.restore();c.rotate(PI)
 }
 surfaceGrain(c)
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:tex,alphaTest:.5,polygonOffset:true,polygonOffsetUnits:-5}))
 mesh.rotation.x=-PI/2;mesh.position.set(x,.026,z);mesh.receiveShadow=true;group.add(mesh)
 for(const s of [-1,1]){
  const height=small?2:2.44,width=small?3:7.32
  function goal(u,y,v,a,b,d,color=white){
   box(x+s*(l+u),y,z+v,a,b,d,color)
  }
  for(const v of [-width/2,width/2]){
   goal(0,height/2,v,.12,height,.12)
   goal(.74,.09,v,1.5,.1,.1)
   for(let j=0;j<=8;j++)goal(j*.18,height/2,v,.02,height,.02,0xb7bebb)
  }
  goal(0,height,0,.13,.13,width+.12)
  const team=s>0?0x1766d6:0xe03e39
  goal(.21,height+.09,0,.42,.14,width+.25,team)
  for(const v of [-width/2,width/2])goal(.15,height/2,v,.18,height,.16,team)
  for(let j=0;j<=12;j++)goal(1.46,height*j/12,0,.027,.027,width,0xd6ded2)
  for(let v=-width/2;v<width/2;v+=.23){
   goal(1.46,height/2,v,.025,height,.025,0xd6ded2)
   goal(.73,height,v,1.46,.022,.022,0xd6ded2)
  }
 }
}

export function athletics(t){
 const {box,sign,pole}=t
 grounds(t)
 parkBlock(t,T)
 parkStreets(t)
 field(t,0,0,false)
 const {cx,cz}=pitches[1]
 field(t,cx,cz,true)
 for(const side of [-1,1]){
  for(let i=-24;i<=24;i+=4)box(cx+i,2.25,cz+side*13,.1,4.5,.1,metal)
  for(let i=-12;i<=12;i+=4)box(cx+side*24,2.25,cz+i,.1,4.5,.1,metal)
  for(let i=0;i<=15;i++){
   box(cx+side*24,.3*i,cz,.028,.03,26,0x33736b)
   if(i<7){
    for(const s of [-1,1])box(cx+s*13,.3*i,cz+side*13,22,.03,.028,0x33736b)
   }else box(cx,.3*i,cz+side*13,48,.03,.028,0x33736b)
  }
  for(const i of [-61,-30,30,61]){
   box(i,6,side*49,.25,12,.25,metal,0,0,pole)
   box(i,12,side*49,3,1.45,.25,metal)
   for(let a=-1;a<=1;a++)for(let b=0;b<2;b++)box(i+a*.94,11.7+.64*b,side*48.82,.83,.51,.12,white)
  }
 }
 for(let row=0;row<5;row++){
  box(0,.16+row*.16,-49-row,47,.32+row*.32,1,0xb7b8b1)
  for(let i=-34;i<=34;i++)if(i%12){
   const color=row%3?0x367d9c:0x8db5c4
   box(i*.65,.52+row*.32,-49-row,.55,.16,.55,color)
   box(i*.65,.75+row*.32,-49.23-row,.54,.53,.09,color)
  }
 }
 for(let i=-22;i<=22;i+=4)box(i,2.5,-53,.2,5,.2,metal)
 for(const x of [-15,15]){
  box(x,5,-51,19,.2,7,0xeae9e3,0,0,undefined,.075)
  for(let i=-9;i<=9;i+=3)box(x+i,4.77,-51,.12,.22,7,metal,0,0,undefined,.075)
 }
 box(0,5.3,-51,10,.25,7,white)
 for(const side of [-1,1]){
  for(let i=-42;i<=42;i+=3)if(i)box(i,.59,side*47,.07,1.18,.07,metal)
  for(const y of [.36,1.14])for(const x of [-33,-12,12,33])box(x,y,side*47,18,.065,.065,metal)
 }
 sign('하늘체육공원',0,4.62,-47.4,11,1.3)
 sign('풋살장',cx,3.1,cz+13.1,4,1)
}

export function campsite({box,tree,sign,pole,rand}){
 const colors=[0xd5a444,0xc26936,0xbca982,0x545e46,0x8b6d51]
 box(0,-.09,0,124,.17,82,0x8a9959)
 box(0,.003,0,124,.027,5.3,0xaaa49b)
 for(const x of [-44,-11,22,55])box(x,.012,0,3.2,.03,80,0xbeb5a3)
 function table(x,z){
  for(const side of [-1,1]){
   box(x+side*.69,.37,z,.09,.74,1.52,metal)
   box(x,.46,z+side*.72,2,.09,.31,oak)
  }
  box(x,.78,z,2.05,.1,.8,oak)
 }
 let count=0
 for(const side of [-1,1])for(let row=0;row<3;row++)for(let i=0;i<9;i++){
  const x=-39+i*11,z=side*(9+row*12),color=colors[Math.floor(rand()*5)]
  box(x,.02,z,9,.05,9.2,0x9e9988)
  box(x,.07,z,5,.084,4.6,0x6d5a44)
  // Two fly panels over a dark inner tent, edged in pale webbing.
  for(const s of [-1,1]){
   box(x+s*1.03,1.13,z,2.94,.066,4.1,color,0,-s*.76)
   box(x+s*.82,.86,z,2.27,.085,3.7,0x66523c,0,-s*.76)
   for(const e of [-1,1])box(x+s*1.03,1.14,z+e*2.06,3,.046,.055,0xd6c8ad,0,-s*.76)
   box(x+s*1.43,.85,z-side*4,.042,1.7,.042,metal)
   box(x+s*2.42,.54,z+1.5,.03,1.55,.035,white,0,s*.73)
   box(x+s*3,.08,z+1.5,.07,.18,.08,metal)
  }
  for(let j=0;j<14;j++){
   const w=3.9-j*.27
   box(x,.18+j*.135,z+side*1.92,w,.143,.07,color)
   const gap=Math.min(w,.16+(13-j)*.15)
   for(const s of [-1,1])box(x+s*(w+gap)/4,.18+j*.135,z-side*1.94,(w-gap)/2,.143,.066,color)
  }
  // Central woven runner, quilted sleeping pads and a hanging lantern.
  box(x,.133,z,1.26,.03,3.74,0x9c4939)
  for(let n=-4;n<=4;n++)box(x,.151,z+n*.39,1.26,.012,.054,0xf2d09b)
  for(const s of [-1,1]){
   box(x+s*.99,.204,z,.75,.16,2.64,0x35474c)
   box(x+s*.99,.354,z+side*1.01,.61,.14,.41,0xf4dfb0)
   for(let j=0;j<9;j++)box(x+s*.99,.32,z+side*(.59-j*.22),.73,.11,.208,s>0?0x41777a:0xb27437)
  }
  for(const s of [-1,1]){
   box(x+s*.68,.9,z+side*1.86,.032,2.03,.042,0xe9c18e,0,s*.66)
   box(x+s*.66,.59,z+side*1.79,.47,.29,.055,0x5b4430)
   box(x+s*.66,.74,z+side*1.78,.49,.032,.076,0xe6bf89)
   for(const k of [-1,1])box(x+s*.8,.82,z+k*1.06,2.23,.049,.043,0xb19e80,0,-s*.76)
  }
  box(x,1.85,z+side*1.64,.02,.29,.02,metal)
  box(x,1.53,z+side*1.64,.26,.38,.26,0xffde8d,0,0,pole)
  for(const h of [1.31,1.75])box(x,h,z+side*1.64,.31,.075,.31,metal,0,0,pole)
  box(x,1.88,z-side*2.93,3,.043,2.4,color,0,0,undefined,-side*.17)
  box(x,2.17,z,.07,.09,4.2,0x514737)
  box(x-3.7,.6,z-side*3.8,.12,1.25,.12,oak)
  if(!row)sign('A · '+String(++count).padStart(2,'0'),x-3.7,1.18,z-side*3.8,.88,.38,side<0?0:PI)
  // Open folding chairs and small coolers along the avenue.
  {
   for(const a of [-1,1]){
    const cx=x+a*.93,cz=z-side*3.27
    box(cx,.41,cz,.56,.06,.52,0x414b45)
    box(cx,.71,cz+side*.24,.56,.54,.05,0x414b45,0,0,undefined,side*.18)
    for(const f of [-1,1])for(const tilt of [-1,1])box(cx+f*.245,.24,cz,.036,.6,.036,metal,0,0,undefined,tilt*.73)
   }
   box(x+2.03,.2,z-side*3.7,.68,.34,.42,0x59737d)
   box(x+2.03,.41,z-side*3.7,.71,.08,.45,white)
   tree(x+4.3,0,z-side*4.3,5+rand()*4)
   for(let k=0;k<32;k++)box(x-4.5+rand()*9,.055,z-side*(4.4+rand()*1.8),.07,.012,.13,k%2?0xaa632e:0xe0b348,rand()*PI)
  }
  if(i%2===0)table(x+3.4,z-1.3*side)
  tree(x-4.5,0,z+3.7*side,5+4*rand())
  tree(x+3.7,0,z+4.2*side,4+4*rand())
 }
 for(const x of [-53,-27,0,30,53]){
  for(const s of [-1,1]){
   box(x,1.9,s*2.9,.1,3.8,.1,metal)
   box(x,3.65,s*2.9,.43,.25,.43,0xffdf99)
  }
 }
 for(let i=-60;i<62;i+=4)for(const s of [-1,1])tree(i,0,s*40,6+rand()*5)
 box(54,1.58,-10,9,3.2,6,0x957356)
 box(54,3.3,-10,10,.25,7,0x414943)
 for(const x of [51,54,57])box(x,1.46,-6.95,1.8,1.7,.15,0x486575)
 sign('관리동 · 매점',54,2.76,-6.8,6,.75)
 for(let i=0;i<4;i++)table(52,7+i*4)
}

// Local X follows the long axis of the track. Paint paths and courts together.
function grounds({group,box,tree:plant,sign,rand,pole,parkVehicle}){
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
 canvas.width=2640;canvas.height=2540
 c.scale(10,10);c.translate(164,110)
 const paving='#bdae9c'
 function tree(x,y,z,h){
  plant(x,y,z,h)
  const shade=c.createRadialGradient(x,z,0,x,z,h*.62)
  shade.addColorStop(0,'#192c18a0');shade.addColorStop(1,'#192c1800')
  c.fillStyle=shade;c.fillRect(x-h,z-h,2*h,2*h)
 }
 function pad(x,z,w,d,color=paving,r=0){
  c.beginPath();c.roundRect(x-w/2,z-d/2,w,d,r);c.fillStyle=color;c.fill()
 }
 function circle(x,z,r,a=0,b=2*PI){
  c.beginPath();c.arc(x,z,r,a,b);c.stroke()
 }
 pad(-32,17,264,254,'#74884a')
 c.clearRect(-164,-110,54,107)
 c.clearRect(-164,79,61,65)
 c.clearRect(3,110,97,34)
 c.clearRect(65,74,35,36)
 pad(0,0,182,98,paving,49)
 pad(-142,38,40,81,paving,3)
 pad(-106,37,35,4)
 pad(-106,76,40,4)
 pad(-2,50,178,4)
 pad(-2,-53,178,6)
 for(const x of [-86,-22,86])pad(x,-79,4,62)
 pad(0,-104,180,4)
 pad(-86,75,4,50)
 pad(-103,4,4,147)
 pad(-97,-78,23,3)
 pad(-40,76,96,4)
 pad(-40,90,96,3)
 pad(4,101,8,4)
 pad(8,78,5,60)
 pad(36,78,54,58,paving,2)
 pad(-37,119,78,37,'#626971',3)
 pad(-37,76,5,50)
 pad(-86,119,7,42)

 pad(-87,120,26,7,'#626971')
 pad(-97,132,6,24,'#626971')
 pad(-43,142,92,3)
 c.strokeStyle=paving;c.lineWidth=3
 for(const r of [4,17])circle(-32,-78,r)
 for(let i=0;i<6;i++){
  c.save();c.translate(-32,-78);c.rotate(i*PI/3);pad(10,0,13,2);c.restore()
 }
 for(let i=0;i<70;i++){
  const x=rand()*162-81,z=-100+rand()*41
  if(Math.abs(x+22)>4&&Math.hypot(x+32,z+78)>20)tree(x,0,z,4+rand()*6)
 }
 for(let x=-120;x<97;x+=6){
  if(x<3&&Math.abs(x+37)>5&&Math.abs(x+86)>4)tree(x,0,55+rand()*2,5+rand()*4)
  if(x<3&&x>-78&&Math.abs(x+37)>5)tree(x,0,96,5+rand()*4)
  if(x>-108)tree(x,0,-108,6+rand()*4)
 }
 for(let x=-79;x<3;x+=6){
  if(Math.abs(x+37)<5)continue
  for(const z of [63,84])tree(x+rand()*2,0,z+rand()*2,4+rand()*5)
 }
 for(let z=-72;z<75;z+=6){
  if(Math.abs(z-37)<4)continue
  tree(-97+rand()*2,0,z,5+rand()*4)
 }
 for(const x of [-69,-52,-23,-6]){
  for(const z of [72,80]){
   box(x,.48,z,3,.14,.58,oak)
   for(const s of [-1,1])box(x+s,.23,z,.13,.46,.5,metal)
   box(x,.83,z+Math.sign(z-76)*.3,3,.6,.1,oak)
  }
  box(x+2,1.92,73,.12,3.84,.12,metal)
  box(x+2,3.95,73,.44,.42,.44,white)
 }
 for(let z=-98;z<71;z+=6)tree(94+rand()*2,0,z,5+rand()*5)

 // Perimeter planting and the shaded edge of the car park.
 const crown=new T.IcosahedronGeometry(1,1)
 for(let i=0;i<32;i++){
  const x=-78+i*2.5,z=139+Math.sin(i)*.8
  if(i%3===0)tree(x,0,z,7+i%4)
  else{
   box(x,1.6,z,.2,3.2,.2,oak,0,0,pole)
   for(let j=0;j<4;j++)box(x+Math.cos(j*1.6),3.25+rand(),z+Math.sin(j*1.6),1.4,1.3,1.5,j%2?0xe2a6b7:0xb96592,j,0,crown)
  }
 }
 for(let z=3;z<76;z+=4)if(Math.abs(z-36)>4)tree(-161,0,z,4+rand()*2)
 for(let x=-73;x<0;x+=7){
  pad(x,119,3,.14,'#f4eacb')
  for(const z of [110,128])pad(x,z,2.5,.12,'#e6dfcb')
 }
 c.strokeStyle='#f6f3df';c.lineWidth=.13
 for(const z of [106,132])for(let i=0;i<25;i++){
  const x=-70+i*2.7
  if(i<3&&z===106){
   pad(x,z,2.65,5.1,'#4287aa')
   box(x,.86,z-3,.68,1.72,.46,white)
   box(x,1.17,z-2.75,.48,.52,.05,metal)
  }
  c.strokeRect(x-1.35,z-2.6,2.7,5.2)
  if(rand()<.58){
   const paint=[white,0x283344,0x9ba6aa,0xe2ded5][i%4]
   parkVehicle(x,z,z===106?PI:0,paint)
  }
 }
 // Basketball
 pad(36,63,34,20,'#338d7b')
 c.strokeRect(22,55.5,28,15);circle(36,63,1.8)
 pad(36,63,.12,15,'#fff9e8')
 const rim=new T.TorusGeometry(.23,.027,6,18)
 for(const s of [-1,1]){
  const x=36+s*14
  c.strokeRect(x,60.55,-s*5.8,4.9);circle(x-s*5.8,63,1.8)
  circle(x-s*1.58,63,6.75,s>0?PI/2:-PI/2,s>0?1.5*PI:PI/2)
  box(x+s,1.7,63,.16,3.4,.16,metal)
  box(x,3.3,63,2.4,.14,.15,metal)
  box(x-s*1.2,3.45,63,.1,1.1,1.8,white)
  box(x-s*1.5,3.05,63,1,1,1,0xef5731,0,0,rim,PI/2)
 }
 // Covered gateball court and four badminton nets
 const courtX=-142
 c.save();c.translate(courtX,36)
 pad(0,-25,34,28,'#668358')
 c.strokeRect(-10,-32.5,20,15)
 for(const s of [-1,1]){
  for(let x=-16;x<=16;x+=4)box(courtX+x,2.6,11+s*13,.23,5.2,.23,metal)
  box(courtX,2.3,11+s*13,33,4.6,.14,0x75798a)
  box(courtX,3.5,11+s*13,31,1.32,.22,0x243945)
  for(let i=-15;i<=15;i+=3)box(courtX+i,3.5,11+s*13,.12,1.4,.3,white)
  box(courtX,4.9,11+s*13,33,.68,.23,metal)
 }
 // Four pitched planes meet along the short ridge.
 const roof=new T.BufferGeometry()
 const a=[-18,5,-14],b=[18,5,-14],d=[-18,5,14],e=[18,5,14],l=[-5,8,0],r=[5,8,0]
 roof.setAttribute('position',new T.Float32BufferAttribute([a,l,r,a,r,b,d,e,r,d,r,l,a,d,l,b,r,e].flat(),3))
 roof.computeVertexNormals()
 const canopy=new T.Mesh(roof,new T.MeshStandardMaterial({color:0xb9b9c6,side:T.DoubleSide}))
 canopy.position.set(courtX,0,11);canopy.castShadow=canopy.receiveShadow=true;group.add(canopy)
 sign('게이트볼장',courtX,4.85,24.2,6,1)
 pad(0,0,36,18,'#258373')
 for(const x of [-12.9,-4.3,4.3,12.9]){
  c.strokeRect(x-3.05,-6.7,6.1,13.4)
  for(const s of [-1,1]){
   c.strokeRect(x-2.59,s*1.98,5.18,s*3.96)
   pad(x,s*4.34,.09,4.72,'#fff9e8')
   box(courtX+x+s*3.1,.78,36,.08,1.56,.08,metal)
  }
  for(let j=0;j<9;j++)box(courtX+x,1.55-j*.09,36,6.2,j?.018:.05,.03,j?metal:white)
 }
 pad(0,26,36,22,'#cb8f90',11)
 for(let j=0;j<5;j++){
  c.beginPath();c.roundRect(-18+j,15+j,36-j*2,22-j*2,11-j)
  if(j===4){c.fillStyle='#dbc6ba';c.fill()}
  c.stroke()
 }
 c.restore()
 for(const x of [courtX-7,courtX+7]){
  box(x,.23,62,3,.46,2,oak)
  for(const s of [-1,1])box(x+s*1.3,.79,62,.1,1.58,2,metal)
 }
 for(let z=1;z<74;z+=6)if(Math.abs(z-37)>4)tree(-118,0,z,5+rand()*3)
 surfaceGrain(c)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const ground=new T.Mesh(new T.PlaneGeometry(264,254),new T.MeshStandardMaterial({map,alphaTest:.5}))
 ground.rotation.x=-PI/2;ground.position.set(-32,.009,17);ground.receiveShadow=true;group.add(ground)
}
