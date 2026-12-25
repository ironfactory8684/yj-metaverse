import {masianHabitat} from '../ocean/habitat.js'
import {registerFlats} from '../ocean/flats.js'
import {shoreMaterial} from '../ocean/shore-material.js'
import * as T from '../../node_modules/three/build/three.module.js'

// Cross sections run from the mapped waterline to the back of the sand.
const wangsan=[
 [-11845,3576,-11845,3568],[-11777,3594,-11762,3569],
 [-11706,3638,-11680,3598],[-11653,3694,-11620,3643],
 [-11603,3768,-11551,3720],[-11573,3830,-11505,3799],
 [-11516,4053,-11455,4040],[-11504,4177,-11496,4176]
]
const masian=[
 [-7562,6218,-7534,6204],[-7399,6480,-7337,6450],
 [-7344,6593,-7292,6569],[-7232,6850,-7198,6833]
]
export function foreshore(group,flat,random,coast=flat?masian:wangsan,reach=0){
 const pos=[],colors=[],uv=[],idx=[]
 const bands=flat?[
  [-1,-1.8,0x6d726a],[-.94,-1.52,0x87938b],[-.84,-1.43,0x706d60],
  [-.51,-1.08,0x887b67],[-.23,-.65,0x94836e],[0,-.18,0xb59d82],
  [.29,-.14,0xd0b893],[1,-.1,0xd9c19d]
 ]:[[-1,-1.8,0x908570],[-.8,-1.54,0xfaf4e9],[-.76,-1.48,0xb7a28b],
  [0,-.18,0xc6a987],[.24,-.14,0xe4ceac],[1,-.1,0xe9d1ac]]
 // Keep the three landward bands intact for the retreat interpolation.
 if(flat){
  for(let i=bands.length-4;i>=0;i--){
   const [f,y,c]=bands[i],[end,h,d]=bands[i+1]
   const steps=Math.ceil((end-f)*(reach||150)/4)
   for(let k=1;k<steps;k++){
    const t=k/steps
    bands.splice(i+k,0,[f+(end-f)*t,y+(h-y)*t,new T.Color(c).lerp(new T.Color(d),t)])
   }
  }
 }
 const n=bands.length
 for(let j=1;j<coast.length;j++){
  const prev=coast[j-1],next=coast[j]
  const count=Math.ceil(Math.hypot(next[0]-prev[0],next[1]-prev[1])/3)
  for(let k=j===1?0:1;k<=count;k++){
   const [x,z,u,v]=prev.map((p,i)=>p+(next[i]-p)*k/count)
   const width=Math.hypot(u-x,v-z)
   const taper=Math.min(1,(j-1+k/count)*1.5,(coast.length-j-k/count)*1.5)
   const tide=reach?Math.max(2,taper*(reach+Math.sin(z*.071)*reach*.08+Math.sin(x*.7))):flat?Math.min(1,(z-6217)/120,(6851-z)/105)*(148+11*Math.sin(z*.052)):12+Math.sin(z*.25)
   for(const [f,y,c] of bands){
    const t=f<0?f*tide/width:f
    const X=x+(u-x)*t,Z=z+(v-z)*t,i=pos.length/3
    // Match the broad channel direction in shore-material.js.
    let bed=y+(reach&&f>=0?.07:0)
    if(flat&&f<0){
     const a=.893*X+.45*Z,b=-.45*X+.893*Z
     const cut=b+4.6*Math.sin(a*.095+b*.042)
     const groove=Math.cos(cut*2*Math.PI/29)
     bed+=Math.min(1,-f*9,(1+f)*14)*(.036*Math.sin(a*.49+b*.31)-.125*Math.max(0,-groove)**3)
    }
    pos.push(X,bed,Z);uv.push(X/9,Z/9)
    // Subdivision must not advance the seeded beach decoration stream.
    colors.push(...new T.Color(c).multiplyScalar(typeof c==='number'?.94+.09*random():.985).toArray())
    if(i>=n&&i%n)idx.push(i-n-1,i-1,i,i-n-1,i,i-n)
   }
  }
 }
 if(flat)registerFlats(pos,idx,n,reach?'hana':'masian')
 const g=new T.BufferGeometry()
 g.setIndex(idx)
 for(const [key,values,size] of [['position',pos,3],['color',colors,3],['uv',uv,2]])
  g.setAttribute(key,new T.Float32BufferAttribute(values,size))
 g.computeVertexNormals()
 const pixels=new Uint8Array(256*256*4)
 for(let i=0;i<pixels.length;i+=4){
  pixels.fill(182+random()*73,i,i+3);pixels[i+3]=255
 }
 const tex=new T.DataTexture(pixels,256,256)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.needsUpdate=true
 const mat=shoreMaterial({flat,map:tex})
 const sand=new T.Mesh(g,mat)
 sand.receiveShadow=true
 group.add(sand)
}

export const wangsanViews=[null,[-11458,1.8,3780,2.76,0,'해변 진입로'],[-11565,2.2,3838,1.23,0,'해송 산책길'],[-11736,74,3970,-.69,-.31,'왕산해수욕장']]
export const masianViews=[null,[-7292,2,6474,1.25,0,'마시란로'],[-7330,8,6584,2.6,-.13,'갯벌'],[-7520,80,6730,-.57,-.3,'마시안해변'],masianHabitat]
export function facilities({put,pine,sign,shops,round,random},flat){
 const dark=0x38404a,cream=0xe9e4d6,steel=0x747879
 // Local +x faces the shop windows. Keep the same oriented footprint for walking.
 function cafe(x,z,b,floors,label,color){
  const c=Math.cos(b),s=Math.sin(b)
  shops.push({x,z,c,s,w:7.7,d:10.6})
  const box=(u,y,v,w,h,d,col)=>put(x+u*c+v*s,y,z-u*s+v*c,w,h,d,col,-b)
  const h=floors*3.7
  box(0,h*.5-.2,0,14,h+.4,20,color)
  for(let j=0;j<floors;j++){
   const y=j*3.7+1.62
   box(-7.04,y,0,.13,3,19.4,0x324d63)
   if(label==='OCEAN   STAY'){
    box(-7.69,y+1.71,0,1.48,.35,20.4,0xa69e91)
    if(j>0)for(let k=-10;k<=10;k+=4)box(-7.64,y,k,1.32,3.64,.18,0x95897d)
    if(j>1){
     box(-8.19,y-.62,0,.065,.075,20,0x252732)
     for(let k=-10;k<=10;k+=.28)box(-8.18,y-1.12,k,.036,.98,.034,0x343036)
    }
    for(const k of [-8,-4,0,4,8]){
     box(-7.12,y,k,.08,2.68,3.65,(k/4+j)%3?0xffcf84:0x475469)
     if(j!==1)box(-7.32,y-1.18,k,.8,.14,3.8,dark)
     if(j>1)box(-7.73,y-1.45,k,1.05,.16,3.9,0x847d76)
    }
   }
   for(let k=-9;k<=9;k+=2)box(-7.16,y,k,.15,3,.1,cream)
   box(-7.25,y+1.62,0,.63,.2,20,cream)
   for(let k=-5;k<6;k+=3)box(k,y,-10.06,2.6,1.85,.1,0x364b60)
  }
  box(0,h,0,14.7,.38,20.6,cream)
  box(-7.8,3.07,0,1.7,.19,18,dark)
  box(-7.18,3.9,0,.5,1.36,10,dark)
  const front=label==='OCEAN   STAY'?7.94:7.46
  const noodles=label.includes('해물칼국수'),bakery=label.includes('제빵소')
  sign(x-front*c,3.9,z+front*s,noodles?11:bakery?10:8,noodles?1.72:1.25,b-Math.PI/2,label,noodles?'#ffe365':bakery?'#fffef4':'#263442',noodles?'#be2516':bakery?'#153b65':'white')
  if(noodles||bakery){
   const board=(u,v,y,w,h,name,bg,fg)=>sign(x-u*c+v*s,y,z+u*s+v*c,w,h,b-Math.PI/2,name,bg,fg)
   board(9.14,0,2.58,12,.52,bakery?'C O F F E E     •     B A K E R Y     •     O C E A N   V I E W':'왕새우  ·  바지락  ·  홍합      |      손칼국수     보리밥     해물파전',bakery?'#154574':'#163453','white')
   for(const v of [-5.8,5.8]){
    box(-9.25,1.03,v,.26,1.98,2.3,0x2c3237)
    const rows=bakery?['오늘 구운 빵','크루아상','바다 라테']:['인기 메뉴','해물칼국수','해물파전']
    rows.forEach((name,j)=>board(9.41,v,1.65-j*.55,2.1,.42,name,j===0?'#bb3224':'#282c2c','white'))
    if(noodles)for(const k of [-1,1]){
     box(-10.6,.39,v+k,.56,.12,.56,0x196abe)
     for(const l of [-.21,.21])box(-10.6,.18,v+k+l,.47,.38,.07,0x1959a0)
    }
   }
   if(bakery)for(let j=-2;j<=2;j++){
    box(-7.86,6.64,3.56*j,1.54,.28,3.38,0x176bb4)
    box(-7.67,5.42,3.56*j-1.7,1,2.45,.19,cream)
   }
  }
 }
 function poles(x,z,a,count){
  const c=Math.cos(a),s=Math.sin(a)
  for(let i=0;i<count;i++){
   put(x,5.2,z,.26,11,.26,steel)
   put(x,10,z,2.4,.12,.14,dark,a+Math.PI/2)
   if(i<count-1)for(const v of [-1,0,1])
    put(x+14*c-v*s,10.17,z+14*s+v*c,28,.046,.046,dark,a)
   x+=28*c;z+=28*s
  }
 }
 function hill(x,z,w,d,h){
  put(x,-2,z,w,h,d,0x526a42,0,round)
  for(let i=0;i<190;i++){
   const a=random()*6.28,r=Math.sqrt(random())
   put(x+r*w*Math.cos(a),h*Math.sqrt(1-r*r)-2,z+r*d*Math.sin(a),6,3+random()*4,6,i%2?0x49613a:0x607440,0,round)
  }
 }
 function fence(x,z,a,count){
  for(let i=0;i<=count;i++){
   put(x,.43,z,.1,1.25,.1,steel)
   if(i<count)for(const y of [.37,.7,1])
    put(x+Math.cos(a),y,z+Math.sin(a),2,.056,.056,cream,a)
   x+=2*Math.cos(a);z+=2*Math.sin(a)
  }
 }
 if(!flat){
  hill(-11415,4245,65,85,35)
  hill(-11940,3642,52,40,21)
  for(let i=0;i<4;i++){
   const x=-11479-i*3,z=3778+i*1.2
   put(x,1.72,z,.085,3.5,.085,steel)
   put(x,2.75,z,1,.8,1,cream,0,round)
   put(x,.64,z,1.5,.16,1.5,0x926943)
  }
  fence(-11461,3776,2.76,17)
  for(let i=0;i<160;i++){
   const t=random()*50
   put(-11455-t,0,3786+t*.4+random()*10,.65,.24+random()*.5,.62,i%2?0x949446:0x808538,0,round)
  }
  for(let i=0;i<4;i++){
   const z=3830+i*59,x=-11519+i*15
   put(x,5.8,z,.18,12,.18,steel)
   put(x,11.8,z,.3,.24,3,dark)
   for(const k of [-1,0,1])put(x,12.1,z+k,.5,.5,.68,cream)
  }
  for(let i=0;i<4;i++){
   const x=-11503-i*16,z=3746-i*14
   cafe(x,z,.72,1+i%3,['횟집','CAFE','바지락 칼국수'][i%3],i%2?cream:dark)
  }

  put(-11485,-.1,3791,119,.13,7,0xd7c09d,2.76)
  poles(-11439,3777,2.76,4)
  cafe(-11479,3769,1.19,2,'바다 카페',dark)
  cafe(-11445,3792,-1.95,2,'조개구이',cream)
  for(let i=0;i<24;i++){
   const z=3820+i*9
   pine(-11510+i*2.17+random()*3,z,5+random()*2)
  }
  return
 }
 hill(-7105,6630,80,125,40)
 hill(-7220,6070,52,53,21)
 fence(-7269,6566,1.24,28)
 for(let i=0;i<25;i++){
  const z=6570+i*10,x=-7276+i*3.8
  if(i<11||i>14)pine(x+random()*3,z,4+random()*3)
 }
 poles(-7291,6500,1.245,10)
 cafe(-7314,6487,-2.83,2,'마시안  바다제빵소',0xf4f2ed)
 cafe(-7299,6534,-2.83,1,'바지락  해물칼국수',0xf5dec0)
 cafe(-7252,6518,.31,6,'OCEAN   STAY',0x91887c)
}
