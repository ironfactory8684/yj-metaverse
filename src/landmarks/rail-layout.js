// Park metres, north up. The wheel is the reference for the annotated aerial view.
export const wheel=[-331,132]
export const shelter=[-345,124]
export const office={x:-320,z:123.5,r:.08,length:12.6}
export const toilets={x:-312.2,z:136.15,r:.98,length:10.8}
export const platformShift=-21
export function plazaBlocked(x,z){
 if(Math.hypot(x-wheel[0],z-wheel[1])<2.22)return true
 for(const {x:a,z:b,r,length} of [office,toilets]){
  const u=(x-a)*Math.cos(r)-(z-b)*Math.sin(r)
  const v=(x-a)*Math.sin(r)+(z-b)*Math.cos(r)
  if(u> -3.7&&u<3.5&&Math.abs(v)<length/2+.22)return true
  if(Math.abs(u+5.22)<.38&&Math.abs(v-Math.round(v/(length/2))*length/2)<.36&&Math.abs(v)<length/2+.4)return true
 }
 for(const a of [-3,3])for(const b of [-2,2])
  if(Math.hypot(x-shelter[0]-a,z-shelter[1]-b)<.38)return true
 return false
}

// South planting island beside the Gueup-ro driveway. The truss follows the road.
export const railSign={x:-340,z:1.5,r:-Math.atan2(35,8)}
export function atRailSign(x,z){
 const dx=x-railSign.x,dz=z-railSign.z,c=Math.cos(railSign.r),s=Math.sin(railSign.r)
 return Math.abs(dx*c-dz*s)<6.25&&Math.abs(dx*s+dz*c)<1.36
}
