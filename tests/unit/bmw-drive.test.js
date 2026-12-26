import test from 'node:test'
import assert from 'node:assert/strict'
import {models} from '../../src/landmarks/bmw-car.js'
import {exhibits,hallFree,nearestExhibit} from '../../src/landmarks/bmw-hall.js'
import {thrust,gearbox,lapClock} from '../../src/player/track-day.js'
import {bmwRoads,lapLength} from '../../src/landmarks/bmw-layout.js'
import {network} from '../../src/map/graph.js'
import {roadSurface,drive} from '../../src/player/steering.js'

test('each model reaches 100 km/h in its published time and stays under top speed',()=>{
 for(const m of models){
  const pull=thrust(m);let v=0,t=0,hundred
  while(t<120){v+=pull(v)*.005;t+=.005;if(!hundred&&v>=100/3.6)hundred=t}
  assert.ok(Math.abs(hundred-m.zero)<.05,m.name+' '+hundred)
  assert.ok(v*3.6<=m.top+4&&v*3.6>m.top*.9,m.name+' '+v*3.6)
 }
})
test('gears rise with speed and revs stay in range',()=>{
 let last=0
 for(let v=0;v<71;v++){const {gear,rpm}=gearbox(v);assert.ok(gear>=last&&rpm>0&&rpm<=1);last=gear}
 assert.equal(last,7)
})
test('a lap counts only after every sector',()=>{
 const run=(from,to,clock,t)=>{let lap;for(let s=from;s<=to;s+=5){const [x,z]=clock.position(s);lap=clock.update(x,z,t.now+=.1)??lap}return lap}
 const clock=lapClock(),t={now:0}
 const lap=run(-10,lapLength+20,clock,t)
 assert.ok(lap>lapLength/5*.1*.95&&lap<lapLength/5*.1*1.05,String(lap))
 const cut=lapClock();run(-10,60,cut,{now:0});assert.equal(run(-60,20,cut,{now:9}),undefined)
})
test('visitors can walk from the door to every car and back out',()=>{
 const seen=new Set(),key=(i,j)=>i+','+j,queue=[[0,33]];seen.add(key(0,33))
 while(queue.length){const [i,j]=queue.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=key(i+a,j+b);if(!seen.has(k)&&hallFree((i+a)/4,(j+b)/4)){seen.add(k);queue.push([i+a,j+b])}}}
 const reached=new Set([...seen].map(k=>nearestExhibit(...k.split(',').map(v=>v/4))?.key))
 for(const e of exhibits){assert.ok(reached.has(e.key),e.key);assert.ok(!hallFree(e.x,e.z))}
 assert.equal(exhibits.length,models.length)
})
test('a driver can brake, steer and finish a timed lap on the tarmac',()=>{
 const net=network(bmwRoads.map(r=>[...r])),project=roadSurface(net.edges),clock=lapClock(),model=models[0],pull=thrust(model)
 const at=s=>clock.position(s),[x,z]=at(-14),[u,v]=at(-4)
 const pose={x,z,yaw:Math.atan2(v-z,u-x),level:0,wheel:0,assist:.16}
 const dt=1/60;let speed=0,s=-14,now=0,lap,edge=0,top=0
 const turn=(a,d)=>{const [p,q,r]=[at(a),at(a+d),at(a+2*d)];let w=Math.atan2(r[1]-q[1],r[0]-q[0])-Math.atan2(q[1]-p[1],q[0]-p[0]);return Math.abs(Math.atan2(Math.sin(w),Math.cos(w)))/d}
 while(now<200&&lap===undefined){
  for(let k=0;k<8;k++){const a=at(s),b=at(s+2);if((pose.x-b[0])**2+(pose.z-b[1])**2<(pose.x-a[0])**2+(pose.z-a[1])**2)s+=2;else break}
  const aim=at(s+7+speed*.38),w=Math.atan2(aim[1]-pose.z,aim[0]-pose.x)-pose.yaw,error=Math.atan2(Math.sin(w),Math.cos(w))
  let safe=Infinity
  for(let d=0;d<170;d+=6)safe=Math.min(safe,Math.sqrt(9/Math.max(.001,turn(s+d,7))+2*15*d))
  speed+=speed>safe?-21*dt:pull(speed)*dt
  speed=drive(pose,project,speed,Math.max(-1,Math.min(1,error*3.2)),dt)
  if(pose.road.edge>.0001)edge++
  top=Math.max(top,speed);now+=dt;lap=clock.update(pose.x,pose.z,now)
 }
 assert.ok(lap>50&&lap<130,'lap '+lap+' at '+s)
 assert.ok(top*3.6>170,'top '+top*3.6);assert.ok(edge*dt<3,'edge '+edge*dt)
 console.log('# lap',lap.toFixed(1),'top',Math.round(top*3.6),'edge s',(edge*dt).toFixed(1))
})
