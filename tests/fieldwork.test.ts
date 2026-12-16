import {it,expect,vi} from "vitest";
import {provider} from "@/services/fieldwork";
import {costs,followUps,matchListing,options} from "@/lib/fieldwork";
import {RecordBatch} from "@/lib/agent-records";
const env={DOCUSIGN_HOST:"demo.docusign.net",DOCUSIGN_ACCOUNT_ID:"372eec80-0c9a-456f-8009-f96b4341bbb7",DOCUSIGN_ACCESS_TOKEN:"demo",RESO_PROPERTY_URL:"https://example.invalid/Property",RESO_ACCESS_TOKEN:"demo",OPENAI_API_KEY:"demo",REALTOR_OPENAI_MODEL:"test",VANESSA_SITE_ORIGIN:"https://example.invalid",PORTAL_ADMIN_TOKEN:"a".repeat(32),VANESSA_GMAIL_READ_TOKEN:"demo"};
it("keeps signing drafts unsent",async()=>{
 const send=vi.fn(async()=>Response.json({status:"created",envelopeId:"sample"}));
 const action=options.parse({action:"envelope",file:"JVBERi0xLjc=",name:"Sample",email:"test@example.invalid"});
 await provider(action,env,send);
 const req=(send.mock.calls as unknown as [string,RequestInit][])[0];
 expect(req[0]).toContain("demo.docusign.net");expect(JSON.parse(String(req[1].body)).status).toBe("created");
 expect(send).toHaveBeenCalledTimes(1)
});
it("rejects spreadsheet or URL injection and blocked provider origins",async()=>{
 expect(options.safeParse({action:"listings",city:"City' or 1 eq 1"}).success).toBe(false);
 await expect(provider({action:"listings",city:"Tustin"},{...env,RESO_PROPERTY_URL:"http://example.invalid"})).rejects.toThrow()
});
it("limits feed results to public fields and checks active buyer criteria",async()=>{
 const result=await provider({action:"listings",city:"Tustin"},env,async u=>{
 expect(new URL(String(u)).searchParams.get("$filter")).toContain("Active");
 return Response.json({value:[{ListingKey:"abc",UnparsedAddress:"Example",ListPrice:150,City:"Tustin",PrivateRemarks:"omit"}]})});
 if(!("listings" in result)||!result.listings)throw Error();
 expect(result.listings[0]).not.toHaveProperty("PrivateRemarks");
 expect(matchListing(result.listings[0],{priceMax:100,minBeds:2}).no).toContain("Maximum price")
});
it("returns mail headers only",async()=>{
 const result=await provider({action:"mail",email:"test@example.invalid"},env,async u=>String(u).includes("maxResults")?Response.json({messages:[{id:"a"}]}):Response.json({payload:{headers:[{name:"Subject",value:"Tour"}]},snippet:"private"}));
 expect(result).toEqual({messages:[{subject:"Tour",date:""}]})
});
it("keeps the invite key in the fragment",async()=>{
 const r=await provider({action:"publish",kind:"Seller",body:"Brief"},env,async()=>Response.json({id:"a".repeat(64),key:"b".repeat(64),expires:1}));
 expect(r).toMatchObject({url:"https://example.invalid/client.html#"+"b".repeat(64)})
});
it("handles file analysis without retaining responses",async()=>{
 const r=await provider({action:"analyze",file:"JVBERi0xLjc="},env,async (_,init)=>{expect(JSON.parse(String(init?.body)).store).toBe(false);return Response.json({status:"completed",output:[{content:[{text:"Check page 2"}]}]})});
 expect(r).toEqual({text:"Check page 2"})
});
it("validates review tasks across year rollover",()=>{
 const tasks=RecordBatch.parse(followUps("c","2026-12-15"));expect(tasks).toHaveLength(7);expect(tasks[6].fields.dueDate).toBe("2027-01-08")
});
it("rejects missing and reversed estimates",()=>{
 expect(costs([{low:"1",high:""}])).toBeNull();expect(costs([{low:"10",high:"5"}])).toBeNull();expect(costs([{low:"10",high:"20"}])).toEqual({low:10,high:20})
});