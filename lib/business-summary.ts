import type {Payload} from 'payload'
import {isAdmin} from './access'
import {roi} from './commerce'
export async function businessSummary(p:Payload,user:any){
 const auth={user,overrideAccess:false as const,depth:0 as const}
 async function all(collection:any){const rows:any[]=[];let page=1,more=true;while(more){const r=await p.find({...auth,collection,limit:500,page});rows.push(...r.docs);more=r.hasNextPage;page++}return rows}
 const [leads,quotes,orders,payments,samples,tasks,campaigns,expenses]=await Promise.all([all('leads'),all('quotes'),all('orders'),all('payments'),all('samples'),all('follow-ups'),all('campaigns'),isAdmin(user)?all('expenses'):Promise.resolve([])])
 const currencies=[...new Set([...orders.map(o=>o.currency),...expenses.map(e=>e.currency)])]
 const financial=currencies.map(currency=>{const active=orders.filter(o=>o.currency===currency&&!['draft','cancelled'].includes(o.status));const received=payments.filter(x=>x.currency===currency&&x.status==='confirmed').reduce((s,x)=>s+x.amountCents,0);const booked=active.reduce((s,o)=>s+o.totalCents,0);return {currency,booked,received,outstanding:booked-received}})
 const marketing=isAdmin(user)?campaigns.flatMap(c=>{
 const linkedOrders=orders.filter(o=>o.campaign===c.id&&!['draft','cancelled'].includes(o.status)),ids=new Set(linkedOrders.map(o=>o.id))
 const cost=expenses.filter(e=>e.campaign===c.id),cash=payments.filter(x=>ids.has(x.order)&&x.status==='confirmed')
 const currencies=[...new Set([...cost.map(e=>e.currency),...cash.map(x=>x.currency),...linkedOrders.map(x=>x.currency)])]
 return currencies.map(currency=>{const spend=cost.filter(e=>e.currency===currency).reduce((s,x)=>s+x.amountCents,0),revenue=cash.filter(x=>x.currency===currency).reduce((s,x)=>s+x.amountCents,0);return {campaign:c.name,currency,spend,received:revenue,roi:roi(spend,revenue),leads:leads.filter(l=>l.utmCampaign===c.code).length,orders:linkedOrders.filter(o=>o.currency===currency).length}})
 }):[]
 const now=Date.now(),byLead=new Map(leads.map(l=>[l.id,l.companyName]))
 return {generatedAt:new Date().toISOString(),isAdmin:isAdmin(user),counts:{quotes:quotes.length,orders:orders.length,samples:samples.length,payments:payments.length},financial,marketing,tasks:tasks.filter(t=>t.status==='open').sort((a,b)=>a.dueAt.localeCompare(b.dueAt)).map(t=>({id:t.id,title:t.title,lead:t.lead,company:byLead.get(t.lead)||'',dueAt:t.dueAt,overdue:Date.parse(t.dueAt)<now})),expiringQuotes:quotes.filter(q=>q.status==='sent'&&Date.parse(q.validUntil)<now+7*86400000).map(q=>({id:q.id,number:q.number,validUntil:q.validUntil})),recentOrders:orders.slice(0,10).map(o=>({id:o.id,number:o.number,currency:o.currency,totalCents:o.totalCents,status:o.status}))}
}
