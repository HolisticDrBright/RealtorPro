export type Inquiry={id:string;source:string;name?:string;email:string;phone?:string;received_at:string;newsletter:boolean;alerts?:string;consent:boolean;[k:string]:unknown}
export async function readWeek(origin:string,token:string,end:string,send=fetch){
 if(!origin||token.length<32)throw Error("Check the website origin and export token");
 const url=new URL(origin),day=new Date(end+"T00:00:00Z");
 if(url.protocol!=="https:"||url.origin!==origin.replace(/\/$/,"")||day.toISOString().slice(0,10)!==end)throw Error("Invalid export settings");
 const dates=Array.from({length:7},(_,i)=>new Date(+day-i*86400000).toISOString().slice(0,10));
 const result=await Promise.allSettled(dates.map(async date=>{
 const response=await send(url.origin+"/api/inquiries?date="+date,{cache:"no-store",redirect:"error",headers:{Authorization:"Bearer "+token},signal:AbortSignal.timeout(9000)});
 if(!response.ok)throw Error("Unavailable");
 const data:Inquiry[]=await response.json();
 if(!Array.isArray(data)||data.some(x=>!x||!/^[-\da-f]{36}$/i.test(x.id)||typeof x.source!=="string"||typeof x.email!=="string"||!x.received_at.startsWith(date)))throw Error("Invalid export");
 return data
 }));
 const rows=new Map<string,Inquiry>(),failed:string[]=[];
 result.forEach((r,i)=>{if(r.status==="rejected")failed.push(dates[i]);else for(const item of r.value)rows.set(item.id,item)});
 return {rows:[...rows.values()].sort((a,b)=>b.received_at.localeCompare(a.received_at)),failed,dates}
}