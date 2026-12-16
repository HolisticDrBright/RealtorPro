import type {NextRequest} from "next/server";
import {z} from "zod";
import {readJson} from "@/lib/api";
import {errorResponse} from "@/lib/errors";
import {packet} from "@/lib/coastal-pdf";
export const runtime="nodejs";
export async function POST(req:NextRequest){
 try{
 const {text,password}=await readJson(req,z.object({text:z.string().trim().min(1).max(30000),password:z.string().min(14).max(80).regex(/^[!-~]+$/)}).strict());
 const bytes=await packet(text,password);
 return new Response(new Uint8Array(bytes),{headers:{"Content-Type":"application/pdf","Content-Disposition":"attachment; filename=Vanessa-Bukowski-Private.pdf","Cache-Control":"no-store"}})
 }catch(e){return errorResponse(e)}
}