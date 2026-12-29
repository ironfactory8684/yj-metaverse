import {sunOffset} from './daylight.js'

// Scenic camera bearings in the game's x/z plane, not astronomical predictions.
// Photos © 인천광역시 영종구, 공공누리 제1유형. IDs link to the original tourism pages.
const spots=[
 [144,'거잠포선착장',.52],
 [238,'백운산',.83],
 [123,'왕산해수욕장',2.88],
 [121,'선녀바위해수욕장',2.87],
 [116,'마시안해변',2.5]
]

export function sunTour({sky,sun,fog,visit,apply}){
 const get=id=>document.getElementById(id)
 const album=get('sunAlbum')
 const day=sunOffset.clone(),color=sun.color.clone(),haze=fog.color.clone(),power=sun.intensity
 let bearing=null,elapsed=0
 function light(angle){
  bearing=angle
  elapsed=0
  const dawn=angle<Math.PI/2
  if(angle==null){
   sunOffset.copy(day)
   sun.color.copy(color)
   sun.intensity=power
   fog.color.copy(haze)
  }else{
   sunOffset.set(Math.cos(angle),dawn?.012:.145,Math.sin(angle)).multiplyScalar(210)
   fog.color.set(dawn?0xf2a998:0xf58b55)
   sun.color.set(dawn?0xffce9d:0xffac72)
   sun.intensity=2.4
  }
  sky.material.uniforms.sunDir.value.copy(sunOffset).normalize()
 }
 const period=get('period'),weather=get('weather')
 let current='day',conditions='clear'
 get('sunTour').onclick=()=>{
  period.value=current
  weather.value=conditions
  album.showModal()
 }
 function select(time,skyMode){
  current=time
  conditions=skyMode
  light(time==='sunset'?2.68:null)
  apply(time,skyMode)
  album.close()
 }
 get('climate').onsubmit=e=>{e.preventDefault();select(period.value,weather.value)}
 get('albumClose').onclick=()=>album.close()
 get('dayMode').onclick=()=>select('day','clear')
 for(const [id,label,angle] of spots){
  const card=document.createElement('div')
  card.innerHTML=`<button><img loading="lazy" src="assets/textures/sun/${id}.jpg" alt="">${label}<span>${angle<Math.PI/2?'해맞이':'해넘이'} ↗</span></button>
   <a href="https://www.yeongjong.go.kr/tour/theme_tour/view.do?trspt_sn=${id}" target="_blank" rel="noopener">사진 © 인천 영종구 · 공공누리 제1유형</a>`
  card.querySelector('button').onclick=()=>{
   album.close()
   current=angle>Math.PI/2?'sunset':'day'
   conditions='clear'
   visit(label,angle)
   light(angle)
  }
  get('sunSpots').append(card)
 }
 function advanceSun(dt){
  if(bearing===null)return
  elapsed=Math.min(36,elapsed+dt)
  const dawn=bearing<Math.PI/2
  const t=dawn?elapsed/36:1-elapsed/36
  sunOffset.y=210*(.012+.133*t)
  sky.material.uniforms.sunDir.value.copy(sunOffset).normalize()
  fog.color.set(dawn?0xcc7380:0xd75636).lerp(haze,.42*t)
  sun.intensity=1.45+1.25*t
 }
 advanceSun.sunrise=()=>{
  current='day'
  conditions='clear'
  light(.41)
 }
 advanceSun.night=()=>{
  current='night'
  conditions='clear'
  light(null)
 }
 return advanceSun
}
