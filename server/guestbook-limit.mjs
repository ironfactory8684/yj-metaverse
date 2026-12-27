import {isIPv6} from 'node:net'
// Successful writes per address. A new cookie does not reset the allowance.
// ponytail: counts live in this process and restart empty; use Redis with several guestbook hosts.
const rules={post:[[10*60e3,5],[24*3600e3,30]],like:[[10*60e3,60]]}
const history=new Map()
function key(address=''){
 const ip=address.replace(/^::ffff:/,'')
 if(!isIPv6(ip))return ip
 // One subscriber controls a whole /64, so limit the network rather than the address.
 const [head,tail='']=ip.split('::'),a=head.split(':').filter(Boolean),b=tail.split(':').filter(Boolean)
 const full=ip.includes('::')?[...a,...Array(Math.max(0,8-a.length-b.length)).fill('0'),...b]:a
 return full.slice(0,4).map(h=>parseInt(h,16).toString(16)).join(':')
}
export function limiter(now=Date.now){
 return {
  allowed(kind,address){
   const times=history.get(kind+key(address))||[]
   return rules[kind].every(([span,max])=>times.filter(t=>now()-t<span).length<max)
  },
  record(kind,address){
   const id=kind+key(address),longest=rules[kind].at(-1)[0]
   if(history.size>5000)for(const [k,times] of history)if(now()-times.at(-1)>24*3600e3)history.delete(k)
   history.set(id,[...(history.get(id)||[]).filter(t=>now()-t<longest),now()])
  }
 }
}
