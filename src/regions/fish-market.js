import * as T from 'three'
import {board,fittings} from './quay-kit.js'
import {avatar} from '../player/avatar.js'

export function fishMarket(tourist=false){
 const scene=new T.Scene()
 scene.background=new T.Color(0x8f999b)
 const {add,round,finish}=fittings(scene)
 const ivory=tourist?0xe2eced:0xe1dfcc,steel=0x869396,navy=0x193d48,yellow=0xf6b321
 const sun=new T.DirectionalLight(0xfff6e3,1.85)
 sun.position.set(3,8,5)
 scene.add(sun,new T.HemisphereLight(0xf4ffff,0xc0beb8,1.9))
 const floorMap=new T.TextureLoader().load('assets/textures/coast/concrete_floor_02.webp')
 floorMap.colorSpace=T.SRGBColorSpace
 floorMap.wrapS=floorMap.wrapT=T.RepeatWrapping;floorMap.repeat.set(3,4)
 const floor=new T.Mesh(new T.PlaneGeometry(17,24),new T.MeshStandardMaterial({map:floorMap,bumpMap:floorMap,bumpScale:.024,roughness:.42,color:0xafbbbc}))
 floor.rotation.x=-Math.PI/2;scene.add(floor)
 add(0,4.54,0,17,.19,24,tourist?ivory:0x393a39)
 for(const d of [-1,1]){
  add(8.45*d,2.2,0,.14,4.5,24,ivory)
  add(0,2.2,11.94*d,17,4.5,.14,ivory)
  for(let i=-9;i<=9;i++)add(i*.85,.006,d*5.95,.014,.006,11.9,0x676968)
  for(let i=0;i<14;i++)add(0,.005,d*i*.85,17,.008,.014,0x676968)
  for(const x of tourist?[1.28]:[2.55,4.55]){
   add(d*x,.013,0,.17,.016,23,steel)
   for(let j=-55;j<=55;j++)add(d*x,.024,j*.2,.135,.01,.06,navy)
  }
  for(const x of tourist?[0]:[-3.6,3.6]){
   add(x,1.5,d*11.79,2.65,3,.18,navy)
   for(const k of [-1,1])add(x+k*.59,1.46,d*11.67,1.1,2.61,.12,0x64858c)
   board(scene,tourist?'영종관광어시장  출구':'출구  GATE '+(x<0?3:4),x,3.19,d*11.58,3.28,.72,d>0?Math.PI:0,'#e7a323','#232226')
  }
 }
 const lamps=new T.MeshBasicMaterial({color:0xfffdef})
 for(let j=-5;j<=5;j++){
  add(0,4.27,j*2.12,16.8,.16,.16,steel)
  for(const x of [-3.6,0,3.6]){
   add(x,4.18,j*2.12,1.85,.12,.48,0xb1babe)
   const light=new T.Mesh(new T.BoxGeometry(1.75,.05,.38),lamps)
   light.position.set(x,4.09,j*2.12);scene.add(light)
  }
 }
 for(const x of [-5.7,-1.2,1.2,5.7])add(x,4.01,0,.095,.1,23.8,0x934534)
 // Moving light on the waterline and the transparent front of each tank.
 const rippleTime={value:0}
 const glass=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{t:rippleTime},
  vertexShader:`varying vec3 p,n;
   void main(){
    vec4 q=modelMatrix*vec4(position,1.);
    p=q.xyz;n=normal;
    gl_Position=projectionMatrix*viewMatrix*q;
   }`,
  fragmentShader:`varying vec3 p,n; uniform float t;
   void main(){
    vec3 v=normalize(cameraPosition-p);
    vec2 a=p.xz*17.;
    float ripple=sin(a.x+2.*t+sin(a.y*1.5+t))*.5+sin(a.y*2.-t*2.+sin(a.x+t))*.5;
    float edge=pow(1.-abs(dot(v,n)),3.);
    float spec=pow(max(0.,ripple),8.)*abs(n.y);
    float streak=pow(max(0.,cos((p.z+v.z*.62)*4.1+ripple*.06)),40.);
    float glint=spec+.32*streak+smoothstep(1.455,1.48,p.y+ripple*.012)*.22;
    gl_FragColor=vec4(vec3(.018,.24,.29)+vec3(.73,.87,.93)*(glint+edge*.43),.19+edge*.24+glint*.56);
    #include <colorspace_fragment>
   }`
 })
 const tank=new T.BoxGeometry(1.45,.58,1.32),pool=new T.BoxGeometry(.49,.115,1.32)
 const names=tourist?['영종수산','바다상회','해물 직판장','서해수산','꽃게상회','어부네','수산물 직판장','해안수산']:['진로수산','믿음수산','활어 직판장','영종수산 윤미네','대성수산','바다상회','선창횟집','활어회센터']
 const menus=['모둠회','광어 + 우럭','도미 + 농어','가리비 · 멍게']
 const panels=menus.map((m,i)=>{
  const o=board(scene,m,0,0,0,1.04,.33,0,['#ae382a','#c52f69','#57833b','#d08628'][i])
  scene.remove(o);return o
 })
 const species=['광어 · 우럭','참돔 · 농어','꽃게 · 대게','가리비 · 전복']
 const fish=[],vendors=[]
 const labels=['광어','우럭','참돔','꽃게','전복'].map(text=>{
  const label=board(scene,text,0,0,0,.48,.18,0,'#ffecaf','#832216')
  scene.remove(label)
  return label
 })
 for(const d of [-1,1])for(const middle of tourist?[false]:[false,true])for(let j=0;j<4;j++){
  const x=d*(tourist?2.57:middle?1.27:5.66),z=-7.2+j*4.8,face=middle?d:-d
  const i=(j+Number(d>0)*4+Number(middle)*2)%8
  const turn=face*Math.PI/2
  add(x+face*.77,1.92,z-2.29,.095,3.85,.16,0x394a56)
  for(let m=0;m<3;m++)add(x+face*.79,1.7+.12*m,z-2.29,.12,.055,.17,0xf8c344)
  add(x,1.95,z-2.29,.13,3.96,.14,steel)
  add(x,3.25,z,1.55,.95,4.55,i%2?0xb03330:0x095775)
  board(scene,names[i],x+.79*face,3.26,z,4.54,.91,turn,tourist?'#104c7e':i%2?'#a4372c':'#f4e8ca',tourist||i%2?'#fffaf3':'#183257')
  if(tourist){
   board(scene,species[i%4],x+.78*face,2.5,z,3.6,.53,turn,'#fff1c4','#293442')
   board(scene,'오늘의 활어',x+.2*face,1.76,z,.91,.35,turn,'#fcf7ef','#233245')
  }else{
   add(x,2.48,z,1.52,.61,4.53,0xf3ead8)
   panels.forEach((p,m)=>{
    const o=p.clone()
    o.rotation.y=turn;o.position.set(x+.79*face,2.51,z+(m-1.5)*1.1*face);scene.add(o)
   })
  }
  add(x,2.15,z,1.6,.07,4.56,ivory)
  const light=new T.Mesh(new T.BoxGeometry(.09,.07,4.3),lamps)
  light.position.set(x+.72*face,2.09,z);scene.add(light)
  // Stacked trays with ice and shellfish above the glass tanks.
  if(!tourist)for(let k=-2;k<=2;k++){
   const u=z+k*.86,c=k%2?0xb94834:0xc04735
   add(x+face*.21,1.565,u,.92,.07,.82,c)
   add(x+face*.67,1.627,u,.042,.14,.82,c)
   for(let n=0;n<10;n++){
    const a=x+face*(.05+.105*(n%5)),b=u-.19+.35*Math.floor(n/5)
    add(a,1.665+Math.sin(n)*.025,b,.128,.105,.25,[0xaaa790,0xb35638,0x5a5347,0xceb59d][(n+i)%4],.4*n,0,round)
   }
   const label=labels[k+2].clone()
   label.position.set(x+face*.54,1.784,u)
   label.rotation.y=turn
   scene.add(label)
  }
  if(!middle){
   const rear=tourist?4.96:7.65
   add(rear*d,1.19,z,1.12,2.35,4.68,0x37424a)
   for(let j=0;j<4;j++){
    const h=.42+.48*j
    add((rear-.72)*d,h,z,.6,.075,4.47,steel)
    for(let q=-3;q<=3;q++){
     add((rear-.66)*d,h+.19,z+q*.59,.46,.28,.52,[0xddd6c5,0xb14c32,0x34689c][(q+j+3)%3])
     add((rear-.9)*d,h+.19,z+q*.59,.022,.08,.27,ivory)
    }
   }
   add(7.68*d,1.1,z,1.26,2.16,4.38,0x99b1b8)
   for(let k=-2;k<3;k++)add(7.01*d,1.79,z+k*.79,.08,.65,.72,k%2?navy:ivory)
   if(j%2===0){
    const actor=avatar(scene,{id:vendors.length+3,senior:vendors.length%2,male:vendors.length%3===2?1:0,hair:vendors.length%3===2?'crop':'perm',top:'knit',topColor:[0x7a3b4a,0x3f5d73,0x6d6a4a][vendors.length%3],bottom:'wide',pants:0x2b2d31,shoe:0x24443a,apron:0x1f5f7a})
    vendors.push([actor,new T.Vector3((tourist?3.92:6.74)*d,0,z),d>0?Math.PI:0])
   }
  }
  for(let k=-1;k<=1;k++){
   const u=z+1.47*k
   // Shallow lower pools project into the aisle below the upper tanks.
   const lip=x+face*.91
   add(x,.4,u,1.53,.79,1.42,yellow)
   add(lip,.31,u,.52,.59,1.42,yellow)
   add(lip,.62,u,.55,.08,1.41,tourist?0xffd332:0xbb3925)
   for(const q of [-1,1])add(lip,.72,u+q*.68,.56,.19,.045,steel)
   add(lip+face*.265,.73,u,.027,.21,1.36,tourist?0x75bac3:0xba3323)
   if(tourist){
    for(const q of [-1,1]){
     add(lip,.694,u+.29*q,.335,.058,.48,0x625748,.16*q,0,round)
     add(lip,.69,u+.29*q-.25,.138,.032,.16,0x463b30,.23*q,0,round)
     for(const off of [-1,1])add(lip+off*.042,.727,u+.29*q+.14,.022,.016,.026,0x1c211f,0,0,round)
    }
   }else for(let j=0;j<21;j++){
    add(lip+.137*(j%3-1),.718,u+.175*(Math.floor(j/3)-3),.13,.086,.17,[0xbba382,0xeedfc5,0x8b8066][j%3],Math.sin(j)*.74,0,round)
   }
   add(x+face*.72,1.61,u,.052,.052,1.42,0xf6f4ed)
   add(x+face*.68,1.61,u+.57,.13,.073,.07,0x496282)
   add(x+face*.68,1.66,u+.57,.045,.043,.11,0xce3123)
   for(let j=-3;j<=3;j++)add(x+face*.73,1.52,u+.17*j,.009,.16,.012,0xabe4e4)
   for(const q of [-1,1])add(x+face*.745,1.18,u+q*.676,.05,.68,.05,tourist?steel:yellow)
   add(x,.84,u,1.56,.1,1.44,tourist?0x176ce1:yellow)
   if(!tourist){
    // Yellow-edged pools, an air hose and the vendors' red bowls and blue crates.
    for(const q of [-1,1])add(lip,.8,u+q*.68,.6,.06,.06,yellow)
    add(lip+face*.27,.84,u,.06,.06,1.42,yellow)
    for(let j=0;j<7;j++)add(x+face*(.78+.11*Math.sin(j*.52)),1.62-j*.13,u-.6+.02*j,.045,.15,.045,0x2f7fc4)
    if(k)add(lip+face*.05,.87,u+.33,.36,.13,.36,k>0?0xd0343a:0x2867c9,0,0,k>0?round:undefined)
   }
   add(x-face*.69,1.18,u,.06,.72,1.42,0x166c76)
   if(!tourist)add(x,1.53,u,1.55,.081,1.44,yellow)
   else add(x-face*.71,1.52,u,.09,.12,1.41,yellow)
   for(const off of [-.69,.69])add(x,1.18,u+off,1.49,.68,.044,0x8bcbcb)
   const water=new T.Mesh(tank,glass)
   water.position.set(x,1.19,u);scene.add(water)
   const shallow=new T.Mesh(pool,glass)
   shallow.position.set(lip,.72,u);scene.add(shallow)
   add(x+face*.771,.43,u,.022,.34,.75,0xe28c15)
   add(x+face*.79,.42,u,.026,.04,.55,ivory)
   if(k===0&&i%2){
    for(const n of [-1,1]){
     const a=x+.18*n,b=u+.31*n
     add(a,.993,b,.32,.167,.36,0x9e4b2d,0,0,round)
     for(const side of [-1,1]){
      for(let leg=-1;leg<=1;leg++){
       add(a+side*.211,.983,b+.088*leg,.204,.045,.034,0xc46b39,side*leg*.46,0,round)
      }
      add(a+side*.146,1.045,b-.187,.092,.092,.169,0xc05e30,.18*side,0,round)
     }
    }
   }else if(k===0){
    for(let n=0;n<20;n++){
     add(x+Math.sin(n*7)*.49,.93+n%3*.032,u+Math.cos(n*17)*.53,.23,.107,.145,n%2?0x73513c:0xb99778,n,0,round)
    }
   }else{
    for(let n=0;n<3;n++)fish.push({x,u,n,phase:i+k+n*2.09})
   }
  }
 }
 for(const z of [5,-5]){
  if(tourist){
   board(scene,'영종관광어시장   ·   활어회센터',0,3.3,z,3.4,.49,0,'#134e79')
   continue
  }
  board(scene,'활어  ·  해산물     ↑',-3.6,3.24,z,2.52,.54)
  board(scene,'회센터   2F   ↑',3.6,3.24,z,2.52,.54)
 }
 finish()
 const body=new T.SphereGeometry(1,20,14),v=body.attributes.position
 const scales=[]
 for(let i=0;i<v.count;i++){
  const y=v.getY(i),z=v.getZ(i),stripe=Math.sin(19*z)*.055
  const shade=.68-.44*y+stripe+.12*Math.sin(47*z+Math.sin(41*y))
  scales.push(shade,shade,shade*.95)
  v.setX(i,v.getX(i)*(.83+.27*z))
 }
 body.setAttribute('color',new T.Float32BufferAttribute(scales,3))
 const school=new T.InstancedMesh(body,new T.MeshStandardMaterial({vertexColors:true,metalness:.12,roughness:.34}),fish.length)
 const fins=new T.InstancedMesh(new T.ConeGeometry(1,1,4),new T.MeshStandardMaterial({color:0x434c51}),fish.length)
 const tails=new T.InstancedMesh(new T.ConeGeometry(1,1,4),new T.MeshStandardMaterial(),fish.length)
 const eyes=new T.InstancedMesh(new T.SphereGeometry(.018,6,4),new T.MeshBasicMaterial({color:0x101515}),2*fish.length)
 const tmp=new T.Object3D(),c=new T.Color()
 const air=new Float32Array(fish.length*30),bubbles=new T.BufferGeometry()
 bubbles.setAttribute('position',new T.BufferAttribute(air,3))
 const foam=new T.Points(bubbles,new T.PointsMaterial({color:0xd6ffff,size:.025,transparent:true,opacity:.75}))
 scene.add(school,tails,eyes,foam,fins)
 for(const o of [school,tails,eyes,foam,fins])o.frustumCulled=false
 fish.forEach(({n},i)=>{
  c.set([0x546575,0xb97459,0x34464c][n]);school.setColorAt(i,c);tails.setColorAt(i,c)
 })
 return {scene,tourist,move(p,x,z){
  // Two long aisles connected by cross aisles at either end.
  const clear=(x,z)=>Math.abs(z)>9.86||(tourist?Math.abs(x)<1.15:Math.abs(x)>2.61&&Math.abs(x)<4.29)
  const limit=tourist?2.8:5.92
  const a=T.MathUtils.clamp(p.x+x,-limit,limit),b=T.MathUtils.clamp(p.z+z,-11.23,11.23)
  if(clear(a,p.z))p.x=a
  if(clear(p.x,b))p.z=b
 },update(time,dt){
  rippleTime.value=time
  for(const [actor,p,a] of vendors)actor(p,a,0,'walk',dt,true)
  fish.forEach(({x,u,n,phase},i)=>{
   const a=time*.95+phase,y=1.05+n*.14+.05*Math.sin(a*2)
   const yaw=Math.atan2(.35*Math.cos(a),-.39*Math.sin(a))
   tmp.position.set(x+.35*Math.sin(a),y,u+.39*Math.cos(a))
   tmp.scale.set(.065,.094,.221);tmp.rotation.set(0,yaw,0);tmp.updateMatrix()
   school.setMatrixAt(i,tmp.matrix)
   tmp.translateY(.083);tmp.scale.set(.013,.072,.103);tmp.updateMatrix()
   fins.setMatrixAt(i,tmp.matrix);tmp.translateY(-.083)
   tmp.scale.setScalar(1);tmp.translateZ(.131)
   tmp.translateX(-.043);tmp.updateMatrix();eyes.setMatrixAt(i*2,tmp.matrix)
   tmp.translateX(.086);tmp.updateMatrix();eyes.setMatrixAt(i*2+1,tmp.matrix)
   tmp.translateX(-.043);tmp.translateZ(-.335)
   tmp.rotation.set(Math.PI/2,yaw+.42*Math.sin(9*time+i),0,'YXZ')
   tmp.scale.set(.035,.116,.103);tmp.updateMatrix();tails.setMatrixAt(i,tmp.matrix)
   for(let j=0;j<10;j++){
    const q=3*(i*10+j)
    air[q]=x+.46+.033*Math.sin(time*4+j);air[q+1]=.94+.52*((time*.75+j*.1+phase+5)%1);air[q+2]=u+.47+n*.038
   }
  })
  fins.instanceMatrix.needsUpdate=school.instanceMatrix.needsUpdate=tails.instanceMatrix.needsUpdate=eyes.instanceMatrix.needsUpdate=true
  bubbles.attributes.position.needsUpdate=true
 }}
}
