import http from 'node:http'
import guestbook from './guestbook.mjs'
import race981 from './race981.mjs'

const secret=process.env.YJ_GUESTBOOK_SECRET
if(!secret||secret.length<32)throw Error('Set YJ_GUESTBOOK_SECRET (32+ characters)')
http.createServer((req,res)=>{
 if(req.url==='/api/race981'&&req.headers.authorization==='Bearer '+secret)return race981(req,res)
 if(req.url.split('?')[0]!=='/api/guestbook'||req.headers.authorization!=='Bearer '+secret)
  return res.writeHead(403).end()
 // The authenticated Vercel proxy is the only caller, so its client address is trusted.
 return guestbook(req,res,req.headers['x-yj-client'])
}).listen(8093)
