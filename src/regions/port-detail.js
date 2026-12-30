import {finish} from '../environment/finishes.js'
import {marketGates} from './port-layout.js'
import * as T from 'three'
import {cityNight} from '../environment/city-lights.js'
import {createTrees} from '../nature/trees.js'
import {avatar} from '../player/avatar.js'

export function glazing(sheet){
 const glass=new T.MeshStandardMaterial({map:sheet,roughness:.21,metalness:0})
 glass.onBeforeCompile=s=>{
  s.uniforms.night=cityNight
  s.fragmentShader='uniform float night;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec3 pos=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
   vec2 bay=floor(vec2(pos.x+pos.z,pos.y)/vec2(3.2,3.55));
   float pane=fract(sin(dot(bay,vec2(41.38,23.12)))*624.45);
   float mask=smoothstep(.005,.07,diffuseColor.b-diffuseColor.r);
   diffuseColor.rgb*=mix(vec3(1.),vec3(.58,.74,.83)*(.78+.4*pane),mask);
   float lamp=step(.43,fract(sin(dot(bay,vec2(7.51,3.36)))*521.73));
   totalEmissiveRadiance+=night*(.05+lamp*1.7)*diffuseColor.rgb*vec3(1.6,1.,.55);
  `)
 }
 return glass
}

export function portSurface(){
 const mat=new T.MeshStandardMaterial({roughness:1,...finish('alloy',.22)})
 const stone=new T.TextureLoader().load('assets/textures/coast/concrete_floor_02.webp')
 stone.wrapS=stone.wrapT=T.RepeatWrapping
 mat.onBeforeCompile=s=>{
  s.uniforms.stone={value:stone}
  s.vertexShader='attribute float isSteel; varying float steelMask; varying vec3 localPoint;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   steelMask=isSteel;
   vec3 sizeM=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
   vec2 span=abs(normal.x)>.5?sizeM.zy:abs(normal.y)>.5?sizeM.xz:sizeM.xy;
   vNormalMapUv=uv*span;
   vRoughnessMapUv=vNormalMapUv;
   localPoint=(instanceMatrix*vec4(position,1.)).xyz;
  `)
  s.fragmentShader='uniform sampler2D stone; varying float steelMask; varying vec3 localPoint;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   vec2 stoneUV=vec2(localPoint.x+localPoint.z,localPoint.y)*.32;
   float textureTone=texture2D(stone,stoneUV).r;
   float wall=(1.-abs((vec4(normalize(vNormal),0.)*viewMatrix).y))*smoothstep(.25,1.,localPoint.y);
   wall*=1.-steelMask;
   wall*=1.-smoothstep(.06,.25,max(diffuseColor.r,diffuseColor.b)-diffuseColor.g);
   diffuseColor.rgb*=1.+wall*(textureTone-.55)*.65;
   roughnessFactor=mix(.68+.24*roughnessFactor,.63*roughnessFactor,steelMask);
   roughnessFactor+=wall*(textureTone-.5)*.22;
   float grain=fract(dot(fract(floor(localPoint*24.)*.1031),vec3(37.,91.,57.)));
   float closeUp=1.-smoothstep(8.,34.,length(vViewPosition));
   diffuseColor.rgb*=mix(.6,1.,smoothstep(0.,.48,localPoint.y))*(1.+.14*closeUp*(grain-.5));
   roughnessFactor=clamp(roughnessFactor+.12*closeUp*(grain-.5),.2,1.);
  `).replace('#include <metalnessmap_fragment>',`
   #include <metalnessmap_fragment>
   metalnessFactor=.94*steelMask;
  `)
 }
 return mat
}

// The lane at x=41 only leaves the north kerb.
export const kerbs=s=>[[-54,-5,7.89],...(s>0?[[6,67,7.89]]:[[6,35,7.89],[47,67,7.89]]),[81,140,6.22]]
export function pavement(group,box,trees){
 const pavers=new T.TextureLoader().load('assets/textures/coast/concrete_pavers_02.webp')
 pavers.wrapS=pavers.wrapT=T.RepeatWrapping
 pavers.colorSpace=T.SRGBColorSpace
 pavers.anisotropy=8
 const paving=new T.MeshStandardMaterial({map:pavers,bumpMap:pavers,bumpScale:.016,roughness:.92})
 for(const s of [-1,1])for(const [a,b,w] of kerbs(s)){
  const g=new T.PlaneGeometry(b-a,3.5)
  const uv=g.attributes.uv
  for(let i=0;i<4;i++)uv.setX(i,uv.getX(i)*(b-a)/3.5)
  const slab=new T.Mesh(g,paving)
  slab.rotation.x=-Math.PI/2
  slab.position.set((a+b)/2,.036,s*(w+1.87))
  slab.receiveShadow=true
  group.add(slab)
  for(let x=a+1;x<b;x+=1.5)box(x,.135,s*w,.016,.004,.25,0x515252)
  for(let x=a+2;x<b;x+=8){
   box(x,.023,s*(w-.36),.85,.018,.43,0x494b48)
   for(let j=-4;j<=4;j++)box(x+j*.085,.035,s*(w-.36),.034,.012,.39,0x828179)
  }
  for(let j=-1;j<=1;j++)box((a+b)/2,.081,s*(w+1.31)+j*.078,b-a,.012,.031,0xf4c251)
 }
 createTrees()(group,trees.map(([x,z],i)=>({x,z,y:.04,h:4.4+i%4*.46,seed:(i*.618)%1,kind:'street',scale:.72})),0)
 for(const [x,z] of trees){
  box(x,.062,z,1.15,.04,1.15,0x504339)
  for(const d of [-.56,.56]){
   box(x+d,.1,z,.07,.11,1.2,0x898785)
   box(x,.1,z+d,1.1,.11,.07,0x898785)
  }
 }
}

// Short pavement routes stay clear of traffic and storefront entrances.
export function visitors(group){
 const routes=[[9,31,10.1],[17,28,-10.6],[85,103,8.52],[119,151,7.31],[144,156,-10],[129,150,-16]]
 const actors=[]
 let active=false
 const position=new T.Vector3()
 return (time,dt,distance)=>{
  if(distance>=320&&!active)return
  active=distance<320
  routes.forEach(([a,b,z],i)=>{
   const show=active
   if(!show&&!actors[i])return
   const actor=actors[i]??=avatar(group,i)
   const span=b-a,d=(time*(.82+i*.08)+i*9)%(2*span+4)
   const back=d>span+2
   const u=back?d-span-2:d
   const x=back?Math.max(a,b-u):Math.min(b,a+u)
   actor(position.set(x,.052,z),back?Math.PI:0,u<span?1.15:0,'walk',dt,show)
  })
 }
}

export function storefrontDetails(box,sign){
 for(const x of [89,95,102,128.9]){
  for(let i=0;i<3;i++){
   const y=.17+i*.33
   box(x,y,9.31,.91,.31,.69,i===1?0x35677d:0xe0ddd1)
   box(x,y+.1,8.96,.37,.07,.015,0x585858)
   box(x,y+.14,9.31,.95,.035,.73,0xbabcb8)
  }
 }
 for(const [x,z] of [[18,-10],[30,-10],[51,10],[92,8],[128,7]]){
  box(x,.52,z,.6,.97,.38,0x654737)
  sign(z<0?'COFFEE':'오늘의 메뉴',x,.64,z-Math.sign(z)*.21,.56,.28,'#23363a','#ffdda1',z<0?0:Math.PI)
 }
}

// Eunhasu-ro street coordinates. Gate 3 is on the left when facing the market.
export function market(put,label,glass){
 // The facade is on the ferry approach. Its original drawing datum is z=10.
 const box=(x,y,z,w,h,d,c)=>put(x,z-2,y,w,h,d,c)
 const sign=(text,x,y,z,w,h,bg,fg='#fff')=>label(x,z-2,y,text,w,h,bg,fg)
 const windowRow=(x,y,z,w,h,rot,row,n)=>glass(x,z-2,y,w,h,rot,row,n)
 const steel=0x20272d,trim=0xc3c7c4
 box(66.5,.025,13.4,16.8,.08,7.3,0xada79c)
 windowRow(66.5,1.95,16.96,16.7,3.8,undefined,1,2)
 for(let i=0;i<14;i++){
  const x=74.3-1.2*i
  box(x,4.08,9.76,1.164,1.54,.38,trim)
  box(x-.59,5.47,9.62,.055,4.4,.12,steel)
  if(i>=3&&i<=10){
   box(x,1.64,9.93,1.18,3.3,.09,0x273847)
   box(x-.59,1.64,9.58,.06,3.32,.12,steel)
  }
 }
 for(const [i,letter] of [...'구읍뱃터어시장'].entries()){
  sign(letter,70.1-i*1.2,4.1,9.53,1.06,1.24,'#c3c7c4',i<4?'#17504d':'#273e73')
 }
 windowRow(66.5,1.68,9.79,9.5,3.26,undefined,1)
 for(const y of [.13,1.11,2.52,3.31,5.5])box(66.5,y,9.59,9.6,.065,.09,steel)
 for(const [x,num] of [[marketGates[0],3],[marketGates[1],4]]){
  for(const d of [-1,1]){
   box(x+d*1.58,1.65,9.44,.48,3.3,1.06,steel)
   box(x+d*1.34,1.28,9.02,.05,2.5,.08,trim)
   box(x+d*1.52,1.71,13.55,.14,3.42,7.1,0xefe9db)
   for(let j=0;j<3;j++){
    const z=11+j*2
    box(x+d*1.12,.51,z,.69,.95,1.92,0xf5b32b)
    box(x+d*1.12,1.16,z,.66,.39,1.87,0x528b8c)
    box(x+d*1.12,1.4,z,.7,.09,1.94,trim)
    for(const off of [-.92,0,.92])box(x+d*.774,1.11,z+off,.042,.55,.038,trim)
    box(x+d*.78,.45,z,.075,.06,1.95,steel)
    box(x+d*.8,2.6,z,.11,.53,1.79,j%2?0x164180:0xb84029)
    for(let k=-2;k<=2;k++)box(x+d*.72,2.6,z+.32*k,.045,.25,.17,0xffe2b4)
   }
  }
  box(x,3.15,9.41,3.64,.73,1.05,steel)
  sign('어 시 장',x,3.17,8.86,3.45,.64,'#24262b')
  sign('GATE  '+num,x,2.59,9.11,2.7,.49,'#f5b329','#331811')
  sign(num===3?'진로수산':'활어 직판장',x,1.98,16.79,2.74,.64,'#ffc443','#421b20')
  for(let j=0;j<4;j++)box(x,3.21,10.7+j*1.6,2.36,.09,.18,0xfff7df)
 }
 for(const x of [63.8,65]){
  sign(x<64.9?'계절메뉴':'믿음수산',x,2.91,9.42,1.13,.44,'#233a5d','#ffe09a')
  sign('활어회   ·   대게',x,2.25,9.43,1.12,.65,'#fcf1ce','#af3331')
  for(let j=0;j<(x<64.9?1:2);j++){
   const y=.4+j*.71
   box(x,y,9.19,1.04,.69,.54,0xc9c8bf)
   for(let k=-4;k<=4;k++)box(x+.14+k*.055,y,8.91,.032,.55-.012*k*k,.028,0x434a50)
  }
 }
}
