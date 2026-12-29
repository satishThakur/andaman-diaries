import {families,familyOf} from "./families";
export type LedgerExpense={id:string;name:string;amount:number;description:string;createdAt:number};
export type Transfer={from:string;to:string;amount:number};
export type PaidTransfer=Transfer & {id:string;paidAt:number};
export type FamilyBalance={name:string;paid:number;share:number;balance:number};
export function settle(expenses:LedgerExpense[],payments:PaidTransfer[]){
 const total=expenses.reduce((s,e)=>s+e.amount,0), unassigned=expenses.filter(e=>!familyOf(e.name));
 const balances:FamilyBalance[]=families.map((f,i)=>{
  const paid=expenses.filter(e=>familyOf(e.name)?.name===f.name).reduce((s,e)=>s+e.amount,0);
  const share=Math.floor(total/families.length)+(i<total%families.length?1:0);
  const transferred=payments.reduce((s,p)=>s+(p.from===f.name?p.amount:0)-(p.to===f.name?p.amount:0),0);
  return {name:f.name,paid,share,balance:paid-share+transferred};
 });
 if(unassigned.length) return {total,balances,unassigned,pending:[] as Transfer[],payments};
 // Maximize disjoint zero-sum groups. Every group of k nonzero balances needs
 // at least k-1 edges in a connected settlement graph. This proves minimality.
 const active=balances.filter(b=>b.balance!==0);
 const n=active.length, sums=Array.from({length:1<<n},(_,m)=>active.reduce((s,b,i)=>s+((m&(1<<i))?b.balance:0),0));
 const memo=new Map<number,number[]>();
 function groups(mask:number):number[]{
  if(!mask)return [];
  const cached=memo.get(mask);if(cached)return cached;
  let best=[mask];const first=mask&-mask;
  for(let sub=mask;sub;sub=(sub-1)&mask){
   if(!(sub&first)||sums[sub]!==0||sub===mask)continue;
   const candidate=[sub,...groups(mask^sub)];
   if(candidate.length>best.length)best=candidate;
  }
  memo.set(mask,best);return best;
 }
 const pending:Transfer[]=[];
 for(const g of groups((1<<n)-1)){
  const debt=active.filter((b,i)=>(g&(1<<i))&&b.balance<0).map(b=>({...b,balance:-b.balance}));
  const credit=active.filter((b,i)=>(g&(1<<i))&&b.balance>0).map(b=>({...b}));
  let i=0,j=0;
  while(i<debt.length&&j<credit.length){
   const amount=Math.min(debt[i].balance,credit[j].balance);
   pending.push({from:debt[i].name,to:credit[j].name,amount});
   debt[i].balance-=amount;credit[j].balance-=amount;
   if(!debt[i].balance)i++;if(!credit[j].balance)j++;
  }
 }
 return {total,balances,unassigned,pending,payments};
}
