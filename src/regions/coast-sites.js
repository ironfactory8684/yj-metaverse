import {park} from './football.js'
import {track} from '../transport/rail.js'
const {cos,sin,PI}=Math
const plaza=track(875,-53)
export const cloud={key:'cloud',label:'하늘구름광장',x:plaza.x,z:plaza.z,r:PI-plaza.yaw,offset:49}
export const deck={key:'skydeck',label:'씨사이드파크 스카이데크',x:2932,z:1640,r:.32,offset:-18}
export const museum={key:'memorial',label:'인천대교 기념관',x:1330,z:2295,r:.38,offset:23}
export const waterfront=[cloud,deck,museum]
function view(site,x,y,z,a,tilt,name){
 return [site.x+x*cos(site.r)+z*sin(site.r),y,site.z-x*sin(site.r)+z*cos(site.r),a-site.r,tilt,name]
}
cloud.views=[null,view(cloud,-36,23,44,-.84,-.31,'하늘구름광장 전경'),view(cloud,22,2,-6,2.98,0,'구름안개분수'),view(cloud,-8,6,23,1.46,-.13,'광장전망대')]
deck.views=[null,view(deck,-24,8,-21,.72,-.08,'쌍아치와 해안길'),view(deck,0,5.55,5,1.95,-.09,'스카이데크 바다 전망'),view(deck,45,14,15,-2.84,-.25,'데크 산책로')]
museum.views=[null,view(museum,-27,4,48,-1.08,.3,'기념관 외관'),view(museum,2,18,11,1.99,-.14,'4층 전망'),view(museum,47,35,-44,2.4,-.34,'인천대교와 기념관')]
cloud.spawn=view(cloud,0,0,18,-PI/2,0)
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
sports.views=[null,view(sports,-82,77,80,-.84,-.63,'육상 트랙과 축구장'),view(sports,-109,6,16,-1.19,-.21,'풋살장'),view(sports,3,4,-43,1.61,-.08,'관람석')]
camp.spawn=view(camp,-39,0,4.35,PI/2,.06)
camp.views=[null,view(camp,-49,5,1,-.16,-.16,'텐트 사이트'),view(camp,-18,41,46,-1.27,-.62,'캠핑장 전경'),view(camp,28,3,-5,-.68,-.09,'야외 쉼터')]
waterfront.push(sports,camp)

// Centre and bearing of the library footprint in island.json.
export const library={key:'library',label:'영종하늘도서관',x:5633.6,z:-524,r:.873,offset:-26}
library.spawn=view(library,0,0,36,-PI/2,.105)
library.views=[null,view(library,-26,8,53,-1.02,-.11,'하늘중앙로 전경'),view(library,0,1.65,29,-PI/2,.18,'정문')]
waterfront.push(library)
