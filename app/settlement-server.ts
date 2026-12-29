import {getDb} from "../db";
import {expenses,settlementPayments,expenseAudit} from "../db/schema";
import {desc,sql,eq} from "drizzle-orm";
import {env} from "cloudflare:workers";
import {familyOf} from "./families";
import {settle} from "./settlement-math";
export async function readSettlement(){
 const db=getDb();
 // D1 batch provides one consistent snapshot of ledger and paid transfers.
 const [items,payments,audit]=await db.batch([
  db.select().from(expenses).orderBy(desc(expenses.createdAt)),
  db.select().from(settlementPayments).orderBy(desc(settlementPayments.paidAt)),
  db.select({revision:sql<number>`coalesce(max(${expenseAudit.id}),0)`}).from(expenseAudit)
 ]);
 return {...settle(items,payments),revision:audit[0].revision};
}
export async function addLateExpense(args:Record<string,unknown>){
 const {name,amountInr,description}=args;
 if(typeof name!=="string"||name.length>80||!familyOf(name)||typeof amountInr!=="number"||!Number.isFinite(amountInr)||amountInr<=0||amountInr>10000000||Math.abs(amountInr*100-Math.round(amountInr*100))>0.000001||typeof description!=="string"||!description.trim()||description.length>250)throw Error("Provide a recognized family member, positive INR amount (at most two decimals), and description.");
 const record={id:crypto.randomUUID(),name:name.trim(),amount:Math.round(amountInr*100),description:description.trim(),createdAt:Date.now()};
 await getDb().insert(expenses).values(record);
 return {added:record,settlement:await readSettlement()};
}
export async function markPaid(args:Record<string,unknown>){
 const from=args.from,to=args.to,amount=typeof args.amountInr==="number"?Math.round(args.amountInr*100):NaN;
 if(typeof from!=="string"||typeof to!=="string"||!Number.isSafeInteger(amount)||amount<=0)throw Error("Provide exact from, to and INR amount from current pending plan.");
 const state=await readSettlement();
 if(!state.pending.some(p=>p.from===from&&p.to===to&&p.amount===amount))throw Error("Transfer is not in the current pending plan. Refresh settlement first.");
 const id=crypto.randomUUID(),now=Date.now();
 // Guard against an expense or transfer changing between read and write.
 const result=await env.DB!.prepare("INSERT INTO settlement_payments (id,from_family,to_family,amount,paid_at) SELECT ?,?,?,?,? WHERE (SELECT COALESCE(MAX(id),0) FROM expense_audit)=? AND (SELECT COUNT(*) FROM settlement_payments)=?").bind(id,from,to,amount,now,state.revision,state.payments.length).run();
 if(result.meta.changes!==1)throw Error("Ledger changed concurrently. Refresh and retry.");
 return {recorded:{id,from,to,amount,paidAt:now},settlement:await readSettlement()};
}
