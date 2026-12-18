import * as T from '../../node_modules/three/build/three.module.js'
const {sin,cos,PI}=Math
export function airliner(color){
 const jet=new T.Group(),white=0xf3f4f6,navy=0x21344a
 function add(geo,c,x=0,y=0,z=0){
  const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,side:T.DoubleSide}))
  m.position.set(x,y,z);jet.add(m);m.castShadow=true;return m
 }
 function tube(x,y,z,r,len,c){
  const m=add(new T.CylinderGeometry(r,r,len,20),c,x,y,z);m.rotation.z=PI/2;return m
 }
 const body=new T.LatheGeometry([[-28,.14],[-23,1.3],[-16,2.65],[17,2.65],[21,2.46],[24,1.94],[26,1.1],[26.7,.15]].map(([x,r])=>new T.Vector2(r,x)),36)
 body.rotateZ(-PI/2);add(body,white)
 function foil(vertices,c){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices.flat(),3));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();add(g,c)
 }
 for(const d of [-1,1]){
  foil([[6,0,0],[-9,1.8,d*27],[-11,1.8,d*27],[-8,-1,0]],0xc6d1d7)
  foil([[-9,1.8,d*27],[-10,4,d*28],[-11,4,d*28],[-11,1.8,d*27]],color)
  foil([[-18,.5,0],[-25,1,d*10],[-27,1,d*10],[-24,0,0]],white)
  tube(3,-1.65,d*9,1.6,5,color);tube(5.57,-1.65,d*9,1.56,.2,0xb7c3cc);tube(5.7,-1.65,d*9,1.34,.1,navy)
  for(let i=-15;i<19;i++)add(new T.BoxGeometry(.4,.51,.12),navy,i,.47,d*2.59)
  const visor=add(new T.BoxGeometry(3.1,.85,.18),navy,23,1,d*1.86);visor.rotation.y=d*.19
 }
 foil([[-16,2,0],[-23,10,0],[-26,10,0],[-25,0,0]],color)
 const gear=new T.Group();jet.add(gear)
 for(const [x,z] of [[19,0],[-4,3],[-4,-3]]){
  gear.add(add(new T.BoxGeometry(.27,3,.28),navy,x,-3.2,z))
  const wheel=add(new T.CylinderGeometry(.61,.61,.8,14),0x171923,x,-4.7,z);wheel.rotation.x=PI/2;gear.add(wheel)
 }
 return {jet,gear}
}
export function airfield(scene,paths,sites){
 const flights=[]
 for(const [i,path] of paths.entries()){
  const [x,z]=path[0],[u,v]=path.at(-1),L=Math.hypot(u-x,v-z)
  if(L<2000)continue
  const a=Math.atan2(v-z,u-x),g=new T.Group()
  g.position.set(x,0,z);g.rotation.y=-a;scene.add(g)
  const marks=[],o=new T.Object3D()
  function stripe(s,r,l,w,c=0xf9faf8,h=.018){
   o.position.set(s,h/2-.08,r);o.scale.set(l,h,w);o.updateMatrix();marks.push([o.matrix.clone(),new T.Color(c)])
  }
  stripe(L/2,0,L,60,0x3b424c)
  for(let s=80;s<L-70;s+=60)stripe(s,0,30,.95,0xffffff,.04)
  for(const d of [-1,1]){
   stripe(L/2,d*28,L,.65,0xffffff,.04)
   for(let s=10;s<L;s+=55)stripe(s,d*30,.7,.7,0xffefbc,.52)
   for(const end of [0,L]){
    const dir=end?-1:1
    for(let j=0;j<8;j++)stripe(end+dir*32,d*(2+j*3),32,1.9,0xffffff,.04)
    for(let j=1;j<=6;j++)stripe(end+dir*j*150,d*13,j===2?45:22,j===2?6:2,0xffffff,.04)
   }
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),marks.length)
  marks.forEach(([m,c],j)=>{mesh.setMatrixAt(j,m);mesh.setColorAt(j,c)});g.add(mesh)
  const {jet,gear}=airliner([0x3788b9,0xc74d43,0x166992,0x594ca9][i%4]);g.add(jet)
  const shadow=new T.Mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:0x11151b,transparent:true,opacity:.5}))
  shadow.rotation.x=-PI/2;shadow.scale.set(27,9,1);g.add(shadow)
  const view=[x,20,z,a,.02,'활주로 · '+(i%2?'착륙':'이륙')]
  if(i<4)sites[i<2?0:1].views.push(view)
  flights.push(t=>{
   const f=((t+i*7+21)%56)/56,landing=i%2
   const s=L*(landing?1-(1-f)**1.35:f**1.35)
   const y=Math.max(0,landing?.42*L-s:s-.43*L)*.105
   jet.position.set(s,5.31+y,0);jet.rotation.z=(landing?.045:.12)*Math.min(1,(y+2)/12)
   gear.visible=y<42;shadow.position.set(s,.04,0);shadow.material.opacity=.5*Math.exp(-y/25)
   view[0]=x+(s+40)*cos(a)-70*sin(a);view[2]=z+(s+40)*sin(a)+70*cos(a)
   view[1]=y+19;view[3]=a+Math.atan2(-70,-40);view[4]=-.115
  })
 }
 return t=>flights.forEach(update=>update(t))
}
