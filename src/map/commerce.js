// Local metre bounds for storefront styling, not administrative boundaries.
export function districtAt(x,z){
 if(x>6810&&x<7350&&z> -470&&z< -65)return 'port'
 if(x> -1050&&x< -320&&z> -590&&z< -20)return 'unseo'
 if(x>4870&&x<5750&&z> -155&&z<575)return 'city'
 return ''
}

// OSM first-vertex identifiers corroborated by address records. See
// docs/regions/commerce.md. Do not transfer a name to the nearest building.
const landmarks=new Map([
 ['-823.5,-341.2','롯데마트 영종도점'],
 ['-677.4,-413.1','메가스타 영종'],
 ['-665.3,-317.2','버터플라이 시티'],
 ['-697,-241','버터플라이 시티'], // clipped south wing in scenery.js
 ['-421.6,-69.6','영종 수린나 오피스텔'],
 ['5343.8,116.1','비젼프라자 II'],
 ['5105.1,226.3','영종S타워'],
 ['5328.2,468.3','스카이 메디컬 프라자']
])

export const addresses=new Map([
 ['롯데마트 영종도점','흰바위로 51'],
 ['메가스타 영종','신도시남로142번길 6'],
 ['버터플라이 시티','흰바위로59번길 8'],
 ['영종 수린나 오피스텔','흰바위로 97'],
 ['비젼프라자 II','자연대로 40'],
 ['영종S타워','하늘중앙로225번길 4'],
 ['스카이 메디컬 프라자','하늘달빛로64번길 6-3']
])
export function verifiedName(p){
 return landmarks.get(p[0]?.join(','))
}

// A faceted corner can have many consecutive edges. Keep one sign on
// the widest facade facing each of the four principal directions.
export function nameFaces(p){
 const faces=new Map()
 for(let i=0;i<p.length;i++){
  const [x,z]=p[i],[u,v]=p[(i+1)%p.length],dx=u-x,dz=v-z
  const side=Math.abs(dx)>Math.abs(dz)?Math.sign(dx):2*Math.sign(dz)
  const length=Math.hypot(dx,dz)
  if(length>(faces.get(side)?.length??5.99))faces.set(side,{i,length})
 }
 return new Set([...faces.values()].map(f=>f.i))
}
