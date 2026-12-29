import {readSettlement,markPaid} from "../../settlement-server";
export const dynamic="force-dynamic";
export async function GET(){
 try{return Response.json(await readSettlement(),{headers:{"Cache-Control":"no-store"}});}
 catch{return Response.json({error:"Could not load settlement."},{status:500,headers:{"Cache-Control":"no-store"}});}
}

// Trust-based settlement acknowledgement only; no expense writes or money movement.
export async function POST(req:Request){
 const reply=(data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store"}});
 try{
  const origin=req.headers.get("origin");
  if(origin&&origin!==new URL(req.url).origin)return reply({error:"Invalid request origin."},403);
  if(!req.headers.get("content-type")?.startsWith("application/json"))return reply({error:"Expected JSON."},415);
  const body=await req.json() as {from?:unknown;to?:unknown;amount?:unknown;confirmed?:unknown};
  if(typeof body.from!=="string"||typeof body.to!=="string"||typeof body.amount!=="number"||!Number.isSafeInteger(body.amount)||body.amount<=0||body.confirmed!==true)return reply({error:"Confirm an exact pending transfer after sending the money."},400);
  const result=await markPaid({from:body.from,to:body.to,amountInr:body.amount/100});
  return reply(result.settlement);
 }catch(e){return reply({error:e instanceof Error?e.message:"Unable to record payment. Refresh and try again."},409);}
}
