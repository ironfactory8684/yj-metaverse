import * as T from '../../node_modules/three/build/three.module.js'
import {southern,ridges,relief,village} from './south.js'
export function buildSouth(scene,data,car){
 let seed=482
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const block=new T.BoxGeometry(),stone=new T.DodecahedronGeometry(1,0),ball=new T.SphereGeometry(1,12,8)
 const o=new T.Object3D(),batches=new Map(),white=0xedece0,steel=0x576877
 function put(x,y,z,w,h,d,c,a=0,g=block,roll=0){
  o.position.set(x,y,z);o.rotation.set(0,-a,roll,'YXZ');o.scale.set(w,h,d);o.updateMatrix()
  const key=[g.id,Math.floor(x/450),Math.floor(z/450)].join()
  if(!batches.has(key))batches.set(key,{g,list:[]})
  batches.get(key).list.push([o.matrix.clone(),new T.Color(c)])
 }
 for(const [path,width,kind] of data.crossings){
  for(let i=1;i<path.length;i++){
   const [x,z]=path[i-1],[u,v]=path[i],a=Math.atan2(v-z,u-x),l=Math.hypot(u-x,v-z)
   function part(t,y,r,w,h,d,c){
    put(x+(u-x)*t-r*Math.sin(a),y,z+(v-z)*t+r*Math.cos(a),w,h,d,c,a)
   }
   if(kind==='sand'){
    // Feather the exposed sand into the sea, outside the walkable centre.
    const points=[],colors=[],faces=[]
    const count=Math.ceil(l/2)
    for(let j=0;j<=count;j++){
     const t=j/count,X=x+t*(u-x),Z=z+t*(v-z)
     const band=width*.5+2+1.4*Math.sin(X*.23)+1.1*Math.sin(Z*.52)
     for(const [r,y,c] of [[-band-6,-1.86,0x867660],[-band,-.29,0x927959],[-5,-.17,0xcdb186],[2,-.09,0xe2c596],[band,-.32,0xa9906e],[band+6,-1.86,0x786b59]]){
      const k=points.length/3
      points.push(X-r*Math.sin(a),y,Z+r*Math.cos(a))
      colors.push(...new T.Color(c).multiplyScalar(.82+rnd()*.18).toArray())
      if(k>=6&&k%6)faces.push(k-7,k-1,k,k-7,k,k-6)
     }
     for(const s of [-1,1]){
      const b=.3+rnd()**3*1.6,r=s*(band-1+rnd()*5)
      put(X-r*Math.sin(a),-.87,Z+r*Math.cos(a),b*1.3,b,b*.86,0x726350,rnd(),stone)
     }
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(points,3))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.setIndex(faces);g.computeVertexNormals()
    scene.add(new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})))
    continue
   }
   if(kind!=='road')part(.5,-.41,0,l+.7,.78,width,kind==='bridge'?0xb08966:0xadaaa3)
   const n=Math.ceil(l/3)
   for(const s of [-1,1]){
    const r=s*(width/2-.12)
    for(const y of [.42,.78,1.08])part(.5,y,r,l+.3,.07,.07,white)
    for(let j=0;j<n;j++)part(j/n,.46,r,.13,1.26,.13,steel)
    if(kind==='bridge'){
     part(.5,-.49,r,l+.5,.75,.35,0x35778f)
     part(0,-1.2,r,.7,2,.78,steel)
     if(i%2===0)part(.5,1.12,r,2,.52,.17,0xf09134)
    }
   }
  }
 }
 const trailPoints=[]
 for(const path of data.trails){
  for(let i=1;i<path.length;i++){
   const [x,z]=path[i-1],[u,v]=path[i],dx=u-x,dz=v-z,l=Math.hypot(dx,dz)
   if(l<.1)continue
   const n=Math.ceil(l/2)
   const pt=(k,s)=>{
    const a=x+dx*k/n-s*dz/l,b=z+dz*k/n+s*dx/l
    return [a,Math.max(-.13,relief(a,b)-.05),b]
   }
   for(let k=0;k<n;k++){
    const a=pt(k,-1),b=pt(k,1),c=pt(k+1,1),d=pt(k+1,-1)
    trailPoints.push(...a,...b,...c,...a,...c,...d)
   }
  }
 }
 const trail=new T.BufferGeometry()
 trail.setAttribute('position',new T.Float32BufferAttribute(trailPoints,3))
 scene.add(new T.Mesh(trail,new T.MeshBasicMaterial({color:0xb6a07c,side:T.DoubleSide})))
 for(const [x,z,w,d,h] of ridges){
  const g=new T.PlaneGeometry(w*2,d*2,80,80)
  g.rotateX(-Math.PI/2)
  const p=g.attributes.position
  for(let i=0;i<p.count;i++){
   const y=relief(x+p.getX(i),z+p.getZ(i))
   p.setY(i,y>.01?y-.19:-.45)
  }
  g.computeVertexNormals()
  const m=new T.Mesh(g,new T.MeshLambertMaterial({color:0x557444}))
  m.position.set(x,0,z);scene.add(m)
  for(let i=0;i<260;i++){
   const r=.94*Math.sqrt(rnd()),a=rnd()*6.28
   const u=x+w*r*Math.cos(a),v=z+d*r*Math.sin(a),y=relief(u,v)
   const size=Math.min(w/18,2+rnd()*2)
   put(u,y+1.7,v,.2,4,.2,0x584339)
   put(u,y+3+size*.52,v,size,size*1.1,size,[0x354f36,0x526c37,0x637c49][i%3],a,stone)
  }
 }
 function rocks(x,z,count,size){
  for(let i=0;i<count;i++){
   const r=rnd()*size,a=rnd()*6.28,b=.5+rnd()*2.5
   put(x+Math.cos(a)*r,-.7,z+Math.sin(a)*r,b,b*rnd()*1.6,b*.8,[0x645951,0x78695e,0x514c48][i%3],a,stone)
  }
 }
 for(const p of [[-10882,5470],[-10772,5579],[-9185,9638],[-5279,13069],[-8055,11600],[-6574,7569]])rocks(...p,63,21)
 for(let i=0;i<7;i++)put(-10878+i*.63,1.9+i*.31,5473+Math.sin(i),2.1,4+i*.55,2.2,i%2?0x65574e:0x776153,i,stone,.15)
 // Parking and power lines beside Seonnyeobawi-ro.
 put(-10804,-.14,5364,98,.16,34,0x898783,.76)
 for(let i=0;i<24;i++){
  const x=-10831+i*2.35,z=5341+i*2.25
  put(x,-.04,z,.09,.03,5,white,.76)
  if(i%3){
   const vehicle=car([0x435061,white,0x942c24,0xc5c1b7][i%4])
   vehicle.position.set(x+1.2,0,z+1.1);vehicle.rotation.y=.81;scene.add(vehicle)
  }
 }
 for(let i=0;i<6;i++){
  const x=-10862+i*20,z=5366+i*19.5
  put(x,5,z,.29,10.6,.29,steel)
  if(i<5)for(const j of [-.4,.4])put(x+10+j,10,z+9.75,28,.05,.05,steel,.773)
 }
 for(let i=0;i<7;i++){
  const x=-10847+i*14,z=5320+i*13,h=7+3*(i%3)
  put(x,h/2-.15,z,17,h,14,[0xaf7355,white,0x878583][i%3],.756)
  for(let y=1.6;y<h-1;y+=3)put(x-4.9,y,z+5.2,16,2.2,.3,0x395369,.756)
 }
 // Working pier, moorings and fishing boats.
 for(let i=0;i<6;i++){
  const x=-6638+8*i,z=7558+11*i,c=[0x3075a3,0xb54e37,0x488577][i%3]
  put(x,-1,z,7,1.5,2.3,c,.95,ball)
  put(x,-.42,z,10,.74,3.8,white,.95)
  put(x,1,z,3.3,2.3,3,white,.95)
  put(x,1.5,z,3.4,.75,3.12,0x234458,.95)
  put(x,2.3,z,4,.16,3.6,c,.95)
  put(x,4,z,.09,4,.09,steel)
  put(x,5.3,z,1.6,.12,.13,white)
 }
 for(const [i,[x,z]] of village.entries()){
  const h=i%3===0?6.3:3.4
  put(x,h/2-.15,z,9,h,7,i%3===0?0xd6c39a:0xe0ded3)
  for(let y=1.5;y<h;y+=3){
   for(const side of [-1,1]){
    put(x+side*4.54,y,z,.1,1.42,4.8,0x42637c)
    put(x,y,z+side*3.54,6.8,1.42,.1,0x42637c)
   }
  }
  for(const s of [-1,1])put(x+s*2.45,h+.58,z,5.24,.28,7.8,[0x39729c,0xa85839,0x537f6a][i%3],0,block,-s*.31)
 }
 // Hana-gae stilt huts.
 for(let i=0;i<13;i++){
  const z=11400+9*i,x=-7955-7*Math.sin(i*.33)
  for(const dx of [-2,2])for(const dz of [-2,2])put(x+dx,.6,z+dz,.22,2,.22,steel)
  put(x,2.8,z,5.5,2.8,5.5,0xddd1ac)
  put(x-2.8,2.7,z,.1,1.8,3.7,0x395267)
  put(x,4.3,z,6.3,.35,6.2,[0xbf5438,0x477494,0x48735b][i%3])
  put(x-3.6,1.3,z,2,.2,5.6,0xad784c)
 }
 const mat=new T.MeshLambertMaterial()
 for(const {g,list} of batches.values()){
  const m=new T.InstancedMesh(g,mat,list.length)
  list.forEach(([matrix,c],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,c)})
  scene.add(m)
 }
 southern[0].views[1]=[-10862,2,5366,.76,0,'선녀바위로']
 southern[1].views[1]=[-6620,2,7554,2.53,0,'거잠포 부두']
 southern[2].views[1]=[-8010,2,11545,1.92,0,'하나개해변']
 southern[3].views[1]=[-5290,22,12980,.24,-.17,'소무의도 마을']
 southern[4].views[1]=[-9025,2,9707,-2.79,0,'실미도 바닷길']
}
