import {bmwLabel} from '../landmarks/bmw-layout.js'
import {park981Label,parkingAt,world} from '../landmarks/park981-layout.js'
import {mountainSites} from '../regions/baegun-layout.js'
import {southern} from '../regions/south.js'
import {waterfront} from '../regions/coast-sites.js'
import {sites} from '../airport/gateways.js'
import {project} from './graph.js'
export const destinations=[
 ['영종하늘도시',126.5612,37.4889,-16],
 ['영종역',126.52361,37.51139,-17],
 ['공항화물청사역',126.47746,37.45899,21],
 ['운서역',126.49232,37.49237,-16],
 ['미단시티',126.51896,37.5242,-16],
 ['인천대교',126.559,37.4175,24],
 ['청라하늘대교',126.5888,37.514,25],
 ['영종대교',126.5785,37.5437,-16],
 ['제1터미널 도착 1F',126.5-4292/88430,37.49-4594/110990,24],
 ['제2터미널 도착 1F',126.5-5864/88430,37.49-2408/110990,24],
 ...sites.map(s=>[s.label,126.5+s.x/88430,37.49-s.z/110990,-16]),
 ['을왕리해수욕장',126.3729,37.447,24],
 ['왕산마리나항',126.35775,37.45855,-32],
 ['마시안해변',126.417,37.429,24],
 ['왕산해수욕장',126.3705,37.4565,-16],
 ...southern.map(p=>[p.label,126.5+p.x/88430,37.49-p.z/110990,p.offset]),
 ['영종진',126.57632,37.48985,21],
 ['씨사이드파크',126.57562,37.48798,21],
 ['삼목항',126.45282,37.49925,-19],
 ['구읍뱃터',126.58032,37.49192,-16],
 ['영종중앙교회',126.55707,37.48756,24],
 [bmwLabel,126.48445,37.46302,22],
 [park981Label,126.46173,37.43742,8],
 ...[...waterfront,...mountainSites].map(p=>[p.label,126.5+p.x/88430,37.49-p.z/110990,p.offset])
]
export function locations(net){
 return destinations.map(([label,lon,lat,offset])=>{
  if(label===bmwLabel)return {...net.nearest(-1375,2990,e=>e.type==='service'),label,offset}
  if(label===park981Label)return {...net.nearest(...world(...parkingAt),e=>e.type==='service'),label,offset}
  if(label.includes('도착 1F'))return {...net.nearest(...project(lon,lat),e=>!e.bridge&&!e.name.includes('고가도로')),label,offset,arrival:true}
  if(label==='공항화물청사역')return {...net.nearest(-1974,3468,e=>!e.bridge&&!e.type.startsWith('motorway')),label,offset}
  if(label==='영종역')return {...net.nearest(2126,-2482,e=>!e.bridge&&!e.type.startsWith('motorway')),label,offset}
  const south=southern.find(q=>q.label===label)
  if(south)return {...net.nearest(south.x,south.z,e=>e.name===south.road),label,offset,shore:south}
  const mountain=mountainSites.find(q=>q.label===label)
  if(mountain)return {...net.nearest(...(mountain.arrival??[2450,-810]),e=>!e.bridge&&!e.type.startsWith("motorway")),label,offset,shore:mountain}
  const shore=waterfront.find(q=>q.label===label)
  if(shore)return {...net.nearest(shore.x,shore.z,e=>shore.road?e.name===shore.road:!e.bridge&&e.type!=='motorway'&&e.type!=='motorway_link'),label,offset,shore}
  const site=sites.find(s=>s.label===label)
  if(site)return {...net.nearest(site.x,site.z,e=>!site.key.startsWith('t')||e.name.includes('터미널고가도로')),label,offset,site}
  const bridge=label.endsWith('대교')
  const p=net.nearest(...project(lon,lat),e=>label==='삼목항'?e.type==='residential'&&e.b.x<e.a.x:label==='왕산마리나항'?e.name==='왕산마리나길':label==='영종중앙교회'?e.name==='하늘중앙로':label==='영종하늘도시'?e.name==='자연대로':label==='운서역'?e.width===5&&e.b.x>e.a.x&&e.one:label==='미단시티'?e.name==='미단금산로':label==='구읍뱃터'?e.name==='은하수로'&&e.b.x>e.a.x:bridge?e.bridge&&e.b.x>e.a.x&&e.width>=10&&e.name===(label==="인천대교"?"인천대교고속도로":label==="영종대교"?"인천국제공항고속도로":"청라하늘대로"):e.width>=7&&e.name&&e.type!=='motorway'&&e.type!=='service')
  return {...p,label,offset}
 })
}
