import {lowWater,highWater} from './tide.js'

import {harborForecast} from './forecast.js'

export function tideDisplay(panel){
 const status=panel.querySelector('span'),path=panel.querySelector('b'),meter=panel.querySelector('i')
 const info=document.createElement('small')
 info.id='portForecast'
 panel.append(info)
 const forecast=harborForecast(info)
 let last=''
 return (tide,x,z,hidden)=>{
  const silmi=Math.hypot(x+8996,z-9723)<540
  const beach=(x< -10500&&z>3250&&z<5850)||Math.hypot(x+7350,z-6560)<575||
   Math.hypot(x+8120,z-11560)<640||Math.hypot(x+6650,z-7500)<360
  const port=Math.hypot(x-7220,z+200)<230
  panel.hidden=hidden||!(silmi||beach||port)
  if(info.hidden===port)info.hidden=!port
  if(port&&!hidden)forecast()
  if(panel.hidden)return
  const percent=Math.round(100*(tide.level-lowWater)/(highWater-lowWater))
  const sec=Math.ceil(tide.changeIn/1000)
  const key=[percent,tide.rising,silmi,tide.open,silmi?sec:0].join()
  if(last===key)return
  last=key
  const phase=percent===0?'간조':percent===100?'만조':tide.rising?'밀물 ↑':'썰물 ↓'
  status.textContent='게임 조석 · '+phase
  meter.style.width=percent+'%'
  path.hidden=!silmi
  if(silmi){
   const time=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')
   path.textContent=tide.open?'바닷길 열림 · '+time+' 후 닫힘':'바닷길 닫힘 · '+time+' 후 열림'
   path.classList.toggle('warn',!tide.open||sec<=80)
  }
 }
}
