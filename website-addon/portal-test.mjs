import {portal} from './portal.mjs'
import assert from 'node:assert/strict'
const data=new Map(),secret='z'.repeat(40)
const store={get:k=>data.get(k),setJSON:(k,v)=>data.set(k,v),delete:k=>data.delete(k)}
async function run(payload,admin=false,now=100){
 const req=new Request('https://test.invalid/api/portal',{method:'POST',headers:{'Content-Type':'application/json',...(admin?{Authorization:'Bearer '+secret}:{})},body:JSON.stringify(payload)})
 return portal(req,store,secret,now)
}
const make={action:'publish',kind:'Buyer',body:'Example only'}
assert.equal((await run(make)).status,403)
const item=await (await run(make,true)).json()
const view={action:'view',key:item.key}
assert.equal((await (await run(view)).json()).body,make.body)
assert.equal((await run(view,false,item.expires)).status,404)
assert.equal((await run({action:'revoke',id:item.id})).status,403)
assert.equal((await run({action:'revoke',id:item.id},true)).status,200)
assert.equal((await run(view)).status,404)
console.log('Invitation access, expiration and revocation passed')