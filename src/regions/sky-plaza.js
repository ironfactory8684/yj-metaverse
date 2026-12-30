import * as T from 'three'
import {GLTFLoader} from '../../node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {shore,track} from '../transport/rail.js'
import {tideUniform} from '../ocean/tide.js'
import {breakwater,crossing,pierHalf,roadside,spirals,spots,zone} from './sky-plaza-layout.js'
const {sin,cos,PI,hypot}=Math

// Built by scripts/sky-plaza-kit.py.
const kit=(await new GLTFLoader().loadAsync('assets/models/sky-plaza.glb')).scene
const loader=new T.TextureLoader()
function scan(path,colour=false){
 const t=loader.load('assets/textures/'+path+'.webp')
 t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8
 if(colour)t.colorSpace=T.SRGBColorSpace
 return t
}
// Scans projected along the three world axes, so sculpted rock needs no UV seams.
function rockMaterial(file,scale,tint,grey){
 const mat=new T.MeshStandardMaterial({color:tint,roughness:.93,vertexColors:file==='cliff_side'})
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{rockMap:{value:scan('plaza/'+file,true)},rockBump:{value:scan('plaza/'+file+'_normal')}})
  s.vertexShader='varying vec3 rockP,rockN;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   mat4 rockM=modelMatrix;
   #ifdef USE_INSTANCING
    rockM=rockM*instanceMatrix;
   #endif
   rockP=(rockM*vec4(position,1.)).xyz;rockN=mat3(rockM)*normal;`)
  s.fragmentShader=`varying vec3 rockP,rockN;uniform sampler2D rockMap,rockBump;
   vec3 rockAxes(){vec3 w=pow(abs(normalize(rockN)),vec3(5.));return w/(w.x+w.y+w.z);}
  `+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 rw=rockAxes(),rp=rockP*${scale};
   vec3 scanned=texture2D(rockMap,rp.zy).rgb*rw.x+texture2D(rockMap,rp.xz).rgb*rw.y+texture2D(rockMap,rp.xy).rgb*rw.z;
   float broad=texture2D(rockMap,rp.xz*.13+rp.y*.05).g;
   // Rain runs down the faces in long, narrow stains.
   float stain=texture2D(rockMap,vec2((rp.x+rp.z)*.31,rp.y*.035)).g;
   scanned=mix(scanned,vec3(dot(scanned,vec3(.33))),${grey});
   diffuseColor.rgb*=scanned*(.72+1.1*broad)*mix(.66,1.2,smoothstep(.08,.42,stain));
  `).replace('#include <normal_fragment_maps>',`
   vec3 bx=texture2D(rockBump,rp.zy).xyz*2.-1.,by=texture2D(rockBump,rp.xz).xyz*2.-1.,bz=texture2D(rockBump,rp.xy).xyz*2.-1.;
   vec3 bent=vec3(0.,bx.y,bx.x)*rw.x+vec3(by.x,0.,by.y)*rw.y+vec3(bz.xy,0.)*rw.z;
   normal=normalize(normal+mat3(viewMatrix)*bent*.95);
  `)
 }
 return mat
}
const plain=(color,roughness=.6,more={})=>new T.MeshStandardMaterial({color,roughness,...more})
const lawnMap=scan('history/leafy_grass',true)
const metres=(path,size,colour)=>{const t=scan(path,colour);t.repeat.setScalar(1/size);return t}
const finishes={
 rock:rockMaterial('cliff_side',.3,new T.Color(2.35,1.98,1.84),.5),boulder:rockMaterial('rock_boulder_dry',.55,0xc9c2b4,.3),
 white:plain(0xe9ebe8,.72,{normalMap:metres('facade/white_stucco_normal',2.4),normalScale:new T.Vector2(.5,.5)}),
 stone:plain(0xc9c5ba,.9,{map:metres('coast/concrete_floor_02',5)}),
 timber:plain(0x9a6b4a,.82,{map:metres('coast/concrete_floor_02',2)}),
 lawn:plain(0xb9c070,1,{map:metres('history/leafy_grass',3,true)}),
 glass:plain(0x1c3442,.08,{metalness:.35,envMapIntensity:2.4}),teal:plain(0x0f6f88,.35),
 membrane:plain(0xf4f1e6,.8,{emissive:0x9b9684,emissiveIntensity:.22}),
 steel:plain(0xc3c8c8,.42,{metalness:.35}),dark:plain(0x24272a,.6),roof:plain(0x6d4637,.75),
 yellow:plain(0xf0a818,.55),red:plain(0xc3281e,.55),orange:plain(0xe88a1c,.6),blue:plain(0x2360ac,.55),
 lamp:plain(0x7a1510,.4,{emissive:0xff2010,emissiveIntensity:0})
}
for(const m of Object.values(finishes))m.side=T.DoubleSide
export function model(name){
 const o=kit.getObjectByName(name).clone(true)
 o.position.set(0,0,0);o.rotation.set(0,0,0);o.scale.setScalar(1)
 o.traverse(m=>{
  if(!m.isMesh)return
  m.material=finishes[m.material.name];m.castShadow=m.receiveShadow=true
 })
 return o
}

// Red is brick, green is lawn and blue is dark granite. Bare canvas is pale paving.
function paint(){
 const c=document.createElement('canvas');c.width=4096;c.height=896
 const g=c.getContext('2d'),[from,to]=zone,k=4096/(to-from),X=d=>(d-from)*k,Y=b=>(-8-b)*896/136
 const trace=p=>{g.beginPath();for(const [d,b] of p)g.lineTo(X(d),Y(b))}
 const area=(col,p)=>{g.fillStyle=col;trace(p);g.closePath();g.fill()}
 const way=(col,w,p)=>{
  g.strokeStyle=col;g.lineWidth=w*k;g.lineJoin=g.lineCap='round';g.beginPath();g.moveTo(X(p[0][0]),Y(p[0][1]))
  for(let i=1;i<p.length-1;i++)g.quadraticCurveTo(X(p[i][0]),Y(p[i][1]),X((p[i][0]+p[i+1][0])/2),Y((p[i][1]+p[i+1][1])/2))
  g.lineTo(X(p.at(-1)[0]),Y(p.at(-1)[1]));g.stroke()
 }
 const disc=(col,d,b,r)=>{g.fillStyle=col;g.beginPath();g.arc(X(d),Y(b),r*k,0,2*PI);g.fill()}
 const ring=(col,d,b,r,w)=>{g.strokeStyle=col;g.lineWidth=w*k;g.beginPath();g.arc(X(d),Y(b),r*k,0,2*PI);g.stroke()}
 const lawn='#0f0',pale='#000',brick='#f00',dark='#00f'
 g.fillStyle=lawn;g.fillRect(0,0,4096,896)
 // Shoulder between the park and the road.
 way(pale,5,Array.from({length:27},(_,i)=>[745+i*18,roadside(745+i*18)+1]))
 area(pale,[[738,-13],[790,-15],[825,-22],[850,-19],[868,-30],[900,-34],[935,-41],[960,-39],[985,-27],[1002,-22],[1026,-26],[1046,-30],[1050,-24],[1078,-20],[1078,-30],[1062,-46],[1044,-62],[1026,-92],[1022,-128],[980,-122],[940,-114],[900,-105],[843,-96],[842,-84],[826,-66],[800,-48],[776,-51],[738,-46]])
 way(pale,12,[[1050,-32],[1075,-22],[1102,-23],[1120,-38],[1138,-50],[1160,-46],[1182,-31],[1206,-32],[1230,-48]])
 way(pale,4,[[1050,-60],[1074,-64],[1090,-62],[1126,-62],[1142,-52]])
 way(pale,3,[[1160,-46],[1168,-70],[1166,-100],[1172,-142]])
 way(pale,9,[[crossing,-8],[crossing,-40]])
 area(pale,[[1218,-30],[1238,-14],[1264,-16],[1292,-22],[1306,-33],[1284,-62],[1262,-104],[1244,-136],[1216,-104],[1217,-76]])
 disc(pale,1228,-50,18);disc(pale,1201,-62,14.5)
 // Groves and beds inside the paved area.
 g.fillStyle=lawn;g.beginPath();g.ellipse(X(870),Y(-90),25*k,8*k,0,0,2*PI);g.fill()
 // Patterns seen from the air: a brick street, granite rings and curving bands.
 way(brick,5.6,[[990,-122],[950,-78],[904,-27]]);way(dark,.7,[[994,-120],[954,-76],[908,-27]]);way(dark,.7,[[986,-122],[946,-78],[900,-29]])
 way(brick,4.2,Array.from({length:30},(_,i)=>[745+i*16,roadside(745+i*16)-2]))
 way(brick,6,[[738,-24],[790,-34],[822,-40],[846,-58],[880,-78]])
 for(const [d,b,r] of spirals){disc(dark,d,b,r+2.4);ring(pale,d,b,r+1.6,.35);ring(brick,d,b,r+4.6,2)}
 ring(dark,942,-66,13,1);ring(brick,942,-66,9.5,2.2);ring(dark,942,-66,5,.7)
 ring(dark,1228,-50,13,.6);disc(brick,1228,-50,5.5);ring(dark,1228,-50,5.5,.4)
 way(brick,4.5,[[1236,-70],[1258,-74],[1277,-60]])
 area(dark,[[1224,-78],[1252,-78],[1252,-99],[1224,-99]])
 const t=new T.CanvasTexture(c);t.anisotropy=8
 return t
}
function ground(o){
 const pos=[],uv=[],idx=[],[from,to]=zone,n=Math.round((to-from)/2.5),m=12
 for(let i=0;i<=n;i++){
  const d=from+(to-from)*i/n,edge=Math.min(-9,roadside(d))
  for(let j=0;j<=m;j++){
   const b=-7.8+(edge+7.8)*j/m,p=shore(d,b)
   pos.push(p.x-o.x,-.018,p.z-o.z);uv.push(d,b)
   if(i&&j){const k=i*(m+1)+j;idx.push(k-m-2,k-1,k-m-1,k-1,k,k-m-1)}
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 if(g.attributes.normal.getY(0)<0){g.setIndex(idx.reverse());g.computeVertexNormals()}
 const mat=new T.MeshStandardMaterial({roughness:.94,defines:{USE_UV:''}})
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{plan:{value:paint()},brickMap:{value:scan('plaza/red_brick_pavers',true)},brickBump:{value:scan('plaza/red_brick_pavers_normal')},
   lawnMap:{value:lawnMap},stoneMap:{value:scan('coast/concrete_floor_02')},graniteMap:{value:scan('history/granite_tile',true)}})
  s.fragmentShader=`uniform sampler2D plan,brickMap,brickBump,lawnMap,stoneMap,graniteMap;
   float mixed(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  `+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 part=texture2D(plan,vec2((vUv.x-${zone[0]}.)/${zone[1]-zone[0]}.,1.+(vUv.y+8.)/136.)).rgb;
   // 40 cm setts in greys with a scatter of ochre, as laid on the real square.
   vec2 sett=vUv/.4,cell=floor(sett);float id=mixed(cell),blur=fwidth(sett.x)+fwidth(sett.y);
   vec2 rim=abs(fract(sett)-.5);float joint=smoothstep(.455,.49,max(rim.x,rim.y))*(1.-smoothstep(.25,.9,blur));
   vec3 grey=mix(vec3(.30,.295,.28),vec3(.47,.46,.435),mixed(cell+7.));
   grey=mix(grey,vec3(.50,.36,.22),step(.93,id));grey=mix(grey,vec3(.20,.20,.205),step(id,.1));
   grey=mix(mix(grey,vec3(.385,.375,.355),smoothstep(.5,2.2,blur)),vec3(.17,.165,.155),joint);
   float wear=texture2D(stoneMap,vUv/5.3).g,far=texture2D(stoneMap,vUv/37.).g;
   grey*=.55+.62*wear+.35*far;
   vec3 brick=texture2D(brickMap,vUv/1.8).rgb*vec3(.98,.86,.8)*(.72+.5*far);
   vec3 granite=texture2D(graniteMap,vUv/2.4).rgb*.42;
   vec3 lawn=texture2D(lawnMap,vUv/3.1).rgb;
   float dry=texture2D(stoneMap,vUv/61.+.3).g;
   lawn=mix(lawn*vec3(.6,.86,.36),lawn*vec3(.95,.92,.5),smoothstep(.45,.85,dry));
   part=clamp(part,0.,1.);
   diffuseColor.rgb*=grey*max(0.,1.-part.r-part.g-part.b)+brick*part.r+lawn*part.g+granite*part.b;
  `)
 }
 const mesh=new T.Mesh(g,mat);mesh.name='sky-plaza-ground';mesh.receiveShadow=true
 return mesh
}

// Shallow basin the rails cross on piers, in the frame of the falls, and the two plumes that feed it.
const ripple=`
 float cell(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float soft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(cell(i),cell(i+vec2(1.,0.)),f.x),mix(cell(i+vec2(0.,1.)),cell(i+1.),f.x),f.y);}`
export function basin(group,time){
 const water=new T.MeshStandardMaterial({color:0xffffff,roughness:.5,map:scan('coast/concrete_floor_02')})
 water.onBeforeCompile=s=>{
  s.uniforms.time=time
  s.vertexShader='varying vec2 pool;varying vec3 poolP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npool=position.xz*vec2(13.4,9.2);poolP=(modelMatrix*vec4(position,1.)).xyz;')
  s.fragmentShader='uniform float time;varying vec2 pool;varying vec3 poolP;'+ripple+'\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   float fall=min(length(pool-vec2(0.,4.6)),length(pool-vec2(0.,-4.6)));
   // Rings run out from both plumes over the visible bed.
   float a=soft(pool*1.7+time*.5)+soft(pool*3.9-time*.8),wave=sin(fall*5.-time*7.+a*2.)*exp(-fall*.32);
   vec3 n=normalize(vec3((a-1.)*.16+wave*.12,1.,(soft(pool*2.3-time*.6)-.5)*.3)),eye=normalize(cameraPosition-poolP);
   float mirror=.05+.95*pow(1.-max(0.,dot(n,eye)),4.);
   vec3 bed=outgoingLight*vec3(.42,.5,.36)*(.85+.25*a);
   float light=clamp(dot(outgoingLight,vec3(1.)),0.,1.);
   vec3 sky=mix(vec3(.30,.42,.52),vec3(.78,.85,.89),pow(1.-max(0.,reflect(-eye,n).y),2.))*light;
   float foam=smoothstep(.35,1.1,(2.3-fall)*.75+a*.5-.45);
   outgoingLight=mix(mix(bed,sky,min(mirror,.85)),vec3(.86,.91,.92)*light,foam*.85);
   #include <opaque_fragment>`)
 }
 const pond=new T.Mesh(new T.CircleGeometry(1,64).rotateX(-PI/2),water)
 const g=pond.geometry.attributes;for(let i=0;i<g.uv.count;i++)g.uv.setXY(i,g.position.getX(i)*13.4/4,g.position.getZ(i)*9.2/4)
 pond.scale.set(13.4,1,9.2);pond.position.y=.035;pond.receiveShadow=true;group.add(pond)
 const plume=new T.ShaderMaterial({uniforms:{time},transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:`varying vec2 at;void main(){at=uv;vec3 p=position;float t=1.-uv.y;p.x*=.55+.75*t*t;p.z*=.55+.75*t*t;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader:'uniform float time;varying vec2 at;'+ripple+`
   void main(){
    float t=1.-at.y,x=abs(at.x-.5)*2.,run=sqrt(t+.02)*9.-time*3.4;
    float strands=soft(vec2(at.x*22.,run*1.3))*.55+soft(vec2(at.x*47.,run*3.1))*.45;
    float a=smoothstep(1.,.25,x+.3*(strands-.5))*smoothstep(.28+.2*t,.78,strands+.34*(1.-x));
    gl_FragColor=vec4(mix(vec3(.80,.88,.92),vec3(1.),strands),a*.82*smoothstep(0.,.03,t));
   }`})
 for(const side of [-1,1])for(let i=0;i<3;i++){
  const m=new T.Mesh(new T.PlaneGeometry(2.1,13.1,1,16),plume)
  m.position.set(0,6.65,side*4.62);m.rotation.y=i*PI/3;group.add(m)
 }
}

export function skyPlaza(site,segments){
 const o=shore(1030,-55),boats=[],lamps=[],arms=[]
 const at=(d,b,line=shore)=>{const p=line(d,b);return [p.x-o.x,p.z-o.z,PI-p.yaw]}
 const group=site(o.x,o.z,0,({group,box,pole,sign,rand,parkVehicle})=>{
  group.add(ground(o))
  const put=(name,x,y,z,r)=>{const m=model(name);m.position.set(x,y,z);m.rotation.y=r;group.add(m);return m}
  for(const [name,s] of Object.entries(spots))if(name!=='pool')put(name,s.x-o.x,0,s.z-o.z,s.r)
  const say=(s,text,x,y,z,w,h,turn=0)=>sign(text,s.x-o.x+x*cos(s.r)+z*sin(s.r),y,s.z-o.z-x*sin(s.r)+z*cos(s.r),w,h,s.r+turn)
  say(spots.cafe,'CAFE  G E O N',-9.6,4.1,14.95,6.4,1.2,-.42)
  say(spots.lookout,'광장전망대',0,2.9,-9.1,3.4,.8,PI)
  // Raised white spirals set in the granite rings.
  for(const [d,b,r] of spirals){
   const [x,z]=at(d,b)
   for(let i=0;i<72;i++){
    const t=i/72*3.3*PI,q=r*(.14+.86*i/72)
    box(x+q*cos(t),.09,z+q*sin(t),r*.052+q*.15,.26,.42,0xe6e2d6,-t-PI/2+.12)
   }
  }
  // Tall lights with paired heads.
  for(const [d,b] of [[800,-26],[842,-50],[872,-40],[902,-62],[968,-84],[972,-46],[1002,-60],[1032,-46],[1100,-22],[1146,-43],[1214,-44],[1240,-70],[1272,-60]]){
   const [x,z,r]=at(d,b)
   box(x,4.6,z,.17,9.2,.17,0xe9ebea,0,0,pole);box(x,.12,z,.6,.24,.6,0x9a988f,0,0,pole)
   for(const [y,w] of [[9.1,2.3],[8.3,1.7]])box(x,y,z,w,.08,.1,0xe9ebea,r)
   for(const s of [-1,1])box(x+s*1.05*cos(r),9.02,z-s*1.05*sin(r),.5,.12,.26,0xd9dcd8,r)
  }
  // Clipped hedge along the park side of the cycle lane and around the garden beds.
  const bush=new T.IcosahedronGeometry(.5,1)
  const hedge=(d,b,line=shore,h=.9)=>{
   const [x,z,r]=at(d,b,line)
   box(x,h*.36,z,1.25+rand()*.3,h*(.85+rand()*.3),1.05,[0x4f6b2c,0x5d7a33,0x6b8638,0x48632b][Math.floor(rand()*4)],r+rand()*.4,0,bush)
  }
  for(let d=745;d<1328;d+=.95){
   if(Math.abs(d-crossing)<6||d>1160&&d<1216||d>1318)continue
   hedge(d,-9.4);if(d>1216)hedge(d,3.6,shore,.75)
  }
  // Two beds of tall grass with a stepping path that zigzags between them.
  const blade=new T.ConeGeometry(.5,1,4),bend=d=>-47.5+2.1*sin(d*.75)
  for(let i=0;i<2600;i++){
   const d=1177+rand()*31,b=-55+rand()*13.5
   if(Math.abs(b-bend(d))<1.25||hypot(d-1201,b+62)<12.2||hypot(d-1188,b+41)<5.6)continue
   const [x,z]=at(d,b),h=.45+rand()*.55
   box(x,h*.45,z,.2,h,.16,[0x5f8f22,0x6fa02a,0x82ad33,0x4f7f22][i%4],rand()*3,(rand()-.5)*.5,blade)
  }
  for(let d=1177;d<1208;d+=.8)for(const s of [-1.1,1.1])if(hypot(d-1188,bend(d)+s+41)>5.4)hedge(d,bend(d)+s,shore,.55)
  for(let d=1177;d<1208;d+=1.1){const [x,z,r]=at(d,bend(d));box(x,.02,z,.8,.08,1,0xa39c8d,r+.3)}
  // Parking bays behind the falls.
  for(let i=0;i<=10;i++)for(const b of [-81.5,-95.5]){const [x,z,r]=at(1225.5+i*2.55,b);box(x,.006,z,.11,.02,5,0xf2f1ea,r)}
  for(const [i,b,c] of [[1,-81.5,0xe8e9ea],[2,-81.5,0x2b2e33],[4,-81.5,0xd9dadb],[6,-81.5,0x8e1f1c],[3,-95.5,0x33363a],[8,-95.5,0xe8e9ea]]){
   const [x,z,r]=at(1224.2+i*2.55,b);parkVehicle(x,z,r+(b<-90?PI:0),c)
  }
  // Benches facing the square.
  for(const [d,b,t] of [[830,-24,0],[862,-28,0],[900,-37,0],[930,-43,0],[1004,-30,0],[1128,-30,0],[1146,-39,0],[1238,-20,0]]){
   const [x,z,r]=at(d,b)
   box(x,.46,z,2.2,.09,.52,0x8b5d3e,r+t);for(const s of [-.8,.8])box(x+s*cos(r),.22,z-s*sin(r),.1,.44,.44,0x4a5055,r)
  }

  // Level crossing towards the harbour.
  for(const s of [-1,1]){
   for(const e of [-1,1]){
    const [x,z,r]=at(crossing+e*5.6,s*4.7,track)
    if(e===s)put('signal',x,0,z,r+s*PI/2).traverse(m=>{if(m.material===finishes.lamp)lamps.push(m)})
    else{
     put('gate',x,0,z,r-s*PI/2)
     const arm=put('arm',x,1.06,z,r+(e>0?0:PI)+PI/2);arm.rotation.order='YXZ';arms.push(arm)
    }
   }
  }

  // Breakwater: concrete walk with a low parapet on tipped rock.
  const spots3=[[],[],[]],m=new T.Object3D()
  for(let i=1;i<breakwater.length;i++){
   const a=breakwater[i-1],b=breakwater[i],L=hypot(b.x-a.x,b.z-a.z),u=(b.x-a.x)/L,v=(b.z-a.z)/L,yaw=Math.atan2(-v,u)
   const deck=new T.Mesh(new T.BoxGeometry(L+pierHalf*1.5,1.5,pierHalf*2.1),finishes.stone)
   {const q=deck.geometry.attributes.uv;for(let j=0;j<q.count;j++)q.setXY(j,q.getX(j)*L,q.getY(j)*5)}
   deck.position.set((a.x+b.x)/2-o.x+u*pierHalf*.5,-.712,(a.z+b.z)/2-o.z+v*pierHalf*.5);deck.rotation.y=yaw
   deck.receiveShadow=true;group.add(deck)
   for(let s=.4;s<L+3;s+=1.02)for(const side of [-1,1])for(let row=0;row<5;row++){
    if(i===1&&s<5&&row<2)continue
    const off=side*(pierHalf+.35+row*.95+rand()*.5),k=s+rand()*.7
    const size=.95+rand()*1.05
    m.position.set(a.x-o.x+u*k-v*off,.02-row*.52+rand()*.25,a.z-o.z+v*k+u*off)
    m.rotation.set(rand()*6,rand()*6,rand()*6);m.scale.set(size*1.2,size*.95,size);m.updateMatrix()
    spots3[Math.floor(rand()*3)].push(m.matrix.clone())
   }
   for(let s=i===1?12:1;s<L;s+=6){
    const x=a.x-o.x+u*s-v*2.05,z=a.z-o.z+v*s+u*2.05
    if(s%12<6)box(x,.17,z,.34,.4,.34,0xd8b62f,0,0,pole)
   }
  }
  spots3.forEach((list,i)=>{
   const mesh=new T.InstancedMesh(kit.getObjectByName('boulder-'+i).geometry,finishes.boulder,list.length)
   list.forEach((q,j)=>mesh.setMatrixAt(j,q));mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)
  })
  const end=breakwater.at(-1)
  box(end.x-o.x,1.5,end.z-o.z,.5,3,.5,0xd6452e,0,0,pole);box(end.x-o.x,3.15,end.z-o.z,.8,.3,.8,0xf4f1e8,0,0,pole)
  // Ground pad under the hut, level with the promenade.
  box(spots.hut.x-o.x,-.6,spots.hut.z-o.z,11,1.24,5.4,0xaaa89f,spots.hut.r)
  for(const [d,b,turn,s] of [[1040,42,.4,1],[1033,50,-.3,1.15],[1022,38,.9,.9],[1006,62,2.4,1.05]]){
   const [x,z,r]=at(d,b),boat=put('boat',x,0,z,r+turn);boat.scale.setScalar(s);boats.push(boat)
  }
 })
 segments.push([o,group])
 let shut=0
 return (time,closing)=>{
  boats.forEach((b,i)=>{b.position.y=tideUniform.value+.05*sin(time*1.1+i*2);b.rotation.z=.03*sin(time*.9+i)})
  shut+=((closing?1:0)-shut)*.05
  for(const a of arms)a.rotation.x=-1.4*(1-shut)
  finishes.lamp.emissiveIntensity=closing&&Math.floor(time*2)%2===0?2.6:0
 }
}
