// Local coordinates in metres, east and south positive.
export const project=(lon,lat)=>[(lon-126.5)*88430,(37.49-lat)*110990]
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
export function network(roads){
 const nodes=new Map(),edges=[]
 function vertex([x,z]){
  const id=x+','+z
  if(!nodes.has(id))nodes.set(id,{x,z,links:[]})
  return nodes.get(id)
 }
 for(const [name,type,width,one,bridge,path] of roads){
  let a=vertex(path[0])
  for(let i=1;i<path.length;i++){
   const b=vertex(path[i]),length=distance(a,b)
   if(!length)continue
   const angle=Math.atan2(b.z-a.z,b.x-a.x)
   const e={a,b,name,type,width,one,bridge,length,angle}
   const reverse={...e,a:b,b:a,angle:wrap(angle+Math.PI),wrong:one}
   e.reverse=reverse;reverse.reverse=e
   a.links.push(e);b.links.push(reverse);edges.push(e);a=b
  }
 }
 function nearest(x,z,filter=()=>true,among=edges){
  let best=Infinity,result
  for(const e of among){
   if(!filter(e))continue
   const {a,b,length}=e
   const f=Math.max(0,Math.min(1,((x-a.x)*(b.x-a.x)+(z-a.z)*(b.z-a.z))/(length*length)))
   const d=(a.x+(b.x-a.x)*f-x)**2+(a.z+(b.z-a.z)*f-z)**2
   if(d<best){best=d;result={e,s:f*length}}
  }
  return result
 }
 // A* search on shared OSM road nodes, respecting one-way streets.
 function route(from,to){
  const start=from.e.b,goal=to.e.a
  if(from.e===to.e&&to.s>=from.s)return []
  const cost=new Map([[start,0]]),via=new Map(),heap=[]
  function push(node,g){
   const item={node,g,f:g+distance(node,goal)}
   let i=heap.length
   while(i>0&&heap[(i-1)>>1].f>item.f){heap[i]=heap[(i-1)>>1];i=(i-1)>>1}
   heap[i]=item
  }
  function pop(){
   const top=heap[0],tail=heap.pop()
   if(heap.length){
    let i=0
    while(i*2+1<heap.length){
     let j=i*2+1
     if(heap[j+1]?.f<heap[j].f)j++
     if(heap[j].f>=tail.f)break
     heap[i]=heap[j];i=j
    }
    heap[i]=tail
   }
   return top
  }
  push(start,0)
  while(heap.length){
   const {node,g}=pop()
   if(g!==cost.get(node))continue
   if(node===goal){
    const list=[to.e]
    for(let n=goal;n!==start;n=via.get(n).a)list.push(via.get(n))
    return list.reverse()
   }
   for(const e of node.links){
    if(e.wrong)continue
    const value=g+e.length*(e.type==='service'?2:1)+(via.get(node)?.name!==e.name?8:0)
    if(value<(cost.get(e.b)??Infinity)){cost.set(e.b,value);via.set(e.b,e);push(e.b,value)}
   }
  }
  return null
 }
 return {edges,nearest,route}
}
export function point({e,s}){
 return {x:e.a.x+Math.cos(e.angle)*s,z:e.a.z+Math.sin(e.angle)*s}
}
