import {it,expect} from "vitest";
import {spreadsheet} from "../src/lib/coastal-import";
it("converts reviewed sheets and preserves unit numbers",()=>{
 const sheet="Address\tCity\tPrice\tBeds\tBaths\tSqft\n1 Example Unit B\tTustin\t1000000\t2\t1.5\t900";
 expect(spreadsheet("properties",sheet).listings?.[0].address).toBe("1 Example Unit B");
 expect(()=>spreadsheet("properties",sheet.replace("1000000","unknown"))).toThrow()
});
it("blocks duplicate emails",()=>{
 expect(()=>spreadsheet("contacts","Name\tEmail\tPhone\nA\ta@example.invalid\t123\nB\tA@example.invalid\t234")).toThrow()
});