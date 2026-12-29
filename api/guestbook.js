// Forward only guestbook credentials, never the site's other cookies.
export default async function proxy(req,res){
 res.setHeader('Cache-Control','private, no-store')
 const secret=process.env.YJ_GUESTBOOK_SECRET
 if(!secret)return res.writeHead(503).end()
 if(!['GET','POST','DELETE'].includes(req.method))return res.writeHead(405).end()
 // Vercel sets x-real-ip itself. A value supplied by the visitor is overwritten.
 const headers={authorization:'Bearer '+secret,'x-yj-client':req.headers['x-real-ip']||''}
 const count=req.url.match(/[?&]count=(\d{1,4})(?:&|$)/)?.[1]
 const writer=req.headers.cookie?.match(/(?:^|; *)(yj_writer=[a-f0-9-]{36})(?:;|$)/)
 if(writer)headers.cookie=writer[1]
 try{
  let body
  if(req.method!=='GET'){
   if(req.headers['x-yj-write']!=='1')return res.writeHead(403).end()
   headers['x-yj-write']='1'
   headers['content-type']='application/json'
   body=''
   req.setEncoding('utf8')
   for await(const chunk of req){
    body+=chunk
    if(body.length>8192)return res.writeHead(413).end()
   }
  }
  const response=await fetch('https://ironfactory-1.tail9dd850.ts.net/yeongjong/api/guestbook'+(count?'?count='+count:''),{
   method:req.method,headers,body,redirect:'error',signal:AbortSignal.timeout(7000)
  })
  const cookie=response.headers.get('set-cookie')
  if(cookie?.startsWith('yj_writer='))res.setHeader('Set-Cookie',cookie)
  const result=await response.text()
  res.writeHead(response.status,{'Content-Type':'application/json; charset=utf-8'}).end(result)
 }catch{res.writeHead(502).end()}
}
export const config={api:{bodyParser:false}}
