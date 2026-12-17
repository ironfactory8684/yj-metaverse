import * as T from '../node_modules/three/build/three.module.js'
const $=id=>document.getElementById(id), scene=new T.Scene(), cam=new T.PerspectiveCamera(62,1,.08,2400), renderer=new T.WebGLRenderer({antialias:true})
document.body.append(renderer.domElement)
onresize=()=>{renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
onresize()
const {sin,cos,PI}=Math, tau=2*PI,R=410,V=T.Vector3
let seed=71
const rand=()=> (seed=seed*16807%2147483647)/2147483647
scene.fog=new T.FogExp2(0xffc6ae,.0036)
scene.add(new T.HemisphereLight(0xfff3ec,0xabb9ef,1.65))
const sun=new T.DirectionalLight(0xffdab0,2.4)
sun.position.set(-60,34,-100);scene.add(sun)
function mesh(g,m,parent=scene){
 const o=new T.Mesh(g,m);parent.add(o);return o
}
const sky=mesh(new T.SphereGeometry(1700,48,32),new T.ShaderMaterial({side:T.BackSide,vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 v;void main(){
vec3 d=normalize(v);float h=max(d.y,0.),s=distance(d,normalize(vec3(-.6,.115,-1.)));
vec3 c=mix(vec3(1.,.69,.58),vec3(.19,.43,.72),smoothstep(0.,.63,h));
c+=vec3(.28,.22,.06)*exp(-s*4.)+vec3(.42,.55,.7)*(1.-smoothstep(.041,.044,s));
gl_FragColor=vec4(c,1.);}`}))
const cube=new T.BoxGeometry(),rock=new T.DodecahedronGeometry(),cone=new T.ConeGeometry(1,1,8),batches=new Map(),dummy=new T.Object3D()
function prop(x,y,z,w,h,l,color,angle=0,g=cube){
 if(!batches.has(g)) batches.set(g,[])
 dummy.position.set(x,y,z);dummy.rotation.y=angle;dummy.scale.set(w,h,l);dummy.updateMatrix()
 batches.get(g).push([dummy.matrix.clone(),new T.Color(color)])
}
function at(a,r,y,w,h,l,c,g){prop(-r*cos(a),y,-r*sin(a),w,h,l,c,-a,g)}
function ring(r,w,y,c){
 const o=mesh(new T.RingGeometry(r-w/2,r+w/2,600),new T.MeshStandardMaterial({color:c}));o.rotation.x=-PI/2;o.position.y=y
}
ring(205,410,-.25,0x677745);ring(R,47,-.18,0xd5ae7c);ring(R,22,-.06,0xa39e96);ring(R,17,0,0x383a42)
for(let offset of [-8,8,-.13,.13])ring(R+offset,.13,.012,Math.abs(offset)<1?0xffad22:0xeeeeea)
const sea=mesh(new T.PlaneGeometry(3500,3500),new T.MeshBasicMaterial({color:0x528598}))
sea.rotation.x=-PI/2;sea.position.y=-.68
for(let i=0;i<5500;i++){
 let x=-430-rand()*380,z=100-rand()*470
 prop(x,-.65,z,rand()*6,.015,.08+rand()*.35,Math.abs(x+410-z*.6)<rand()*44?0xffd69b:rand()<.5?0x87b6ba:0x427489)
}
for(let i=0;i<85;i++)at(rand()*tau,610+rand()*180,-8,40+rand()*60,18+rand()*51,88,0x405a5b,rock)
for(let i=0;i<365;i++){
 let a=i*tau/365
 for(let d of [-4,4])at(a,R+d,.018,.13,.01,3.5,0xeaeaea)
 at(a,419,.45,.13,.9,.15,0x505158);at(a,419,.76,.18,.19,7.3,0xc3c0b5)
 if(i%4===0){
 at(a,400,4,.16,8,.16,0x353d4b);at(a,401.5,8,3.1,.13,.14,0x353d4b);at(a,403,7.9,1,.12,.35,0xffedaa)
 }
 for(let j=0;j<5;j++){
 let r=320+rand()*62,b=a+rand()*.012,h=4+rand()*10
 at(b,r,h*.3,.4,h*.65,.4,0x594238);at(b,r,h*.73,3,h*.86,3,rand()<.5?0x214e43:0x45613c,cone)
 }
 if(i%3===0){
 let h=4+rand()*6
 at(a,397,h*.36,.33,h*.75,.33,0x50382f)
 for(let k=0;k<4;k++)at(a+k*.002,397+rand()*2,h+rand(),2.5,2,2.7,0x315442,rock)
 }
}
function sign(a,r,y,label,bg,w,h){
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=192
 const ctx=canvas.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,768,192);ctx.fillStyle='#fff4dc';ctx.font='bold 86px sans-serif';ctx.textAlign='center';ctx.fillText(label,384,125,715)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 const o=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));o.position.set(-r*cos(a),y,-r*sin(a));o.rotation.y=-a+(r<400?-PI/2:0)
}
const names=['마시안해변','을왕리해수욕장','왕산해변','인천공항','거잠포']
for(let i=0;i<70;i++){
 let a=i*tau/70+.04,h=6+Math.floor(rand()*3)*4
 if(i>36&&i<56)continue
 at(a,388,h/2,14,h,24,i%2?0xe8d5bc:0xb87556)
 for(let y=2;y<h;y+=4){
 at(a,395.1,y,.3,3.1,23,0x254559)
 for(let k=-5;k<=5;k++)at(a+k*.005,395.4,y,.23,3.3,.16,0x524544)
 }
 at(a,388,h,15,.45,25,0xffebce)
 sign(a,395.6,h-.85,['마시안 커피','바다 조개구이','WEST COAST','영종 베이커리','해물칼국수'][i%5],'#343343',8,1.65)
}
for(let i=0;i<5;i++){
 let a=i*tau/5+.13
 at(a,400,4.6,.25,9.2,.25,0x444955);at(a,406,9.1,12,.2,.2,0x444955)
 sign(a,407,7.8,'↑ '+names[(i+1)%5],'#126356',9,2.4)
}
at(4,363,21,7,42,7,0xd7d2cb);at(4,363,42,16,6,16,0x223748);at(4,363,46,17,2,17,0xfafafa)
for(let i=0;i<12;i++)at(3.36+i*.11,355,6,42,12,39,0x869baa)
for(let [g,list] of batches){
 let o=new T.InstancedMesh(g,new T.MeshStandardMaterial(),list.length)
 list.forEach(([m,c],i)=>{o.setMatrixAt(i,m);o.setColorAt(i,c)});scene.add(o)
}
function part(parent,x,y,z,w,h,l,color,g=cube){
 let o=mesh(g,new T.MeshStandardMaterial({color}),parent);o.position.set(x,y,z);o.scale.set(w,h,l);return o
}
const plane=new T.Group();scene.add(plane)
part(plane,0,0,0,15,1.9,2,0xffffff,new T.SphereGeometry())
for(let s of [-1,1]){
 part(plane,-2,-.2,s*6,4,.34,12,0xffffff).rotation.y=-s*.35
 part(plane,0,-1.35,s*5,2.6,.98,.98,0x29496e,rock)
 part(plane,-12,.3,s*2,3,.2,5,0xffffff)
}
part(plane,-12,2,0,3,5,.4,0x2674ae).rotation.z=.4
function car(color){
 let o=new T.Group();scene.add(o)
 const p=(...args)=>part(o,...args)
 p(0,.55,0,2.08,.54,4.55,color);p(0,.89,0,2,.21,4.28,color)
 p(0,1.18,.05,1.78,.52,1.94,0x112333);p(0,1.47,.1,1.83,.09,2,color)
 p(0,1.21,1.25,1.78,.09,.79,0x172635).rotation.x=.68
 p(0,1.21,-1.17,1.78,.09,.82,0x172635).rotation.x=-.68
 p(0,.68,2.29,2,.28,.06,0x171823);p(0,.38,2.29,2,.16,.1,0x181921)
 p(0,.57,2.34,.55,.15,.02,0xeeeeee)
 p(0,1.06,2,2.14,.07,.24,0x171922)
 for(let s of [-1,1]){
 p(s*.81,1,2,.07,.2,.1,0x111111)
 p(s*1.04,1.09,-.81,.33,.14,.23,color)
 p(s*.67,.72,2.34,.61,.095,.04,0xff1133).material.emissive.set(0xff1222)
 p(s*.72,.72,-2.28,.51,.13,.04,0xfff1bc).material.emissive.set(0xffedb4)
 for(let t of [-1,1]){
 let wheel=new T.CylinderGeometry(.38,.38,.28,18);wheel.rotateZ(PI/2)
 p(s*.96,.39,t*1.43,1,1,1,0x111118,wheel)
 p(s*.98,.39,t*1.43,1,.59,.59,0x777780,wheel)
 }
 }
 const shadow=mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:0x15121a,transparent:true,opacity:.71}),o)
 shadow.rotation.x=-PI/2;shadow.scale.set(1.34,2.8,1);shadow.position.y=.04
 return o
}
const player=car(0xe12217),traffic=Array.from({length:16},(_,i)=>({o:car([0xe1dedd,0x293953,0xfda530][i%3]),a:.21+i*tau/16,v:i%2?14:-11,r:i%2?404:416}))
let angle=0,radius=407,yaw=0,v=0,elapsed=0,next=1,paused=false,clock=0,view=0
const keys={},ctx=$('map').getContext('2d'),step=tau/5
function key(k,b){
 if(b&&!keys[k]){
 if(k==='r'){radius=407;yaw=view=-angle;v=0}
 if(k==='p')paused=!paused
 }
 keys[k]=b
}
onkeydown=e=>key(e.key.toLowerCase(),true)
onkeyup=e=>key(e.key.toLowerCase(),false)
onblur=()=>{for(let k in keys)keys[k]=false}
for(let k of 'wasdr'){
 $(k).onpointerdown=e=>{e.target.setPointerCapture(e.pointerId);key(k,true)}
 $(k).onlostpointercapture=()=>key(k,false)
}
function tick(dt){
 clock+=dt
 const steer=Number(keys.a||keys.arrowleft||false)-Number(keys.d||keys.arrowright||false)
 const gas=Number(keys.w||keys.arrowup||false)-Number(keys.s||keys.arrowdown||false)
 if(v||elapsed||gas)elapsed+=dt
 v+=gas*(gas*v<0?21:10)*dt
 v=Math.sign(v)*Math.max(0,Math.abs(v)-(keys[' ']?28:gas?.4:3)*dt)
 v=T.MathUtils.clamp(v,-12,48)
 yaw+=steer*Math.tanh(v/10)*dt*1.32
 if(!steer)yaw-=Math.sin(yaw+angle)*dt*3.6
 const da=v*cos(yaw+angle)*dt/radius
 angle+=da;yaw-=da
 radius+=v*sin(yaw+angle)*dt
 if(radius<402.6||radius>417.6){radius=T.MathUtils.clamp(radius,402.6,417.6);v*=.58;yaw=-angle}
 player.position.set(-radius*cos(angle),0,-radius*sin(angle));player.rotation.y=yaw
 for(let t of traffic){
 t.a+=dt*t.v/t.r
 t.o.position.set(-t.r*cos(t.a),0,-t.r*sin(t.a));t.o.rotation.y=-t.a+(t.v<0?PI:0)
 if(Math.abs(sin((angle-t.a)/2))*820<4.6&&Math.abs(radius-t.r)<2.1){v*=.15;radius=t.r<410?406.4:413.6;yaw=-angle}
 }
 if(angle>=next*step){
 next++
 if(next%5===1){localStorage.best=Math.min(+localStorage.best||Infinity,elapsed).toFixed(1);elapsed=0}
 }
 view+=(yaw-view)*(1-Math.exp(-dt*7))
 const back=new V(sin(view),0,cos(view))
 cam.position.copy(player.position).addScaledVector(back,7.8);cam.position.y=3.35
 cam.lookAt(player.position.clone().addScaledVector(back,-10).setY(1.28));sky.position.copy(cam.position)
 plane.position.set(-485+(clock*9+35)%340,31,-135);plane.rotation.z=.08
}
function hud(){
 $('place').textContent=names[((Math.floor(angle/step)%5)+5)%5]
 $('goal').textContent='↑ '+names[next%5]+'　'+Math.ceil((next*step-angle)*R)+' m'
 $('lap').textContent='LAP '+Math.ceil(next/5)+'   /   '+((next-1)%5+1)+' OF 5'
 $('speed').textContent=Math.round(Math.abs(v)*3.6)
 $('time').textContent=(v<0?'R  ':'D  ')+elapsed.toFixed(1)+' s'+(localStorage.best?' · BEST '+localStorage.best:'')
 $('msg').textContent=paused?'일시정지 · P':next>1&&next%5===1&&elapsed<4?'완주 · 최고 기록 '+localStorage.best+'초':''
 ctx.fillStyle='#22485b';ctx.fillRect(0,0,300,300)
 function dot(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()}
 dot(150,150,125,'#425a51');dot(150,150,111,'#dde2dc');dot(150,150,98,'#485e55')
 for(let i=0;i<5;i++)dot(150-105*cos(i*step),150-105*sin(i*step),i===next%5?12:6,i===next%5?'#ffbc43':'#203248')
 ctx.save();ctx.translate(150-radius*.256*cos(angle),150-radius*.256*sin(angle));ctx.rotate(-yaw);ctx.fillStyle='#68fff6';ctx.strokeStyle='#123';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,-21);ctx.lineTo(14,15);ctx.lineTo(0,10);ctx.lineTo(-14,15);ctx.closePath();ctx.stroke();ctx.fill();ctx.restore()
}
let last=performance.now()
function frame(now){
 let dt=T.MathUtils.clamp((now-last)/1000,0,.1);last=now
 if(!paused)tick(dt)
 hud();renderer.render(scene,cam);requestAnimationFrame(frame)
}
frame(last)
