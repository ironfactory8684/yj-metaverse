import {benchSeats} from '../regions/coast-trail.js'
import {cabinSeats} from '../transport/arex-cabin.js'
import {park,point} from '../regions/football.js'
import {camp,library} from '../regions/coast-sites.js'

const groups=new Map([[park,[]],[camp,[]],[library,[]]])
function add(site,x,z,yaw,height=0){
 groups.get(site).push({...point(site,x,z),yaw:yaw-site.r,height})
}
for(let row=0;row<5;row++)for(let i=-34;i<=34;i++){
 if(i%12)add(park,i*.65,-46-row,Math.PI/2,.1+row*.32)
}
for(const x of [-16,-7,7,16])for(const dx of [-1,0,1])add(library,x+dx,26,Math.PI/2)
function picnic(x,z){
 for(const side of [-1,1])for(const dx of [-.5,.5])add(camp,x+dx,z+side*.72,-side*Math.PI/2)
}
for(const side of [-1,1])for(let row=0;row<3;row++)for(let i=0;i<9;i+=2){
 picnic(-39+i*11+3.4,side*(9+row*12-1.3))
}
for(let i=0;i<4;i++)picnic(52,7+i*4)
const platform=[]
for(let x=-30;x<=40;x+=10)if(x!==-20&&x!==-10)for(let j=0;j<3;j++)platform.push({x:x-3+j*.78,z:6.85,yaw:-Math.PI/2})

export function closestSeat(h,p,occupied){
 if(h?.flight||h?.concourse||h?.approach)return
 let seats=h?.aboard?cabinSeats:h?.hall.updateRail?platform:h?.hall.seats
 if(!h)for(const [site,list] of groups)if(Math.hypot(site.x-p.x,site.z-p.z)<90)seats=list
 if(!h)seats=[...(seats??[]),...benchSeats(p.x,p.z)]
 let best,limit=1.85
 for(const s of seats??[]){
  const d=Math.hypot(p.x-s.x,p.z-s.z)
  if(d<limit&&!occupied(s)){best=s;limit=d}
 }
 return best
}
