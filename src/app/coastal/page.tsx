"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {api} from "@/lib/client";
import {topics,questions,blank,assessment,documented,fit,dates,requestFields} from "@/lib/coastal";
import type {Snapshot} from "@/app/api/coastal/route";
import type {readWeek} from "@/lib/coastal-week";
import {headers,spreadsheet} from "@/lib/coastal-import";
import css from "./studio.module.css";

const usd=(n:number)=>n.toLocaleString("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0});
const tabs=["Today","Inquiries","Healthy homes","Matching","Escrow","Growth"];
const url="/api/coastal";
export default function Studio(){
 const [d,data]=useState<Snapshot>(),[message,msg]=useState("Reading local records…");
 useEffect(()=>{void api.post<Snapshot>(url).then(r=>r.ok?data(r.data):msg(r.message||"Unable to load"))},[]);
 return d?<Desk d={d}/>:<p role="status">{message}</p>
}
function Desk({d}:{d:Snapshot}){
 const [kind,mode]=useState<keyof typeof headers>("contacts");
 const [tab,setTab]=useState(0),[notice,say]=useState(""),[busy,lock]=useState(false),[pid,property]=useState(""),[e,edit]=useState(blank),[report,show]=useState(""),[brief,write]=useState(""),[tx,deal]=useState(""),[text,paste]=useState(""),[doc,file]=useState(""),[end,day]=useState(new Date().toISOString().slice(0,10)),[week,load]=useState<Awaited<ReturnType<typeof readWeek>>>(),[queued,mark]=useState<string[]>(d.reviewed.map(r=>r.source)),[draft,compose]=useState(""),[cid,person]=useState("");
 const home=d.homes.find(p=>p.id===pid),client=d.contacts.find(c=>c.id===cid);
 const name=(id:string)=>{const c=d.contacts.find(x=>x.id===id);return c?[c.firstName,c.lastName].join(" "):"Unknown contact"};
 const address=(id:string|null)=>d.homes.find(h=>h.id===id)?.address||"Unlinked property";
 const due=d.contacts.filter(c=>!c.archived&&c.nextFollowUpAt&&c.nextFollowUpAt.slice(0,10)<=d.today).sort((a,b)=>String(a.nextFollowUpAt).localeCompare(String(b.nextFollowUpAt)));
 const pending=d.deals.filter(x=>x.status==="escrow").sort((a,b)=>(a.closingDate||"9999").localeCompare(b.closingDate||"9999"));
 async function review(payload:unknown,source:string){
 if(busy)return false;
 lock(true);const r=await api.post("/api/reviews",{payload,source});lock(false);
 say(r.ok?"Proposed for review. Check the Review Inbox before applying.":r.message||"Unable to queue.");
 if(r.ok)mark(x=>[...x,source]);return r.ok
 }
 function create(entity:string,fields:object,source:string){return review({action:"create",entity,fields},source)}
 async function intake(n:string,email:string,phone:string,body:string,source:string,tag:string){
 try{const proposal=requestFields(n,email,phone,body,source,d.contacts);
 if("contactId" in proposal.fields&&!confirm("Possible existing contact: "+name(proposal.fields.contactId!) +". Propose a note only?"))return false;
 return await review(proposal,tag)}catch(err){say(String(err));return false}
 }
 const choose=<label>Property<select value={pid} onChange={v=>{if(e.some(x=>x.detail||x.source||x.state!=="Unknown")&&!confirm("Discard current tour edits?"))return;property(v.target.value);edit(blank());show("")}}><option value="">Choose a property</option>{d.homes.map(p=><option key={p.id} value={p.id}>{p.address}, {p.city}</option>)}</select></label>;
 const metrics=[["Due follow-ups",due.length],["In escrow",pending.length],["Net this year",usd(d.money.net)],["Pending net",usd(d.money.pending)]];
 const matches=home?[...d.buyers,...d.investors.map(i=>({...i,priceMin:i.budgetMin,priceMax:i.budgetMax}))].filter(b=>d.contacts.some(c=>!c.archived&&c.id===b.contactId)).map(b=>({b,m:fit(b,home)})).sort((a,b)=>a.m.no.length-b.m.no.length||b.m.yes.length-a.m.yes.length):[];
 return <div className={css.studio}>
 <header><small>VANESSA BUKOWSKI · ORANGE COUNTY</small><h1>Coastal desk</h1><p>{d.today} · Local snapshot · <button onClick={()=>location.reload()}>Reload records</button> <Link href="/reviews">Review Inbox</Link> · <Link href="/jarvis">Ask Jarvis</Link></p></header>
 <nav>{tabs.map((t,i)=><button key={t} aria-pressed={tab===i} onClick={()=>{setTab(i);say("");show("")}}>{t}</button>)}</nav>
 <div role="status">{busy?"Working…":notice}</div>
 {tab===0&&<><div className={css.grid}>{metrics.map(([k,v])=><article key={k}><small>{k}</small><h2>{v}</h2></article>)}</div>
 <section><h2>Next conversations</h2>{!due.length&&<p>No scheduled follow-ups due.</p>}{due.slice(0,10).map(c=><p key={c.id}>{c.nextFollowUpAt?.slice(0,10)} · <button onClick={()=>person(c.id)}>{name(c.id)}</button></p>)}
 <label>Contact<select value={cid} onChange={v=>person(v.target.value)}><option value="">Select a contact</option>{d.contacts.filter(c=>!c.archived).map(c=><option key={c.id} value={c.id}>{name(c.id)}</option>)}</select></label>
 {client&&<><p>Last contact · {client.lastContactAt||"Unknown"}</p><p>Draft · Hi {client.firstName}, has anything changed in what you’re looking for? I can narrow the next shortlist around your priorities. — Vanessa</p>
 <form onSubmit={async v=>{v.preventDefault();const f=v.currentTarget,a=new FormData(f);if(await create("tasks",{title:String(a.get("title")),contactId:cid,dueDate:a.get("date"),category:"client_follow_up"},"Relationship follow-up"))f.reset()}} key={cid}><input name="title" aria-label="Next action" required placeholder="Next action"/><input aria-label="Follow-up date" required type="date" name="date"/><button disabled={busy}>Propose follow-up</button></form></>}</section>
 <section><h2>Upcoming closings</h2>{pending.map(x=><p key={x.id}>{x.closingDate||"Date missing"} · {address(x.propertyId)}</p>)}<Link href="/transactions">Review milestones</Link></section></>}
 {tab===1&&<><section><h2>Website requests</h2>
 <label>Seven days ending (UTC)<input type="date" value={end} onChange={v=>{day(v.target.value);load(undefined)}} disabled={busy}/></label>
 <button disabled={busy||!end||!d.website} onClick={async()=>{lock(true);load(undefined);const r=await api.post<Awaited<ReturnType<typeof readWeek>>>(url,{end});lock(false);if(r.ok){load(r.data);say("")}else say(r.message||"Export failed")}}>{d.website?"Check website":"Website export not configured"}</button>
 {week&&<p>{week.rows.length} requests. {week.failed.length?"Incomplete results. Unavailable dates "+week.failed.join(", "):"All seven days loaded."}</p>}
 {week?.rows.map(x=>{const tag="Web · "+x.id;const body=Object.entries(x).filter(([k])=>!["name","phone","email"].includes(k)).map(([k,v])=>k+" · "+String(v)).join("\n");
 return <article key={x.id}><h3>{String(x.name||x.email)} · {x.source}</h3><p>{x.email} · Newsletter {x.newsletter===true?"requested":"not requested"}</p><details><summary>Submitted details</summary><pre>{body}</pre></details>
 <button disabled={busy||queued.includes(tag)} onClick={()=>intake(String(x.name||x.email.split("@")[0]),x.email,String(x.phone||""),body,"website",tag)}>{queued.includes(tag)?"Already proposed or applied":"Review contact or note"}</button></article>})}</section>
 <section><h2>Reviewed spreadsheet import</h2>
 <select aria-label="Spreadsheet source" value={kind} onChange={v=>mode(v.target.value==="contacts"?"contacts":"properties")}><option value="contacts">Contacts · Follow Up Boss or Google export</option><option value="properties">Active listings · authorized MLS export</option></select>
 <p>Copy up to 100 rows including these headers from your spreadsheet. Use plain numbers without currency symbols. Include units in addresses. Only import listings you are authorized to manage. Check every proposed update for existing records.</p>
 <pre>{headers[kind].join("\t")}</pre>
 <form key={kind} onSubmit={async v=>{v.preventDefault();const form=v.currentTarget;try{const bundle=spreadsheet(kind,String(new FormData(form).get("rows")));if(await review({action:"import",bundle},"Spreadsheet · "+kind))form.reset()}catch(e){say(String(e))}}}>
 <textarea name="rows" rows={5} maxLength={100000} required aria-label="Spreadsheet rows"/><button disabled={busy}>Preview in Review Inbox</button></form></section>
 <section><h2>Open house · agent entry</h2><p>Keep the private CRM on the agent’s side of the desk.</p>
 <form onSubmit={async v=>{v.preventDefault();const f=v.currentTarget,a=new FormData(f);if(await intake(String(a.get("name")),String(a.get("email")),String(a.get("phone")),"Open house · "+a.get("address")+" · "+d.today+"\n"+a.get("feedback")+"\nRequested email follow-up: "+a.has("permission"),"open_house","Open house"))f.reset()}}>
 <input required name="address" aria-label="Open house address" placeholder="Property address"/><input required name="name" aria-label="Visitor" placeholder="Visitor name"/><input required type="email" name="email" aria-label="Visitor email" placeholder="Email"/><input name="phone" aria-label="Visitor phone" placeholder="Optional phone"/><textarea name="feedback" aria-label="Showing notes" placeholder="Representation, priorities and feedback"/><label><input type="checkbox" name="permission"/> Visitor requested email follow-up</label><button disabled={busy}>Queue for review</button></form></section></>}
{tab===2&&<section><h2>Healthy Homes OC</h2>{choose}
 {home&&<><p>{documented(e)}% documented · Measures evidence coverage only.</p>
 {topics.map((topic,i)=><article key={topic}><h3>{topic}</h3><p>{questions[i]}</p>
 <select aria-label={topic+" status"} value={e[i].state} onChange={v=>edit(e.map((x,j)=>i===j?{...x,state:v.target.value}:x))}>{["Unknown","Observed","Documented","Specialist review"].map(o=><option key={o}>{o}</option>)}</select>
 {(["detail","source"] as const).map(k=><input key={k} aria-label={topic+" "+k} placeholder={k==="detail"?"Observation or question":"Document, page and date"} value={e[i][k]} onChange={v=>edit(e.map((x,j)=>i===j?{...x,[k]:v.target.value}:x))}/>)}</article>)}
 <button disabled={busy} onClick={()=>{try{void create("notes",{propertyId:pid,body:assessment(e,d.today)},"Healthy Homes OC")}catch(err){say(String(err))}}}>Propose property note</button>
 <button onClick={()=>{try{show(home.address+" · "+home.city+"\n"+assessment(e,d.today))}catch(err){say(String(err))}}}>Preview tour report</button>
 {d.history.filter(n=>n.propertyId===pid).map(n=><details key={n.id}><summary>Saved tour · {n.createdAt}</summary><pre>{n.body}</pre></details>)}</>}</section>}
 {tab===3&&<section><h2>Reverse property match</h2>{choose}
 {home&&<><p>{home.city} · {home.price?usd(home.price):"List price unknown"}. Exact city and property type comparisons. Check neighborhood names and all manual requirements before sharing.</p>
 {matches.length===0&&<p>No active buyer or investor profiles.</p>}
 {matches.map(({b,m})=><article key={b.id}><h3>{name(b.contactId)} · {"strategy" in b?"Investor":"Buyer"}</h3>
 <p>{m.total?m.yes.length+" of "+m.total+" checks met":"No structured requirements"}</p><p>Matched · {m.yes.join(", ")||"None"}</p><p>Conflicts · {m.no.join(", ")||"None"}</p><p>Unknown · {m.unknown.join(", ")||"None"}</p><p>Review manually · {[...b.mustHaves||[],...("dealBreakers" in b?b.dealBreakers||[]:[])].join(", ")||"Ask about preferences"}</p>
 <button onClick={()=>show("Tour brief · "+d.today+"\n"+home.address+", "+home.city+"\n"+(home.price?usd(home.price):"Price to confirm")+"\nCriteria met · "+m.yes.join(", ")+"\nDifferences · "+m.no.join(", ")+"\nConfirm · "+m.unknown.join(", ")+"\n\n"+questions.join("\n"))}>Preview client brief</button></article>)}</>}</section>}
 {tab===4&&<section><h2>Compare offers</h2>{choose}
 {home&&<><p>Amounts reflect recorded terms. Confirm counteroffers and concessions before using these numbers.</p>
 <div className={css.grid}>{d.offers.filter(o=>o.propertyId===pid).map((o,i)=><article key={o.id}><small>Offer {i+1} · {o.status}</small><h3>{usd(o.currentOffer??o.offerPrice)}</h3><p>Original · {usd(o.offerPrice)}</p><p>Seller counter · {o.sellerCounter==null?"None recorded":usd(o.sellerCounter)}</p><p>{o.financing||"Financing unknown"} · {o.closingTimeline||"Timing unknown"}</p><p>{o.contingencies?.join(", ")||"Check contingencies"}</p></article>)}</div>
 {!d.offers.some(o=>o.propertyId===pid)&&<p>No offers recorded for this property.</p>}</>}
 <h2>Check agreement dates</h2><p>Paste authorized text. Finds explicit YYYY-MM-DD and US MM/DD/YYYY dates only. Verify each clause, amendments and relative deadlines yourself.</p>
 <select aria-label="Escrow" value={tx} onChange={v=>{deal(v.target.value);paste("");file("")}}><option value="">Choose escrow</option>{pending.map(t=><option key={t.id} value={t.id}>{address(t.propertyId)} · {t.closingDate}</option>)}</select>
 <input aria-label="Source" value={doc} onChange={v=>file(v.target.value)} placeholder="Document and page"/>
 <textarea rows={6} value={text} aria-label="Agreement excerpt" onChange={v=>paste(v.target.value)} maxLength={60000}/>
 {text&&!dates(text).length&&<p>No supported dates detected.</p>}
 {dates(text).map((x,i)=><article key={i}><h3>{x.valid?x.date:"Invalid date"}</h3><p>Line {x.line} · {x.excerpt}</p>
 <button disabled={!x.valid||!doc.trim()||!tx||busy} onClick={()=>create("tasks",{title:"Verify agreement date · "+doc.slice(0,100),dueDate:x.date,category:"escrow",transactionId:tx,notes:doc+" · line "+x.line+"\n"+x.excerpt},"Escrow date review")}>Propose verification task</button></article>)}</section>}
 {tab===5&&<><section><h2>Income outlook</h2><p>{d.money.closed} closings this year · {usd(d.money.gross)} gross · {usd(d.money.net)} net</p>
 <div className={css.grid}>{d.money.windows.map(w=><article key={w.days}><small>Through day {w.days}</small><h3>{usd(w.net)}</h3></article>)}</div>
 <p>Cumulative projected net from dated escrows including today. Closing dates and payouts can change.</p>
 {d.money.sources.map(s=><p key={s.source}>{s.source} · {s.count} closed · {usd(s.net)} net</p>)}
 <button onClick={()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify({date:d.today,...d.money},null,2)],{type:"application/json"}));a.download="RealtorPro-summary-"+d.today+".json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}}>Export aggregate JSON</button></section>
 <section><h2>Marketing drafts</h2>{choose}
 <button disabled={!home} onClick={()=>{if(home)compose([home.address+", "+home.city,home.price?usd(home.price):"Price to confirm",home.beds!=null?home.beds+" bedrooms":"",home.baths!=null?home.baths+" bathrooms":"",home.sqft?home.sqft+" sq ft":"","Join Vanessa for a tour. Bring your questions about light, finishes and ventilation."].filter(Boolean).join("\n"))}}>Start property flyer</button>
 <textarea aria-label="Flyer copy" value={draft} onChange={v=>compose(v.target.value)} rows={6}/>
 <button disabled={!draft.trim()} onClick={()=>show(draft)}>Preview for print</button>
 <h3>OpenAI drafting</h3><p>Only the text below goes to OpenAI. Omit private details. API charges may apply. Review the result before use.</p>
 <textarea aria-label="OpenAI instructions" value={brief} maxLength={5000} rows={5} placeholder="Ask for a Reel script, listing description or follow-up. Include verified facts." onChange={v=>write(v.target.value)}/>
 <button disabled={!d.ai||!brief.trim()||busy} onClick={async()=>{if(!confirm("Send this text to OpenAI and replace the current flyer draft?"))return;lock(true);const r=await api.post<{draft:string}>(url,{prompt:brief});lock(false);if(r.ok){compose(r.data.draft);say("Draft ready above.")}else say(r.message||"Draft failed")}}>{d.ai?"Send text for drafting":"OpenAI API not configured"}</button></section></>}
 {report&&<section className={css.print}><small>VANESSA BUKOWSKI · THE SNYDER GROUP AT SERHANT. CALIFORNIA, INC.</small><pre>{report}</pre><p>Vanessa Bukowski · CA DRE #02213783 · Brokerage #02440323</p><button onClick={()=>window.print()}>Print or save PDF</button><button onClick={()=>show("")}>Close preview</button>
 <form className={css.privateForm} onSubmit={async v=>{v.preventDefault();const el=v.currentTarget;const password=String(new FormData(el).get("password"));el.reset();lock(true);
 try{const r=await fetch("/api/coastal/packet",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text:report,password})});
 if(!r.ok||!r.headers.get("content-type")?.includes("application/pdf"))throw Error();
 const a=document.createElement("a");a.href=URL.createObjectURL(await r.blob());a.download="Vanessa-Bukowski-Private.pdf";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);say("Private PDF generated locally. No message sent.")
 }catch{say("PDF failed. Check the password and preview length.")}finally{lock(false)}}}>
 <label>Private PDF password · use 14–80 printable ASCII characters without spaces. Communicate separately.<input name="password" type="password" autoComplete="new-password" required minLength={14} maxLength={80} pattern="[!-~]+"/></label><button disabled={busy}>Download protected PDF</button></form></section>}
 </div>
}
