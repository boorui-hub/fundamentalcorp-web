import nextEnv from '@next/env'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import sharp from 'sharp'
nextEnv.loadEnvConfig(process.cwd());Object.assign(process.env,{NODE_ENV:'production'})
const {getPayload}=await import('payload');const {default:config}=await import('../payload.config');const p=await getPayload({config})
const {businessSummary}=await import('../lib/business-summary')
const {siteProductPage}=await import('../lib/site-data')
const prefix='verify-completion-'+Date.now(),created:{collection:any;id:number}[]=[],checks:string[]=[]
async function create(collection:any,data:any,options:any={}){const d=await p.create({collection,data,...options} as any);created.push({collection,id:d.id});return d as any}
const pass=(name:string)=>{checks.push(name);console.log('PASS',name)}
async function reject(fn:()=>Promise<any>,name:string){await assert.rejects(fn);pass(name)}
try{
 const ta=await create('teams',{name:prefix+'-A'}),tb=await create('teams',{name:prefix+'-B'})
 const makeUser=async(role:string,team?:number)=>({...await create('users',{email:`${prefix}-${role}-${team||0}@example.com`,password:'Test-only-Pass-9x!',name:role,role,team,approved:true}),collection:'users'})
 const admin=await makeUser('admin'),sales=await makeUser('sales',ta.id),other=await makeUser('sales',tb.id),manager=await makeUser('manager',ta.id),editor=await makeUser('editor')
 const leadData={companyName:prefix,contactName:'Engineer',email:'test@example.com',application:'automotive',requirement:{root:{type:'root',version:1,children:[{type:'paragraph',version:1,children:[{type:'text',version:1,text:'quantity 10000 production Q1',format:0,detail:0,mode:'normal',style:''}],direction:null,format:'',indent:0}],direction:null,format:'',indent:0}},status:'new'}
 const lead=await create('leads',{...leadData,assignedTo:other.id,team:tb.id},{user:sales,overrideAccess:false});assert.equal(lead.assignedTo.id||lead.assignedTo,sales.id);assert.equal(lead.bantScore,100);pass('Sales cannot spoof ownership; BANT computes 100')
 const otherLead=await create('leads',{...leadData,companyName:prefix+'-other'},{user:other,overrideAccess:false})
 await reject(()=>p.findByID({collection:'leads',id:lead.id,user:other,overrideAccess:false}),'Other sales cannot read lead')
 await reject(()=>p.update({collection:'leads',id:lead.id,user:other,overrideAccess:false,data:{status:'closed_won'}}),'Other sales cannot update lead')
 await reject(()=>p.findByID({collection:'leads',id:otherLead.id,user:manager,overrideAccess:false}),'Manager cannot read other team')
 assert.equal((await p.findByID({collection:'leads',id:lead.id,user:manager,overrideAccess:false})).id,lead.id);pass('Manager can read own team')
 await reject(()=>p.findByID({collection:'leads',id:lead.id,user:editor,overrideAccess:false}),'Content editor cannot read sales data')
 await reject(()=>p.create({collection:'products',user:sales,overrideAccess:false,data:{name:'forbidden',slug:prefix,category:'eMMC',publicationStatus:'draft'}}),'Sales cannot change website products')
 const scene=(await p.find({collection:'applications',where:{slug:{equals:'smart-car'}},overrideAccess:false})).docs[0];assert.equal(scene.industry,'automotive');pass('Device maps to canonical industry')
 const series=(await p.find({collection:'series',limit:1})).docs[0]
 const product=await create('products',{name:prefix,slug:prefix,category:'eMMC',publicationStatus:'draft',isSample:false,series:series.id,recordType:'model',modelNumber:prefix,capacity:'128GB',interface:'eMMC 5.1',temperature:'-40~85°C',package:'BGA',scenarios:[scene.id]},{user:editor,overrideAccess:false})
 await reject(()=>p.update({collection:'products',id:product.id,user:editor,overrideAccess:false,data:{publicationStatus:'published'}}),'Unconfirmed specifications cannot publish')
 await p.update({collection:'products',id:product.id,user:editor,overrideAccess:false,data:{specificationsConfirmed:true,publicationStatus:'published'}})
 assert.ok((await siteProductPage({application:'smart-car',q:prefix})).docs.some(d=>d.id===product.id));pass('Scene-product database filtering works')
 await p.update({collection:'products',id:product.id,user:editor,overrideAccess:false,data:{publicationStatus:'draft'}})
 await reject(()=>p.findByID({collection:'products',id:product.id,overrideAccess:false}),'Draft product is private')
 const campaign=await create('campaigns',{name:prefix,code:prefix},{user:admin,overrideAccess:false})
 const quote=await create('quotes',{number:prefix+'-Q',lead:lead.id,currency:'CNY',items:[{product:product.id,description:'Verification item',quantity:3,unitPriceCents:12345}],validUntil:new Date(Date.now()+86400000).toISOString(),status:'sent'},{user:sales,overrideAccess:false})
 assert.equal(quote.totalCents,37035);assert.equal((await p.findByID({collection:'leads',id:lead.id})).status,'quoted');pass('Quote exact integer total and pipeline automation')
 await reject(()=>p.create({collection:'quotes',user:other,overrideAccess:false,data:{number:prefix+'-BAD',lead:lead.id,currency:'CNY',items:[{description:'forbidden',quantity:1,unitPriceCents:1}],validUntil:new Date().toISOString(),status:'draft'}}),'Cannot attach business record to another owner lead')
 await reject(()=>p.update({collection:'quotes',id:quote.id,user:sales,overrideAccess:false,data:{items:[{description:'invalid',quantity:1.5,unitPriceCents:100}]}}),'Fractional item quantities rejected')
 const sample=await create('samples',{number:prefix+'-S',lead:lead.id,product:product.id,quantity:2,status:'preparing',recipient:'Test recipient'},{user:sales,overrideAccess:false})
 await reject(()=>p.update({collection:'samples',id:sample.id,user:sales,overrideAccess:false,data:{status:'shipped'}}),'Shipping requires tracking and timestamp')
 await p.update({collection:'samples',id:sample.id,user:sales,overrideAccess:false,data:{status:'shipped',trackingNumber:'TEST-ONLY',shippedAt:new Date().toISOString()}})
 const order=await create('orders',{number:prefix+'-O',lead:lead.id,quote:quote.id,currency:'CNY',campaign:campaign.id,items:quote.items,status:'confirmed'},{user:sales,overrideAccess:false});assert.equal((await p.findByID({collection:'leads',id:lead.id})).status,'closed_won');pass('Sample and order pipeline updates')
 const payment=await create('payments',{number:prefix+'-P',order:order.id,amountCents:20000,receivedAt:new Date().toISOString(),reference:prefix,status:'pending'},{user:sales,overrideAccess:false})
 await reject(()=>p.update({collection:'payments',id:payment.id,user:sales,overrideAccess:false,data:{status:'confirmed'}}),'Sales cannot confirm financial receipt')
 await p.update({collection:'payments',id:payment.id,user:manager,overrideAccess:false,data:{status:'confirmed'}})
 await reject(()=>p.update({collection:'payments',id:payment.id,user:manager,overrideAccess:false,data:{amountCents:1}}),'Confirmed receipt cannot be altered')
 await create('expenses',{campaign:campaign.id,currency:'CNY',amountCents:10000,spentAt:new Date().toISOString(),reference:prefix},{user:admin,overrideAccess:false})
 const summary=await businessSummary(p,admin);const marketing=summary.marketing.find(r=>r.campaign===prefix)!;assert.equal(marketing.roi,1);assert.equal(marketing.received,20000);assert.ok(summary.tasks.some(t=>t.title.includes(quote.number)));pass('ROI uses confirmed receipts and real spend; reminders generated')
 const isolated=await businessSummary(p,other);assert.ok(!isolated.recentOrders.some(o=>o.id===order.id));pass('Business totals respect ownership')
 await p.update({collection:'payments',id:payment.id,user:manager,overrideAccess:false,data:{status:'void',note:'Verification reversal'}});assert.equal((await businessSummary(p,admin)).marketing.find(r=>r.campaign===prefix)!.received,0);pass('Voided receipt excluded from ROI')
 const good=await sharp({create:{width:1200,height:1200,channels:3,background:'#ccddee'}}).png().toBuffer()
 const media=await create('media',{alt:'Verification square',purpose:'product'},{user:editor,overrideAccess:false,file:{data:good,mimetype:'image/png',name:prefix+'.png',size:good.length}})
 const bad=await sharp({create:{width:320,height:180,channels:3,background:'#ccddee'}}).png().toBuffer()
 await reject(()=>p.create({collection:'media',user:editor,overrideAccess:false,data:{alt:'Too small',purpose:'product'},file:{data:bad,mimetype:'image/png',name:prefix+'-bad.png',size:bad.length}}),'Undersized upload blocked using actual pixels')
 await reject(()=>p.updateGlobal({slug:'site-settings',user:editor,overrideAccess:false,data:{heroPoster:media.id}}),'Wrong image ratio rejected at image slot')
 const content='BT /F1 12 Tf 30 100 Td (Verification fixture only) Tj ET'
 const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 200] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>',`<< /Length ${content.length} >>\nstream\n${content}\nendstream`,'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>']
 let pdfText='%PDF-1.4\n';const offsets=[0];objects.forEach((o,i)=>{offsets.push(pdfText.length);pdfText+=`${i+1} 0 obj\n${o}\nendobj\n`});const start=pdfText.length;pdfText+=`xref\n0 6\n0000000000 65535 f \n${offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n ').join('\n')}\ntrailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${start}\n%%EOF\n`;const pdf=Buffer.from(pdfText)
 const document=await create('documents',{title:prefix,version:'1.0',releasedAt:new Date().toISOString(),distribution:'request',publicationStatus:'published',products:[product.id]},{user:editor,overrideAccess:false,file:{data:pdf,mimetype:'application/pdf',name:prefix+'.pdf',size:pdf.length}})
 await reject(()=>p.findByID({collection:'documents',id:document.id,overrideAccess:false}),'Gated PDF is not anonymously readable')
 const request=await create('document-requests',{lead:lead.id,document:document.id,submissionId:prefix,status:'pending'})
 const approved=await p.update({collection:'document-requests',id:request.id,user:manager,overrideAccess:false,data:{status:'approved'}});assert.equal(approved.token?.length,64);assert.ok(Date.parse(approved.expiresAt!)>Date.now());pass('Document approval issues expiring token')
 if(process.env.TEST_BASE_URL){
  const base=process.env.TEST_BASE_URL;assert.ok(['127.0.0.1','localhost'].includes(new URL(base).hostname))
  assert.ok([401,403,404].includes((await fetch(base+document.url)).status))
  const download=await fetch(base+approved.downloadLink);assert.equal(download.status,200);assert.equal(download.headers.get('content-type'),'application/pdf');assert.deepEqual(Buffer.from(await download.arrayBuffer()),pdf)
  await p.update({collection:'document-requests',id:request.id,user:manager,overrideAccess:false,data:{status:'rejected'}})
  assert.equal((await fetch(base+approved.downloadLink)).status,404)
  pass('HTTP PDF access blocks direct access, serves approved bytes and rejects revoked token')
 }
 await fs.mkdir('docs/verification/business',{recursive:true});await fs.writeFile('docs/verification/business/integration.json',JSON.stringify({at:new Date().toISOString(),checks},null,2))
}finally{
 const leadIds=created.filter(r=>r.collection==='leads').map(r=>r.id)
 if(leadIds.length)await p.delete({collection:'follow-ups',where:{lead:{in:leadIds}}})
 for(const r of created.reverse())try{await p.delete(r)}catch(e){console.error('Cleanup failed',r,(e as Error).message)}
 await p.destroy()
}
console.log(`Completed ${checks.length} integration checks; test records removed`);process.exit(0)
