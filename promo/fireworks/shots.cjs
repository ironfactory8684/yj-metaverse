// keys: seconds, camera x,y,z, yaw, slope. show: programme time at the first frame.
// The plaza looks out to the barges at yaw .09, the lookout on the right. d is metres towards the sea, s metres to the right.
const {cos,sin}=Math,yaw=.09,plaza=[5974,812]
const P=(d,s)=>[plaza[0]+cos(yaw)*d-sin(yaw)*s,plaza[1]+sin(yaw)*d+cos(yaw)*s]
const key=(t,d,h,s,turn,slope)=>[t,P(d,s)[0],h,P(d,s)[1],yaw+turn,slope]
let seed=5;const R=()=>(seed=(seed*16807)%2147483647)/2147483647
// Shoulder to shoulder in front, thinner behind. gap keeps the lens clear.
function crowd(d0,d1,half,step,gap=0){
 const list=[];for(let d=d0;d<d1;d+=step)for(let s=-half;s<half;s+=step*.86){
  const a=d+(R()-.5)*step*.7,b=s+(R()-.5)*step*.7;if(a-d0<gap&&Math.abs(b)<.9)continue
  const [x,z]=P(a,b);list.push({x,z,yaw:yaw+(R()-.5)*.3,phone:R()<.3})}
 return list
}
// The square between the theatre, the falls and the road, seen from the air. The car park and the rails stay clear.
function square(){
 const list=[];for(let x=5798;x<5885;x+=1.25)for(let z=925;z<1008;z+=1.25){
  const a=x+(R()-.5),b=z+(R()-.5)
  if(b-a<-4925+4.5||a<5812-.35*(b-960)&&b<985&&a>5798&&b<978||a>5824&&b>975||Math.hypot(a-5822,b-957)<17||Math.hypot(a-5863,b-953)<35.5&&b<968)continue
  list.push({x:a,z:b,yaw:-.25+(R()-.5)*.4,phone:R()<.35})}
 return list
}
const road=(s,side)=>[5816.8+.782*s-.623*side,488+.623*s+.782*side]
const room=(x,y,back)=>[5540-sin(.311)*x-cos(.311)*back,60+y,600+cos(.311)*x-sin(.311)*back]
module.exports={
 jam:{length:4.2,show:-29.6,keys:[[0,5822,2.1,492.5,.62,.13],[5,5826,2.5,495.5,.6,.17]],fov:58,jam:{from:[5816.8,488],to:[6011.7,643.4],lanes:[[1.8,1],[-1.8,-1]]}},
 crowd:{length:3.6,show:9.7,keys:[key(0,-26,1.95,0,0,.1),key(4.6,-28,5.2,0,0,.13)],fov:60,crowd:crowd(-22,45,17,.95)},
 // Residents simply walk down, past the same jam
 walk:{length:3.8,show:-28.9,keys:[[0,...road(84,4.7),.64,.12],[3.8,...road(88.6,4.7),.635,.14]].map(([t,x,z,a,b])=>[t,x,1.75,z,a,b]),fov:58,jam:{from:[5816.8,488],to:[6011.7,643.4],lanes:[[1.8,1],[-1.8,-1]]},
  stroll:{from:[5816.8,488],to:[6011.7,643.4],start:84,speed:1.2,who:[[4.6,4.75,1],[4.9,5.4,.64],[4.5,6.05,.95],[8,4.9,1.03],[8.3,5.7,.97,'phone'],[11.5,5.6,.7],[12,4.9,1],[15,5.8,1],[15.6,5,.94],[19,5.4,1],[23,5.7,.98],[23.4,5,.66]]}},
 // Or watch from the living room in the towers behind the park
 home:{length:3.8,show:13.1,keys:[[0,...room(0,1.4,5.2),.311,.0],[3.8,...room(0,1.4,4.8),.311,.01]],fov:46,glow:.35,home:{at:[5540,60,600],yaw:.311}},
 drone:{drones:true,length:7.8,show:2.6,keys:[key(0,-22,2,0,0,.36),key(7.8,-24,2.2,0,-.01,.34)],fov:62,crowd:crowd(-18,25,14,1)},
 fire:{length:2.6,show:11,keys:[key(0,-30,2.1,0,0,.34),key(4.2,-28,2.4,0,0,.36)],fov:66,crowd:crowd(-26,30,16,.95)},
 // Over the falls, looking back along the shore
 aerial:{length:3.6,show:15.2,keys:[[0,5742,37,975,-.1,-.05],[4,5756,42,971,-.11,-.05]],fov:66,glow:.45,theatre:true,crowd:square()},
 finale:{length:5.4,show:17.1,keys:[key(0,-28,3.2,0,0,.4),key(6,-24,3.7,0,0,.42)],fov:74,bloom:.3,crowd:crowd(-23,40,22,1)},
 bye:{drones:true,length:6.4,show:21.6,keys:[key(0,-30,2.4,0,0,.33),key(7,-27,2.6,0,0,.33)],fov:62,crowd:crowd(-25,25,16,1)}
}
