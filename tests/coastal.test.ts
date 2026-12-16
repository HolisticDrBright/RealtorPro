import {describe,it,expect} from "vitest";
import {assessment,blank,dates,documented,fit,forecast,requestFields} from "../src/lib/coastal";
import {readWeek} from "../src/lib/coastal-week";
describe("Coastal desk",()=>{
 it("requires documentation",()=>{
 const a=blank();expect(documented(a)).toBe(0);a[0].state="Documented";expect(()=>assessment(a,"today")).toThrow();
 a[0].detail="Filter model";a[0].source="Invoice";expect(documented(a)).toBe(11)
 });
 it("does not count missing data as matching",()=>{
 expect(fit({priceMax:15,minBeds:3,targetAreas:["Tustin"]},{beds:2,city:"tustin"})).toEqual({yes:["Area"],no:["Bedrooms"],unknown:["Maximum price"],total:3});
 });
 it("keeps line numbers and rejects impossible dates",()=>{
 const rows=dates("blank\n02/29/2025 and 2028-02-29");expect(rows.map(x=>x.valid)).toEqual([false,true]);expect(rows[0].line).toBe(2)
 });
 it("does not double count pending and closed income",()=>{
 const t={purchasePrice:100000,commissionPct:2,referralFee:0,brokerSplitPct:20,expenses:100,status:"escrow",closingDate:"2026-02-01"};
 const m=forecast([t,{...t,status:"closed",closingDate:"2026-01-01"}],"2026-01-01");
 expect(m.net).toBe(1500);expect(m.windows.map(x=>x.net)).toEqual([0,1500,1500]);
 });
 it("checks identity before proposing writes",()=>{
 const fields=(c:{id:string;email:string}[])=>requestFields("Test","A@example.invalid","","message","website",c);
 const x={id:"1",email:"a@example.invalid"};expect(fields([]).entity).toBe("contacts");expect(fields([x]).entity).toBe("notes");expect(()=>fields([x,{...x,id:"2"}])).toThrow()
 });
 it("separates unavailable dates from empty results and deduplicates",async()=>{
 const x={id:"12345678-1234-1234-1234-123456789abc",source:"guide",email:"test@example.invalid",received_at:"2026-12-15T00:00:00Z"};
 const week=await readWeek("https://example.invalid","a".repeat(32),"2026-12-15",async u=>String(u).endsWith("12-14")?new Response(null,{status:403}):Response.json(String(u).endsWith("12-15")?[x,x]:[]));
 expect(week.failed).toEqual(["2026-12-14"]);expect(week.rows.length).toBe(1)
 });
 it("rejects insecure origins",async()=>{await expect(readWeek("http://example.invalid","a".repeat(32),"2026-12-15")).rejects.toThrow()});
});
