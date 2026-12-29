// Local +v runs from the station towards the car park.
export const X=2144,Z=-2448,a=.49-Math.PI,c=Math.cos(a),s=Math.sin(a)
export function local(x,z){return [(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]}
export const steps=9,height=steps*.17,wall=46.5,half=2.18,start=wall,flight=steps*.335
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
export function terrace(u,v){
 if(v<wall||v>=96||u<=-51||u>=76)return 0
 return height*ease((u+51)/19)*ease((76-u)/28)*ease((96-v)/24)
}
export function stairHeight(v){
 return height*Math.min(1,Math.max(0,(v-start)/flight))
}
export function driveGround(x,z){
 if(Math.abs(x-X)>130||Math.abs(z-Z)>130)return 0
 return terrace(...local(x,z))
}
