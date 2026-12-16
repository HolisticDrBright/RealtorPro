import PDFDocument from "pdfkit";
import path from "node:path";
import { randomBytes } from "node:crypto";
export function packet(text:string,password:string){
 return new Promise<Buffer>((resolve,reject)=>{
 const face=(weight:number)=>path.join(process.cwd(),"node_modules","@fontsource","noto-sans","files","noto-sans-latin-"+weight+"-normal.woff");
 const doc=new PDFDocument({size:"LETTER",margin:52,font:face(400),pdfVersion:"1.7ext3",userPassword:password,ownerPassword:randomBytes(32).toString("hex"),bufferPages:true});
 const parts:Buffer[]=[];
 doc.on("data",v=>parts.push(v));doc.on("error",reject);doc.on("end",()=>resolve(Buffer.concat(parts)));
 doc.font(face(700)).fontSize(20).fillColor("#20473c").text("Vanessa Bukowski");
 doc.font(face(400)).fontSize(10).text("The Snyder Group at SERHANT. California, Inc.   /   CA DRE #02213783   /   Brokerage #02440323");
 doc.moveDown(2).fillColor("#292f2b").fontSize(12).text(text,{lineGap:5,paragraphGap:4});
 const {count}=doc.bufferedPageRange();
 for(let i=0;i<count;i++){doc.switchToPage(i);doc.fontSize(9).fillColor("#315849").text("PRIVATE   /   ORANGE COUNTY                                              "+(i+1)+" of "+count,52,722,{lineBreak:false})}
 doc.end()
 })
}