import {office,toilets,wheel,shelter} from './rail-layout.js'
import * as T from '../../node_modules/three/build/three.module.js'
import {jinCoast,stepRise,stepDepth,seawardRail,museumWall,jinHill} from './jin-layout.js'
import {coastMap} from '../environment/coast-detail.js'

const red=0x9c4329,iron=0x454c4e,oak=0x84452c,cream=0xf2efe5
function lettering(group,text,x,y,z,w,h,r,ink,bg,font='bold 155px sans-serif'){
 const c=document.createElement('canvas');c.width=1024;c.height=204
 const ctx=c.getContext('2d')
 if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,1024,204)}
 ctx.font=font;ctx.fillStyle=ink;ctx.textAlign='center';ctx.fillText(text,512,158,990)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,alphaTest:.3}))
 mesh.position.set(x,y,z);mesh.rotation.y=r;group.add(mesh)
}
function paving(group,x,z,w,d,y,color){
 const geo=new T.PlaneGeometry(w,d).rotateX(-Math.PI/2)
 const uv=geo.attributes.uv
 for(let i=0;i<4;i++)uv.setXY(i,uv.getX(i)*w/3.6,uv.getY(i)*d/3.6)
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,map:coastMap('concrete_pavers_02')}))
 m.receiveShadow=true;m.position.set(x,y,z);group.add(m)
}
export function railPlaza({box,group,tree,pole,rand}){
 // Join the plaza to the diagonal platform approach without paving over the rails.
 const outline=new T.Shape([[-349,116],[-320,112],[-308,134],[-314,146],[-323,145],[-336,151],[-343,143],[-349,137]].map(([x,z])=>new T.Vector2(x,-z)))
 const square=new T.ShapeGeometry(outline).rotateX(-Math.PI/2)
 const pos=square.attributes.position
 for(let i=0;i<pos.count;i++)square.attributes.uv.setXY(i,pos.getX(i)/3.6,pos.getZ(i)/3.6)
 const plaza=new T.Mesh(square,new T.MeshStandardMaterial({map:coastMap('concrete_pavers_02'),color:0xd09778}))
 plaza.position.y=.098;plaza.receiveShadow=true;group.add(plaza)
 // Both facades face the open plaza. Rotate their counters and signs with the roofs.
 for(const wing of [office,toilets]){
  const {x,z,r,length}=wing,c=Math.cos(r),s=Math.sin(r)
  function part(u,y,v,...args){
   box(x+c*u+s*v,y,z-s*u+c*v,...args,r)
  }
  function label(text,v,y,w,h,ink='#241f1c',bg='#eedecd',u=-3.56){
   lettering(group,text,x+c*u+s*v,y,z-s*u+c*v,w,h,r-Math.PI/2,ink,bg)
  }
  part(0,1.57,0,6.5,3.17,length,0x53261d)
  for(let i=0;i<length/.112;i++)part(-3.31,1.62,-length/2+i*.112,.14,3.13,.077,i%4?red:0xbe603c)
  for(const side of [-1,1])for(let i=0;i<56;i++)
   part(-3.23+i*.116,1.58,side*length/2,.082,3.18,.12,i%3?red:oak)
  part(-.95,3.23,0,8.8,.14,length+.35,0x733625)
  for(const v of [-length/2,0,length/2]){
   for(let i=-1;i<=1;i++)part(-5.22,1.7,v+i*.1,.21,3.38,.08,red)
   part(-4.2,3.35,v,2.35,.09,.1,cream)
  }
  part(-5.31,3.36,0,.11,.11,length+.6,cream)
  if(wing===toilets){
   for(const v of [-3,3]){
    part(-3.5,2.4,v,.12,.5,3.6,0xa0b8b9)
    for(let i=0;i<29;i++)part(-4.7,1.38,v+(i-14)*.108,.13,2.7,.081,red)
    label(v<0?'여자':'남자',v,1.8,1.36,.47,v<0?'#b42332':'#197ebe','#ffede0',-4.79)
   }
   continue
  }
  for(const [v,w] of [[-5.38,1.35],[-3.17,2.56],[.06,2.79],[3.68,3.92]]){
   part(-3.42,1.7,v,.08,1.38,w,cream)
   part(-3.48,1.7,v,.055,1.26,w-.1,0x283133)
   part(-3.54,1.67,v,.06,.05,w,0x8a8b82)
  }
  part(-3.48,1.19,-5.38,.09,2.23,1.21,0x273331)
  part(-3.6,1.17,-5.83,.07,.62,.04,cream)
  part(-3.46,.58,1.06,.18,1.08,9.45,0xe6e1d9)
  part(-3.67,1.17,1.06,.58,.09,9.58,0x483831)
  label('매점',-5.38,2.66,1.15,.45)
  label('SNACK',-3.12,2.7,2.48,.54)
  label('매표소',4.92,2.72,1.55,.47)
  label('TICKET',4.15,.67,2.51,.56,'#202326',null,-3.59)
  label('운행시간  ·  이용 안내',2.88,1.87,2.33,.62,'#344d75','#f5eee5')
  label('현장 발권',4.96,1.87,1.54,.62,'#b4362d','#f5eee5')
 }
 const [gx,gz]=shelter
 for(const a of [-3,3])for(const b of [-2,2]){
  box(gx+a,1.51,gz+b,.26,2.98,.26,oak)
  box(gx+a,.29,gz+b,.42,.48,.42,0xb7ada0)
 }
 for(const side of [-1,1]){
  box(gx,2.85,gz+side*2,7.5,.26,.3,oak)
  for(let j=-16;j<=16;j++)box(gx+j*.24,3.52,gz+side*1.33,.25,.19,3.03,j%2?0x393e40:0x515657,0,0,undefined,side*.37)
  for(let j=0;j<5;j++)box(gx,.55,gz+side*(1.41+j*.127),5.9,.11,.12,oak)
  for(const a of [-2,2])box(gx+a,.31,gz+side*1.68,.16,.46,.59,iron)
 }
 box(gx,4.12,gz,8.1,.24,.32,iron)
 // Two spoked wheels on a circular stone plinth.
 const [wx,wz]=wheel
 box(wx,.17,wz,4.3,.26,4.3,0xccc7bb,0,0,new T.CylinderGeometry(.5,.5,1,48))
 const rim=new T.TorusGeometry(1,.058,8,48)
 for(const [x,y,r] of [[wx-.55,1.85,1.45],[wx+.85,3.21,.67]]){
  box(x,y,wz,r,r,r,cream,-.44,0,rim)
  for(let i=0;i<7;i++)box(x,y,wz,2*r,.048,.046,cream,-.44,i*Math.PI/7)
  box(x,y,wz,.27,.27,.35,iron,-.44)
 }
 box(wx,.47,wz,3.9,.12,.48,0x305994,-.44)
 for(let row=0;row<4;row++){
  const z=119+row*6
  box(-333,5.65,z,15,.025,.025,iron)
  for(let i=0;i<11;i++)box(-340+i*1.32,5.46,z,.52,.39,.026,[0xc03d37,cream,0x4285ad,0xf1b444][(i+row)%4],.33,.08,undefined,.28)
 }
 for(let i=0;i<65;i++)tree(-305+rand()*9,0,62+rand()*77,7+rand()*8)
 for(let i=0;i<23;i++)tree(-315+rand()*7,0,111+rand()*17,6+rand()*6)
}

export function platform({box,pole,tree,group,rand}){
 const white=0xe9e7db
 box(-6,.19,0,44,.46,1.96,0xbca587)
 for(const side of [-1,1])box(-6,.438,side*.79,44,.02,.17,0xdba737)
 for(let i=0;i<44;i++)box(i-27.5,.43,0,.024,.016,1.9,0x897e6a)
 // Painted service cabins beyond the platform on the seaward shoulder.
 for(let i=0;i<3;i++){
  const x=-37-i*6.35,paint=[0x8ed2da,0x409dcd,0xd7a341][i]
  box(x,1.56,8.94,6.16,2.65,2.53,paint)
  for(let j=0;j<38;j++)box(x-2.97+j*.16,1.56,7.65,.067,2.61,.09,paint)
  box(x,2.94,8.94,6.37,.11,2.76,cream)
  for(const side of [-1,1]){
   const z=8.94+side*1.36
   box(x-1.8,1.46,z,1.03,2.2,.12,cream)
   box(x+.94,1.83,z,1.54,1.1,.13,white)
   box(x+.94,1.83,z+side*.074,1.39,.98,.05,0x345465)
   for(let j=0;j<6;j++)box(x+.3+j*.25,1.83,z+side*.12,.03,.99,.03,white)
  }
 }
 // Waiting deck on the landward side, clear of both rails.
 for(let i=0;i<180;i++)box(15.88-i*.25,.093,-4.8,.241,.22,3.44,0x725847)
 for(let x=-28;x<=16;x+=4){
  box(x,2.98,-6.28,.23,5.87,.23,white,0,0,pole)
  box(x,3.59,-3.13,.14,.18,6.53,white)
  box(x,4.63,-3.22,.044,.045,6.48,white,0,0,undefined,.31)
  box(x,3.26,-5.99,.13,.78,.13,white,0,0,undefined,.65)
  for(let j=0;j<4;j++)box(x+1.95,.64,-5.91+j*.14,2.95,.09,.129,oak)
  for(const dx of [.93,3])box(x+dx,.41,-5.72,.1,.49,.61,iron)
  box(x+2,.214,-3.65,1.6,.023,.082,0xe1ac45)
 }
 for(let i=0;i<16;i++)box(-6,3.78+.26*Math.sin(i*Math.PI/15),-6.27+i*.412,45,.1,.43,white,0,0,undefined,-.128*Math.cos(i*Math.PI/15))
 for(const x of [-20,0,12]){
  box(x,3.17,-6.58,.25,.24,.55,iron,0,0,undefined,-.36)
  box(x,3,-6.84,.18,.16,.16,0x17191a)
 }
 lettering(group,'레일바이크 승강장',-5,3.83,-6.53,8.5,.84,Math.PI,'#283649','#f6f2e4')
 paving(group,-64,-8.08,160,3.08,.062,0xc6bba6)
 box(-64,.074,-9.74,160,.05,.69,0x465052)
 for(let i=0;i<800;i++)box(16-i*.2,.106,-9.74,.016,.014,.68,0xb2b8b7)
 for(let x=-144;x<16;x+=4){
  box(x,.077,-8.05,.16,.022,3,white)
  if(x>=-28)continue
  box(x,.21,-6.44,4,.45,.32,0x91826f)
  box(x,.5,-6.44,.41,.32,.41,0xb5a18a)
  tree(x,0,-4.66,7+rand()*4)
  if(x%12===0){
   box(x,1.94,-5.7,.17,3.9,.17,0xa88a66,0,0,pole)
   box(x,3.76,-6.24,.08,.08,1.18,iron)
   box(x,3.6,-6.76,.32,.44,.32,cream,0,0,pole)
   box(x,3.88,-6.76,.72,.23,.72,iron,0,0,new T.CylinderGeometry(.12,.5,1,16))
  }
 }
}

// The wall and rail are generated from the same lines used by walking and the map.
export function lowerPromenade({box,tree,rand,group,pole}){
 const stone=new T.DodecahedronGeometry(1),steel=0x969da0
 for(let i=0;i<48;i++){
  const y=(i+1)*stepRise,z=88-(i+.5)*stepDepth
  box(-166,y-.12,z,3.2,.24,stepDepth-.006,i%3?0x814c33:0x74432e)
  box(-166,y+.006,z+.14,3.1,.012,.037,0xe7a833)
  for(const x of [-167.52,-164.48]){
   if(i%4===0){
    box(x,y+.38,z,.145,1.42,.145,oak)
    box(x,y+1.12,z,.17,.1,.17,iron)
   }
   for(const h of [.51,1.02])box(x,y+h,z,.12,.1,Math.hypot(stepDepth,stepRise)+.02,oak,0,0,undefined,Math.atan2(stepRise,stepDepth))
  }
 }
 box(-163.78,1.12,88,.14,2.3,.14,iron)
 lettering(group,'영종진 공원 ↑',-163.78,1.88,88.09,1.47,.48,0,'#ffffff','#953628')
 for(let i=0;i<42;i++){
  const x=-166+(i%2?1:-1)*(2.2+rand()*3),z=71+rand()*16
  tree(x,Math.max(0,jinHill(x,z))-.4,z,1.4+rand()*2.1)
 }
 function segments(line,side,build){
  for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],[a,b]=line[i],d=Math.hypot(a-x,b-z),yaw=Math.atan2(z-b,a-x)
   const n=Math.ceil(d/2.45),len=d/n
   for(let j=0;j<n;j++){
    const u=x+(a-x)*(j+.5)/n+Math.sin(yaw)*side,v=z+(b-z)*(j+.5)/n+Math.cos(yaw)*side
    const y=Math.max(0,jinHill(u,v))
    function put(dx,h,dz,w,height,depth,color,mesh,rx=0){
     box(u+dx*Math.cos(yaw)+dz*Math.sin(yaw),y+h,v-dx*Math.sin(yaw)+dz*Math.cos(yaw),w,height,depth,color,yaw,0,mesh,rx)
    }
    build(put,len,i,j,u,v,y,yaw)
   }
  }
 }
 segments(museumWall,0,(put,len,i,j,x,z,y,r)=>{
  put(0,.48,0,len+.04,1.22,.49,0x968573)
  for(let k=0;k<4;k++)for(let q=0;q<3;q++)
   put((q-1)*len/3,.16+k*.27,.24,len/3-.016,.258,.09,[0xb09d81,0xa7977e,0xc1ae92][(q+j+k)%3])
  put(0,1.13,0,len+.035,.14,.62,0xc3b090)
  put(0,2,0,.076,1.86,.076,0x466154)
  put(0,2.97,-.12,.074,.49,.074,0x466154,undefined,-.55)
  for(let k=0;k<9;k++)put(0,1.25+k*.21,0,len+.05,.016,.02,0x526654)
  for(let k=0;k<10;k++)put((k-5)*len/10,2,0,.014,1.6,.018,0x526654)
  if(i>=3){
   const a=x-4*Math.sin(r),b=z-4*Math.cos(r)
   tree(a,Math.max(0,jinHill(a,b))-.24,b,6+rand()*7)
  }
 })
 // Timber shore walk east of the amphitheatre steps.
 segments(jinCoast.slice(12,16),0,(put,len,i,j)=>{
  const n=Math.ceil(len/.18)
  for(let k=0;k<n;k++)put((k+.5)*len/n-len/2,.075,0,len/n-.006,.12,3.34,[0x986e50,0x885f43,0x936849][(k+j)%3])
  for(const side of [-1,1]){
   const edge=side*1.57
   put(0,-.06,edge,len+.03,.24,.19,0x5b4435)
   for(const h of [.36,.77,1.18])put(0,h,edge,len+.06,.095,.11,0x70472f)
   for(const t of [-.5,0]){
    put(t*len,.56,edge,.135,1.38,.135,oak)
    put(t*len,1.27,edge,.17,.09,.17,iron)
   }
  }
  if(i===1&&j<1||i===3&&j===3){
   put(0,2.9,2.45,.24,6.5,.24,0x9a8367,pole)
   for(const h of [4.4,5.5])put(0,h,2.45,.29,.13,.29,iron,pole)
  }
  for(let k=0;k<9;k++)put((k%3-1)*len/3,-.26-.24*Math.floor(k/3),2.1+.67*Math.floor(k/3),.52,.47,.68,[0x958572,0x796d5e,0xb2a088][(k+j)%3],stone)
 })
 segments(seawardRail,0,(put,len,i,j,x,z,y,r)=>{
  put(0,.17,0,len+.04,.28,.35,0xc2b49b)
  for(let k=0;k<5;k++){
   const t=k/4
   put(0,.36+t*.94,.15*Math.sin(t*Math.PI),.094,.26,.079,steel,undefined,.46*Math.cos(t*Math.PI))
   put(0,.38+t*.94,.15*Math.sin(t*Math.PI),len+.035,k===4?.085:.019,k===4?.085:.019,steel)
  }
  put(0,1.3,0,.125,.16,.16,steel)
  for(let q=0;q<4;q++)for(let k=0;k<4;k++)
   put((q-1.5)*len/4,-.16-k*.28+rand()*.09,.74+k*.79,.42+rand()*.34,.4,.65,[0x82796a,0x998b78,0x6f6a61][q%3],stone)
  if(i<8)for(let k=0;k<24;k++){
   const a=x+rand()*2-1,b=z+3+rand()*18
   const edge=a< -294?168:a< -248?168+(a+294)*9/46:a< -219?177-(a+248)*20/29:157-(a+219)*41/19
   if(b<edge+2)box(a,-.49-Math.max(0,b-edge)*.54,b,.6+rand()*.54,.38+rand()*.35,.92,rand()>.5?0x978673:0x756e63,k,.46,stone)
  }
  if(!j&&i%3===1)lettering(group,'해안 산책로  ·  안전 주의',x+.25,.87+y,z-.21,2,.61,r+Math.PI,'#f5e8c8','#493d34')
 })
}

export function entranceTruss({box,group,pole,rand}){
 const metal=0x878987
 box(0,.08,0,12.5,.24,2.72,0xbcb3a0)
 box(0,.21,0,12.24,.08,2.49,0x6e773e)
 for(const y of [2.53,3.14])box(0,y,0,11.9,.14,.82,metal)
 for(const side of [-1,1]){
  for(let i=0;i<28;i++)box(-5.67+i*.42,2.83,side*.36,.76,.083,.082,metal,0,i%2?.97:-.97)
  for(const x of [-5.1,0,5.1]){
   box(x,1.39,side*.54,.14,2.46,.14,metal,0,0,undefined,side*.17)
   box(x,2.06,side*.42,.12,1.32,.12,metal,0,.52)
  }
  const r=side>0?0:Math.PI
  lettering(group,'Rail Bike',-side*2.55,3.68,side*.41,6.4,1.45,r,'#bd1125',null,'italic bold 174px Georgia')
  lettering(group,'레일바이크',side*3.25,3.46,side*.41,3.74,.84,r,'#243e68')
 }
 for(let i=0;i<30;i++)box(-5.8+i*.4,3.27,0,.13,.12,1.08,0x544e45)
 const bush=new T.IcosahedronGeometry(1,1)
 for(let i=0;i<65;i++)box(rand()*11.8,.43,rand()*1.9-.95,.4,.22+rand()*.23,.38,i%2?0x526c2b:0x738433,i,0,bush)
}
