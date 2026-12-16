import {z} from "zod";
import {fit} from "./coastal";
export const options=z.discriminatedUnion("action",[
 z.object({action:z.literal("listings"),city:z.string().trim().regex(/^[A-Za-z .-]{2,60}$/)}),
 z.object({action:z.literal("mail"),email:z.string().email().max(254)}),
 z.object({action:z.literal("publish"),kind:z.enum(["Buyer","Seller"]),body:z.string().trim().min(1).max(16000)}),
 z.object({action:z.literal("revoke"),id:z.string().regex(/^[a-f0-9]{64}$/)}),
 z.object({action:z.literal("analyze"),file:z.string().max(1800000).regex(/^JVBERi0[\w+/=]+$/)}),
 z.object({action:z.literal("envelope"),file:z.string().max(1800000).regex(/^JVBERi0[\w+/=]+$/),name:z.string().trim().min(1).max(80),email:z.string().email()}),
 z.object({action:z.literal("status"),id:z.string().uuid()})
]);
export type Listing={ListingKey:string;UnparsedAddress:string;City:string;ListPrice:number;BedroomsTotal?:number|null;BathroomsTotalInteger?:number|null;LivingArea?:number|null;PropertySubType?:string|null};
export function matchListing(l:Listing,c:Parameters<typeof fit>[0]){
 return fit(c,{city:l.City,price:l.ListPrice,beds:l.BedroomsTotal,baths:l.BathroomsTotalInteger,sqft:l.LivingArea,propertyType:l.PropertySubType})
}
export const sequence=[
 [0,"Guide access","Did the guide open for you? I can help you find a starting point for your next tour."],
 [2,"Tour questions","Which room do you use most? Try visiting it at the time of day you normally spend there."],
 [5,"Moisture history","Ask the seller for records of previous leaks, repairs and follow-up inspections."],
 [8,"Airflow","Where does the kitchen hood vent? A model number and service record can help your inspector check."],
 [12,"Remodel records","Request product names for flooring, adhesives and cabinetry while the installer is still easy to reach."],
 [17,"Wellness space","Before budgeting for a sauna, ask qualified trades to check power, drainage and ventilation."],
 [24,"Tour planning","Which two communities are on your shortlist? I can prepare a side-by-side tour plan."]
] as const;
export function followUps(contactId:string,day:string){
 return sequence.map(([offset,title,body])=>({action:"create",entity:"tasks",fields:{contactId,title:"Review Healthy Homes email · "+title,dueDate:new Date(Date.parse(day)+offset*86400000).toISOString().slice(0,10),category:"marketing",notes:"Check consent and unsubscribe status before sending. Draft only.\n"+body}}))
}
export function costs(items:{low:string;high:string}[]){
 let low=0,high=0;
 for(const item of items){
 if(!item.low.trim()&&!item.high.trim())continue;
 if(![item.low,item.high].every(x=>/^\d+(\.\d{1,2})?$/.test(x)&&Number(x)<1e9)||Number(item.high)<Number(item.low))return null;
 low+=Number(item.low); high+=Number(item.high)
 }
 return {low,high}
}
