// Fixed offshore query. No player coordinates leave the game.
const url='https://marine-api.open-meteo.com/v1/marine?latitude=37.49&longitude=126.59&hourly=sea_level_height_msl&timeformat=unixtime&forecast_days=2&cell_selection=sea'

export function forecastAt(data,now){
 const times=data?.hourly?.time,levels=data?.hourly?.sea_level_height_msl
 if(!Array.isArray(times)||!Array.isArray(levels)||data.hourly_units?.sea_level_height_msl!=='m')return
 const i=times.findIndex(t=>t>now/1000)
 if(i<1||times[i]-times[i-1]!==3600)return
 const a=levels[i-1],b=levels[i]
 if(!Number.isFinite(a)||!Number.isFinite(b))return
 const level=a+(b-a)*(now/1000-times[i-1])/3600
 const trend=b>a?'상승':b<a?'하강':'유지'
 let turn=''
 for(let j=i;j<times.length-1;j++){
  if(!Number.isFinite(levels[j+1])||times[j+1]-times[j]!==3600)break
  const delta=levels[j]-levels[j-1],next=levels[j+1]-levels[j]
  if(delta*next<0){
   const hour=new Date(times[j]*1000+9*3600000).getUTCHours()
   turn=(delta>0?'고점':'저점')+' 약 '+hour+'시'
   break
  }
 }
 return {level,trend,turn}
}

export function harborForecast(panel){
 let data,retry=0,refresh=0,busy=false
 async function load(){
  busy=true
  try{
   const response=await fetch(url,{signal:AbortSignal.timeout(6500),referrerPolicy:'no-referrer'})
   if(response.ok){
    const result=await response.json()
    if(forecastAt(result,Date.now()))data=result
   }
  }catch{/* Offline play keeps the accelerated game tide. */}
  finally{
   busy=false
   retry=Date.now()+(forecastAt(data,Date.now())?3600000:300000)
   refresh=0
  }
 }
 return ()=>{
  const now=Date.now()
  if(!busy&&now>=retry)load()
  if(now<refresh)return
  refresh=now+60000
  const f=forecastAt(data,now)
  panel.textContent=f?'인근 해수면 예보 (평균 대비)\n'+(f.level>=0?'+':'')+f.level.toFixed(2)+'m '+f.trend+(f.turn?' · '+f.turn:'')+'\nOpen-Meteo · 한국시간 · 게임용':busy?'해수면 예보 조회 중':'해수면 예보 연결 불가'
 }
}
