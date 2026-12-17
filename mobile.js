// The movement pointer stays captured while another finger jumps or pans.
export function controls(canPlay){
 const pad=document.getElementById('stick'),knob=pad.firstElementChild
 const state={power:0,angle:0,air:0,gesture:'',phase:0}
 let id,time=0
 function move(e){
  if(e.pointerId!==id)return
  const r=pad.getBoundingClientRect(),radius=r.width*.31
  const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
  const d=Math.hypot(x,y),scale=Math.min(1,radius/(d||1))
  knob.style.transform='translate('+x*scale+'px,'+y*scale+'px)'
  state.power=Math.min(1,Math.max(0,(d/radius-.11)/.89))
  state.angle=state.power?Math.atan2(x,-y):0
  pad.classList.toggle('running',state.power>.78)
 }
 function release(){
  id=undefined;state.power=state.angle=0
  knob.style.transform='';pad.classList.remove('running')
 }
 pad.onpointerdown=e=>{
  if(id!==undefined||!canPlay())return
  id=e.pointerId;pad.setPointerCapture(id);move(e)
 }
 pad.onpointermove=move
 pad.onlostpointercapture=pad.onpointercancel=e=>{if(e.pointerId===id)release()}
 state.reset=()=>{release();time=state.air=state.phase=0;state.gesture=''}
 state.jump=()=>{
  if(time||!canPlay())return
  time=.7;state.gesture=''
 }
 state.act=name=>{
  if(!canPlay()||time)return
  state.gesture=state.gesture===name?'':name;state.phase=0
 }
 state.step=(dt,moving)=>{
  if(!canPlay()){state.reset();return}
  time=Math.max(0,time-dt)
  state.air=8*time*(.7-time)
  if(state.gesture){
   state.phase+=dt
   if(moving||state.gesture!=='sit'&&state.phase>2.6)state.gesture=''
  }
 }
 document.getElementById('openMap').addEventListener('click',state.reset)
 document.getElementById('leap').onpointerdown=state.jump
 for(const b of document.querySelectorAll('[data-pose]'))b.onclick=()=>state.act(b.dataset.pose)
 return state
}
