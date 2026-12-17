const driving=p=>p?.state?.mode==='car'&&p.state.room==='world'
export function reserveSeat(c,players,driver,seat,now){
 const s=c.state,d=players.find(p=>p.id===driver)
 if(!s||s.mode!=='walk'||s.room!=='world'||s.sitting||s.carSeat||c.booking||![1,2,3].includes(seat)||!driving(d))return false
 const car=d.state
 if(Math.abs(car.speed)>.35||Math.abs(car.y-s.y)>1.1||Math.hypot(car.x-s.x,car.z-s.z)>5.5)return false
 if(players.some(p=>p.state.carSeat?.driver===driver&&p.state.carSeat.seat===seat))return false
 s.carSeat={driver,seat,at:now}
 s.sitting=true
 return true
}

// First reservation wins even when two workers briefly see different snapshots.
export function syncCars(players,local){
 const cars=new Map(players.filter(driving).map(p=>[p.id,p.state]))
 const riders=players.filter(p=>p.state.carSeat).sort((a,b)=>a.state.carSeat.at-b.state.carSeat.at||a.id-b.id)
 const used=new Set()
 for(const rider of riders){
  const s=rider.state,{driver,seat}=s.carSeat,key=driver+'-'+seat
  const car=cars.get(driver)
  if(!car||used.has(key)){
   if(local.has(rider)){delete s.carSeat;s.sitting=false;s.speed=0}
   continue
  }
  used.add(key)
  if(local.has(rider)){
   const {x,y,z,yaw,speed,wheel}=car
   Object.assign(s,{x,y,z,yaw,speed,wheel,gesture:''})
  }
 }
}
