"use client";
import {useCallback,useEffect,useState,useRef} from "react";
import type {settle,Transfer,PaidTransfer} from "./settlement-math";
type State=ReturnType<typeof settle>;
const money=(n:number)=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",minimumFractionDigits:2,maximumFractionDigits:2}).format(n/100);
export default function SettlementPanel({onPayments,onSettled}:{onPayments:(payments:PaidTransfer[]|null)=>void;onSettled:(settled:boolean)=>void}){
 const [data,setData]=useState<State|null>(null),[error,setError]=useState(false);
 const [busy,setBusy]=useState(false),[message,setMessage]=useState(""),[actionError,setActionError]=useState("");
 const version=useRef(0),sending=useRef(false);
 const load=useCallback(async()=>{if(sending.current)return;const v=++version.current;try{const r=await fetch("/api/settlement",{cache:"no-store"});if(!r.ok)throw Error();const result=await r.json() as State;if(v===version.current){setData(result);onPayments(result.payments);onSettled(!result.unassigned.length&&!result.pending.length);setError(false)}}catch{if(v===version.current){setError(true);onPayments(null);onSettled(false)}}},[onPayments,onSettled]);
 async function recordSent(p:Transfer){
  if(sending.current)return;
  if(!window.confirm(`Confirm that ${p.from} family has already sent ${money(p.amount)} to ${p.to} family? This only records a settlement; it does not send money.`))return;
  sending.current=true;++version.current;setBusy(true);setMessage("");setActionError("");
  try{
   const r=await fetch("/api/settlement",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...p,confirmed:true})});
   const result=await r.json() as State & {error?:string};
   if(!r.ok)throw Error(result.error||"Could not record settlement.");
   setData(result);onPayments(result.payments);onSettled(!result.unassigned.length&&!result.pending.length);setError(false);setMessage(`${p.from} → ${p.to}: ${money(p.amount)} marked settled.`);
  }catch(e){setActionError(e instanceof Error?e.message:"Could not record settlement.");}
  finally{sending.current=false;setBusy(false);void load();}
 }
 useEffect(()=>{void load();const t=setInterval(load,12000);window.addEventListener("focus",load);return()=>{clearInterval(t);window.removeEventListener("focus",load)}},[load]);
 const pending=data?.pending??[],paid=data?.payments??[];
 return <section className="panel settlement-panel" id="settlement">
  <div className="sectionHead"><div><span className="settlement-lock">● Trip closed</span><h2>Final settlement</h2></div><button className="textbtn" onClick={load}>Refresh</button></div>
  <p className="settlement-note">Equal split across six families. Once you have sent the money, mark your transfer as sent. This is trust-based, with no login; the expense ledger remains read-only.</p>
  {error?<p role="alert" className="error">Unable to load live settlement. Please refresh before paying.</p>:!data?<p className="empty">Calculating settlement…</p>:data.unassigned.length?<p className="error">Settlement paused: {data.unassigned.length} expenses have unassigned payers.</p>:<>
   <div className="settlement-stats"><div><small>Remaining to transfer</small><strong>{money(pending.reduce((s,p)=>s+p.amount,0))}</strong></div><div><small>Pending transfers</small><strong>{pending.length}</strong><small>{paid.length} settled</small></div></div>
   <p className="settlement-note">{pending.length? "Minimum number of remaining transactions · amounts in INR":"All family balances are settled."}</p>
   <div className="settlement-table" role="table" aria-label="Settlement transactions">
    <div role="row" className="settlement-table-head"><span role="columnheader">From / To</span><span role="columnheader">Amount</span><span role="columnheader">Status</span></div>
    {pending.map(p=><div role="row" className="settlement-transfer" key={p.from+"-"+p.to}><div role="cell"><b>{p.from}</b><small>to {p.to}</small></div><b role="cell">{money(p.amount)}</b><div role="cell" className="settlement-status-actions"><span className="settlement-status pending">Pending</span><button type="button" className="settlement-sent-btn" disabled={busy} aria-label={"Mark "+p.from+" to "+p.to+" "+money(p.amount)+" as money sent"} onClick={()=>void recordSent(p)}>{busy?"Saving…":"Money sent"}</button></div></div>)}
    {paid.map(p=><div role="row" className="settlement-transfer" key={p.id}><div role="cell"><b>{p.from}</b><small>to {p.to}</small><small>{new Date(p.paidAt).toLocaleDateString("en-IN",{day:"numeric",month:"short",timeZone:"Asia/Kolkata"})}</small></div><b role="cell">{money(p.amount)}</b><span role="cell" className="settlement-status paid">Settled</span></div>)}
   </div>
   {message&&<p role="status" className="notice">{message}</p>}{actionError&&<p role="alert" className="error">{actionError}</p>}
   <details className="settlement-balances"><summary>Remaining family balances</summary>{data.balances.map(f=><div className="settlement-balance" key={f.name}><b>{f.name} family</b><span className={f.balance>0?"credit":f.balance<0?"debit":""}>{f.balance>0?"Receives "+money(f.balance):f.balance<0?"Pays "+money(-f.balance):"Settled"}</span></div>)}</details>
   <p className="settlement-note small-note">Status is self-reported by the group, not independently verified by a bank. The tracker does not move money. Late expenses recalculate only the unpaid balance.</p>
  </>}
 </section>;
}
