import * as T from '../../node_modules/three/build/three.module.js'
import {panel} from './library.js'

// Original seven-sided footprint, including the shop corner and rear notch.
const outline=[[-2.6,-10.3],[-9.1,-5.4],[-12.5,7],[1.4,10.2],[2.8,5.4],[7.2,6.3],[11,-9.7]]
const stone=0xd3cabc,frame=0x262934,glass=0x243858,gold=0xc59843
export function officeAnnexExterior({group,box}){
 const roof=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)))
 const cap=new T.Mesh(new T.ShapeGeometry(roof),new T.MeshLambertMaterial({color:0x878d88}))
 cap.rotation.x=-Math.PI/2;cap.position.y=15.33;group.add(cap)
 box(-2,16,1,5,1.5,5,stone)
 // Tiled aprons on the two shopping streets and a path from the rear door.
 box(-.8,-.002,13.7,15,.035,8.8,0xb9b3a6,-.225)
 box(1.7,-.004,-12.95,20,.04,6.35,0xbbb3a6,-.044)
 box(-13.7,-.002,.45,5.7,.04,15,0xbfb7a9,-.263)
 box(-8.96,.004,-10.55,8.3,.04,6.4,0xbeb7ae,.646)
 for(let j=0;j<8;j++)box(-7+j*2.45,.022,-13.32,1.22,.02,1.16,0xaba697,-.044)
 outline.forEach(([x,z],i)=>{
  const [u,v]=outline[(i+1)%outline.length],w=Math.hypot(u-x,v-z)
  const a=Math.atan2(z-v,u-x),c=Math.cos(a),s=Math.sin(a)
  const pt=(t,d)=>[x+t*c+d*s,z-t*s+d*c]
  function band(t,y,d,l,h,b,color){
   const [px,pz]=pt(t,d)
   box(px,y,pz,l,h,b,color,a)
  }
  function label(text,t,y,d,l,h,bg,fg){
   const [px,pz]=pt(t,d)
   panel(group,text,px,y,pz,l,h,bg,fg,a)
  }
  const mid=w/2
  const height=i===6?11.72:15.36
  band(mid,height/2-.03,-.14,w+.16,height,.28,stone)
  for(let j=1;j*.7<height;j++)band(mid,j*.7,.008,w,.017,.015,0xaba698)
  for(let j=1;j<w;j+=1.42)band(j,(height+4.16)/2,.012,.014,height-4.16,.014,0xaba698)
  const rows=i===6?2:3
  for(let j=0;j<rows;j++){
   const y=6.04+j*3.68
   const count=w>12?3:w>7?2:1,span=(w-.94)/count
   for(let k=0;k<count;k++){
    const t=.47+span*(k+.5),height=i===6&&k!==1?2.6:2.12
    band(t,y,.058,span-.28,height,.11,frame)
    for(const side of [-1,1])band(t+side*(span-.36)/4,y,.13,(span-.52)/2,height-.18,.05,glass)
    band(t,y+.47,.17,span-.28,.06,.05,frame)
    if(i===6&&k===1)band(t,y-.91,.2,span-.26,.44,.1,stone)
   }
   if(i===0||i===1)band(mid,y-1.13,.14,w-.86,.14,.24,0x9e8664)
  }
  const top=rows===2?11.7:15.35
  if(rows===2){
   // Open terrace above the lower shop wing.
   band(mid,13.46,-3.6,w,3.75,.23,0x697783)
   band(mid,11.68,-1.75,w,.17,3.66,stone)
   band(mid,15.29,-.12,w,.3,.38,stone)
   for(let j=1;j<5;j++)band(mid,top+j*.18,.13,w,.055,.07,frame)
  }
  for(let k=0;k<=3;k++)band(.13+(w-.26)*k/3,i===6?14.16:15.92,-.1,.24,i===6?4.8:1.2,.26,stone)
  for(let k=0;k<4;k++)band(mid,15.61+.29*k,-.1,w,.065,.1,frame)
  band(mid,16.57,-.1,w+.17,.15,.36,frame)
  band(mid,2.08,.055,w,4.16,.15,frame)
  const panes=Math.ceil(w/1.35)
  for(let j=0;j<panes;j++){
   const t=(j+.5)*w/panes
   band(t,1.64,.15,w/panes-.065,2.96,.06,0x384858)
   band(t,2.66,.21,w/panes,.065,.06,frame)
   if(i===0||i===1||i===6){
    band(t,.43,.21,w/panes-.08,.49,.06,0x544539)
    band(t,1.24,.21,w/panes-.08,.06,.045,0xb4a58b)
    if(j%3===1){
     band(t,1.82,.23,.63,.86,.05,0xefe2c3)
     band(t,2.09,.27,.55,.14,.04,0x995a31)
     for(const y of [1.7,1.83])band(t,y,.27,.39,.04,.04,0x655548)
    }
   }
  }
  if(i===0||i===1||i===6){
   const length=i===0?w-.4:w*.41,t=i===0?mid:i===1?length/2:w-length/2
   label('COMPOSE COFFEE',t,3.61,.23,length,.83,'#292421','#ffcc4a')
   band(t,.12,.79,length,.24,1.42,0x685442)
   if(i===0){
    band(t,1.59,.24,1.7,2.88,.07,frame)
    for(const side of [-1,1]){
     band(t+side*.41,1.59,.31,.75,2.71,.06,0x534942)
     band(t+side*.11,1.32,.37,.045,.71,.06,gold)
    }
   }
   for(let j=0;j<=4;j++)if(i!==0||j!==2)band(t+(j/4-.5)*length,.63,1.44,.065,.86,.065,gold)
   for(const y of [.56,.98]){
    if(i===0)for(const side of [-1,1])band(t+side*length*.375,y,1.44,length/4,.055,.055,gold)
    else band(t,y,1.44,length,.055,.055,gold)
   }
  }
  if(i===0)label('영종구청 별관',mid,11.56,.24,w-.92,.98,'#d6cfc2','#183956')
  if(i===6)label('김밥천국   예뻐지는날',w*.28,3.57,.23,w*.54,1,'#26262c','#fff6e1')
  if(i===1)label('영종빌딩',w*.72,11.55,.23,5.1,.84,'#d6cfc2','#283b57')
  if(i===2){
   const t=w-1.92
   band(t,1.65,.21,3.64,3.28,.21,frame)
   for(const side of [-1,1]){
    band(t+side*.74,1.44,.34,1.41,2.77,.08,0x65818d)
    band(t+side*.74,1.1,.41,1.41,.1,.05,stone)
    band(t+side*.16,1.15,.47,.052,.68,.08,gold)
   }
   band(t,3.07,.88,4.67,.2,1.86,frame)
   label('영종구청 별관   2·3F',t,3.63,.26,5,.88,'#143757','#ffffff')
   label('운남안길 10',t-2.34,2.1,.24,.93,.42,'#224578','#ffffff')
   band(t,.005,2.61,5.2,.04,5.2,0xbdb8ad)
   band(t,.032,2.61,.35,.012,5.2,0xe4b84a)
  }
 })
}
