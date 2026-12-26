// Paradise City interior, condensed. The order of the rooms follows the resort:
// lobby, WOW Space, Paradise Walk, Plaza, then Art Space and Wonderbox. Sizes,
// shops and furniture are illustrative. Metres; -Z leads away from the doors.
import {hotel,place} from './paradise-layout.js'
const {sin,cos,PI,hypot,atan2}=Math
export const rotunda={x:0,z:-24,r:15}
export const stairs={from:-.5,to:-2.3,r:11.4,rise:6}
export const around=(r,t)=>[rotunda.x+r*sin(t),rotunda.z-r*cos(t)]
export const rooms=[
 {id:'lobby',label:'호텔 로비',hint:'금빛 날개 · 프런트 · 라운지',x:0,z:8.15,yaw:-PI/2},
 {id:'wow',label:'와우 스페이스',hint:'원형홀 · 크리스털 샹들리에',x:0,z:-12.6,yaw:-PI/2,pitch:.5},
 {id:'walk',label:'파라다이스 워크',hint:'색이 바뀌는 빛의 복도',x:0,z:-46,yaw:-PI/2},
 {id:'plaza',label:'플라자 광장',hint:'접힌 천장 · 상점가 · 미디어 화면',x:0,z:-88,yaw:-PI/2,pitch:.24},
 {id:'art',label:'아트 스페이스',hint:'키네틱 전시 · 황금 물결',x:-34.5,z:-99.5,yaw:PI},
 {id:'wonderbox',label:'원더박스',hint:'밤의 놀이공원',x:35,z:-129.5,yaw:0}
]
export const roomAt=(x,z)=>z>-10?0:z>-38.8?1:z>-82?2:x<-32?4:x>32?5:3
// Street doors, and the one each room leads back to.
const [hx,hz]=place(0,3)
const doors=[{x:hx,z:hz,yaw:atan2(cos(hotel.a),sin(hotel.a)),room:0},{x:-3703,z:5786,yaw:-PI/2,room:3},{x:-3722,z:5907,yaw:0,room:5}]
export const exitFrom=(x,z)=>doors[[0,0,0,1,1,2][roomAt(x,z)]]
export const entryNear=p=>rooms[doors.reduce((a,b)=>hypot(a.x-p.x,a.z-p.z)<=hypot(b.x-p.x,b.z-p.z)?a:b).room]

// [kind, x, z, yaw]. Yaw is the way a sitter faces.
export const furniture=[
 ['sofa',18,1,-PI/2],['sofa',25,1,-PI/2],['chair',21.5,3.2,-PI/2],['chair',14.2,3.2,-PI/2],['table',18,-.9,0],['table',25,-.9,0],['chair',29,4.8,PI],
 ['sofa',-14,4.9,-PI/2],['sofa',-21,4.9,-PI/2],['table',-14,2.9,0],['table',-21,2.9,0],['chair',-12.1,1.2,PI/2],['chair',-16,1.2,PI/2],['chair',-19,1.2,PI/2],['chair',-23,1.2,PI/2],['chair',-28.6,4.6,0],['table',-26.8,4.6,0],['chair',-25,4.6,PI],
 ...[1,1.35,2.02,2.35].map(t=>{const [x,z]=around(10.9,t);return ['teal',x,z,atan2(rotunda.z-z,rotunda.x-x)]}),
 ...[[-20,-138],[-13,-141],[-6,-138],[1,-142],[8,-138],[15,-141]].flatMap(([x,z])=>[['bistro',x,z,0],['cafe',x-1.15,z,0],['cafe',x+1.15,z,PI]]),
 ['cart',-15,-119,0],['cart',-6,-116,0],['cart',-15,-128,0],['cart',-5,-129,0],
 ['planter',14,-96,0],['planter',22,-96,0],['planter',-14,-93,0],['planter',-22,-93,0],
 ['tram',18,-122,0]
]
const size={sofa:[1.25,.55],chair:.48,teal:.52,table:.5,bistro:.42,cafe:.32,cart:[1.2,.75],planter:[1.6,.8],tram:[2.1,5]}
export const seats=furniture.filter(([k])=>['sofa','chair','teal','cafe'].includes(k)).map(([,x,z,yaw])=>({x,z,yaw}))
export const rides={carousel:[52,-129.5,5.6],wheel:[68.5,-129.5],cups:[42.5,-143,4.6],swing:[60,-117.5,4],tent:[42,-117,4.2],coaster:[60,-144,5]}
export const plinth=[0,-60,.75,9]

// Walkable floor, already clear of the walls. Rectangles are x0, x1, z0, z1.
const floors=[
 [-8.6,8.6,-5.5,11.5],[8,10.5,-3.4,5.4],[-10.5,-8,-3.4,5.4],[9.5,30.4,-5.5,7.5],[-30.4,-9.5,-5.5,7.5],
 [-2.4,2.4,-12,-5],[-2.4,2.4,-40,-36],[-4,4,-83.5,-38.7],[-31.2,31.2,-151.2,-82.8],
 [-33.2,-30.7,-101.3,-97.7],[-57.4,-32.8,-113.2,-88.8],[30.7,33.2,-131.3,-127.7],[32.8,73.2,-151.2,-110.8]
]
// Circles x, z, r or boxes x, z, half width, half depth.
export const blocks=[
 [0,0,1.15],[16,-3.5,2.7,.5],[23.5,-3.5,2.7,.5],[-20.5,-3.2,4.2,.6],[-20.5,-5.3,4.2,.35],
 ...[-9,9].flatMap(x=>[[x,-.9,.45,.45],[x,2.9,.45,.45]]),
 [rotunda.x,rotunda.z,4.3],
 ...Array.from({length:13},(_,i)=>[...around(stairs.r,stairs.from+(stairs.to-stairs.from)*i/12),1.4]),
 plinth,[9,-110,.7],[-45,-101,4.9],
 rides.carousel,[...rides.wheel,3.2,6],rides.cups,rides.swing,rides.tent,rides.coaster,
 ...furniture.map(([k,x,z,yaw])=>{const s=size[k];if(!s.length)return [x,z,s];const turn=Math.abs(sin(yaw))<.5&&k==='sofa';return [x,z,...(turn?[s[1],s[0]]:s)]})
]
export function free(x,z){
 if(!(hypot(x-rotunda.x,z-rotunda.z)<12.8||floors.some(([a,b,c,d])=>x>=a&&x<=b&&z>=c&&z<=d)))return false
 return !blocks.some(b=>b.length===3?hypot(x-b[0],z-b[1])<b[2]+.27:Math.abs(x-b[0])<b[2]+.27&&Math.abs(z-b[1])<b[3]+.27)
}
