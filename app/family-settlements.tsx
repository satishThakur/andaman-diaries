import type {PaidTransfer} from "./settlement-math";
const money=(n:number)=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",minimumFractionDigits:n%100?2:0,maximumFractionDigits:2}).format(n/100);
export function familyTransfers(payments:PaidTransfer[],family:string){
 return payments.filter(p=>p.from===family||p.to===family);
}
export function netFamilySpend(expensePaid:number,payments:PaidTransfer[],family:string){
 return expensePaid+payments.reduce((s,p)=>s+(p.from===family?p.amount:0)-(p.to===family?p.amount:0),0);
}
export default function FamilySettlements({family,payments,expensePaid}:{family:string;payments:PaidTransfer[];expensePaid:number}){
 const rows=familyTransfers(payments,family);
 if(!rows.length)return null;
 return <div className="family-settlement-lines">
  {rows.map(p=><div className="family-settlement-line" key={p.id}><span className="family-settlement-indicator" aria-hidden="true">{p.from===family?"↗":"↙"}</span><span className="family-settlement-description"><b>{p.from===family?"Settled to "+p.to:"Received from "+p.from}</b><small>{new Date(p.paidAt).toLocaleDateString("en-IN",{day:"numeric",month:"short",timeZone:"Asia/Kolkata"})} · Settled</small></span><b className={p.from===family?"settlement-outgoing":"settlement-incoming"}>{p.from===family?"+":"−"}{money(p.amount)}</b></div>)}
  <div className="family-net"><span>Net cost after settlement</span><b>{money(netFamilySpend(expensePaid,payments,family))}</b></div>
 </div>
}
