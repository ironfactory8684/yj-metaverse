import {beachPerson} from './eulwang-people.js'
import {shopHosts} from './eulwang-hosts.js'
import {Vector3} from 'three'
import {paving} from '../environment/coast-detail.js'

export function beachStreet(group,kit,sheet,park,avatar){
 const hosts=shopHosts(group,avatar)
 const routes=[],point=new Vector3()
 function route(road,start,end,r){
  const [x,,z]=road.p(start,0,r)
  routes.push({x,z,a:road.a,length:end-start})
 }
 function animate(x,z,time,dt,traffic,driver){
  hosts.update(x,z,time,dt,traffic,driver)
  for(const [i,t] of routes.entries()){
   const {a,length}=t
   const visible=Math.hypot(x-t.x,z-t.z)<length+85
   if(!visible&&!t.active)continue
   t.active=visible
   const actor=t.actor??=beachPerson(avatar,group,i)
   const pace=i===6||i===10||i===15?i-1:i
   const speed=pace===5||pace===9?1.05:pace===14?.81:(actor.gait?.speed??1)+pace%3*.035
   const phase=(time*speed+length*(.15+pace*.317))%(2*length+6)
   const back=phase>length+3,d=back?phase-length-3:phase
   const u=back?Math.max(0,length-d):Math.min(length,d)
   point.set(t.x+u*Math.cos(a),.06,t.z+u*Math.sin(a))
   actor(point,a+(back?Math.PI:0),d<length?speed:0,'walk',dt,visible)
  }
 }
 function surface(road,len,index){
  const {a,p,box}=road
  // Narrow concrete gutters, storm grates and repaired seams follow the bend.
  for(const s of [-1,1]){
   box(len/2,.026,s*3.87,len,.026,.32,0x817f79)
   for(let d=6;d<len-2;d+=17){
    box(d,.05,s*3.87,.81,.024,.31,0x333739)
    for(let k=-4;k<=4;k++)box(d+k*.083,.066,s*3.87,.032,.016,.3,0x868783)
   }
  }
  for(let d=8;d<len-5;d+=15){
   sheet.flat(p(d,.037,0),a,7.3,12,'asphalt'+(index%2),[384,512],(c,w,h)=>{
    c.strokeStyle='#514f4e';c.lineWidth=1.7
    for(let i=0;i<3;i++){
     c.beginPath()
     for(let j=0;j<41;j++)c.lineTo(48+i*123+18*Math.sin(.27*j+i+index)+6*Math.sin(j*4),j*8+56*i)
     c.stroke()
    }
    c.fillStyle='#3a3b3b';c.beginPath();c.arc(104,178,19,0,7);c.fill()
    c.strokeStyle='#82817e'
    for(let j=0;j<3;j++){c.beginPath();c.arc(104,178,6+j*5,0,7);c.stroke()}
   })
  }
  if(index===0)route(road,6,len-4,-4.6)
  if(index===1){
   route(road,4,37,6.45);route(road,39,len-6,6.45)
   route(road,8,49,-6.43);route(road,51,len-5,-6.43)
   // Two friends keep pace on the open apron between the parking bays.
   route(road,17,37,-4.48);route(road,17,37,-5.34)
  }
  if(index===2){
   route(road,5,len-6,6.45);route(road,29,43,5.38)
   route(road,44,61,-4.39)
   route(road,44,61,-5.82)
  }
  if(index===3)route(road,4,len-4,4.68)
 }
 function frontage(road,i,pitch,s,name,style,index){
  const mid=(i+.5)*pitch,wide=index===1||index>=2&&index!==3
  const setback=wide?9.12:7.49
  const [x,,z]=road.p(mid,0,s*(setback+3.9)/2)
  paving(group,x,.045,z,pitch-.12,setback-3.9,-road.a)
  if(s>0&&((index===1&&i===0)||(index===2&&i===0)||(index===3&&i===1)||
    (index===4&&i===1)||(index===5&&(i===0||i===2))||index===6||
    (index===7&&i===1)||(index===8&&i%2===0))){
   hosts.add(road,mid-.8,s*(index===3?5.38:6.03),name)
  }
  const bay=wide&&index<4&&(index===1?(s>0?[1,4]:[0,3]).includes(i):i===1||i===3)
  if(bay){
   const [u,,v]=road.p(mid,.06,s*4.93)
   park(group,u,v,road.a+(s<0?Math.PI:0)+.025,[0xe7e5dd,0x31343c,0x838c93,0x263749,0xf3f1ea][i%5])
   for(const k of [-1,1])road.box(mid+k*2.98,.058,s*4.96,.09,.014,1.87,0xe2dfcb)
  }
  const side=s*(setback-1.85),d=mid-pitch*.32
  const food=style==='food',cafe=style==='cafe'
  const ink=food?'#b22b19':cafe?'#254537':style==='arcade'?'#e03021':'#123c67'
  const label=food?name.replace('을왕리 ','').replace('오늘 ','').slice(0,4):cafe?'COFFEE':style==='arcade'?'게임장':name.slice(0,4)
  // Upright projecting signs face incoming and returning visitors.
  const sign=road.p(d,4.28,side)
  kit.block(sign,[.22,2.91,.91],road.a,0x343538)
  const chars=Array.from(label)
  for(const k of [-1,1])sheet.board(road.p(d+k*.122,4.28,side),road.a+(k>0?Math.PI:0),.85,2.8,'blade'+label,[96,300],(c,w,h)=>{
   c.fillStyle=ink;c.fillRect(0,0,w,h)
   c.fillStyle='#fff7d7';c.font='900 '+Math.min(78,Math.floor(278/chars.length))+'px sans-serif'
   chars.forEach((v,j)=>c.fillText(v,48,(j+.5)*h/chars.length,86))
  })
  road.box(d,5.49,s*(setback-.86),.12,.11,1.93,0x323436)
  if(!wide)return setback
  const r=s*7.06
  if(food||style==='arcade'){
   for(const k of [-1,1]){
    const u=mid+k*pitch*.34
    road.box(u,.09,r,.47,.15,.46,0x3a3836)
    road.box(u,1.27,r,.045,2.52,.045,0x665f58)
    road.text(u-.04,1.79,r+s*.32,.64,1.25,food?(k>0?'활어회':'가리비'):'행운',k>0?'#dc3b26':'#ffbb24','#fff')
   }
   road.text(mid,1.17,s*(setback-1.26),pitch*.56,.49,food?'조개구이   ·   왕새우   ·   해물칼국수':'인형뽑기   |   줄낚시','#fff0c1','#b62418',s*Math.PI/2)
  }
  if(food){
   for(let k=0;k<3;k++){
    const u=mid-pitch*.23
    road.box(u,.18+k*.31,s*7.85,.95,.29,.67,k===1?0x338899:0xe3e4df)
    road.box(u,.32+k*.31,s*7.85,1,.055,.72,0x979d9b)
   }
  }
  road.box(mid+.9,.65,r,.15,1.28,.82,0x503932)
  road.text(mid+.81,.72,r,.75,.96,food?'메뉴':cafe?'OPEN':'영업중','#283538','#ffdb77')
  return setback
 }
 return {route,surface,frontage,animate}
}
