import {createHash,randomBytes,timingSafeEqual} from 'node:crypto'
const digest=s=>createHash('sha256').update(s).digest()
export async function portal(req,store,secret,now=Date.now()){
 const respond=(status,body={})=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store','X-Robots-Tag':'noindex','Referrer-Policy':'no-referrer'}})
 if(req.method!=='POST'||!req.headers.get('content-type')?.startsWith('application/json')||req.headers.get('sec-fetch-site')==='cross-site')return respond(403)
 const raw=await req.text()
 if(raw.length>35000)return respond(413)
 let data
 try{data=JSON.parse(raw)}catch{return respond(400)}
 const admin=secret?.length>=32&&timingSafeEqual(digest(req.headers.get('authorization')||''),digest('Bearer '+secret))
 if(data?.action==='view'){
 if(!/^[a-f0-9]{64}$/.test(data.key))return respond(404)
 const id=digest(data.key).toString('hex')
 const item=await store.get(id,{type:'json',consistency:'strong'})
 if(!item||item.expires<=now)return respond(404)
 return respond(200,item)
 }
 if(!admin)return respond(403)
 if(data?.action==='revoke'&&/^[a-f0-9]{64}$/.test(data.id)){await store.delete(data.id);return respond(200,{revoked:true})}
 if(data?.action!=='publish'||!['Buyer','Seller'].includes(data.kind)||typeof data.body!=='string'||!data.body.trim()||data.body.length>16000)return respond(400)
 const key=randomBytes(32).toString('hex'),id=digest(key).toString('hex'),expires=now+7*86400000
 await store.setJSON(id,{kind:data.kind,body:data.body,expires})
 return respond(201,{id,key,expires})
}