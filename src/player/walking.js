import {onBreakwater,plazaBlocked} from '../regions/sky-plaza-layout.js'
import {fallsFloor} from '../regions/falls-layout.js'
import {platformShift} from '../landmarks/rail-layout.js'
import {lowWater,tideUniform} from '../ocean/tide.js'
import {pierSurface,rampDistance,rampLength} from '../regions/port-layout.js'
import {tidalGround} from '../ocean/access.js'
import {bankHeight} from '../regions/seawall.js'
import {inHermitage,elevation,mountainBlocked,templeFloor} from '../regions/baegun-layout.js'
import {stationFloor} from '../transport/yeongjong-station.js'
import {shorePoint} from '../transport/rail.js'
import {beachHeight,jinHill,jinFloor,jinBlocked} from '../landmarks/jin-layout.js'
import {relief,village,huts,walkDistance,mudHeight} from '../regions/south.js'
import {onDeck} from '../regions/unseo-layout.js'
import {deckHeight} from '../regions/coast-sites.js'
import {terrainHeight} from '../terrain/elevation.js'
const {cos,sin,PI,abs,hypot}=Math
export const angle=.63
export function railPoint(u,v){
 return {x:6780+u*cos(angle)+v*sin(angle),z:171-u*sin(angle)+v*cos(angle)}
}
export function railCoords(x,z){
 return [(x-6780)*cos(angle)-(z-171)*sin(angle),(x-6780)*sin(angle)+(z-171)*cos(angle)]
}
export const hill=jinHill
export function floorAt(x,z,previous){
 const falls=fallsFloor(x,z)
 if(falls!=null)return falls
 if(onBreakwater(x,z))return .04
 if(pierSurface(x,z)===true){
  const d=rampDistance(x,z)
  if(d>0)return .04+(.515+tideUniform.value-lowWater)*d/rampLength
  return .04
 }
 const bank=shorePoint(x,z)
 if(bank&&bank.b>11.16&&bank.b<=16.35)return bankHeight(bank.b)
 const mountain=templeFloor(x,z)||elevation(x,z)
 if(mountain)return mountain
 if(Math.abs(x-2144)<130&&Math.abs(z+2448)<130)return stationFloor(x,z)
 if(z>5200&&x< -4800)return tidalGround(x,z)?.y??mudHeight(x,z)??Math.max(relief(x,z),terrainHeight(x,z))
 if(abs(x-2932)<55&&abs(z-1640)<40)return deckHeight(x,z)
 const u=x-7102,v=z-23
 if(abs(u)<325&&abs(v)<140){
  const h=beachHeight(u,v)??jinFloor(u,v,previous)
  if(h!==undefined)return h
 }
 const [a,b]=railCoords(x,z)
 if(abs(a+6-platformShift)<22&&abs(b)<1)return .42
 if(abs(a+6.5-platformShift)<22.5&&abs(b+4.8)<1.72)return .203
 return Math.max(terrainHeight(x,z),hill(u,v))
}
function inside(x,z,ring){
 let hit=false
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
  const [a,b]=ring[i],[c,d]=ring[j]
  if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit
 }
 return hit
}
export function walkable(data){
 const blocks=new Map()
 for(const [,ring] of data.buildings){
  const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1])
  for(let i=Math.floor(Math.min(...xs)/50);i<=Math.max(...xs)/50;i++)
   for(let j=Math.floor(Math.min(...zs)/50);j<=Math.max(...zs)/50;j++){
    const k=i*1000+j
    if(!blocks.has(k))blocks.set(k,[])
    blocks.get(k).push(ring)
   }
 }
 return (x,z,y)=>{
  const u=x-7102,v=z-23,[a,b]=railCoords(x,z)
  const falls=fallsFloor(x,z)
  if(falls!==undefined)return falls!==null&&abs(falls-y)<.82
  if(onBreakwater(x,z))return true
  if(plazaBlocked(x,z))return false
  const pier=pierSurface(x,z)
  if(pier!==undefined)return pier
  const tidal=tidalGround(x,z)
  if(tidal)return tidal.allowed
  if(mudHeight(x,z)!==undefined)return true
  if(z>11855&&z<12180&&x< -8030&&x> -8180){
   const distance=walkDistance(x,z)
   if(distance<1.32)return true
   if(distance<1.85&&x< -8039&&!(x> -8103&&z>12164))return false
  }
  if(z>11400&&z<11600&&huts.some(([a,b])=>abs(x-a)<3.25&&abs(z-b)<3.27))return false
  if(abs(x+8016)<3.3&&abs(z-11541)<3.3)return false
  if(abs(x+10877)<3&&abs(z-5473)<3.6)return false
  if(z>12900&&village.some(([u,v])=>abs(x-u)<4.85&&abs(z-v)<3.85))return false
  if(abs(floorAt(x,z,y)-y)>.82)return false
  const sand=beachHeight(u,v)
  if(sand!==undefined)return sand>=tideUniform.value-.08||sand>y+.00001
  if(inHermitage(x,z)||elevation(x,z)>0)return !mountainBlocked(x,z)
  if(abs(u)<355&&abs(v)<170&&jinBlocked(u,v,y))return false
  const shore=shorePoint(x,z)
  if(shore&&shore.b>11.16){
   if(shore.b<12.04||shore.b>16.25)return false
   return true
  }
  if(hill(u,v)<7&&blocks.get(Math.floor(x/50)*1000+Math.floor(z/50))?.some(r=>inside(x,z,r)))return false
  if(data.ponds?.some(r=>inside(x,z,r))&&!onDeck(x,z))return false
  return data.land.some(r=>inside(x,z,r))
 }
}
export {leg,total,rideAt} from '../transport/rail.js'
