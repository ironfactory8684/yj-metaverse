// Game coordinates in metres. The rider and the segmented cable share one curve.
export const towerX=-8016,towerZ=11541,launch=towerZ+5,span=252
export const lineX=towerX-1.5
export const drop=1.89
export function cableY(distance){
 const t=distance/span
 return 21.75-19.56*t-9*t*(1-t)
}
const accelerate=12,brake=5,cruise=7,peak=span/(cruise+(accelerate+brake)/2)
export const duration=accelerate+cruise+brake
export function zipSample(elapsed){
 const t=Math.max(0,Math.min(duration,elapsed)),left=duration-t
 let distance,speed
 if(t<accelerate){
  speed=peak*t/accelerate
  distance=speed*t/2
 }else if(left<brake){
  speed=peak*left/brake
  distance=span-speed*left/2
 }else{
  speed=peak
  distance=peak*(t-accelerate/2)
 }
 return {x:lineX,y:cableY(distance)-drop,z:launch+distance,distance,speed}
}
export function zipAccess(x,z){
 if(Math.hypot(x-lineX,z-launch-span)<15)return '다시 타기'
 if(Math.hypot(x-towerX,z-towerZ)<12)return '짚라인 탑승'
 if(Math.hypot(x-towerX,z-towerZ)<135)return '짚라인 탑승장'
}
