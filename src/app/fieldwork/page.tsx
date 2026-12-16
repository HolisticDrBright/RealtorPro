"use client";
import {useState,useEffect} from "react";
import Link from "next/link";
import {api} from "@/lib/client";
import {dates,questions,topics} from "@/lib/coastal";
import {matchListing,followUps,costs,type Listing} from "@/lib/fieldwork";
import type {Snapshot} from "@/app/api/coastal/route";
import css from "../coastal/studio.module.css";
type Result={listings?:Listing[];more?:boolean;messages?:{subject:string;date:string}[];url?:string;id?:string;expires?:number;revoked?:boolean;text?:string;envelopeId?:string;status?:string};
const usd=(n:number)=>n.toLocaleString("en-US",{style:"currency",currency:"USD"});
const tabs=["Search","Client room","Transactions","Tour notes","Relationships"];
export default function Field(){
 const [d,set]=useState<Snapshot>(),[err,error]=useState("");
 useEffect(()=>{void api.post<Snapshot>("/api/coastal").then(r=>r.ok?set(r.data):error(r.message||"Could not load records"))},[]);
 return d?<Desk d={d}/>:<p>{err||"Loading private workspace…"}</p>
}
function Desk({d}:{d:Snapshot}){
 const [tab,select]=useState(0),[message,say]=useState(""),[busy,lock]=useState(false),[cid,contact]=useState(""),[pid,property]=useState(""),[dealId,deal]=useState(""),[copy,write]=useState(""),[mode,kind]=useState("Buyer"),[r,result]=useState<Result>({}),[revoke,id]=useState(""),[notes,note]=useState(""),[tx,extract]=useState(""),[filename,file]=useState(""),[ranges,range]=useState(topics.map(()=>({low:"",high:"",source:""}))),[consent,confirmConsent]=useState(false),[queued,queue]=useState<string[]>([]);
 const c=d.contacts.find(v=>v.id===cid),p=d.homes.find(v=>v.id===pid);
 const profile=d.buyers.find(v=>v.contactId===cid),totals=costs(ranges);
 const active=d.contacts.filter(v=>!v.archived);
 const label=(h:Snapshot["homes"][number])=>h.address+", "+h.city;
 const reset=()=>{result({});say("")};
 const person=<label>Client<select value={cid} disabled={busy} onChange={v=>{contact(v.target.value);reset();confirmConsent(false)}}><option value="">Select client</option>{active.map(v=><option value={v.id} key={v.id}>{v.firstName} {v.lastName} · {v.email||"No email"}</option>)}</select></label>;
 const place=<label>Home<select value={pid} disabled={busy} onChange={v=>{if((notes||ranges.some(x=>x.low||x.high||x.source))&&!confirm("Discard current property notes and estimates?"))return;property(v.target.value);note("");range(topics.map(()=>({low:"",high:"",source:""})));reset()}}><option value="">Select a property</option>{d.homes.map(v=><option key={v.id} value={v.id}>{label(v)}</option>)}</select></label>;
 async function run(data:object,review=false){
 if(busy)return;lock(true);say("");
 if(!review)result({});
 try{
 const res=await api.post<Result>(review?"/api/reviews":"/api/fieldwork",data);
 if(!res.ok){say(res.message||"Request failed");return}
 if(review){say("Proposed in Review Inbox. No message sent.");return true}
 const x=res.data;result(x);if(x.id)id(x.id);if(x.text)extract(x.text);if(x.revoked){id("");say("Invitation revoked.")}
 return true
 }finally{lock(false)}
 }
 async function pdf(form:HTMLFormElement,action:string){
 const f=new FormData(form),item=f.get("pdf");
 if(!(item instanceof File)||item.size>1350000||!item.size){say("Choose a PDF up to 1.35 MB.");return}
 if(!confirm(action==="analyze"?"Send the authorized PDF to OpenAI for extraction? Usage charges may apply.":"Upload this PDF and signer details to DocuSign as an unsent draft?"))return;
 const a=new Uint8Array(await item.arrayBuffer());let str="";for(const n of a)str+=String.fromCharCode(n);
 if(action==="analyze"){file(item.name);extract("")}
 await run({action,file:btoa(str),...(action==="envelope"?{email:f.get("email"),name:f.get("name")}:{})})
 }
 const quote=topics.flatMap((t,i)=>ranges[i].low||ranges[i].high?[t+" · "+ranges[i].low+" to "+ranges[i].high+" USD · "+ranges[i].source]:[]);
 return <div className={css.studio}><header><small>VANESSA BUKOWSKI · FIELDWORK</small><h1>Client services</h1><Link href="/coastal">Coastal desk</Link> · <Link href="/reviews">Review Inbox</Link> · <Link href="/jarvis">Jarvis voice</Link></header>
 <nav>{tabs.map((t,i)=><button disabled={busy} key={t} aria-pressed={tab===i} onClick={()=>{if(r.url&&i!==tab&&!confirm("Copy the invitation and revocation ID first. Leave this screen?"))return;if(i!==tab){reset();select(i)}}}>{t}</button>)}</nav>
 <div role="status">{busy?"Working…":message}</div>
 {tab===0&&<section><h2>Active listings</h2><p>Authorized RESO feed only. The first 50 results are compared to the selected buyer’s structured criteria. Do not republish listing data without permission.</p>{person}
 <form onSubmit={e=>{e.preventDefault();void run({action:"listings",city:new FormData(e.currentTarget).get("city")})}}><input name="city" required placeholder="Orange County city" aria-label="City"/><button disabled={busy}>Search connected feed</button></form>
 {cid&&!profile&&<p>No active buyer profile for this contact.</p>}
 {r.listings&&<p>{r.listings.length} returned {r.more?"· Results may be incomplete":""}</p>}
 {r.listings?.map(l=>({l,m:profile?matchListing(l,profile):null})).sort((a,b)=>(a.m?.no.length||0)-(b.m?.no.length||0)||(b.m?.yes.length||0)-(a.m?.yes.length||0)).map(({l,m})=><article key={l.ListingKey}><h3>{l.UnparsedAddress}</h3><p>{l.City} · {usd(l.ListPrice)} · {l.BedroomsTotal??"?"} beds</p>{m&&<p>Matched {m.yes.length} of {m.total}. Differences · {m.no.join(", ")||"None recorded"}. Unknown · {m.unknown.join(", ")||"None"}</p>}</article>)}</section>}
 {tab===1&&<section><h2>Private seven-day brief</h2><p>Anyone holding the link can read this snapshot. Exclude contracts, private client details and restricted listing information. Keep the revocation ID. No automatic delivery.</p>
 <select value={mode} aria-label="Audience" onChange={v=>{if(copy&&!confirm("Clear this brief to switch clients?"))return;kind(v.target.value);write("");reset()}}><option>Buyer</option><option>Seller</option></select>
 {place}<button disabled={!p||busy} onClick={()=>{if(p)write(copy+"\n"+label(p)+"\n"+(mode==="Buyer"?questions.slice(0,3).join("\n"):"Showings and feedback\nMarketing update\nNext steps")+"\n")}}>Add property outline</button>
 <textarea rows={10} maxLength={16000} aria-label="Approved client text" value={copy} onChange={v=>write(v.target.value)}/>
 <button disabled={!copy.trim()||busy||!!r.url} onClick={()=>{if(confirm("Publish the exact text above to Vanessa’s configured website for seven days?"))void run({action:"publish",body:copy,kind:mode})}}>Publish private snapshot</button>
 {r.url&&<article><p>Copy privately · expires {new Date(r.expires!).toLocaleString()}</p><input aria-label="Invitation link" readOnly value={r.url} onFocus={v=>v.target.select()}/><p>Revocation ID · {r.id}</p></article>}
 <input placeholder="Revocation ID" aria-label="Revocation ID" value={revoke} onChange={v=>id(v.target.value)}/><button disabled={busy||!revoke} onClick={()=>{if(confirm("Disable this invitation?"))void run({action:"revoke",id:revoke})}}>Revoke invitation</button></section>}
 {tab===2&&<section><h2>Agreement review</h2><p>Only upload authorized PDFs, up to 1.35 MB. Confirm every date against the signed documents. A proposed task does not amend the transaction.</p>
 <select value={dealId} disabled={busy} aria-label="Transaction" onChange={v=>{deal(v.target.value);extract("");file("");reset()}}><option value="">Select transaction</option>{d.deals.map(a=><option key={a.id} value={a.id}>{d.homes.find(h=>h.id===a.propertyId)?.address} · {a.status} · {a.closingDate}</option>)}</select>
 <form key={dealId} onSubmit={e=>{e.preventDefault();void pdf(e.currentTarget,"analyze")}}><input type="file" name="pdf" required accept=".pdf" aria-label="Agreement"/><button disabled={!dealId||busy||!d.ai}>Analyze with OpenAI</button></form>
 {!d.ai&&<p>OpenAI credentials and a PDF-capable model are required. Paste text in Coastal desk for local date checks.</p>}
 {tx&&<><h3>{filename}</h3><pre>{tx}</pre>{dates(tx).filter(t=>t.valid).map((x,i)=><article key={i}><p>{x.excerpt}</p><button disabled={busy} onClick={()=>run({source:"Document verification",payload:{action:"create",entity:"tasks",fields:{transactionId:dealId,title:"Verify "+x.date+" against signed agreement",category:"escrow",dueDate:x.date,notes:(filename+" · AI draft · "+x.excerpt).slice(0,1900)}}},true)}>Propose verification · {x.date}</button></article>)}</>}
 <h2>DocuSign</h2><p>One signer. Finish document review and place signature fields inside DocuSign. This app cannot send the envelope.</p>
 <form onSubmit={e=>{e.preventDefault();void pdf(e.currentTarget,"envelope")}}><input type="file" name="pdf" required accept=".pdf" aria-label="Signing copy"/><input name="name" placeholder="Signer name" required/><input name="email" type="email" placeholder="Signer email" required/><button disabled={busy}>Create unsent draft</button></form>
 <form onSubmit={e=>{e.preventDefault();void run({action:"status",id:new FormData(e.currentTarget).get("id")})}}><input name="id" required placeholder="Envelope ID"/><button disabled={busy}>Check status</button></form>{r.envelopeId&&<p>{r.envelopeId} · {r.status}</p>}</section>}
{tab===3&&<section><h2>Specialist reports & estimates</h2>{place}<p>Use your device’s keyboard dictation or type findings. Record the specialist, date and source. Enter quoted estimates only.</p>
 <textarea aria-label="Tour notes" placeholder="Observations, report pages and follow-up questions" value={notes} rows={5} onChange={v=>note(v.target.value)}/>
 {topics.map((t,i)=><details key={t}><summary>{t} · {ranges[i].low||"Add estimate"}</summary><p>{questions[i]}</p>
 {(["low","high","source"] as const).map(k=><input key={k} aria-label={t+" "+k} placeholder={k==="source"?"Contractor and quote date":k+" USD"} value={ranges[i][k]} onChange={v=>range(ranges.map((x,j)=>j===i?{...x,[k]:v.target.value}:x))}/>)}</details>)}
 <h3>{totals?usd(totals.low)+" – "+usd(totals.high):"Check estimates"}</h3>
 <button disabled={!p||busy||!totals||(!notes&&!quote.length)||ranges.some(x=>(x.low||x.high)&&!x.source.trim())} onClick={()=>run({source:"Tour notes",payload:{action:"create",entity:"notes",fields:{propertyId:pid,body:["Healthy Homes OC · "+d.today+" · Specialist review",notes,...quote,"Quoted range "+usd(totals!.low)+" to "+usd(totals!.high)].join("\n")}}},true)}>Propose note</button></section>}
 {tab===4&&<section><h2>Relationship history</h2>{person}
 <button disabled={busy||!c?.email} onClick={()=>{if(confirm("Look up the five most recent matching message headers in Vanessa’s connected Gmail?"))void run({action:"mail",email:c?.email})}}>Check Gmail dates and subjects</button>
 {r.messages?.length===0&&<p>No matching headers.</p>}{r.messages?.map((x,i)=><p key={i}>{x.date} · {x.subject}</p>)}
 <Link href="/calendar">Check appointments</Link>
 <h2>Healthy Homes follow-up</h2><p>Queue seven draft-review tasks over 24 days. No emails are sent. Check existing tasks for duplicates.</p>
 <label><input type="checkbox" checked={consent} onChange={v=>confirmConsent(v.target.checked)}/> I verified this contact’s current marketing permission.</label>
 <button disabled={busy||!c?.email||!consent||queued.includes(cid)} onClick={async()=>{if(await run({source:"Healthy Homes campaign",payload:{action:"batch",items:followUps(cid,d.today)}},true))queue(q=>[...q,cid])}}>Propose follow-up schedule</button>
 {followUps(cid,d.today).map(a=><details key={a.fields.title}><summary>{a.fields.dueDate} · {a.fields.title}</summary><pre>{a.fields.notes}</pre></details>)}</section>}
 </div>
}
