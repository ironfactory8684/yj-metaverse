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
    pos.push(X,y+(reach&&f>=0?.07:0),Z);uv.push(X/9,Z/9)
    colors.push(...new T.Color(c).multiplyScalar(.94+.09*random()).toArray())
    if(i>=n&&i%n)idx.push(i-n-1,i-1,i,i-n-1,i,i-n)
   }
  }
 }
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
 const mat=new T.MeshLambertMaterial({map:tex,vertexColors:true,side:T.DoubleSide})
 if(flat)mat.onBeforeCompile=shader=>{
  shader.vertexShader='varying float elevation;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n elevation=position.y;')
  shader.fragmentShader='varying float elevation;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 p=(vMapUv-vec2(-811.,733.))*9.;
   float u=dot(p,vec2(.45,.893)),v=dot(p,vec2(-.893,.45));
   float bend=v+2.2*sin(u*.13)+.6*sin(u*.39+v*.18);
   float r=sin(bend*1.7)+.52*sin(bend*3.1+u*.34);
   float basin=sin(bend*.45+sin(u*.083)+.75*sin(v*.17+u*.073))
    +.46*cos(u*.24+v*.35)+.24*r+.29*sin(u*.19+v*.39)+.2*cos(v*.89-u*.35);
   float wet=smoothstep(${reach?'.17,.62':'.24,.67'},-elevation);
   float pool=smoothstep(.93,1.19,basin)*wet;
   float ripple=sin(bend*23.+2.*sin(u*1.62)+sin(v*3.2));
   diffuseColor.rgb*=1.+wet*(${reach?'.13*r+.085*ripple':'.15*r'});
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.31,.46,.52)+.04*r,pool);
  `)
 }
 const sand=new T.Mesh(g,mat)
 sand.receiveShadow=true
 group.add(sand)
}

export const wangsanViews=[null,[-11458,1.8,3780,2.76,0,'해변 진입로'],[-11565,2.2,3838,1.23,0,'해송 산책길'],[-11736,74,3970,-.69,-.31,'왕산해수욕장']]
export const masianViews=[null,[-7292,2,6474,1.25,0,'마시란로'],[-7330,8,6584,2.6,-.13,'갯벌'],[-7520,80,6730,-.57,-.3,'마시안해변']]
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
   for(let k=-9;k<=9;k+=2)box(-7.16,y,k,.15,3,.1,cream)
   box(-7.25,y+1.62,0,.63,.2,20,cream)
   for(let k=-5;k<6;k+=3)box(k,y,-10.06,2.6,1.85,.1,0x364b60)
  }
  box(0,h,0,14.7,.38,20.6,cream)
  box(-7.8,3.07,0,1.7,.19,18,dark)
  box(-7.18,3.9,0,.5,1.36,10,dark)
  sign(x-7.46*c,3.9,z+7.46*s,8,1.25,b-Math.PI/2,label,'#263442')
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
 cafe(-7314,6487,-2.83,2,'BAKERY   CAFE',dark)
 cafe(-7299,6534,-2.83,1,'해물 칼국수',0xa67960)
 cafe(-7252,6518,.31,2,'COFFEE',cream)
}
