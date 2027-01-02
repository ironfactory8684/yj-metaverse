import * as T from 'three'
import {GLTFLoader} from '../../node_modules/three/examples/jsm/loaders/GLTFLoader.js'

// Heads, hair and clothes come from scripts/people-kit.py. Each look is merged into one skinned mesh.
export const wider=.022
const kit=await new GLTFLoader().loadAsync('./assets/models/people.glb').then(g=>g.scene).catch(e=>{console.warn('People kit missing',e);return null})
export const ready=!!kit
const skins=[0xf2c5a5,0xe9b593,0xf3cbad,0xdda683,0xf0bd9b],ink=0x17130f,brown=0x3a261a,ash=0x54402f
const cream=0xeee4d2,navy=0x1e2a3f,char=0x2b2d31,camel=0xb58a5a,olive=0x4d5540,wine=0x6a2433,denim=0x3d5572,light=0x7d95ad,black=0x17181b,grey=0x8b9096,white=0xf1efea
// Winter commuters and visitors, asked for by number.
const winter=[
 {hair:'long',hairColor:brown,top:'puffer',topColor:cream,bottom:'wide',pants:denim,hat:'beanie',hatColor:0xa8323d,pom:1,shoe:white},
 {male:1,hair:'part',top:'longpad',topColor:black,bottom:'slim',pants:char,shoe:white},
 {hair:'bob',top:'coat',topColor:camel,inner:cream,bottom:'slim',pants:black,scarf:0xe7ddcc,shoe:black},
 {male:1,hair:'crop',top:'puffer',topColor:olive,bottom:'wide',pants:0x33415a,hat:'beanie',hatColor:char,shoe:0xc9c3b8,pack:char},
 {hair:'pony',hairColor:ash,top:'longpad',topColor:0xd9d5cc,bottom:'slim',pants:black,shoe:white,skin:2},
 {male:1,hair:'part',hairColor:brown,top:'coat',topColor:char,inner:0xa9adb0,bottom:'slim',pants:navy,scarf:0x5d6a7c,glasses:1,shoe:black},
 {senior:1,hair:'perm',hairColor:0x4a3b33,top:'puffer',topColor:wine,bottom:'wide',pants:char,scarf:0xc9a86a,shoe:black},
 {male:1,senior:1,hair:'thin',hairColor:0xa7a29a,top:'puffer',topColor:navy,bottom:'slim',pants:0x4b4740,hat:'cap',hatColor:char,shoe:black}
]
const casual=[
 {hair:'long',hairColor:brown,top:'knit',topColor:0xe6ddcd,bottom:'wide',pants:denim,shoe:white},
 {male:1,hair:'part',top:'tee',topColor:white,bottom:'wide',pants:char,shoe:white},
 {hair:'long',hairColor:ash,top:'knit',topColor:0x8fa7bd,bottom:'slim',pants:black,shoe:white},
 {male:1,hair:'crop',top:'knit',topColor:navy,bottom:'slim',pants:0xa08f74,glasses:1,shoe:white},
 {hair:'bob',top:'tee',topColor:0xd88f86,bottom:'wide',pants:light,shoe:white},
 {male:1,hair:'crop',hairColor:brown,top:'tee',topColor:0x56705f,bottom:'wide',pants:denim,hat:'cap',hatColor:navy,shoe:grey}
]
const pick=(list,n)=>list[(n%list.length+list.length)%list.length]
/** Turn what a caller asked for (nothing, a winter number or a description) into a full look. */
export function wardrobe(ask){
 const n=typeof ask==='number'?ask:ask?.id??0
 const base=typeof ask==='number'?pick(winter,ask):ask?.top?{}:ask?.coat!==undefined?pick(winter,ask.coat):pick(casual,n)
 const o={skin:n+(n>>2),seed:n,hairColor:ink,shoe:white,...base,...(typeof ask==='object'?ask:{})}
 o.height??=(o.child?.68:o.senior?.95:o.male?1.055:.985)+(o.child?0:.018*Math.sin(n*2.3));o.width??=o.height*(o.child?1.04:o.senior?1.07:o.male?1.03:1)
 return o
}
/** Everyday clothes for a passer-by, warm ones when winter is set. */
// ponytail: 24 different strangers, since every look stays in memory. Raise it if twins get noticed.
export const stranger=(n,cold)=>cold?{id:n%24,coat:n%24}:{id:n%24}

// Make-up, brows and lips are drawn on a front view of the head, x ±.12 and y 1.25 to 1.61.
const px=(x,y)=>[(x+.12)/.24*512,(1.61-y)/.36*768]
function face(o){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=768
 const c=canvas.getContext('2d'),k=512/.24,n=o.seed;c.fillStyle='#fff';c.fillRect(0,0,512,768)
 const glow=(x,y,rx,ry,color)=>{const [a,b]=px(x,y);c.save();c.translate(a,b);c.scale(rx*k,ry*k);const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()}
 const line=(pts,w,color)=>{c.strokeStyle=color;c.lineWidth=w*k;c.lineCap=c.lineJoin='round';c.beginPath();pts.forEach((p,i)=>{const q=px(...p);if(!i)c.moveTo(...q);else c.lineTo(...q)});c.stroke()}
 const hair=new T.Color(o.hairColor).lerp(new T.Color(o.male?0x1c1512:0x4b352a),.5).getStyle()
 const made=!o.male&&!o.child
 for(const s of [-1,1]){
  glow(s*.041,1.419,.022,.015,made?'#ff8f8866':o.child?'#ff7f7080':'#f0907a38')
  glow(s*.0315,1.4535,.021,.011,made?'#c8877a52':'#b87f6a38');glow(s*.0115,1.412,.006,.005,'#b0604a50')
  // Lashes along the lid, then hairs of the brow.
  const lid=u=>[s*(.0315+u*.0160),1.4505+.0012*u+.0067*Math.max(0,1-u*u)**.62]
  const us=Array.from({length:25},(_,i)=>i/12-1)
  line(us.map(u=>{const [x,y]=lid(u);return [x,y+.0009]}),made?.0021:.0014,o.senior?'#4a3a32':'#1d1411');if(made)line([lid(.9),[s*.0482,1.4532]],.0015,'#1d1411')
  line(us.slice(3,23).map(u=>{const [x,y]=lid(u);return [x,y+.0042-.001*u*u]}),.0007,'#a0654fa0')
  line(us.map(u=>[s*(.0315+u*.0155),1.4497+.0012*u-.0047*Math.max(0,1-u*u)**.8]),.0006,'#8a5240a0')
  const thick=(o.male?.0062:.0042)*(o.child?.7:1)*(1+.15*Math.sin(n*3)),arch=o.male?.0018:.0032+.001*Math.sin(n)
  for(let i=0;i<150;i++){
   const u=i/149,x=.0155+.0335*u,y=1.4712+arch*Math.sin(u*2.5)+.0012*u-.0022*u*u+(o.senior?-.001*u:0),w=thick*(u<.12?.55+u*3.7:1-.72*Math.max(0,u-.35)/.65),j=((i*37)%11/10-.5)*w
   line([[s*x,y+j],[s*(x+.0032),y+j*.8+.0013*(1-u*1.6)]],.00062,hair)
  }
  if(o.senior){for(let i=0;i<3;i++)line([[s*.0505,1.4535-i*.0035],[s*.0565,1.4555-i*.0058]],.0006,'#a8705a90');line([[s*.0165,1.4145],[s*.0265,1.4015],[s*.0285,1.390]],.0009,'#a8705a90');line([[s*.021,1.4405],[s*.032,1.4365],[s*.042,1.4395]],.0009,'#a8705a70')}
 }
 if(o.senior)for(let i=0;i<3;i++)line([[-.033,1.492+i*.008],[0,1.4935+i*.008],[.033,1.492+i*.008]],.0007,'#a8705a60')
 if(o.male&&!o.child){glow(0,1.372,.046,.026,'#8d8a8a40');glow(0,1.4035,.026,.006,'#8d8a8a40')}
 // Lips: one closed outline, darker where they meet.
 const lip=made?['#d97c78','#cf6d72','#dc8a80','#c96a6c'][n%4]:o.child?'#e08a80':'#cf8d7e',edge=[[-.0222,1.3940],[-.013,1.3965],[-.0045,1.3998],[0,1.3985],[.0045,1.3998],[.013,1.3965],[.0222,1.3940],[.013,1.3855],[.005,1.3823],[-.005,1.3823],[-.013,1.3855]]
 c.save();c.filter='blur(1.5px)';c.globalAlpha=made?.7:.55;c.fillStyle=lip;c.beginPath();edge.forEach((p,i)=>{const q=px(...p),r=px(...edge[(i+1)%edge.length]),m=[(q[0]+r[0])/2,(q[1]+r[1])/2];if(!i)c.moveTo(...m);else c.quadraticCurveTo(...q,...m)});c.quadraticCurveTo(...px(...edge[0]),...[0,1].map(i=>(px(...edge[0])[i]+px(...edge[1])[i])/2));c.fill();c.restore()
 line([[-.0228,1.3944],[-.012,1.3922],[0,1.3914],[.012,1.3922],[.0228,1.3944]],.0011,made?'#7c2c33':'#8a4a40')
 if(n%5===2)glow(.024,1.402,.0011,.0011,'#3a2018ff')
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;return map
}
// Surface kinds read by the shader: 0 cloth, 1 skin, 2 hair, 3 eyes, 4 leather and rubber, 5 nylon, 6 knitwear, 7 denim.
const finish={skin:1,hair:2,white:3,iris:3,pupil:3,glint:3,shoe:4,sole:4,metal:4,frame:4,pack:5,strap:5}
const cache=new Map(),smooth=T.MathUtils.smoothstep
function build(o,hands,index){
 const c=(v,f=v)=>new T.Color(v??f),shade=(v,k)=>c(v).multiplyScalar(k)
 const jeans=[denim,light,0x33415a].includes(o.pants),padded=o.top==='puffer'||o.top==='longpad'
 const color={skin:c(pick(skins,o.skin)).multiplyScalar(.86),hair:c(o.hairColor),white:c(0xf4efe9),iris:c(0x3b2416),pupil:c(0x0c0908),glint:c(0xffffff).multiplyScalar(1.6),
  top:c(o.topColor),trim:o.trim!==undefined?c(o.trim):o.top==='coat'?c(o.inner,cream):shade(o.topColor,padded?.82:.9),metal:o.top==='coat'?c(0x2a2320):shade(o.topColor,.42),collar:shade(o.topColor,.93),
  pants:c(o.pants),shoe:c(o.shoe),sole:c(o.sole??0xece8df),lace:c(o.shoe===white?0xd9dbdd:0x55575a),hat:c(o.hatColor??navy),brim:c(o.brim??o.hatColor??navy).multiplyScalar(.94),
  frame:c(0x1d1b1b),scarf:c(o.scarf??cream),pack:c(o.pack??char),strap:shade(o.pack??char,.62),apron:c(o.apron??navy),pocket:shade(o.apron??navy,.86),vest:c(o.vest??0xf0581c),tape:c(0xd6d8d2)}
 const kind=slot=>slot==='top'||slot==='collar'?padded?5:o.top==='knit'?6:0:slot==='trim'?o.top==='coat'||o.top==='knit'?6:5:slot==='pants'?jeans?7:0:slot==='hat'||slot==='brim'?o.hat==='beanie'?6:0:slot==='scarf'?6:finish[slot]??0
 const names=['head-'+(o.male?'m':'f'),'eyes','hair-'+o.hair,o.top,o.bottom,'shoes']
 if(o.top==='tee')names.push('arms')
 if(o.hat)names.push(o.hat);if(o.pom)names.push('pompom')
 for(const n of ['glasses','scarf','pack','apron','vest'])if(o[n]!==undefined)names.push(n)
 const out={position:[],normal:[],color:[],uv:[],kind:[],skinIndex:[],skinWeight:[]},idx=[],blink=[],open=[]
 const v=new T.Vector3(),jaw=.05*Math.sin(o.seed*2.1),long=.02*Math.sin(o.seed*3.7+1)
 const covered={beanie:p=>p.y-1.489-.16*(p.z+.01),cap:p=>p.y-1.505-.05*(p.z+.01),sunhat:p=>p.y-1.503,helmet:p=>p.y-1.508}[o.hat]
 for(const name of names){
  const part=kit.getObjectByName(name);if(!part)throw Error('No part '+name)
  part.updateMatrix()
  part.traverse(m=>{
   if(!m.isMesh)return
   const g=m.geometry,a=g.attributes,slot=m.material.name,tint=color[slot],K=kind(slot),from=out.position.length/3,isHead=name.startsWith('head'),isHair=slot==='hair'
   const M=part.isMesh?part.matrix:part.matrix.clone().multiply(m.matrix),size=part.scale.x
   for(let i=0;i<a.position.count;i++){
    v.fromBufferAttribute(a.position,i).applyMatrix4(M)
    const X=v.x,Y=v.y
    if(isHair&&covered){
     const over=covered(v)
     if(over>-.012){                         // tuck the hair inside the hat
      const q=Math.hypot(v.x/.0885,(v.y-1.495)/.1,(v.z+.014)/.1065),s=q>.93?T.MathUtils.lerp(1,.93/q,smooth(over,-.012,.002)):1
      v.set(v.x*s,1.495+(v.y-1.495)*s,-.014+(v.z+.014)*s)
     }
    }
    if(isHead){                               // a wider or narrower jaw, a longer or shorter chin
     const low=smooth(-v.y,-1.425,-1.385)*smooth(v.y,1.335,1.36);v.x*=1+jaw*low;v.y-=long*.3*smooth(-v.y,-1.40,-1.37)*smooth(v.y,1.335,1.36)
    }
    out.position.push(v.x,v.y,v.z);out.normal.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i))
    const ao=a.color.getX(i);out.color.push(tint.r*ao,tint.g*(K===1?ao**1.25:ao),tint.b*(K===1?ao**1.35:ao));out.kind.push(K)
    if(isHead&&v.z>-.01)out.uv.push((X+.12)/.24,1-(1.61-Y)/.36);else out.uv.push(.01,.01)
    for(let j=0;j<4;j++){out.skinIndex.push(index[a.skinIndex.getComponent(i,j)]);out.skinWeight.push(a.skinWeight.getComponent(i,j))}
    const morph=g.morphAttributes.position
    for(const [list,t] of [[blink,0],[open,1]])if(morph)list.push(morph[t].getX(i)*size,morph[t].getY(i)*size,morph[t].getZ(i)*size);else list.push(0,0,0)
   }
   for(const i of g.index.array)idx.push(i+from)
  })
 }
 {
  const from=out.position.length/3
  for(const [key,n] of [['position',3],['normal',3],['skinIndex',4],['skinWeight',4]])for(const q of hands[key])out[key].push(q)
  for(let i=0;i<hands.position.length/3;i++){out.color.push(color.skin.r,color.skin.g,color.skin.b);out.kind.push(1);out.uv.push(.01,.01);blink.push(0,0,0);open.push(0,0,0)}
  for(const i of hands.index)idx.push(i+from)
 }
 const g=new T.BufferGeometry(),size={position:3,normal:3,color:3,uv:2,kind:1,skinIndex:4,skinWeight:4}
 for(const k in size)g.setAttribute(k,k==='skinIndex'?new T.Uint16BufferAttribute(out[k],4):new T.Float32BufferAttribute(out[k],size[k]))
 g.morphAttributes.position=[blink,open].map(l=>new T.Float32BufferAttribute(l,3));g.morphTargetsRelative=true;g.setIndex(idx)
 const mat=new T.MeshStandardMaterial({vertexColors:true,map:face(o),roughness:.85})
 mat.customProgramCacheKey=()=>'people'
 mat.onBeforeCompile=s=>{
  s.vertexShader='attribute float kind;varying float vKind;varying vec3 rest;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvKind=kind;rest=position;')
  s.fragmentShader=`varying float vKind;varying vec3 rest;
  float is(float k){return step(abs(vKind-k),.5);}
  `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  // Weave, ribs and hair strands fade out before they would shimmer.
  float around=atan(rest.x,rest.z+.012),far=length(fwidth(rest));
  vec2 cloth=abs(rest.x)>.2&&rest.y>1.1?vec2(rest.x,atan(rest.y-1.271,rest.z)*.05):vec2(around*.14,rest.y);
  float near=1.-smoothstep(.0006,.0022,far),mid=1.-smoothstep(.002,.006,far);
  float knit=abs(sin(cloth.x*900.+2.4*abs(fract(cloth.y*160.)-.5)))*.5+.25*sin(cloth.y*1005.);
  float twill=sin((cloth.x+cloth.y)*2600.);
  float strand=sin(around*210.+rest.y*30.+3.*sin(around*31.))*.6+.4*sin(around*87.-rest.y*50.);
  float relief=is(6.)*knit*.22*near+is(7.)*twill*.1*near+is(2.)*strand*.2*mid;
  diffuseColor.rgb*=1.+relief;
  diffuseColor.rgb*=1.+is(7.)*.34*exp(-pow((rest.y-.72)*5.,2.))*step(0.,rest.z)*(1.-smoothstep(.0,.05,abs(abs(rest.x)-.09)));
  `).replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(.9-.36*is(1.)-.42*is(2.)-.8*is(3.)-.4*is(4.)-.34*is(5.)+relief*.3,.08,1.);')
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+vec3(dFdx(relief),dFdy(relief),0.)*.35);')
  .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*(vec3(.06)+is(1.)*vec3(.08,.045,.035)+is(3.)*.14);')
 }
 return {geometry:g,material:mat}
}
export function outfit(o,hands,names){
 const key=JSON.stringify(o)
 if(!cache.has(key))cache.set(key,build(o,hands,kit.userData.joints.map(j=>names.indexOf('mixamorig'+j))))
 return cache.get(key)
}
