"use client";
import {useState,useEffect,useCallback,useRef} from "react";
import TripPhotos from "./trip-photos";
import TripStar from "./trip-star";
import AuditLog from "./audit-log";
import PostcardStudio from "./postcard";
import FamilyCollage from "./family-collage";
import MemoriesGallery from "./memories-gallery";
import JourneyMap from "./journey-map";
import SettlementPanel from "./settlement-panel";
import TripTrivia from "./trip-trivia";
import FamilySettlements,{familyTransfers,netFamilySpend} from "./family-settlements";
import type {PaidTransfer} from "./settlement-math";
import {families,familyOf,personKey} from "./families";
type FinanceTab="settlement"|"families"|"expenses"|"trivia";
const tabLabels:Record<FinanceTab,string>={settlement:"Settlement",families:"Families",expenses:"Expenses",trivia:"Trivia"};
type Expense={id:string;name:string;amount:number;description:string;createdAt:number};
const money=(n:number)=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",minimumFractionDigits:n%100?2:0,maximumFractionDigits:2}).format(n/100);
export default function Home(){
 const [items,setItems]=useState<Expense[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState("");
 const [settlementPayments,setSettlementPayments]=useState<PaidTransfer[]|null>(null);
 const [fullySettled,setFullySettled]=useState(false);
 const [selectedTab,setSelectedTab]=useState<FinanceTab|null>(null);
 const tabOrder:FinanceTab[]=fullySettled?["trivia","families","expenses","settlement"]:["settlement","families","expenses","trivia"];
 const activeTab=selectedTab??tabOrder[0];
 const version=useRef(0);
 const [expenseFilter,setExpenseFilter]=useState("all");
 const [shareLabel,setShareLabel]=useState("Share link");

 const load=useCallback(async()=>{const v=++version.current; try{const r=await fetch("/api/expenses",{cache:"no-store"});if(!r.ok)throw Error(); const data=await r.json() as Expense[];if(v===version.current){setItems(data);setLoading(false);setError("");}}catch{if(v===version.current){setLoading(false);setError("Could not load expenses. Please reconnect and retry.");}}},[]);
 useEffect(()=>{void load();const timer=setInterval(load,12000);window.addEventListener("focus",load);return ()=>{clearInterval(timer);window.removeEventListener("focus",load);}},[load]);
 const totals=new Map<string,{name:string;amount:number}>(); for(const e of items){const k=e.name.toLowerCase();const t=totals.get(k);totals.set(k,{name:t?.name??e.name,amount:(t?.amount??0)+e.amount});}
 const people=[...totals.values()].sort((a,b)=>b.amount-a.amount);
 const total=items.reduce((s,e)=>s+e.amount,0);
 const familyTotals=families.map((f,i)=>({...f,paid:items.filter(e=>familyOf(e.name)?.name===f.name).reduce((sum,e)=>sum+e.amount,0),share:Math.floor(total/families.length)+(i<total%families.length?1:0)})).sort((a,b)=>b.paid-a.paid||a.name.localeCompare(b.name));
 const unassigned=items.filter(e=>!familyOf(e.name));
 const unassignedPaid=unassigned.reduce((s,e)=>s+e.amount,0);
 const filterPeople=new Map<string,string>(families.flatMap(f=>[...f.members,...f.children].map(m=>[personKey(m),m] as [string,string])));
 for(const e of items) if(!filterPeople.has(personKey(e.name))) filterPeople.set(personKey(e.name),e.name);
 const filters=[...filterPeople.entries()].sort((a,b)=>a[1].localeCompare(b[1]));
 const shownItems=expenseFilter==="all"?items:expenseFilter.startsWith("family:")?items.filter(e=>familyOf(e.name)?.name===expenseFilter.slice(7)):items.filter(e=>personKey(e.name)===expenseFilter.slice(7));
 const shownTotal=shownItems.reduce((sum,e)=>sum+e.amount,0);
 async function share(){try{if(navigator.share){await navigator.share({title:"Andaman Diaries 2026",url:location.href});}else{await navigator.clipboard.writeText(location.href);setShareLabel("Link copied!");}}catch(e){if(!(e instanceof DOMException&&e.name==="AbortError"))setShareLabel("Try sharing again");}}
 function openCollage(){const studio=document.getElementById("family-collage") as HTMLDetailsElement|null;if(!studio)return;studio.open=true;studio.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"});document.getElementById("collage-family")?.focus({preventScroll:true});}
 function openPostcard(){const studio=document.getElementById("postcard-studio") as HTMLDetailsElement|null;if(!studio)return;studio.open=true;studio.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"});document.getElementById("postcard-name")?.focus({preventScroll:true});}
 return <main>
 <div className="masthead"><header className="hero-overlay"><div className="hero-copy"><h1>Andaman<br/><span className="hero-diaries">Diaries</span> <span className="hero-year">2026</span></h1><p>24–29 December 2026</p></div><div className="hero-actions"><button type="button" className="hero-share" onClick={share}>{shareLabel}</button><button type="button" className="hero-postcard" aria-label="Build a postcard" onClick={openPostcard}>Postcard</button><button type="button" className="hero-collage" aria-label="Create family collage" onClick={openCollage}>Collage</button></div></header><JourneyMap/></div>
 <section className="total"><p>Total spent</p><strong>{loading?"—":money(total)}</strong><div className="total-family-share"><b>{loading?"—":money(Math.round(total/families.length))}</b><span>per family{!loading&&total%families.length!==0?" · approx.":""}</span></div><span>{loading?"Loading…":items.length+" expense"+(items.length===1?"":"s")+" · "+people.length+(people.length===1?" person":" people")}</span></section>
 <section className="finance-hub" aria-label="Trip finances">
 <div className="finance-tabs" role="tablist" aria-label="Trip finances">
 {tabOrder.map((tab,i)=><button key={tab} id={"finance-tab-"+tab} type="button" role="tab" aria-selected={activeTab===tab} aria-controls={"finance-panel-"+tab} tabIndex={activeTab===tab?0:-1} className={"finance-tab"+(activeTab===tab?" active":"")} onClick={()=>setSelectedTab(tab)} onKeyDown={e=>{
 let next:FinanceTab|undefined;if(e.key==="ArrowRight")next=tabOrder[(i+1)%tabOrder.length];else if(e.key==="ArrowLeft")next=tabOrder[(i+tabOrder.length-1)%tabOrder.length];else if(e.key==="Home")next=tabOrder[0];else if(e.key==="End")next=tabOrder[tabOrder.length-1];
 if(next){e.preventDefault();setSelectedTab(next);document.getElementById("finance-tab-"+next)?.focus()}
 }}>{tabLabels[tab]}</button>)}
 </div>
 {error&&<p role="alert" className="error">{error} <button className="textbtn" onClick={load}>Retry</button></p>}
 <div role="tabpanel" id="finance-panel-settlement" aria-labelledby="finance-tab-settlement" hidden={activeTab!=="settlement"}><SettlementPanel onPayments={setSettlementPayments} onSettled={setFullySettled}/></div>
 <div role="tabpanel" id="finance-panel-families" aria-labelledby="finance-tab-families" hidden={activeTab!=="families"}>
 <section className="panel family-panel"><div className="sectionHead"><h2>Family expenses</h2><button className="textbtn" type="button" onClick={openCollage}>Create collage</button></div><p className="family-summary" style={{marginTop:0}}>{loading?"Loading…":"Equal share across "+families.length+" families: "+money(Math.floor(total/families.length))+(total%families.length?" (rounded per family)":"")}</p>
 {familyTotals.map(f=>{
 const remaining=!loading&&!unassigned.length&&settlementPayments!==null?netFamilySpend(f.paid,settlementPayments,f.name)-f.share:null;
 const status=remaining===null?"unknown":remaining===0?"settled":remaining<0?"deficit":"excess";
 return <div className={"family-breakdown family-status-"+status} key={f.name}><div className="family-row"><div className="family-identity">{f.photo?<img className="family-photo" src={f.photo} alt={f.name+" family"}/>:<div className="family-photo family-initial" aria-hidden="true">{f.name[0]}</div>}<div className="family-name"><b>{f.name} family</b><small>{f.members.join(" & ")}</small><small className="family-kids">{f.children.join(" & ")}</small></div></div><div className="family-paid"><b>{loading?"—":money(f.paid)}</b><small>Expenses paid</small>{!loading&&!unassigned.length&&<small>{"Share: "+money(f.share)}</small>}{remaining!==null&&<span className={"family-balance-badge "+status}>{status==="settled"?"✓ Settled":status==="deficit"?"Deficit · "+money(-remaining):"Excess · "+money(remaining)}</span>}</div></div>{!loading&&settlementPayments&&<FamilySettlements family={f.name} payments={settlementPayments} expensePaid={f.paid}/>}</div>})}
 {!settlementPayments&&!loading&&<p className="family-summary">Settlement details unavailable until the latest settlement loads.</p>}
 {!!settlementPayments?.length&&<p className="family-summary family-settlement-note">Deficit = still owes. Excess = still receives. Completed transfers affect net family cost, not total trip expenses.</p>}
 {unassigned.length>0&&<div className="unassigned"><b>Unassigned expenses · {money(unassignedPaid)}</b><p>Family balances are paused until these payers are assigned to a family. Their expenses are still included in the trip total.</p></div>}
 </section>
 </div>
 <div role="tabpanel" id="finance-panel-expenses" aria-labelledby="finance-tab-expenses" hidden={activeTab!=="expenses"}>
 <section className="panel history"><div className="sectionHead"><h2>All expenses</h2><button className="textbtn" onClick={load}>Refresh</button></div>
 <div className="expense-filter"><label htmlFor="expense-filter">Filter by person or family</label><select id="expense-filter" value={expenseFilter} onChange={e=>{setExpenseFilter(e.target.value);}}><option value="all">All expenses</option><optgroup label="Families">{families.map(f=><option key={f.name} value={"family:"+f.name}>{f.name} family</option>)}</optgroup><optgroup label="People">{filters.map(([key,label])=><option key={key} value={"person:"+key}>{label}</option>)}</optgroup></select>
 <div className="filter-total" aria-live="polite"><span>{loading?"Loading…":shownItems.length+" expense"+(shownItems.length===1?"":"s")}</span><b>{loading?"—":money(shownTotal)}</b>{expenseFilter!=="all"&&<button className="textbtn" onClick={()=>setExpenseFilter("all")}>Clear</button>}</div></div>
 {shownItems.length===0?<p className="empty">{loading?"Loading…":expenseFilter==="all"?"No expenses yet.":"No expenses for this selection."}</p>:shownItems.map(e=><article key={e.id}><div className="expenseMain"><div className="grow"><b>{e.description}</b><small>{e.name}{familyOf(e.name)?" · "+familyOf(e.name)?.name+" family":" · Unassigned"} · {new Date(e.createdAt).toLocaleDateString("en-IN",{day:"numeric",month:"short",timeZone:"Asia/Kolkata"})}</small></div><b>{money(e.amount)}</b></div></article>)}{expenseFilter.startsWith("family:")&&settlementPayments&&familyTransfers(settlementPayments,expenseFilter.slice(7)).length>0&&<div className="filtered-settlement"><h3>Completed settlements</h3><FamilySettlements family={expenseFilter.slice(7)} payments={settlementPayments} expensePaid={shownTotal}/><p className="family-summary family-settlement-note">Not included in the expense subtotal above.</p></div>}</section>
 <details className="panel individual-panel"><summary>Paid by each person</summary>{people.length?people.map(p=><div className="person" key={p.name}><span className="avatar">{p.name[0].toUpperCase()}</span><span className="grow">{p.name}</span><b>{money(p.amount)}</b></div>):<p className="empty">{loading?"Loading…":"Totals will appear as expenses are added."}</p>}</details>
 <AuditLog revision={0}/>
 </div>
 <div role="tabpanel" id="finance-panel-trivia" aria-labelledby="finance-tab-trivia" hidden={activeTab!=="trivia"}><TripTrivia items={items} loading={loading} error={!!error}/></div>
 </section>
 <TripPhotos/>
 <button type="button" className="gallery-jump secondary" onClick={()=>{const gallery=document.getElementById("memories-gallery") as HTMLDetailsElement|null;if(gallery){gallery.open=true;gallery.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"})}}}>Open my memories gallery</button>

 <TripStar/>
 <PostcardStudio/>
 <FamilyCollage/>
 <MemoriesGallery/>
 <footer>Trip closed · expenses are read-only.</footer></main>;
}
