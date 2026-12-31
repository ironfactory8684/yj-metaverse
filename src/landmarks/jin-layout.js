import {plazaDeck,deckFloor,level as deckLevel} from './plaza-deck.js'
import {entryPaths,entryHeight} from './monument-entry.js'
import {railSign,atRailSign,office,toilets,wheel,shelter,plazaBlocked} from './rail-layout.js'
import {deckHeightAt,gateFloor,museumLocal,museumRise,approach,ticketWalk} from './history-approach.js'
// Metres relative to Taepyeongnu. North is negative z.
// Rail bike station to the eastern quay, traced from the measured satellite route.
export const jinCoast=[[-314,144],[-287,155],[-273,160],[-259,164],[-249,158],[-237,148],[-226,128],[-216,113],[-207,106],[-191,99],[-166,90],[-144,84],[-113,76],[-95,71],[-69,66],[-43,60],[-19,55],[10,54],[28,54],[46,44],[66,33],[83,23],[91,16],[91,-7],[88,-23.45]]
// Retaining wall separating the lower rail plaza and waterfront from the museum.
export const museumWall=[[-306,54],[-306,111],[-303,128],[-303,144],[-286,152],[-272,157],[-259,161],[-251,155],[-240,146],[-229,126],[-219,111],[-209,103],[-193,96]]
export function nearLine(line,x,z,gap){
 for(let i=1;i<line.length;i++){
  const [a,b]=line[i-1],dx=line[i][0]-a,dz=line[i][1]-b
  const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
  if((x-a-dx*t)**2+(z-b-dz*t)**2<gap*gap)return true
 }
 return false
}
export const seawardRail=jinCoast.slice(0,12).map(([x,z],i)=>{
 const [a,b]=jinCoast[Math.max(0,i-1)],[c,d]=jinCoast[Math.min(i+1,11)]
 const scale=2.06/Math.hypot(c-a,d-b)
 return [x-(d-b)*scale,z+(c-a)*scale]
})
// Control points from the yellow overlay, in metres east and south of Taepyeongnu.
// Only round bends, retaining the exact end points of each branch.
function curve(points){
 const out=[points[0]]
 for(let i=1;i<points.length-1;i++){
  const [x,z]=points[i]
  const trim=([u,v])=>{
   const t=Math.min(.44,5/Math.hypot(u-x,v-z))
   return [(u-x)*t,(v-z)*t]
  }
  const [a,b]=trim(points[i-1]),[c,d]=trim(points[i+1])
  for(let j=0;j<=5;j++){
   const t=j/5,s=1-t
   out.push([x+a*s*s+c*t*t,z+b*s*s+d*t*t])
  }
 }
 out.push(points.at(-1))
 return out
}
const hub=[-244,-40],west=[-280,-29],fork=[-320,-133],cross=[-261,-117]
const crest=[-115,-44],top=[-198,20],bend=[-143,21],south=[-65,18]
const clearing=[-205,-8],junction=[-109,-3],spur=[-143,-22]
export const forestLoop=curve([west,[-305,-44],[-331,-60],[-341,-76],[-348,-100],[-347,-115],[-339,-123],[-325,-129],fork])
const forestPaths=[
 curve([fork,[-316,-149],[-305,-151],[-296,-146],[-279,-128],cross]),
 curve([fork,[-325,-123],[-324,-111],[-316,-99],[-300,-78],[-286,-71],[-272,-64],[-258,-50],hub]),
 curve([fork,[-309,-131],[-301,-123],[-284,-113],[-269,-99],[-259,-96]]),
 curve([[-286,-71],[-281,-84],[-269,-99]]),
 curve([[-262,-164],[-264,-151],cross,[-259,-96],[-255,-55],hub]),
 curve([[-264,-154],[-230,-154],[-228,-162]]),
 curve([cross,[-245,-110],[-214,-111],[-204,-108],[-193,-98],[-179,-89],[-167,-75],[-145,-74],[-134,-62],[-121,-54],crest]),
 curve([[-330,-143],fork]),curve([west,[-274,-35],[-252,-35],hub]),
 curve([[-273,25],[-268,19],[-281,-20],west])
]
export const parkSteps=[[-166,90],[-166,88],[-166,70],[-166,67]]
export const tierRise=.38
const bowlRise=.12+9*tierRise
export const stageBase=museumRise+.14-bowlRise
export const stageLip=.26
export const stepRise=stageBase/48,stepDepth=18/48
export const parkingLink=[[-319,45],[-321,5],[-312,-5]]
// Measurement reference, not a paved diagonal.
export const theatreLine=[[-247,81],[-182,11.31]]
export const theatrePath=curve([[-247,81],[-245,75],[-237,70],[-219,66],[-201,63],[-191,49],top])
export const gardenPaths=[
 [[-219,66],[-225,48],[-212,33],top],
 [[-212,33],[-201,33],[-214,44],[-191,49],[-223,51],[-201,63]],
 [[-219,66],[-215,76],[-206,72],[-201,63]],
 [[-215,76],[-235,88],[-247,81]],
 [[-235,88],[-246,104],[-265,129],[-271,136]],
 [[-265,129],[-292,110]]
]
export const aisle=curve([clearing,[-200,7],top,[-191,49],[-183,64],[-166,57],[-166,67]])
export const upperWalk=curve([top,[-186,9],[-171,6],[-161,8],bend,[-129,25],[-103,24],south,[-45,15],[-12,17],[0,15],[21,7],[31,-3],[31,-23],[25,-34],[13,-41],[-14,-46],[-36,-46]])
// Outer edge of the curved promenade, continuing around the eastern headland.
export const pavilionWall=curve([[-39,20],[-16,21],[0,19],[13,15],[23,10],[34,-1],[35,-12],[35,-24],[29,-36]])
export const northWalk=curve([hub,[-214,-47],[-188,-51],[-153,-51],[-131,-39],crest,[-96,-56],[-81,-55],[-63,-50]])
export const plazaBeds=[...entryPaths,...plazaDeck]
export const meadowPaths=[
 curve([bend,[-136,10],junction,[-94,-8],[-62,-9]]),
 curve([junction,[-91,9],south]),
 curve([[-49,0],[-34,-3],[-16,0]]),
 curve([clearing,[-171,-22],[-154,-20],spur,[-115,-27],[-109,-30],[-78,-28],[-64,-35]]),
 curve([crest,[-106,-35],[-97,-35],[-86,-41],[-78,-28]]),
 [[-106,-35],[-109,-30]],[[-86,-41],[-82,-45]],
 curve([spur,[-136,-15],junction]),[[-136,-15],[-139,-1],[-120,4]],
 [[-214,-47],[-205,-8]],[[-188,-51],[-188,-16]],[[-161,-51],[-171,-22]]
]
export const eastStageWalk=curve([[-157,44],[-146,44],[-124,49],[-111,47],[-95,38],[-73,34],south])
export const jinPaths=[
 forestLoop,...forestPaths,northWalk,upperWalk,...plazaBeds,...meadowPaths,
 curve([hub,[-228,-27],clearing]),[hub,[-246,-23]],
 aisle,theatrePath,...gardenPaths,
 [[-171,6],[-168,23],[-161,42],[-157,44]],
 eastStageWalk,
 [[-166,57],[-165,48],[-157,44]],
 [[0,-44],[0,-31]],[[13,-41],[17,-42]],
 jinCoast,parkSteps,approach,ticketWalk,parkingLink,
 [[-323,141],[-314,144]]
]
export const jinPoints=[
 ['영종역사관',-258,98],['역사관 주차장',-295,19],['레일바이크 입구',railSign.x,railSign.z],['레일바이크 매표소',office.x,office.z],['광장 화장실',toilets.x,toilets.z],['정자',...shelter],['바퀴 조형물',...wheel],['승강장',-335,155],['숲체험장',-288,-55],['야외무대',-157,52],['중앙광장',-51,-40],['태평루',0,0],['영종진해변',32,67],['화장실',17,-45],['해안산책로',-113,76]
]
export function nearPath(x,z,gap){
 return jinPaths.some(line=>nearLine(line,x,z,gap))
}
export function jinHill(x,z){
 if(x> -205&&x< -140&&Math.abs(z)<6){
  const k=Math.min(1,(x+205)/10,(-140-x)/10)
  z*=1-k*Math.min(1,(6-Math.abs(z))/3.5)
 }
 const r=Math.hypot(x/(x<0?310:92),z/62)
 const slopeWidth=Math.min(12,Math.max(0,(Math.abs(x)-33)*1.2))
 const edge=z<=25-slopeWidth?16:12-(z-25)*.34+4*Math.max(0,(25-z)/Math.max(.01,slopeWidth))
 const bank=Math.min(16,edge,30-31*r,Math.max(0,(x+288-.67*z)*.46)+Math.max(0,z-43)*.24+Math.max(0,-z-10)*.44)
 const plaza=Math.min(15,23-.36*Math.hypot(x+51,z+40))
 const bowl=Math.hypot(x+157,z-52)
 const forest=Math.min(5.2,12-Math.hypot((x+282)*.25,(z+54)*.24))
 const entry=Math.min(10,17-.38*Math.hypot(x-17,z+45))
 // Continuous lawn between the two walks, dropping away beyond the coastal bend.
 const lawn=Math.min(15,15+(x+96)*.095,15+(z+54)*.42,15+(25-z)*.56,15+(32-x)*.53)
 const court=Math.min(16,16+(z+31)*.14,16+(16-Math.abs(x))*.52,16+(13-z)*.86,16+(z+39)*.52)
 const h=Math.max(court,lawn,forest,entry,Math.min(bank,15+Math.max(0,Math.hypot(x+51,z+40)-16)*.2),plaza)
 const t=Math.min(1,Math.max(0,(bowl-30)/20))
 const angle=Math.abs(Math.atan2(52-z,-157-x)-.68)
 const shoreLimit=x>=-190&&x<=74&&z>25?Math.max(-.36,((x< -166?92.2+(-166-x)*.31:beachStart(x))-z)*.65):16
 const stairCut=Math.max(0,88-z)*stepRise/stepDepth+Math.max(0,Math.abs(x+166)-2.5)*1.2-(z>70&&z<88?.24:0)
 let surface=Math.max(museumBank(x,z),-.36,Math.min(16,stairCut,shoreLimit,stageBase*(1-t)+h*t))
 if(x< -250&&z<43&&z> -60){
  // Keep both lanes flat, with a short planted bank outside the parking rows.
  const east=x+302-(z+18)*29/42
  surface=Math.min(surface,Math.max(-.36,(east-12)*.6,(z-36)*.6,(-z-30)*.6))
 }
 if(x>=-270&&x<=-154&&z>=-12&&z<=105){
  const [[a,b],[u,v]]=theatreLine
  const dx=u-a,dz=v-b
  const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
  const lateral=Math.hypot(x-a-dx*t,z-b-dz*t)
  // Keep the garden terrace level up to the aisle, clear of the seating bowl.
  const garden=Math.max(-229-x,x+194,28-z,z-64,(-x-z-173)*.71)
  const blend=Math.min(1,Math.max(0,Math.min((lateral-9)/14,garden/9)))
  const level=museumRise+.14*t
  surface=level+(surface-level)*blend*blend*(3-2*blend)
  // Fill the adjoining saddle down to the stage without covering the stands.
  const fill=Math.min(8,8+(x+239)*.34,8+(73-z)*.46,8+(z-46)*.38,8+(-185-x)*.46)
  surface=Math.max(surface,fill)
 }
 if(x< -255&&z>39&&z<68){
  const dist=Math.max(0,Math.abs(x+265)-3.1,48-z,z-57)
  surface=Math.min(surface,.4+Math.min(1.5,Math.max(0,z-48)*.375)+dist*.9)
 }
 if(z< -36&&x< -65){
  const ridge=Math.min(7.5,5.2+(x+282)*.055,(x+362)*.34,(z+170)*.43,(-z-36)*.3,(-x-65)*.24)
  surface=Math.max(surface,ridge)
 }
 if(z< -54&&x> -106&&x<16){
  const edge=Math.max(0,-85-x,x+3)
  const grade=Math.max(-.36,(z+75)*.75-1.48)+edge*.48
  surface=Math.min(surface,grade+Math.max(0,z+56)*1.6)
 }
 // Taper the adjoining paths into the low seaward landings.
 if(x> -105&&x< -17&&z> -30&&z<49){
  const fringe=Math.max(0,(-67-x)/38,(x+42)/25,(z-19)/30,(-25-z)/5)
  const blend=fringe*fringe*(3-2*fringe)
  const clearance=.08+.22*Math.min(1,Math.max(0,(z+25)/4),Math.max(0,(16-z)/4))
  surface=Math.min(surface,deckLevel(z)-clearance+blend*5.4)
 }
 // The last seating tier meets the museum terrace. The side walks
 // climb away from the low apron, leaving the stair landing level.
 if(bowl<39){
  const fan=Math.min(1,Math.max(0,(1.48-angle)/.55))
  const rise=Math.min(bowlRise,Math.max(0,(bowl-12.7)*tierRise/1.8))
  const west=Math.min(bowlRise,Math.max(0,(-x-167)*.14))
  const grade=stageBase+Math.max(fan*rise,west)
  const mix=Math.min(1,Math.max(0,(bowl-29)/10,(z-68)/11))
  surface=Math.min(shoreLimit,grade+(surface-grade)*mix*mix*(3-2*mix))
 }
 if(x> -154&&x< -64&&z>12&&z<67){
  // Follow the eastern bend up to the lower landing of the timber deck.
  const center=x< -124?44+(x+146)*.21:x< -111?49:x< -95?38-(x+95)*.69:Math.min(38-(x+95)*.19,33-(x+73)*1.875)
  const blend=Math.min(1,Math.max(0,(x+154)/8),(-64-x)/6,Math.max(0,(12-Math.abs(z-center))/8))
  const grade=stageBase+Math.min(11.06-stageBase,Math.max(0,(x+146)*(11.06-stageBase)/73))
  surface+=(grade-surface)*blend*blend*(3-2*blend)
 }
 // Narrow shelf behind the sail roof, then a continuous bank down to the sea.
 if(x> -179&&x< -98&&z>52){
  const crest=62+8*Math.max(0,Math.min(1,(-x-155)/9))-Math.max(0,x+148)*.21
  const shore=88-(x+166)*.245
  const t=Math.max(0,Math.min(1,(z-crest)/(shore-crest)))
  const weight=Math.min(1,(x+179)/9,(-98-x)/12,Math.max(0,(z-crest+3)/3))
  const bank=(stageBase+Math.max(0,x+146)*.076)*(1-t*t*(3-2*t))
  surface+=(bank-surface)*weight
 }
 // Level crossfall across the upper promenade, with a sloping stone face below it.
 if(x>=-43&&x<=83&&z>15){
  const d=z-promenadeZ(x)
  const mix=Math.min(1,Math.max(0,(d+8)/5))
  const grade=promenadeHeight(x)*Math.min(1,Math.max(0,(3.42-d)/1.32))-.4*Math.min(1,Math.max(0,d-3.42))
  surface+=(grade-surface)*mix
 }
 if(x>=-194&&x< -162&&z>92+(-166-x)*.32)surface=Math.min(surface,-.4)
 if(x>=-162&&x<=74&&z>30&&z>beachStart(x)+3.4)surface=Math.min(surface,-.4)
 return Math.min(surface,stairCut)
}
export function jinFloor(x,z,previous){
 const deck=deckFloor(x,z)
 if(deck!==undefined)return deck
 if(x>=-115&&x<=-41&&nearLine(jinCoast.slice(12,16),x,z,1.67))return Math.max(0,jinHill(x,z))+.135
 const entry=entryHeight(x,z)
 if(entry!==undefined)return entry
 if(Math.abs(x+166)<1.6&&z<=88&&z>70)return Math.ceil((88-z)/stepDepth)*stepRise
 if(x< -261&&x> -284&&z>115&&z<131){
  const [u,v]=museumLocal(x,z)
  if(Math.abs(u)<1.73&&v< -28.44&&v> -32.62)return deckHeightAt(v)
 }
 const stair=gateFloor(x,z)
 if(stair!==undefined)return stair
 if(Math.abs(x)<16&&z>=-31&&z< -7)return 16.075
 if(Math.abs(x)<8.6&&Math.abs(z)<5.6){
  const {x:middle,half,start,end,tread,open}=pavilionStair
  if(Math.abs(Math.abs(x)-middle)<half&&z>=start&&z<end&&(z>=open||previous<18))
   return 16.08+Math.min(18,Math.floor((z-start)/tread)+1)*3.12/18
  return previous<18?16.08:19.2
 }
 if(Math.hypot(x+51,z+40)<16)return 15.14
 const d=Math.hypot(x+157,z-52),a=Math.atan2(-(z-52),-(x+157))
 if(d<8)return stageBase+stageLip
 if(d>=11&&d<29&&Math.abs(a-.68)<.91)return stageBase+.12+tierRise*Math.min(9,Math.floor((d-11)/1.8))
 return undefined
}
export function jinBlocked(x,z,y){
 if(x>=-40&&x<=36&&z>=-37&&z<=22&&nearLine(pavilionWall,x,z,.63))return true
 if(x< -335&&atRailSign(x,z))return true
 if(Math.abs(x-17)<4.6&&Math.abs(z+45)<2.7)return true
 if(Math.hypot(x+51,z+40)<2.5)return true
 const [u,v]=museumLocal(x,z)
 if(Math.abs(x+265)>2&&Math.abs(x+265)<2.8&&Math.abs(z-53)<.4)return true
 if(Math.abs(u)<9.3&&v> -16.4&&v<10.75)return true
 if(Math.abs(v-16)<.74&&[-10.6,2.5,10.6].some(a=>Math.abs(u-a)<.74))return true
 if(Math.abs(u-12.05)<3.2&&Math.abs(v+3.4)<2.1)return true
 if(x< -190&&z>52&&nearLine(museumWall,x,z,.68))return true
 if(z>90&&x< -191&&nearLine(seawardRail,x,z,.49))return true
 if(x< -305&&z>110&&plazaBlocked(x,z))return true
 return pavilionBlocked(x,z,y)
}
// Two stairs climb towards the sea under the end bays, as in scripts/taepyeongnu-kit.py.
const pavilionStair={x:6.05,half:.6,start:-3.4,end:1.46,tread:.27,open:-2.5}
function pavilionBlocked(x,z,y){
 const u=Math.abs(x),v=Math.abs(z),up=y>=18
 if(u>9||v>6)return false
 if(up&&(u>8.25&&u<9||v>5.25&&v<6))return true
 // Granite posts below, timber columns above.
 const gap=up?.36:.55
 for(const a of [1.65,4.95,7.2])for(const b of [0,2.1,4.2]){
  const outer=a===7.2||b===4.2
  if((outer||!up&&b===2.1)&&Math.abs(u-a)<(outer?gap:.42)&&Math.abs(v-b)<(outer?gap:.42))return true
 }
 const {x:middle,half,start,end,open}=pavilionStair,side=Math.abs(u-middle)
 if(side>=half&&side<half+.16&&z>start&&z<end)return true
 return side<half&&(up?z>open-.2&&z<open&&y>19:z>=end&&z<end+.16)
}

// Approximate terrace above the parking approach, in local metres.
function museumBank(x,z){
 if(x< -316||x> -184||z<43||z>141)return -.36
 const [u,v]=museumLocal(x,z)
 const rear=Math.max(0,Math.abs(u)-12.6,-28.6-v,v+16)
 const t=Math.min(rear/6,Math.max(0,(Math.abs(x+250)-31)/20,(75-z)/32,(z-122)/19))
 if(t>=1)return -.36
 const shoreline=116-(x+200)*2.15
 // Keep the shoreline at the foot of the embankment.
 const apron=Math.max(0,Math.min(1,(.65*(128-z)-x-229)/7))
 return Math.min(apron*museumRise*(1-t*t*(3-2*t)),(shoreline-z-6)*.35)
}

export function promenadeZ(x){
 for(let i=16;i<=21;i++){
  const [a,b]=jinCoast[i-1],[u,v]=jinCoast[i]
  if(x<=u)return b+(v-b)*(x-a)/(u-a)
 }
 return 23
}
export function promenadeHeight(x){
 const t=Math.min(1,Math.max(0,(x+43)/26),(83-x)/17)
 return 1.48*t*t*(3-2*t)
}

// Follow the island mesh just inland of its edge so sand covers the seam.
const coast=[[-169,98],[-95,78],[-19,62],[28,61],[103,20]]
export function beachStart(x){
 const i=coast.findIndex(([u])=>u>x)
 const [a,b]=coast[i-1],[c,d]=coast[i]
 return b+(d-b)*(x-a)/(c-a)-5
}
export function beachWidth(x){
 return 10+Math.min(1,(x+162)/43,(74-x)/35)*(29+4*Math.sin(x*.061)+1.2*Math.cos(x*.21))
}
export function beachHeight(x,z){
 if(x< -162||x>74||z<30||z>139)return
 const d=z-beachStart(x),w=beachWidth(x)
 if(d<0||d>w+.00001)return
 if(x>=-43&&d<5){
  const slope=promenadeHeight(x)*Math.min(1,Math.max(0,(promenadeZ(x)+4-z)/1.76))
  return Math.max(slope,.025+d*.052)
 }
 if(d<5)return .025+d*.052
 const t=(d-5)/(w-5)
 return .285-2.18*t+.062*Math.sin(13*t+x*.23)*Math.sin(Math.PI*t)
}
