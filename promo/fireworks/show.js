// The fireworks night, for the reel only. The game never loads this.
// Everything is a function of show time, so any frame can be drawn alone.
import * as T from 'three'
import {avatar} from '../../src/player/avatar.js'
import {plazaBlocked,spots} from '../../src/regions/sky-plaza-layout.js'
import {UnrealBloomPass} from '../../node_modules/three/examples/jsm/postprocessing/UnrealBloomPass.js'
const {sin,cos,PI,min,max,exp,hypot,random:_}=Math,V=T.Vector3
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const ease=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)}
// Barges lie off the plaza. u runs along the shore, h is height, w is further out.
const sea=new V(6293,0,842),out=new V(.867,0,.499),along=new V(.499,0,-.867)
const at=(u,h,w=0)=>sea.clone().addScaledVector(along,u).addScaledVector(out,w).setY(h)
const C={gold:[1,.62,.2],white:[1,.93,.8],pink:[1,.16,.5],red:[1,.12,.08],green:[.18,1,.42],blue:[.22,.36,1],violet:[.55,.22,1],amber:[1,.4,.08],silver:[.8,.88,1]}

export function programme(){
 const R=rng(2026),b=[]
 const shell=(t,u,h,c,o={})=>b.push({t,u,h,c:C[c],c2:C[o.to??c],size:(o.size??46)*(o.kind==='fan'?1:1.32),n:Math.round((o.n??230)*1.9),kind:o.kind??'peony',w:o.w??(R()-.5)*50,rise:o.rise??true})
 const row=(t,c,o={})=>{for(let i=0;i<(o.count??9);i++)b.push({t:t+(o.step??0)*Math.abs(i-(o.from??0))+R()*.05,u:((i+.5)/(o.count??9)-.5)*(o.span??300),h:3,c:C[c],c2:C[o.to??c],size:o.size??52,n:o.n??70,kind:'fan',w:0,rise:false})}
 // Act 1, single shells with room to breathe
 shell(10,0,128,'gold',{size:62,n:340,kind:'willow'})
 shell(11.1,-52,110,'pink',{to:'white'});shell(11.5,50,116,'blue',{to:'silver'})
 shell(12.3,-8,138,'green',{size:56,n:300})
 // Act 2, colour over a low row
 row(13,'gold',{count:9,step:.07,from:0})
 shell(13.2,-66,104,'violet');shell(13.45,62,112,'red',{to:'gold'});shell(13.9,0,132,'pink',{to:'gold',size:60,n:320})
 row(14.4,'white',{count:9,step:.07,from:8})
 shell(14.6,-40,120,'blue',{to:'silver'});shell(14.8,38,106,'green');shell(15.2,-78,126,'gold',{kind:'willow'});shell(15.5,76,130,'gold',{kind:'willow'})
 for(let i=0;i<9;i++)shell(15.8+i*.13,(R()-.5)*190,92+R()*52,['pink','blue','violet','red','green'][i%5],{to:'white',size:34+R()*14,n:170})
 // Finale, the photographed one: a burning wall along the water and one great flower above it
 for(let k=0;k<9;k++)row(17.2+k*.42,k%3===1?'white':'gold',{count:15,span:400,size:60+k*2,n:80,to:'amber'})
 for(let i=0;i<34;i++)shell(17.3+i*.105,(R()-.5)*330,86+R()*66,['blue','violet','pink','gold','red','silver'][i%6],{to:i%2?'white':'violet',size:32+R()*18,n:170,rise:i%3===0})
 shell(19.1,0,150,'pink',{to:'white',size:92,n:760,w:0});shell(20.7,0,150,'gold',{size:104,n:900,kind:'willow',w:0})
 shell(20.75,-95,136,'gold',{size:76,n:520,kind:'willow'});shell(20.8,95,136,'gold',{size:76,n:520,kind:'willow'})
 // Heard from the traffic jam
 for(let i=0;i<13;i++)shell(-29.4+i*.42,(R()-.5)*120,84+R()*62,['gold','pink','blue','green','red'][i%5],{to:'white',size:34+R()*20,n:210,rise:i%2===0})
 return b.sort((a,b)=>a.t-b.t)
}
function fireworks(scene,bursts){
 const R=rng(7),P=[],push=(...a)=>P.push(...a)   // o3 v3 | t0 life trail drag | g width flick power | c3 c2(3)
 for(const b of bursts){
  const o=at(b.u,b.h,b.w)
  if(b.rise){
   const dur=1.1,g=at(b.u*.8,2,b.w)
   for(let i=0;i<3;i++)push(g.x,g.y,g.z,(o.x-g.x)/dur,(o.y-g.y)/dur,(o.z-g.z)/dur,b.t-dur,dur,.34,.02,0,.8,0,1.1,...C.gold,...C.amber)
  }
  const fan=b.kind==='fan',willow=b.kind==='willow'
  for(let i=0;i<b.n;i++){
   let x,y,z,s
   if(fan){const a=(R()-.5)*1.5,q=(R()-.5)*.8;x=sin(a);y=cos(a)*(.85+.3*R());z=q;s=b.size*(.5+.62*R())}
   else{const k=1-2*(i+.5)/b.n,a=i*2.39996,r=Math.sqrt(1-k*k);x=r*cos(a);y=k;z=r*sin(a);s=b.size*(willow?.72+.36*R():.93+.12*R())}
   const drag=fan?1.5:willow?1.15:1.9,v=new V().addScaledVector(along,x).addScaledVector(out,z).setY(y).multiplyScalar(s*drag)
   const life=fan?1.1+.7*R():willow?2.7+1*R():1.45+.6*R()
   push(o.x,o.y,o.z,v.x,v.y,v.z,b.t+(fan?.12*R():0),life,fan?.3:willow?.62:.3,drag,fan?10:willow?9:5,willow?.42:.5,R(),fan?1.7:willow?2.3:2.6,...b.c,...b.c2)
   // White hearts inside the coloured shells
   if(!fan&&!willow&&i%4===0)push(o.x,o.y,o.z,v.x*.42,v.y*.42,v.z*.42,b.t,life*.75,.12,drag,5,.42,R(),2.2,...C.white,...b.c)
  }
 }
 const buffer=new T.InstancedInterleavedBuffer(new Float32Array(P),20),g=new T.InstancedBufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([0,-1,0,1,-1,0,1,1,0,0,1,0],3));g.setIndex([0,1,2,0,2,3])
 for(const [n,s,o] of [['o',3,0],['v',3,3],['a',4,6],['b',4,10],['c1',3,14],['c2',3,17]])g.setAttribute(n,new T.InterleavedBufferAttribute(buffer,s,o))
 const u={now:{value:0},size:{value:new T.Vector2(1080,1920)},gain:{value:1.4}}
 const m=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,vertexShader:`
  attribute vec3 o,v,c1,c2;attribute vec4 a,b;uniform float now;uniform vec2 size;varying vec3 col;varying vec2 q;
  vec3 path(float t){float e=(1.-exp(-a.w*t))/a.w;return o+v*e-vec3(0.,b.x*(t-e)/max(a.w,.6),0.);}
  void main(){
   float t=now-a.x,k=t/a.y;q=position.xy;
   if(t<=0.||k>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
   vec4 h=projectionMatrix*viewMatrix*vec4(path(t),1.),l=projectionMatrix*viewMatrix*vec4(path(max(0.,t-a.z)),1.);
   if(h.w<1.||l.w<1.){gl_Position=vec4(2.,2.,2.,1.);return;}
   vec2 d=(h.xy/h.w-l.xy/l.w)*size;float n=length(d);d=n>.01?d/n:vec2(1.,0.);
   vec4 p=mix(l,h,position.x);
   float wide=max(size.y/2100.,b.y*.72*size.y*projectionMatrix[1][1]*.5/p.w);
   p.xy+=(vec2(-d.y,d.x)*position.y*wide+d*(position.x*2.-1.)*wide)/size*2.*p.w;
   gl_Position=p;
   float fade=pow(1.-k,1.25)*(k>.5?.55+.75*step(.5,fract(b.z*17.+now*(9.+6.*b.z))):1.);
   col=mix(c1,c2,smoothstep(.12,.6,k))*b.w*fade*(.42+.58*smoothstep(0.,.55,t)+1.1*exp(-t*16.));
  }`,fragmentShader:`uniform float gain;varying vec3 col;varying vec2 q;void main(){float w=1.-q.y*q.y;gl_FragColor=vec4(col*gain*w*(.08+.92*q.x*q.x*q.x),1.);}`})
 g.instanceCount=P.length/20
 const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=5;scene.add(mesh)
 // Smoke remembers the last flashes
 const puff=[];for(const b of bursts)if(b.kind!=='fan'||R()<.3)for(let i=0;i<2;i++)puff.push(...at(b.u+(R()-.5)*30,b.h+(b.kind==='fan'?22:-6)+(R()-.5)*24,b.w).toArray(),b.t,b.size*(.8+R()*.5),R())
 const pg=new T.InstancedBufferGeometry(),pb=new T.InstancedInterleavedBuffer(new Float32Array(puff),6)
 pg.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));pg.setIndex([0,1,2,0,2,3])
 pg.setAttribute('o',new T.InterleavedBufferAttribute(pb,3,0));pg.setAttribute('a',new T.InterleavedBufferAttribute(pb,3,3));pg.instanceCount=puff.length/6
 const pu={now:u.now,flash:{value:new T.Color()}}
 const smoke=new T.Mesh(pg,new T.ShaderMaterial({uniforms:pu,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`
  attribute vec3 o,a;uniform float now;varying vec2 q;varying float k;varying float s;void main(){float t=now-a.x;q=position.xy;s=a.z;k=t<0.||t>7.?0.:smoothstep(0.,.7,t)*(1.-t/7.);
  vec4 p=viewMatrix*vec4(o+vec3(2.6,.9,1.)*t,1.);p.xy+=position.xy*a.y*(.55+.16*t);gl_Position=k>0.?projectionMatrix*p:vec4(2.);}`,fragmentShader:`
  uniform vec3 flash;varying vec2 q;varying float k,s;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  void main(){vec2 p=q*2.2+s*40.;float d=.55*n(p)+.3*n(p*2.1)+.15*n(p*4.3);float e=smoothstep(1.,.15,length(q)+.55*(d-.5));gl_FragColor=vec4((flash*.05+vec3(.0035,.0038,.005))*e*d*k,1.);}`}))
 smoke.frustumCulled=false;smoke.renderOrder=4;scene.add(smoke)
 // Light that reaches the ground
 const glow=new T.Color()
 return (now,w,h)=>{
  u.now.value=now;u.size.value.set(w,h);glow.setRGB(0,0,0)
  for(const b of bursts){const t=now-b.t;if(t>0&&t<3){const k=(b.kind==='fan'?.16:.6)*(b.size/46)*min(1,t*14)*exp(-t*(b.kind==='willow'?1.1:2));glow.r+=b.c[0]*k;glow.g+=b.c[1]*k;glow.b+=b.c[2]*k}}
  const top=max(glow.r,glow.g,glow.b);if(top>2.4)glow.multiplyScalar(2.4/top)
  pu.flash.value.copy(glow);return glow
 }
}
// ---- Drones: an airliner made of lights, then letters ----
function airliner(n){
 const R=rng(31),p=[],ring=(x)=>{const a=x<-13?1-((-13-x)/9)**1.6*.86:x>15?Math.sqrt(max(0,1-((x-15)/6)**2)):1;return 2.5*max(.06,a)}
 for(let x=-22;x<=21;x+=.62)for(let i=0,m=20;i<m;i++){const a=i/m*2*PI,r=ring(x);p.push([x,r*sin(a)+(x<-13?(-13-x)*.12:0),r*cos(a)])}
 const wing=(x0,x1,z0,z1,c0,c1,y0,y1,k)=>{for(const s of [-1,1])for(let i=0;i<k;i++){const u=R()**.9,e=R()<.45?(R()<.5?0:1):R(),c=c0+(c1-c0)*u;p.push([x0+(x1-x0)*u-e*c,y0+(y1-y0)*u,s*(z0+(z1-z0)*u)])}}
 wing(6,-7,2.2,22,8,2,-1,1.4,330);wing(-16,-21,1,8.5,4.2,1.6,1,1.6,110)
 for(let i=0;i<130;i++){const u=R(),c=6.5-4*u,e=R()<.4?0:R();p.push([-14.5-6*u-e*c,2.2+8.4*u,0])}
 for(const s of [-1,1])for(let x=0;x<4.4;x+=.7)for(let i=0;i<12;i++){const a=i/12*2*PI;p.push([x+1.6,-2.5+1.25*sin(a),s*7.4+1.25*cos(a)])}
 while(p.length<n)p.push([-1,0,0].map((v,i)=>p[p.length%1200][i]+(R()-.5)*.25))
 return p.slice(0,n)
}
// Incheon Bridge: two 238 m diamond towers, 800 m apart, taller here than true so they read as drones.
// Each entry is [x,y,z,part]: 0 tower, 1 stay, 2 deck, 3 water, 4 car
function cableBridge(n){
 const R=rng(17),p=[],deck=x=>3.5*(1-(x/84)**2),line=(a,b,k,part)=>{for(let i=0;i<k;i++){const t=(i+.5)/k;p.push([...a.map((v,j)=>v+(b[j]-v)*t),part])}}
 for(const x of [-34,34]){
  for(const z of [-1,1]){line([x,-13,z*3.4],[x,0,z*6],20,0);line([x,0,z*6],[x,24,z*.8],36,0)}
  line([x,24,0],[x,40,0],34,0);line([x,24,.9],[x,38,.9],26,0)
  for(const s of [-1,1])for(let i=1;i<=12;i++)for(const z of [-1,1]){const X=x+s*i*2.65;line([x,24+i*1.15,0],[X,deck(X),z*5.6],6+Math.round(i*.75),1)}
 }
 for(const z of [-5.6,5.6])for(let x=-84;x<=84;x+=1.05)p.push([x,deck(x),z,2])
 for(let i=0;i<70;i++)p.push([(R()-.5)*166,0,i%2?2.4:-2.4,4])
 while(p.length<n)p.push([(R()-.5)*170,-17-R()*3,(R()-.5)*26,3])
 return p.slice(0,n)
}
function letters(lines,n,px,width){
 const c=document.createElement('canvas');c.width=1000;c.height=lines.length*330
 const g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff'
 lines.forEach((s,i)=>{let f=300;do g.font=`900 ${f}px Pretendard, "Apple SD Gothic Neo"`;while(g.measureText(s).width>960&&(f-=6));g.fillText(s,500,165+i*330)})
 const d=g.getImageData(0,0,c.width,c.height).data,p=[]
 const on=(x,y)=>d[4*(Math.round(y)*c.width+Math.round(x))+3]>128
 for(let y=px/2,j=0;y<c.height;y+=px*.87,j++)for(let x=(j%2?px/2:0);x<c.width;x+=px)if(on(x,y))p.push([(x-500)/1000*width,-(y-c.height/2)/1000*width])
 const R=rng(5);p.sort(()=>R()-.5);const m=p.length;while(p.length<n)p.push(p[p.length%m]);return p.slice(0,n)
}
function drones(scene){
 const N=2300,R=rng(99),plane=airliner(N),span=cableBridge(N),one=letters(['안녕','2026'],N,17,150),two=letters(['반가워','2027'],N,17,150)
 const home=Array.from({length:N},(_,i)=>at(((i%64)/63-.5)*110,2,-110+Math.floor(i/64)*1.6))
 const pos=new Float32Array(N*3),col=new Float32Array(N*3),geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('color',new T.BufferAttribute(col,3))
 const S=7000,sp=new Float32Array(S*3),sc=new Float32Array(S*3),sg=new T.BufferGeometry()
 sg.setAttribute('position',new T.BufferAttribute(sp,3));sg.setAttribute('color',new T.BufferAttribute(sc,3))
 const scale={value:1},mat=px=>new T.ShaderMaterial({uniforms:{px:{value:px},scale},transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`attribute vec3 color;varying vec3 c;uniform float px,scale;void main(){c=color;vec4 p=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(px*scale*560./-p.z,1.6,px*scale*3.);}`,fragmentShader:`varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*smoothstep(1.,.2,d),1.);}`})
 const pts=new T.Points(geo,mat(6.4)),spk=new T.Points(sg,mat(4));for(const o of [pts,spk]){o.frustumCulled=false;o.renderOrder=6;scene.add(o)}
 const seed=Float32Array.from({length:Math.max(N,S)*4},R)
 // Flight: a shallow diving turn over the plaza, nose towards the crowd and right.
 const flight=t=>{const k=(t-4.6)/4,u=30-40*k,h=142-24*k;return at(u,h,-20-40*k)}
 // Nose down towards the crowd and to the right, wings opened to the viewer like the photographed drone show.
 const basis=t=>{const r=new V(-.09,0,.996),far=new V(.996,0,.09),f=r.clone().multiplyScalar(.66).addScaledVector(far,-.52).add(new V(0,-.44-.03*sin(t),0)).normalize()
  const n=new V(0,1,0).multiplyScalar(.5).addScaledVector(far,-.8).addScaledVector(r,.12*sin(t*.6));n.addScaledVector(f,-n.dot(f)).normalize();return [f,n,f.clone().cross(n)]}
 const face=[new V(-.09,0,.996),new V(0,1,0)] // letters read from the plaza
 const a=new V(),b=new V()
 const onPlane=(i,t,B,o,v)=>{const q=plane[i],k=2.5;return v.copy(o).addScaledVector(B[0],q[0]*k).addScaledVector(B[1],q[1]*k).addScaledVector(B[2],q[2]*k)}
 const onText=(q,v,h)=>v.copy(at(0,h,-20)).addScaledVector(face[0],q[0]).addScaledVector(face[1],q[1])
 const wander=(i,t,v)=>v.copy(at((seed[4*i]-.5)*170,60+seed[4*i+1]*95,-90+seed[4*i+2]*80)).add(new V(sin(t*.9+seed[4*i+3]*40)*5,cos(t*.7+i)*4,sin(t*.8+i*2)*5))
 // It turns slowly while cars of light cross it.
 const onBridge=(i,t,v)=>{let [x,y,z,part]=span[i];if(part===4){x=((x+83+(z>0?-1:1)*t*13)%166+166)%166-83;y=3.5*(1-(x/84)**2)+.6}else if(part===3)y+=.8*sin(t*2+x*.3)
  const a=.5-.075*(t-6);return v.copy(at(16,112,-20)).addScaledVector(face[0],x*cos(a)-z*sin(a)).addScaledVector(face[1],y*1.12).addScaledVector(out,x*sin(a)+z*cos(a))}
 const paint=[[1,.97,.9],[.3,.62,1],[1,.66,.24],[.12,.3,.7]]
 return (now,h)=>{
  scale.value=h/3840
  const shown=now>-1&&now<12||now>21.6;pts.visible=shown;spk.visible=now>2&&now<7.4
  if(!shown)return
  const B=basis(now),o=flight(now)
  for(let i=0;i<N;i++){
   const r=seed[4*i+3]
   let bright=1,tint
   if(now<12){
    const lift=ease(-.6+r*.7,1.3+r*.6,now),join=ease(1.5+r*.6,3.1+r*.6,now),turn=ease(5.3+r*.5,6.6+r*.5,now)
    a.copy(home[i]).lerp(wander(i,now,b),lift).lerp(onPlane(i,now,B,o,b),join)
    if(turn)a.lerp(onBridge(i,now,b),turn)
    bright=.55+.45*join;const part=span[i][3],to=paint[part]??(span[i][2]>0?[1,.12,.06]:[1,1,.9]);tint=[.62,.82,1].map((v,k)=>v+(to[k]*(part===1?1.4:1.7)-v)*turn)
   }else{
    const join=ease(21.8+r*.6,23.2+r*.5,now),swap=ease(25.5+r*.5,26.5+r*.5,now)
    wander(i,now,a).lerp(onText(one[i],b,128),join).lerp(onText(two[i],b,128),swap)
    bright=2.1*ease(21.6,22.4,now);const w=swap;tint=[.75+.25*w,.86-.14*w,1-.62*w]
   }
   const f=bright*(.95+.2*sin(now*7+i))
   pos.set([a.x,a.y,a.z],3*i);col.set([tint[0]*f,tint[1]*f,tint[2]*f],3*i)
  }
  geo.attributes.position.needsUpdate=geo.attributes.color.needsUpdate=true
  if(spk.visible){
   for(let i=0;i<S;i++){
    const life=2.6,born=now-((now/life+seed[4*i])%1)*life,t=now-born
    if(born<2.9||born>5.3){sc.set([0,0,0],3*i);continue}
    onPlane(Math.floor(seed[4*i+1]*N),born,basis(born),flight(born),a)
    const e=1.7*t;a.x+=(seed[4*i+2]-.5)*13*e;a.y+=(seed[4*i+3]-.42)*13*e-1.4*t*t;a.z+=(seed[(4*i+5)%seed.length]-.5)*13*e
    const f=.62*(1-t/life)**1.4*(.5+.8*(sin(now*11+i*3)>-.2)),warm=i%23===0
    sp.set([a.x,a.y,a.z],3*i);sc.set(warm?[f*1.2,f*.3,f*.25]:[f*.5,f*.74,f],3*i)
   }
   sg.attributes.position.needsUpdate=sg.attributes.color.needsUpdate=true
  }
 }
}
// ---- Crowd: the game's own people in winter clothes, frozen into a few poses and repeated ----
function people(scene,list,floor){
 const R=rng(12),hold=new T.Group(),kinds=[]
 for(let k=0;k<10;k++){
  const phone=k%2===1,one=avatar(hold,k%6),h=new V(.17,1.5+.05*(k%3),.42)
  for(let i=0;i<3;i++)one(new V(),PI/2,0,'walk',.03+.4*k,true,phone?{arm:'Right',grip:.95,handle:h,phase:k}:{phase:k*.7})
  one.root.rotation.y=0;one.root.updateMatrixWorld(true)
  const parts=[]
  one.root.traverse(o=>{
   if(!o.isMesh||o.material.isShaderMaterial||!o.visible)return
   const g=new T.BufferGeometry(),p=o.geometry.attributes.position,q=new Float32Array(p.count*3),v=new V()
   for(let i=0;i<p.count;i++){o.getVertexPosition(i,v);v.applyMatrix4(o.matrixWorld);q.set([v.x,v.y,v.z],3*i)}
   for(const n of ['uv','part','color'])if(o.geometry.attributes[n])g.setAttribute(n,o.geometry.attributes[n])
   g.setAttribute('position',new T.BufferAttribute(q,3))
   if(o.geometry.index)g.setIndex(o.geometry.index)
   g.computeVertexNormals();parts.push([g,[o.material].flat()[0]])
  })
  kinds.push({phone:phone&&h,parts,who:[]})
 }
 list.forEach((p,i)=>kinds[p.phone?1+2*Math.floor(R()*5):2*Math.floor(R()*5)].who.push({...p,s:.9+R()*.17,turn:(R()-.5)*.5,ph:R()*9}))
 const screens=[],m=new T.Matrix4(),q=new T.Quaternion(),up=new V(0,1,0),mesh=[]
 for(const k of kinds){
  for(const [g,mat] of k.parts){const o=new T.InstancedMesh(g,mat,max(1,k.who.length));o.count=k.who.length;o.frustumCulled=false;o.receiveShadow=false;scene.add(o);mesh.push([o,k])}
  if(k.phone)for(const w of k.who)screens.push([w,k.phone])
 }
 const glass=new T.InstancedMesh(new T.PlaneGeometry(.075,.155),new T.MeshBasicMaterial({color:new T.Color(.5,.68,1).multiplyScalar(1.15),toneMapped:false,side:T.DoubleSide}),max(1,screens.length)),case_=new T.InstancedMesh(new T.BoxGeometry(.084,.166,.009),new T.MeshStandardMaterial({color:0x0b0c10}),max(1,screens.length))
 for(const o of [glass,case_]){o.count=screens.length;o.frustumCulled=false;scene.add(o)}
 const place=(w,t)=>{q.setFromAxisAngle(up,PI/2-(w.yaw+w.turn+.05*sin(t*.8+w.ph)));return m.compose(new V(w.x,(w.y??=floor(w.x,w.z))+.012*sin(t*2.1+w.ph),w.z),q,new V(w.s,w.s,w.s))}
 return (t,glow)=>{
  for(const [o,k] of mesh){k.who.forEach((w,i)=>o.setMatrixAt(i,place(w,t)));o.instanceMatrix.needsUpdate=true}
  const c=new T.Color()
  screens.forEach(([w,h],i)=>{place(w,t);const a=m.clone().multiply(new T.Matrix4().makeTranslation(h.x-.01,h.y+.1,h.z)),b=a.clone().multiply(new T.Matrix4().makeRotationY(PI).setPosition(0,0,-.007));case_.setMatrixAt(i,a);glass.setMatrixAt(i,b)
   glass.setColorAt(i,c.setRGB(.55+.5*glow.r,.6+.5*glow.g,.75+.5*glow.b))})
  glass.instanceMatrix.needsUpdate=case_.instanceMatrix.needsUpdate=true;if(glass.instanceColor)glass.instanceColor.needsUpdate=true
 }
}
// ---- Traffic that does not move ----
function jam(scene,spec,traffic,floor){
 const R=rng(44),[ax,az]=spec.from,[bx,bz]=spec.to,L=hypot(bx-ax,bz-az),d=[(bx-ax)/L,(bz-az)/L],n=[-d[1],d[0]]
 const models=[...new Set(traffic.map(v=>v.o))].slice(0,14),cars=[]
 for(const [side,dir] of spec.lanes)for(let s=2+R()*3;s<L;s+=5.6+R()*1.3){
  const o=models[Math.floor(R()*models.length)].clone(true);o.visible=true;o.traverse(q=>q.visible=true)
  cars.push({o,s,side:side+(R()-.5)*.25,dir,ph:R()*20});scene.add(o)
 }
 const lamp=(c,n)=>{const m=new T.InstancedMesh(new T.CircleGeometry(1,14),new T.MeshBasicMaterial({color:c,toneMapped:false,side:T.DoubleSide}),n);m.frustumCulled=false;scene.add(m);return m}
 const red=lamp(new T.Color(5,.16,.08),cars.length*3),white=lamp(new T.Color(3.4,3,2.3),cars.length*2),m=new T.Matrix4(),q=new T.Quaternion(),zero=new T.Matrix4().makeScale(0,0,0)
 return t=>cars.forEach((c,i)=>{
  // Everyone gains a metre, then stops again.
  const go=.9*ease(1.2+c.ph%1.4,2.3+c.ph%1.4,t),s=c.s+go*c.dir,x=ax+d[0]*s+n[0]*c.side,z=az+d[1]*s+n[1]*c.side,yaw=Math.atan2(d[1]*c.dir,d[0]*c.dir)
  c.o.position.set(x,floor(x,z),z);c.o.rotation.set(0,(spec.turn??-PI/2)-yaw,0);c.o.updateMatrixWorld(true)
  q.setFromAxisAngle(new V(0,1,0),PI/2-yaw)
  const spot=(f,l,h,w,g)=>m.compose(new V(x+cos(yaw)*f-sin(yaw)*l,c.o.position.y+h,z+sin(yaw)*f+cos(yaw)*l),q,new V(w,g,1))
  const brake=t<1.2+c.ph%1.4||t>2.1+c.ph%1.4
  for(const [k,l] of [[0,-.72],[1,.72]]){red.setMatrixAt(3*i+k,spot(-2.36,l,.74,.17,.075));white.setMatrixAt(2*i+k,spot(2.36,l*.95,.66,.13,.085))}
  red.setMatrixAt(3*i+2,brake?spot(-1.3,0,1.24,.24,.025):zero);red.instanceMatrix.needsUpdate=white.instanceMatrix.needsUpdate=true
 })
}
// Neighbours strolling to the shore past the standing cars
function stroll(scene,spec,floor){
 const [ax,az]=spec.from,[bx,bz]=spec.to,L=hypot(bx-ax,bz-az),d=[(bx-ax)/L,(bz-az)/L],yaw=Math.atan2(d[1],d[0]);let last
 const all=spec.who.map(([ahead,side,size,pose],i)=>{const a=avatar(scene,(i*2+1)%6);a.root.scale.setScalar(size);return {a,ahead,side,pose,i}})
 return t=>{
  const dt=min(.05,max(0,t-(last??t-.03)));last=t
  for(const {a,ahead,side,pose,i} of all){
   const s=spec.start+ahead+spec.speed*t+.12*sin(t+i),x=ax+d[0]*s-d[1]*side,z=az+d[1]*s+d[0]*side
   a(new V(x,floor(x,z),z),yaw+.05*sin(i*3),spec.speed,'walk',dt,true,{phase:t+i,...pose==='phone'?{arm:'Right',grip:.95,handle:new V(x,floor(x,z)+1.55*a.root.scale.y,z).add(new V(d[0]*.42-d[1]*.16,0,d[1]*.42+d[0]*.16))}:{}})
  }
 }
}
// A living room in the towers behind the park: x right, z back into the room, the window at z=0
function livingRoom(scene,{at:[X,Y,Z],yaw}){
 const g=new T.Group();g.position.set(X,Y,Z);g.rotation.y=-yaw-PI/2;scene.add(g)
 const mat=(c,r=.85,more={})=>new T.MeshStandardMaterial({color:c,roughness:r,...more}),wall=mat(0xd9d0c2),wood=mat(0x8a6444,.5),dark=mat(0x2b2d31,.5),cloth=mat(0x59636e,1),sheer=mat(0xe9e4da,1)
 const box=(x,y,z,w,h,d,m)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o}
 box(0,-.05,3,5.4,.1,7,wood);box(0,2.65,3,5.4,.1,7,wall);for(const s of [-1,1])box(s*2.65,1.3,3,.1,2.7,7,wall)
 for(let z=.4;z<6;z+=.42)box(0,.002,z,5.3,.004,.012,dark)
 // Sliding doors to the balcony, its rail outside
 for(const x of [-2.5,2.5])box(x,1.3,0,.35,2.6,.12,wall)
 for(const x of [-2.3,-1.02,1.02,2.3])box(x,1.24,0,.06,2.4,.07,dark)
 box(0,2.5,0,5,.2,.12,wall);box(0,2.39,0,4.7,.05,.07,dark);box(0,.05,0,4.7,.07,.09,dark)
 box(0,.98,-1.1,5.4,.05,.05,dark);for(let x=-2.6;x<2.7;x+=.13)box(x,.5,-1.1,.014,.95,.014,dark);box(0,-.05,-.6,5.4,.1,1.2,wall)
 for(const s of [-1,1])for(let i=0;i<7;i++){const o=new T.Mesh(new T.CylinderGeometry(.055,.075,2.36,10),sheer);o.position.set(s*(1.5+i*.12),1.2,.2+.05*(i%2));g.add(o)}
 // Sofa back, low table with tangerines, standing lamp
 box(.75,.42,3.05,2.1,.5,.28,cloth);box(.75,.24,2.72,2.1,.32,.7,cloth);box(-.85,.36,2.15,.95,.05,.55,wood);for(const x of [-1.25,-.45])box(x,.17,2.15,.05,.34,.45,dark)
 for(const [x,y,z] of [[-.95,.44,2.1],[-.82,.44,2.17],[-.9,.44,2.24],[-.89,.53,2.16],[-.62,.44,2.05]]){const o=new T.Mesh(new T.SphereGeometry(.055,16,12),mat(0xf08a1c,.6));o.position.set(x,y,z);g.add(o)}
 box(-1.75,.75,1.5,.03,1.5,.03,dark);const shade=new T.Mesh(new T.CylinderGeometry(.13,.2,.26,24,1,true),mat(0xffe2b0,1,{emissive:0xffa850,emissiveIntensity:1.5,side:T.DoubleSide}));shade.position.set(-1.75,1.55,1.5);g.add(shade)
 const lamp=new T.PointLight(0xffb066,2.6,6,1.8);lamp.position.set(-1.7,1.5,1.55);g.add(lamp)
 g.updateMatrixWorld(true)
 const who=[[-.78,.62,1,2],[-.3,.5,.6,3],[.86,.58,.95,4]].map(([x,z,size,look],i)=>{const a=avatar(scene,look);a.root.scale.setScalar(size);return {a,p:g.localToWorld(new V(x,0,z)),i}});let last
 return t=>{const dt=min(.05,max(0,t-(last??t-.03)));last=t;for(const {a,p,i} of who)a(p,yaw+[.12,.05,-.14][i],0,'walk',dt,true,{phase:t+i*2,gesture:i===1&&t>1.1&&t<2.7?'wave':''})}
}
// Seven bench rows, heights as in scripts/sky-plaza-kit.py
function audience(){
 const R=rng(8),s=spots.theatre,list=[]
 for(let k=0;k<7;k++)for(let r=16.7+2.7*k;r<18+2.7*k;r+=.9)for(let a=-1.12;a<1;a+=.72/r){
  const u=r*sin(a)+(R()-.5)*.25,v=-r*cos(a),x=s.x+u*cos(s.r)+v*sin(s.r),z=s.z-u*sin(s.r)+v*cos(s.r)
  list.push({x,z,y:.32+.34*k,yaw:-.25+(R()-.5)*.3,phone:R()<.35})
 }
 return list
}
export function show({scene,renderer,cam,shot,traffic,floor}){
 const fire=fireworks(scene,programme()),fly=shot.drones&&drones(scene)
 const back=new T.DirectionalLight(0xffffff,0),sky=new T.HemisphereLight(0xffffff,0x443a33,0);scene.add(back,back.target,sky)
 back.position.copy(at(0,130));back.target.position.copy(at(0,0,-330))
 const crowd=shot.crowd&&people(scene,[...shot.crowd.filter(p=>!plazaBlocked(p.x,p.z)),...shot.theatre?audience():[]],floor),cars=shot.jam&&jam(scene,shot.jam,traffic,floor)
 const walk=shot.stroll&&stroll(scene,shot.stroll,floor),home=shot.home&&livingRoom(scene,shot.home)
 const size=renderer.getDrawingBufferSize(new T.Vector2()),k=2
 const hdr=new T.WebGLRenderTarget(size.x*k,size.y*k,{type:T.HalfFloatType,samples:4,depthTexture:new T.DepthTexture(size.x*k,size.y*k)}),half=new T.WebGLRenderTarget(size.x,size.y,{type:T.HalfFloatType,depthBuffer:false})
 const bloom=new UnrealBloomPass(size.clone(),shot.bloom??.5,.72,.85)
 const quad=new T.Mesh(new T.PlaneGeometry(2,2)),stage=new T.Scene(),flat=new T.Camera();quad.frustumCulled=false;stage.add(quad)
 const pass=(uniforms,body,more={})=>new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,...more,vertexShader:'varying vec2 at;void main(){at=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 at;'+body})
 // The steps of src/environment/night-pass.js at reel size: contact shadows from depth, bloom, then AgX once at the very end.
 const copy=pass({map:{value:hdr.texture},deep:{value:hdr.depthTexture},pixel:{value:new T.Vector2(1/size.x,1/size.y)},clip:{value:new T.Vector2(cam.near,cam.far)}},`
  uniform sampler2D map,deep;uniform vec2 pixel,clip;
  float far(vec2 p){return clip.x*clip.y/mix(clip.y,clip.x,texture2D(deep,p).r);}
  void main(){
   vec3 c=min(texture2D(map,at).rgb,vec3(30.));float z=far(at),ao=0.;
   if(z<60.)for(int i=0;i<12;i++){float a=float(i)*2.4;float gap=z-far(at+pixel*vec2(cos(a),sin(a))*clamp(90./z,1.5,14.)*(.4+float(i)*.09));ao+=smoothstep(.025,.12,gap)*(1.-smoothstep(.2,.9,gap));}
   gl_FragColor=vec4(c*(1.-.055*ao*(1.-smoothstep(25.,60.,z))),1.);
  }`,{toneMapped:false})
 const finish=pass({map:{value:half.texture},gain:{value:shot.gain??1}},`uniform sampler2D map;uniform float gain;void main(){gl_FragColor=vec4(texture2D(map,at).rgb*gain,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`)
 return (t,now)=>{
  const glow=fire(now,size.x*k,size.y*k);fly?.(now,size.y*k);crowd?.(t,glow);cars?.(t);walk?.(t);home?.(t)
  back.color.copy(glow);back.intensity=2.4*(shot.glow??1);sky.color.copy(glow);sky.intensity=.75*(shot.glow??1)
  renderer.setRenderTarget(hdr);renderer.clear();renderer.render(scene,cam)
  quad.material=copy;renderer.setRenderTarget(half);renderer.render(stage,flat)
  bloom.render(renderer,null,half,0,false)
  quad.material=finish;renderer.setRenderTarget(null);renderer.render(stage,flat)
 }
}
