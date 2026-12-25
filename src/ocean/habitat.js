import {Group} from '../../node_modules/three/build/three.module.js'
import {flatAt} from './flats.js'
import {createCrabs} from './crabs.js'
import {createMudfish} from './mudfish.js'
import {createShells} from './shells.js'

// The observation cameras face west. Keep their subjects on sampled ground.
export const masianHabitat=[-7373,-.12,6595,Math.PI,-.36,'마시안 · 갯벌 생태']
export const hanaHabitat=[-8138,-.12,11518,Math.PI,-.36,'하나개 · 갯벌 생태']

function populate(group,[x,,z]){
 let seed=Math.abs(x)
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 function sites(count,anchors){
  const points=[]
  function add(u,v){
   const y=flatAt(u,v)?.height
   if(y!==undefined&&y<-.45&&y> -1.46)points.push({x:u,y,z:v})
  }
  for(const [dx,dz] of anchors)add(x-dx,z+dz)
  for(let i=0;points.length<count&&i<count*5;i++){
   const near=points.length<count*.09
   add(x-random()*(near?8:115),z+(random()-.5)*(near?9:200))
  }
  return points
 }
 const crabs=createCrabs(group,sites(80,[[1.12,-.29],[1.7,.52],[2.3,-.76]]))
 const fish=createMudfish(group,sites(40,[[1.24,.25],[2.12,-.15]]))
 createShells(group,sites(240,[[.72,.06],[1.5,-.56],[1.85,.34]]))
 return (time,player,eye,level)=>{
  crabs(time,player.x,player.z,level,eye)
  fish(time,eye.x,eye.z,level)
 }
}

export function habitats(scene){
 const patches=[masianHabitat,hanaHabitat].map(view=>({view}))
 return (time,player,eye,level)=>{
  for(const patch of patches){
   const [x,,z]=patch.view
   const near=Math.abs(eye.x-x+55)<155&&Math.abs(eye.z-z)<165
   if(near&&!patch.group&&flatAt(x,z)){
    patch.group=new Group()
    scene.add(patch.group)
    patch.update=populate(patch.group,patch.view)
   }
   if(patch.group)patch.group.visible=near
   if(near)patch.update?.(time,player,eye,level)
  }
 }
}
