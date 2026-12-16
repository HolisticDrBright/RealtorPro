const form=document.querySelector('#tour'),info=document.querySelector('[role=status]')
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>info.textContent='Online mode only.')
for(const [key,prompt] of Object.entries({Air:'Hood outlet, filter and service records',Water:'Which faucets are filtered?',Moisture:'Drainage, repair history and specialist questions',Finishes:'Flooring, adhesive and paint records',Light:'Direction, glare and time of day',Sound:'Open and closed windows',Wellness:'Space, power and drainage to verify'})){
 const label=document.createElement('label'),input=document.createElement('textarea')
 label.textContent=key;input.name=key;input.placeholder=prompt;input.maxLength=900
 label.append(input);document.querySelector('#questions').append(label)
}
function today(){const now=new Date();form.elements.namedItem('Date').value=new Date(+now-now.getTimezoneOffset()*60000).toISOString().slice(0,10)}
today()
function notes(){return [...new FormData(form)].filter(([,v])=>v.trim()).map(([k,v])=>k+' · '+v.trim()).join('\n')}
form.onsubmit=e=>e.preventDefault()
document.querySelector('#copy').onclick=async()=>{if(!form.reportValidity())return;try{await navigator.clipboard.writeText(notes());info.textContent='Copied. Keep your clipboard private.'}catch{info.textContent='Clipboard unavailable. Save the text instead.'}}
document.querySelector('#save').onclick=()=>{if(!form.reportValidity())return;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([notes()],{type:'text/plain'}));a.download='OC-tour.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
document.querySelector('#clear').onclick=()=>{if(confirm('Clear unsaved tour notes?')){form.reset();today();info.textContent='Notes cleared.'}}