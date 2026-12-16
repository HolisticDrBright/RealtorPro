import { netIncome, grossCommission, type TxMoney } from "./calc";

export const topics = ["Ventilation","Moisture","Water filtration","Finishes","Daylight","Noise","Environmental records","Wellness space","Planned improvements"];
export const questions = [
 "Where does the kitchen hood vent? Request the HVAC service history.",
 "What happened after the last rain? Ask for repair and inspection records.",
 "Which taps are filtered? Check model and maintenance dates.",
 "Request the remodel product schedule and installation records.",
 "Compare glare and shade during a second visit.",
 "Listen with bedroom windows open and closed.",
 "Ask a qualified professional which site records warrant further review.",
 "Confirm space, electrical capacity and drainage with licensed trades.",
 "Obtain scope, permits and written estimates."
];
export type Evidence = {state:string;source:string;detail:string};
export const blank = ():Evidence[] => topics.map(()=>({state:"Unknown",source:"",detail:""}));
export function documented(a:Evidence[]){
 return Math.round(100*a.filter(x=>x.state==="Documented"&&x.source.trim()&&x.detail.trim()).length/topics.length);
}
export function assessment(a:Evidence[],day:string){
 if(a.length!==topics.length||a.some(x=>x.state==="Documented"&&(!x.source.trim()||!x.detail.trim()))) throw Error("Each documented item needs a source and observation.");
 return "Healthy Homes OC · "+day+" · "+documented(a)+"% documented\n"+a.map((x,i)=>topics[i]+" — "+x.state+" · "+x.detail+" · "+(x.source||"Source needed")+"\n"+questions[i]).join("\n")+"\nTour observations only. Confirm with qualified inspectors.";
}
type Criteria={priceMin?:number|null;priceMax?:number|null;targetAreas?:string[]|null;minBeds?:number|null;minBaths?:number|null;minSqft?:number|null;propertyType?:string|null;propertyTypes?:string[]|null};
type Home={city?:string|null;price?:number|null;beds?:number|null;baths?:number|null;sqft?:number|null;propertyType?:string|null};
export function fit(c:Criteria,p:Home){
 const yes:string[]=[],no:string[]=[],unknown:string[]=[];
 function check(label:string,has:boolean,pass:boolean){(!has?unknown:pass?yes:no).push(label)}
 for(const [label,v,min] of [["Bedrooms",p.beds,c.minBeds],["Bathrooms",p.baths,c.minBaths],["Size",p.sqft,c.minSqft],["Minimum price",p.price,c.priceMin]] as const){
  if(min)check(label,v!=null,v!=null&&v>=min)
 }
 if(c.priceMax)check("Maximum price",p.price!=null,p.price!=null&&p.price<=c.priceMax)
 const types=c.propertyTypes?.length?c.propertyTypes:c.propertyType?[c.propertyType]:[];
 for(const [label,v,list] of [["Area",p.city,c.targetAreas],["Property type",p.propertyType,types]] as const)
  if(list?.length)check(label,!!v,list.some(t=>t.trim().toLowerCase()===v?.trim().toLowerCase()))
 return {yes,no,unknown,total:yes.length+no.length+unknown.length}
}
export function dates(text:string){
 return text.split(/\r?\n/).flatMap((line,i)=>Array.from(line.matchAll(/\b(?:(\d{4})-(\d{2})-(\d{2})|(\d{1,2})\/(\d{1,2})\/(\d{4}))\b/g),m=>{
 const date=[m[1]||m[6],(m[2]||m[4]).padStart(2,"0"),(m[3]||m[5]).padStart(2,"0")].join("-");
 const d=new Date(date+"T00:00:00Z");
 return {date,line:i+1,excerpt:line.trim(),valid:Number.isFinite(+d)&&d.toISOString().slice(0,10)===date}
 }))
}
type Deal=TxMoney & {status:string;closedAt?:string|null;closingDate?:string|null;leadSource?:string|null};
export function forecast(tx:Deal[],today:string){
 const closed=tx.filter(x=>x.status==="closed"&&(x.closedAt||x.closingDate||"").slice(0,4)===today.slice(0,4)&&(x.closedAt||x.closingDate||"").slice(0,10)<=today);
 const net=(xs:Deal[])=>xs.reduce((a,b)=>a+netIncome(b),0);
 const pending=tx.filter(x=>x.status==="escrow");
 return {closed:closed.length,net:net(closed),gross:closed.reduce((a,b)=>a+grossCommission(b),0),pending:net(pending),
 windows:[30,60,90].map(days=>({days,net:net(pending.filter(x=>{const n=(Date.parse((x.closingDate||"").slice(0,10))-Date.parse(today))/86400000;return n>=0&&n<=days}))})),
 sources:[...new Set(closed.map(x=>x.leadSource||"Unassigned"))].map(source=>{const rows=closed.filter(x=>(x.leadSource||"Unassigned")===source);return {source,count:rows.length,net:net(rows)}})}
}
export function requestFields(name:string,email:string,phone:string,body:string,source:string,contacts:{id:string;email?:string|null;phone?:string|null}[]){
 const digits=(v:string)=>v.replace(/\D/g,"").replace(/^1(?=\d{10}$)/,"");
 const matches=contacts.filter(c=>(email.trim()&&email.trim().toLowerCase()===c.email?.trim().toLowerCase())||(digits(phone).length>=10&&digits(phone)===digits(c.phone||"")));
 if(matches.length>1)throw Error("Multiple contacts match. Resolve identity in Contacts first.");
 const [firstName,...rest]=name.trim().split(/\s+/);
 if(!firstName||!email.trim())throw Error("Enter a name and email.");
 if(matches.length)return {action:"create",entity:"notes",fields:{contactId:matches[0].id,body:[name,email,phone,body].join("\n")}};
 return {action:"create",entity:"contacts",fields:{firstName,lastName:rest.join(" "),email:email.trim(),phone,type:"lead",leadSource:source,notes:body}};
}
