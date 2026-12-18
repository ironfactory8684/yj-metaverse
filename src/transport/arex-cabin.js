// The train faces along X. Door centres match the screen doors every five metres.
export const cabinSeats=[]
for(const side of [-1,1]){
 for(let door=-15;door<=15;door+=5){
  for(const end of [-1,1])for(let j=0;j<3;j++){
   const x=door+end*(1.25+j*.5)
   cabinSeats.push({x,z:-1.85+side*1.23,yaw:-side*Math.PI/2,side,priority:Math.abs(x)>16})
  }
 }
}
export function cabinFree(x,z){
 if(Math.abs(x)>18.42)return false
 const lateral=Math.abs(z+1.85)
 if(lateral<=.65)return true
 const door=Math.max(-15,Math.min(15,5*Math.round(x/5)))
 return lateral<1.23&&Math.abs(x-door)<.65
}
