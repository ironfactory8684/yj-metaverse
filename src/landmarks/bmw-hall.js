import * as T from '../../node_modules/three/build/three.module.js'
import {bmwCar,models,roundel} from './bmw-car.js'
import {panel} from './library.js'

// Showroom after the 2024 renewal: taupe ceiling with track lights, media wall over a planted
// bed, mezzanine, oval carpets. +x runs back towards the poster bay, +z is the glass front.
const west=-55,east=11.4,front=9.4,back=-8,ceiling=8.5
export const exhibits=[
 {key:'x2',x:6.3,z:-1.6,yaw:-2.35,carpet:0x23264f},
 {key:'m4',x:-9,z:3.2,yaw:2.45,carpet:0x23264f},
 {key:'m2',x:-20,z:-2.8,yaw:-2.7,carpet:0xa8562f},
 {key:'m5',x:-28.5,z:4.4,yaw:2.2,carpet:0x3b3f42},
 {key:'i5',x:-36.5,z:-1.6,yaw:-2.3,carpet:0xa8562f},
 {key:'x5m',x:-47,z:3.4,yaw:2.0,carpet:0x23264f}
].map((e,i)=>{
 const model=models.find(m=>m.key===e.key)
 return {...e,i,model,title:'BMW '+model.name,sub:model.type,stat:model.hp+' hp',
  body:`0→100 km/h ${model.zero}초 · 최고속도 ${model.top} km/h · 길이 ${model.size[0].toLocaleString()} mm. ‘시승하기 C’를 누르면 이 차로 드라이빙 트랙을 달립니다. 차체는 제원과 사진을 참고한 게임용 모델입니다.`}
})
// Fixed furniture as [x,z,half width,half depth].
const blocks=[[-2,-7.3,12,.9],[-41.5,-7,5.6,1.2],[-14.6,-8.3,.5,.5],[-25,-8.3,.5,.5],[-35.6,-8.3,.5,.5],[-20,-11.6,2.6,.6],[-30.5,-13.2,4.4,.6],[-30,-10.4,1.6,.8],[4.7,6.6,1.5,.45],[-15,6.4,.5,.5],[-38.5,6.6,1.3,.5],
 ...[7.35,-6.35,-17.35,-28.45,-39.05,-50.15].map(x=>[x,8,.4,.4])]
export function hallFree(x,z){
 const lounge=x>-35.2&&x<-15&&z<=-7.6
 if(x<west+.4||x>east-.4||z>9.06||z<(lounge?-13.6:back+.35))return false
 if(blocks.some(([a,b,w,d])=>Math.abs(x-a)<w+.26&&Math.abs(z-b)<d+.26))return false
 return exhibits.every(e=>{
  const c=Math.cos(e.yaw),s=Math.sin(e.yaw),dx=x-e.x,dz=z-e.z,[l,w]=e.model.size
  return Math.abs(dx*c-dz*s)>w/2000+.34||Math.abs(dx*s+dz*c)>l/2000+.3
 })
}
export function nearestExhibit(x,z){
 let best,range=4.6
 for(const e of exhibits){const d=Math.hypot(x-e.x,z-e.z);if(d<range){best=e;range=d}}
 return best
}

export function bmwHall(renderer){
 const scene=new T.Scene();scene.background=new T.Color(0xc7d6e0)
 // Softboxes seen only by the paint: long bright strips make the bodywork read.
 {
  const studio=new T.Scene(),room=(x,y,z,w,h,d,color)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color,side:T.DoubleSide}));m.position.set(x,y,z);studio.add(m)}
  room(0,2,0,40,12,24,0x4b4641);room(0,-3.9,0,40,.1,24,0x8c8a86)
  for(let i=-2;i<=2;i++)room(0,7.5,i*4,26,.1,.7,new T.Color(9,8.4,7.6))
  room(0,2,11.8,36,7,.1,new T.Color(2.6,2.9,3.2));room(8,4,-11.8,14,3,.1,new T.Color(.5,1.2,2.6))
  const pmrem=new T.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(studio,.015).texture;pmrem.dispose()
 }
 scene.environmentIntensity=.72
 scene.add(new T.HemisphereLight(0xfff4e6,0xaaa49c,1.15))
 const sun=new T.DirectionalLight(0xfff6ea,1.1);sun.position.set(-6,9,14);scene.add(sun)
 const items=[],o=new T.Object3D()
 function box(x,y,z,w,h,d,color,a=0,tilt=0){o.position.set(x,y,z);o.rotation.set(0,a,tilt);o.scale.set(w,h,d);o.updateMatrix();items.push([o.matrix.clone(),color])}
 const lit=(w,h,color=0xfff1d8)=>new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color}))
 const mid=(west+east)/2,long=east-west
 function canvas(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
 // Large stone tiles with a soft sheen.
 const tile=canvas(256,256,(c,w)=>{c.fillStyle='#a9a59d';c.fillRect(0,0,w,w);for(let i=0;i<900;i++){c.fillStyle=i%2?'#ffffff0b':'#0000000a';c.fillRect(i*97%w,i*61%w,3+i%14,2)}c.strokeStyle='#8d8981';c.strokeRect(0,0,w,w)})
 tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.repeat.set(long/2.4,24/1.2)
 const floor=new T.Mesh(new T.PlaneGeometry(long,24),new T.MeshStandardMaterial({map:tile,roughness:.32,metalness:.05}))
 floor.rotation.x=-Math.PI/2;floor.position.set(mid,0,-2.6);scene.add(floor)
 box(mid,ceiling+.1,.7,long,.2,17.6,0x6e6259)
 for(const z of [-5.4,-1.2,3,6.6]){
  box(mid,ceiling-.12,z,long-2,.05,.05,0x17181a)
  for(let x=west+2;x<east-1;x+=2.8){box(x,ceiling-.3,z,.13,.26,.13,0x17181a);const s=lit(.12,.12);s.rotation.x=Math.PI/2;s.position.set(x,ceiling-.44,z);scene.add(s)}
 }
 // Suspended light bars and the two halo rings.
 for(let i=0;i<13;i++){box(-6-i*3,6.3,-.6,.09,.07,3.1,0xfff2d2);for(const s of [-1,1])box(-6-i*3,7.4,-.6+s*1.4,.012,2.2,.012,0x222222)}
 const glow=new T.MeshBasicMaterial({color:0xffe9b8})
 for(const [x,z,r] of [[6.3,-1.6,2.9],[-28.5,4.2,2.7],[-47,3.2,2.8]]){
  const ring=new T.Mesh(new T.TorusGeometry(r,.055,8,80),glow);ring.rotation.x=Math.PI/2;ring.position.set(x,4.3,z);scene.add(ring)
  for(let i=0;i<3;i++)box(x+r*Math.cos(i*2.1),6.4,z+r*Math.sin(i*2.1),.012,4.2,.012,0x333333)
 }
 // Glazed front with its deep mullions, white piers and the forecourt beyond.
 for(let i=0;i<=30;i++)box(east-i*2.213,ceiling/2,front+.05,.09,ceiling,.2,0x22282e)
 for(const y of [.06,4.05,5.4,8.45])box(mid,y,front+.05,long,.09,.17,0x22282e)
 for(const x of [7.35,-6.35,-17.35,-28.45,-39.05,-50.15])box(x,ceiling/2,8,.8,ceiling,.8,0xefece6)
 for(const x of [-1.95,0,1.95])box(x,1.3,front-.05,.08,2.6,.14,0x9aa1a6)
 box(0,2.62,front-.05,4,.12,.16,0x9aa1a6)
 {
  const map=canvas(2048,512,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,h*.62);g.addColorStop(0,'#7fa9cf');g.addColorStop(1,'#e6edf0');c.fillStyle=g;c.fillRect(0,0,w,h)
   c.fillStyle='#8ea2a4';c.beginPath();c.moveTo(0,h*.62);for(let x=0;x<=w;x+=16)c.lineTo(x,h*(.585-.035*Math.sin(x/170)-.018*Math.sin(x/61)));c.lineTo(w,h*.62);c.fill()
   c.fillStyle='#5d7650';for(let x=0;x<w;x+=13){c.beginPath();c.arc(x,h*.625,9+x*7%9,0,7);c.fill()}
   c.fillStyle='#777a7c';c.fillRect(0,h*.635,w,h)
   for(let i=0;i<44;i++){const x=i*47+(i*31%17),s=i%2;c.fillStyle=['#e9ebec','#23282d','#8d969c','#2b4f80','#a33337'][i*7%5];c.beginPath();c.roundRect(x,h*(.655+s*.035),36,11,5);c.fill();c.fillStyle='#1c2329';c.beginPath();c.roundRect(x+7,h*(.655+s*.035)-6,21,8,4);c.fill()}
  })
  const m=new T.Mesh(new T.PlaneGeometry(190,46),new T.MeshBasicMaterial({map}));m.position.set(mid,9.4,46);m.rotation.y=Math.PI;scene.add(m)
  const g=new T.Mesh(new T.PlaneGeometry(190,38),new T.MeshBasicMaterial({color:0x898c8c}));g.rotation.x=-Math.PI/2;g.position.set(mid,-.03,front+18.6);scene.add(g)
 }
 // Media wall above the planted bed.
 box(-2,ceiling/2,back-.15,24,ceiling,.3,0xece9e3)
 const media=new T.ShaderMaterial({uniforms:{t:{value:0}},toneMapped:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 v;uniform float t;void main(){
   vec2 p=(v-vec2(.38,.5))*vec2(4.6,1.);float a=atan(p.y,p.x),r=length(p);
   float w=sin(a*5.+r*3.-t*.5+1.7*sin(r*2.4-t*.34))*.5+.5,q=sin(r*7.-t*.8+a*2.)*.5+.5;
   vec3 c=mix(vec3(.01,.09,.46),vec3(.02,.55,.93),w);c=mix(c,vec3(.45,.18,.82),q*.45);
   c+=vec3(.75,.95,1.)*pow(w*q,5.)*.9+vec3(.6,.9,1.)*exp(-r*2.6)*.6;gl_FragColor=vec4(c,1.);}`})
 const led=new T.Mesh(new T.PlaneGeometry(20,4.4),media);led.position.set(-2,5.6,back+.03);scene.add(led)
 box(-2,5.6,back,20.2,4.6,.04,0x0c0d0f)
 box(-2,.14,-7.3,24,.28,1.7,0x6b5a47)
 const leaf=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshLambertMaterial(),150),q=new T.Color()
 for(let i=0;i<150;i++){const r=n=>{const v=Math.sin(i*12.9+n*78.2)*43758.5;return v-Math.floor(v)},tall=i%9===0,s=.13+.16*r(1);o.position.set(-13.4+22.8*r(2),tall?1.1+r(3)*.7:.3+r(3)*.4,-7.3+(r(4)-.5)*1.2);o.rotation.set(r(5)*3,r(6)*3,0);o.scale.set(s*1.3,s*.8,s);o.updateMatrix();leaf.setMatrixAt(i,o.matrix);leaf.setColorAt(i,q.set([0x3f6b35,0x5b8145,0x7a9150,0x2f5a38][i%4]));if(tall)box(o.position.x,o.position.y/2+.1,o.position.z,.03,o.position.y,.03,0x5b4636)}
 scene.add(leaf)
 // Mezzanine: lounge below, timber screen above, stair against the back wall.
 box(-25,4.15,-7.9,21.6,1.5,.3,0xf0ede7);box(-25,6.75,-8.3,21.6,3.6,.2,0x9c8d7b)
 for(let x=-35.6;x<=-14.4;x+=.42)box(x,6.7,-8.1,.09,3.5,.16,0xb59d7f)
 box(-25,3.5,-11,21.6,.16,6,0x5c5048);box(-25,1.75,-14,21.6,3.5,.2,0x8f7a62)
 for(const x of [-35.6,-14.4])box(x,1.75,-11,.2,3.5,6,0xd9d3ca)
 for(const x of [-14.6,-25,-35.6])box(x,1.75,-8.3,.8,3.5,.8,0xa98865)
 for(let x=-34;x<-15;x+=2.4){const s=lit(1.5,.12);s.rotation.x=Math.PI/2;s.position.set(x,3.4,-10.8);scene.add(s)}
 for(let i=0;i<4;i++){box(-30.5,.55+i*.62,-13.4,8.4,.05,.5,0x2b2521);for(let k=0;k<13;k++)box(-34.3+k*.63,.72+i*.62,-13.4,.32,.2+.05*(k%3),.26,[0x1c3f8f,0xe9e7e2,0x23262a,0xc2323a,0x7c8b95][(k*3+i)%5])}
 box(-30,.22,-10.4,3.2,.4,.9,0x54606a);box(-30,.62,-10.75,3.2,.5,.22,0x54606a)
 box(-20,.52,-11.6,5.2,1.04,1.1,0xf2f0eb);box(-20,1.06,-11.6,5.3,.05,1.2,0x9f7f5e)
 panel(scene,'드라이빙 프로그램 안내',-20,2.55,-13.85,5,.62,'#17191c','#ffffff')
 box(-45.5,ceiling/2,back-.15,19.6,ceiling,.3,0xe8e4dd)
 for(let i=0;i<20;i++)box(-36.4-i*.5,.2+i*.21,-7,.52,.42,2,0xb08a62)
 for(const z of [-5.95,-8])box(-41.2,2.95,z,11.3,.85,.1,0xf5f3ee,0,-.398)
 {const s=lit(11,.06,0xffe9b8);s.rotation.z=-.398;s.position.set(-41.2,3.42,-5.88);scene.add(s)}
 panel(scene,'2F  카페 · 드라이빙 라운지',-41,6.6,back+.03,4.6,.5,'#e8e4dd','#5a5148')
 box(east+.1,ceiling/2,.7,.2,ceiling,17.6,0xe4e0d9);box(west-.1,ceiling/2,.7,.2,ceiling,17.6,0x24272b)
 {
  const m=new T.Mesh(new T.PlaneGeometry(11,5.5),new T.MeshBasicMaterial({map:canvas(1024,512,(c,w,h)=>{
   c.fillStyle='#17191c';c.fillRect(0,0,w,h);roundel(c,w*.27,h*.47,150)
   for(const [i,s] of ['#59b7e8','#1c3f8f','#e02b34'].entries()){c.fillStyle=s;c.beginPath();c.moveTo(560+i*40,170);c.lineTo(594+i*40,170);c.lineTo(544+i*40,330);c.lineTo(510+i*40,330);c.fill()}
   c.fillStyle='#fff';c.font='italic 900 200px Arial';c.fillText('M',668,322)
  })}));m.rotation.y=Math.PI/2;m.position.set(west+.03,4.3,.7);scene.add(m)
 }
 // Reception by the door, a display engine and brochure stands.
 box(4.7,.52,6.6,3,1.04,.9,0xf4f2ee);box(4.7,1.07,6.6,3.1,.05,1,0x17191c)
 panel(scene,'안내 · 시승 접수',4.7,.62,6.14,2.2,.32,'#f4f2ee','#33383c',Math.PI)
 box(-15,.45,6.4,1,.9,1,0xf4f4f2)
 box(-15,1.2,6.4,.5,.45,.62,0x3c4146);box(-15,1.5,6.4,.44,.16,.58,0x1d2023);for(let i=0;i<6;i++)for(const s of [-1,1])box(-15+s*.31,1.25,6.17+i*.092,.16,.07,.05,s>0?0xa7adb1:0x9a4d2f)
 panel(scene,'직렬 6기통 엔진',-15,.5,5.88,.8,.16,'#f4f4f2','#33383c',Math.PI)
 box(-38.5,.3,6.6,2.6,.4,.9,0x6b625a);box(-38.5,.7,7,2.6,.45,.2,0x6b625a)

 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.75,envMapIntensity:.55}),items.length)
 items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,q.set(c))});scene.add(mesh)

 for(const e of exhibits){
  const rug=new T.Mesh(new T.CircleGeometry(1,72),new T.MeshStandardMaterial({color:e.carpet,roughness:1}))
  rug.rotation.set(-Math.PI/2,0,e.yaw);rug.scale.set(2.55,3.5,1);rug.position.set(e.x,.008,e.z);scene.add(rug)
  const car=bmwCar(e.model);car.position.set(e.x,.01,e.z);car.rotation.y=e.yaw
  for(const w of car.userData.front)w.rotation.y=.32
  scene.add(car)
  // Specification stand beside the front wing.
  const c=Math.cos(e.yaw),s=Math.sin(e.yaw),side=e.model.size[1]/2000+.75,x=e.x+c*side-s*2.1,z=e.z-s*side-c*2.1
  const a=Math.atan2(-s,-c)
  const stand=new T.Group();stand.position.set(x,0,z);stand.rotation.y=a
  const pole=new T.Mesh(new T.BoxGeometry(.34,1.12,.05),new T.MeshStandardMaterial({color:0xd9dcde,roughness:.3,metalness:.5}));pole.position.y=.56;stand.add(pole)
  const card=new T.Mesh(new T.PlaneGeometry(.32,.46),new T.MeshBasicMaterial({map:canvas(320,460,(c,w,h)=>{
   c.fillStyle='#121417';c.fillRect(0,0,w,h);roundel(c,w/2,72,48);c.fillStyle='#fff';c.textAlign='center'
   c.font='bold 40px Arial';c.fillText(e.model.name,w/2,176,w-24)
   for(const [i,t] of [e.model.hp+' hp','0→100  '+e.model.zero+' s',e.model.top+' km/h'].entries()){c.font='32px Arial';c.fillStyle=i?'#b9c1c7':'#59b7e8';c.fillText(t,w/2,244+i*50)}
   c.fillStyle='#1c69d4';c.fillRect(40,388,w-80,46);c.fillStyle='#fff';c.font='bold 26px sans-serif';c.fillText('시승 가능',w/2,420)
  })}));card.position.set(0,.86,.027);stand.add(card);scene.add(stand)
 }
 function mini(target,h,yaw){
  const c=target.getContext('2d'),k=4.1,X=x=>16+(x-west)*k,Z=z=>140+z*k
  c.save();c.fillStyle='#19344a';c.fillRect(0,0,300,300)
  c.fillStyle='#eee9dd';c.fillRect(X(west),Z(back),long*k,(front-back)*k);c.fillRect(X(-35.4),Z(-13.8),20.8*k,6*k)
  c.fillStyle='#8d9da5';for(const [x,z,w,d] of blocks)c.fillRect(X(x-w),Z(z-d),2*w*k,2*d*k)
  c.font='bold 11px sans-serif';c.textAlign='center'
  for(const e of exhibits){c.save();c.translate(X(e.x),Z(e.z));c.rotate(-e.yaw);c.fillStyle='#1c69d4';c.fillRect(-4,-10,8,20);c.restore();c.fillStyle='#17344a';c.fillText(e.model.name.split(' ')[0]+(e.key==='x5m'?' M':''),X(e.x),Z(e.z)+(e.z>0?-13:21))}
  c.translate(X(h.x),Z(h.z));c.rotate(yaw);c.fillStyle='#fb522f';c.beginPath();c.moveTo(9,0);c.lineTo(-6,-6);c.lineTo(-6,6);c.fill();c.restore()
 }
 return {scene,title:'BMW 전시장',seats:[],mini,exitX:241,exitY:192,free:(_,x,z)=>hallFree(x,z),nearest:(_,x,z)=>nearestExhibit(x,z),video(t){media.uniforms.t.value=t}}
}
