import { env } from "cloudflare:workers";
import {readSettlement,addLateExpense,markPaid} from "../settlement-server";
export const dynamic="force-dynamic";
const tools=[
 {name:"get_settlement",description:"Read the current trip settlement in integer paise, including pending minimum transfers and payments marked paid.",inputSchema:{type:"object",properties:{},additionalProperties:false}},
 {name:"add_late_expense",description:"Owner only: add a late expense to the frozen trip ledger, then recalculate settlement. Only call when the owner explicitly requests it.",inputSchema:{type:"object",properties:{name:{type:"string"},amountInr:{type:"number"},description:{type:"string"}},required:["name","amountInr","description"],additionalProperties:false}},
 {name:"mark_settlement_paid",description:"Owner only: record an already-completed family-to-family payment, not initiate any money transfer. Use exact pending transfer after getting settlement.",inputSchema:{type:"object",properties:{from:{type:"string"},to:{type:"string"},amountInr:{type:"number"}},required:["from","to","amountInr"],additionalProperties:false}}
];
export async function POST(req:Request){
 const msg=await req.json() as {id?:unknown;method?:string;params?:{name?:string;arguments?:Record<string,unknown>}};
 const answer=(result:unknown)=>Response.json({jsonrpc:"2.0",id:msg.id??null,result});
 const error=(message:string)=>answer({isError:true,content:[{type:"text",text:message}]});
 if(msg.method==="server/discover")return answer({supportedVersions:["2026-07-28"],capabilities:{tools:{}}});
 if(msg.method==="tools/list")return answer({tools});
 if(msg.method!=="tools/call")return Response.json({jsonrpc:"2.0",id:msg.id??null,error:{code:-32601,message:"Method not found"}});
 try{
  const name=msg.params?.name,args=msg.params?.arguments??{};
  if(name!=="get_settlement"&&(!env.OWNER_EMAIL||!req.headers.get("oai-authenticated-user-id")||req.headers.get("oai-authenticated-user-email")?.toLowerCase()!==env.OWNER_EMAIL.toLowerCase()))return error("Only the authenticated site owner can change the closed ledger.");
  const data=name==="get_settlement"?await readSettlement():name==="add_late_expense"?await addLateExpense(args):name==="mark_settlement_paid"?await markPaid(args):null;
  return data?answer({content:[{type:"text",text:JSON.stringify(data)}]}):error("Unknown tool.");
 }catch(e){return error(e instanceof Error?e.message:"Request failed.");}
}
