(async()=>{
 const key=location.hash.slice(1)
 history.replaceState(null,'',location.pathname)
 const state=document.getElementById('state')
 try{
 if(!/^[0-9a-f]{64}$/.test(key))throw Error()
 const r=await fetch('/api/portal',{method:'POST',cache:'no-store',headers:{'content-type':'application/json'},body:JSON.stringify({action:'view',key})})
 if(!r.ok)throw Error()
 const {body,expires,kind}=await r.json()
 document.getElementById('heading').textContent=kind+' update'
 document.getElementById('copy').textContent=body
 state.textContent='Private · Available until '+new Date(expires).toLocaleString()+'. Reopen your original invitation to return.'
 document.getElementById('respond').hidden=false
 const clear=()=>{document.getElementById('copy').textContent='';state.textContent='Reopen your invitation to check access.'}
 addEventListener('pagehide',clear)
 setTimeout(clear,Math.max(0,expires-Date.now()))
 }catch{state.textContent='This invitation is unavailable. Try the original link or contact Vanessa.'}
})()