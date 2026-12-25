import {flatAt} from './flats.js'
import {silmiHeight,silmiExit} from './silmi.js'
import {crossingLevel,tideUniform} from './tide.js'

// Prefer rendered triangles. The walking surface is slightly above the wet
// soil, but the waterline is tested against the actual ground, not the shoes.
export function tidalGround(x,z,level=tideUniform.value){
 if(x> -7100||z<6200)return
 const sand=silmiHeight(x,z)
 if(sand!==undefined)return {y:sand,allowed:level<crossingLevel&&level<=sand,sand:true}
 const flat=flatAt(x,z)
 if(flat)return {y:flat.height+.045,allowed:flat.height>=level+.015,exit:flat}
}

export function retreat(x,z){
 const ground=tidalGround(x,z)
 if(ground&&!ground.allowed)return ground.sand?silmiExit(x,z):ground.exit
}
