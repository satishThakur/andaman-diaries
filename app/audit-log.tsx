"use client";
import {useState,useEffect,useCallback,useRef} from "react";
type Expense={id:string;name:string;amount:number;description:string;createdAt:number};
type Audit={id:number;expenseId:string;action:"add"|"edit"|"delete";changedAt:number;before:Expense|null;after:Expense|null};
const money=(n:number)=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",minimumFractionDigits:n%100?2:0,maximumFractionDigits:2}).format(n/100);
const formatDate=(n:number)=>new Intl.DateTimeFormat("en-IN",{day:"numeric",month:"short",year:"numeric",hour:"numeric",minute:"2-digit",second:"2-digit",timeZone:"Asia/Kolkata"}).format(n);
export default function AuditLog({revision}:{revision:number}){
 const [rows,setRows]=useState<Audit[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(false),[open,setOpen]=useState(false);
 const latest=useRef(0);
 const load=useCallback(async()=>{const v=++latest.current;try{const r=await fetch("/api/audit",{cache:"no-store"});if(!r.ok)throw Error();const data=await r.json() as Audit[];if(v===latest.current){setRows(data);setError(false)}}catch{if(v===latest.current)setError(true)}finally{if(v===latest.current)setLoading(false)}},[]);
 useEffect(()=>{if(!open)return;void load();const timer=setInterval(load,12000);window.addEventListener("focus",load);return()=>{clearInterval(timer);window.removeEventListener("focus",load)}},[open,load,revision]);
 return <details className="panel audit-panel" onToggle={e=>setOpen(e.currentTarget.open)}><summary>Expense audit log</summary><p className="audit-note">Changes recorded from the time this feature was enabled. Times are IST. Editors are anonymous; payer names are not editor identities.</p>
 <div className="audit-top"><span>{loading?"Loading…":error?"Could not load history":rows.length+" change"+(rows.length===1?"":"s")}</span><button className="textbtn" onClick={load}>Refresh</button></div>
 {!loading&&!error&&!rows.length&&<p className="empty">No changes recorded yet.</p>}
 {rows.map(r=>{const record=r.after??r.before;if(!record)return null;return <article className="audit-entry" key={r.id}><div className="audit-heading"><span className={`audit-action ${r.action}`}>{r.action==="add"?"Added":r.action==="edit"?"Edited":"Deleted"}</span><small>{formatDate(r.changedAt)} IST</small></div><b>{record.description}</b>
 {r.action==="edit"&&r.before&&r.after?<div className="audit-changes">
 {r.before.name!==r.after.name&&<div><small>Payer</small><span className="old-value">{r.before.name}</span><span className="new-value">{r.after.name}</span></div>}
 {r.before.amount!==r.after.amount&&<div><small>Amount</small><span className="old-value">{money(r.before.amount)}</span><span className="new-value">{money(r.after.amount)}</span></div>}
 {r.before.description!==r.after.description&&<div><small>Description</small><span className="old-value">{r.before.description}</span><span className="new-value">{r.after.description}</span></div>}
 </div>:<p className="audit-record">{record.name} · {money(record.amount)}</p>}
 {r.action==="edit"&&r.before&&r.after&&r.before.name===r.after.name&&r.before.amount===r.after.amount&&r.before.description===r.after.description&&<p className="audit-record">No field changed.</p>}
 </article>})}</details>
}
