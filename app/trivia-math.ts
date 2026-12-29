import type {LedgerExpense} from "./settlement-math";
export const categories=[
 {id:"flights",label:"Flights",icon:"✈️",color:"#167fa4"},
 {id:"packages",label:"Hotels & sightseeing packages",icon:"🏝️",color:"#0e6567"},
 {id:"stays",label:"Stays only",icon:"🏨",color:"#3db8aa"},
 {id:"food",label:"Food & drinks",icon:"🍽️",color:"#e3a642"},
 {id:"activities",label:"Experiences & activities",icon:"🤿",color:"#b86c75"},
 {id:"transport",label:"Local transport & ferries",icon:"⛴️",color:"#7588c4"},
 {id:"other",label:"Other / unspecified",icon:"🧾",color:"#83969d"},
] as const;
export function classify(e:LedgerExpense){
 const d=e.description.toLowerCase().trim();
 if(/\b(flights?|airfare|air\s*tickets?|airline)\b/.test(d))return "flights";
 if(/\b(hotel|stay|resort|accommodation)\b/.test(d)&&/package|sight\s*see|sigh\s*see/.test(d))return "packages";
 if(/food|drinks?|breakfast|lunch|dinner|cafe|café|coffee|\btea\b|sandwich|dessert|desert|ice\s*cream|coconut|fruits?|liquor|aam panna|restaurant|meal|snack/.test(d))return "food";
 if(/hotel|resort|accommodation|check\s*out|sea\s*shell|\bstay\b/.test(d))return "stays";
 if(/star\s*gazing|water\s*sports?|scuba|snorkel|guide|sight\s*see|sigh\s*see|activity|activities|adventure|kayak|trek/.test(d))return "activities";
 if(/\b(auto|cab|bus|taxi|ferry|ferries|cruise|driver|transport|transfer|boat)\b/.test(d))return "transport";
 return "other";
}
export function breakdown(items:LedgerExpense[]){
 return categories.map(c=>{const entries=items.filter(e=>classify(e)===c.id);return {...c,entries,amount:entries.reduce((s,e)=>s+e.amount,0)}}).filter(c=>c.amount>0).sort((a,b)=>b.amount-a.amount);
}
