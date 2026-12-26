import * as T from '../../node_modules/three/build/three.module.js'
import {bmwCar,models} from '../landmarks/bmw-car.js'
import {courses,lapLength} from '../landmarks/bmw-layout.js'
import {engineSound} from './engine-sound.js'

const {sin,cos,abs,min,max,hypot}=Math
// Pull falls away towards the published top speed. The launch figure is solved so
// that a full-throttle run from rest takes exactly the published 0-100 km/h time.
export function thrust(model){
 const limit=model.top/3.6*1.012,fade=v=>max(0,1-(v/limit)**2.4)
 let area=0;for(let i=0;i<400;i++)area+=100/3.6/400/fade((i+.5)*100/3.6/400)
 return v=>area/model.zero*fade(v)
}
// Gear and crank speed for the display and the sound; an EV has a single ratio.
const shifts=[0,15,25,35,45,55,64,78]
export function gearbox(v,electric){
 if(electric)return {gear:'D',rpm:min(1,abs(v)/64)}
 let g=1;while(g<7&&v>shifts[g])g++
 return {gear:g,rpm:min(1,max(.13,abs(v)/shifts[g]))}
}
// Lap progress by projection on to the centreline; three sectors stop short cuts counting.
export function lapClock(path=courses[0],start=[-1091,3061]){
 const lengths=[0];for(let i=1;i<path.length;i++)lengths.push(lengths[i-1]+hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]))
 const project=(x,z)=>{
  let best=Infinity,at=0
  for(let i=1;i<path.length;i++){
   const [a,b]=path[i-1],[c,d]=path[i],l=lengths[i]-lengths[i-1]
   if(!l)continue
   const t=max(0,min(1,((x-a)*(c-a)+(z-b)*(d-b))/(l*l))),e=hypot(x-a-(c-a)*t,z-b-(d-b)*t)
   if(e<best){best=e;at=lengths[i-1]+t*l}
  }
  return {distance:best,at}
 }
 const origin=project(...start).at
 let sector=-1,since=0
 return {
  reset(){sector=-1},
  position:s=>{const at=(origin+s+lapLength)%lapLength,i=max(1,lengths.findIndex(l=>l>=at)),t=(at-lengths[i-1])/(lengths[i]-lengths[i-1]);return path[i].map((v,k)=>path[i-1][k]+(v-path[i-1][k])*t)},
  elapsed:now=>sector<0?0:now-since,
  update(x,z,now){
   const p=project(x,z);if(p.distance>9)return
   const s=(p.at-origin+lapLength)%lapLength/lapLength
   if(s<.06&&(sector===-1||sector===2)){const lap=sector===2?now-since:undefined;sector=0;since=now;return lap}
   if(sector===0&&s>.3&&s<.45)sector=1
   else if(sector===1&&s>.63&&s<.8)sector=2
  }
 }
}
const clockText=t=>t==null?'—':Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0')

export function trackDay(player){
 const cars=new Map(),laps=lapClock(),sound=engineSound()
 let car,model,power,count=0,time=0,push=0,shake=0,last,best,sway=0,previous=0,go=0
 document.head.append(Object.assign(document.createElement('style'),{textContent:`
#trackDay{position:absolute;left:50%;bottom:4%;transform:translateX(-50%);display:grid;grid-template-columns:auto auto auto;gap:4px 24px;align-items:center;padding:12px 24px;border-radius:18px;background:linear-gradient(#10151bcc,#0a0d11ee);border-bottom:3px solid #1c69d4;text-shadow:none;font-variant-numeric:tabular-nums;white-space:nowrap}
#trackDay[hidden]{display:none}#trackDay .gear{font:italic 800 38px system-ui;color:#59b7e8;min-width:30px;text-align:center}
#trackDay .kmh{font:800 60px/1 system-ui;min-width:112px;text-align:right}#trackDay .kmh i{font:600 13px system-ui;color:#a9b5bf;margin-left:6px}
#trackDay .laps{font:600 13px/1.6 system-ui;color:#c4ced6}#trackDay .laps b{color:white;font-size:17px}
#trackDay .revs{grid-column:1/-1;height:7px;border-radius:4px;background:#2a323a;overflow:hidden}#trackDay .revs i{display:block;height:100%;background:linear-gradient(90deg,#59b7e8 0 55%,#1c69d4 55% 82%,#e02b34 82%)}
#startLights{position:absolute;top:24%;left:50%;transform:translateX(-50%);font:italic 900 clamp(60px,13vw,150px)/1 system-ui;letter-spacing:-.04em;text-shadow:0 6px 34px #0009}
#trackSound{position:absolute;right:4%;top:24%;padding:9px 14px;font-size:13px}#trackSound[hidden]{display:none}
.track-day #hud>section,.track-day #pan,.track-day #r,.track-day #tide{display:none}.track-day #hud>nav{top:4%;bottom:auto}.track-day #hud #actions{left:27%;right:auto;bottom:5%;transform:none;flex-direction:column;width:auto}.track-day.driver-view #trackDay{bottom:auto;top:4%}.track-day.driver-view #hud>nav{display:none}
@media(max-width:750px),(pointer:coarse){.track-day #hud>nav{display:none}#startLights{top:38%}.track-day #hud #actions{left:50%;bottom:4%;transform:translateX(-50%)}#trackDay,.track-day.driver-view #trackDay{top:17%;bottom:auto;padding:8px 14px;gap:2px 12px}#trackDay .kmh{font-size:38px;min-width:74px}#trackDay .gear{font-size:26px}#trackDay .laps{font-size:11px}#trackDay .laps b{font-size:13px}}`}))
 const hud=document.getElementById('hud'),panel=document.createElement('div'),lights=document.createElement('div'),mute=document.createElement('button')
 panel.id='trackDay';lights.id='startLights';mute.id='trackSound';panel.hidden=lights.hidden=mute.hidden=true
 panel.innerHTML='<span class="gear"></span><span class="kmh"><span></span><i>km/h</i></span><span class="laps"></span><span class="revs"><i></i></span>'
 hud.append(panel,lights,mute)
 const [gearText,,lapText,revs]=panel.children,kmh=panel.querySelector('.kmh span')
 const label=()=>mute.textContent=sound.muted?'엔진음 켜기':'엔진음 끄기'
 label();mute.onclick=()=>{sound.toggle();label();mute.blur()}
 const record=()=>'bmw-lap-'+model.key

 // Radial blur of the finished frame. The car and the vanishing point stay sharp.
 const blur=new T.ShaderMaterial({uniforms:{map:{value:null},amount:{value:0},aspect:{value:1}},depthTest:false,depthWrite:false,toneMapped:false,
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 v;uniform sampler2D map;uniform float amount,aspect;void main(){
   vec2 d=v-vec2(.5,.56);float k=amount*smoothstep(.10,.62,length(d*vec2(min(aspect,1.4),1.)));
   k*=smoothstep(.17,.36,length((v-vec2(.5,.36))*vec2(aspect*.72,1.)));
   vec3 c=vec3(0.);float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
   for(int i=0;i<10;i++)c+=texture2D(map,v-d*k*(float(i)+n)/10.).rgb;
   gl_FragColor=vec4(c/10.*(1.-.35*k*2.*dot(d,d)*4.),1.);}`})
 const screen=new T.Scene(),flat=new T.Camera(),size=new T.Vector2();{const m=new T.Mesh(new T.PlaneGeometry(2,2),blur);m.frustumCulled=false;screen.add(m)}

 const api={
  get active(){return !!car},get model(){return model},
  dash:v=>({name:'BMW  '+model.name,top:model.top+30,electric:model.electric,gear:gearbox(v,model.electric).gear}),
  grid:()=>laps.position(-14),
  ahead:()=>laps.position(-4),
  start(key){
   api.stop();model=models.find(m=>m.key===key)
   if(!cars.has(key))cars.set(key,bmwCar(model))
   car=cars.get(key);power=thrust(model)
   for(const o of player.children)o.visible=false
   player.add(car);car.visible=true
   last=undefined;best=+localStorage.getItem(record())||undefined
   document.body.classList.add('track-day');sound.start(model)
   api.line()
  },
  // Back on the grid: hold the car for the start lights.
  line(){laps.reset();count=3.6;go=push=sway=previous=0},
  recover(){laps.reset();push=sway=previous=0},
  stop(){
   if(!car)return
   player.remove(car);for(const o of player.children)o.visible=true
   car=undefined;panel.hidden=lights.hidden=mute.hidden=true
   document.body.classList.remove('track-day');sound.stop()
  },
  speed(v,gas,braking,dt){
   if(count>0)return 0
   if(braking)return Math.sign(v)*max(0,abs(v)-27*dt)
   if(gas&&gas*v<0)return v+gas*21*dt
   if(gas>0)return v+gas*power(v)*dt
   if(gas<0)return max(-9,v+gas*6*dt)
   return Math.sign(v)*max(0,abs(v)-(1.1+.0016*v*v)*dt)
  },
  update(dt,v,pose,gas,x,z,announce){
   time+=dt
   if(count>0){
    count-=dt
    lights.hidden=false
    const n=Math.ceil(count);lights.textContent=count>0?min(3,n):'GO!'
    lights.style.color=count>0?'#ff4338':'#5cf28a'
    if(count<=0)go=1.1
   }else if(go>0&&(go-=dt)<=0)lights.hidden=true
   const lap=laps.update(x,z,time)
   if(lap!==undefined){
    last=lap
    if(!best||lap<best){best=lap;localStorage.setItem(record(),lap);announce('최고 기록  '+clockText(lap))}
    else announce('랩 타임  '+clockText(lap))
   }
   const pull=(v-previous)/max(dt,.001);previous=v
   push+=(T.MathUtils.clamp(pull,-24,12)-push)*(1-Math.exp(-dt*4))
   const wheel=pose?.wheel??0,side=v*v*Math.tan(wheel)/2.86
   sway+=(T.MathUtils.clamp(side,-26,26)-sway)*(1-Math.exp(-dt*5))
   for(const w of car.userData.front)w.rotation.y=-wheel*1.6
   for(const w of car.userData.spin)w.rotation.x-=v*dt/car.userData.radius
   // Weight transfer: squat, dive and roll.
   car.rotation.x=T.MathUtils.clamp(push*.0022,-.045,.03);car.rotation.z=sway*.0017
   const edge=pose?.road?.edge>.0001&&abs(v)>4
   shake=(abs(v)/70)**2*.012+(edge?.035:0)
   const box=gearbox(v,model.electric)
   sound.update({...box,rpm:count>0&&gas>0&&!model.electric?.75+.12*sin(time*22):box.rpm,load:count>0?gas>0?.6:.1:max(0,gas),speed:abs(v),slip:max(0,abs(side)-13)/13,edge})
   gearText.textContent=v<-.3?'R':box.gear;kmh.textContent=Math.round(abs(v)*3.6)
   revs.firstChild.style.clipPath='inset(0 '+(1-box.rpm)*100+'% 0 0)'
   lapText.innerHTML='<b>'+clockText(laps.elapsed(time)||null)+'</b><br>직전 '+clockText(last)+'<br>최고 '+clockText(best)
  },
  camera(cam,position,yaw,v){
   const pace=min(1,abs(v)/69)
   if(count>0){ // Walk round the car while the lights count down.
    const t=T.MathUtils.smoothstep(3.6-count,0,3.3),a=yaw+.75+(Math.PI-.75)*t,d=5.6+.4*t
    cam.position.set(position.x+d*cos(a),position.y+1.05+.95*t,position.z+d*sin(a))
    cam.lookAt(position.x+cos(yaw)*5*t*t,position.y+.72+.25*t,position.z+sin(yaw)*5*t*t)
    cam.fov=52+12*t
   }else{
    const d=5.9+push*.055-.5*pace,j=n=>shake*(sin(time*n)+sin(time*n*1.7+n))
    const a=yaw-sway*.0045
    cam.position.set(position.x-d*cos(a),position.y+1.98-.38*pace+j(47),position.z-d*sin(a))
    cam.lookAt(position.x+9*cos(yaw)+j(41)*2,position.y+.92+j(53)*2,position.z+9*sin(yaw))
    cam.rotateZ(sway*-.0014)
    cam.fov=64+34*pace**1.35+max(0,push)*.25
   }
   if(cam.aspect<1)cam.fov+=12
   cam.updateProjectionMatrix()
  },
  post(renderer,cam,v){
   const amount=T.MathUtils.smoothstep(abs(v),20,68)*.17
   if(amount<.004)return
   renderer.getDrawingBufferSize(size)
   const map=blur.uniforms.map
   if(map.value?.image.width!==size.x||map.value.image.height!==size.y){map.value?.dispose();map.value=new T.FramebufferTexture(size.x,size.y);map.value.minFilter=map.value.magFilter=T.LinearFilter}
   renderer.copyFramebufferToTexture(map.value)
   blur.uniforms.amount.value=amount;blur.uniforms.aspect.value=cam.aspect
   renderer.autoClear=false;renderer.render(screen,flat);renderer.autoClear=true
  },
  // Runs after the shared HUD so its texts win.
  hud(paused,overview){
   sound.hold(paused||!car)
   if(!car)return
   panel.hidden=mute.hidden=overview
   if(overview){lights.hidden=true;return}
   const $=id=>document.getElementById(id)
   $('place').textContent='BMW '+model.name;$('lap').textContent='TEST DRIVE'
   $('goal').textContent='BMW 드라이빙 트랙 · 한 바퀴 '+(lapLength/1000).toFixed(1)+' km'
   $('mode').textContent='시승 종료 C'
   $('help').textContent='W 가속　 S 제동·후진　 A/D 조향　 Space 급제동　 F 운전석　 R 트랙 복귀　 C 시승 종료'
  }
 }
 return api
}
