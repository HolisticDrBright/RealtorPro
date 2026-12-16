import {NextRequest} from "next/server";
import {readJson} from "@/lib/api";
import {ok,errorResponse,AppError} from "@/lib/errors";
import {options} from "@/lib/fieldwork";
import {provider} from "@/services/fieldwork";
export const runtime="nodejs";
export async function POST(req:NextRequest){
 try{
 const input=await readJson(req,options);
 try{return ok(await provider(input,process.env))}
 catch{return errorResponse(new AppError("unprocessable","Provider unavailable. Check authorization, account, endpoint and supported fields. If creating a draft, verify the provider before retrying."))}
 }catch(e){return errorResponse(e)}
}