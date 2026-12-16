/** Paste rows from a spreadsheet, never evaluate formulas or accept ambiguous columns. */
export const headers={
 contacts:["Name","Email","Phone"],
 properties:["Address","City","Price","Beds","Baths","Sqft"]
};
export function spreadsheet(kind:keyof typeof headers,input:string){
 const rows=input.replace(/^\uFEFF/,"").replace(/[\r\n]+$/,"").split(/\r?\n/);
 const header=rows.shift()?.split("\t").map(v=>v.trim().toLowerCase());
 if(!header||header.join("|")!==headers[kind].join("|").toLowerCase()||!rows.length||rows.length>100)throw Error("Use the exact header and 1 to 100 tab-separated rows.");
 const seen=new Set<string>();
 const entries=rows.map((line,i)=>{
 const parts=line.split("\t").map(v=>v.trim());
 const invalid=()=>{throw Error("Check spreadsheet row "+(i+2)+". Missing, duplicate or invalid data.")};
 if(parts.length!==header.length||parts.some(x=>/^[=@]/.test(x)))invalid();
 const key=(kind==="contacts"?parts[1]:parts[0]+"|"+parts[1]).toLowerCase();
 if(!parts[0]||!parts[1]||seen.has(key))invalid();
 seen.add(key);
 if(kind==="contacts"&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(parts[1]))invalid();
 if(kind==="properties")for(const n of parts.slice(2))if(!/^\d+(\.\d+)?$/.test(n)||!Number.isFinite(Number(n)))invalid();
 if(kind==="properties"&&Number(parts[2])<=0)invalid();
 return parts
 });
 if(kind==="contacts")return {contacts:entries.map(([name,email,phone])=>({name,email,...(phone?{phone}:{})}))};
 return {properties:entries.map(([address,city,,beds,baths,sqft])=>({address,city,beds:+beds,baths:+baths,sqft:+sqft})),listings:entries.map(([address,city,listPrice])=>({address,city,listPrice:+listPrice,status:"active"}))}
}