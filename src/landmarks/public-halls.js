import {annex,dongOne,dongTwo,health,office,officeAnnex,yeongjongDong,yongyu,yongyuCenter} from '../regions/coast-sites.js'
import {healthHall} from './health-hall.js'
import {officeHall} from './office-hall.js'
import {officeAnnexHall} from './office-annex-hall.js'
import {dongTwoHall} from './dong-two-hall.js'
import {dongOneHall} from './dong-one-hall.js'
import {yeongjongDongHall} from './yeongjong-dong-hall.js'
import {yongyuHall,yongyuCenterHall} from './yongyu-hall.js'

export const publicHalls=new Map([
 [health,n=>healthHall(health,n)],[annex,n=>healthHall(annex,n)],
 [office,officeHall],[officeAnnex,officeAnnexHall],[yongyu,yongyuHall],[yongyuCenter,yongyuCenterHall],[yeongjongDong,yeongjongDongHall],[dongOne,dongOneHall],[dongTwo,dongTwoHall]
])
export const publicSites=[...publicHalls.keys()]
// Entrance area in the building's own axes: half width, nearest and farthest depth in metres.
const doors=new Map([
 [office,[5,0,20]],[officeAnnex,[5,9,21]],[dongTwo,[5,12,31]],[dongOne,[5,9,46]],[yeongjongDong,[5,5,26]],[yongyuCenter,[5,5,20]],[yongyu,[5,5,16]]
])
export function publicDoor(p){
 return publicSites.find(site=>{
  const dx=p.x-site.x,dz=p.z-site.z,c=Math.cos(site.r),s=Math.sin(site.r)
  const x=dx*c-dz*s,z=dx*s+dz*c
  const [width,near,far]=doors.get(site)??[6,6,36]
  return Math.abs(x)<width&&z>near&&z<far
 })
}
