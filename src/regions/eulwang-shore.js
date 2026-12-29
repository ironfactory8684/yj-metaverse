import {createTrees} from '../nature/trees.js'
import {paving} from '../environment/coast-detail.js'

// Ordered northwards from the junction with the approach road.
export const shorelineRows=[
 [[-11222.2,4813.3],[-11240.9,4775.5],['바다횟집','조개구이 · 왕새우','바다 카페'],[]],
 [[-11240.9,4775.5],[-11241,4727.6],['활어회 · 매운탕','해피마트','해물칼국수','한양 조개구이'],[]],
 [[-11241,4727.6],[-11240.2,4710.6],['오션뷰 카페'],[]],
 [[-11240.2,4710.6],[-11230.3,4669.5],['횟집 · 대게','조개구이','카페 테라스'],[]],
 [[-11248,4649.7],[-11287.8,4604.4],['가리비 직화구이','파도 커피','꽃게 해물칼국수','바다소금 빵카페','모둠회 포장','노을 조개구이'],[]]
]

export function beachFront(group,frame,park,kit,sheet,street){
 const timber=0x624639,metal=0x373d42,ivory=0xe9e5dc
 const shore=frame(-11241,4776,-Math.PI/2)
 const {box,p,text}=shore
 const trees=[],seed=i=>(i*.618033989)%1
 for(let i=0;i<87;i++){
  const z=4660+i*2.53
  if(Math.abs(z-4740)<6||Math.abs(z-4773)<6||Math.abs(z-4817)<6)continue
  const x=-11265+Math.sin(i*2.25)*4+(z>4780?Math.min(30,(z-4780)*.52):0)
  trees.push({x,z,h:5+seed(i)*5,y:0,kind:'pine',seed:seed(i+31),scale:1.1+seed(i+7)*.51})
 }
 createTrees()(group,trees,0)
 // The sea-facing bays stop before the road swings back towards the hotels.
 paving(group,-11249,.042,4746,8.1,94,0,true)
 paving(group,-11255,.061,4746,3.85,96,0)
 street.route(shore,-10,66,-13.4)
 street.route(shore,10,78,5.28)
 street.route(shore,-63,28,-58)
 street.route(shore,-63,28,-59.3)
 street.route(shore,-25,43,-40)
 const paint=[0x222731,0xd8d9d5,0x697882,0xf3f0e6,0x293448]
 for(let i=0;i<31;i++){
  if([6,7,8,16,17,18,19,26].includes(i))continue
  const d=-15+i*3
  for(const k of [-1,1])box(d+k*1.47,.062,-8.01,.085,.015,5.8,ivory)
  box(d,.14,-10.49,1.72,.17,.21,metal)
  for(const k of [-1,1])box(d+k*.54,.23,-10.49,.25,.02,.22,0xeeb83e)
  if(i%4===1||i%7===0)continue
  const [x,,z]=p(d,0,-8.12)
  park(group,x,z,(i%3?Math.PI:0)+.045*Math.sin(i),paint[i%5])
 }
 for(const d of [-14,58]){
  box(d,1.45,-11.52,.1,2.9,.1,metal)
  text(d-.07,2.5,-11.52,1.31,1.17,'P','#175792')
 }
 for(let j=-8;j<39;j++){
  const d=j*2
  if(Math.abs(d-4)<4||Math.abs(d-36)<4||Math.abs(d-64)<3)continue
  box(d,.56,-15.7,.13,1.15,.14,timber)
  for(const h of [.24,1.08])box(d+1,h,-15.7,2.03,.099,.12,timber)
  for(let k=1;k<=8;k++)box(d+k/9*2,.66,-15.7,.039,.84,.04,metal)
 }
 for(const d of [4,36,64]){
  paving(group,-11268,.038,4776-d,24,2.8,0)
  for(const k of [-1,1]){
   box(d+k*1.53,.56,-15.7,.17,1.12,.18,timber)
   box(d+k*1.53,1.14,-15.7,.22,.08,.23,ivory)
  }
  text(d+4.6,.64,-15.83,2.64,.49,'을왕리해수욕장','#14587a','white',Math.PI/2)
 }
 for(const d of [-8,17,46,70]){
  for(const k of [-1,1])box(d+k*.79,.29,-14.83,.13,.46,.59,metal)
  for(let k=0;k<4;k++)box(d,.54,-15.07+k*.15,2.1,.093,.138,0x925833)
  for(let k=0;k<3;k++)box(d,.69+k*.145,-14.53,2.1,.12,.09,0x885232)
 }
 for(let j=0;j<4;j++){
  const d=j*29-9
  kit.bar(p(d,0,-11.9),p(d,9.75,-11.9),.136,0x918c81)
  box(d,9.1,-11.9,.11,.14,2.3,metal)
  if(!j)continue
  for(const r of [-12.82,-11.93,-11.03]){
   const wire=t=>p(d-29+t*29,9.23-2.7*t*(1-t),r)
   for(let i=0;i<8;i++)kit.bar(wire(i/8),wire((i+1)/8),.022,metal)
  }
 }
 // Mixed footprints crossing the dry sand, fading towards the water.
 for(let j=0;j<9;j++){
  const z=4709+j*25
  const x=-11285-Math.max(0,4787-z)**2*.0046-Math.max(0,z-4890)*.21
  sheet.flat([x-3,.009,z],Math.PI+.27*Math.sin(j),2.7,31,'tracks',[128,1024],(c,w,h)=>{
   for(let k=0;k<50;k++){
    c.save();c.translate(63+24*Math.sin(k*.13)+(k%2?6:-6),k*20+9)
    c.rotate((k%2?.2:-.2)+.2*Math.sin(k))
    c.fillStyle=k%3?'#b99c78':'#c4ab87'
    for(const [y,r] of [[-2,2.4],[2.6,1.8]]){
     c.beginPath();c.ellipse(0,y,r,2.9,0,0,7);c.fill()
    }
    c.restore()
   }
  })
 }
}
