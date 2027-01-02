import {park,point} from './football.js'
import {shore} from '../transport/rail.js'
import {market,peace} from './unseo-layout.js'
const {cos,sin,PI}=Math
const plaza=shore(875,-53)
export const cloud={key:'cloud',label:'하늘구름광장',x:plaza.x,z:plaza.z,r:PI-plaza.yaw,offset:49}
export const deck={key:'skydeck',label:'씨사이드파크 스카이데크',x:2932,z:1640,r:.32,offset:-18}
export const museum={key:'memorial',label:'인천대교 기념관',x:1330,z:2295,r:.38,offset:23}
export const waterfront=[cloud,deck,museum]
function view(site,x,y,z,a,tilt,name){
 return [site.x+x*cos(site.r)+z*sin(site.r),y,site.z-x*sin(site.r)+z*cos(site.r),a-site.r,tilt,name]
}
// Eye and target in metres along and seaward of the seawall.
export function shoreView(d,b,y,target,offset,h,label,line=shore){
 const p=line(d,b),q=line(target,offset)
 return [p.x,y,p.z,Math.atan2(q.z-p.z,q.x-p.x),.045+(h-y)/Math.hypot(q.x-p.x,q.z-p.z),label]
}
cloud.views=[null,shoreView(770,-44,34,1000,-50,0,'하늘구름광장 전경'),shoreView(951,-52,1.7,929,-87,5,'아치 야외무대'),shoreView(972,-56,2.2,1012,-36,7,'광장전망대')]
deck.views=[null,view(deck,-24,8,-21,.72,-.08,'쌍아치와 해안길'),view(deck,0,5.55,5,1.95,-.09,'스카이데크 바다 전망'),view(deck,45,14,15,-2.84,-.25,'데크 산책로')]
museum.views=[null,view(museum,-27,4,48,-1.08,.3,'기념관 외관'),view(museum,2,18,11,1.99,-.14,'4층 전망'),view(museum,47,35,-44,2.4,-.34,'인천대교와 기념관')]
cloud.spawn=shoreView(953,-49,0,929,-87,4)
deck.spawn=view(deck,0,0,-24,PI/2,.21)
museum.spawn=view(museum,-18,0,57,Math.atan2(-38,18),.31)
export function deckHeight(x,z){
 const u=(x-deck.x)*cos(deck.r)-(z-deck.z)*sin(deck.r)
 const v=(x-deck.x)*sin(deck.r)+(z-deck.z)*cos(deck.r)
 const a=Math.abs(u)
 if(a<=33.5&&Math.abs(v-5*cos(u*.092))<1.64)return 3.86
 if(a>33.5&&a<41&&Math.abs(v+5)<1.76)return Math.max(0,3.86-(a-33.5)*.5)
 return Math.hypot(u/17,v/14.5)<1?.46:0
}

// Approximate local footprints aligned to Haneuldalbit-ro and Keunmal-ro.
export const sports={key:'sports',label:'하늘체육공원',...park,offset:-34}
export const camp={key:'camp',label:'씨사이드파크 텐트캠핑장',x:2135,z:1914,r:.46,offset:26}
sports.spawn=view(sports,-30,0,41,-1.05,.03)
sports.views=[null,
 view(sports,-164,176,173,-.81,-.73,'하늘체육공원 전경'),
 view(sports,2,24,109,-.76,-.55,'농구장과 풋살장'),
 view(sports,3,4,-46,1.61,-.08,'관람석'),
 view(sports,-193,40,65,-.55,-.59,'게이트볼장과 배드민턴장'),
 view(sports,-186,8,-51,-.46,.02,'영종지구대와 영종1동 행정복지센터'),
 view(sports,125,11,154,-2.26,-.16,'버거킹과 현대오일뱅크'),
 view(sports,-219,185,216,-.78,-.61,'하늘달빛로와 공원 주변'),
 view(sports,-30,16,126,1.59,-.03,'하늘중앙로 상가'),
 view(sports,-70,39,27,-1.07,.02,'공원 너머 아파트'),
 view(sports,-105,14,125,1.69,.11,'스타타워와 J스카이시티'),
 view(sports,73,26,8,.25,.08,'자연대로 건너편 아파트'),
 view(sports,-160,24,154,3.07,.15,'하늘달빛로 아파트'),
 view(sports,-187,5,-21,-.07,.02,'KT와 공원 입구'),
 view(sports,126,5,94,3.1,-.02,'HD현대오일뱅크'),
 view(sports,-179,5,160,-.75,.17,'영종중앙교회 사거리'),
 view(sports,-127,5,168,-1.62,.37,'영종중앙교회 정면'),
 view(sports,12,3.5,150,-.12,-.06,'영종하늘체육공원 정류장'),
 view(sports,-177,3.7,38,-1.57,-.09,'우미린2단지 앞 횡단보도'),
 view(sports,-83,9,121,-.06,-.2,'공원 주차장')
]
camp.spawn=view(camp,-39,0,4.35,PI/2,.06)
camp.views=[null,view(camp,-49,5,1,-.16,-.16,'텐트 사이트'),view(camp,-18,41,46,-1.27,-.62,'캠핑장 전경'),view(camp,28,3,-5,-.68,-.09,'야외 쉼터')]
waterfront.push(sports,camp)

// Centre and bearing of the library footprint in island.json.
export const library={key:'library',label:'영종하늘도서관',x:5633.6,z:-524,r:.873,offset:-26}
library.spawn=view(library,0,0,36,-PI/2,.105)
library.views=[null,view(library,-26,8,53,-1.02,-.11,'하늘중앙로 전경'),view(library,0,1.65,29,-PI/2,.18,'정문')]
waterfront.push(library)

// Two entrances face different sides of the civic plaza.
export const health={key:'health',label:'영종구보건소',road:'운남서로',x:2820.76,z:-457.56,r:-.559,offset:26,levels:5}
export const annex={key:'health-annex',label:'영종구보건소 별관',road:'운남서로',x:2749.2,z:-409.12,r:1.012,offset:-30,levels:2}
health.spawn=view(health,-2,0,35,-PI/2,.32)
annex.spawn=view(annex,0,0,27,-PI/2,.12)
health.views=[null,view(health,-10,10,40,-1.28,-.02,'영종구보건소 본관'),view(health,0,1.65,16,-PI/2,.21,'본관 정문'),view(annex,5,5,36,-1.74,-.04,'아이마중센터 · 별관')]
annex.views=[null,health.views[3],health.views[1],health.views[2]]
waterfront.push(health,annex)

// Street doors at (164,87.5) in the district's local frame.
export const office={key:'district-office',label:'영종구청',road:'하늘중앙로',x:5284.53,z:18.99,r:-2.26264,offset:-34,levels:10}
office.spawn=view(office,-2.6,0,9,-1.32,.36)
office.views=[null,view(office,-15,12,43,-1.23,.16,'하늘중앙로 201'),view(office,1,1.7,10,-1.66,.23,'청사 출입구'),view(office,27,25,32,-2.2,-.19,'청사와 상가 거리')]
waterfront.push(office)

// 영종빌딩, 운남안길 10. The office lift is on the recessed side.
export const officeAnnex={key:'district-office-annex',label:'영종구청 별관',x:2980,z:-377,r:0,offset:31,levels:3,minFloor:1}
officeAnnex.spawn=view(officeAnnex,3,0,17,-1.88,.31)
officeAnnex.views=[null,view(officeAnnex,-16,6.8,-20,.88,.065,'운남로 · 영종빌딩'),view(officeAnnex,1,3,-28,1.62,.24,'운중로 상가'),view(officeAnnex,2,1.7,16,-1.68,.2,'운남안길 출입구')]
waterfront.push(officeAnnex)

// 마시란로 308-13, separate from the brick community office across the court.
export const yongyu={key:'yongyu-annex',label:'영종구청 용유별관',x:-8610,z:5094,r:-.766,offset:32,levels:2,minFloor:1}
yongyu.spawn=view(yongyu,1,0,14.5,-1.68,.21)
yongyu.views=[null,view(yongyu,29,3.5,9,-2.86,.04,'종합민원실 측면'),view(yongyu,-12,6,23,-.99,-.11,'용유별관 정면'),view(yongyu,52,40,57,-2.21,-.61,'용유동 청사 전경')]
waterfront.push(yongyu)

export const centerFootprint=[35,30,24,11,7.9]
export const yongyuCenter={key:'yongyu-center',label:'용유동 행정복지센터',...point(yongyu,...centerFootprint),r:yongyu.r,offset:-29,levels:2,minFloor:1}
yongyuCenter.spawn=view(yongyuCenter,0,0,19,-PI/2,.17)
yongyuCenter.views=[null,view(yongyuCenter,17,3,18,-2.31,.05,'센터 정문'),view(yongyuCenter,25,5,6,-2.78,-.06,'외부 계단'),view(yongyuCenter,10,10,-23,1.98,-.26,'센터 후면')]
waterfront.push(yongyuCenter)

// West wing of the Unnam-seoro complex, facing the shared courtyard.
export const yeongjongDong={key:'yeongjong-dong',label:'영종동 행정복지센터',...point(health,-34.5,16),r:health.r+PI/2,offset:-39,levels:3,minFloor:1}
yeongjongDong.spawn=view(yeongjongDong,-1,0,25,-1.7,.25)
yeongjongDong.views=[null,view(yeongjongDong,-31,3.2,26,-.71,.16,'영종복합청사 서관'),view(yeongjongDong,6,2,16,-2.14,.08,'행정복지센터 입구'),view(yeongjongDong,-16,28,45,-1.13,-.5,'보건소와 공동 광장')]
waterfront.push(yeongjongDong)

export const dongOne={key:'yeongjong-1-dong',label:'영종1동 행정복지센터',...point(park,-146,-87),r:park.r-PI/2,offset:-32,levels:5,minFloor:0}
dongOne.spawn=view(dongOne,-3.9,0,45,-1.32,.25)
dongOne.views=[null,view(dongOne,-10,5,29,-1.02,.19,'하늘달빛로 정면'),view(dongOne,-4,1.8,20,-1.58,.04,'주차장과 현관'),view(dongOne,33,29,26,-2.42,-.46,'옥상 태양광과 영종지구대')]
waterfront.push(dongOne)

// 은하수로 160, aligned to the existing building footprint.
export const dongTwo={key:'yeongjong-2-dong',label:'영종2동 행정복지센터',x:6080.9,z:-1030.4,r:-1.951,road:'은하수로',offset:-35,levels:5,minFloor:0}
dongTwo.spawn=view(dongTwo,1.1,0,30,-1.64,.48)
dongTwo.views=[null,view(dongTwo,18,4,33,-2.27,.25,'별빛그림도서관 외벽'),view(dongTwo,0,1.85,28,-1.57,.1,'민원실 정문'),view(dongTwo,-26,30,39,-.93,-.46,'영종2동 청사 전경')]
waterfront.push(dongTwo)

// 운서동. Their models live in unseo-street.js and peace-forest.js.
waterfront.push(market,peace)
