import * as T from '../../node_modules/three/build/three.module.js'
const {PI}=Math
const white=0xf7f5e9,metal=0x435864,oak=0x93603b

// Painted ground markings share a single canvas per field.
function field({group,box},x,z,small){
 const w=small?28:166,h=small?48:90
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
 const scale=small?24:16
 canvas.width=w*scale;canvas.height=h*scale
 c.scale(scale,scale);c.translate(w/2,h/2)
 c.fillStyle=small?'#367b89':'#547b45';c.fillRect(-w/2,-h/2,w,h)
 c.strokeStyle='#fff6e4';c.lineWidth=.115
 function line(x1,y1,x2,y2){
  c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()
 }
 function arc(x,y,r,a=0,b=2*PI){
  c.beginPath();c.arc(x,y,r,a,b);c.stroke()
 }
 if(!small){
  for(let lane=6;lane>=0;lane--){
   const r=36+lane*1.22
   c.beginPath();c.roundRect(-38-r,-r,76+2*r,2*r,r)
   c.fillStyle=lane?(lane%2?'#bb6046':'#b65941'):'#638f49'
   c.fill();c.stroke()
   if(lane){
    line(31,r-1.22,31,r)
    line(-28+lane,r-1.22,-28+lane,r)
    c.fillStyle='white';c.font='bold .9px Arial';c.fillText(lane,29.7,r-.32)
   }
  }
 }else c.rotate(PI/2)
 const l=small?20:52.5,b=small?10:34
 for(let i=0;i<14;i++){
  c.fillStyle=i%2?'#528645':'#5c934f'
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
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:tex}))
 mesh.rotation.x=-PI/2;mesh.position.set(x,.026,z);mesh.receiveShadow=true;group.add(mesh)
 for(const s of [-1,1]){
  const height=small?2:2.44,width=small?3:7.32
  function goal(u,y,v,a,b,d,color=white){
   if(small)box(x+v,y,z+s*(l+u),d,b,a,color)
   else box(x+s*(l+u),y,z+v,a,b,d,color)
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
 const {box,tree,sign,pole,rand}=t
 box(-14,-.1,0,204,.17,108,0xa2947d)
 field(t,0,0,false)
 field(t,-100,0,true)
 for(const side of [-1,1]){
  for(let i=-24;i<=24;i+=4)box(-100+side*14,2.25,i,.1,4.5,.1,metal)
  for(let i=-14;i<=14;i+=4)box(-100+i,2.25,side*24,.1,4.5,.1,metal)
  for(let i=0;i<=15;i++){
   box(-100+side*14,.3*i,0,.028,.03,48,0x33736b)
   if(i<6)continue
   box(-100,.3*i,side*24,28,.03,.028,0x33736b)
  }
  for(let i=-75;i<=75;i+=25){
   box(i,6,side*46,.25,12,.25,metal,0,0,pole)
   box(i,12,side*46,3,1.45,.25,metal)
   for(let a=-1;a<=1;a++)for(let b=0;b<2;b++)box(i+a*.94,11.7+.64*b,side*45.82,.83,.51,.12,white)
  }
 }
 for(let row=0;row<5;row++){
  box(0,.16+row*.16,-46-row,47,.32+row*.32,1,0xb7b8b1)
  for(let i=-34;i<=34;i++)if(i%12){
   const color=row%3?0x367d9c:0x8db5c4
   box(i*.65,.52+row*.32,-46-row,.55,.16,.55,color)
   box(i*.65,.75+row*.32,-46.23-row,.54,.53,.09,color)
  }
 }
 for(let i=-22;i<=22;i+=4)box(i,2.5,-50,.2,5,.2,metal)
 box(0,5,-48,48,.21,7,0x34617b)
 sign('하늘체육공원',0,4.62,-44.4,11,1.3)
 sign('풋살장',-100,3.1,24.2,4,1)
 for(let i=-110;i<84;i+=7)tree(i,0,-53,5+rand()*4)
 for(let i=-40;i<43;i+=6)tree(84,0,i,7+rand()*3)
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
