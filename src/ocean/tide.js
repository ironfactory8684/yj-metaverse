// Accelerated game tide. Both clients and renderers use shared epoch time.
export const lowWater=-1.6,highWater=-.43,crossingLevel=-1.03
export const tideUniform={value:lowWater}
const cycle=12*60*1000,rate=2*Math.PI/cycle,range=highWater-lowWater
// First millisecond at or beyond each crossing of the Silmi sandbar.
const crossing=Math.acos(1-2*(crossingLevel-lowWater)/range)/rate
const closes=Math.ceil(crossing),opens=Math.ceil(cycle-crossing)

export function tideAt(ms){
 const t=((Math.floor(ms)%cycle)+cycle)%cycle
 const rising=t<cycle/2
 const f=(1-Math.cos(rate*t))/2
 const level=lowWater*(1-f)+highWater*f
 const open=t<closes||t>=opens
 const next=t<closes?closes:t<opens?opens:cycle+closes
 return {level,rising,open,changeIn:next-t}
}
