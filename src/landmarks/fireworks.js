// New Year fireworks off Sky Cloud Plaza in Seaside Park, adapted from promo/fireworks/show.js.
// One 90 second programme repeats without a gap. Every spark is a function of the shared
// server time, so all visitors see the same shells and nothing is simulated per frame.
import * as T from 'three'
import {shore} from '../transport/rail.js'
const {sin,cos,min,max,exp,PI}=Math,V=T.Vector3
// 31 December 2026 to the end of 1 January 2027, Korean time.
export const season=[Date.UTC(2026,11,30,15),Date.UTC(2027,0,1,15)]
export const onSeason=ms=>ms>=season[0]&&ms<season[1]
export const LOOP=90
// Barges lie off the plaza. u runs along the shore, h is height, w is further out.
const sea=new V(6293,0,842),out=new V(.867,0,.499),along=new V(.499,0,-.867)
const at=(u,h,w=0)=>sea.clone().addScaledVector(along,u).addScaledVector(out,w).setY(h)
// Visitors spread along the promenade, k from 0 to 1, so they do not stand inside each other.
export function viewpoint(k=Math.random()){
 const {x,z}=shore(1008+40*k,-4.6)
 return {x,z,yaw:Math.atan2(sea.z-z,sea.x-x)}
}
export const distanceTo=(x,z)=>Math.hypot(x-sea.x,z-sea.z)
const C={gold:[1,.46,.08],white:[1,.93,.8],pink:[1,.07,.42],red:[1,.12,.08],green:[.18,1,.42],blue:[.22,.36,1],violet:[.5,.12,1],amber:[1,.4,.08],silver:[.8,.88,1]}
const pairs=[['gold','amber'],['pink','white'],['blue','silver'],['green','gold'],['violet','pink'],['red','gold'],['silver','blue']]
const random=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}

export function programme(){
 const R=random(2027),b=[]
 const shell=(t,u,h,[c,to],size,n,kind='peony')=>b.push({t,u,h,w:(R()-.5)*50,c:C[c],c2:C[to],size,n,kind,rise:kind!=='fan'})
 const row=(t,pair,step=0,count=9)=>{for(let i=0;i<count;i++)shell(t+i*step,((i+.5)/count-.5)*(count>9?400:300),3,pair,54,70,'fan')}
 // Single flowers with room to breathe, pairs and low rows in turn
 for(let t=0,i=0;t<66;t+=1.1+R()*.6,i++){
  const pair=pairs[i%7],u=(R()-.5)*170,h=84+R()*34
  if(i%5===4)shell(t,u*.4,118,['gold','amber'],86,520,'willow')
  else if(i%5===2)for(const s of [-1,1])shell(t+.1+.1*s,s*(45+R()*25),h,pairs[(i+s+7)%7],56,300)
  else shell(t,u,h,pair,58+R()*22,420)
 }
 row(14,pairs[0],.08);row(31,pairs[2],.08);row(48,pairs[4],.08)
 // Finale: a burning wall on the water under one great flower
 for(let k=0;k<7;k++)row(68+k*1.3,k%3===1?['white','silver']:pairs[0],0,13)
 for(let i=0;i<22;i++)shell(68.5+i*.42,(R()-.5)*320,76+R()*50,pairs[i%7],40+R()*22,230)
 shell(74,0,126,pairs[1],118,1300)
 for(const s of [-1,0,1])shell(79+.1*Math.abs(s),s*95,s?112:128,pairs[0],s?98:134,s?800:1300,'willow')
 // Gentle afterwards, so the last sparks meet the first of the next round
 for(const [t,i] of [[82.6,3],[84.6,2],[86.6,4],[88.4,6]])shell(t,(i-3.5)*30,102,pairs[i],62,420)
 return b
}
// Seconds since a moment of the repeating programme.
const since=(now,t)=>((now-t)%LOOP+LOOP)%LOOP
export function glowAt(bursts,now,glow){
 glow.setRGB(0,0,0)
 for(const b of bursts){
  const t=since(now,b.t);if(t>4)continue
  const k=(b.kind==='fan'?.12:.6)*(b.size/60)*min(1,t*14)*exp(-t*(b.kind==='willow'?1.1:2))
  glow.r+=b.c[0]*k;glow.g+=b.c[1]*k;glow.b+=b.c[2]*k
 }
 const top=max(glow.r,glow.g,glow.b);return top>2?glow.multiplyScalar(2/top):glow
}
function sparks(bursts,density){
 const R=random(7),P=[],push=(...a)=>{for(const v of a)P.push(v)}   // o3 v3 | t0 life trail drag | g width flicker power | c3 c2(3)
 for(const b of bursts){
  const o=at(b.u,b.h,b.w),fan=b.kind==='fan',willow=b.kind==='willow',n=Math.round(b.n*density)
  if(b.rise){
   const dur=1.1,g=at(b.u*.8,2,b.w)
   push(g.x,g.y,g.z,(o.x-g.x)/dur,(o.y-g.y)/dur,(o.z-g.z)/dur,since(b.t,dur),dur,.34,.02,0,.8,0,1.1,...C.gold,...C.amber)
  }
  for(let i=0;i<n;i++){
   let x,y,z,s
   if(fan){const a=(R()-.5)*1.5;x=sin(a);y=cos(a)*(.85+.3*R());z=(R()-.5)*.8;s=b.size*(.5+.62*R())}
   else{const k=1-2*(i+.5)/n,a=i*2.39996,r=Math.sqrt(1-k*k);x=r*cos(a);y=k;z=r*sin(a);s=b.size*(willow?.72+.36*R():.93+.12*R())}
   const drag=fan?1.5:willow?1.15:1.9,v=new V().addScaledVector(along,x).addScaledVector(out,z).setY(y).multiplyScalar(s*drag)
   const life=fan?1.1+.7*R():willow?2.7+R():1.45+.6*R()
   push(o.x,o.y,o.z,v.x,v.y,v.z,b.t+(fan?.12*R():0),life,fan?.3:willow?.62:.3,drag,fan?10:willow?9:5,willow?.42:.5,R(),fan?1.7:willow?2.3:2.6,...b.c,...b.c2)
  }
 }
 return P
}

export function fireworks(scene,{touch,reduced,sea:water}){
 const bursts=programme(),P=sparks(bursts,touch?.5:1)
 const buffer=new T.InstancedInterleavedBuffer(new Float32Array(P),20),g=new T.InstancedBufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([0,-1,0,1,-1,0,1,1,0,0,1,0],3));g.setIndex([0,1,2,0,2,3])
 for(const [n,s,o] of [['o',3,0],['v',3,3],['a',4,6],['b',4,10],['c1',3,14],['c2',3,17]])g.setAttribute(n,new T.InterleavedBufferAttribute(buffer,s,o))
 g.instanceCount=P.length/20
 const u={now:{value:0},size:{value:new T.Vector2()},clear:{value:1}}
 const mesh=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,vertexShader:`
  attribute vec3 o,v,c1,c2;attribute vec4 a,b;uniform float now;uniform vec2 size;varying vec3 col;varying vec2 q;
  vec3 path(float t){float e=(1.-exp(-a.w*t))/a.w;return o+v*e-vec3(0.,b.x*(t-e)/max(a.w,.6),0.);}
  void main(){
   float t=mod(now-a.x+${LOOP}.,${LOOP}.),k=t/a.y;q=position.xy;
   gl_Position=vec4(2.,2.,2.,1.);
   if(k>=1.)return;
   vec4 h=projectionMatrix*viewMatrix*vec4(path(t),1.),l=projectionMatrix*viewMatrix*vec4(path(max(0.,t-a.z)),1.);
   if(h.w<1.||l.w<1.)return;
   vec2 d=(h.xy/h.w-l.xy/l.w)*size;float n=length(d);d=n>.01?d/n:vec2(1.,0.);
   vec4 p=mix(l,h,position.x);
   float wide=max(max(1.,size.y/1000.),b.y*.72*size.y*projectionMatrix[1][1]*.5/p.w);
   p.xy+=(vec2(-d.y,d.x)*position.y*wide+d*(position.x*2.-1.)*wide)/size*2.*p.w;
   p.z=min(p.z,p.w*.99999); // still seen beyond the far plane
   gl_Position=p;
   float fade=pow(1.-k,1.25)*(k>.5?.55+.75*step(.5,fract(b.z*17.+now*(9.+6.*b.z))):1.);
   col=mix(c1,c2,smoothstep(.12,.6,k))*b.w*fade*(.42+.58*smoothstep(0.,.55,t)+1.1*exp(-t*16.));
  }`,fragmentShader:`uniform float clear;varying vec3 col;varying vec2 q;void main(){
   float w=1.-q.y*q.y;gl_FragColor=vec4(col*clear*w*(.08+.92*q.x*q.x*q.x),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`}))
 mesh.name='fireworks';mesh.frustumCulled=false;mesh.renderOrder=5;mesh.visible=false
 mesh.onBeforeRender=renderer=>renderer.getDrawingBufferSize(u.size.value)
 scene.add(mesh)
 // Coloured light on the park. The lights always exist, switching them off would rebuild every material.
 const glow=new T.Color(),sky=new T.HemisphereLight(0xffffff,0x443a33,0),lights=[sky];scene.add(sky)
 if(!touch){const back=new T.DirectionalLight(0xffffff,0);back.position.copy(at(0,130));back.target.position.copy(at(0,0,-330));scene.add(back,back.target);lights.push(back)}
 let audio,noise,last
 const boom=(b,wait,loud)=>{
  const t=audio.currentTime+wait,src=audio.createBufferSource(),low=audio.createBiquadFilter(),amp=audio.createGain(),fan=b.kind==='fan'
  src.buffer=noise;low.type='lowpass';low.frequency.setValueAtTime(fan?900:520,t);low.frequency.exponentialRampToValueAtTime(70,t+.8)
  amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(loud*(fan?.12:min(1.1,b.size/80)),t+.012);amp.gain.exponentialRampToValueAtTime(.0001,t+1.5)
  src.connect(low).connect(amp).connect(audio.out);src.start(t,Math.random()*.4,1.55)
 }
 return {
  get sounding(){return audio?.state==='running'},
  // Browsers only allow sound after a click, so the visitor turns it on.
  toggleSound(){
   if(!audio){
    audio=new AudioContext();audio.out=audio.createDynamicsCompressor();audio.out.connect(audio.destination)
    noise=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
    return audio.resume()
   }
   return audio.state==='running'?audio.suspend():audio.resume()
  },
  update(camera,ms,{night,cloud,running}){
   const range=distanceTo(camera.position.x,camera.position.z),now=ms/1000%LOOP
   mesh.visible=running&&range<4200
   u.now.value=now;u.clear.value=1-.7*cloud
   if(mesh.visible&&!reduced)glowAt(bursts,now,glow);else glow.setRGB(0,0,0)
   const near=night*max(0,1-range/1300)
   lights.forEach((l,i)=>{l.color.copy(glow);l.intensity=near*(i?1.4:.6)})
   water.glow.value.copy(glow).multiplyScalar(mesh.visible?night*(1-.7*cloud):0)
   // The bang arrives later than the flash: 340 metres each second.
   if(audio?.state==='running'&&!document.hidden&&mesh.visible&&range<1800&&last!==undefined){
    const step=since(now,last)
    if(step<1)for(const b of bursts)if(since(b.t,last)<step)boom(b,Math.hypot(range,b.h)/340,.9*min(1,(330/max(200,range))**1.3))
   }
   last=now
  }
 }
}
fireworks.source=at(0,100)
