import {historyRoads} from '../landmarks/history-roads.js'
import {yongyuMap} from '../regions/yongyu.js'
import {parkBlockMap} from '../regions/park-block.js'
import {seaRoads} from '../transport/sea-bridges.js'
// Preserve network junctions and interpolate the surveyed centreline between them.
function terminalCurves(roads){
 const paths=roads.filter(r=>r[0].includes('터미널고가도로'))
 const tangents=new Map()
 for(const r of paths){
  r[2]=9.2
  const pts=r[5]
  for(let i=1;i<pts.length;i++){
   const a=pts[i-1],b=pts[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])
   if(!l)continue
   for(const p of [a,b]){
    const key=p.join(','),t=tangents.get(key)||[0,0]
    for(let j=0;j<2;j++)t[j]+=(b[j]-a[j])/l
    tangents.set(key,t)
   }
  }
 }
 // Add grade control points only on feeders that meet the elevated carriageways.
 for(const road of roads){
  if(road[0].includes('터미널고가도로'))continue
  const pts=road[5]
  if(!pts.some(p=>tangents.has(p.join(','))))continue
  // Clear the widened T2 main deck before this parallel slip road descends.
  if(!road[0]&&pts[0].join(',')==='-5696,2160.6'){
   pts[1]=[-5703.8,2153.5]
   pts[2]=[-5713.4,2134.6]
   pts[3]=[-5723.4,2110.2]
   pts[4]=[-5727.8,2101.5]
   pts[5]=[-5737.7,2087.8]
  }
  const result=[pts[0]]
  for(let i=1;i<pts.length;i++){
   const a=pts[i-1],b=pts[i]
   if(tangents.has(a.join(','))||tangents.has(b.join(','))){
    const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/3)
    for(let j=1;j<n;j++)result.push(a.map((x,k)=>x+(b[k]-x)*j/n))
   }
   result.push(b)
  }
  road[5]=result
 }
 for(const r of paths){
  const pts=r[5],result=[pts[0]]
  for(let i=1;i<pts.length;i++){
   const a=pts[i-1],b=pts[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(l/6)
   const [u,v]=[a,b].map(p=>{
    const t=tangents.get(p.join(','))
    return t.map(x=>x*l/Math.max(.001,Math.hypot(...t)))
   })
   for(let k=1;k<n;k++){
    const f=k/n,g=1-f
    result.push(a.map((x,j)=>x+(b[j]-x)*f*f*(3-2*f)+f*g*(g*u[j]-f*v[j])))
   }
   result.push(b)
  }
  r[5]=result
 }
}
export function refineRoads(data){
 historyRoads(data)
 // Three isolated marina pontoons are tagged as service roads in the map.
 data.roads=data.roads.filter(([name,type,,,,path])=>!(
  !name&&type==='service'&&path.length===2&&path.every(([x,z])=>x>-12510&&x< -12420&&z>3550&&z<3645)
 ))
 // Close the southbound gap at the fire aviation stop on Yeongjong Sunhwan-ro.
 data.roads.push(["영종순환로","secondary",7.9,1,0,[[134.3,-3491.4],[130.7,-3462.6],[111.6,-3301.6]]])
 seaRoads(data)
 terminalCurves(data.roads)
 for(const r of data.roads){
  const start=r[5][0].join(',')
  if(start==='5308.3,71'){r[0]='하늘중앙로195번길';r[2]=8.6}
  if(start==='5306.8,-41.8')r[2]=12
  if(start==='5462,-106.8')r[2]=9
  if(start==='5796.3,-625.5'){
   const pts=r[5],i=pts.findIndex(p=>p[0]===5410.9),j=pts.findIndex(p=>p[0]===5115.7)
   if(i>0&&j>i){
    data.roads.push([...r.slice(0,5),pts.slice(j)],[r[0],r[1],20,0,0,pts.slice(i,j+1)])
    r[5]=pts.slice(0,i+1)
   }
  }
 }
 parkBlockMap(data)
 yongyuMap(data)
 // The street between the plaza and the construction fence is absent in the extract.
 data.roads.push(['하늘별빛로65번길','tertiary',10,0,0,[[5446.2,182.5],[5497.9,117.8],[5552,50.2]]])
}
