// Equal frontage bays in the 27 m terrace. The order follows increasing street x.
export const terraceShops=[
 {key:'cu',name:'CU',x:70.125},
 {key:'bakery',name:'자연도소금빵',x:76.875},
 {key:'dalim',name:'달임빵',x:83.625}
]
export const shopFacing=-Math.PI/2+.136
export function shopAt(u,v){
 if(v< -12.4||v> -6.45)return
 return terraceShops.find(s=>Math.abs(u-s.x)<3.21)
}
export function shopPlan(key){
 const cu=key==='cu',dalim=key==='dalim'
 const depth=cu?6:4
 // Counter and fixture rectangles are also used to constrain the customer path.
 const fixtures=cu?[[ -1.24,-1,.82,5.4],[1.24,-1,.82,5.4],[-2.47,3.56,1.28,2.1]]
  :dalim?[[0,.74,1.46,1.56],[-2.53,.05,.98,3.9],[2.53,.05,.98,3.9]]
  :[[-2.43,1.25,.76,.91],[2.52,.35,.88,2.6]]
 const clear=(x,z)=>Math.abs(x)<(cu?2.45:2.92)&&z<depth-.31&&z>(cu?-5.02:-.91)&&
  !fixtures.some(([a,b,w,h])=>Math.abs(x-a)<w/2+.23&&Math.abs(z-b)<h/2+.23)
 return {depth,fixtures,clear}
}
