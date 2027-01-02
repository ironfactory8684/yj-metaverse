import {fallsEntrance,nearFalls,fallsLocal,fallsYaw,stairHeight,summit} from './regions/falls-layout.js'
import {oceanStay} from './regions/ocean-stay.js'
import {seasideTable as createTable} from './regions/seaside-table.js'
import {environment} from './environment/environment.js'
import {habitats} from './ocean/habitat.js'
import {winterVisitors} from './regions/winter-visitors.js'
import {tideAt,tideUniform} from './ocean/tide.js'
import {tideDisplay} from './ocean/tide-hud.js'
import {retreat} from './ocean/access.js'
import {shoreTime} from './ocean/shore-material.js'
import {sunTour} from './environment/sun-tour.js'
import {daylightSky,sunOffset} from './environment/daylight.js'
import {zipRide} from './player/zipline.js'
import {zipAccess,span as zipLength} from './regions/zipline.js'
import {gravityRide} from './player/gravity.js'
import {park981} from './landmarks/park981.js'
import {access981,park981Label,park981Site,park981Views,spawn as park981Spawn} from './landmarks/park981-layout.js'
import {mountainCameraY} from './regions/baegun-camera.js'
import {wallHeight} from './regions/seawall.js'
import {buildBaegun,mountainViews,hermitageViews} from './regions/baegun.js'
import {inHermitage,mountainSites,elevation,hikingInfo,hikingStarts} from './regions/baegun-layout.js'
import {railAudio} from './transport/arex-audio.js'
import {busLength} from './regions/park-signals.js'
import {coastPoint} from './regions/coast-trail.js'
import {cockpit,seatNames} from './player/cockpit.js'
import {body,blocks,separate} from './player/traffic-physics.js'
import {carBody,laneOffset,place,trafficFlow} from './transport/traffic.js'
import {guidance} from './player/guidance.js'
import {busCabin} from './transport/bus-cabin.js'
import {routes,busAt,journeyAt} from './transport/bus-service.js'
import {busFleet} from './transport/buses.js'
import {atDoor,floorPlan} from './map/interior.js'
import {closestSeat} from './player/seats.js'
import {balls,tentAt,campWalk,campLane} from './regions/play.js'
import {pitchPoint,pitches,park as stadium} from './regions/football.js'
import {connect,kickPhase} from './network/live.js'
import {together} from './network/together.js'
import {capacity,interval,bikeMotion,duration} from './transport/timetable.js'
import {transfer} from './player/vehicle-access.js'
import {carFactory} from './player/car-model.js'
import {jinPoints} from './landmarks/jin-layout.js'
import {libraryHall} from './landmarks/library.js'
import {bmwHall,exhibits,hallFree} from './landmarks/bmw-hall.js'
import {trackDay as trackDrive} from './player/track-day.js'
import {health,annex,office,officeAnnex,yongyu,yongyuCenter,yeongjongDong,dongOne,dongTwo,library,waterfront} from './regions/coast-sites.js'
import {local,world} from './airport/departure.js'
import {airfield} from './airport/airfield.js'
import {gradeAirport,bridges,heightAt} from './airport/airport-roads.js'
import {initTerrain,terrainHeight} from './terrain/elevation.js'
import * as T from '../node_modules/three/build/three.module.js'
const $=id=>document.getElementById(id), scene=new T.Scene(), cam=new T.PerspectiveCamera(62,1,.08,2400), renderer=new T.WebGLRenderer({antialias:true})
import {reflections} from './environment/reflections.js'
import {adaptiveQuality} from './environment/scene-cost.js'
import {nightPass} from './environment/night-pass.js'
const renderWorld=nightPass(renderer)
reflections(scene,renderer)
renderer.toneMapping=T.AgXToneMapping
renderer.toneMappingExposure=1.32
document.body.append(renderer.domElement)
onresize=()=>{renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
onresize()
const {sin,cos,PI}=Math, tau=2*PI,R=410,V=T.Vector3
let seed=71
const rand=()=> (seed=seed*16807%2147483647)/2147483647
scene.fog=new T.FogExp2(0xc8d6df,.00165)
const ambient=new T.HemisphereLight(0xe0efff,0xbcb5a9,1.66)
scene.add(ambient)
const sun=new T.DirectionalLight(0xffedd6,3.05)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
sun.castShadow=true
sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-100,right:100,top:100,bottom:-100,near:1,far:460})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.normalBias=.07;sun.shadow.bias=-.00023
scene.add(sun,sun.target)
const quality=adaptiveQuality(renderer,sun,onresize)
function mesh(g,m,parent=scene){
 const o=new T.Mesh(g,m);parent.add(o);return o
}
const sky=daylightSky(scene.fog.color)
scene.add(sky)
const cube=new T.BoxGeometry(),rock=new T.DodecahedronGeometry()
function part(parent,x,y,z,w,h,l,color,g=cube){
 let o=mesh(g,new T.MeshStandardMaterial({color}),parent);o.position.set(x,y,z);o.scale.set(w,h,l);return o
}
const plane=new T.Group();scene.add(plane)
part(plane,0,0,0,15,1.9,2,0xffffff,new T.SphereGeometry())
for(let s of [-1,1]){
 part(plane,-2,-.2,s*6,4,.34,12,0xffffff).rotation.y=-s*.35
 part(plane,0,-1.35,s*5,2.6,.98,.98,0x29496e,rock)
 part(plane,-12,.3,s*2,3,.2,5,0xffffff)
}
part(plane,-12,2,0,3,5,.4,0x2674ae).rotation.z=.4
const car=carFactory(scene,part)
import {withParkParking,inParkLot} from './regions/park-parking.js'
import {roadSurface,drive,alignVehicle} from './player/steering.js'
import {network,point,wrap,distance} from './map/graph.js'
import {atlas} from './map/atlas.js'
import {scenery,roadSigns} from './map/scenery.js'
import {avatar} from './player/avatar.js'
import {seaBridges,bridgeApproach,crossings} from './transport/sea-bridges.js'
import {skyPass} from './transport/cheongna-bridge.js'
import {airportPlaza,airportView,restStop,restView} from './transport/yeongjong-bridge.js'
import {tollBodies,tollNear,tollController} from './transport/toll-plaza.js'
import {locations} from './map/places.js'
async function loadingStage(message){
 const status=document.getElementById('loadStatus')
 if(!status)return
 status.textContent=message
 // Yield before synchronous geometry generation and the first WebGL draw.
 if(!document.hidden)await new Promise(resolve=>setTimeout(resolve,18))
}
await loadingStage('영종도 지도를 읽고 있어요')
import {terraceShops,shopFacing} from './regions/shop-layout.js'
import {marketDoors,marketHeading,approach,boarding,terminalRoad,pierHeading,registerEntrance} from './regions/port-layout.js'
const data=await (await fetch('assets/data/island.json')).json()
registerEntrance(data)
import {refineRoads} from './map/district-roads.js'
import {district,cityPoint,cityViews,direction} from './regions/district.js'
import {extendSouth,southern,onCrossing,southAt} from './regions/south.js'
extendSouth(data,await (await fetch('assets/data/south.json')).json())
import {extendUnseo,forestTrees,propAt} from './regions/unseo-layout.js'
import {unseoStreets} from './regions/unseo-street.js'
import {peaceForest} from './regions/peace-forest.js'
import {unseoLandmarks} from './landmarks/unseo.js'
extendUnseo(data,await (await fetch('assets/data/unseo.json')).json())
await loadingStage('도로와 건물을 배치하고 있어요')
refineRoads(data)
prepareGateways(data)
const baegun=buildBaegun(scene,data)
import {stationModel,stationEntry,stationViews,local as stationLocal,stationOpen,stationFloor} from './transport/yeongjong-station.js'
import {entries,stops as railStops,cargoExterior,cargoDoor,railway,journey,hallHeight,hallEdge,flightHeight,platformLevel,lanes,rideStep,trainMotion,railFree,railStatus} from './transport/arex.js'
const cargoStation=cargoExterior(scene,data)
import {stationRamp} from './transport/station-plaza.js'
import {church,churchViews} from './landmarks/church.js'
// Parking lots are built in local coordinates. Cache their final world poses.
import {entranceViews} from './regions/eulwang-entrance.js'
const lotCars=[]
function parkBeachCar(parent,x,z,yaw,color){
 const o=lotCar(color),t=lotCars.at(-1)
 parent.add(o)
 o.position.set(x,.04,z)
 o.rotation.y=-yaw-PI/2
 t.position=o.position.clone()
 t.body=body(t.position,yaw)
}
function lotCar(color){
 const o=car(color)
 lotCars.push({o,lot:true})
 return o
}
const arex=stationModel(scene,data,lotCar)
const sanctuary=church(scene,lotCar)
const city=district(scene,lotCar,data)
import {angle as bmwAngle,bmwLabel,bmwSite,trackName,world as bmwWorld} from './landmarks/bmw-layout.js'
import {bmwViews,drivingCenter} from './landmarks/bmw.js'
bmwSite(data)
const bmw=drivingCenter(scene,lotCar,data)
park981Site(data)
data.cityTrees.push(...plazaTrees(),...forestTrees(data.unseo,data.buildings,data.roads))
const gravityPark=park981(scene,lotCar)
const net=network(data.roads),places=locations(net)
const terminalEdges=new Set(net.edges.filter(e=>terminalRoad(e)||e.name===trackName).flatMap(e=>[e,e.reverse]))
gradeAirport(net.edges)
stationRamp(net.edges)
const platforms=bridges(scene,net.edges,lotCar)
seaBridges(scene,net)
const airportGate=airportPlaza(scene)
const skyGate=skyPass(),skyBridge=crossings.find(c=>c.key==='sky')
const skyRoadAt=v=>net.nearest(v[0],v[2],e=>e.crossing===skyBridge&&e.b.x>e.a.x)
const yjBridge=crossings.find(c=>c.key==='yeongjong')
restStop(scene)
yjBridge.views.push(airportView,restView)
let railPreviewStart=null
function deckStart(view){
 const [x,,z]=view
 if(view===restView)return net.nearest(9550,-7065,e=>e.name===yjBridge.road&&e.width<10&&e.b.x<e.a.x)
 return net.nearest(x,z,e=>e.b.x>e.a.x&&(view===airportView?e.name===yjBridge.road:e.crossing===yjBridge&&(e.width>10)===(view===yjBridge.deckViews[0])))
}
const tollControl=tollController(scene.getObjectByName("toll-plaza"),announce)
initTerrain(data,net)
bridgeApproach(scene,net)
const parkingLot=arex.parking
const projectRoad=parkingLot.project(withParkParking(roadSurface(net.edges),net),net)
const projectTrack=roadSurface(net.edges.filter(e=>e.name===trackName))
const terrain=scenery(scene,data,net,quality),signs=roadSigns(scene)

import {buildSouth} from './regions/south-scene.js'
buildSouth(scene,data,lotCar)
import {harbor,makeSea,street} from './regions/harbor.js'
import {parks,jinViews,railViews} from './regions/parks.js'
// Load the west coast only on approach, independently of airport startup.
let west,westLoading=false
function westViews(x,z){
 if(!west&&!westLoading&&(Math.hypot(x+4073,z+1000)<1100||x< -9900||(x< -6200&&z>4900))){
  westLoading=true
  import('./regions/west.js').then(({westCoast})=>{west=westCoast(scene,parkBeachCar,avatar)})
   .catch(error=>{console.error(error);setTimeout(()=>{westLoading=false},10000)})
 }
 return west?.views(x,z)
}
import {onBreakwater,plazaTrees} from './regions/sky-plaza-layout.js'
import {section,shore as shoreAt,track,shorePoint} from './transport/rail.js'
const coast=parks(scene,lotCar)
const updateHabitat=habitats(scene)
import {harborReflection} from './ocean/harbor-reflection.js'
const sea=makeSea(sun),port=harbor(scene,lotCar)
const reflectPort=harborReflection(renderer,scene,port,sea,coast)
scene.add(sea)
for(const t of lotCars){
 t.position=t.o.getWorldPosition(new V())
 const front=t.o.getWorldDirection(new V()).negate()
 t.body=body(t.position,Math.atan2(front.z,front.x))
}
const player=car(0xe12217,true),driver={path:[],target:null}
const guide=guidance({net,driver,laneOffset})
const winterMode=new URLSearchParams(location.search).has('winter')||[11,0,1].includes(new Date().getMonth())
const visitors=winterMode?winterVisitors(scene):null
const unseoTown=unseoStreets(scene,data,avatar,winterMode),updateForest=peaceForest(scene,data),updateLandmarks=unseoLandmarks(scene)
const animatePerson=avatar(scene,winterMode?0:null),parkedCar=car(0xe12217,true)
let portrait=false
let parkedRoad=null,accessMotion=null,walkVelocity=0,cameraReturn=null
function beginTransfer(entering,destination){
 portrait=false;noticeTime=0
 speed=walkVelocity=0
 taxiOverview=null
 player.visible=false;parkedCar.visible=true
 accessMotion=transfer(parkedCar,player.position.clone(),heading,entering,cam,()=>{
  accessMotion=null
  if(entering){
   const road=parkedRoad
   jump(road,true)
   const parking=inParkLot(parkedCar.position)||parkingLot.contains(parkedCar.position)
   if(!road.lot||parking){
    player.position.copy(parkedCar.position);player.rotation.copy(parkedCar.rotation)
    if(parking){
     heading=-player.rotation.y-PI/2
     driver.pose={x:player.position.x,z:player.position.z,yaw:heading,level:0,wheel:0}
    }
   }
   if(destination?.breakfast){
    player.position.copy(parkedCar.position);player.rotation.copy(parkedCar.rotation)
    parkedCar.visible=false
    leavePierBay(destination)
    return
   }
   if(destination&&navigate(destination))announce(destination.label+' · 가속 버튼 또는 W로 출발')
   else announce('자동차 탑승 · C 하차')
  }
  cameraReturn={position:cam.position.clone(),rotation:cam.quaternion.clone(),time:0}
 })
}
function parkCar(road){
 parkedRoad={e:road.e,s:road.s}
 place(parkedCar,parkedRoad)
}
let panorama=0,look=0,dragX=null,dragY=0,tilt=0
let speed=0,heading=0,paused=false,notice='',noticeTime=0,clock=0,travel=0
const keys={},traffic=Array.from({length:quality.cars},(_,i)=>({o:car([0xe6e6e1,0x233449,0xf5ab30,0x637885][i%4]),v:9+i%4*2}))
function announce(s){notice=s;noticeTime=2.5}
import {railPoint,railCoords,rideAt,total,leg,angle,walkable,floorAt} from './player/walking.js'
const walkIsland=walkable(data)
function unseoPlaza(x,z){
 if(Math.abs(x+595)>85||Math.abs(z+240)>85)return false
 const {u,v}=unseoLocal(x,z)
 return Math.abs(u)<20&&v>=-76&&v<=-15
}
function unseoLocal(x,z){
 const c=cos(-1.022),s=sin(-1.022)
 return {u:(x+595)*c+(z+240)*s,v:-(x+595)*s+(z+240)*c}
}
const canWalk=(x,z,y)=>campWalk(x,z)&&!unseoTown.blocked(x,z)&&!propAt(x,z)&&stationOpen(x,z)&&(!west||west.outside(x,z))&&outsideGateways(x,z)&&(onCrossing(data,x,z)||unseoPlaza(x,z)||walkIsland(x,z,y))
let salon,busTrip=null,indoor=null
let platformWalk=null,taxiOverview=null
function canDrive(){
 return mode==='car'&&!indoor&&!busTrip&&!panorama&&!accessMotion&&!paused&&$('atlas').hidden
}
const trackDay=trackDrive(player)
const zipline=zipRide(scene),gravity=gravityRide(scene)
let zip=zipline
const skyPathActive=()=>driver.e?.crossing===skyBridge&&skyBridge.pathView(skyBridge.views[panorama])&&!paused&&$('atlas').hidden
const pad=controls(()=>busTrip?!salon.state.seat:onFoot(),()=>canDrive()||gravity.racing||skyPathActive())
$('recover').onclick=()=>{if(canDrive()){key('r',true);key('r',false)}}
const drawBalls=balls(scene)
const lantern=new T.PointLight(0xffcb79,5,4,1.7)
lantern.visible=false;scene.add(lantern)
let seatOrigin=null,fieldHud,chair=null,lastTouch=-Infinity
let live,waiting=false,ticket=null,sitting=false,fastWalk=false,lastTap=-Infinity
let mode='walk',rideDistance=0,pitch=0
function setFoot({x,z},yaw){
 seatOrigin=null;chair=null;sitting=false;walkVelocity=0;fastWalk=false
 mode='walk';speed=0;pitch=0;heading=yaw
 driver.pose={x,z,yaw}
 player.position.set(x,floorAt(x,z),z)
}
let pierStage='',pierIndex=0
function jump(p,carMode=false){
 tollControl.reset();airportGate.reset();skyGate.reset()
 pierStage=''
 if(!p.trackDay)trackDay.stop()
 zip.reset()
 pad.reset()
 portrait=false
 accessMotion?.reset();accessMotion=null;cameraReturn=null;walkVelocity=0
 leaveHall()
 platformWalk=null;taxiOverview=null
 clearBooking();chair=null;sitting=false;fastWalk=false;mode='car';pitch=0
 Object.assign(driver,{e:p.e,s:p.s,path:[],target:null});guide.reset()
 driver.pose=null;panorama=0;speed=0;heading=driver.e.angle;noticeTime=0
 for(const t of traffic){t.e=null;t.retry=0;t.o.visible=false}
 const {x,z}=point(driver);terrain(x,z);place(player,driver);paused=false
 if(!carMode&&!p.e.crossing&&!p.arrival&&!p.site?.key.startsWith("t")){
  if(p.shore){const [x,,z,a,elevation]=p.shore.spawn;setFoot({x,z},a);pitch=elevation??0}
  else if(p.label===bmwLabel){const [x,z]=bmwWorld(47,-20);setFoot({x,z},.963);pitch=.11}
  else if(p.label===park981Label){setFoot(park981Spawn,park981Spawn.yaw);pitch=.16}
  else if(p.label==='구읍뱃터')setFoot({x,z},pierHeading)
  else if(p.label==='왕산해수욕장')setFoot({x:-11534,z:3925},-1.68)
  else if(p.label==='마시안해변')setFoot({x:-7334,z:6595},-2.35)
  else if(p.label==='삼목항'){setFoot({x:-4168,z:-1028},2.96);pitch=.1}
  else if(p.label==='왕산마리나항'){setFoot({x:-12488.4,z:3594},-1.83);pitch=.19}
  else if(p.label==='을왕리해수욕장'){
   const v=entranceViews[query.get('view')]
   if(Array.isArray(v))setFoot({x:v[0],z:v[1]},v[2])
   else setFoot({x:-11308,z:4825},-1.51)
  }
  else if(p.label==='운서역'||p.label==='공항화물청사역'){
   const entry=entries[p.label==='운서역'?1:2];setFoot(entry,entry.yaw);pitch=.13
  }
  else if(p.label==='영종역'){
   setFoot(stationEntry,stationEntry.yaw);pitch=.17
   const n=['front','entry','stop','ramp','parking','stairs','upper','incline','lot','lower'].indexOf(query.get('view'))
   if(n>=0&&query.has('yeongjong-station')){
    panorama=n+1
    if(n>=5){
     const [x,,z,yaw]=stationViews[panorama]
     setFoot({x,z},yaw);pitch=0
    }
   }
  }
  else if(p.label==='영종진')setFoot({x:6804,z:23},0)
  else if(p.label==='씨사이드파크')setFoot(railPoint(-17,7),-Math.PI/2-angle)
  else if(p.site)setFoot({x,z},-PI/2-p.site.a)
  else setFoot({x,z},p.label==='영종중앙교회'?churchViews[1][3]:heading)
  const pos=player.position
  const road=p.label==='영종역'?net.nearest(pos.x+8,pos.z-5,e=>e.type==='service'):p.label==='공항화물청사역'?net.nearest(pos.x+12,pos.z-8,e=>!e.bridge&&e.type!=='motorway'):campLane(pos)?net.nearest(pos.x,pos.z,e=>e.name==='큰말로'):p.shore?.road?{e:p.e,s:p.s}:net.nearest(pos.x,pos.z,e=>!e.bridge&&e.type!=='motorway')
  if(distance(point(road),pos)<4){
   const s=road.s+(road.s+8<road.e.length?8:-8)
   if(s>=0)road.s=s
   else{
    const q=net.nearest(pos.x+8*cos(heading),pos.z+8*sin(heading),e=>!e.bridge)
    Object.assign(road,q)
   }
  }
  parkCar(road)
  if(query.has('walk')&&p.label==='영종하늘도시'){
   const a=parkedCar.position
   setFoot({x:a.x-8*cos(road.e.angle),z:a.z-8*sin(road.e.angle)},road.e.angle)
  }
 }
}
function navigate(p){
 leaveHall()
 const origin=mode==='car'?driver:player.position.z>8400&&parkedRoad?parkedRoad:net.nearest(player.position.x,player.position.z)
 const path=net.route(origin,p)
 if(!path)return false
 pierStage=''
 if(mode!=='car')jump(origin,true)
 panorama=0;paused=false
 driver.path=path;driver.target=p;driver.pose=null;guide.reset()
 announce(p.label+' 안내 시작');return true
}
const query=new URLSearchParams(location.search)
import {sites,gateways,prepareGateways,outsideGateways} from './airport/gateways.js'
const fly=airfield(scene,data.runways,sites)
const requestedSite=sites.find(s=>query.has(s.key))
const railStart=['yeongjong','unseo','cargo','t1','t2'].indexOf(query.get('arex'))
const initialPitch=query.has('soccer')?0:query.has('futsal')?1:-1
const stationBus=query.get('bus')==='station'
const start=query.has('981')?park981Label:query.has('bmw')?bmwLabel:stationBus?'영종역':query.has('bus')?'영종하늘도서관':initialPitch>=0?'하늘체육공원':railStart>=0?(railStart<3?railStops[railStart][0]:sites[railStart-3].label):query.has('yeongjong-station')?'영종역':query.has('unseo')?'운서역':crossings.find(c=>query.has(c.key))?.label??(query.has('walk')?'영종하늘도시':null)??southern.find(q=>query.has(q.key))?.label??mountainSites.find(q=>query.has(q.key))?.label??waterfront.find(q=>query.has(q.key))?.label??(requestedSite&&query.has("arrival")?places.find(p=>p.arrival&&p.label.includes(requestedSite.key[1]+"터미널")).label:requestedSite?.label??(query.has('sammok')?'삼목항':query.has('wangsan-beach')?'왕산해수욕장':query.has('masian')?'마시안해변':query.has('wangsan')?'왕산마리나항':query.has('eulwang')?'을왕리해수욕장':query.has('church')?'영종중앙교회':query.has('jin')?'영종진':query.has('seaside')?'씨사이드파크':query.has('port')?'구읍뱃터':query.has('drive')||query.has('city')?'영종하늘도시':'씨사이드파크'))
const trackStart=query.has('bmw')&&query.has('drive')?net.nearest(-1092,3087,e=>e.name===trackName):null
const yjStart=query.has('yeongjong')&&({upper:yjBridge.deckViews[0],lower:yjBridge.deckViews[1],toll:airportView,rest:restView})[query.get('deck')]
const skyStart=query.has('sky')&&skyBridge.skyViews[query.get('view')]
if(Array.isArray(skyStart)){
 jump(skyRoadAt(skyStart),true)
 if(skyStart!==skyBridge.skyViews.toll&&skyStart!==skyBridge.skyViews.road)panorama=skyBridge.views.indexOf(skyStart)
}
else if(Array.isArray(yjStart))jump(deckStart(yjStart),true)
else if(query.has('yeongjong-station')&&query.has('drive')&&query.get('view')==='gate'){
 const {x,z,yaw}=parkingLot.start
 jump(net.nearest(x,z,e=>!e.bridge&&!e.platform),true)
 player.position.set(x,0,z);heading=yaw;player.rotation.y=-yaw-PI/2
 driver.pose={x,z,yaw,level:0,wheel:0}
}
else if(query.has('yeongjong-station')&&query.has('drive')&&query.get('view')==='incline'){
 const [x,,z]=stationViews[8]
 jump(net.nearest(x,z,e=>e.type==='service'&&stationLocal(e.b.x,e.b.z)[0]<stationLocal(e.a.x,e.a.z)[0]),true)
}
else if(query.has('eulwang')&&query.has('drive'))jump(net.nearest(-11240,4780,e=>e.name==='을왕로'&&e.b.z<e.a.z),true)
else jump(trackStart??places.find(p=>p.label===start),query.has('drive')||query.has('city'))
if(start==='백운산'&&mode==='walk'&&hikingStarts.has(query.get('hike'))){
 const [[x,z],[u,v]]=hikingStarts.get(query.get('hike'))
 setFoot({x,z},Math.atan2(v-z,u-x))
 pitch=Math.max(-.06,Math.min(.34,Math.atan2(elevation(u,v)-elevation(x,z),Math.hypot(u-x,v-z))))
}
if(initialPitch>=0)joinPitch(initialPitch)
function showTaxi(p){
 jump(p.bounds(0).b,true)
 taxiOverview=p
}
const taxiButton=document.createElement('button')
taxiButton.hidden=true
taxiButton.textContent='택시 하차장 보기'
$('actions').append(taxiButton)
const taxiSite=query.has('taxi')&&platforms.find(t=>t.site===requestedSite)
if(taxiSite)showTaxi(taxiSite)
taxiButton.onclick=()=>{
 const platform=platforms.find(t=>t.site.views===streetViews)||taxiSite
 if(platform)showTaxi(platform)
}
function nearBike(){
 return distance(player.position,rideAt(0))<2.15
}
function station(){
 return mode==='walk'&&!indoor&&!panorama&&!accessMotion&&distance(player.position,rideAt(0))<8
}
function passingBike(){
 if(!live||indoor||mode!=='walk'||panorama||accessMotion)return
 const now=live.now()
 let best=null,range=8
 for(const [key,count] of Object.entries(live.fleet())){
  const depart=Number(key),elapsed=now-depart
  if(elapsed<0||elapsed>duration-3000||count>=capacity)continue
  const d=distance(player.position,rideAt(bikeMotion(depart,now,live.motions()).distance))
  if(d<range){best={depart,count};range=d}
 }
 return best
}
function clearBooking(){
 if(waiting||ticket)live?.cancel()
 waiting=false;ticket=null
}
function dismount(){
 const returning=rideDistance>leg
 const d=Math.max(0,Math.min(leg,rideDistance,total-rideDistance))
 let point=track(d,returning?-6:7)
 // Rock stands on both sides of the rails between the falls.
 if(!canWalk(point.x,point.z,0))point={...fallsEntrance,yaw:point.yaw}
 clearBooking()
 setFoot(point,point.yaw+(returning?PI:0))
 announce('하차 완료 · 산책로')
}
function interact(){
 if(paused||panorama||!$('atlas').hidden)return
 if(mode==='ride')return dismount()
 if(waiting){
  clearBooking()
  announce('탑승 대기 취소')
 }else if(station()||passingBike()){
  portrait=false;walkVelocity=speed=0;waiting=true
  if(!live.queue(passingBike()?.depart)){
   ticket={depart:live.now(),seat:0,offline:true}
   announce('오프라인 · 혼자 탑승합니다')
  }
 }
}
function nearbyCar(){
 if(mode!=='walk'||sitting||indoor||panorama||accessMotion)return null
 let best=null,limit=platformWalk?5.15:3.85
 for(const t of [parkedRoad&&{o:parkedCar},...traffic,...lotCars]){
  if(!t||t.o!==parkedCar&&((!t.e&&!t.lot)||!t.o.visible||!t.o.parent.visible))continue
  const pos=t.position??t.o.position,d=pos.distanceTo(player.position)
  if(d<=limit&&Math.abs(pos.y-player.position.y)<.85){best=t;limit=d}
 }
 return best
}
const probe=new V()
function blockedByCar(x,z,y){
 for(const t of lotCars){
  if(!t.o.visible||!t.o.parent.visible||t.position.distanceToSquared(probe.set(x,y,z))>10)continue
  t.o.worldToLocal(probe)
  if(Math.abs(probe.x)<1.25&&Math.abs(probe.z)<2.56&&Math.abs(probe.y)<1)return true
 }
 for(const o of [parkedRoad&&parkedCar,...traffic.map(t=>t.o)]){
  if(!o||!o.visible||o.position.distanceToSquared(probe.set(x,y,z))>10)continue
  o.worldToLocal(probe)
  if(Math.abs(probe.x)<1.28&&Math.abs(probe.z)<2.58&&Math.abs(probe.y)<1)return true
 }
 return false
}
function switchMode(){
 if(trackDay.active)return endTestDrive()
 if(passenger)return leaveCar()
 if(mode==='car'&&Math.abs(speed)>.35&&live.riders(live.myId()).length)return announce('동승자가 있습니다 · 정차 후 내리세요')
 if(waiting||accessMotion||paused||panorama||mode==='ride'||!$('atlas').hidden)return
 const {x,z}=player.position
 if(mode==='walk'){
  const t=nearbyCar()
  if(!t)return
  if(t.o!==parkedCar){
   t.o.visible=false;pad.reset()
   for(const car of [parkedCar,player])car.userData.paint.color.copy(t.o.userData.paint.color)
   if(t.lot){
    const {x,y,z}=t.position
    const road=net.nearest(x,z,e=>y>5?!!e.platform:!e.bridge&&!e.platform)
    parkCar(road)
    parkedRoad.lot=true
    parkedCar.position.copy(t.position)
    t.o.getWorldQuaternion(parkedCar.quaternion)
   }else{parkCar(t);t.e=null}
  }
  beginTransfer(true,pierStage==='board'?breakfastRoad():undefined)
 }
 else if(driver.e.platform&&player.position.y===9){
  const platform=platforms.find(p=>driver.e.name.includes(p.site.key[1]+'터미널'))
  const {site}=platform
  const [u]=local(site,x,z),p=platform.bounds(u)
  if(!p)return announce('승하차 구역에 진입하세요')
  const v=driver.e.platform==='taxi'?p.right-1.9:p.a.v-6.2
  parkCar(driver)
  platformWalk={platform}
  driver.path=[];driver.target=null
  setFoot(world(site,u,v),-PI/2-site.a)
  player.position.y=9.16
  beginTransfer(false)
 }
 else if(heightAt(driver.e,driver.s)>.5)announce('지상에서 하차하세요')
 else{
  parkCar(driver)
  if(pierStage==='parked'){parkedRoad.lot=true;pierStage='walk'}
  else if(pierStage==='breakfastParked'){parkedRoad.lot=true;pierStage='enter'}
  else if(pierStage==='arrived'||pierStage==='breakfastArrived')pierStage=''
  parkedCar.position.copy(player.position);parkedCar.rotation.copy(player.rotation)
  driver.path=[];driver.target=null
  const preferred=pierStage==='enter'?1:parkedCar.userData.entrySide??-1
  const yaw=-parkedCar.rotation.y-PI/2
  const offsets=[preferred*PI/2,-preferred*PI/2,0,PI]
  const exits=offsets.map(a=>({x:x+3.3*cos(yaw+a),z:z+3.3*sin(yaw+a),a}))
  const out=exits.find(p=>canWalk(p.x,p.z,parkedCar.position.y)&&!blockedByCar(p.x,p.z,floorAt(p.x,p.z)))??exits[0]
  setFoot(out,yaw+out.a+PI)
  beginTransfer(false)
 }
}
$('ride').onclick=interact
$('mode').onclick=switchMode
$('tour').onclick=()=>jump(places.find(p=>p.label===$('tour').dataset.target))
player.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
const mapPlaces=places.filter(p=>!p.arrival).map(p=>p.site?.key.startsWith('t')?{...p,label:p.label.split(' 출발')[0]}:p)
const buses=busFleet(scene)
const map=atlas(data,net,driver,mapPlaces,jump,navigate,buses.positions)
const hotelSpot={key:'hotel',title:'오션 스테이 호텔',place:'마시안해변',x:-7276,z:6526,a:-.24}
let stay,stayStep=-1,stayTime=0,stayPan=0,morning=false
const stayDurations=[3,3,4,4,3,3]
function leaveHotel(){
 const road=net.nearest(hotelSpot.x,hotelSpot.z,e=>!e.bridge&&!e.crossing&&e.type!=='motorway')
 const pier=places.find(p=>p.label==='거잠포선착장')
 if(!road.e.one&&sin(road.e.angle)<0){
  road.s=road.e.length-road.s
  road.e=road.e.reverse
 }
 changeStay(-1)
 advanceSun.night()
 climate.select('night','clear')
 jump(road,true)
 for(const t of traffic)t.o.visible=false
 parkCar(road)
 setFoot(parkedCar.localToWorld(new T.Vector3(-2.5,0,1.6)),road.e.angle)
 cam.position.copy(parkedCar.localToWorld(new T.Vector3(-5,2,4)))
 cam.lookAt(parkedCar.position.clone().add(new T.Vector3(0,1,0)))
 beginTransfer(true,pier)
}
$('hotelSleep').onclick=()=>changeStay(3)
function changeStay(step){
 stayStep=step;stayTime=0;stayPan=0;morning=false
 $('hotelView').value='0'
 $('hotelBar').hidden=step<0
 $('hud').hidden=step>=0
 if(step<0)return
 stay??=oceanStay()
 pad.reset();speed=walkVelocity=0;fastWalk=false
 for(const k in keys)keys[k]=false
 $('hotelNext').disabled=true
 $('hotelNext').textContent=['체크인 중','603호 입장 중','창가로 이동 중','잠드는 중','기상 중','체크아웃 중'][step]
 $('hotelSleep').hidden=$('hotelView').hidden=true
}
function nextStay(){
 if($('hotelNext').disabled)return
 if(stayStep===2){morning=!morning;return}
 if(stayStep===5)return leaveHotel()
 changeStay(stayStep+1)
}
function drawStay(dt){
 const length=stayDurations[stayStep]
 stayTime=Math.min(stayTime+dt,length)
 if(stayTime===length){
  $('hotelNext').disabled=false
  $('hotelNext').textContent=['603호 입장','창가에서 바다 보기',morning?'밤바다 보기':'아침 바다 보기','05:10 새벽에 일어나기','로비에서 체크아웃','차 타고 거잠포로'][stayStep]
  $('hotelSleep').hidden=$('hotelView').hidden=stayStep!==2
 }
 stay.draw(stayStep,stayTime/length,dt,cam.aspect,stayPan,morning)
 renderer.render(stay.scene,stay.camera)
}
$('hotelNext').onclick=nextStay
$('hotelExit').onclick=()=>changeStay(-1)
$('hotelView').oninput=e=>stayPan=Number(e.target.value)
import {noodleEntrance} from './regions/noodle-entrance.js'
const updateEntrance=noodleEntrance(scene)
const diningSpots=[hotelSpot,
 {id:13,key:'harbor',title:'구읍뱃터 전망 카페',place:'구읍뱃터',...street(169,0,8),a:1.7,table:street(181,14.95,8.8)},
 {id:10,key:'cafe',title:'마시안 오션뷰 카페',place:'마시안해변',x:-7293,z:6480,a:2.83,table:new V(-7348,0,6575)},
 {id:11,key:'grill',title:'을왕리 조개구이',place:'을왕리해수욕장',x:-11247,z:4686,a:.07,table:new V(-11274,0,4740)},
 {id:12,key:'noodles',title:'마시안 해물칼국수',place:'마시안해변',x:-7278,z:6527,a:2.83,table:new V(-7348,0,6575)}
]
const isCafe=spot=>spot?.id===10||spot?.id===13
let meal=null,tableView,mealTime=0,cafeAction=null,previousTide
function nearDining(){
 if(indoor||passenger||busTrip||pad.air||!onFoot())return
 let nearest,range=18
 for(const s of diningSpots){
  const d=Math.hypot(player.position.x-s.x,player.position.z-s.z)
  if(d<range){range=d;nearest=s}
 }
 return nearest
}
function visitDining(spot){
 jump(places.find(p=>p.label===spot.place))
 setFoot(spot,spot.a)
}
function startDining(){
 const spot=nearDining()
 if(!spot)return
 if(spot===hotelSpot){changeStay(0);return}
 tableView??=createTable(scene)
 meal=spot;mealTime=spot.id===12?-2.5:0;cafeAction=null
 if(spot.id===10){
  previousTide=tideUniform.value
  tideUniform.value=sea.position.y=-.195
 }
 $('coffee').hidden=$('bread').hidden=!isCafe(spot)
 pad.reset();speed=walkVelocity=0;fastWalk=false
 for(const k in keys)keys[k]=false
 $('hud').hidden=true
 $('mealControls').hidden=false
 $('dishName').textContent=spot.title
 $('moreFood').hidden=true
}
function endDining(){
 if(!meal)return
 tableView(null,0,cam,player.position,0)
 if(meal.id===10)tideUniform.value=sea.position.y=previousTide
 meal=null
 $('mealControls').hidden=true
 $('hud').hidden=false
}
function drawDining(dt){
 const cafe=isCafe(meal)
 const duration=cafe?3.6:4.5
 mealTime=Math.min(duration,mealTime+dt)
 $('moreFood').hidden=cafe||mealTime<duration
 if(cafe){
  $('coffee').disabled=$('bread').disabled=!!cafeAction&&mealTime<duration
  if(mealTime===duration)cafeAction=null
 }
 animatePerson(player.position,heading,0,'walk',dt,false)
 tableView(meal.id,(cafeAction||!cafe)?mealTime/duration:0,cam,meal.table,dt,cafeAction)
 sky.position.copy(cam.position)
}
function taste(action){
 if(!isCafe(meal)||cafeAction)return
 cafeAction=action;mealTime=0
}
$('coffee').onclick=()=>taste('coffee')
$('bread').onclick=()=>taste('bread')
$('eatHere').onclick=startDining
$('moreFood').onclick=()=>{mealTime=0}
$('leaveMeal').onclick=endDining
for(const s of diningSpots){
 const b=document.createElement('button')
 b.textContent=s.title
 b.onclick=()=>{map.toggle();visitDining(s)}
 $('locations').insertBefore(b,$('sunTour').nextSibling)
}
import {harborTour} from './regions/harbor-tour.js'
function visitHarbor(pos,a,fromMap){
 if(fromMap)map.toggle()
 jump(places.find(p=>p.label==='구읍뱃터'))
 setFoot(pos,a)
}
const excursion=harborTour({port,sea,cam,keys,visit:visitHarbor,
 reset(){
  pad.reset();dragX=null;panorama=0;speed=walkVelocity=0
  for(const k in keys)keys[k]=false
  animatePerson(player.position,heading,0,'walk',0,false)
  player.visible=false
 },
 leave(pos,facing=pierHeading){setFoot(pos,facing+Math.PI)}
})
const requestedShop=terraceShops.find(s=>query.has(s.key))
if(query.has('ferry'))visitHarbor(street(boarding[0],0,boarding[1]),-.985)
else if(query.has('tourist-market'))visitHarbor(street(141.2,0,7.6),1.71)
else if(requestedShop)visitHarbor(street(requestedShop.x,0,-8.6),shopFacing)
else if(query.has('flea'))visitHarbor(street(102,0,-10),-1.435)
else if(query.has('market'))visitHarbor(street(marketDoors[0][0],0,marketDoors[0][1]),marketHeading)
const dinnerLink=diningSpots.find(s=>s.key===query.get('meal'))
if(query.has('hotel'))visitDining(hotelSpot)
else if(dinnerLink)visitDining(dinnerLink)

const climate=environment({scene,ambient,sky,sea,sun})
const advanceSun=sunTour({sky,sun,fog:scene.fog,apply(time,weather){
 climate.select(time,weather)
 map.toggle()
},visit(label,angle){
 climate.select('day','clear')
 jump(places.find(p=>p.label===label))
 // Leave the sun beside the avatar and start above the summit tree line.
 const position=label==='백운산'?{x:1396,z:-379}:label==='거잠포선착장'?{x:-6620,z:7554}:player.position
 setFoot(position,angle+(label==='선녀바위해수욕장'?-.21:.21))
 pitch=.15
 map.toggle()
}})
function arriveAtPier(){
 jump(places.find(p=>p.label==='거잠포선착장'),true)
 advanceSun.night()
 climate.select('night','clear')
 pierStage='arrived'
}
if(query.has('pier'))arriveAtPier()
const unseoViews=[null,
 [-638,2.6,-266,.544,.095,'운서역 광장'],
 [-665,2.6,-350,-2.81,.115,'메가스타 영종'],
 [-635,78,-285,-2.533,-.275,'운서역 상권 전경'],
 [-668,2.3,-430,2.98,.13,'메가스타 영종 먹자골목'],
 [-786,2.3,-476.8,3.13,.13,'운서역 술집 거리'],
 [-880,2.6,-212,-.78,.2,'롯데마트 영종도점'],
 [-598,2.6,-365,-2.64,.2,'메가스타 영종 유리 타워']]
function approachView(t,r,y,angle,pitch,label){
 const [x,z]=approach.at(t,r)
 return [x,y,z,angle-approach.yaw,pitch,label]
}
const portViews=[null,[59,2.42,2.4,-.08,0,'상가 입구'],approachView(50,-4,3.2,.68,.22,'구읍뱃터어시장'),[148,2.65,-2,.18,.04,'은하수광장'],[34,2.65,-79,-1.12,0,'바다'],[92,3.35,-199,-1.12,.055,'카페리'],approachView(66.5,-4,2,1.57,.15,'어시장 입구'),[141,5.1,-111,1.76,.105,'해상에서 본 구읍뱃터'],[117,3.2,-12,1.01,.1,'영종관광어시장'],[73,2.7,6,-1.56,.2,'바다앞테라스']]
if(!query.has('drive')&&!query.has('taxi')&&(requestedSite||query.has('church')))panorama=query.has('runway')?4:query.has('arrival')?2:1
if(stationBus){
 const line=routes.find(r=>r.number==='203')
 const stop=line.legs.find(l=>l.name.startsWith('영종역('))
 const {x,z,angle}=busAt(line,stop.start)
 setFoot({x:x-4*Math.sin(angle),z:z+4*Math.cos(angle)},angle-Math.PI/2-.32)
}else if(query.has('bus'))setFoot({x:5735,z:-537},Math.PI-.18)
if(query.has('trail')){
 const [d,b,turn]=new Map([
  ['sea',[240,0,.05]],['deck',[4185,0,0]],['west',[3620,0,0]],['bench',[252,1.25,0]]
 ]).get(query.get('trail'))??[118,-33,1.26]
 const p=coastPoint(d,b)
 setFoot(p,p.yaw+turn)
}
if(query.has('seawall')){
 const p=shoreAt(320,10);setFoot(p,p.yaw-PI/2)
}
if(start==='씨사이드파크'&&query.has('railview'))panorama=Math.max(0,railViews.findIndex(v=>v?.[5]===query.get('railview')?.replace('하늘구름광장 전망대','하늘구름광장 전경')))
// New Year fireworks: automatically on 31 December and 1 January, or any day with ?fireworks.
const festive=()=>query.has('fireworks')||onSeason(live?.now()??Date.now())
const fire=festive()?fireworks(scene,{touch:matchMedia('(pointer:coarse)').matches,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,sea:sea.material.uniforms}):null
if(fire)sea.material.uniforms.glowFrom.value.copy(fireworks.source)
const fireButton=recreationButton('fireworks','🎆 불꽃놀이 보러 가기',()=>{
 if(canWatchFire())watchFire()
 else if(nearFire())fire.toggleSound()
})
const nearFire=()=>climate.isNight&&distanceTo(player.position.x,player.position.z)<900
const canWatchFire=()=>!nearFire()&&!indoor&&!busTrip&&!passenger&&!waiting&&!accessMotion&&!zip.active&&!gravity.racing&&stayStep<0&&!meal&&['walk','car'].includes(mode)
function watchFire(){
 jump(places.find(p=>p.label==='하늘구름광장'))
 const spot=viewpoint();setFoot(spot,spot.yaw);pitch=.33;panorama=0
 advanceSun.night();climate.select('night','clear')
}
function drawFire(){
 if(!fire)return
 fire.update(cam,live.now(),{night:climate.isNight?1:0,cloud:climate.cloud,running:festive()&&!indoor})
}
if(start==='영종진'){
 const stop=['','pavilion','monument','stage','museum','pottery','wall','sea','beach','forest','coast','toilet','parking','ticket','bike','approach','portico','steps','rail-plaza','rail-entry','stage-walk','parking-map','rail-map','roof','garden','overview','stage-map','plaza-map','garden-map','paths-map','monument-entry','taepyeong-front','coast-deck','sea-west','plaza-deck','stage-west','stage-east','stage-bank','beach-east','beach-rail','sky-forest','sky-pavilion'].indexOf(query.get('jin'))
 if(stop>0)panorama=stop
}
let streetViews=cityViews
import {t1Flights,t1Routes,flights,t2Routes,t2Flights,rise,floorName} from './airport/escalators.js'
import {fireworks,onSeason,viewpoint,distanceTo} from './landmarks/fireworks.js'
import {firstView,firstStops} from './airport/t1-art.js'
import {artView,stops as artStops} from './airport/t2-art.js'
import {terminalHall} from './airport/terminal-hall.js'
const halls=new Map()

const insideButton=document.createElement('button'),liftButton=document.createElement('button')
insideButton.id='inside';liftButton.id='lift'
$('actions').append(insideButton,liftButton)
import {museum} from './regions/coast-sites.js'
import {createMuseum,stairPath,museumWalk,floors} from './landmarks/memorial-hall.js'
const downButton=document.createElement('button'),readButton=document.createElement('button')
downButton.id='descend';readButton.id='readExhibit'
$('actions').append(downButton,readButton)
import {approachingDoor} from './landmarks/history-approach.js'
import {historyHall,historySite,historyTitles} from './landmarks/history-hall.js'
function nearHistory(){
 if(panorama)return streetViews===jinViews&&jinViews[panorama]?.[5]==='영종역사관'
 return mode==='walk'&&Math.hypot(player.position.x-historySite.x,player.position.z-historySite.z)<13
}
function libraryDoor(){
 const dx=player.position.x-library.x,dz=player.position.z-library.z
 return {u:dx*cos(library.r)-dz*sin(library.r),v:dx*sin(library.r)+dz*cos(library.r)}
}
function nearLibrary(){
 if(mode!=='walk'||indoor||accessMotion)return false
 const {u,v}=libraryDoor()
 return Math.abs(u)<9&&v>18&&v<38
}
import {publicHalls,publicSites,publicDoor} from './landmarks/public-halls.js'
function publicEntry(){
 if(indoor||mode!=='walk'||accessMotion)return
 return publicDoor(player.position)
}
function enterPublicHall(site,n=1){
 if(Number.isInteger(n)&&n>=(site.minFloor??0)&&n<=site.levels)enterGallery(site,publicHalls.get(site),n)
}
function inGallery(){
 return indoor?.site===showroom||publicSites.includes(indoor?.site)||indoor?.site===library||indoor?.site===museum||indoor?.site===historySite
}
// BMW Driving Center: showroom visit, then a lap in the car on display.
const showroom={key:'bmw',label:bmwLabel,levels:1}
const testButton=document.createElement('button')
testButton.id='testDrive';testButton.hidden=true;testButton.onclick=()=>testDrive()
testButton.style.cssText='background:#1c69d4;border-color:#a8cdf8;font-weight:700'
$('actions').append(testButton)
function bmwDoor(p=player.position){
 const dx=p.x-bmwWorld(0,0)[0],dz=p.z-bmwWorld(0,0)[1]
 return {u:dx*cos(bmwAngle)-dz*sin(bmwAngle)-28.35,v:dx*sin(bmwAngle)+dz*cos(bmwAngle)}
}
function nearShowroom(){
 if(mode!=='walk'||indoor||accessMotion||panorama)return false
 const {u,v}=bmwDoor()
 return Math.abs(u)<7&&v>-15&&v<1
}
function enterShowroom(key){
 enterGallery(showroom,()=>bmwHall(renderer),1)
 const e=exhibits.find(e=>e.key===key)
 // Come back beside the car that was just driven, facing it.
 if(e){
  const spot=Array.from({length:16},(_,i)=>{const a=-e.yaw-PI/2+i*PI/8;return {x:e.x+3.9*cos(a),z:e.z+3.9*sin(a),a}}).find(s=>hallFree(s.x,s.z))
  if(spot){indoor.x=spot.x;indoor.z=spot.z;heading=spot.a+PI;pitch=-.08}
 }
}
function testDrive(key=indoor?.site===showroom&&indoor.hall.nearest(1,indoor.x,indoor.z)?.key){
 if(!key||paused||accessMotion)return
 if(live?.riders(live.myId()).length)return
 trackDay.start(key)
 gridStart()
 announce('')
}
function gridStart(){
 const [x,z]=trackDay.grid(),[u,v]=trackDay.ahead()
 onTrack(x,z,Math.atan2(v-z,u-x))
 trackDay.line()
}
function onTrack(x,z,yaw){
 const p=net.nearest(x,z,e=>e.name===trackName)
 jump({...p,trackDay:true},true)
 yaw??=driver.e.angle
 heading=yaw
 driver.pose={x,z,yaw,level:0,wheel:0,assist:.16}
 player.position.set(x,0,z);alignVehicle(player,yaw,driver.e)
}
function endTestDrive(){
 const {key}=trackDay.model
 const [x,z]=bmwWorld(28.35,-8)
 trackDay.stop();pad.reset()
 driver.path=[];driver.target=null
 setFoot({x,z},-PI/2-bmwAngle)
 enterShowroom(key)
}
function enterHistory(floor=1){enterGallery(historySite,historyHall,floor)}
function enterLibrary(floor=1){enterGallery(library,libraryHall,floor)}
function enterGallery(site,build,floor){
 const key=site.key+'-'+floor
 if(!halls.has(key))halls.set(key,build(floor))
 pad.reset()
 const outdoor=indoor?.outdoor??{mode,heading,pitch}
 indoor={site,hall:halls.get(key),floor,x:0,y:0,z:8.15,outdoor}
 mode='walk';heading=-PI/2;pitch=.025;speed=walkVelocity=panorama=0;paused=false
 cameraReturn=null;taxiOverview=null;portrait=false;look=tilt=0
 document.body.classList.remove('viewing')
 document.body.classList.add('in-museum')
}
function nearMuseum(){
 return Math.hypot(player.position.x-museum.x,player.position.z-museum.z)<95
}
function enterMuseum(){
 if(!halls.has('memorial'))halls.set('memorial',createMuseum())
 indoor={site:museum,hall:halls.get('memorial'),floor:1,x:0,y:0,z:8.15,outdoor:{mode,heading,pitch}}
 mode='walk';heading=-PI/2;pitch=.015;speed=0;panorama=0;paused=false;walkVelocity=0
 cameraReturn=null;taxiOverview=null
 document.body.classList.remove('viewing')
 document.body.classList.add('in-museum')
}
function climb(dir){
 const h=indoor
 if(!inGallery()||h.stair||paused||seatOrigin)return
 if(publicSites.includes(h.site))return enterPublicHall(h.site,h.floor+dir)
 if(h.site===library){
  if(!h.reading&&h.floor+dir>=1&&h.floor+dir<=2)enterLibrary(h.floor+dir)
  return
 }
 if(h.site===historySite){
  if(!h.reading&&h.floor+dir>=1&&h.floor+dir<=3)enterHistory(h.floor+dir)
  return
 }
 h.reading=null;h.zoom=false
 h.stair=stairPath(h,dir)
}
function inspectExhibit(){
 const h=indoor
 if(!inGallery()||h.stair||paused)return
 const p=h.hall.nearest(h.floor,h.x,h.z)
 if(h.zoom){h.zoom=false;return}
 if(h.reading){h.reading=null;return}
 if(!p)return
 if(p.kind==='zoom'){
  h.zoom=true;heading=PI/2;pitch=-.052
 }else{
  h.reading=p
  $('exNumber').textContent=h.floor+'F   /   0'+(p.i+1)+'    ·    '+p.stat
  $('exTitle').textContent=p.title
  $('exSub').textContent=p.sub
  $('exBody').textContent=p.body
 }
}
downButton.onclick=()=>indoor?.hall.rooms?nextRoom():indoor?.hall.doors?terminalLift():indoor?.hall.updateRail?railKey('g'):climb(-1)
readButton.onclick=$('exClose').onclick=inspectExhibit
function museumHud(){
 const h=indoor,n=h.floor,near=h.hall.nearest(n,h.x,h.z)
 const busy=!!(h.stair||h.reading||h.zoom)
 $('exhibit').hidden=!h.reading
 const readingRoom=h.site===library,history=h.site===historySite,levels=readingRoom?2:history?3:4
 $('place').textContent=readingRoom?library.label:history?'영종역사관':'인천대교 기념관'
 $('lap').textContent=n+'F   /   '+levels+'F'
 $('goal').textContent=readingRoom?(n===1?'어린이자료실 · 북카페':'종합자료실 · 디지털 코너'):history?historyTitles[n]:floors[n]
 $('help').textContent='W/S 걷기　 A/D 회전　 드래그 시선　 Q 관람　 F/G 층 이동　 Esc 닫기'
 $('msg').textContent=paused?'일시정지 · P':h.stair?'중앙 계단  ·  '+(n+h.stair.dir)+'층으로 이동 중':h.zoom?'망원경  ·  드래그로 둘러보기':near&&!h.reading?near.title:''
 insideButton.textContent='밖으로 E'
 insideButton.hidden=busy
 liftButton.hidden=busy||n===levels;downButton.hidden=busy||n===1
 liftButton.textContent='↑ '+(n+1)+'층 F';downButton.textContent='↓ '+(n-1)+'층 G'
 readButton.hidden=h.stair||(!near&&!h.zoom&&!h.reading)
 readButton.textContent=h.reading||h.zoom?'닫기 Q':near?.kind==='zoom'?'망원경 Q':'해설 Q'
 if(publicSites.includes(h.site)){
  $('place').textContent=h.site===health?'영종구보건소 본관':h.site.label
  $('lap').textContent=(n?n+'F':'B1')+' / '+h.site.levels+'F'
  $('goal').textContent=h.hall.title
  $('help').textContent='W/S 걷기　 A/D 회전　 F/G 층 이동　 1층 출구 E'
  $('msg').textContent=paused?'일시정지 · P':'게임용 재구성'
  if((h.site===yeongjongDong||h.site===dongOne||h.site===dongTwo)&&!paused){
   $('help').textContent+='　·　게임용 재구성'
   $('msg').textContent=''
  }
  liftButton.hidden=n===h.site.levels
  downButton.hidden=n===(h.site.minFloor??0)
  if(n===1&&!downButton.hidden)downButton.textContent='↓ B1 G'
 }
 if(h.site===showroom){
  $('place').textContent=bmwLabel
  $('lap').textContent='SHOWROOM'
  $('goal').textContent=near?near.title+' · '+near.stat:'전시장 · 마음에 드는 차 앞으로 걸어가세요'
  $('help').textContent='W/S 걷기　 A/D 회전　 드래그 시선　 Q 차량 정보　 C 시승하기　 출구에서 E'
  $('msg').textContent=paused?'일시정지 · P':''
  liftButton.hidden=downButton.hidden=true
  readButton.textContent=h.reading?'닫기 Q':'차량 정보 Q'
  if(h.reading)$('exNumber').textContent='BMW   /   0'+(h.reading.i+1)+'    ·    '+h.reading.stat
  testButton.hidden=!near||paused
  testButton.textContent=near?near.model.name+' 시승하기 C':''
 }
 if(readingRoom){
  $('help').textContent='W/S 걷기　 A/D 회전　 Q 책 읽기　 F/G 층 이동　 출구에서 E'
  readButton.textContent=h.reading?'책 덮기 Q':'책 읽기 Q'
  if(!busy&&!paused)$('msg').textContent=''
  if(near&&!busy)$('goal').textContent='《'+near.title+'》'
 }

}
import {showHall,updateOutdoorShow,showMusic} from './landmarks/shows.js'
function nearbyShow(){
 return sites.slice(2).find(s=>Math.hypot(player.position.x-s.x,player.position.z-s.z)<320)
}
function enterRoom(room){
 indoor.x=room.x;indoor.z=room.z;heading=room.yaw;pitch=room.pitch??.12;speed=0
}
function enterShow(site,room){
 enterGallery(site,()=>showHall(site),1)
 document.body.classList.remove('in-museum')
 pitch=.28
 if(indoor.hall.rooms)enterRoom(indoor.hall.entry(room,player.position))
 cam.fov=75;cam.updateProjectionMatrix()
}
function nearbyTerminal(){
 return sites.slice(0,2).find(s=>Math.hypot(player.position.x-s.x,player.position.z-s.z)<320)
}
const railButton=document.createElement('button')
railButton.id='arex';railButton.textContent='공항철도 타는 곳 T';$('actions').append(railButton)
const pa=railAudio()
const paButton=document.createElement('button')
paButton.id='railSound'
function soundLabel(){
 paButton.textContent=pa.muted?'소리 꺼짐':'소리 켜짐'
 paButton.setAttribute('aria-pressed',String(!pa.muted))
}
paButton.onclick=()=>{pa.toggle();soundLabel()}
soundLabel()
function syncRailAudio(){pa.sync(paused||document.hidden||!$('atlas').hidden)}
document.addEventListener('visibilitychange',syncRailAudio)
function unlockRailAudio(){
 if(indoor?.hall.updateRail)pa.unlock()
}
window.addEventListener('pointerdown',unlockRailAudio,{capture:true})
window.addEventListener('keydown',e=>{if(!e.repeat)unlockRailAudio()},{capture:true})
let railwayHall
function walkInStation(before,p){
 if(cargoDoor(p)&&!cargoDoor(before))return 2
 if(p.y>=7.9&&Math.abs(p.x-2144)<50){
  const [u,v]=stationLocal(p.x,p.z)
  if(Math.abs(u)<3.6&&v<=-11&&stationLocal(before.x,before.z)[1]>-11)return 0
 }
 if(Math.abs(p.x+595)<35&&Math.abs(p.z+240)<35){
  const {u,v}=unseoLocal(p.x,p.z)
  if(Math.abs(u)<19&&unseoLocal(before.x,before.z).v< -16&&v>=-16)return 1
 }
 return -1
}
function byRail(){
 if(panorama||paused||waiting||accessMotion||mode==='ride'||sitting)return -1
 if(indoor)return (atDoor(indoor)||atFareGate(indoor))&&sites.slice(0,2).includes(indoor.site)?sites.indexOf(indoor.site)+3:-1
 const {x,z}=player.position
 if(Math.hypot(x-2144,z+2448)<74)return 0
 for(const i of [1,2])if(Math.hypot(x-entries[i].x,z-entries[i].z)<78)return i
 const t=nearbyTerminal()
 return t?sites.indexOf(t)+3:-1
}
function enterRail(n,direct=false){
 if(n<0)return
 railwayHall??=railway()
 const outdoor=indoor?.outdoor??{mode,heading,pitch}
 indoor={...journey(n,railwayHall),outdoor}
 fastWalk=false;lastTap=-Infinity
 mode='walk';speed=walkVelocity=panorama=0;pitch=0;heading=-2.82
 if(!direct){
  Object.assign(indoor,{concourse:true,x:hallEdge(n)-11,z:lanes[0],y:hallHeight(n)})
  heading=0
 }
 cameraReturn=taxiOverview=null;portrait=false;pad.reset()
 document.body.classList.remove('viewing','in-museum')
 cam.fov=74;cam.updateProjectionMatrix()
}
function atFareGate(h){
 return h?.floor===0&&h.hall.doors&&!h.stair&&Math.abs(h.x)<9&&h.z< -10
}
function exitStation(){
 if(sitting||indoor.aboard||indoor.stair||paused)return
 if(indoor.approach){indoor.approach=null;return}
 const h=indoor
 if(h.flight)return
 if(h.concourse)return arriveAtStation(h.n)
 h.approach=[[h.x,2.6],[-10,2.6],[-10,lanes[2]],[-12,lanes[2]]]
}
function arriveAtStation(n){
 const p=places.find(p=>n<3?p.label===railStops[n][0]:p.arrival&&p.label.includes((n-2)+'터미널'))
 jump(p)
 if(n>=3)enterHall(sites[n-3],0)
}
function railAction(dir){
 const h=indoor
 if(!h?.hall.updateRail||paused||(sitting&&!h.cabinSeat)||h.stair||h.concourse||h.flight)return
 h.approach=null
 if(h.aboard){
  if(h.travel||h.dwell<.7){h.request=!h.request;return}
  if(h.open<.75)return
  if(h.cabinSeat)useSeat()
  h.request=false
  h.aboard=false;h.x=Math.max(-15,Math.min(15,5*Math.round(h.x/5)));h.z=2.6;heading=-2.85;h.dwell=6
  if(!railStops[h.n+h.dir])h.dir*=-1
 }else{
  if(!railStops[h.n+dir])return
  pa.unlock()
  h.dir=dir;h.aboard=true;h.dwell=5;h.x=Math.max(-15,Math.min(15,5*Math.round(h.x/5)));h.z=-2.12
  heading=dir>0?0:PI
 }
 pitch=speed=0;pad.reset()
}
function railKey(k){
 if(k==='e')railAction(indoor.dir)
 if(k==='f'&&indoor.cabinSeat){
  indoor.windowView=!indoor.windowView
  heading=indoor.cabinSeat.yaw;pitch=0
 }else if(k==='f'&&!indoor.aboard)railAction(-indoor.dir)
 if(k==='escape'||k==='g')exitStation()
}
railButton.onclick=()=>enterRail(byRail())
function startFlight(h,lane){
 const direction=h.concourse?1:-1
 h.flight={direction,manual:lane===1}
 h.x=h.concourse?hallEdge(h.n):-12
 h.z=lanes[lane]
 heading=direction===1?0:PI
 pitch=0
 pad.reset()
}
function moveTrain(h,dt,gas){
 if(h.flight){
  const f=h.flight
  speed=f.manual?gas*2.4:2.4
  h.x+=f.direction*speed*dt
  h.y=flightHeight(h.n,h.x)
  h.hall.updateRail(h,dt,cam,f.direction===1?0:PI,0,{...walkPose(),angle:0},f.manual?speed:0)
  if(h.x> -12||h.x<hallEdge(h.n)){
   h.concourse=h.x<hallEdge(h.n)
   h.y=h.concourse?hallHeight(h.n):0
   h.x=h.concourse?hallEdge(h.n)-.55:-11.45
   h.flight=null
   heading=f.direction===1?0:PI
  }
  return
 }
 h.captionTime=Math.max(0,(h.captionTime||0)-dt)
 if(h.aboard){
  const before={n:h.n,dwell:h.dwell,remaining:trainMotion(h).remaining}
  rideStep(h,dt)
  pa.update(h,before,trainMotion(h),railStops)
 }else rideStep(h,dt)
 if(gas||keys.a||keys.d||keys.arrowleft||keys.arrowright)h.approach=null
 if(h.approach){
  const [x,z]=h.approach[0],dx=x-h.x,dz=z-h.z,d=Math.hypot(dx,dz)
  speed=3.6
  if(d>0)heading=Math.atan2(dz,dx)
  if(d<=dt*speed){
   h.x=x;h.z=z;h.approach.shift()
   if(!h.approach.length){h.approach=null;return startFlight(h,2)}
  }else{
   h.x+=dx/d*dt*speed;h.z+=dz/d*dt*speed
  }
  h.hall.updateRail(h,dt,cam,heading,0,{...walkPose(),angle:0},speed)
  return
 }
 if(h.cabinSeat&&live.seatConflict(h))useSeat()
 if(h.request&&!h.travel&&h.dwell>.7&&h.open>=.75){railAction(h.dir);gas=0}
 heading+=dt*1.85*(Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft)))
 if(h.cabinSeat){
  speed=0
  h.hall.updateRail(h,dt,cam,heading,pitch,walkPose(),0)
  return
 }
 const step=gas*dt*((keys.shift||fastWalk||pad.power>.78)?5.4:2.4)
 const a=heading+pad.angle,x=h.x+step*cos(a),z=h.z+step*sin(a),ox=h.x,oz=h.z
 // Crossing an open doorway boards the displayed train or steps onto the platform.
 const doorX=Math.round(h.x/5)*5
 if(step&&!h.travel&&h.open>.8&&h.dwell>.7&&Math.abs(doorX)<=15&&Math.abs(h.x-doorX)<.67&&
    (h.aboard?z> -.63&&z>h.z:z<.46)){
  railAction(h.dir)
  heading=h.aboard?-PI/2:PI/2
  h.hall.updateRail(h,dt,cam,heading,pitch,{...walkPose(),angle:0},0)
  return
 }
 if(!h.aboard){
  if(h.concourse&&x<hallEdge(h.n)-13.5&&z>3.5&&z<8)return exitStation()
  const lane=lanes.findIndex(v=>Math.abs(v-z)<.62)
  if(h.concourse?x>hallEdge(h.n)&&lane>=0&&lane<=1:h.x>=-12&&x< -12&&lane>=1)return startFlight(h,lane)
 }
 if(railFree(h,x,h.z))h.x=x
 if(railFree(h,h.x,z))h.z=z
 speed=dt?Math.hypot(h.x-ox,h.z-oz)/dt:0
 h.hall.updateRail(h,dt,cam,heading,pitch,{...walkPose(),angle:pad.angle},speed)
}
function railHud(h){
 const [name,,code]=railStops[h.n]
 const dir=d=>d===1?'2터미널 방면':'영종 방면'
 $('place').textContent=h.travel?'공항철도 일반열차':name
 $('lap').textContent='AREX  ·  '+code
 $('goal').textContent=railStatus(h)
 $('msg').textContent=paused?'일시정지 · P':h.captionTime>0?'이번 역은 '+name+'입니다.':h.announcement||''
 $('help').textContent=h.aboard?(h.cabinSeat?'X 일어나기 · E 하차 또는 예약':'좌석 터치 또는 X 앉기 · E 하차 또는 예약'):'E 탑승　 F 반대 방향 탑승　 G 나가기'
 const moving=h.travel||h.dwell<.7
 insideButton.hidden=h.aboard&&!moving&&h.open<.75
 insideButton.textContent=h.aboard?(moving?(h.request?'하차 예약 취소 E':'다음 역 하차 E'):'하차 E'):dir(h.dir)+' 탑승 E'
 liftButton.hidden=h.aboard||!railStops[h.n-h.dir]
 liftButton.textContent=dir(-h.dir)+' 탑승 F'
 if(h.cabinSeat){
  liftButton.hidden=false
  liftButton.textContent=h.windowView?'객실 보기 F':'창밖 보기 F'
 }
 downButton.hidden=h.aboard
 if(!h.aboard){
  const floor=['3층','1층','B1','B1','B1'][h.n]
  const exit=h.n>=3?'여객터미널 G':'역 밖으로 G'
  if(h.concourse||h.flight)insideButton.hidden=liftButton.hidden=true
  downButton.textContent=h.approach?'이동 취소 G':h.concourse?exit:'대합실로 G'
  if(h.flight){
   $('goal').textContent=(h.flight.manual?'계단':'에스컬레이터')+' · '+(h.concourse?platformLevel[h.n]+' 승강장':floor+' 대합실')+' 방향'
   $('help').textContent=h.flight.manual?'앞뒤로 걷기 · 멈추면 정지':'자동 이동 중'
  }else if(h.concourse){
   $('goal').textContent=floor+' 대합실 · '+platformLevel[h.n]+' 타는 곳'
   $('help').textContent='녹색 발판으로 전진 · 가운데 계단은 직접 걷기'
  }else if(h.approach)$('goal').textContent='출구 에스컬레이터로 이동 중'
  else if(h.n>=2)$('goal').textContent=platformLevel[h.n]+' · '+railStatus(h)
 }
 const route=$('railRoute')
 for(const [i,b] of [...route.querySelectorAll('span')].entries()){
  b.classList.toggle('current',h.n===i)
  b.classList.toggle('next',h.aboard&&i===h.n+h.dir)
 }
}
const routeStrip=document.createElement('div')
routeStrip.id='railRoute'
for(const label of ['영종','운서','화물청사','공항 T1','공항 T2']){
 const node=document.createElement('span');node.textContent=label;routeStrip.append(node)
}
routeStrip.append(paButton)
$('hud').append(routeStrip)
function enterHall(site,floor){
 pad.reset()
 const key=site.key
 if(!halls.has(key)){
  const levels=terminalHall(Number(key[1]))
  const person=avatar(levels[0].scene)
  for(const level of levels)level.person=person
  halls.set(key,levels)
 }
 const hall=halls.get(key)[floor]
 const outdoor=indoor?.outdoor??{mode,heading,pitch}
 indoor={site,floor,hall,outdoor,x:hall.doors[key==='t2'&&floor===1?4:6]??0,z:hall.depth-2.5,y:(floor-1)*rise}
 heading=-PI/2;pitch=.06;panorama=0;paused=false;mode='walk';speed=0;taxiOverview=null
 if(key==='t1'&&floor===2)indoor.z=27.9
 if(floor===0){
  indoor.x=flights.find(f=>f.from===0).x
  indoor.z=-18;heading=PI/2
 }
 cam.fov=72;cam.updateProjectionMatrix()
 document.body.classList.remove('viewing')
}
function leaveHall(){
 if(!indoor)return
 if(indoor.hall.updateRail)pa.stop()
 pad.reset();seatOrigin=null;sitting=false
 if(publicSites.includes(indoor.site)){
  const {x,z,r}=indoor.site,d=indoor.site===dongTwo?22:indoor.site===office?7:14
  indoor.outdoor.heading=PI/2-r;indoor.outdoor.pitch=0
  setFoot({x:x+d*sin(r),z:z+d*cos(r)},indoor.outdoor.heading)
 }
 if(indoor.site===showroom){
  const [x,z]=bmwWorld(28.35,-8)
  indoor.outdoor.mode='walk';indoor.outdoor.heading=-PI/2-bmwAngle;indoor.outdoor.pitch=0
  setFoot({x,z},indoor.outdoor.heading)
 }
 if(indoor.site===library){
  indoor.outdoor.heading=PI/2-library.r;indoor.outdoor.pitch=0
  setFoot({x:library.x+26*sin(library.r),z:library.z+26*cos(library.r)},indoor.outdoor.heading)
 }
 if(indoor.site===historySite&&indoor.outdoor.mode==='walk'){
  const yard=indoor.yard
  indoor.outdoor.heading=yard?-1.36:PI/2;indoor.outdoor.pitch=0
  setFoot(yard?{x:6867,z:122}:historySite,indoor.outdoor.heading)
 }
 if(indoor.site===museum&&indoor.outdoor.mode==='walk'){
  const out={x:museum.x+26*sin(museum.r),z:museum.z+26*cos(museum.r)}
  indoor.outdoor.heading=PI/2-museum.r;indoor.outdoor.pitch=0
  setFoot(out,indoor.outdoor.heading)
 }
 if(indoor.hall.rooms&&indoor.outdoor.mode==='walk'){
  const door=indoor.hall.exitFrom(indoor.x,indoor.z)
  indoor.outdoor.heading=door.yaw;indoor.outdoor.pitch=0
  setFoot(door,door.yaw)
 }
 document.body.classList.remove('in-museum')
 $('exhibit').hidden=true
 ;({mode,heading,pitch}=indoor.outdoor)
 indoor=null;speed=0;paused=false
}
function toggleHall(){
 if(indoor?.hall.updateRail)return railKey('e')
 if(accessMotion)return
 if(indoor){
  if(!canLeave()||sitting)return
  indoor.yard=isYard()
  return leaveHall()
 }
 if(sitting)return
 const publicDoor=publicEntry()
 if(publicDoor)return enterPublicHall(publicDoor)
 if(nearShowroom())return enterShowroom()
 if(nearLibrary())return enterLibrary()
 if(nearHistory())return enterHistory()
 if(nearMuseum())return enterMuseum()
 const show=nearbyShow()
 if(show)return enterShow(show)
 const site=nearbyTerminal()
 if(site)enterHall(site,player.position.y>5||panorama===1?3:1)
}
insideButton.onclick=toggleHall
function atBasementLift(h){
 return h.floor===1&&h.site.key==='t1'&&h.hall.lifts.some(([u,v])=>v>0&&Math.hypot(h.x-u,h.z-v)<3.4)
}
function rideLift(floor){
 const {site,hall,x,z}=indoor
 let bank,nearest=4.5
 for(const shaft of hall.lifts??[]){
  const distance=Math.hypot(x-shaft[0],z-shaft[1])
  if(distance<nearest){bank=shaft;nearest=distance}
 }
 enterHall(site,floor)
 if(!bank)return
 const [u,v,landing,exitX=u]=bank
 if(indoor.hall.free(exitX,landing)){
  indoor.x=exitX;indoor.z=landing;heading=Math.atan2(landing-v,exitX-u)
 }
}
liftButton.onclick=()=>{if(indoor?.hall.show){indoor.immersive=!indoor.immersive;return}if(indoor?.hall.updateRail)return railKey('f');if(inGallery())return climb(1);if(indoor&&!indoor.stair&&!seatOrigin)rideLift(atBasementLift(indoor)?0:indoor.floor===0?1:indoor.floor===2?3:4-indoor.floor)}
function nextRoom(){
 if(paused||seatOrigin)return
 pad.reset();enterRoom(indoor.hall.next())
}
function terminalLift(){
 if(!indoor.stair&&!seatOrigin)rideLift(indoor.floor===2?1:2)
}
function rideEscalator(h,dt,gas){
 const f=h.stair
 f.time+=dt*(f.manual?gas:1)
 const duration=5*Math.abs(f.to-f.from),t=Math.max(0,Math.min(1,f.time/duration))
 const dx=f.dx??0,distance=(f.length??12)*t+Math.max(0,Math.min(1.4,(f.time-duration)*2.4))
 h.x=f.x+dx*distance;h.z=f.z+f.dz*distance
 h.y=(f.from-1+t*(f.to-f.from))*rise
 heading=Math.atan2(f.dz,dx)
 speed=f.manual?gas*2.4:2.4
 h.hall.person(new V(h.x,h.y,h.z),heading,f.manual?speed:0,'walk',dt,true,walkPose())
 cam.position.set(h.x-dx*2.2,h.y+2.35-f.dir*.85,h.z-f.dz*2.2)
 cam.lookAt(h.x+dx*1.5,h.y+1.25+f.dir*.6,h.z+f.dz*1.5)
 if(f.manual&&f.time<0){
  h.z=f.z-f.dz*.8;h.stair=null;speed=0
 }else if(f.time>=duration+.58){
  h.floor=f.to;h.hall=halls.get(h.site.key)[h.floor]
  if(f.dx&&f.to===0)heading=-PI/2
  h.stair=null;speed=0
 }
}
const cultureButton=document.createElement('button')
cultureButton.id='culture';cultureButton.hidden=true
cultureButton.style.cssText='position:absolute;right:3%;top:21%;background:#16283deb;color:#ffe1a5;padding:10px 15px;border-radius:24px;font-size:13px'
$('hud').append(cultureButton)
const towerButton=document.createElement('button')
towerButton.id='mediaTower';towerButton.hidden=true
towerButton.style.cssText='position:absolute;right:3%;top:37%;background:#102e48ed;color:#c1faff;padding:10px 15px;border-radius:24px;font-size:13px'
$('hud').append(towerButton)
const nextArt=document.createElement('button')
nextArt.id='nextArt';nextArt.hidden=true
nextArt.style.cssText='position:absolute;left:3%;bottom:3%;background:#102e48ed;color:white;padding:10px 14px;border-radius:24px;font-size:13px'
$('hud').append(nextArt)
const tourStops=()=>indoor.site.key==='t1'?firstStops:artStops
const walkArt=document.createElement('button')
walkArt.id='walkArt';walkArt.hidden=true
walkArt.style.cssText='position:absolute;right:3%;top:4%;background:#102e48ed;color:#fff4c1;padding:10px 14px;border-radius:24px;font-size:13px'
walkArt.textContent='여기서 걷기'
$('hud').append(walkArt)
walkArt.onclick=()=>{
 if(paused||indoor?.site.key!=='t1'||indoor.watching!=='tour')return
 const [x,z,yaw]=[[32,-21,-1.2],[84,-16,-PI/2],[24,22,PI/2],[-81,-14.76,-PI/2]][indoor.art]
 enterHall(indoor.site,2)
 indoor.x=x;indoor.z=z;heading=yaw
}
const firstTour=document.createElement('button')
firstTour.id='firstTour';firstTour.hidden=true
firstTour.style.cssText='position:absolute;right:3%;top:45%;background:#102e48ed;color:#c1faff;padding:10px 15px;border-radius:24px;font-size:13px'
firstTour.textContent='미디어아트 투어'
$('hud').append(firstTour)
firstTour.onclick=()=>{
 if(paused||indoor?.site.key!=='t1'||indoor.stair||seatOrigin)return
 indoor.watching='tour';indoor.art=0;speed=0;pad.reset()
}
nextArt.onclick=()=>{if(indoor?.watching==='tour'&&!paused)indoor.art=(indoor.art+1)%tourStops().length}
towerButton.onclick=()=>{
 if(paused||!indoor?.hall.doors||indoor.stair||seatOrigin)return
 const view=indoor.site.key==='t2'?'tour':'tower'
 indoor.watching=indoor.watching?false:view
 indoor.art=0
 speed=0;pad.reset()
}
function watchCulture(){
 if(!indoor?.hall.event||indoor.stair||seatOrigin||paused)return
 indoor.watching=!indoor.watching
 pad.reset();speed=0
}
cultureButton.onclick=watchCulture
function walkHall(dt,gas){
 const h=indoor
 if(h.hall.updateRail)return moveTrain(h,dt,gas)
 if(inGallery()){
  const turn=Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft))
  const next=museumWalk(h,dt,h.zoom?0:gas*((keys.shift||fastWalk||pad.power>.78)?4.8:2.35),turn,heading,pitch,cam,clock,pad.angle,seatOrigin?-.44:pad.gesture==='sit'?-.86:pad.air)
  heading=next.yaw;pitch=next.pitch;speed=next.speed
  if(h.site===historySite&&h.floor===3&&!h.reading&&Math.abs(h.x)<1.7&&h.z>8.62&&gas*sin(heading+pad.angle)>0){
   h.exit=true;h.yard=true
  }
  if(h.exit)leaveHall()
  return
 }
 if(!h.hall.show)for(const [i,level] of halls.get(h.site.key).entries()){
  level.group.visible=Math.abs((i-1)*rise-h.y)<=rise||
   (h.floor>0&&i>0&&(h.watching||Math.hypot(h.site.key==='t2'?Math.abs(h.x)-24:h.x,h.z+17)<43))
 }
 h.hall.animate(clock,dt,h.floor>0||!!h.stair)
 if(h.watching==='tour'){
  if(gas||keys.a||keys.d||keys.arrowleft||keys.arrowright)h.watching=false
  else{
   h.hall.person(new V(),0,0,'walk',dt,false)
   if(h.site.key==='t1')firstView(cam,h.art,clock)
   else artView(cam,h.art,clock)
   return
  }
 }
 if(h.watching==='tower'){
  if(gas||keys.a||keys.d||keys.arrowleft||keys.arrowright)h.watching=false
  else{
   h.hall.person(new V(),0,0,'walk',dt,false)
   const stage=halls.get(h.site.key)[1].event
   stage.animate(clock,dt,stage.x,stage.z)
   cam.fov=Math.max(93,Math.min(108,2*Math.atan(.41/cam.aspect)*180/PI))
   cam.updateProjectionMatrix()
   cam.position.set(-10,12.4,-4.1)
   cam.lookAt(0,12.8,-20.45)
   return
  }
 }
 const event=h.hall.event
 if(event){
  event.animate(clock,dt,h.watching?event.x:h.x,h.watching?event.z:h.z)
  if(gas||keys.a||keys.d||keys.arrowleft||keys.arrowright)h.watching=false
  if(h.watching){
   h.hall.person(new V(),0,0,'walk',dt,false)
   const {x,z,show}=event
   const distance=show?10.6:12.1
   const fov=2*Math.atan((show?6.92:8.9)/distance/cam.aspect)*180/PI
   cam.fov=Math.max(44,Math.min(119,fov));cam.updateProjectionMatrix()
   cam.position.set(x,h.y+(show?2.15:1.9),z+distance)
   cam.lookAt(x,h.y+(show?2.75:6.68),z)
   return
  }
 }
 if(!h.hall.show&&cam.fov!==72){cam.fov=72;cam.updateProjectionMatrix()}
 if(h.stair)return rideEscalator(h,dt,gas)
 heading+=dt*1.85*(Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft)))
 const step=gas*dt*((keys.shift||fastWalk||pad.power>.78)?6:2.85)
 const x=h.x+step*cos(heading+pad.angle),z=h.z+step*sin(heading+pad.angle)
 const prevX=h.x,prevZ=h.z
 if(atFareGate(h)&&z< -16&&z<h.z){
  enterRail(sites.indexOf(h.site)+3)
  if(Math.abs(h.x)>4.5)indoor.z=lanes[1]
  return
 }
 if(!h.hall.show&&z>h.hall.depth-1.3&&z>h.z&&canLeave())return leaveHall()
 // Follow the green AREX approach into either outward-facing B1 lane.
 const approach=h.site.key==='t1'&&h.floor===0&&Math.abs(x)<1.45&&z>h.z&&
  t1Flights.find(f=>f.from===0&&f.dx===(x<0?-1:1)&&h.z<f.z&&z>=f.z)
 const entry=approach||!h.hall.show&&(h.site.key==='t1'?t1Routes:t2Routes).find(f=>f.from===h.floor&&(f.dx?
  Math.abs(z-f.z)<.8&&(x-h.x)*f.dx>0&&(f.x-x)*f.dx<=.65&&(f.x-h.x)*f.dx>0:
  Math.abs(x-f.x)<.8&&
  (z-h.z)*f.dz>0&&(f.z-z)*f.dz<=.65&&(f.z-h.z)*f.dz>0))
 if(entry){
  h.stair={...entry,time:0}
  return rideEscalator(h,dt,gas)
 }
 if(h.hall.free(x,h.z))h.x=x
 if(h.hall.free(h.x,z))h.z=z
 speed=dt?Math.hypot(h.x-prevX,h.z-prevZ)/dt:0
 h.hall.person(new V(h.x,h.y,h.z),heading+pad.angle,speed,'walk',dt,!h.immersive,walkPose())
 if(h.immersive){
  cam.position.set(h.x,1.62,h.z)
  cam.lookAt(h.x+cos(heading),1.62+Math.tan(pitch),h.z+sin(heading))
  return
 }
 let dist=3.2
 while(dist>1&&!h.hall.free(h.x-dist*cos(heading),h.z-dist*sin(heading)))dist-=.2
 cam.position.set(h.x-dist*cos(heading),h.y+2.04-pitch*.9,h.z-dist*sin(heading))
 cam.lookAt(h.x+cos(heading),h.y+1.07+pitch,h.z+sin(heading))
}
function hallHud(){
 const {site,floor,hall,x,z}=indoor
 for(const b of [$('pan'),$('ride'),$('r'),$('tour'),$('mode'),taxiButton])b.hidden=true
 if(hall.updateRail)return railHud(indoor)
 if(inGallery())return museumHud()
 if(hall.show){
  $('place').textContent=(hall.rooms?'':site.label+' · ')+hall.title
  $('lap').textContent=hall.rooms?'INDOOR':'MEDIA ART'
  $('goal').textContent=hall.hint??'중앙 샹들리에 · 안쪽 공연 무대'
  $('help').textContent='W/S 걷기　 A/D 회전　 드래그 둘러보기　 F 시점 전환　 '+(hall.rooms?'G 다음 공간　 ':'')+'E 나가기'
  $('speed').textContent=Math.round(speed*3.6)
  $('time').textContent='전시실'
  $('msg').textContent=paused?'일시정지 · P':''
  $('w').textContent='걷기';$('s').textContent='뒤로'
  insideButton.textContent='밖으로 E'
  liftButton.textContent=indoor.immersive?'3인칭 F':'1인칭 관람 F'
  if(hall.rooms){downButton.hidden=false;downButton.textContent=hall.next().label+' G'}
  return
 }
 $('place').textContent='제'+site.key[1]+'여객터미널 · '+(floor===3?'3F 출발':floor===2?'2F 편의시설':floor===0?'B1 교통센터':'1F 도착')
 $('lap').textContent='PUBLIC HALL'
 const facility=hall.amenities?.find(p=>Math.abs(x-p.x)<p.width/2+1&&Math.abs(z-p.z)<4.5)
 const nearby=hall.locations?.find(p=>Math.hypot(x-p.x,z-p.z)<4)
 $('goal').textContent=facility?facility.name:hall.locations?(nearby?.name??(hall.plan.furnish?'체크인 카운터':Math.hypot(x+10,z-18)<5?'중앙 안내데스크':Math.hypot(x,z-27)<4?'로봇 만남존':'체크인 카운터')):floor===0?'공항철도 · 터미널 연결 통로':floor===2?(site.key==='t1'?'은행 · 우편취급국':'정부종합행정센터'):Math.abs(x)<10?'중앙 안내데스크':floor===3?'체크인 카운터':'입국장 · 만남의 장소'
 $('help').textContent='W/S 걷기　 A/D 회전　 녹색선 에스컬레이터 · 노란선 계단　 F/G 엘리베이터'
 $('speed').textContent=Math.round(speed*3.6)
 if(indoor.watching){
  $('goal').textContent=indoor.watching==='tour'?tourStops()[indoor.art]:indoor.watching==='tower'?'밀레니엄홀 · 미디어 타워':hall.event.name
  $('help').textContent='Q 관람 종료 · 이동하면 원래 위치에서 걷기'
 }
 $('time').textContent='일반구역'
 $('msg').textContent=paused?'일시정지 · P':''
 $('w').textContent='걷기';$('s').textContent='뒤로'
 insideButton.textContent='밖으로 E'
 downButton.hidden=liftButton.hidden=!!indoor.stair
 downButton.textContent=floor===2?'1F 도착장 G':'2F 편의시설 G'
 if(indoor.stair&&!paused)$('msg').textContent=(indoor.stair.manual?'계단 · 앞뒤로 걷기 · ':'에스컬레이터 · ')+floorName(indoor.stair.to)+' 이동 중'
 liftButton.textContent=atBasementLift(indoor)?'B1 공항철도 F':floor===3||floor===0?'1F 도착장 F':'3F 출발장 F'

}
if(railStart>=0)enterRail(railStart,true)
if(start===bmwLabel&&query.has('inside'))enterShowroom()
if(start===bmwLabel&&exhibits.some(e=>e.key===query.get('test')))testDrive(query.get('test'))
for(const site of publicSites){
 if(start===site.label&&query.has('inside'))enterPublicHall(site,Number(query.get('floor')||1))
}
if(start===library.label&&query.has('inside'))enterLibrary(query.get('floor')==='2'?2:1)
if(query.has('memorial')&&query.has('inside'))enterMuseum()
if(query.get('jin')==='museum'&&query.has('inside'))enterHistory([2,3].includes(+query.get('floor'))?+query.get('floor'):1)
if(requestedSite&&sites.indexOf(requestedSite)>=2&&query.has('inside'))enterShow(requestedSite,query.get('inside'))
if(requestedSite?.key.startsWith('t')&&query.has('inside'))enterHall(requestedSite,query.get('floor')==='b1'?0:query.get('floor')==='2'?2:query.has('arrival')?1:3)

if(indoor?.site.key==='t1'&&indoor.floor&&query.has('art')){
 indoor.watching='tour'
 indoor.art=Math.max(0,['light','led','heritage','benches'].indexOf(query.get('art')))
}
if(indoor?.site.key==='t2'&&indoor.floor&&query.has('art')){
 indoor.watching='tour'
 indoor.art=Math.max(0,['hello','mobile','wall'].indexOf(query.get('art')))
}
if(indoor?.site.key==='t1'&&indoor.floor&&query.has('tower'))indoor.watching='tower'
if(indoor?.hall.doors&&query.has('escalator')){
 const f=(indoor.site.key==='t1'?t1Flights:t2Flights).find(f=>f.from===indoor.floor&&f.dir===(query.get('escalator')==='up'?1:-1))
 if(f){const dx=f.dx??0;indoor.x=f.x-dx*1.7;indoor.z=f.z-f.dz*3;heading=Math.atan2(f.dz,dx)}
}

const jinWalk=document.createElement('button')
jinWalk.id='jinWalk';jinWalk.hidden=true;jinWalk.textContent='여기서 걷기 E'
$('pan').after(jinWalk)
function offerFallsEntry(){
 if(indoor)return false
 if(panorama)return streetViews===railViews&&railViews[panorama]?.[5]==='경관폭포'
 const {x,y,z}=player.position
 if(!onFoot()||y>=.2||!nearFalls(x,z))return false
 const local=fallsLocal(x,z)
 if(local&&Math.abs(local[1]+12)<1.2&&local[0]>=-9.4&&local[0]<14)return false
 return distance(player.position,fallsEntrance)>8
}
function walkFromView(){
 if(offerFallsEntry()){
  if(mode==='car')parkCar(driver)
  driver.path=[];driver.target=null
  panorama=look=tilt=0;paused=false
  pad.reset()
  setFoot(fallsEntrance,fallsYaw)
  return
 }
 if(streetViews!==jinViews||!panorama||(panorama>=21&&panorama<30||panorama>=40))return
 const [x,,z,a]=jinViews[panorama]
 if(mode==='car')parkCar(driver)
 driver.path=[];driver.target=null
 setFoot({x,z},a+look);walkVelocity=0
 panorama=0;look=tilt=0;paused=false
}
jinWalk.onclick=walkFromView
function cycle(){
 if(zip.active)return
 if(waiting||mode==='ride')return
 if(accessMotion||$('pan').hidden)return
 panorama=(panorama+1)%streetViews.length
 speed=0;look=0;tilt=0;paused=false
}
$('pan').onclick=cycle
let seatTap
renderer.domElement.addEventListener('pointerup',e=>{
 if(!seatTap||Math.hypot(e.clientX-seatTap.x,e.clientY-seatTap.y)>6)return
 const x=e.clientX/innerWidth*2-1,y=1-e.clientY/innerHeight*2
 if(indoor?.aboard&&onFoot()&&!pad.air){
  const seat=indoor.hall.pickSeat(cam,indoor,x,y,live.occupied)
  if(seat)useSeat(seat)
  return
 }
 if(!busTrip)return
 const s=salon.pick(x,y,live.occupied)
 if(s){salon.sit(s);pad.reset();pitch=0}
})
renderer.domElement.onpointerdown=e=>{
 if(meal||stayStep>=0)return
 seatTap=(busTrip||indoor?.aboard)&&{x:e.clientX,y:e.clientY}
 if(inCarView()||panorama||mode!=='car'){dragX=e.clientX;dragY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)}}
renderer.domElement.onpointermove=e=>{
 if(zip.active)return
 if(dragX===null||paused||accessMotion)return
 const dx=(dragX-e.clientX)*.006,dy=(e.clientY-dragY)*.005
 if(inCarView()){
  carYaw=wrap(carYaw+dx);carPitch=T.MathUtils.clamp(carPitch+dy,-1.05,1.05)
 }else if(panorama){look+=dx;tilt=T.MathUtils.clamp(tilt+dy,-.76,1.5)}
 else{
  if(busTrip)salon.state.yaw+=dx
  else if(mode==='walk')heading+=dx
  else look=T.MathUtils.clamp(look+dx,-2.6,2.6)
  pitch=T.MathUtils.clamp(pitch+dy,-1.25,1.25)
 }
 dragX=e.clientX;dragY=e.clientY
}
renderer.domElement.onlostpointercapture=()=>dragX=null
const shoreButton=document.createElement('button')
shoreButton.hidden=true;shoreButton.id='shoreAction'
$('actions').append(shoreButton)
function shoreAction(){
 if(seatOrigin||mode!=='walk'||indoor||waiting||panorama||accessMotion||pad.air)return
 const q=shorePoint(player.position.x,player.position.z)
 if(q?.b>=14)return sitting?'일어나기':'바다 보며 앉기'
}
function restOnShore(){
 if(paused||!$('atlas').hidden||!shoreAction())return
 const {d,b}=shorePoint(player.position.x,player.position.z)
 walkVelocity=speed=0;portrait=false
 if(sitting){setFoot(shoreAt(d,b),heading+PI);return}
 const p=shoreAt(d,b)
 setFoot(p,p.yaw-PI/2);sitting=true
}
shoreButton.onclick=restOnShore
function recreationButton(id,label,fn){
 const b=document.createElement('button')
 b.id=id;b.hidden=true;b.textContent=label;b.onclick=fn
 $('actions').append(b)
 return b
}
function joinPitch(i){
 pad.reset();portrait=false
 setFoot(pitchPoint(i,-1.38,0),pitches[i].angle-stadium.r)
}
function shoot(kind){
 if(!fieldHud?.near||!onFoot()||indoor||pad.air)return
 if(pad.gesture)pad.reset()
 if(!live.kick(fieldHud.i,kind))announce('서버 연결 후 공을 찰 수 있습니다')
}
const passButton=recreationButton('passBall','패스 E',()=>shoot('pass'))
const shotButton=recreationButton('shootBall','슛 F',()=>shoot('shoot'))
const fieldButtons=pitches.map((p,i)=>recreationButton('field'+i,p.name+' 입장',()=>joinPitch(i)))
function nearTent(){
 if(mode!=='walk'||indoor||panorama||paused||waiting||accessMotion||!$('atlas').hidden)return
 return tentAt(player.position)
}
function useTent(){
 const t=nearTent()
 if(!t||chair||(!t.inside&&!t.entry))return
 pad.reset();portrait=false
 setFoot(t.at(0,t.inside?-4.65:-1.18),t.yaw+(t.inside?PI:0))
 pitch=t.inside?0:.27
}
function sitInCamp(){
 const t=nearTent()
 if(!t)return
 if(chair){setFoot(t.at(0,-4.65),t.yaw);return}
 if(t.inside||t.chair.d>2.3)return
 const free=t.chairs.find(c=>c.d<=2.3&&!live.occupied(c.p))
 if(!free){announce('이미 사용 중인 의자입니다');return}
 pad.reset();portrait=false
 setFoot(free.p,t.yaw+PI)
 chair=t;sitting=true
}
const tentButton=recreationButton('useTent','텐트 들어가기 E',useTent)
const chairButton=recreationButton('campChair','의자에 앉기 F',sitInCamp)
function isYard(){return indoor?.site===historySite&&indoor.floor===3}
function canLeave(){return indoor?.hall.show||atDoor(indoor,isYard())}
function toggleMap(){
 if(zip.active)return
 pad.reset()
 if(passenger)return
 if(busTrip)return
 if(!indoor)return map.toggle()
 document.body.classList.toggle('map-large')
}
$('map').onclick=$('openMap').onclick=toggleMap
function seatNearby(){
 if(!onFoot()||pad.air||platformWalk&&!indoor||nearTent()?.inside)return
 return closestSeat(indoor,indoor??player.position,live.occupied)
}
function useSeat(selected){
 if(seatOrigin){
  const p=seatOrigin
  if(indoor){indoor.x=p.x;indoor.z=p.z;heading=p.yaw;if(indoor.aboard){indoor.cabinSeat=null;indoor.windowView=false}}
  else setFoot(p,p.yaw)
  sitting=false;seatOrigin=null
  return
 }
 const s=selected??seatNearby()
 if(!s)return
 const {x,z}=indoor??player.position
 const origin={x,z,yaw:heading}
 pad.reset();portrait=false;speed=0
 if(indoor){indoor.x=s.x;indoor.z=s.z;heading=s.yaw;pitch=0;if(indoor.aboard)indoor.cabinSeat=s}
 else{setFoot(s,s.yaw);player.position.y+=s.height}
 seatOrigin=origin;sitting=true
}
const seatButton=recreationButton('seat','의자에 앉기 X',()=>useSeat())
function onFoot(){
 return !zip.active&&mode==='walk'&&!panorama&&!waiting&&!accessMotion&&!sitting&&!paused&&!indoor?.reading&&!indoor?.zoom&&!indoor?.stair&&$('atlas').hidden
}
let showArrivals=false
let carryBag=false
const luggageButton=recreationButton('luggage','캐리어 챙기기',()=>{
 carryBag=!carryBag
 luggageButton.textContent=carryBag?'캐리어 ✓':'캐리어 챙기기'
 luggageButton.setAttribute('aria-pressed',String(carryBag))
 if(carryBag)announce('소형 캐리어 선택 · 실제 반입은 노선별 기준 확인')
})
const timetableButton=recreationButton('busTimes','도착 정보',()=>{showArrivals=!showArrivals})
const busButtons=routes.map(route=>{
 const b=recreationButton('bus'+route.number,route.number+'번 타기',()=>boardBus(route))
 b.className='board-bus'
 return {route,b}
})
const bell=recreationButton('stopBus','하차벨 E',ringBell)
function canBoard(){
 return !indoor&&onFoot()&&!pad.air&&!pad.gesture
}
function boardBus(route){
 if(!canBoard())return
 const trip=buses.available(live.now()).find(t=>t.route===route)
 if(!trip)return announce('버스가 출발했습니다')
 salon??=busCabin()
 salon.reset(carryBag)
 trip.carry=carryBag
 carryBag=false
 luggageButton.textContent="캐리어 챙기기"
 luggageButton.setAttribute("aria-pressed","false")
 busTrip=trip
 mode='bus';platformWalk=taxiOverview=cameraReturn=null
 pad.reset();portrait=false;look=.48;pitch=trip.carry ? .65 : 0;walkVelocity=0
 heading=journeyAt(trip,live.now()).angle
}
const busSeat=recreationButton('busSeat','빈자리 앉기 X',toggleBusSeat)
function toggleBusSeat(){
 if(!busTrip)return
 salon.sit(salon.nearest(live.occupied))
 pad.reset();pitch=0
}
let bellAudio
function ringBell(){
 if(!busTrip||busTrip.request)return
 const {arrival,next}=journeyAt(busTrip,live.now())
 busTrip.request={arrival,next}
 bell.disabled=true
 if(window.AudioContext){
  bellAudio??=new AudioContext()
  const t=bellAudio.currentTime
  for(const [delay,hz] of [[0,880],[.16,659]]){
   const tone=bellAudio.createOscillator(),gain=bellAudio.createGain()
   tone.frequency.value=hz
   gain.gain.setValueAtTime(.08,t+delay)
   gain.gain.exponentialRampToValueAtTime(.0001,t+delay+.55)
   tone.connect(gain).connect(bellAudio.destination)
   tone.start(t+delay);tone.stop(t+delay+.56)
  }
 }
}
function exitBus(){
 const {route,request}=busTrip
 const p=busAt(route,request.next.start)
 busTrip=null;look=0;pad.reset();busSeat.hidden=true;pitch=0
 // Start at the rear door, leaving the stop pole clear.
 let out={x:p.x-3.2*sin(p.angle)-cos(p.angle),z:p.z+3.2*cos(p.angle)-sin(p.angle)}
 if(p.y-terrainHeight(p.x,p.z)>5){
  for(const platform of platforms){
   const [u,road]=local(platform.site,p.x,p.z)
   const bounds=platform.bounds(u)
   if(!bounds||Math.abs(bounds.a.v-road)>5)continue
   const v=bounds.a.v-6
   const point=world(platform.site,u,v)
   if(platform.floor(point.x,point.z)===undefined)continue
   platformWalk={platform};out=point;break
  }
 }else{
  for(const offset of [3.2,4.2,2.5,5.2,1.95]){
   const x=p.x-offset*sin(p.angle)-cos(p.angle),z=p.z+offset*cos(p.angle)-sin(p.angle)
   if(canWalk(x,z,p.y)&&!blockedByCar(x,z,floorAt(x,z))){out={x,z};break}
  }
 }
 setFoot(out,p.angle+PI/2)
 if(platformWalk)player.position.y=platformWalk.platform.floor(out.x,out.z)
 announce(request.next.name+' · 하차했습니다')
}
function moveBus(dt,now,gas){
 if(busTrip.request&&now>=busTrip.request.arrival){exitBus();return}
 const p=journeyAt(busTrip,now)
 busTrip.current=p
 heading+=wrap(p.angle-heading)*(1-Math.exp(-dt*6))
 if(salon.state.seat&&live.seatConflict(salon.state)){
  salon.sit();announce('다른 승객이 먼저 앉았습니다')
 }
 salon.step(dt,gas,Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft)),pad.angle)
 player.position.set(p.x,p.y,p.z)
 Object.assign(driver.pose,{x:p.x,z:p.z,yaw:p.angle})
}
function busHud(){
 const available=canBoard()?buses.available(live.now()):[]
 for(const {route,b} of busButtons)b.hidden=!available.some(t=>t.route===route)
 bell.hidden=!busTrip
 document.body.classList.toggle('bus-trip',!!busTrip)
 if(!busTrip)return false
 const {route,room,request}=busTrip,p=busTrip.current??journeyAt(busTrip,live.now())
 document.body.classList.toggle('onfoot',!salon.state.seat)
 busSeat.hidden=!salon.state.seat&&!salon.nearest(live.occupied)
 busSeat.textContent=salon.state.seat?'일어나기 X':'빈자리 앉기 X'
 $('place').textContent=route.number+'번 · 탑승 '+live.passengers(room)+'명'+(busTrip.carry?' · 캐리어':'')
 $('lap').textContent=p.stopped?'정차 중 · '+route.legs[p.i].name:'운행 중'
 $('goal').textContent='다음 정류장 · '+p.next.name
 $('msg').textContent=request?request.next.name+'에서 내립니다':noticeTime>0?notice:''
 $('help').textContent='W/S 통로 이동　 드래그 시선　 X 앉기·일어나기　 E 하차벨'
 bell.disabled=!!request
 bell.textContent=request?'하차 예약 완료':'하차벨 E'
 map.render()
 return true
}
let passenger=null,dashboard,firstPerson=query.has('cockpit'),carYaw=0,carPitch=0,requestedSeat=0
const inCarView=()=>!!passenger||mode==='car'&&firstPerson&&!panorama&&!indoor&&!accessMotion&&!taxiOverview
const carViewButton=recreationButton('carView','운전석 F',changeView)
const getOut=recreationButton('getOut','내리기 C',leaveCar)
const seatChoices=[1,2,3].map(i=>recreationButton('joinCar'+i,seatNames[i],()=>{
 const d=nearDriver()
 if(requestedSeat>performance.now()||!d||d.id!==seatChoices[i-1].driver||live.riders(d.id).some(p=>p.carSeat.seat===i))return
 requestedSeat=performance.now()+2200
 pad.reset()
 live.joinCar(d.id,i)
}))
function changeView(){
 if(mode!=='car'||panorama||indoor||accessMotion||paused)return
 firstPerson=!firstPerson;carYaw=carPitch=0;cameraReturn=taxiOverview=null
}
function nearDriver(){
 if(!onFoot()||indoor||pad.air||pad.gesture)return
 let best,range=5
 const pos=player.position
 for(const d of live.cars()){
  const gap=distance(pos,d)
  if(gap<range&&Math.abs(pos.y-d.y)<1&&Math.abs(d.speed)<=.35){
   best=d;range=gap
  }
 }
 return best
}
function leaveCar(){
 if(Math.abs(speed)>.35)return announce('정차 후 내릴 수 있습니다')
 live.leaveCar()
}
function carUpdate(assignment,error){
 if(error){
  requestedSeat=0
  return announce(error==='carMoving'?'정차 후 내릴 수 있습니다':'탑승할 수 없습니다 · 빈자리와 거리를 확인하세요')
 }
 if(assignment&&!passenger){
  requestedSeat=0
  if(mode!=='walk'||indoor||waiting||accessMotion||panorama){live.leaveCar();return}
  pad.reset();portrait=paused=sitting=false;seatOrigin=platformWalk=cameraReturn=chair=null
  passenger=assignment;mode='passenger';carPitch=0
  carYaw=assignment.seat===1?0:assignment.seat===2?.46:-.46
  followDriver(0,true)
 }else if(!assignment&&passenger){
  const {x,z,y}=player.position,seat=passenger.seat
  passenger=null
  const side=seat===2?-1:1
  const candidates=[side,-side].flatMap(s=>[2.6,3.6,4.6].map(d=>({x:x-s*d*sin(heading),z:z+s*d*cos(heading)})))
  const out=candidates.find(p=>canWalk(p.x,p.z,y)&&!blockedByCar(p.x,p.z,y))??candidates[0]
  setFoot(out,heading)
  if(y-terrainHeight(x,z)>5)for(const platform of platforms){
   const [u,v]=local(platform.site,x,z),b=platform.bounds(u)
   if(!b||Math.abs(v-b.a.v)>45)continue
   const p=world(platform.site,u,b.right-1)
   platformWalk={platform};setFoot(p,heading);player.position.y=9.16;break
  }
  announce('자동차에서 내렸습니다')
 }
}
function followDriver(dt,snap=false){
 const car=live.cars().find(p=>p.id===passenger.driver)
 if(!car)return
 const k=snap||player.position.distanceTo(car)>24?1:1-Math.exp(-dt*16)
 player.position.lerp(car,k)
 heading+=wrap(car.yaw-heading)*k
 alignVehicle(player,heading)
 speed=car.speed
 driver.pose={x:player.position.x,z:player.position.z,yaw:heading,wheel:car.wheel||0}
}
function carHud(){
 document.body.classList.toggle('passenger',!!passenger)
 document.body.classList.toggle('driver-view',!!inCarView()&&!passenger)
 carViewButton.hidden=mode!=='car'||!!indoor||!!panorama||!!accessMotion
 carViewButton.textContent=firstPerson?'외부 시점 F':'운전석 F'
 getOut.hidden=!passenger
 const d=nearDriver()
 const taken=d?live.riders(d.id):[]
 seatChoices.forEach((b,i)=>{
  b.driver=d?.id
  b.hidden=!d||taken.some(p=>p.carSeat.seat===i+1)
  b.disabled=requestedSeat>performance.now()
 })
 if(!passenger)return false
 document.body.classList.remove('onfoot')
 $('place').textContent=seatNames[passenger.seat]+' · '+Math.round(Math.abs(speed)*3.6)+' km/h'
 $('lap').textContent='운전자 #'+passenger.driver
 $('goal').textContent='탑승 '+(2+live.riders(passenger.driver).length)+' / 4명'
 $('help').textContent='드래그로 둘러보기　 정차 후 C 하차'
 $('msg').textContent=noticeTime>0?notice:''
 getOut.disabled=Math.abs(speed)>.35
 getOut.textContent=getOut.disabled?'주행 중 · 정차 후 하차':'내리기 C'
 map.render()
 return true
}
function updateCockpit(dt){
 dashboard??=cockpit()
 const seats=[0,...live.riders(passenger?.driver??live.myId()).map(p=>p.carSeat.seat)]
 dashboard.sport=trackDay.active?{...trackDay.dash(speed)}:undefined
 dashboard.view(cam,player.position,player.quaternion,passenger?.seat??0,seats,speed,driver.pose?.wheel??0,passenger?'영종도':driver.e.name,carYaw,carPitch,dt)
}
function recover(){
 const goal=mode==='car'?driver.target:null
 jump(net.nearest(player.position.x,player.position.z),mode==='car')
 if(goal)navigate(goal)
}
function key(k,b){
 if(excursion.input(k,b))return
 if(stayStep>=0){
  if(b&&k==='escape')changeStay(-1)
  else if(b&&k==='e')nextStay()
  return
 }
 if(meal){
  if(b&&k==='escape')endDining()
  if(b&&isCafe(meal)){
   if(k==='1')taste('coffee')
   if(k==='2')taste('bread')
  }else if(b&&k==='e'&&mealTime>=4.5)mealTime=0
  return
 }
 if(b&&k==='e'&&mode==='car'&&parkingLot.pay())return
 if(b&&k==='e'&&pierStage==='enter'){pierAction();return}
 if(b&&k==='e'&&nearDining()&&pierStage!=='entering'){startDining();return}
 if(b&&zip.active){
  if(k==='e')zip.start()
  if(k==='escape')leaveZip(false)
  if(k==='v')zip.toggle()
  if(zip.steers){
   if(k==='c')zip.select()
   else if(/^[1-4]$/.test(k))zip.select(k-1)
   else keys[k]=true
  }
  return
 }
 if(b&&k==='e'&&zipNearby()){boardZip();return}
 if(passenger&&b){if(k==='c')leaveCar();return}
 if(mode==='car'&&k==='f'&&b&&$('atlas').hidden){changeView();return}
 if(busTrip&&b){
  if(k==='e')ringBell()
  if(k==='x')toggleBusSeat()
  if(!['w','s','arrowup','arrowdown','a','d','arrowleft','arrowright'].includes(k))return
 }
 if(k==='w'||k==='arrowup'){
  if(!b)fastWalk=false
  else if(!keys[k]&&mode==='walk'){
   const now=performance.now()
   fastWalk=now-lastTap<340;lastTap=now
  }
 }
 if(accessMotion&&b)return
 if(b&&!keys[k]){
  if(k==='m'||k==='escape'&&(!$('atlas').hidden||document.body.classList.contains('map-large')))toggleMap()
  else if(k==='x'&&!seatButton.hidden)useSeat()
  else if(indoor?.cabinSeat&&(k==='e'||k==='f'))railKey(k)
  else if(seatOrigin&&['f','g','e','escape','t','c'].includes(k))useSeat()
  else if(!$('atlas').hidden)return
  else if(indoor?.hall.updateRail&&['e','f','g','escape'].includes(k))railKey(k)
  else if(k==='t'&&byRail()>=0)enterRail(byRail())
  else if(k===' '&&mode==='walk')pad.jump()
  else if(onFoot()&&(!inGallery()||k==='2')&&['1','2','3'].includes(k))pad.act(['','wave','sit','dance'][k])
  else if(k==='e'&&fieldHud?.near&&!indoor)shoot('pass')
  else if(k==='f'&&fieldHud?.near&&!indoor)shoot('shoot')
  else if((k==='f'||k==='e'&&chair)&&!chairButton.hidden)sitInCamp()
  else if(k==='e'&&!tentButton.hidden)useTent()
  else if(k==='e'&&shoreAction())restOnShore()
  else if(k==='e'&&!jinWalk.hidden&&!nearHistory())walkFromView()
  else if(inGallery()&&k==='escape'&&(indoor.reading||indoor.zoom))inspectExhibit()
  else if(indoor?.watching==='tour'&&k==='n')nextArt.click()
  else if((indoor?.watching==='tower'||indoor?.watching==='tour')&&(k==='q'||k==='escape'))towerButton.click()
  else if(indoor?.hall.event&&(k==='q'||indoor.watching&&k==='escape'))watchCulture()
  else if(inGallery()&&k==='q')inspectExhibit()
  else if(indoor?.hall.doors&&!indoor.hall.show&&k==='g')terminalLift()
  else if(inGallery()&&k==='g')climb(-1)
  else if(indoor?.hall.rooms&&k==='g')nextRoom()
  else if(k==='e'&&(indoor||nearbyShow()||nearbyTerminal()||nearMuseum()||nearHistory()||nearLibrary()||nearShowroom()||publicEntry()))toggleHall()
  else if(indoor&&k==='escape')toggleHall()
  else if(indoor&&k==='f')liftButton.click()
  else if(k==='c'&&indoor?.site===showroom)testDrive()
  else if(k==='r'&&trackDay.active){
   const p=net.nearest(player.position.x,player.position.z,e=>e.name===trackName),q=point(p)
   onTrack(q.x,q.z);trackDay.recover()
  }
  else if(indoor&&['c','r','v'].includes(k))return
  else if(k==='v'&&mode!=='ride')cycle()
  else if(k==='e'&&(waiting||mode==='ride'||station()||passingBike()))interact()
  else if(k==='b'&&mode==='walk'&&!indoor&&!panorama&&!paused)portrait=!portrait
  else if(k==='c')switchMode()
  else if(panorama&&driver.e.crossing===skyBridge&&['w','s','arrowup','arrowdown'].includes(k)){
   const selected=skyBridge.views[panorama]
   if(selected===skyBridge.skyViews.toll||selected===skyBridge.skyViews.road)jump(skyRoadAt(selected),true)
   else if(!skyBridge.pathView(selected))panorama=0
  }
  else if(panorama&&['w','arrowup'].includes(k)&&driver.e.crossing===yjBridge&&panorama>=3)jump(deckStart(yjBridge.views[panorama]),true)
  else if(panorama&&['w','s','arrowup','arrowdown','escape'].includes(k))panorama=0
  else if(k==='p'&&!panorama&&!waiting&&mode!=='ride')paused=!paused
  else if(k==='r'&&!platformWalk&&mode!=='ride')recover()

 }
 keys[k]=b
}
const keyName=e=>/^Key[BWASDECFGQVMRP]$/.test(e.code)?e.code[3].toLowerCase():e.key.toLowerCase()
onkeydown=e=>{
 if($('sunAlbum').open)return
 if(e.key.startsWith('Arrow')||e.code==='Space')e.preventDefault()
 if(!e.repeat)key(keyName(e),true)
}
onkeyup=e=>key(keyName(e),false)
onblur=$('journal').onfocusin=()=>{pad.reset();fastWalk=false;lastTap=-Infinity;for(let k in keys)keys[k]=false}
for(const k of 'wasdr'){
 $(k).onpointerdown=e=>{e.target.setPointerCapture(e.pointerId);key(k,true)}
 $(k).onlostpointercapture=()=>key(k,false)
}
function branch(e,ambient=false){
 const options=e.b.links.filter(q=>q!==e.reverse&&!q.wrong&&(!ambient||!terminalEdges.has(q)))
 if(!options.length)return e.reverse
 const delta=q=>wrap(q.angle-e.angle)
 const score=q=>Math.abs(delta(q))+(q.name!==e.name?.36:0)+(q.type==='service'?.55:0)
 return options.sort((a,b)=>score(a)-score(b))[0]
}
function replan(path){
 driver.path=path||[]
 if(path)return
 driver.target=null
 announce('이어지는 길이 없어 안내를 종료했습니다')
}
function move(obj,meters){
 obj.s+=meters
 const reversed=obj.s<0
 while(obj.s<0){
  obj.e=branch(obj.e.reverse).reverse
  obj.s+=obj.e.length
 }
 if(reversed&&obj.target)replan(net.route(obj,obj.target))
 while(true){
  if(obj.target&&!obj.path.length&&obj.s>=obj.target.s){
   if(obj===driver&&obj.target.label==='거잠포선착장')pierStage='arrived'
   if(obj===driver&&obj.target.breakfast)pierStage='breakfastArrived'
   obj.s=obj.target.s;announce(obj.target.label+' 도착');obj.target=null;speed=0;break
  }
  if(obj.s<obj.e.length)break
  obj.s-=obj.e.length
  obj.e=obj.path?.shift()??branch(obj.e,obj!==driver)
 }
}
const frontWheels=player.children.filter(m=>m.geometry?.type==='CylinderGeometry'&&m.position.z<0)
function obstacles(){
 const fixed=lotCars.filter(t=>t.o.visible&&t.o.parent.visible&&t.position.distanceToSquared(player.position)<600**2).map(t=>t.body)
 if(mode==='walk'&&parkedRoad)fixed.push(carBody(parkedCar))
 if(parkingLot.contains(player.position))fixed.push(...parkingLot.obstacles())
 if(airportGate.near(player.position))fixed.push(...airportGate.islands)
 if(tollNear(player.position.x,player.position.z))fixed.push(...tollBodies)
 for(const p of live.cars())fixed.push(body(p,p.yaw))
 for(const p of buses.positions){
  if(Math.abs(p.x-player.position.x)<600&&Math.abs(p.z-player.position.z)<600)
   fixed.push(body(p,p.angle,busLength,2.65))
 }
 return fixed
}
function driveSafely(dt,gas=0){
 const others=obstacles()
 for(const t of traffic)if(t.e&&t.o.visible)others.push(carBody(t.o))
 const guided=driver.target&&!driver.pose
 if(guided){
  speed=guide.limit(speed,carBody(player),others,dt)
 }else{
 const current=carBody(player),resolved=separate(current,others)
 if(resolved.x!==current.x||resolved.z!==current.z){
  const yaw=-player.rotation.y-PI/2
  const road=projectRoad(resolved.x,resolved.z,yaw,current.y)
  if(road&&!blocks(current,body({x:road.x,y:road.level,z:road.z},yaw),others)){
   player.position.set(road.x,road.level,road.z)
   driver.pose={x:road.x,z:road.z,yaw,level:road.level,road,wheel:0}
   speed=0
  }
 }
 }
 const fromX=player.position.x
 if(driver.e.crossing===skyBridge)speed=Math.min(speed,60/3.6)
 speed=airportGate.limit(player.position,speed,dt,announce)
 if(parkingLot.contains(player.position))speed=T.MathUtils.clamp(speed,-3,4)
 speed=tollControl.limit(player.position,speed,dt)
 // Limit motion between tests so a fast car cannot cross a narrow obstacle.
 const steps=Math.max(1,Math.ceil(Math.abs(speed)*dt/.32))
 for(let i=0;i<steps;i++){
  const before=carBody(player),rotation=player.rotation.clone()
  const {e,s,target,pose,path}=driver,size=path.length
  const pending=e.length-driver.s<.5&&size?path.slice():null
  const prior=pose&&{...pose}
  steerPlayer(dt/steps)
  if(!(guided&&guide.passing)&&blocks(before,carBody(player),others)){
   if(path.length<size&&pending)path.splice(0,path.length,...pending)
   Object.assign(driver,{e,s,target,pose:prior,path})
   player.position.set(before.x,before.y,before.z);player.rotation.copy(rotation)
   speed=0
   break
  }
  travel+=Math.abs(speed)*dt/steps
 }
 skyGate.cross(driver.e,fromX,player.position.x,announce)
 if(guided&&driver.target&&guide.step(dt,speed,gas,others,player.position.y))announce('막힌 길을 비켜 갑니다')
}
const advanceTraffic=trafficFlow({cars:traffic,net,player,driver,terminalEdges,move,obstacles,rand,state:()=>({mode,clock})})
function steerPlayer(dt){
 const input=pad.steer||(Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft)))
 if(input&&!panorama&&!driver.pose){
  const {x,z}=player.position
  driver.pose={x,z,level:player.position.y,yaw:-player.rotation.y-PI/2,wheel:0}
  if(driver.target)announce('직접 운전 중 · 핸들을 놓으면 안내를 이어갑니다')
 }
 const pose=driver.pose
 if(pose){
  speed=drive(pose,trackDay.active?projectTrack:projectRoad,speed,input,dt)
  if(pose.road){
   const {e,s}=pose.road
   const reverse=!e.one&&cos(e.angle-pose.yaw)<0
   driver.e=reverse?e.reverse:e
   driver.s=reverse?e.length-s:s
   const passed=driver.path.indexOf(driver.e)
   if(passed>=0)driver.path.splice(0,passed+1)
  }
  player.position.set(pose.x,pose.level||0,pose.z)
  alignVehicle(player,pose.yaw,driver.e)
  const path=driver.target&&!trackDay.active?guide.resume(dt,input,speed,pose,pose):null
  if(path!==null){
   replan(path)
   if(path)driver.pose=null
  }
 }else{
  move(driver,speed*dt)
  const {angle}=driver.e,side=driver.target?guide.offset:0
  place(player,driver,-sin(angle)*side,cos(angle)*side)
 }
 for(const wheel of frontWheels)wheel.rotation.y=-(pose?.wheel||0)
}
// The route ends on the road. Pull into a marked bay, then use the normal door animation.
function parkAtPier(){
 vehiclePath([
  [-6653,7471],[-6647,7468.8],[-6644,7473],[-6647,7479],[-6653,7485],[-6655,7489],[-6655,7492.6]
 ],6,'parked')
}
function breakfastRoad(){
 const road=net.nearest(-7281,6537,e=>e.name==='마시란로')
 return {...road,label:'마시안 해물칼국수',breakfast:true}
}
function leavePierBay(destination){
 vehiclePath([[-6655,7488],[-6656,7484],[-6660,7482]],3,'pullout',true,()=>{
  vehiclePath([[-6656,7483],[-6646,7476],[-6645,7469],[-6650,7466],[-6649.14,7464.51]],4,'road',false,()=>{
   const road=net.nearest(-6644,7470,e=>e.name==='잠진도길')
   if(cos(road.e.angle)<0&&!road.e.one){road.s=road.e.length-road.s;road.e=road.e.reverse}
   jump(road,true)
   if(navigate(destination))announce('마시안 해물칼국수 · W 또는 가속 버튼으로 출발')
  })
 })
}
function parkAtBreakfast(){
 vehiclePath([[-7269,6531],[-7271,6531],[-7275,6534],[-7281,6537]],5,'breakfastParked')
}
function vehiclePath(points,duration,next,reverse=false,finish){
 const path=new T.CatmullRomCurve3([player.position.clone(),...points.map(([x,z])=>new T.Vector3(x,0,z))])
 let elapsed=0
 pierStage='parking'
 speed=0;firstPerson=false;player.visible=true
 accessMotion={reset(){},step(dt){
  elapsed=Math.min(duration,elapsed+dt)
  const u=T.MathUtils.smoothstep(elapsed,0,duration),v=path.getTangentAt(u)
  player.position.copy(path.getPointAt(u))
  heading=Math.atan2(v.z,v.x)+(reverse?PI:0)
  alignVehicle(player,heading,driver.e)
  const {x,z}=player.position
  cam.position.set(x+(next==='breakfastParked'?5:-6.5),10.6,z-4.5)
  cam.lookAt(x,.45,z)
  if(elapsed===duration){
   accessMotion=null;pierStage=next
   if(finish){finish();return}
   driver.pose={x,z,yaw:heading,level:0,wheel:0}
   cameraReturn={position:cam.position.clone(),rotation:cam.quaternion.clone(),time:0}
  }
 }}
}
const pierWalk=[[-6643,7501],[-6640,7515],[-6606,7588]]
const returnWalk=[[-6640,7515],[-6643,7501],[-6650.5,7497],[-6650.5,7494],[-6651.8,7492.8]]
const diningWalk=[[-7285,6529.5],[-7290.95,6531.4]]
function returnStart(){
 arriveAtPier()
 parkAtPier()
 accessMotion.step(6)
 switchMode()
 accessMotion.step(5,animatePerson)
 setFoot({x:-6606,z:7588},.41)
 beginSunrise()
 advanceSun(36)
}
if(query.has('breakfast'))returnStart()
function beginSunrise(){
 pierStage='watching'
 climate.select('day','clear')
 advanceSun.sunrise()
 heading=.41;pitch=.04;walkVelocity=speed=0
 announce('매도랑 너머 새해 첫 해')
}
function pierAction(){
 if(accessMotion||paused||panorama||!$('atlas').hidden)return
 if(pierStage==='arrived')parkAtPier()
 else if(pierStage==='parked')switchMode()
 else if(pierStage==='walk'){pierIndex=0;pierStage='walking';pad.reset()}
 else if(pierStage==='walking')pierStage=''
 else if(pierStage==='view')beginSunrise()
 else if(pierStage==='watching'){pierIndex=0;pierStage='returning';pad.reset()}
 else if(pierStage==='returning'||pierStage==='entering')pierStage=''
 else if(pierStage==='board')beginTransfer(true,breakfastRoad())
 else if(pierStage==='breakfastArrived')parkAtBreakfast()
 else if(pierStage==='breakfastParked')switchMode()
 else if(pierStage==='enter'){pierIndex=0;pierStage='entering';pad.reset()}
}
$('pierAction').onclick=pierAction
function explore(dt,gas){
 if(panorama||accessMotion)return
 const turn=Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft))
 const p=player.position
 if(sitting){
  if(!gas&&!turn)return
  if(chair){sitInCamp();return}
  sitting=false
 }
 if(waiting){
  if(!ticket||live.now()<ticket.depart)return
  waiting=false;mode='ride';portrait=false;look=pitch=0
  announce('자동 운행 시작 · A/D 또는 드래그로 둘러보기')
 }
 if(mode==='walk'){
  const route=pierStage==='walking'?pierWalk:pierStage==='returning'?returnWalk:pierStage==='entering'?diningWalk:null
  if(route){
   if(turn||gas||pad.angle) pierStage=''
   else{
    const [tx,tz]=route[pierIndex]
    const delta=wrap(Math.atan2(tz-p.z,tx-p.x)-heading)
    heading+=T.MathUtils.clamp(delta,-dt*3,dt*3)
    gas=Math.abs(delta)<.7?1:0
    if(Math.hypot(tx-p.x,tz-p.z)<.42&&++pierIndex===route.length){
     gas=0;walkVelocity=0
     if(route===returnWalk){pierStage='board';heading=PI}
     else if(route===diningWalk){pierStage='';heading=2.83;startDining();return}
     else{pierStage='view';heading=.41}
    }
   }
  }
  heading+=turn*dt*1.85
  walkVelocity=T.MathUtils.damp(walkVelocity,gas*((keys.shift||fastWalk||pad.power>.78)?5.45:1.82),gas?10:18,dt)
  if(Math.abs(walkVelocity)<.012)walkVelocity=0
  const shore=!platformWalk&&!onBreakwater(p.x,p.z)&&shorePoint(p.x,p.z)
  const jumping=pad.air>0&&shore&&shore.b>8&&shore.b<16
  if(jumping)pad.air*=1+.72*T.MathUtils.smoothstep(shore.b,8,10)*(1-T.MathUtils.smoothstep(shore.b,13,16))
  const stride=jumping&&gas?Math.sign(gas)*Math.max(Math.abs(walkVelocity),4.45*Math.abs(gas)):walkVelocity
  const step=stride*dt*(tentAt(p)?.inside ? .37 : 1)
  const x=p.x+step*cos(heading+pad.angle),z=p.z+step*sin(heading+pad.angle)
  const before=p.clone()
  if(platformWalk){
   const h=platformWalk.platform.floor(x,z)
   if(h!==undefined&&!blockedByCar(x,z,h))p.set(x,h,z)
  }else{
  const next=shore&&shore.b>8&&!onBreakwater(x,z)&&shorePoint(x,z)
  if(next&&next.b>11.16&&(step||shore.b<12.04&&shore.b>11.16)){
   // Keep tangential movement along the wall. Only clear the cap at jump height.
   let b=Math.min(next.b,16.25)
   if(p.y+pad.air<wallHeight&&b<12.04)b=shore.b<11.6?11.16:12.04
   const edge=b===next.b?{x,z}:shoreAt(next.d,b)
   if(!blockedByCar(edge.x,edge.z,p.y))p.set(edge.x,0,edge.z)
  }else{
   if(step&&canWalk(x,p.z,p.y)&&!blockedByCar(x,p.z,p.y))p.x=x
   if(step&&canWalk(p.x,z,p.y)&&!blockedByCar(p.x,z,p.y))p.z=z
  }
  p.y=floorAt(p.x,p.z,p.y)
  }
  speed=dt?p.distanceTo(before)/dt:0
  if(step&&!platformWalk){
   const station=walkInStation(before,p)
   if(station>=0){enterRail(station);return}
  }
  if(step&&approachingDoor(p,before)){
   enterHistory();return
  }
  if(step&&nearShowroom()){
   const {u,v}=bmwDoor(),was=bmwDoor(before)
   if(Math.abs(u)<4&&v>-3.4&&v>was.v){enterShowroom();return}
  }
  if(step&&nearLibrary()){
   const {u,v}=libraryDoor()
   if(Math.abs(u)<2.6&&v<21.4&&v>19){enterLibrary();return}
  }
  if(step&&nearMuseum()){
   const dx=p.x-museum.x,dz=p.z-museum.z
   const u=dx*cos(museum.r)-dz*sin(museum.r),v=dx*sin(museum.r)+dz*cos(museum.r)
   if(Math.abs(u)<3.4&&v>16.6&&v<24){enterMuseum();return}
  }


 }else{
  look=T.MathUtils.clamp(look+turn*dt*1.7,-2.6,2.6)
  const elapsed=live.now()-ticket.depart
  if(elapsed>=duration){interact();return}
  const motion=bikeMotion(ticket.depart,live.now(),live.motions())
  rideDistance=motion.distance;speed=motion.speed
  const ride=rideAt(rideDistance)
  p.set(ride.x,0,ride.z);heading=ride.yaw

 }
 Object.assign(driver.pose,{x:p.x,z:p.z,yaw:heading})
 travel+=speed*dt
}
const showTide=tideDisplay($('tide'))
let tide=tideAt(Date.now())
function tick(dt){
 parkingLot.update(player.position,-player.rotation.y-PI/2,speed,dt,mode==='car')
 advanceSun(dt)
 climate.light()
 clock+=dt;noticeTime-=dt
 const busTime=live.now()
 tide=tideAt(busTime)
 tideUniform.value=sea.position.y=tide.level
 shoreTime.value=clock
 if(mode==='walk'&&!indoor&&!accessMotion&&!passenger&&!busTrip&&!zip.active){
  const exit=retreat(player.position.x,player.position.z)
  if(exit){
   pad.reset()
   setFoot(exit,heading)
   announce('물이 차올라 해변으로 이동했습니다')
  }
 }
 const keyboard=Number(keys.w||keys.arrowup||false)-Number(keys.s||keys.arrowdown||false)
 if(seatOrigin&&!indoor?.reading&&(keyboard||pad.power||!indoor?.cabinSeat&&(keys.a||keys.d||keys.arrowleft||keys.arrowright)))useSeat()
 pad.step(dt,pad.power||keyboard)
 const gas=panorama?0:mode==='car'?(pad.throttle||keyboard):(pad.power||keyboard)
 if(accessMotion){
  accessMotion.step(dt,animatePerson)
  sky.position.copy(cam.position)
  return
 }
 if(indoor){lantern.visible=false;return walkHall(dt,gas)}
 if(gas||panorama||mode!=='walk')portrait=false
 if(zip.active){
  if(zip.step(dt,player.position,keys,pad))leaveZip(true)
  else{
   heading=zip.sample.yaw??PI/2;speed=zip.sample.speed
   Object.assign(driver.pose,{x:player.position.x,z:player.position.z,yaw:heading})
   travel+=speed*dt
  }
 }
 else if(passenger)followDriver(dt)
 else if(busTrip)moveBus(dt,busTime,gas)
 else if(mode!=='car')explore(dt,gas)
 else if(['arrived','parked','breakfastArrived','breakfastParked'].includes(pierStage)){
  speed=0
  if(keys.s||keys.arrowdown||pad.throttle<0){
   jump(pierStage.startsWith('breakfast')?breakfastRoad():places.find(p=>p.label==='거잠포선착장'),true)
  }
 }else{
 const braking=keys[' ']||pad.braking
 if(trackDay.active)speed=trackDay.speed(speed,gas,braking,dt)
 else{
 if(!braking)speed+=gas*(gas*speed<0?24:11)*dt
 speed=Math.sign(speed)*Math.max(0,Math.abs(speed)-(braking?30:gas?.4:3.6)*dt)
 speed=T.MathUtils.clamp(speed,-10,49)
 }
 driveSafely(dt,braking?0:gas)
 if(trackDay.active)trackDay.update(dt,speed,driver.pose,gas,player.position.x,player.position.z,announce)
 }
 if(accessMotion)return
 const {x,z}=player.position
 fieldHud=drawBalls(player.position,heading+pad.angle,live.matches(),live.now(),mode==='walk'&&!panorama)
 if(fieldHud?.dribble&&walkVelocity>.35&&onFoot()&&!pad.air&&clock-lastTouch>.34){
  live.kick(fieldHud.i,'touch');lastTouch=clock
 }
 const portDistance=Math.hypot(x-7200,z+200)
 port.visible=portDistance<1150
 port.userData.visit(clock,dt,portDistance)
 if(portDistance<330)excursion.effects(clock)
 const range=Math.hypot(x-5355,z-191)
 city.visible=range<1150
 coast.yongyu.visible=Math.hypot(x-yongyu.x,z-yongyu.z)<790
 coast.visible=x>450&&x<8200&&z> -1150&&z<2650
 const bmwDistance=Math.hypot(x+1270,z-3010)
 bmw.visible=bmwDistance<1150
 const parkDistance=Math.hypot(x+3384,z-5836)
 gravityPark.visible=parkDistance<1400
 const churchDistance=Math.hypot(x-5017,z-241)
 sanctuary.visible=churchDistance<1150
 fly(clock)
 updateOutdoorShow(x,z,clock,dt,climate.isNight||$('showMusic').getAttribute('aria-pressed')==='true')
 const gateway=gateways(scene,x,z)
 const western=westViews(x,z)
 const atDong=Math.hypot(x-yeongjongDong.x,z-yeongjongDong.z)<27&&Math.hypot(x-health.x,z-health.z)>15
 const shore=Math.hypot(x-dongOne.x,z-dongOne.z)<49?dongOne:atDong?yeongjongDong:southAt(x,z)||(Math.hypot(x-annex.x,z-annex.z)<48?annex:null)||(Math.hypot(x-yongyuCenter.x,z-yongyuCenter.z)<30?yongyuCenter:null)||waterfront.find(q=>Math.hypot(x-q.x,z-q.z)<(q===office||q===officeAnnex?48:155))
 const crossing=mode==='car'?driver.e.crossing:null
 for(const c of crossings)c.group.visible=!!crossing||Math.hypot(x-c.x,z-c.z)<(c.key==='incheon'?9300:4500)
 baegun.visible=Math.hypot(x-1650,z+700)<3200
 const mountain=mode==='walk'&&(inHermitage(x,z)||elevation(x,z)>0)
 scene.fog.density=climate.density(streetViews===bmwViews&&panorama===2?.0005:mountain?.00035:crossing?.00051:.00165)
 const park=(Math.hypot(x-2144,z+2448)<145?stationViews:null)||(parkDistance<230?park981Views:null)||(bmwDistance<460?bmwViews:null)||crossing?.views||shore?.views||(Math.hypot(x+675,z+320)<350?unseoViews:null)||(mountain?(inHermitage(x,z)?hermitageViews:mountainViews):null)||western|| (gateway?gateway:churchDistance<95?churchViews:(x>6789||x>6745&&z<170)&&x<7240&&z> -73&&z<194?jinViews:
  x>6150&&x<6800&&z>=148&&Math.abs(z-220+.73*(x-6686))<110?railViews:null)
 streetViews=park||(range<350?cityViews:portViews)
 $('pan').hidden=mode==='ride'||!park&&range>=350&&Math.hypot(x-7200,z+200)>280
 // Along the channel in portrait so both ends stay on screen.
 const view=cam.aspect<1&&shore?.key==='silmi'&&panorama===2
  ?[-9180,144,9650,.42,-.78,streetViews[panorama][5]]:streetViews[panorama]
 west?.stroll(view?.[0]??x,view?.[2]??z,clock,dt,traffic,mode==='car'&&Math.abs(speed)>.7?player.position:null)
 const fov=view&&streetViews===jinViews&&panorama>=40?Math.min(94,Math.max(44,2*Math.atan(.76/cam.aspect)*180/PI)):view&&streetViews===portViews&&panorama>=5?Math.min(106,Math.max(62,2*Math.atan(.77/cam.aspect)*180/PI)):view&&streetViews===jinViews?Math.min(102,Math.max(62,2*Math.atan(.59/cam.aspect)*180/PI)):view&&(gateway||streetViews===churchViews)?Math.min(105,Math.max(70,2*Math.atan(.72/cam.aspect)*180/PI)):62
 // A distant near plane keeps road layers apart in the driving centre's aerial view.
 if(skyBridge.pathView(view))skyBridge.movePath(view,pad.throttle||keyboard,dt)
 if(view===yjBridge.deckViews[2])railPreviewStart??=clock
 else railPreviewStart=null
 if(yjBridge.group.visible)yjBridge.updateRail(railPreviewStart===null?clock:clock-railPreviewStart+.9)
 const near=view&&streetViews===bmwViews&&view[1]>100?3:.08
 if(cam.fov!==fov||cam.near!==near){cam.fov=fov;cam.near=near;cam.updateProjectionMatrix()}
 $('pan').textContent=view?view[5]+' · 다음 V':'거리 보기 V'
 const center=view&&park?new V(...view):view?(streetViews===cityViews?cityPoint:street)(...view):player.position
 document.body.classList.toggle("viewing",!!view)
 if(coast.visible){coast.update(center.x,center.z,clock,busTime/1000);coast.updateFleet(live.now(),center.x,center.z,{...live.fleet(),...(ticket&&!waiting?{[ticket.depart]:1}:{})},live.motions())}
 climate.museumLight(Math.hypot(center.x-6844,center.z-121))
 const aerial=view&&streetViews===jinViews&&panorama>=40
 const extent=aerial?156:100
 if(sun.shadow.camera.right!==extent){
  Object.assign(sun.shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent})
  sun.shadow.camera.updateProjectionMatrix()
 }
 if(aerial)sun.target.position.set(7010,9,23)
 else sun.target.position.set(center.x,center.y,center.z)
 sun.position.copy(sun.target.position).add(sunOffset)
 cargoStation.visible=Math.hypot(center.x+1994,center.z-3439)<850
 arex.visible=Math.hypot(center.x-2144,center.z+2448)<950
 buses.update(busTime,center,busTrip?.room)
 terrain(center.x,center.z,clock);signs(driver.e)
 unseoTown.update(center.x,center.z,clock,dt);updateForest(center.x,center.z);updateLandmarks(center.x,center.z)
 if(skyBridge.group.visible)skyBridge.updateUsers(clock,center)
 advanceTraffic(dt,view,busTime/1000)
 if(mode==='car')heading+=wrap((driver.pose?.yaw??driver.e.angle)-heading)*(1-Math.exp(-dt*7))
 const back=new V(-cos(heading),0,-sin(heading))
 if(mode==='car'){
  const grade=Math.tan(player.rotation.x)*cos(heading+player.rotation.y+PI/2)
  cam.position.copy(player.position).addScaledVector(back,8.6)
  cam.position.y=Math.max(player.position.y+3.9-8.6*grade,terrainHeight(cam.position.x,cam.position.z)+1.5)
  cam.lookAt(player.position.clone().addScaledVector(back,-11).setY(player.position.y+1.21+11*grade))
 }else{
  const riding=mode==='ride',a=heading+(riding?look+.69:0)
  const dist=riding?4.65:4.15,eye=riding?2.15:2.18
  const lift=T.MathUtils.clamp(pitch,-.65,.32)
  cam.position.set(x-dist*cos(a),player.position.y+eye-lift*dist,z-dist*sin(a))
  if(!riding&&Math.abs(x-2144)<130&&Math.abs(z+2448)<130)
   cam.position.y=Math.max(cam.position.y,stationFloor(cam.position.x,cam.position.z)+1.5)
  const initialY=cam.position.y
  cam.position.y=Math.max(cam.position.y,terrainHeight(cam.position.x,cam.position.z)+.45)
  if(mountain)cam.position.y=mountainCameraY(x,player.position.y,z,cam.position.x,initialY,cam.position.z)
  const tiltDown=(cam.position.y-initialY)*1.5/dist
  cam.lookAt(x+1.5*cos(heading),player.position.y+(riding?1.38:1.04)+lift-tiltDown,z+1.5*sin(heading))
 }
 if(fieldHud&&!view){
  const side=1.35
  cam.position.set(x-3.4*cos(heading)-side*sin(heading),2.48-pitch*3,z-3.4*sin(heading)+side*cos(heading))
  cam.lookAt(x+2.4*cos(heading),.48+pitch*3,z+2.4*sin(heading))
 }
 if(portrait){
  const a=heading+.17,dist=.71
  cam.position.set(x+dist*cos(a),player.position.y+1.51,z+dist*sin(a))
  cam.lookAt(x,player.position.y+1.39,z)
 }
 if(view){
  const a=view[3]+look+(park?0:streetViews===cityViews?direction:.136)
  cam.position.copy(center);cam.lookAt(center.x+cos(a),center.y-.045+tilt+view[4],center.z+sin(a))
 }
 if(taxiOverview&&(mode!=='car'||view||Math.abs(speed)>.01||driver.target))taxiOverview=null
 if(taxiOverview){
  const site=taxiOverview.site
  const eye=world(site,cam.aspect<1?12:19,cam.aspect<1?61:55)
  const focus=world(site,0,34)
  cam.position.set(eye.x,cam.aspect<1?25:23,eye.z)
  cam.lookAt(focus.x,9.2,focus.z)
 }
 const tent=mode==='walk'&&!view?tentAt(player.position):null
 const localFalls=mode==='walk'&&!view&&!portrait&&fallsLocal(x,z)
 const onFalls=localFalls&&(player.position.y>=summit-.01||
  (Math.abs(localFalls[1]+12)<1.2&&localFalls[0]>=-9.4&&localFalls[0]<14))
 if(onFalls){
  const [u,v]=localFalls
  const slope=v< -10.5?stairHeight(u-Math.cos(heading-fallsYaw))-stairHeight(u):0
  const eye=player.position.y+1.58+pad.air
  cam.position.set(x,eye,z)
  cam.lookAt(x+cos(heading),eye+slope*.94-.14+pitch,z+sin(heading))
 }
 const insideTent=tent?.inside
 const inCliff=onFalls&&player.position.y<summit
 lantern.visible=!!(insideTent||inCliff)
 if(inCliff)lantern.position.copy(cam.position)
 if(insideTent){
  const bulb=tent.at(0,1.32)
  lantern.position.set(bulb.x,1.39,bulb.z)
  cam.position.set(x,.98,z)
  cam.lookAt(x+cos(heading),.98-Math.tan(T.MathUtils.clamp(pitch,-.8,.9)),z+sin(heading))
 }else if(chair){
  const eye=tent.at(tent.dx>0?-.38:.38,-5.78)
  cam.position.set(eye.x,1.27,eye.z)
  cam.lookAt(x,.87,z)
 }
 player.visible=mode==='car'&&!view&&!inCarView()
 parkedCar.visible=mode==='walk'&&!view&&!!parkedRoad
 if(busTrip)salon.view(cam,busTrip.current,pitch,busTrip.route.number+'번',busTrip.current.next.name,busTrip.request)
 if(zip.active)zip.camera(cam)
 updateEntrance(player.position)
 visitors?.(player.position,clock,dt)
 animatePerson(player.position,heading+pad.angle,zip.active?0:speed,mode,dt,!zip.first&&!passenger&&!busTrip&&!insideTent&&!onFalls&&!view&&mode!=='car',walkPose())
 if(cameraReturn&&inCarView())cameraReturn=null
 if(cameraReturn){
  cameraReturn.time+=dt
  const t=1-T.MathUtils.smoothstep(cameraReturn.time,0,.55)
  cam.position.lerp(cameraReturn.position,t);cam.quaternion.slerp(cameraReturn.rotation,t)
  if(!t)cameraReturn=null
 }
 if(trackDay.active&&!view&&!inCarView())trackDay.camera(cam,player.position,heading,speed)
 if(inCarView())updateCockpit(dt)
 sky.position.copy(cam.position)
 sea.material.uniforms.time.value=clock
 sea.position.set(center.x,tide.level,center.z)
 updateHabitat(clock,player.position,cam.position,tide.level)
 plane.position.set(-4800+(clock*64)%3200,108,2900-(clock*80)%4000)
 plane.rotation.y=.9
}
function walkPose(){
 if(zip.steers&&zip.active)return {seat:1,bend:0,hands:.8}
 if(zip.active)return {zipline:true,seat:1,bend:-.22}
 const rest=sitting||pad.gesture==='sit'
 return {kick:live?kickPhase(live.matches(),live.myId(),live.now()):0,air:pad.air,gesture:sitting&&!chair&&!seatOrigin&&!indoor?'sit':pad.gesture,phase:pad.phase,reverse:walkVelocity<0,resting:rest,seat:rest?1:0,seatIndex:ticket?.seat}
}
const zipBoard=recreationButton('zipBoard','짚라인 탑승장 E',boardZip)
const zipView=recreationButton('zipView','1인칭 V',()=>zip.toggle())
const zipCourse=recreationButton('zipCourse','코스 변경 C',()=>zip.select())
const zipExit=recreationButton('zipExit','나가기',()=>leaveZip(false))
function zipNearby(){
 return onFoot()&&!indoor&&!passenger&&!busTrip&&!pad.air&&!pad.gesture&&(zipAccess(player.position.x,player.position.z)||access981(player.position.x,player.position.z))
}
function boardZip(){
 if(zip.active){zip.start();return}
 if(!zipNearby())return
 pad.reset();portrait=false;cameraReturn=null;noticeTime=0
 for(const k in keys)keys[k]=false
 zip=access981(player.position.x,player.position.z)?gravity:zipline
 zip.board()
 setFoot(zip.sample,zip.sample.yaw??PI/2)
 zip.step(0,player.position)
}
function leaveZip(arrived){
 if(!zip.active)return
 for(const k in keys)keys[k]=false
 zip.reset()
 setFoot(arrived?zip.landing:zip.exit,zip.landing.yaw??(arrived?PI:PI/2))
 announce(arrived?zip.arrived?.()??'하나개 해변 도착 · E 다시 타기':zip.left??'짚라인 탑승장 앞')
}
function zipHud(){
 const nearby=zipNearby()
 document.body.classList.toggle('zipping',zip.active)
 zipBoard.hidden=!nearby&&!(zip.action??zip.ready)
 zipCourse.hidden=!zip.active||!zip.courseName
 if(zip.active)zipCourse.textContent=zip.courseName
 zipExit.hidden=zipView.hidden=!zip.active
 if(nearby)zipBoard.textContent=nearby+' E'
 if(!zip.active)return
 zipBoard.textContent=zip.action??'출발 E'
 zipView.textContent=zip.first?'3인칭 V':'1인칭 V'
 zipExit.textContent=zip.ready?'내려가기':'탑승 취소'
 $('place').textContent=zip.place??'하나개 짚라인'
 $('lap').textContent=zip.status??(zip.ready?'탑승 준비':zip.sample.distance>zipLength-41?'감속 중':'활강 중')
 $('goal').textContent=zip.goal??Math.ceil(zipLength-zip.sample.distance)+' m 남음 · '+Math.round(zip.sample.speed*3.6)+' km/h'
 $('help').textContent=(zip.ready?'E 출발　':'')+(zip.help??'')+'V 시점 전환　 Esc 탑승장으로'
}
function hud(){
 showTide(tide,player.position.x,player.position.z,!!(indoor||busTrip||passenger||zip.active))
 $('hud').classList.toggle('culture-view',!!indoor?.watching&&!paused)
 const touring=indoor?.watching==='tour'
 firstTour.hidden=indoor?.site.key!=='t1'||!indoor.floor||!!indoor.stair||!!seatOrigin||!!indoor.watching
 walkArt.hidden=!touring||indoor.site.key!=='t1'
 nextArt.hidden=!touring
 if(touring)nextArt.textContent='다음 · '+tourStops()[(indoor.art+1)%tourStops().length]+'  ›'
 towerButton.hidden=!['t1','t2'].includes(indoor?.site.key)||!indoor.floor||!!indoor.stair||!!seatOrigin||indoor.watching===true
 towerButton.textContent=touring||indoor?.watching==='tower'?'관람 종료 Q':indoor?.site.key==='t2'?'미디어아트 투어':'미디어 타워'
 cultureButton.hidden=touring||indoor?.watching==='tower'||!indoor?.hall.event||!!indoor.stair||!!seatOrigin
 if(!cultureButton.hidden) cultureButton.textContent=indoor.watching?'관람 종료 Q':indoor.hall.event.show?'♫ 공연 관람 Q':'전시 관람 Q'
 pad.setDriving(canDrive()||gravity.racing||skyPathActive())
 luggageButton.hidden=true
 timetableButton.hidden=true
 $('goal').classList.remove('all-arrivals')
 if(carHud()||busHud()){showArrivals=false;return}
 seatButton.hidden=!seatOrigin&&!seatNearby()
 seatButton.textContent=seatOrigin?'일어나기 X':indoor?.aboard?'좌석에 앉기 X':'의자에 앉기 X'
 document.body.classList.toggle('playing-ball',!!fieldHud&&!indoor&&mode==='walk'&&!panorama)
 const tent=nearTent()
 tentButton.hidden=!!seatOrigin||!tent||!!chair||(!tent.inside&&!tent.entry)
 tentButton.textContent=tent?.inside?'텐트 나가기 E':'텐트 들어가기 E'
 chairButton.hidden=!!seatOrigin||!tent||tent.inside||(!chair&&tent.chair.d>2.3)
 chairButton.textContent=chair?'일어나기 F':'의자에 앉기 F'
 passButton.hidden=shotButton.hidden=!fieldHud?.near||!onFoot()||!!indoor
 const atStadium=onFoot()&&!indoor&&Math.hypot(player.position.x-stadium.x,player.position.z-stadium.z)<130
 for(const b of fieldButtons)b.hidden=!atStadium||!!fieldHud
 document.body.classList.toggle('rail-trip',!!indoor?.hall.updateRail)
 document.body.classList.toggle('aboard',!!indoor?.aboard)
 railButton.hidden=byRail()<0
 fireButton.hidden=!fire||!festive()||!!indoor||!nearFire()&&!canWatchFire()
 if(!fireButton.hidden)fireButton.textContent=nearFire()?(fire.sounding?'🔇 불꽃 소리 끄기':'🔊 불꽃 소리 켜기'):'🎆 불꽃놀이 보러 가기'
 if(!onFoot()&&pad.power)pad.reset()
 document.body.classList.toggle('onfoot',onFoot())
 const action=shoreAction()
 shoreButton.hidden=!action
 if(action)shoreButton.textContent=action+' E'

 const fallsEntry=offerFallsEntry()
 jinWalk.hidden=!fallsEntry&&(!!indoor||!panorama||streetViews!==jinViews||(panorama>=21&&panorama<30||panorama>=40))
 if(!jinWalk.hidden)jinWalk.textContent=fallsEntry?'전망대 입구로 E':'여기서 걷기 E'
 downButton.hidden=readButton.hidden=true
 testButton.hidden=true
 const historyDoor=nearHistory(),showroomDoor=nearShowroom(),libraryEntry=nearLibrary(),publicDoor=publicEntry()
 if(historyDoor)jinWalk.hidden=true
 insideButton.hidden=sitting||!indoor&&!nearbyShow()&&!nearbyTerminal()&&!nearMuseum()&&!historyDoor&&!showroomDoor&&!libraryEntry&&!publicDoor
 liftButton.hidden=!indoor
 document.body.classList.toggle('indoors',!!indoor)
 $('openMap').textContent=!indoor?'전체 지도　M':document.body.classList.contains('map-large')?'지도 닫기 M':'실내 지도 M'
 if(indoor){
  hallHud()
  if(indoor.hall.updateRail)downButton.hidden=!!(indoor.aboard||indoor.flight)
  else insideButton.hidden=!canLeave()
  if(seatOrigin&&!indoor.cabinSeat)insideButton.hidden=liftButton.hidden=downButton.hidden=railButton.hidden=true
  floorPlan(indoor,heading,isYard()?'yard':indoor.site===library?'library':indoor.site===museum?'museum':'')
  return
 }
 if($('map').width===600)$('map').width=$('map').height=300
 document.body.classList.remove('map-large')
 insideButton.textContent=showroomDoor?'BMW 전시장 입장 E':nearbyShow()?nearbyShow().key==='paradise'?'실내 입장 E':'공연·전시 입장 E':publicDoor?(publicDoor===dongTwo||publicDoor===dongOne||publicDoor===yeongjongDong||publicDoor===yongyuCenter?'센터 입장 E':publicDoor===yongyu?'용유별관 입장 E':publicDoor===officeAnnex?'구청 별관 입장 E':publicDoor===office?'구청 입장 E':publicDoor===health?'본관 입장 E':'별관 입장 E'):libraryEntry?'도서관 입장 E':historyDoor?'영종역사관 입장 E':nearMuseum()?'기념관 입장 E':'터미널 입장 E'
 const pos=driver.pose??point(driver)
 const nearby=places.reduce((a,b)=>distance(pos,point(a))<distance(pos,point(b))?a:b)
 $('place').textContent=panorama&&streetViews===unseoViews?'운서역':panorama&&streetViews===cityViews?['','자연대로','자연대로','자연대로','하늘중앙로195번길','하늘별빛로65번길','하늘중앙로'][panorama]:driver.e.name||nearby.label
 const terminal=sites.slice(0,2).find(s=>s.views===streetViews)
 if(terminal){
  const label='인천공항 제'+terminal.key[1]+'터미널'
  $('place').textContent=label+' · '+(streetViews[panorama]?.[5]??(player.position.y>5?'출발 3F':nearby.arrival?'도착 1F':driver.e.name||'진입로'))
 }
 $('speed').textContent=Math.round(Math.abs(speed)*3.6)
 $('time').textContent=(speed<0?'R':'D')+'  ·  '+(travel/1000).toFixed(2)+' KM'
 $('lap').textContent=driver.target?'NAVIGATION':'FREE DRIVE'
 if(driver.e.crossing&&mode==='car')$('place').textContent=driver.e.crossing.label
 let goal=terminal&&player.position.y>5?(driver.e.platform==='taxi'?'택시 하차장':'출발층 고가도로'):nearby.label
 taxiButton.hidden=!!taxiOverview||mode!=='car'||!(terminal||taxiSite)||!!driver.target
 if(driver.target){
  let len=driver.target.s-driver.s
  if(driver.path.length)len+=driver.e.length+driver.path.slice(0,-1).reduce((n,e)=>n+e.length,0)
  goal=driver.target.label+' · '+(len>=1000?(len/1000).toFixed(1)+' km':Math.ceil(len)+' m')
 }
 $('goal').textContent=goal
 $('msg').textContent=paused?'일시정지 · P':panorama?(matchMedia('(pointer:coarse)').matches?'드래그로 둘러보기 · 가속으로 복귀':'드래그로 둘러보기 · W 주행 복귀'):noticeTime>0?notice:''
 const riding=mode==='ride',walking=mode==='walk'
 if(skyPathActive())$('msg').textContent=matchMedia('(max-width:750px),(pointer:coarse)').matches?'조이스틱으로 이동 · 드래그로 둘러보기':'W / S 이동 · 드래그로 둘러보기 · Esc 주행 복귀'
 const jin=streetViews===jinViews
 const available=nearbyCar()
 $('mode').hidden=riding||walking&&!available||!!panorama
 $('mode').textContent=walking?'자동차 타기 · C':taxiOverview?'하차 후 횡단보도 보기 C':'내려서 걷기 C'
 $('tour').hidden=!walking||!!platformWalk||(!jin&&streetViews!==railViews)
 $('tour').dataset.target=jin?'씨사이드파크':'영종진'
 $('tour').textContent=jin?'승강장 이동':'영종진 입구 이동'
 const passing=passingBike()
 const full=station()&&!passing&&Object.entries(live.fleet()).some(([d,count])=>count>=capacity&&live.now()-d<interval)
 $('ride').hidden=!riding&&!waiting&&!station()&&!passing
 $('ride').textContent=riding?'여기서 내리기 E':waiting?'대기 취소 E':passing?'함께 타기 E':full?'탑승 대기 E':'바로 타기 E'
 $('w').hidden=$('s').hidden=riding||waiting
 $('w').textContent=walking?(fastWalk?'달리기':'걷기 ×2'):'가속'
 $('s').textContent=walking?'뒤로':'후진'
 $('r').hidden=riding||!!platformWalk
 $('r').title='가까운 도로로 복귀'
 $('help').textContent=riding?'자동 운행　 A/D 또는 드래그로 둘러보기　 E 하차':walking?'W/S 걷기　 A/D 회전　 Shift 달리기　 Space 점프　 1 인사 2 앉기 3 춤　 B 얼굴 보기　 드래그 둘러보기　 M 지도':'W/S 가속·후진　 A/D 좌우 조향　 Space 제동　 M 지도　 P 정지'
 if(mode!=='car'){
  $('place').textContent=jin?'영종진':streetViews===railViews?'씨사이드파크':nearby.label
  $('lap').textContent=riding?'RAIL BIKE':'ON FOOT'
  $('time').textContent=riding?Math.floor(rideDistance)+' / '+Math.ceil(total)+' m':'높이 '+Math.round(player.position.y)+' m'
  $('goal').textContent=riding?(rideDistance<leg?'해안 방면':rideDistance<leg+2*PI?'회차 중':'승강장 방면'):jin?'태평루 · '+Math.round(Math.hypot(pos.x-7102,pos.z-23))+' m':nearBike()?'레일바이크 승강장':nearby.label
  const landmark=southern.find(q=>q.views===streetViews)||waterfront.find(q=>q.views===streetViews)
  if(landmark)$('goal').textContent=$('place').textContent=landmark.label
  if(streetViews===mountainViews||streetViews===hermitageViews){
   const [name,guide]=hikingInfo(pos.x,pos.z)
   $('place').textContent=name
   $('goal').textContent=guide
  }
  if(riding)$('place').textContent=section(rideDistance)
  if(walking&&fallsLocal(pos.x,pos.z))$('place').textContent=player.position.y>=summit-.01?'씨사이드파크 · 바다 전망대':'씨사이드파크 · 경관폭포'
  if(walking&&!panorama&&distance(player.position,fallsEntrance)<=8)$('goal').textContent='바다 전망대 · 동굴 안 계단으로 올라가기'
  else if(walking&&(landmark===museum||libraryEntry||publicDoor))$('goal').textContent='정문으로 걷기 · E 입장'
  else if(walking&&parkedRoad&&streetViews!==mountainViews&&streetViews!==hermitageViews){
   const target=parkedCar.position,delta=wrap(Math.atan2(target.z-pos.z,target.x-pos.x)-heading)
   const direction=Math.abs(delta)<.4?'↑':Math.abs(delta)>2.6?'↓':delta>0?'→':'←'
   const bike=distance(player.position,rideAt(0))
   $('goal').textContent=bike<12?'레일바이크 · '+Math.ceil(bike)+' m · E 탑승':direction+' 자동차 · '+Math.ceil(distance(target,pos))+' m · 근처에서 C'
  }
  if(jin){
   let close,nearest=26
   for(const point of jinPoints){
    const d=Math.hypot(pos.x-7102-point[1],pos.z-23-point[2])
    if(d<nearest){nearest=d;close=point}
   }
   $('place').textContent='영종진'+(panorama?' · '+streetViews[panorama][5]:close?' · '+close[0]:'')
   $('goal').textContent='태평루 · '+Math.round(Math.hypot(pos.x-7102,pos.z-23))+' m'
  }
  if(platformWalk){
   $('place').textContent=platformWalk.platform.site.label
   $('goal').textContent='출발층 · 횡단보도'
  }
  if(panorama)$('msg').textContent='드래그로 둘러보기 · W 걷기 복귀'
 }
 if(available)$('goal').textContent='자동차 탑승 · C'
 if(accessMotion){
  for(const id of ['mode','tour','pan','inside','ride'])$(id).hidden=true
  $('goal').textContent='차량 승하차 중'
 }
 if(station()||passing||waiting){
  const seconds=ticket?Math.max(0,Math.ceil((ticket.depart-live.now())/1000)):0
  $('goal').textContent=waiting?(ticket?'만석 · '+seconds+'초 후 탑승':'좌석 확인 중'):passing?'빈자리 '+(capacity-passing.count)+'석 · 함께 타기':full?'만석 · 다음 차량 대기':'레일바이크 · 바로 탑승'
  if(waiting){
   for(const id of ['mode','pan','tour','r'])$(id).hidden=true
   $('help').textContent='출발 시간에 자동 탑승합니다　 E 대기 취소'
  }
 }
 if(action){
  $('tour').hidden=true
  $('goal').textContent=sitting?'제방 · 바다 감상 중':'해안 산책로 · '+action
 }
 if(riding&&live.motions()[ticket.depart]?.pushing)$('goal').textContent='앞뒤 차량 연결 운행'
 if(fieldHud&&walking&&!panorama){
  $('place').textContent='하늘체육공원 · '+fieldHud.label
  $('lap').textContent='빨강  '+fieldHud.score+'  파랑'
  $('goal').textContent=fieldHud.hint
  $('help').textContent='이동 W/S　 방향 A/D 또는 드래그　 패스 E　 슛 F'
 }
 if(tent&&(tent.inside||chair||tent.entry)){
  $('goal').textContent=chair?'캠핑 의자 · 휴식 중':tent.inside?'텐트 안 · 드래그로 둘러보기':'텐트 입구'
  $('mode').hidden=true
  $('help').textContent=chair?'F 일어나기':tent.inside?'드래그로 둘러보기　 E 텐트 나가기':'E 텐트 들어가기　 F 의자에 앉기'
  if(tent.inside||chair)$('pan').hidden=true
 }
 if(mode==='car'&&!panorama){
  const count=live.riders(live.myId()).length
  if(count)$('lap').textContent='탑승 '+(count+1)+' / 4명'
  if(inCarView())$('help').textContent='W/S 가속·후진　 A/D 조향　 Space 제동　 드래그 시선　 F 외부 시점'
 }
 if(walking&&!panorama&&!paused&&noticeTime<=0){
  const car=nearDriver()
  if(car)$('goal').textContent='운전자 #'+car.id+' · '+(live.riders(car.id).length===3?'만석':'동승할 자리 선택')
  const arrival=buses.arrival(live.now(),showArrivals)
  if(!car&&arrival){
   luggageButton.hidden=false
   timetableButton.hidden=false
   timetableButton.textContent=showArrivals?'접기':'도착 정보'
   $('goal').classList.toggle('all-arrivals',showArrivals)
   if($('goal').textContent!==arrival)$('goal').textContent=arrival
  }else showArrivals=false
 }
 map.render()
}
const homecoming=query.has('homecoming')
if(!homecoming)live=connect(()=>{
 if(passenger)return {room:'world',driver:passenger.driver,mode:'walk',sitting:true,x:player.position.x,y:player.position.y,z:player.position.z,yaw:heading,speed}
 if(busTrip){
  const {x,z,yaw,seat}=salon.state
  return {room:busTrip.room,mode:'walk',sitting:!!seat,x,y:0,z,yaw,speed:seat?0:salon.state.speed||0}
 }
 const {x,y=0,z}=indoor??player.position
 const room=indoor?.hall.updateRail?(indoor.aboard?'train-'+indoor.n+'-'+(indoor.dir+1):'platform-'+indoor.n):indoor?(indoor.site===museum?'memorial':indoor.site.key)+'-'+indoor.floor:'world'
 return {x,y:y+pad.air,z,wheel:driver.pose?.wheel??0,sitting:zip.active||sitting||pad.gesture==='sit',gesture:sitting&&!chair&&!seatOrigin&&!indoor?'sit':pad.gesture,phase:pad.phase,rideDistance,yaw:mode==='car'?-player.rotation.y-PI/2:indoor?.cabinSeat?.yaw??(heading+pad.angle),speed,mode,room:room.toLowerCase()}
},(booking,arrived)=>{
 if(arrived&&mode==='ride'){rideDistance=total;dismount();return}
 if(mode==='ride'&&booking){
  ticket=booking
  if(booking.depart>live.now()){setFoot(railPoint(-17,7),-PI/2-angle);waiting=true}
  return
 }
 if(!waiting)return
 ticket=booking
 if(!ticket){waiting=false;announce('탑승 가능한 차량이 멀어졌습니다')}
},()=>{
 if(!ticket?.offline&&(waiting||mode==='ride')){
  clearBooking()
  announce('연결이 끊겨 예약을 취소했습니다')
 }
},()=>car(0x3273ad),carUpdate)
import {controls} from './player/mobile.js'
function visitPerson(p){
 if(indoor||busTrip||passenger||waiting||accessMotion||zip.active||gravity.racing||stayStep>=0||meal||!['walk','car'].includes(mode))return '산책이나 운전 중에 이동할 수 있어요.'
 const beside=Array.from({length:8},(_,i)=>i*PI/4).map(a=>({x:p.x+1.6*cos(a),z:p.z+1.6*sin(a),a})).find(q=>canWalk(q.x,q.z,floorAt(q.x,q.z)))
 if(!beside)return '지금은 갈 수 없는 곳에 있어요.'
 jump(net.nearest(p.x,p.z,e=>!e.bridge&&!e.crossing&&e.type!=='motorway'))
 setFoot(beside,beside.a+PI)
}
if(live)together({live,visit:visitPerson,placeName:p=>places.reduce((best,q)=>{
 const d=distance(p,q.shore??point(q))
 return d<best.d?{d,label:q.label}:best
},{d:Infinity}).label})
await loadingStage('첫 장면을 그리고 있어요')
// A plain visit opens on the fireworks. Links to other places keep their own view and daylight.
if(fire&&festive()&&(query.has('fireworks')||!location.search)){watchFire();announce('씨사이드파크 앞바다에서 새해 불꽃놀이가 한창이에요')}
const music=showMusic($('hud'))
let last=performance.now()
function frame(now){
 quality.frame((now-last)/1000)
 syncRailAudio()
 const stage=!indoor&&(streetViews===jinViews&&panorama===3||Math.hypot(player.position.x-6945,player.position.z-75)<34)
 const event=indoor?.hall.event
 const concert=indoor?.watching!=='tour'&&indoor?.watching!=='tower'&&event?.show&&(indoor.watching||Math.hypot(indoor.x-event.x,indoor.z-event.z)<14)
 music(concert?indoor.site.key:indoor?.hall.show?indoor.site.key:stage?'jin':null,clock,paused||!$('atlas').hidden)
 const dt=T.MathUtils.clamp((now-last)/1000,0,.1);last=now
 if(!$('atlas').hidden)trackDay.hud(true,true)
 if($('atlas').hidden){
  if(excursion.active){
   clock+=dt
   tide=tideAt(live.now());tideUniform.value=tide.level
   const hall=excursion.update(dt,clock,tide.level)
   if(hall)renderer.render(hall,cam)
   else{
    advanceSun(dt);climate.light()
    scene.fog.density=climate.density(.0008)
    sky.position.copy(cam.position)
    sea.position.set(cam.position.x,tide.level,cam.position.z)
    sea.material.uniforms.time.value=shoreTime.value=clock
    sun.target.position.set(cam.position.x,0,cam.position.z)
    sun.position.copy(sun.target.position).add(sunOffset)
    terrain(cam.position.x,cam.position.z,clock)
    climate.render(cam,clock);drawFire()
    reflectPort(cam,now)
    renderer.render(scene,cam)
   }
   requestAnimationFrame(frame)
   return
  }
  if(stayStep>=0){
   $('pierAction').hidden=true
   drawStay(dt)
   requestAnimationFrame(frame)
   return
  }
  if(meal){
   drawDining(dt)
   reflectPort(cam,now)
   renderer.render(scene,cam)
   requestAnimationFrame(frame)
   return
  }
  if(!paused&&!$("journal").open)tick(dt)
  const pierButton=$('pierAction')
  const pierLabels={arrived:'선착장 주차하기',parked:'차에서 내리기',walk:'해맞이 장소까지 걷기',walking:'안내 걷기 중단',view:'매도랑 일출 보기',
   watching:'주차장으로 돌아가기',returning:'안내 걷기 중단',board:'차 타고 마시안 해물칼국수로',breakfastArrived:'식당 앞 주차하기',
   breakfastParked:'차에서 내리기',enter:'해물칼국수집 들어가기',entering:'안내 걷기 중단'}
  if(mode==='walk'&&!accessMotion){
   const nearView=Math.hypot(player.position.x+6606,player.position.z-7588)<6
   if(nearView&&(!pierStage||pierStage==='walk'))pierStage='view'
   if(!nearView&&(pierStage==='view'||pierStage==='watching'))pierStage=''
   if(pierStage==='walk'&&Math.hypot(player.position.x+6655,player.position.z-7493)>16)pierStage=''
  }
  const canReturn=parkedRoad&&Math.hypot(parkedCar.position.x+6655,parkedCar.position.z-7493)<5
  if(pierStage==='board'&&Math.hypot(player.position.x+6655,player.position.z-7493)>6)pierStage=''
  if(pierStage==='enter'&&Math.hypot(player.position.x+7281,player.position.z-6537)>15)pierStage=''
  pierButton.hidden=(pierStage==='watching'&&!canReturn)||!pierLabels[pierStage]||!!accessMotion||paused||!!panorama||stayStep>=0||!!meal
  if(!pierButton.hidden)pierButton.textContent=pierLabels[pierStage]
  excursion.nearby(player.position,onFoot()&&!indoor&&!passenger&&!busTrip&&!pad.air,streetViews===portViews?panorama:0)
  const restaurant=nearDining()
  $('eatHere').hidden=!restaurant||pierStage==='enter'||pierStage==='entering'
  if(restaurant)$('eatHere').textContent=restaurant.title+(restaurant===hotelSpot?' 체크인 · E':isCafe(restaurant)?' 입장 · E':' 먹기 · E')
  hud()
  zipHud()
  trackDay.hud(paused,!!panorama)
  live.draw(busTrip?salon.scene:indoor?.hall.scene??scene,dt)
  // Several lookAt calls can leave the intermediate pose in the cached matrix.
  cam.updateMatrix()
  if(!indoor)climate.render(cam,clock)
  drawFire()
  if(inCarView()&&dashboard)dashboard.rearView(renderer,scene,now)
  if(!indoor)reflectPort(cam,now)
  renderWorld(indoor?.hall.scene??scene,cam,!indoor&&climate.isNight&&quality.level===0)
  if(trackDay.active&&!panorama)trackDay.post(renderer,cam,speed)
  const overlay=busTrip?salon:inCarView()?dashboard:null
  if(overlay){
   renderer.autoClear=false
   renderer.clearDepth()
   renderer.render(overlay.scene,overlay.cam)
   renderer.autoClear=true
  }
 }
 requestAnimationFrame(frame)
}
if(homecoming){
 const {homeTrip}=await import('./transport/home-trip.js')
 $('hud').hidden=true
 player.visible=parkedCar.visible=false
 onkeydown=onkeyup=renderer.domElement.onpointerdown=null
 homeTrip({scene,cam,renderer,car,update(x,z,t){
  tideUniform.value=tideAt(Date.now()).level
  shoreTime.value=t
  sea.position.set(x,tideUniform.value,z)
  city.visible=Math.hypot(x-5355,z-191)<1150
  terrain(x,z,t)
  gateways(scene,x,z)
  sky.position.copy(cam.position)
  sun.target.position.set(x,0,z)
  sun.position.copy(sun.target.position).add(sunOffset)
  fly(t)
 }})
}else frame(last)
