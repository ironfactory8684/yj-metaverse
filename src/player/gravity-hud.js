import {gauge,loop,outline,length} from '../landmarks/park981-layout.js'

export const lapText=t=>{const m=Math.floor(t/60),s=t%60;return `${m}'${String(Math.floor(s)).padStart(2,'0')}"${String(Math.floor(t*1000+1e-6)%1000).padStart(3,'0')}`}
const css=`
#race981{position:absolute;inset:0;font-family:system-ui,sans-serif;text-shadow:none;color:#fff;font-variant-numeric:tabular-nums}#race981[hidden],#race981 [hidden]{display:none!important}
#race981 .lines{position:absolute;inset:-10%;opacity:0;background:repeating-conic-gradient(from 0deg at 50% 46%,#fff0 0 2.3deg,#ffffff70 2.5deg,#fff0 2.9deg 5.1deg,#ffffff4a 5.3deg,#fff0 5.6deg 7deg);-webkit-mask:radial-gradient(ellipse at 50% 46%,#0000 42%,#000 78%);mask:radial-gradient(ellipse at 50% 46%,#0000 42%,#000 78%)}
#race981 .lines.hot{background-color:#ff5a2a22}
#race981 .order{position:absolute;left:4%;top:21%;display:grid;gap:4px;font:700 12px system-ui}
#race981 .order span{display:flex;gap:8px;align-items:center;padding:4px 10px 4px 5px;border-radius:12px;background:#14161ad0;min-width:118px}#race981 .order .me{background:#e6262f}
#race981 .order b{min-width:17px;font-size:12px;text-align:center}#race981 .order span span{all:unset}#race981 .order em{margin-left:auto;font-style:normal;opacity:.75}
#race981 .clock{position:absolute;right:4%;top:19%;text-align:right;background:linear-gradient(105deg,#14161ae8 76%,#e6262f 76.4%);padding:9px 14px 9px 16px;border-radius:14px;min-width:178px;box-sizing:border-box}
#race981 .clock b{display:block;text-align:left;font:italic 900 25px/1.1 system-ui}#race981 .clock small{display:block;text-align:left;font:700 11px/1.5 system-ui;letter-spacing:0;color:#c9ced4}#race981 .clock .fast{color:#5cf28a}#race981 .clock .slow{color:#ff9d8a}
#race981 canvas{position:absolute;right:4%;top:calc(19% + 82px);width:118px;height:118px}
#race981 .dash{position:absolute;left:50%;bottom:9.5%;transform:translateX(-50%);width:min(300px,50vw);text-align:center}
#race981 .kmh{font:italic 900 clamp(32px,4.6vw,46px)/1 system-ui;text-shadow:0 3px 14px #000a}#race981 .kmh i{font:700 13px system-ui;margin-left:5px;color:#d9dee2}
#race981 .bar{height:15px;margin-top:5px;border-radius:9px;background:#14161ad8;border:2px solid #ffffff55;overflow:hidden;transform:skewX(-14deg)}#race981 .bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ff5b2e,#ffd23f)}#race981 .bar.fire{border-color:#7df0ff}#race981 .bar.fire i{background:linear-gradient(90deg,#17b6ff,#9ff6ff)}
#race981 .bar.ready{box-shadow:0 0 16px #ffb93f}
#race981 .shout{position:absolute;left:50%;top:27%;transform:translateX(-50%) skewX(-8deg);white-space:nowrap;font:italic 900 clamp(24px,4.6vw,46px)/1.1 system-ui;text-shadow:0 4px 20px #000c;-webkit-text-stroke:1px #0005}
#race981 .shout.pop{animation:race981 .22s ease-out}@keyframes race981{from{transform:translateX(-50%) skewX(-8deg) scale(1.7);opacity:.2}}
#race981 .board{position:absolute;left:50%;top:50%;transform:translate(-50%,-56%);width:min(680px,92vw);box-sizing:border-box;padding:16px;border-radius:18px;background:#1b1d21f2;display:grid;grid-template-columns:1.35fr 1fr;gap:14px;box-shadow:0 18px 60px #000a}
#race981 .board h2{margin:0 0 9px;font:800 19px/1.25 system-ui}#race981 .board ol{list-style:none;margin:0;padding:0;display:grid;gap:4px}#race981 .note{margin:8px 2px;font:600 12px/1.45 system-ui;color:#c9ced4}#race981 form{display:flex;gap:6px;pointer-events:auto}#race981 form input{flex:1;min-width:0;padding:8px 11px;border:1.5px solid #ffffff55;border-radius:10px;background:#101215;color:#fff;font:600 16px system-ui}#race981 form button{padding:8px 12px;font-size:13px;white-space:nowrap}
#race981 .board li{display:flex;align-items:center;gap:10px;padding:4px 13px;border-radius:19px;border:1.5px solid #e6262f;font:700 14px system-ui;background:#101215}#race981 .board li.me{background:#f0444c;border-color:#f0444c}
#race981 .board li b{font:italic 900 15px system-ui;min-width:20px}#race981 .board li em{margin-left:auto;font-style:normal}
#race981 .card{border-radius:12px;padding:12px 15px;background:linear-gradient(152deg,#33383e 46%,#e6262f 46.4%);display:flex;flex-direction:column}
#race981 .card strong{font:italic 900 clamp(26px,4.4vw,38px)/1.05 system-ui}#race981 .card dl{display:grid;grid-template-columns:auto auto;gap:3px 12px;margin:auto 0 0;padding-top:12px;font:700 12px/1.45 system-ui}#race981 .card dd{margin:0;text-align:right}
#race981 .badge{margin-top:7px;font:800 13px/1.35 system-ui;color:#ffd84a}
#raceSound{position:absolute;right:4%;top:10%;padding:8px 13px;font-size:12px;pointer-events:auto}
.race981 #hud>aside,.race981-run #hud>nav,.race981-over #hud>nav{visibility:hidden}.race981-over #hud #actions{bottom:5%}.race981-run #hud #actions{bottom:2.5%}.race981-run #hud #actions button{padding:7px 13px;font-size:12px}
@media(max-width:750px),(pointer:coarse){#race981 .order{display:none}#race981 .clock{top:14%;min-width:140px;padding:7px 11px}#race981 .clock b{font-size:18px}#race981 canvas{width:78px;height:78px;top:calc(14% + 66px)}#race981 .dash{bottom:auto;top:24%}#race981 .shout{top:33%}#raceSound{top:8%;padding:6px 10px;font-size:11px}#race981 .board{padding:11px;gap:9px}.race981 #hud>nav{display:none}}
@media(max-width:520px),(max-height:620px){#race981 .board li:nth-child(n+6):not(.me){display:none}}
@media(max-width:520px){#race981 .board{grid-template-columns:1fr;top:46%}#race981 .board li{padding:6px 12px;font-size:13px}.race981-run #hud #actions{bottom:calc(clamp(104px,min(37vw,20vh),156px) + 7vh);max-width:92%;width:auto;left:50%}}
@media(max-height:520px){#race981 .board{top:45%;padding:9px}#race981 .board h2 br{display:none}#race981 .board li:nth-child(n+4):not(.me){display:none}#race981 .dash{top:auto;bottom:16%}#race981 canvas{display:none}}
.race981-over #race981 .shout{top:9%}
@media(prefers-reduced-motion:reduce){#race981 .lines{display:none}#race981 .shout.pop{animation:none}}`
export function gravityHud(sound,rename){
 document.head.append(Object.assign(document.createElement('style'),{textContent:css}))
 const root=document.createElement('div');root.id='race981';root.hidden=true
 root.innerHTML='<div class="lines"></div><div class="order"></div><div class="clock"><b></b><small></small></div><canvas width="236" height="236"></canvas><div class="dash"><div class="kmh"></div><div class="bar"><i></i></div></div><div class="shout"></div><div class="board" hidden><div><h2></h2><ol></ol><p class="note" role="status"></p><form><input maxlength="10" placeholder="기록판 이름" aria-label="기록판 이름" autocomplete="nickname"><button>이름 저장</button></form></div><div class="card"></div></div>'
 const q=s=>root.querySelector(s),mute=Object.assign(document.createElement('button'),{id:'raceSound'}),brake=document.getElementById('brake')
 const label=()=>{mute.textContent=sound.muted?'소리 켜기':'소리 끄기'}
 label();mute.onclick=()=>{sound.toggle();label();mute.blur()}
 root.append(mute);document.getElementById('hud').append(root)
 const c=q('canvas').getContext('2d'),ring=Array.from({length:121},(_,i)=>outline(i*loop/120)),us=ring.map(p=>p.u),vs=ring.map(p=>p.v)
 const cu=(Math.max(...us)+Math.min(...us))/2,cv=(Math.max(...vs)+Math.min(...vs))/2,zoom=205/Math.max(Math.max(...us)-Math.min(...us),Math.max(...vs)-Math.min(...vs))
 const spot=p=>[118+(p.u-cu)*zoom,118+(p.v-cv)*zoom],field=q('input')
 let left=0
 const html=(e,text)=>{if(e.last!==text)e.innerHTML=e.last=text}
 // Names come from other visitors, so they are only ever written as text.
 const list=(e,tag,laps)=>{
  const now=JSON.stringify(laps)
  if(e.last===now)return
  e.last=now
  e.replaceChildren(...laps.map(l=>{
   const row=document.createElement(tag),part=(t,text)=>Object.assign(document.createElement(t),{textContent:text})
   row.className=l.mine?'me':'';row.append(part('b',l.rank),part('span',l.name),part('em',lapText(l.time/1000)));return row
  }))
 }
 let named=false
 // The game listens for keys on the window.
 field.onkeydown=field.onkeyup=e=>e.stopPropagation()
 q('form').onsubmit=async e=>{
  e.preventDefault();const button=q('form button');field.blur();button.textContent='저장 중…'
  button.textContent=await rename(field.value.trim())?'저장했어요':'다시 저장'
 }
 field.oninput=()=>{q('form button').textContent='이름 저장'}
 return {
  show(state){
   root.hidden=!state
   document.body.classList.toggle('race981',!!state)
   document.body.classList.toggle('race981-run',state==='lights'||state==='racing')
   document.body.classList.toggle('race981-over',state==='return')
   brake.textContent=state==='racing'?'드리프트':'브레이크'
   for(const s of ['.order','.clock','canvas','.dash'])q(s).hidden=state!=='racing'&&state!=='lights'
   q('.board').hidden=state!=='return'
   if(state!=='racing')q('.lines').style.opacity=0
   if(!state)this.shout('')
  },
  shout(text,seconds=1.1){
   const e=q('.shout');e.textContent=text;left=seconds
   if(text){e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop')}
  },
  // board: the shared records of this course, or undefined while they are unknown.
  update(dt,{course,run,board,splits,rush}){
   if(left>0&&(left-=dt)<=0)q('.shout').textContent=''
   list(q('.order'),'span',board?[...board.top.slice(0,3),...board.mine?.rank>3?[board.mine]:[]]:[])
   html(q('.clock b'),lapText(run.elapsed))
   const n=run.splits.length,delta=n&&splits?.[n-1]!==undefined?run.splits[n-1]-splits[n-1]:undefined
   html(q('.clock small'),delta===undefined?`${n+1}구간 · 최고 ${splits?lapText(splits.at(-1)):'기록 없음'}`:`${n}구간 최고 기록 대비<br><span class="${delta<=0?'fast':'slow'}">${delta<=0?'−':'+'}${Math.abs(delta).toFixed(2)}초</span>`)
   html(q('.kmh'),Math.round(run.speed*3.6)+`<i>km/h · ${run.g.toFixed(2)}G</i>`)
   const bar=q('.bar');bar.firstChild.style.width=Math.min(100,(run.turbo||run.boost)/gauge*100)+'%'
   bar.classList.toggle('fire',run.turbo>0);bar.classList.toggle('ready',!run.turbo&&run.boost>.6)
   const lines=q('.lines');lines.style.opacity=rush;lines.classList.toggle('hot',run.turbo>0);lines.style.transform=`rotate(${Math.random()*7}deg)`
   c.clearRect(0,0,236,236);c.lineCap=c.lineJoin='round'
   for(const [w,s] of [[17,'#14161ad0'],[5,'#ffffffb0']]){c.beginPath();ring.forEach((p,i)=>c[i?'lineTo':'moveTo'](...spot(p)));c.lineWidth=w;c.strokeStyle=s;c.stroke()}
   c.beginPath();c.arc(...spot(outline(course*loop/4+run.distance)),10,0,7);c.fillStyle='#ff3038';c.fill();c.lineWidth=3;c.strokeStyle='#fff';c.stroke()
   c.fillStyle='#14161ad0';c.fillRect(224,12,8,212);c.fillStyle='#ff3038';c.fillRect(224,12,8,212*Math.min(1,run.distance/length))
  },
  board({title,records,course,name,time,facts,badge}){
   const board=records.of(course),rows=board?[...board.top,...board.mine?.rank>10?[board.mine]:[]]:[]
   html(q('.board h2'),title);list(q('.board ol'),'li',rows)
   html(q('.board .note'),records.state==='failed'?'전체 기록에 연결하지 못했어요. 이 기기에 저장했고, 다음 완주 때 다시 보내요.':!board?'전체 기록을 불러오는 중…':`전체 사용자 ${board.count}명의 최고 기록`)
   html(q('.card'),`<strong>${time}</strong>${badge?`<div class="badge">${badge}</div>`:''}<dl>${facts.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`)
   if(!named){named=true;field.value=name??''}
  }
 }
}
