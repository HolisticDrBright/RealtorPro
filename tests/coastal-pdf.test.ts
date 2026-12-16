import {it,expect} from "vitest";
import {packet} from "../src/lib/coastal-pdf";
it("generates a protected packet without plaintext property details",async()=>{
 const doc=await packet("Confidential tour details","Example-only-not-real-3861");
 const text=doc.toString("latin1");expect(text.startsWith("%PDF")).toBe(true);expect(text).toContain("/Encrypt");expect(text).toContain("/AESV3");expect(text).not.toContain("Confidential tour details");
});