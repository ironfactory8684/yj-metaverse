import {deckOutline,portWorld,pierPath} from '../regions/port-layout.js'
import {seaWalk} from '../regions/south.js'
import {trailLine} from '../regions/coast-trail.js'
import {jinCoast,jinPaths,jinPoints} from '../landmarks/jin-layout.js'
import {leg,shore,track,stops} from '../transport/rail.js'
import {point,project} from './graph.js'
const $=id=>document.getElementById(id)
export function atlas(data,net,driver,places,jump,navigate,buses=[]){
 const canvas=$('world'),mini=$('map'),panel=$('atlas')
 let zoom=1,center=[-250,3250],scale=1,selected=places[0],drag
 const paths={},outlines=[]
 let built=0,anchor
 const add=(key,p,closed=false)=>outlines.push([key,p,closed])
 // Trace the island in short slices after the first scene, or at once when the map opens.
 function trace(limit=Infinity){
  const end=performance.now()+limit
  while(built<outlines.length&&(built%40||performance.now()<end)){
   const [key,p,closed]=outlines[built++],path=paths[key]??=new Path2D()
   path.moveTo(p[0][0],p[0][1])
   for(let i=1;i<p.length;i++)path.lineTo(p[i][0],p[i][1])
   // Closed shapes are only filled. closePath() gets slow on paths this long.
   if(closed)path.lineTo(p[0][0],p[0][1])
  }
  anchor=undefined
  if(built<outlines.length)setTimeout(trace,16,8)
 }
 for(const k of ['land','green','water'])for(const p of data[k])add(k,p,true)
 for(const [,p] of data.buildings)add('blocks',p,true)
 for(const [,type,w,,,p] of data.roads)add(type==='service'?'minor':w<11?'local':'main',p)
 for(const p of data.runways)add('air',p)
 add('land',deckOutline.map(p=>portWorld(...p)),true)
 add('walk',pierPath.map(p=>portWorld(...p)))
 add('walk',seaWalk)
 add('coastTrail',trailLine)
 add('rail',Array.from({length:281},(_,i)=>{const {x,z}=track(i*leg/280);return [x,z]}))
 for(const [path,,kind] of data.crossings)if(kind!=='road')add('walk',path)
 for(const p of data.baegunContours??[])add('contours',p)
 for(const p of data.baegunTrails??[])add('hiking',p)
 for(const p of data.trails)add('trails',p)
 for(const p of data.beaches)add('sand',p,true)
 for(const path of jinPaths)add(path===jinCoast?'jinCoast':'jin',path.map(([x,z])=>[x+7102,z+23]))
 setTimeout(trace,250,8)
 const base=document.createElement('canvas')
 function drawBase(){
  if(built<outlines.length)trace()
  const d=Math.min(devicePixelRatio,2)
  base.width=canvas.width=canvas.clientWidth*d;base.height=canvas.height=canvas.clientHeight*d
  const c=base.getContext('2d')
  scale=Math.min(base.width/27500,base.height/23900)*zoom
  c.translate(base.width/2,base.height/2);c.scale(scale,scale);c.translate(-center[0],-center[1])
  paint(c,scale/d)
 }
 function paint(c,k){
  function fill(key,color){if(paths[key]){c.fillStyle=color;c.fill(paths[key])}}
  function stroke(key,color,width){if(paths[key]){c.strokeStyle=color;c.lineWidth=width;c.stroke(paths[key])}}
  fill('land','#526865');fill('green','#386557');fill('water','#20485e')
  if(k>.07){
   stroke('contours','#9dac8659',.74/k)
   stroke('hiking','#323d32',Math.max(4,3.3/k))
   stroke('hiking','#ffd07b',Math.max(2,1.7/k))
  }
  if(k>.07)stroke('trails','#b7bc93',Math.max(2,.9/k))
  fill('sand','#cdb78f');stroke('walk','#efcf94',Math.max(5,1/k))
  stroke('air','#8ca19f',55)
  if(k>.12)fill('blocks','#86938d')
  if(k>.065)stroke('minor','#879b99',Math.max(3,.6/k))
  stroke('local','#adbbb6',Math.max(5,.62/k))
  stroke('main','#f3e3be',Math.max(10,1.25/k))
  if(k>.19){
   stroke('jinCoast','#ff9770',Math.max(4,2/k))
   stroke('jin','#ebce97',Math.max(3,1.3/k))
   for(const [name,u,v] of jinPoints){
    const x=7102+u,z=23+v
    c.fillStyle='#ffc85a';c.beginPath();c.arc(x,z,3.6/k,0,2*Math.PI);c.fill()
    if(k>.8){
     c.font='bold '+12/k+'px sans-serif';c.strokeStyle='#16273b';c.lineWidth=3/k;c.fillStyle='#fff3d5'
     c.strokeText(name,x+6/k,z);c.fillText(name,x+6/k,z)
    }
   }
  }
  if(k>.06){
   stroke('coastTrail','#46a77e',Math.max(3,1.5/k))
   stroke('rail','#ffb34b',Math.max(4,2/k))
   for(const [d,name,b] of stops){
    const p=b?shore(d,b):track(d)
    c.beginPath();c.arc(p.x,p.z,3/k,0,Math.PI*2);c.fillStyle='#ffda88';c.fill()
    if(k>1&&name!=='야외무대'){
     c.font='bold '+12/k+'px sans-serif';c.strokeStyle='#16273b';c.lineWidth=3/k
     c.strokeText(name,p.x+5/k,p.z);c.fillText(name,p.x+5/k,p.z)
    }
   }
  }
 }
 // Cache the small map in world space until the car approaches an edge.
 const tile=document.createElement('canvas');tile.width=tile.height=900
 function render(full=false){
  const car=driver.pose??point(driver),target=full?canvas:mini,c=target.getContext('2d')
  const k=full?scale:.42,d=full?Math.min(devicePixelRatio,2):1
  c.clearRect(0,0,target.width,target.height)
  c.save();c.translate(target.width/2,target.height/2)
  if(full)c.drawImage(base,-base.width/2,-base.height/2)
  else{
   if(!anchor&&(!built||built===outlines.length)||anchor&&Math.hypot(anchor.x-car.x,anchor.z-car.z)>600){
    anchor={x:car.x,z:car.z}
    const t=tile.getContext('2d');t.fillStyle='#20485e';t.fillRect(0,0,900,900)
    t.save();t.translate(450,450);t.scale(k,k);t.translate(-car.x,-car.z);paint(t,k);t.restore()
   }
   if(anchor)c.drawImage(tile,(anchor.x-car.x)*k-450,(anchor.z-car.z)*k-450)
  }
  const [x,z]=full?center:[car.x,car.z]
  const pos=p=>[(p.x-x)*k,(p.z-z)*k]
  if(driver.target){
   c.strokeStyle='#58fff3';c.lineWidth=full?4*d:8;c.beginPath();c.moveTo(...pos(car))
   if(driver.path.length)c.lineTo(...pos(driver.e.b))
   for(const e of driver.path)c.lineTo(...pos(e.a))
   c.lineTo(...pos(point(driver.target)));c.stroke()
  }
  const labels=[]
  function marker(p,active){
   const [u,v]=pos(p.shore??point(p)),r=full?d:1.4
   c.beginPath();c.arc(u,v,active?7*r:4*r,0,Math.PI*2)
   c.fillStyle=active?'#ffb843':'#fff';c.fill()
   if(full){
    c.font='bold '+(zoom<2&&canvas.clientWidth<650?10:13)*d+'px sans-serif'
    c.lineWidth=4*d;c.strokeStyle='#122938';c.textAlign='center'
    const small=canvas.clientWidth<650&&zoom<2
    const offset=(small?({'청라하늘대교':-12,'영종하늘도시':26,'거잠포선착장':36,'마시안해변':15,'왕산해수욕장':-20,'영종대교':-16}[p.label]||p.offset||-12):(p.offset||-12))*d
    const half=c.measureText(p.label).width/2+4*d,y=v+offset
    if(!active&&labels.some(([x,h,w])=>Math.abs(u-x)<half+w&&Math.abs(y-h)<18*d))return
    labels.push([u,y,half])
    c.strokeText(p.label,u,v+offset);c.fillText(p.label,u,v+offset)
   }
  }
  if(full){
   if(selected)marker(selected,true)
   for(const p of visible)if(p!==selected)marker(p,false)
  }
  else if(driver.target)marker(driver.target,true)
  if(!full||zoom>4){
   c.save();c.textAlign='center';c.font='bold 14px sans-serif'
   for(const bus of buses){
    const [u,v]=pos(bus)
    if(Math.abs(u)>target.width/2||Math.abs(v)>target.height/2)continue
    const width=Math.max(30,c.measureText(bus.number).width+8)
    c.fillStyle=bus.stopped?'#087655':'#145cb2';c.fillRect(u-width/2,v-9,width,18)
    c.fillStyle='white';c.fillText(bus.number,u,v+5)
   }
   c.restore()
  }
  c.translate(...pos(car));c.rotate(driver.pose?.yaw??driver.e.angle);c.scale(full?d:1.65,full?d:1.65)
  c.fillStyle='#57ffff';c.strokeStyle='#123';c.lineWidth=2;c.beginPath()
  c.moveTo(13,0);c.lineTo(-9,-8);c.lineTo(-6,0);c.lineTo(-9,8);c.closePath();c.fill();c.stroke();c.restore()
 }
 function choose(p){
  selected=p
  $('jump').disabled=$('navigate').disabled=!p
  $('selection').textContent=!p?'목적지를 선택하세요':p.label+'  ·  '+(p.e.name||'일반도로')
  for(const q of places)q.button.classList.toggle('active',p===q)
  render(true)
 }
 for(const p of places){
  const b=p.button=document.createElement('button');b.textContent=p.label
  b.onclick=()=>{const t=p.shore??point(p);center=[t.x,t.z];zoom=Math.max(4,zoom);drawBase();choose(p)}
  b.dataset.group=/해수욕장|해변|삼목항|마리나항|선착장|뱃터|무의도|실미도/.test(p.label)?'바다·섬':
   /터미널|역$|대교$/.test(p.label)?'공항·교통':
   /도시|미단|구청|보건소|행정복지|도서관|교회/.test(p.label)?'도시·공공':'문화·레저'
  if(p.site?.key.startsWith('t'))b.dataset.alias=p.site.key
  $('locations').append(b)
 }
 const list=$('locations'),query=$('placeQuery'),type=$('placeType')
 let visible=places
 const normalize=s=>s.toLowerCase().replace(/[\s.·]/g,'')
 function filter(){
  const term=normalize(query.value)
  let count=0
  for(const b of list.children){
   const group=b.dataset.group||'상점·체험'
   b.classList.toggle('instant',!b.dataset.group)
   b.hidden=!!((type.value&&group!==type.value)||!normalize(b.textContent+(b.dataset.alias||"")).includes(term))
   if(!b.hidden)count++
  }
  $('resultCount').textContent=count?count+'곳':'결과 없음'
  visible=places.filter(p=>!p.button.hidden)
  list.scrollTop=0
 }
 function search(){
  filter()
  const first=visible[0]
  if(first&&visible.length===1){zoom=4;first.button.click();return}
  center=[-250,3250];zoom=1;drawBase();choose(first)
 }
 query.oninput=type.onchange=search
 $('clearPlaces').onclick=()=>{query.value=type.value='';search()}
 panel.onkeydown=e=>{
  if(e.target!==query&&e.target!==type)return
  e.stopPropagation()
  if(e.isComposing)return
  if(e.key==='Escape'){e.preventDefault();e.target.blur();toggle()}
  if(e.target===query&&e.key==='Enter'&&visible.length){
   query.blur();visible[0].button.click()
  }
 }
 function toggle(){
  panel.hidden=!panel.hidden
  if(!panel.hidden){filter();drawBase();choose(selected)}
 }
 $('jump').onclick=()=>{jump(selected);toggle()}
 $('navigate').onclick=()=>{if(navigate(selected))toggle();else $('selection').textContent='연결 경로 없음 · 바로 이동을 이용하세요'}
 $('close').onclick=$('openMap').onclick=mini.onclick=toggle
 function resize(f){zoom=Math.min(40,Math.max(1,zoom*f));drawBase();render(true)}
 $('plus').onclick=()=>resize(1.6);$('minus').onclick=()=>resize(.625)
 $('fit').onclick=()=>{center=[-250,3250];resize(1/zoom)}
 canvas.onwheel=e=>{e.preventDefault();resize(e.deltaY>0?.8:1.25)}
 canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,...center];canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{
  if(!drag)return
  const ratio=canvas.width/canvas.clientWidth/scale
  center=[drag[2]+(drag[0]-e.clientX)*ratio,drag[3]+(drag[1]-e.clientY)*ratio];resize(1)
 }
 canvas.onpointercancel=()=>drag=null
 canvas.onpointerup=e=>{
  if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<5){
   const ratio=canvas.width/canvas.clientWidth/scale
   const x=center[0]+(e.offsetX-canvas.clientWidth/2)*ratio,z=center[1]+(e.offsetY-canvas.clientHeight/2)*ratio
   choose(visible.find(p=>Math.hypot((p.shore??point(p)).x-x,(p.shore??point(p)).z-z)<12*ratio)||{...net.nearest(x,z),label:'선택 지점'})
  }
  drag=null
 }
 addEventListener('resize',()=>{if(!panel.hidden)resize(1)})
 return {toggle,render}
}
