import {track} from './rail.js'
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
