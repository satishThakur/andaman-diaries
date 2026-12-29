"use client";
import {breakdown} from "./trivia-math";
import type {LedgerExpense} from "./settlement-math";
const money=(n:number)=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",minimumFractionDigits:n%100?2:0,maximumFractionDigits:2}).format(n/100);
export default function TripTrivia({items,loading,error}:{items:LedgerExpense[];loading:boolean;error:boolean}){
 const rows=breakdown(items),total=items.reduce((s,e)=>s+e.amount,0);
 const food=rows.find(r=>r.id==="food")?.amount??0;
 const largest=rows[0];
 return <section className="panel trip-trivia" id="trip-trivia">
  <div className="trivia-heading"><span className="trivia-mark" aria-hidden="true">✦</span><div><h2>Trip trivia</h2><p>Where our Andaman memories took us — and our rupees.</p></div></div>
  {error?<p className="error">Unable to load the latest breakdown. Refresh the page to retry.</p>:loading?<p className="empty">Calculating our trip trivia…</p>:!total?<p className="empty">No expenses yet.</p>:<>
    <div className="trivia-highlights"><div><small>Biggest spend</small><strong>{largest.label}</strong><span>{money(largest.amount)}</span></div><div><small>Food & drinks per day</small><strong>{money(Math.round(food/6))}</strong><span>Across 6 trip days</span></div></div>
    <div className="trivia-chart-label"><b>Where the money went</b><span>{money(total)}</span></div>
    <div className="trivia-stack" role="img" aria-label={rows.map(c=>c.label+" "+(100*c.amount/total).toFixed(1)+"%").join(", ")}>{rows.map(c=><span key={c.id} style={{background:c.color,width:(100*c.amount/total)+"%"}}/>)}</div>
    <div className="trivia-categories">{rows.map(c=><details key={c.id} className="trivia-category"><summary><span className="trivia-icon" style={{background:c.color+"19"}} aria-hidden="true">{c.icon}</span><span className="trivia-category-name"><b>{c.label}</b><small>{c.entries.length} {c.entries.length===1?"expense":"expenses"} · {(100*c.amount/total).toFixed(1)}%</small><span className="trivia-track"><span style={{background:c.color,width:(100*c.amount/total)+"%"}}/></span></span><span className="trivia-currency">{money(c.amount)}</span><span className="trivia-chevron" aria-hidden="true">⌄</span></summary><div className="trivia-entries">{c.entries.map(e=><div key={e.id}><span>{e.description}<small>{e.name}</small></span><b>{money(e.amount)}</b></div>)}</div></details>)}</div>
    <p className="trivia-disclaimer">Categories are inferred from descriptions. Combined hotel and sightseeing packages are shown separately. Every expense is counted once; settlement payments are excluded.</p>
  </>}
 </section>
}
