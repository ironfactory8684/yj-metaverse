import * as T from '../../node_modules/three/build/three.module.js'
import {streetLights} from '../environment/city-lights.js'
import {angle,origin,world,trackName,trackWidth,courses,circle,multiple,dynamic,offroad,site} from './bmw-layout.js'

// Façade proportions follow the 2014 press photographs, roof outlines the
// satellite imagery. (u,v) are metres along and behind the visitor façade.
const {PI,hypot}=Math
function view(u,h,v,yaw,pitch,title){
 const [x,z]=world(u,v)
 return [x,h,z,yaw-angle,pitch,title]
}
export const bmwViews=[null,
 view(33,3.6,-57,PI/2-.13,.045,'BMW 드라이빙 센터'),
 [-1590,215,2925,.33,-.56,'센터 전경'],
 [-1095,24,3085,1.36,-.27,'드라이빙 트랙'],
 view(-52,3.2,-22,.93,.03,'서비스 센터')
]
const inside=([x,z],ring)=>ring.reduce((hit,[a,b],i)=>{
 const [c,d]=ring.at(i-1)
 return (b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a?!hit:hit
},false)
function resample(path,step){
 const out=[]
 for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[u,v]=path[i],n=Math.max(1,Math.round(hypot(u-x,v-z)/step))
  for(let k=0;k<n;k++)out.push([x+(u-x)*k/n,z+(v-z)*k/n])
 }
 return [...out,path.at(-1)]
}
function texture(w,h,paint,repeat=true){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 paint(canvas.getContext('2d'),w,h)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 if(repeat)map.wrapS=map.wrapT=T.RepeatWrapping
 return map
}
function roundel(c,x,y,r){
 c.save();c.translate(x,y);c.scale(r/250,r/250)
 c.fillStyle='#111923';c.beginPath();c.arc(0,0,250,0,PI*2);c.fill()
 for(let i=0;i<4;i++){
  c.fillStyle=i%2?'#fff':'#0084cf';c.beginPath();c.moveTo(0,0);c.arc(0,0,160,0,PI/2);c.fill();c.rotate(PI/2)
 }
 c.font='bold 78px Arial';c.fillStyle='white';c.textAlign='center'
 for(let i=-1;i<=1;i++){c.save();c.rotate(i*.72);c.fillText('BMW'[i+1],0,-178);c.restore()}
 c.restore()
}
function mini(c,x,y,r){
 c.save();c.translate(x,y);c.scale(r/100,r/100)
 c.strokeStyle='#16191d';c.lineWidth=11
 for(const s of [-1,1])for(let i=0;i<4;i++){
  c.beginPath();c.moveTo(s*90,-45+i*28);c.lineTo(s*(215-i*27),-45+i*28);c.stroke()
 }
 c.fillStyle='#fff';c.beginPath();c.arc(0,0,92,0,PI*2);c.fill();c.stroke()
 c.fillStyle='#16191d';c.font='bold 66px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('MINI',0,4,150)
 c.restore()
}

export function drivingCenter(scene,car,data){
 const group=new T.Group();group.name='bmw-driving-center'
 scene.add(group)
 const white=0xf1f2f0,steel=0x2a3138,red=0xc93a3c,concrete=0xb9bab6
 const frame=new T.Matrix4().makeRotationY(angle).setPosition(origin[0],0,origin[1])
 const blocks=[],shrubs=[],obj=new T.Object3D()
 function put(x,y,z,w,h,d,color,a=0,tilt=0,local=true){
  obj.position.set(x,y,z);obj.rotation.set(tilt,a,0,'YXZ');obj.scale.set(w,h,d);obj.updateMatrix()
  const m=obj.matrix.clone()
  blocks.push([local?m.premultiply(frame):m,color])
 }
 // Box from building-axis extents.
 const box=(u0,u1,h0,h1,v0,v1,color)=>put((u0+u1)/2,(h0+h1)/2,(v0+v1)/2,u1-u0,h1-h0,v1-v0,color)

 // ---- merged surfaces, one mesh per material ----
 const batches=new Map()
 function tri(mat,a,b,c,color){
  if(!batches.has(mat))batches.set(mat,{p:[],uv:[],c:[]})
  const t=batches.get(mat),rgb=new T.Color(color??0xffffff).toArray()
  for(const [x,y,z,s,r] of [a,b,c]){t.p.push(x,y,z);t.uv.push(s,r);t.c.push(...rgb)}
 }
 const noise=(base,spread,spots)=>texture(256,256,(c,w,h)=>{
  c.fillStyle=base;c.fillRect(0,0,w,h)
  let seed=7;const r=()=>(seed=seed*16807%2147483647)/2147483647
  for(let i=0;i<spots.length*70;i++){
   const x=r()*w,y=r()*h,q=8+r()*26
   c.globalAlpha=.10;c.fillStyle=spots[i%spots.length]
   // Repeat blots over the edges, otherwise the tile shows a seam.
   for(const dx of [-w,0,w])for(const dy of [-h,0,h]){c.beginPath();c.ellipse(x+dx,y+dy,q,q*.6,i,0,PI*2);c.fill()}
  }
  c.globalAlpha=1
  const img=c.getImageData(0,0,w,h)
  for(let i=0;i<img.data.length;i+=4){const n=(r()-.5)*spread;for(let k=0;k<3;k++)img.data[i+k]+=n}
  c.putImageData(img,0,0)
 })
 // Stack coplanar ground layers by depth bias so aerial views do not shimmer.
 const flat=(map,layer,extra)=>new T.MeshLambertMaterial({map,vertexColors:true,polygonOffset:true,polygonOffsetFactor:-.5*layer,polygonOffsetUnits:-4*layer,...extra})
 const soil=flat(noise('#9c8a66',26,['#6f7a3c','#b09a72','#7f6a48','#87894f']),1)
 const tarmac=noise('#fff',30,['#ddd','#c8c8c8'])
 const apron=flat(tarmac,2),lane=flat(tarmac,2.5),pad=flat(tarmac,3),road=flat(tarmac,4),paint=flat(null,6)
 function poly(ring,y,mat,color,holes=[]){
  const shape=ring.map(p=>new T.Vector2(...p)),cut=holes.map(h=>h.map(p=>new T.Vector2(...p)))
  const all=[...ring,...holes.flat()].map(([x,z])=>[x,y,z,x/14,z/14])
  for(const [a,b,c] of T.ShapeUtils.triangulateShape(shape,cut))up(mat,all[a],all[b],all[c],color)
 }
 function up(mat,a,b,c,color){
  const s=(b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0])
  s<0?tri(mat,a,b,c,color):tri(mat,a,c,b,color)
 }
 const rect=(u0,u1,v0,v1)=>[[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(p=>world(...p))
 // Strip between two signed offsets (right positive) with mitred joints.
 function ribbon(path,from,to,y,mat,color,keep){
  const closed=path[0]+''===path.at(-1)+'',n=path.length-1
  const sides=path.map((p,i)=>{
   const a=path[i?i-1:closed?n-1:0],b=path[i<n?i+1:closed?1:n],l=hypot(b[0]-a[0],b[1]-a[1])||1
   const x=(b[0]-a[0])/l,z=(b[1]-a[1])/l
   return [from,to].map(o=>{const q=[p[0]-z*o,p[1]+x*o];return [q[0],y,q[1],q[0]/14,q[1]/14]})
  })
  for(let i=0;i<n;i++){
   if(keep&&!keep(i))continue
   const c=typeof color==='function'?color(i):color
   up(mat,sides[i][0],sides[i][1],sides[i+1][0],c);up(mat,sides[i][1],sides[i+1][1],sides[i+1][0],c)
  }
 }

 // ---- circuit ----
 poly(site,-.035,soil)
 poly([[-1545,2952],[-1464,2895],[-1392,3000],[-1436,3034],[-1478,3012]],-.02,apron,0xb3aa98)
 poly(rect(-48,108,-74,162),-.015,apron,0x55585b)
 poly(multiple,.01,pad,0x393c40)
 poly(dynamic,.01,pad,0x34373b)
 poly(offroad,-.01,flat(noise('#b9a582',30,['#a08a66','#cdbb98']),3))
 const disc=r=>Array.from({length:72},(_,i)=>[circle.x+r*Math.cos(i*PI/36),circle.z+r*Math.sin(i*PI/36)])
 for(const [a,b,color] of [[circle.outer,32,0x5a5d60],[32,20,0x34383c],[20,circle.inner,0x4a4e51]])poly(disc(a),.01,pad,color,[disc(b)])
 poly(disc(circle.inner),.02,soil,0xd2d6a8)
 ribbon([...disc(circle.outer),disc(circle.outer)[0]],-.12,.12,.03,paint,0xe5e5df)
 // The mapped service lanes, redrawn above the site surface.
 for(const [name,type,,,,path] of data.roads)if(type==='service'&&name!==trackName&&path.some(p=>inside(p,site)))ribbon(path,-3,3,.005,lane,0x5b5e61)
 const lines=courses.map(p=>resample(p,2)),half=trackWidth/2
 for(const p of lines)ribbon(p,-half,half,.02,road,0x55575a)
 const joins=[[-1207.6,2736.5],[-1219.7,2782.8],[-1144,3088.6]]
 lines.forEach((p,k)=>{
  if(k>3)return // the last two courses only join service lanes
  const closed=k===0,n=p.length-1
  const at=i=>p[closed?(i+n)%n:Math.max(0,Math.min(n,i))]
  const bend=p.map((_,i)=>{
   const a=at(i-8),b=at(i),c=at(i+8)
   const x=b[0]-a[0],z=b[1]-a[1],u=c[0]-b[0],v=c[1]-b[1]
   return Math.atan2(x*v-z*u,x*u+z*v)/16
  })
  const side=(i,o)=>{const a=at(i-1),b=at(i+1),l=hypot(b[0]-a[0],b[1]-a[1])||1;return [p[i][0]-(b[1]-a[1])/l*o,p[i][1]+(b[0]-a[0])/l*o]}
  const clear=(q,r)=>lines.every((other,j)=>j===k||other.every(([x,z])=>hypot(x-q[0],z-q[1])>r))&&joins.every(([x,z])=>hypot(x-q[0],z-q[1])>7)
  for(const s of [-1,1]){
   const open=p.map((_,i)=>clear(side(i,s*half),half-.1))
   ribbon(p,s*(half-.3),s*(half-.12),.035,paint,0xeceae2,i=>open[i])
   ribbon(p,s*half,s*(half+1.1),.045,paint,i=>i%2?red:0xf2f0ea,i=>open[i]&&s*bend[i]>.006)
   // Delineator posts pass close by, which is what makes speed readable from the car.
   if(k===0)for(let i=0;i<n;i+=5)if(open[i]){const q=side(i,s*(half+1.9));if(clear(q,half+1.2)&&!inside(q,dynamic)&&!inside(q,multiple)){put(q[0],.36,q[1],.13,.72,.13,i%2?red:0xf4f4f0,0,0,false);put(q[0],.05,q[1],.4,.1,.4,0x26292c,0,0,false)}}
   // Guard rails follow the run-off, omitted where another course is close.
   for(let i=0;i<n;i+=2){
    const a=side(i,s*13),b=side(Math.min(n,i+2),s*13)
    const local=[a[0]-origin[0],a[1]-origin[1]],u=local[0]*Math.cos(angle)-local[1]*Math.sin(angle),v=local[0]*Math.sin(angle)+local[1]*Math.cos(angle)
    if(!inside(a,site)||u>-48&&u<190&&v>-74&&v<162||inside(a,multiple)||inside(a,dynamic)||hypot(a[0]-circle.x,a[1]-circle.z)<circle.outer+4)continue
    if(joins.some(([x,z])=>hypot(x-a[0],z-a[1])<20)||lines.some(l=>l.some(([x,z])=>hypot(x-a[0],z-a[1])<12.9)))continue
    const w=hypot(b[0]-a[0],b[1]-a[1]),yaw=Math.atan2(a[1]-b[1],b[0]-a[0])
    if(w>8)continue
    put((a[0]+b[0])/2,.68,(a[1]+b[1])/2,w+.1,.31,.07,0xb4bbc0,yaw,0,false)
    put(a[0],.4,a[1],.12,.8,.14,0x858d92,yaw,0,false)
   }
  }
 })
 // Timing gantry and start line on the 600 m straight.
 {
  const i=lines[0].reduce((best,q,j,l)=>hypot(q[0]+1091,q[1]-3061)<hypot(l[best][0]+1091,l[best][1]-3061)?j:best,0)
  const [x,z]=lines[0][i],[u,v]=lines[0][i+1],yaw=Math.atan2(z-v,u-x),c=Math.cos(yaw),s=Math.sin(yaw)
  const across=(o,y,w,h,d,color)=>put(x+s*o,y,z+c*o,d,h,w,color,yaw,0,false)
  for(const o of [-11.5,11.5])across(o,3.7,.55,7.4,.55,0xd7dadb)
  for(const y of [6.4,7.6])across(0,y,23.5,.16,.8,0xd7dadb)
  across(0,7,12,1.25,.35,white)
  for(let o=-11;o<=11;o+=1.1)across(o,7,.09,1.2,.09,0xc5c9ca)
  across(0,.04,trackWidth-.6,.02,.5,0xf2f0ea)
 }
 for(const [px,py] of [[905,10],[940,10],[970,20],[905,45],[935,42],[964,48],[990,52],[917,74],[950,75],[962,102],[990,100],[960,131],[990,127],[993,156]]){
  const x=-1190+(px-750)/4.22,z=3100+(py-550)/4.22
  put(x,1.7,z,.3,3.4,.3,0x8d9498,0,0,false);put(x,3.6,z,5.6,.14,5.6,0x1c2a45,angle,.45,false)
 }
 for(const [x,z] of [[673,412],[762,580],[660,608],[780,263],[770,648],[347,550]].map(([x,z])=>[-1270+(x-750)*.474,2890+(z-550)*.474])){
  put(x,1.5,z,6,3,3.6,white,angle,0,false);put(x,1.7,z,6.1,1.1,3.7,0x34454f,angle,0,false);put(x,3.05,z,6.6,.16,4.2,concrete,angle,0,false)
 }
 for(const [px,py] of [[392,735],[425,765],[447,722]])put(-1270+(px-750)*.474,3,2890+(py-550)*.474,24,.15,5.5,0x5a87c4,angle,0,false)
 const mounds=new T.SphereGeometry(1,20,10,0,PI*2,0,PI/2),earth=new T.MeshLambertMaterial({color:0xa8946f})
 for(const [x,z,a,b,h] of [[-1231,3216,13,5,2.6],[-1252,3214,9,4,1.5],[-1240,3190,14,5,1.3],[-1210,3172,8,4,1.6],[-1274,3222,9,5,1.2]]){
  const m=new T.Mesh(mounds,earth);m.position.set(x,-.05,z);m.scale.set(a,h,b);m.rotation.y=angle;m.receiveShadow=m.castShadow=true;group.add(m)
 }

 // ---- building shell ----
 const panel=new T.MeshStandardMaterial({roughness:.55,side:T.DoubleSide,vertexColors:true,map:texture(512,128,(c,w,h)=>{
  c.fillStyle='#f3f3f0';c.fillRect(0,0,w,h);c.fillStyle='#aeb1af';c.fillRect(0,0,w,3);c.fillRect(0,0,2,h)
 })})
 const ribbonGlass=new T.MeshStandardMaterial({roughness:.2,metalness:.25,side:T.DoubleSide,vertexColors:true,map:texture(128,256,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#6b8290');g.addColorStop(1,'#26323b')
  c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#20262b';c.fillRect(0,0,5,h);c.fillRect(0,h*.68,w,6);c.fillRect(0,0,w,5)
 })})
 const glass=new T.MeshStandardMaterial({color:0x47616f,roughness:.08,metalness:.2,transparent:true,opacity:.5,depthWrite:false,side:T.DoubleSide})
 const roofing=new T.MeshLambertMaterial({vertexColors:true,map:tarmac,side:T.DoubleSide})
 const glow=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 // Vertical face between two plan points. UVs are in panels or window bays.
 function wall(u0,v0,u1,v1,h0,h1,mat=panel,color){
  const [x,z]=world(u0,v0),[a,b]=world(u1,v1),l=hypot(u1-u0,v1-v0)
  const bays=Math.max(1,Math.round(l/(mat===panel?3:2.23)))
  const t0=mat===panel?h0/.75:0,t1=mat===panel?h1/.75:1
  const p=[[x,h0,z,0,t0],[a,h0,b,bays,t0],[a,h1,b,bays,t1],[x,h1,z,0,t1]]
  tri(mat,p[0],p[1],p[2],color);tri(mat,p[0],p[2],p[3],color)
 }
 function slab(u0,u1,v0,v1,h,mat,color){poly(rect(u0,u1,v0,v1),h,mat,color)}
 const eaves=8.65,top=10.4

 // Front: solid end bay, seventy metres of recessed curtain wall, open terrace.
 wall(0,0,96,0,eaves,top)
 wall(0,0,16.7,0,0,eaves);wall(16.7,0,16.7,1,0,eaves)
 slab(16.7,96,-.02,20,eaves,roofing,0xf4f3ee)
 wall(16.7,1,83.7,1,0,eaves,glass);wall(83.7,1,83.7,20,0,eaves,glass)
 for(let i=0;i<=30;i++)box(16.7+i*2.233-.045,16.7+i*2.233+.045,0,eaves,.86,1.04,steel)
 for(let i=1;i<9;i++)box(83.62,83.8,0,eaves,1+i*2.233-.04,1+i*2.233+.04,steel)
 for(const h of [.1,4.05,5.4,8.6]){box(16.7,83.7,h-.05,h+.05,.86,1.04,steel);box(83.62,83.8,h-.05,h+.05,1,20,steel)}
 // Lit hall behind the glass.
 slab(16.7,83.7,1,15,.05,glow,0xc8c2b4);wall(16.7,15,83.7,15,0,eaves,glow,0xdccfae);wall(16.7,1,16.7,15,0,eaves,glow,0xd2c6a8)
 box(48,83.6,4.3,4.75,7,15,0xe9e6de)
 wall(35.1,8,41,8,.05,3.2,glow,0x17181c)
 for(const [i,c] of [0x59c2ed,0x233f91,0xe12b40].entries())wall(39.9-i*.35,7.95,39.6-i*.35,7.95,2.3,2.9,glow,c)
 for(const u of [24,34.7,45.7,56.8,67.4,78.5])box(u-.4,u+.4,0,eaves,2.2,3,0xf0eee8)
 for(let i=0;i<30;i++)slab(17.5+i*2.233,18.1+i*2.233,1.8,2.4,eaves-.03,glow,0xfff6dc)
 for(const [i,u] of [29,51,59,71].entries()){
  const o=car([white,steel,0x1c3f7a,red][i]);o.position.set(u,.06,5.2);o.rotation.y=PI/2+.3;o.applyMatrix4(frame);group.add(o)
 }
 // First-floor balcony wraps the corner; the roof oversails it on one pier line.
 box(67.4,83.7,4,5.5,-.6,1,white);box(83.7,96,4,5.5,-.6,20,white)
 wall(67.4,-.62,96,-.62,4,5.5);wall(96.02,-.6,96.02,20,4,5.5);wall(96,0,96,20,eaves,top)
 wall(67.6,-.5,95.9,-.5,5.5,6.7,glass);wall(95.9,-.5,95.9,20,5.5,6.7,glass)
 box(67.6,95.9,6.68,6.74,-.54,-.46,concrete);box(95.86,95.94,6.68,6.74,-.5,20,concrete)
 for(const v of [2,13])box(87.8,89.2,0,eaves,v-.7,v+.7,0xcac2ad)
 wall(83.7,20,96,20,0,eaves);wall(86,19.95,94,19.95,.1,3.2,ribbonGlass)
 // Brand pylon and entrance portal.
 box(61.9,65.3,0,eaves-.05,-1.2,1,white)
 for(const [a,b] of [[23.5,24.4],[32.3,33.2]])box(a,b,0,4.7,-3,1,white)
 box(23.5,33.2,4,4.7,-3,1,white)
 wall(24.4,-2.3,32.3,-2.3,0,4,glass)
 for(const u of [24.4,26.35,28.3,30.25,32.3])box(u-.05,u+.05,0,4,-2.36,-2.24,0x8e979c)
 box(24.4,32.3,2.55,2.7,-2.4,-2.2,0x8e979c)
 slab(20,37,-6,1,.025,apron,0xd3d3cd)
 for(let u=1;u<62;u+=4.4)slab(u,u+1.1,-5.6,-2.6,.03,paint,0x85888c)
 slab(0,62,-5.6,-2.6,.02,pad,0xd8d8d3)

 // Remaining elevations of the main block.
 wall(96,20,96,96,0,top);wall(96.04,26,96.04,92,5.9,8,ribbonGlass);wall(96.04,26,96.04,92,.4,3.4,ribbonGlass)
 wall(0,0,0,42,0,top);wall(-3,42,0,42,0,8.5);wall(-3,42,-3,65,0,8.5);wall(-3,65,30,65,0,8.5);wall(30,42,30,65,0,8.5)
 wall(30,42,60,42,0,top);wall(31,42.05,59,42.05,.3,4,ribbonGlass);wall(60,42,60,96,0,top);wall(59.95,43,59.95,64,.3,4,ribbonGlass);wall(60,96,96,96,0,top)
 wall(0,42,30,42,8.4,top)
 slab(0,96,0,42,10.12,roofing,0xf5f5f1);slab(60,96,42,96,10.12,roofing,0xf5f5f1);slab(-3,30,42,65,8.4,roofing,0xffffff)
 slab(30,60,23,41,10.16,roofing,0xb7bbbb)
 for(const b of [[30,60,22.8,23.2],[30,60,40.8,41.2],[29.8,30.2,23,41],[59.8,60.2,23,41]])box(b[0],b[1],10.1,10.75,b[2],b[3],white)
 box(66,75,10.1,10.5,85,95,0x3d4347);box(4,11,10.1,11.6,26,34,0xd9dad6)
 slab(30,60,42,65,.03,pad,0xc3b08d)
 // Single-storey halls: ribbon glazing below smooth white cladding.
 function hall(u0,v0,u1,v1,h=7){
  const c=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]]
  c.forEach(([a,b],i)=>{const [d,e]=c[(i+1)%4];wall(a,b,d,e,.25,3.9,ribbonGlass);wall(a,b,d,e,3.9,h);wall(a,b,d,e,0,.25,panel,0x777b7c)})
  slab(u0,u1,v0,v1,h-.3,roofing,0x8c7d60)
  for(const [a,b,d,e] of [[u0,u1,v0,v0+.7],[u0,u1,v1-.7,v1],[u0,u0+.7,v0,v1],[u1-.7,u1,v0,v1]])box(a,b,h-.35,h,d,e,white)
  for(let u=u0+12;u<u1-4;u+=12)box(u-.12,u+.12,h-.3,h-.2,v0,v1,0xd3cbb8)
  box(u0,u1,h-.3,h-.2,(v0+v1)/2-.12,(v0+v1)/2+.12,0xd3cbb8)
 }
 hall(6,72,56,97);hall(2,120,87,144);hall(62,97,87,120)
 box(55,62,4.2,5.8,90,99,white)
 box(26,36,3.95,4.1,97,99,0xdfe3e4)
 for(const u of [28.5,30,31.5,33])box(u-.05,u+.05,0,3.9,97,97.12,0xaeb6ba)

 // Service centre: two recessed bays under a deep white fascia.
 {
  const [a,b,h]=[-37,-6.5,7.4]
  wall(a,2,b,2,5.2,h);wall(a,2,-33.8,2,0,5.2);wall(-8,2,b,2,0,5.2);wall(-20.3,2,-18.3,2,0,5.2)
  slab(a,b,2,4.2,5.2,roofing,0xf0efe9);wall(a,4.2,b,4.2,4.1,5.2)
  wall(-33.8,4.2,-20.3,4.2,.1,4.1,ribbonGlass);wall(-18.3,4.2,-8,4.2,.1,4.1,ribbonGlass)
  for(const u of [-33.8,-20.3,-18.3,-8])wall(u,2,u,4.2,0,5.2)
  wall(a,2,a,96,0,h);wall(b,2,b,96,0,h);wall(a,96,b,96,0,h)
  wall(a-.03,14,a-.03,40,3,4.6,ribbonGlass);wall(a-.03,70,a-.03,84,3,4.6,ribbonGlass);wall(a-.03,53,a-.03,63,0,4.6,panel,0x2c3135)
  for(let v=8;v<96;v+=10)box(a-.2,a,0,h,v-.1,v+.1,0xb9bbb6)
  slab(a,b,2,96,h-.2,roofing,0xf5f5f1)
  slab(-28,-10,50,69,h-.12,roofing,0x4a4f52)
  for(let u=-27;u<-10;u+=2.6)box(u,u+1.1,h-.15,h+.25,50,69,white)
 }

 // Timber viewing deck at first-floor level, from the corner to the track.
 const boards=texture(512,32,(c,w,h)=>{c.fillStyle='#a58d72';c.fillRect(0,0,w,h);c.fillStyle='#6f5b47';for(let i=0;i<16;i++)c.fillRect(i*32,0,3,h)})
 boards.rotation=angle
 slab(88,184,99.8,108.5,5.32,flat(boards,2))
 box(88,184,4.7,5.1,99.8,108.5,0x9aa0a2)
 for(let u=93;u<184;u+=9)for(const v of [101,107.4])box(u-.2,u+.2,0,4.9,v-.2,v+.2,0x8a9194)
 for(const v of [99.9,108.4]){wall(88,v,184,v,5.35,6.4,glass);box(88,184,6.4,6.46,v-.04,v+.04,0xb8bec0)}
 wall(184,99.9,184,108.4,5.35,6.4,glass)
 for(let i=0;i<4;i++)for(const v of [101.9,106.2]){
  const u=v<104?144+i*8:141.7+i*8
  box(u-.05,u+.05,5.3,8.1,v-.05,v+.05,0x555b5e);box(u-1.95,u+1.95,8.05,8.2,v-1.95,v+1.95,v<104?0x75787a:0x8f9291)
 }

 // ---- visitor car park ----
 function island(u0,u1,v0,v1,color,mat=soil){
  slab(u0,u1,v0,v1,.05,mat,color)
  for(const [a,b,c,d] of [[u0,u1,v0,v0+.2],[u0,u1,v1-.2,v1],[u0,u0+.2,v0,v1],[u1-.2,u1,v0,v1]])box(a,b,-.02,.16,c,d,0xc9cac5)
 }
 const paving=flat(texture(64,64,(c,w,h)=>{c.fillStyle='#8f938a';c.fillRect(0,0,w,h);c.fillStyle='#6e8048';for(let i=0;i<4;i++)for(let j=0;j<4;j++)c.fillRect(i*16+3+(j%2)*6,j*16+3,9,9)}),4)
 paving.map.repeat.set(14,14)
 const paints=[white,0x8b9298,steel,0x17191d,0x24508e,red]
 let parked=0
 for(const [r,u] of [-20,-1.7,12.8,40,54.2,71,88.5].entries()){
  const w=5,flip=r%2
  slab(u-w,u+w,-49,-14,.012,paving)
  slab(u-w,u+w,-51.5,-49.2,.05,soil);slab(u-w,u+w,-13.8,-11.5,.05,soil)
  for(const v of [-50.4,-12.6]){box(u-w,u+w,-.02,.15,v-1.2,v-1,0xc9cac5);box(u-w,u+w,-.02,.15,v+1,v+1.2,0xc9cac5);if(r!==3)for(const d of [-3,0,3])shrub(u+d,v,1)}
  for(let i=0;i<=14;i++)box(u-w,u+w,.02,.035,-49+i*2.5-.05,-49+i*2.5+.05,0xe9e9e4)
  box(u-.1,u+.1,.0,.12,-49,-14,0xb5b7b2)
  for(const s of [-1,1])for(let i=0;i<14;i++){
   box(u+s*1-.09,u+s*1+.09,.02,.14,-48.6+i*2.5,-46.9+i*2.5,0x26292c)
   if((i*5+r*3+(s+1)*2)%9||parked>=20||i<6&&(r===2||r===3))continue
   const o=car(paints[parked++%paints.length])
   o.position.set(u+s*2.7,.02,-47.75+i*2.5);o.rotation.y=(s+flip)%2?PI/2:-PI/2;o.applyMatrix4(frame);group.add(o)
  }
 }
 // Lawn on the entrance axis, edged with red and grey pavers.
 island(24,33.5,-50,-14,0xd9e0b0)
 for(let v=-50;v<-14;v+=1.2)for(const u of [23.2,34.3])slab(u-.8,u+.8,v,v+1.2,.06,paint,Math.round((v+50)/1.2)%2?0x8f4a4a:0x9a9da0)
 island(38,96,-61.5,-57,0xbfc79a);island(-42,14,-61.5,-57,0xbfc79a)
 function shrub(u,v,size){
  const [x,z]=world(u,v),n=Math.sin(u*12.9+v*78.2)*43758.5
  shrubs.push([x,z,size*(.8+.4*(n-Math.floor(n)))])
 }
 function hedge(){for(let u=-40;u<95;u+=2.6)if(u<13||u>39)shrub(u,-59.2,1.2)}
 for(const u of [5,1.5,-2,-5.2]){box(u-.28,u+.28,0,1.9,-3.4,-3,0x1c7bc0);box(u-.2,u+.2,1.25,1.65,-3.43,-3.38,0xe8eef0)}
 const lamps=[]
 for(const [u,v] of [[19.5,-12],[19.5,-44],[63,-12],[63,-44],[79.8,-12],[79.8,-44],[-10,-12],[-10,-44],[-42,-14],[-42,20],[-42,60],[102,20],[102,60]]){
  box(u-.09,u+.09,0,7.6,v-.09,v+.09,0x454b50);box(u-1.5,u+1.5,7.5,7.62,v-.2,v+.2,0x454b50)
  for(const d of [-1.3,1.3]){box(u+d-.35,u+d+.35,7.4,7.52,v-.18,v+.18,0xe9e7dc);const [x,z]=world(u+d,v);lamps.push([x,7.35,z])}
 }
 streetLights(group,lamps,()=>0)

 // ---- signs ----
 function sign(u,h,v,w,t,scale,paintSign,back=false,transparent=false){
  const map=texture(Math.round(w*scale),Math.round(t*scale),paintSign,false)
  const m=new T.Mesh(new T.PlaneGeometry(w,t),new T.MeshStandardMaterial({map,roughness:.6,transparent}))
  m.position.set(u,h,v);if(!back)m.rotation.y=PI
  m.applyMatrix4(frame);group.add(m)
 }
 const board=(text,color='#8b9195',weight='')=>(c,w,h)=>{
  c.fillStyle='#fbfbfa';c.fillRect(0,0,w,h);roundel(c,h*.65,h/2,h*.33);mini(c,h*1.85,h/2,h*.2)
  c.fillStyle=color;c.font=weight+h*.62+'px Arial';c.textBaseline='middle';c.fillText(text,h*2.75,h*.53,w-h*3)
 }
 box(35.1,45.5,4.35,5.5,.4,.85,white)
 sign(40.3,4.925,.38,10.4,1.15,96,board('Driving Center'))
 sign(63.6,7.2,-1.22,2.1,2.1,128,(c,w)=>roundel(c,w/2,w/2,w*.48),false,true)
 sign(63.6,4.64,-1.22,3.1,1.4,128,(c,w,h)=>mini(c,w/2,h/2,h*.42),false,true)
 box(-24.5,-13,5.45,6.95,1.75,1.98,white);sign(-18.7,6.2,1.73,11.5,1.5,80,board('Service Center'))
 box(22,44,4.6,5.9,97.02,97.2,white)
 sign(33,5.25,97.22,22,1.3,70,(c,w,h)=>{
  c.fillStyle='#fbfbfa';c.fillRect(0,0,w,h);c.textBaseline='middle';c.fillStyle='#9fa4a7'
  c.font='bold '+h*.6+'px Arial';c.fillText('BMW GROUP',h*.9,h*.53);const x=h*1.15+c.measureText('BMW GROUP').width
  c.font=h*.6+'px Arial';c.fillText('Training Academy',x,h*.53);roundel(c,w-h*2.1,h/2,h*.32);mini(c,w-h*1,h/2,h*.17)
 },true)
 // Original artwork standing in for the changing façade poster.
 sign(8.15,5.12,-.03,10.9,6.55,80,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#6f8fb1');g.addColorStop(.5,'#dfe7ec');g.addColorStop(1,'#77858f');c.fillStyle=g;c.fillRect(0,0,w,h)
  c.fillStyle='#3a4047';c.beginPath();c.moveTo(0,h*.95);c.quadraticCurveTo(w*.3,h*.42,w*.62,h*.45);c.lineTo(w,h*.5);c.lineTo(w,h);c.lineTo(0,h);c.fill()
  c.lineWidth=15;c.setLineDash([34,34]);for(const [k,s] of ['#d33e43','#f5f3ee'].entries()){c.strokeStyle=s;c.lineDashOffset=k*34;c.beginPath();c.moveTo(0,h*.93);c.quadraticCurveTo(w*.3,h*.41,w*.62,h*.44);c.stroke()}
  c.setLineDash([]);c.save();c.translate(w*.68,h*.68);c.fillStyle='#1450a4'
  c.beginPath();c.moveTo(-225,45);c.bezierCurveTo(-230,-25,-130,-35,-85,-42);c.bezierCurveTo(-45,-95,55,-98,95,-45);c.bezierCurveTo(170,-40,225,-20,222,45);c.fill()
  c.fillStyle='#172333';c.beginPath();c.moveTo(-65,-44);c.bezierCurveTo(-35,-82,45,-84,75,-44);c.fill()
  for(const x of [-138,138]){c.fillStyle='#14171b';c.beginPath();c.arc(x,45,44,0,PI*2);c.fill();c.fillStyle='#b9c0c5';c.beginPath();c.arc(x,45,27,0,PI*2);c.fill()}
  c.restore()
 })

 // ---- planting, handed to the shared vegetation renderer or instanced ----
 function row(points,step,make){resample(points,step).forEach(([x,z],i)=>make(x,z,i))}
 const infield=[[772,360],[768,390],[785,430],[800,470],[828,500],[822,530],[790,570],[760,600],[720,630],[690,640],[650,610],[640,580],[620,540],[608,520]].map(([x,z])=>[-1170+(x-750)*.474,3290+(z-550)*.474])
 const plant=(x,z,h,kind,i)=>data.cityTrees.push({x,y:0,z,h,kind,seed:(i*.618)%1})
 row(infield,3.6,(x,z,i)=>plant(x,z,4.4+i%3*.6,'pine',i))
 row([[-1140,2715],[-1030,3185]],7,(x,z,i)=>plant(x+Math.sin(i*2.3)*3,z,6.5+i%4*.7,i%3?'street':'pine',i))

 hedge()
 const bush=new T.InstancedMesh(new T.IcosahedronGeometry(.75,1),new T.MeshLambertMaterial(),shrubs.length)
 shrubs.forEach(([x,z,s],i)=>{obj.position.set(x,.5*s,z);obj.rotation.set(0,i,0);obj.scale.set(s*1.25,s*.8,s*1.1);obj.updateMatrix();bush.setMatrixAt(i,obj.matrix);bush.setColorAt(i,new T.Color(i%3?0x3f5a2c:0x536b34))})
 bush.castShadow=true;group.add(bush)
 for(const [mat,{p,uv,c}] of batches){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
  geo.computeVertexNormals()
  const m=new T.Mesh(geo,mat);m.receiveShadow=true;m.castShadow=mat===panel||mat===ribbonGlass||mat===roofing;group.add(m)
 }
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.7}),blocks.length)
 blocks.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(c))})
 mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)
 return group
}
