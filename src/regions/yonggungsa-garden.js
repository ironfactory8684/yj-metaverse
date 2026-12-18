import * as T from '../../node_modules/three/build/three.module.js'

export function templeGarden({setTransform,group,box,ball,column,rod,block,shadow,rand,bark,taper,texture,sheet,zelkovas}){
 const iron=0x423c35,wood=0x702d22,granite=0xa49a87
 function lathe(x,y,z,profile,c){
  const g=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),36)
  const obj=new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:.82,side:T.DoubleSide}))
  obj.position.set(x,y,z);obj.castShadow=obj.receiveShadow=true;group.add(obj)
 }
 // Bronze bell and suspended striker under the open pavilion.
 lathe(2256,44,-722,[[0,2.81],[.41,2.76],[.61,2.5],[.73,1.15],[.84,.75],[.83,.68],[.75,.68],[.58,2.32],[0,2.42]],0x393b34)
 for(const [h,r] of [[.72,1.69],[.87,1.62],[1.01,1.56],[2.33,1.32],[2.48,1.28],[2.78,.52]])column(0x786445,2256,44+h,-722,r,.055)
 column(iron,2256,47.03,-722,.19,.59)
 rod(wood,[2256,45.24,-721.09],[2256,45.24,-719.04],.33)
 for(const z of [-720.86,-719.36])column(iron,2256,46.51,z,.034,2.59)
 for(const s of [-1,1])for(let i=0;i<5;i++)ball(0x786445,2256+s*.32,46.16-i*.069,-721.43,.1,.08,.11)
 // Two raised courts with dressed masonry, retaining blocks and stone stairs.
 block(2223.5,45.08,-749.5,29,2.26,17)
 for(let j=0;j<5;j++)for(let i=0;i<23;i++){
  const x=2209.67+i*1.25+(j%2)*.36
  if(Math.abs(x-2223.5)<2.35)continue
  block(x,44.22+.441*j,-740.98+rand()*.059,1.24,.43,.44+rand()*.2)
 }
 for(let j=0;j<14;j++)block(2223.5,44+.16*(j+.5),-738.55-j*.175,4.7,.16,4.9-j*.35)
 block(2249,44.6,-747.75,18.4,1.2,11.5)
 for(let j=0;j<3;j++)for(let i=0;i<16;i++)block(2240.96+i*1.07+(j%2)*.46,44.195+j*.395,-741.98,1.055,.384,.27)
 for(const s of [-1,1]){
  const x=2249+s*5.5
  for(let j=0;j<8;j++)block(x,44+.15*(j+.5),-740.6-j*.175,3.52,.15,2.8-j*.35)
  for(const dx of [-1.8,1.8])box(0xb8b6af,x+dx,44.68,-740.65,.18,.26,3.06,0,0,.406)
 }
 for(let i=0;i<5;i++)for(let j=0;j<38;j++)block(2203+2*j+i%2,44.24+i*.48,-759,1.97,.47,1.21)
 for(let i=0;i<27;i++)ball(0x536139,2207+i*1.36,46.16,-757,3.23,1+rand(),2.86)
 // White standing figure on the bank above the central stair.
 const x=2223.5,z=-755,c=0xe3e1d9
 const start=group.children.length,scale=11/(54.815-46.24)
 const pose=new T.Matrix4().makeTranslation(x,46.24,z).scale(new T.Vector3(scale,scale,scale)).multiply(new T.Matrix4().makeTranslation(-x,-46.24,-z))
 setTransform(pose)
 block(x,47.29,z,4,2.1,3.44);block(x,48.43,z,4.27,.23,3.69)
 column(c,x,48.7,z,2.74,.33)
 for(let j=0;j<18;j++)ball(c,x+1.18*Math.cos(j*.349),48.84,z+1.18*Math.sin(j*.349),.42,.39,.42)
 lathe(x,48.91,z,[[0,0],[1.01,.03],[.86,1.12],[.78,2.06],[.84,3.33],[.63,3.64],[.35,3.75],[.33,4],[0,4]],c)
 for(let j=-4;j<=4;j++)rod(0xd4d2cd,[x+j*.149,51.75,z+.76-j*j*.017],[x+j*.19,49.02,z+.96-j*j*.022],.093)
 for(let j=0;j<5;j++){
  const points=Array.from({length:17},(_,i)=>new T.Vector3(x+(i-8)*.089,51.15-j*.34+(i-8)**2*.009,z+.8+j*.03-(i-8)**2*.006))
  const drape=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),18,.054,6),new T.MeshLambertMaterial({color:c}))
  group.add(drape)
 }
 for(const s of [-1,1]){
  ball(c,x+s*.84,51.37,z+.08,.72,2.12,1.17)
  ball(c,x+s*.56,53.07,z+.02,.18,.53,.23)
  ball(0x9e9c96,x+s*.205,53.19,z+.54,.18,.042,.04)
  rod(c,[x+s*.86,51.21,z+.14],[x+s*.76,51.43-s*.51,z+.88],.51)
 }
 ball(c,x-.76,52.19,z+.92,.32,.62,.24)
 ball(c,x+.72,51.01,z+.98,.49,.22,.42)
 ball(c,x,53.11,z,1.18,1.45,1.15);ball(c,x,53.12,z+.55,.14,.24,.15)
 ball(0xb0a49a,x,52.89,z+.53,.23,.045,.05)
 ball(0x797d77,x,53.69,z,1.19,.61,1.15)
 column(0x92968c,x,54.07,z,.61,.48)
 box(0x677570,x,54.45,z,2.15,.14,1.83)
 column(0x898a7d,x,54.66,z,.36,.31)
 setTransform(null)
 for(const child of group.children.slice(start))child.applyMatrix4(pose)
 // Small gabled glass candle cases with bronze legs at the high plinth.
 for(const X of [2246.83,2251.17]){
  for(const i of [-1,1]){
   column(iron,X+i*1.07,44.49,-741.06,.076,.99)
   box(0x524c41,X,45.26,-741.06+i*.26,2.53,.08,.61,0,0,i*.43)
  }
  for(const y of [44.39,45.1])box(iron,X,y,-741.06,2.41,.085,.87)
  box(0x776854,X,44.77,-741.39,2.34,.69,.064)
  for(let i=0;i<14;i++){
   const a=X-1.04+i*.16,h=.19+rand()*.18
   column(0xf6e4bf,a,44.44+h/2,-741,.083,h)
   ball(0xffb445,a,44.48+h,-741,.045,.098,.045)
  }
  shadow(X,44.04,-741.06,3.13,1.87)
 }
 // Branching zelkova crowns with coarse bark, buttress roots and steel props.
 const leaves=new T.MeshLambertMaterial({map:texture(256,256,ctx=>{
  for(let j=0;j<2700;j++){
   const a=rand()*6.283,r=Math.sqrt(rand())*114
   ctx.fillStyle=['#435b20','#667632','#798938','#a6a34c','#4d6925'][j%5]
   ctx.beginPath();ctx.ellipse(128+r*Math.cos(a),128+r*Math.sin(a),3+rand()*6,2+rand()*2,rand()*3,0,7);ctx.fill()
  }
 }),side:T.DoubleSide,alphaTest:.53})
 function limb(a,b,w){
  const start=new T.Vector3(...a),end=new T.Vector3(...b)
  const mid=start.clone().lerp(end,.51).add(new T.Vector3(rand()-.5,rand()*.44-.28,rand()-.5))
  rod(0xf1dfc8,a,mid.toArray(),w,taper,bark)
  rod(0xd7cdbe,mid.toArray(),b,w*.81,taper,bark)
  if(w>.48)box(0xead8c1,mid.x,mid.y,mid.z,w*.83,w*.9,w*.83,0,0,0,newJoint,bark)
 }
 const newJoint=new T.SphereGeometry(.5,11,7)
 for(const [X,Z] of zelkovas){
  const side=X<2240?1:-1,base=[X,43.74,Z],joint=[X+side,47.7,Z-.51],fork=[X+side*2.04,50.23,Z-.91]
  for(let j=0;j<17;j++){
   const a=j*.37,dx=Math.cos(a),dz=Math.sin(a)
   limb([X+dx,44,Z+dz],[joint[0]+dx*.69,joint[1]+rand()*.6,joint[2]+dz*.69],.32+rand()*.31)
  }
  limb(base,joint,2.43);limb(joint,fork,1.62)
  for(let j=0;j<12;j++){
   const a=j*Math.PI/6
   limb([X+.5*Math.cos(a),44.64,Z+.5*Math.sin(a)],[X+2.62*Math.cos(a),43.96,Z+2.62*Math.sin(a)],.56)
  }
  for(let j=0;j<9;j++){
   const a=j*2.4,p=j%3?fork:joint
   const elbow=[p[0]+3.9*Math.cos(a),p[1]+2.11+rand()*1.8,p[2]+3.9*Math.sin(a)]
   limb(p,elbow,.64+rand()*.46)
   for(let k=-2;k<=2;k++){
    const b=a+k*.49,t=[elbow[0]+4.48*Math.cos(b),elbow[1]+1.21+rand()*3.18,elbow[2]+4.48*Math.sin(b)]
    limb(elbow,t,.27+rand()*.21)
    for(let q=0;q<5;q++){
     const u=t[0]+rand()*4-2,v=t[2]+rand()*4-2
     sheet(leaves,u,t[1]+rand()*2,v,3.7+rand()*2.4,2.91+rand()*1.7,rand()*Math.PI)
    }
   }
  }
  for(const s of [-1,1])rod(iron,[X+side*3.21,44,Z+s*1.29],fork,.13)
  shadow(X,44.058,Z,21,17)
  for(let j=0;j<21;j++){
   const a=j*.299
   column(wood,X+3.08*Math.cos(a),44.34,Z+3.08*Math.sin(a),.13,.68)
   rod(0x968768,[X+3.08*Math.cos(a),44.56,Z+3.08*Math.sin(a)],[X+3.08*Math.cos(a+.299),44.56,Z+3.08*Math.sin(a+.299)],.044)
  }
 }
 for(const [X,Z] of [[2216,-733],[2236,-736],[2265,-735],[2264,-709]]){
  block(X,44.16,Z,1.05,.31,1.05);column(granite,X,44.8,Z,.36,1.14)
  block(X,45.35,Z,.86,.17,.86);box(iron,X,45.73,Z,.61,.66,.61)
  box(0xdfce9f,X,45.73,Z+.32,.39,.43,.04)
  for(let j=0;j<4;j++)block(X,46.08+j*.093,Z,1.04-j*.18,.1,1.04-j*.18)
  ball(granite,X,46.56,Z,.31,.37,.31)
 }
}
