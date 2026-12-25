import {avatar} from '../player/avatar.js'
import {floorAt} from '../player/walking.js'
import {Vector3} from 'three'

// Local groups look out to sea, stroll in pairs or wait near an entrance.
const sites=[
 [-10817,5482,2.98,10],[-7293,6480,2.83,9],[-11530,3925,2.34,11],
 [-11542,3925,2.88,8],[-11247,4686,.07,10],[-7276,6526,-.24,10],
 [-6636,7525,1.135,14],[-6606,7588,.39,3.4],[-7278,6527,2.83,9],
 [1395,-380,1.17,3.6]
]
export function winterVisitors(scene){
 const actors=Array.from({length:5},(_,i)=>{
  const actor=avatar(scene,i+1)
  if(actor.root){actor.root.visible=false;actor.root.scale.setScalar([1.05,.96,1.09,.93,1][i])}
  return actor
 })
 return (pos,time,dt)=>{
  let closest=26,site
  for(const s of sites){
   const d=Math.hypot(pos.x-s[0],pos.z-s[1])
   if(d<closest){site=s;closest=d}
  }
  const location=sites.indexOf(site)
  actors.forEach((actor,i)=>{
   if(!site){actor(pos,0,0,'walk',dt,false);return}
   const [x,z,a,d]=site,small=d<5
   if(i>=[4,3,5,3,4,2,5,2,4,2][location]){actor(pos,0,0,'walk',dt,false);return}
   const stroll=i>=2&&d>6
   const phase=time*.34+(i===4?1.85:0)
   const side=location%2===0?1:-1
   const across=side*(small?[-1.86,-1.08]:[-3.25,-2.45,2.35,3.2,4.5])[i]+(stroll?.42*Math.sin(phase):0)
   const along=d+(small?-.6:location===3?-2.8:i<2?-1.7:0)+(stroll?1.8*Math.sin(phase)+(i===4?1:0):.24*i)
   const X=x+along*Math.cos(a)-across*Math.sin(a),Z=z+along*Math.sin(a)+across*Math.cos(a)
   const heading=a+(stroll?.23+Math.PI*(.5-.5*Math.tanh(9*Math.cos(phase))):i===0?.47:-.22)
   actor(new Vector3(X,floorAt(X,Z),Z),heading,stroll?.64*Math.abs(Math.cos(phase)):0,'walk',dt,true,
    {gesture:i===0&&Math.cos(time*.8+location*2)>.87?'wave':'',phase:time})
  })
 }
}
