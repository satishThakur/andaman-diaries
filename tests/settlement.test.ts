import {test} from 'node:test';
import assert from 'node:assert/strict';
import {settle} from '../app/settlement-math';
import {familyOf} from '../app/families';
import {classify} from '../app/trivia-math';
const create=(name:string,amount:number,description='demo')=>({id:name,name,amount,description,createdAt:0});
test('minimum two transfers for two independent exact matches',()=>{
 const data=[create('Arjun',900),create('Vikram',800),create('Dev',100),create('Kabir',200),create('Ravi',500),create('Aman',500)];
 const result=settle(data,[]);
 assert.equal(result.total,3000);
 assert.equal(result.pending.length,2);
 assert.equal(result.pending.reduce((s,t)=>s+t.amount,0),700);
 const next=settle(data,result.pending.map((p,i)=>({...p,id:String(i),paidAt:1})));
 assert.equal(next.pending.length,0);
 assert.ok(next.balances.every(b=>b.balance===0));
});
test('integer remainder and unassigned names',()=>{
 const result=settle([create('Arjun',101)],[]);
 assert.equal(result.balances.reduce((s,b)=>s+b.share,0),101);
 assert.equal(result.balances.reduce((s,b)=>s+b.balance,0),0);
 assert.equal(settle([create('Unknown',100)],[]).pending.length,0);
});
test('case-insensitive family lookup and food at hotel checkout',()=>{
 assert.equal(familyOf(' ARJUN coral ')?.name,'Coral');
 assert.equal(classify(create('Arjun',100,'Hotel checkout snacks')),'food');
});
