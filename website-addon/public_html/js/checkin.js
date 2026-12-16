const form=document.querySelector('form'),info=document.querySelector('[role=status]'),button=form.querySelector('button'),a=document.querySelector('#guide')
const id=new URLSearchParams(location.search).get('event')||''
const eventId=/^[a-zA-Z0-9_-]{1,50}$/.test(id)?id:''
document.querySelector('#event').textContent=eventId?'Tour reference · '+eventId:'Sign in for today’s tour.'
form.onsubmit=async e=>{
 e.preventDefault();button.disabled=true;info.textContent='Saving…'
 try{
 const data={...Object.fromEntries(new FormData(form)),source:'Open house',eventId,lead_type:'visitor',tags:['open-house'],consent:false}
 const r=await fetch('/api/lead',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 if(!r.ok||!(await r.json()).ok)throw Error()
 form.reset();info.textContent='Thank you. Your check-in was recorded.';a.hidden=false;a.style.display='inline-block'
 setTimeout(()=>{info.textContent='';a.style.display='none'},20000)
 }catch{info.textContent='Check-in failed. Please try again or speak to Vanessa.'}finally{button.disabled=false}
}
addEventListener('pagehide',()=>form.reset())