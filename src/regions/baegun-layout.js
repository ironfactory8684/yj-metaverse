import {encoded,cols,rows} from './baegun-dem.js'
const raw=atob(encoded)
const heights=Float32Array.from({length:cols*rows},(_,i)=>(raw.charCodeAt(2*i)+256*raw.charCodeAt(2*i+1))/100)
export const terrainGrid={cols,rows,step:10,north:-1500}
// Match the diagonal used by Three's PlaneGeometry, including grade changes at cell edges.
export function elevation(x,z){
 const u=x/10,v=(z+1500)/10
 if(u<0||v<0||u>=cols-1||v>=rows-1)return 0
 const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=j*cols+i
 return a+b<=1?heights[k]*(1-a-b)+heights[k+1]*a+heights[k+cols]*b:
  heights[k+cols+1]*(a+b-1)+heights[k+1]*(1-b)+heights[k+cols]*(1-a)
}
export const summit=[1400,-400],lookout=[1280,-330]
// Approximate ridge turns from the terrain view, fitted to the game's roads and temple.
const top=[1406,-389],west=[468,-974],south=[1379,22],fork=[1303,267],east=[2078,-840]
// Fit the narrow access lane to the existing street and courtyard anchors.
export const approach=[[2440,-809],[2420,-794],[2410,-781],[2402,-762],[2394,-751],[2375,-741],[2364,-732],[2353,-728],[2333,-728],[2320,-730],[2310,-728],[2290,-716],[2280,-714],[2268,-714],[2257,-713],[2246,-713],[2240,-707],[2240,-695]]
// Grade the DEM itself so the rendered road, contours and walking height agree.
for(let x=2300;x<=2440;x+=10)for(let z=-850;z<=-670;z+=10){
 let nearest=Infinity,grade=0
 for(let i=1;i<approach.length;i++){
  const [a,b]=approach[i-1],[u,v]=approach[i],dx=u-a,dz=v-b
  const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
  const distance=Math.hypot(x-a-t*dx,z-b-t*dz)
  if(distance>=nearest)continue
  nearest=distance
  grade=Math.min(44,(2440-a-t*dx)*.23+(b+t*dz+809)*.16)
 }
 const k=(z+1500)/10*cols+x/10
 const blend=Math.min(1,Math.max(0,(54-nearest)/42))
 heights[k]+=blend*(Math.min(heights[k],grade)-heights[k])
}
export const trail=[...approach,[2210,-697],[2180,-730],[2145,-797],east,[2064,-774],[2019,-716],[2012,-660],[1960,-651],[1919,-627],[1820,-602],[1752,-575],[1679,-539],[1638,-495],[1557,-482],[1503,-455],[1470,-463],[1430,-439],top]
const westRidge=[west,[513,-1012],[550,-1023],[561,-1041],[590,-1027],[685,-1006],[734,-1001],[773,-974],[813,-913],[842,-838],[906,-741],[971,-634],[1026,-607],[1081,-570],[1141,-545],[1220,-546],[1244,-528],[1262,-475],[1290,-433],[1338,-410],[1363,-396],top]
const descent=[top,[1370,-386],[1330,-355],[1324,-299],[1328,-231],[1342,-162],[1364,-114],[1369,-58],south]
const southern=[south,[1389,62],[1364,112],[1327,184],fork]
const southeast=[south,[1457,58],[1497,123],[1550,182],[1643,230],[1698,301],[1760,319],[1831,279],[1932,292],[2024,306],[2127,328],[2204,324],[2291,367],[2371,412],[2444,421],[2489,406],[2577,404],[2654,435]]
const eastern=[east,[2096,-942],[2140,-982],[2231,-1006],[2297,-1042],[2379,-1017],[2460,-993],[2481,-1027],[2520,-1034],[2660,-1003],[2787,-1009],[2912,-1041],[3027,-1021],[3064,-970],[3044,-905],[3014,-840],[3001,-787],[3007,-707],[3027,-627]]
export const hikes=[
 ['용궁사',trail],['서북 능선',westRidge],
 ['하늘고등학교',[[364,-716],[397,-766],[390,-831],[414,-878],[452,-917],west]],
 ['운서동',[[371,-1097],[388,-1047],[407,-1011],west]],
 ['남쪽 능선',descent],['남쪽 삼거리',southern],
 ['운서초등학교',[fork,[1247,327],[1197,395],[1140,441],[1096,506],[1072,547],[1067,592],[1071,629]]],
 ['남쪽 숲길',[fork,[1292,332],[1271,422],[1279,493],[1281,552]]],
 ['영종중학교 방면',southeast],['운남동 능선',eastern],['백운산전망대',[descent[2],[1300,-348],lookout]],
 ['백운사',[fork,[1332,270],[1362,285],[1390,287],[1422,303],[1460,308],[1498,323],[1533,321],[1564,332],[1590,340],[1608,345],[1628,345]]]
]
export const mountainSites=[
 {label:'백운산',key:'baegunsan',x:1400,z:-400,offset:-28,spawn:[1402,255,-393,-1.70]},
 {label:'백운사',key:'baegunsa',x:1628,z:341,offset:24,spawn:[1629,0,345,-1.54,.13],arrival:[1641,369]},
 {label:'용궁사',key:'yonggungsa',x:2240,z:-730,offset:28,spawn:[2238,44,-727,-1.13,.12]}
]
export const hikingStarts=new Map([
 ['haneul',[hikes[2][1][0],hikes[2][1][1]]],
 ['unseo',[hikes[6][1].at(-3),hikes[6][1].at(-4)]],
 ['south',[south,descent.at(-2)]],
 ['lookout',[lookout,[1270,-300]]],
 ['approach',approach.slice(1,3)],
 ['east',[east,trail[trail.indexOf(east)+1]]]
])
export function hikingInfo(x,z){
 if(inHermitage(x,z))return ['백운사','대웅전 · 종각 · 지장전']
 const d=Math.hypot(x-1400,z+400)
 if(d<40)return ['백운산 정상','백운정 · 정상 데크']
 if(Math.hypot(x-1280,z+330)<15)return ['백운산전망대','정상 방면 ↗']
 let best=Infinity,label='',remaining=0
 // Sum distances from each branch back to the summit along the connected centreline.
 for(const route of routes){
  const {name,a,b,len,base}=route
  const t=Math.max(0,Math.min(1,((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/(len*len)))
  const dist=(x-a[0]-t*(b[0]-a[0]))**2+(z-a[1]-t*(b[1]-a[1]))**2
  if(dist<best){best=dist;label=name;remaining=base+t*len}
 }
 const temple=Math.hypot(x-2240,z+730)<65
 return [temple?'용궁사':best<144?'백운산 · '+label:'백운산 산길',best<144?'정상까지 약 '+Math.round(remaining)+' m':'정상 직선거리 '+Math.round(d)+' m']
}
const distances=new Map([[top,Math.hypot(6,11)]]),routes=[]
for(const [name,points] of hikes){
 const path=distances.has(points[0])?points:points.slice().reverse()
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],base=distances.get(a),len=Math.hypot(a[0]-b[0],a[1]-b[1])
  routes.push({name,a,b,len,base});distances.set(b,base+len)
 }
}
// Coordinates shared by the temple meshes and pedestrian collision.
export const halls=[[2249,-748,16,9,'대웅보전'],[2216,-748,7.7,5.6,'관음전'],[2231,-748,7.7,5.6,'삼성각'],[2210,-719,13,7,'요사채'],[2265,-747,7.5,5.5,'칠성각'],[2270,-734,6.3,5,'용황각']]
export const zelkovas=[[2222,-719],[2250,-706]]
export const hermitageHalls=[[1629,328,12,6,'대웅전'],[1616,328,7,5,'지장전'],[1643,331,4,4,'종각']]
export const inHermitage=(x,z)=>Math.abs(x-1628)<32&&Math.abs(z-341)<24
export function templeFloor(x,z){
 if(Math.abs(x-1400)<=11&&z>=-384&&z<=-374.3)return 255.9
 if(Math.abs(x-1400)<1.65&&z>=-386.1&&z< -384)return 255+.15*Math.min(6,1+Math.floor((z+386.1)/.35))

 if(x>=2209&&x<=2238&&z>=-758&&z<=-741)return 46.24
 if(Math.abs(x-2223.5)<2.35&&z> -741&&z< -736.1)return 44+.16*Math.ceil((-736.1-z)/.35)
 if(Math.abs(x-2249)<9.2&&z>=-753.5&&z<=-742)return 45.2
 if(Math.abs(Math.abs(x-2249)-5.5)<1.76&&z> -742&&z< -739.2)return 44+.15*Math.ceil((-739.2-z)/.35)
 return 0
}
export function mountainBlocked(x,z){
 if(inHermitage(x,z))return hermitageHalls.some(([u,v,w,d])=>Math.abs(x-u)<w/2+.4&&Math.abs(z-v)<d/2+.4)||Math.abs(x-1643)<2.65&&Math.abs(z-338)<1.1
 if(Math.abs(x-1280)<5.3&&Math.abs(z+325.6)<.32)return true
 if(Math.abs(x-1400)<11.3&&Math.abs(x-1400)>1.65&&Math.abs(z+384)<.22)return true
 if(Math.abs(Math.abs(x-1400)-11)<.26&&z>=-384&&z<=-374.3)return true
 if(Math.abs(Math.abs(x-1280)-5)<.23&&z>=-333&&z<=-325.6)return true

 return (Math.abs(Math.abs(x-2249)-2.17)<1.32&&Math.abs(z+741.06)<.52)||zelkovas.some(([a,b])=>Math.hypot(a-x,b-z)<3.04)||Math.hypot(x-2223.5,z+755)<1.9||Math.hypot(x-2256,z+722)<1.19||
 (Math.abs(x-1400)<11.25&&Math.abs(z+374.3)<.35)||
 halls.some(([u,v,w,d])=>Math.abs(x-u)<w/2+.3&&Math.abs(z-v)<d/2+.3)||
 Math.hypot(x-1400,z+400)<1.35
}
