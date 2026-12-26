// Best laps of every visitor, kept by /api/race981. Racing never waits for it.
export function gravityRecords(){
 let courses=null,state='',turn=0
 async function request(lap){
  const mine=++turn;state='loading'
  try{
   const response=await fetch('/api/race981',lap?{method:'POST',headers:{'X-YJ-Write':'1','Content-Type':'application/json'},body:JSON.stringify(lap)}:undefined)
   if(!response.ok)throw Error()
   const data=await response.json()
   if(mine===turn){courses=data.courses;state='ready'}
   return true
  }catch{if(mine===turn)state='failed';return false}
 }
 return {load:()=>request(),send:lap=>request(lap),of:course=>courses?.[course],get state(){return state}}
}
