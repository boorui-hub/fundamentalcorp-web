import nextEnv from '@next/env'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {chromium, type Page} from 'playwright'
nextEnv.loadEnvConfig(process.cwd())
Object.assign(process.env,{NODE_ENV:'production'})
assert.ok(['localhost','127.0.0.1'].includes(new URL(process.env.DATABASE_URI!).hostname),'Only a local test database is allowed')
const {getPayload}=await import('payload'),{default:config}=await import('../payload.config')
const {businessSummary}=await import('../lib/business-summary')
const {summarizeLeads}=await import('../lib/metrics')
const p=await getPayload({config}),base='http://127.0.0.1:3100'
const stamp='closed-loop-'+Date.now(),folder='docs/verification/'+stamp,password=crypto.randomUUID()+'Aa1!'
await fs.mkdir(folder,{recursive:true})
const checks:any[]=[],errors:string[]=[],records:{collection:any,id:number}[]=[],contexts:any[]=[],sessions:string[]=[]
const collections=['users','teams','leads','products','series','media','videos','documents','document-requests','news','applications','analytics','quotes','samples','orders','payments','follow-ups','campaigns','expenses','business-files'] as const
const counts=async()=>Object.fromEntries(await Promise.all(collections.map(async collection=>[collection,(await p.count({collection})).totalDocs])))
const before=await counts()
const originalTheme=await p.findGlobal({slug:'theme-config',depth:0})
const originalDesign=await p.findGlobal({slug:'site-builder',depth:0,draft:false})
const originalDraft=await p.findGlobal({slug:'site-builder',depth:0,draft:true})
let templateChanged=false
async function assets(dir:string):Promise<string[]>{try{return (await Promise.all((await fs.readdir(dir,{withFileTypes:true})).map(async e=>e.isDirectory()?assets(path.join(dir,e.name)):[path.join(dir,e.name)]))).flat().sort()}catch(e:any){if(e.code==='ENOENT')return [];throw e}}
const beforeFiles=[...await assets('public/media'),...await assets('private'),...await assets('public/videos/uploads')].sort()
const saveReport=async(extra:any={})=>fs.writeFile(folder+'/report.json',JSON.stringify({stamp,at:new Date().toISOString(),checks,errors,...extra},null,2))
async function pass(name:string,detail:any={}){checks.push({name,...detail});console.log('PASS',name);await saveReport()}
async function create(collection:any,data:any){const d=await p.create({collection,data} as any);records.push({collection,id:d.id});return d as any}
const find=async(collection:any,field:string,value:any)=>(await p.find({collection,where:{[field]:{equals:value}},depth:0} as any)).docs[0] as any
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true})
let lastPage:Page|undefined,leadId:number|undefined,admin:any,baselineSummary:any,failure:any
async function context(){const c=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce',userAgent:'Mozilla/5.0 Chrome/140.0.0.0 Safari/537.36 ICVerification/'+stamp});contexts.push(c);const session=crypto.randomUUID();sessions.push(session);await c.addInitScript(id=>sessionStorage.setItem('ic-session',id),session);const pg=await c.newPage();pg.setDefaultTimeout(15000);pg.on('pageerror',e=>errors.push(e.message));lastPage=pg;return pg}
async function login(email:string){const pg=await context();await pg.goto(base+'/admin/login?manual=1');await pg.locator('input[name=email]').fill(email);await pg.locator('input[name=password]').fill(password);await pg.locator('button[type=submit]').click();await pg.waitForURL(base+'/admin');return pg}
async function open(pg:Page,collection:string,id:any='create'){lastPage=pg;assert.equal((await pg.goto(`${base}/admin/collections/${collection}/${id}`))?.status(),200);await pg.locator('#action-save').waitFor()}
async function fill(pg:Page,field:string,value:string){await pg.locator('#field-'+field).fill(value)}
async function select(pg:Page,field:string,label:string,search=false){const input=pg.locator('#field-'+field).getByRole('combobox');await input.click();if(search)await input.fill(label);await pg.getByRole('option',{name:label,exact:true}).click()}
async function date(pg:Page,field:string,value='10/15/2026'){const el=pg.locator('#field-'+field+' input');await el.fill(value);await el.press('Tab')}
async function save(pg:Page,collection:string){const response=pg.waitForResponse(r=>new URL(r.url()).pathname.startsWith('/api/'+collection)&&['POST','PATCH'].includes(r.request().method()));await pg.locator('#action-save').click();const r=await response;const json=await r.json();assert.ok(r.ok(),JSON.stringify(json));await pg.getByText(/成功/).first().waitFor();return json.doc as any}
async function screenshot(pg:Page,name:string){await pg.screenshot({path:folder+'/'+name+'.png',fullPage:true})}
async function commercial(pg:Page,collection:string,num:string,company:string){await open(pg,collection);await fill(pg,'number',num);await select(pg,'lead',company,true);await pg.getByRole('button',{name:'添加 Item',exact:true}).click();await fill(pg,'items__0__description','虚拟验收 eMMC 128GB');await fill(pg,'items__0__quantity','100');await fill(pg,'items__0__unitPriceCents','12345')}
try{
 if(process.env.TEST_TEMPLATE==='chip-atlas'){
  templateChanged=true
  await p.updateGlobal({slug:'theme-config',data:{activeTemplate:'chip-atlas'}})
  await p.updateGlobal({slug:'site-builder',data:{...originalDesign,template:'chip-atlas',_status:'published'}})
 }
 // Existing authorization, PDF and data-integrity regression, checked against the same DB baseline.
 const output=execFileSync(process.execPath,['--import','tsx','scripts/verify-completion.ts'],{encoding:'utf8',env:{...process.env,TEST_BASE_URL:base},timeout:120000})
 await fs.writeFile(folder+'/integration.log',output)
 assert.ok(!output.includes('Cleanup failed'))
 await fs.copyFile('docs/verification/business/integration.json',folder+'/integration.json')
 assert.deepEqual(await counts(),before,'Integration test must restore all collection counts')
 await pass('26 integration regressions and post-test record counts passed')
 const team=await create('teams',{name:stamp}),otherTeam=await create('teams',{name:stamp+'-other'})
 const user=async(role:string,teamId:number)=>({...await create('users',{email:`${stamp}-${role}-${teamId}@example.invalid`,password,name:stamp+'-'+role,role,team:teamId,approved:true}),collection:'users'})
 admin=await user('admin',team.id);const sales=await user('sales',team.id),manager=await user('manager',team.id),other=await user('sales',otherTeam.id)
 baselineSummary=await businessSummary(p,admin)
 const theme=await p.findGlobal({slug:'theme-config'});await pass('Current template recorded',{activeTemplate:theme.activeTemplate})
 const product=(await p.find({collection:'products',where:{publicationStatus:{equals:'published'}},depth:0,limit:1})).docs[0];assert.ok(product)
 const customer=await context(),company='虚拟闭环验收 '+stamp
 await customer.goto(base+'/applications/smart-car?utm_source=verification&utm_medium=cpc&utm_campaign='+stamp)
 await pass('Actual rendered template recorded',{renderedTemplate:await customer.locator('body').getAttribute('data-template')})
 if(process.env.TEST_TEMPLATE==='chip-atlas')assert.equal(await customer.locator('body').getAttribute('data-template'),'chip-atlas')
 await customer.locator('a[href*="/inquiry?application=smart-car"]').first().click()
 await customer.locator('[name=companyName]').fill(company);await customer.locator('[name=contactName]').fill('Test Engineer');await customer.locator('[name=email]').fill(stamp+'@example.invalid');await customer.locator('[name=requirement]').fill('虚拟测试：采购量 10000，eMMC 128GB，计划 Q1 量产。此数据仅用于本地验收。');await customer.locator('[name=consent]').check()
 const submitted=customer.waitForRequest(r=>new URL(r.url()).pathname==='/api/lead'&&r.method()==='POST')
 await customer.getByRole('button',{name:/提交需求/}).click();await customer.getByRole('status').filter({hasText:'需求已成功提交'}).waitFor();const submission=(await submitted).postDataJSON()
 const lead=await find('leads','email',stamp+'@example.invalid');assert.ok(lead);leadId=lead.id;records.push({collection:'leads',id:lead.id});assert.equal(lead.bantScore,100);assert.equal(lead.utmCampaign,stamp);assert.equal(lead.application,'automotive');assert.ok(lead.scenario)
 await screenshot(customer,'01-inquiry');await pass('Browser inquiry persisted with device, campaign and BANT 100',{leadId})
 const duplicate=await customer.request.post(base+'/api/lead',{data:submission,headers:{Origin:base}});assert.equal(duplicate.status(),200);assert.equal((await p.count({collection:'leads',where:{submissionId:{equals:submission.submissionId}}})).totalDocs,1)
 await pass('Replayed submission is idempotent')
 const ap=await login(admin.email);await open(ap,'leads',lead.id);await select(ap,'assignedTo',sales.email,true);await save(ap,'leads');assert.equal((await find('leads','id',lead.id)).assignedTo,sales.id)
 await pass('Administrator assigns the browser-created inquiry using UI')
 const sp=await login(sales.email);await open(sp,'leads',lead.id);await select(sp,'status','已联系');await sp.getByRole('button',{name:'添加 Note',exact:true}).click();await fill(sp,'notes__0__text','虚拟测试：已确认容量、接口和交付时间。');await save(sp,'leads');await select(sp,'status','技术评估');await save(sp,'leads');await screenshot(sp,'02-sales-followup')
 await pass('Assigned salesperson saves contact, note and technical review through UI')
 // Campaign and expense are also entered through the administrator UI.
 await open(ap,'campaigns');await fill(ap,'name',stamp);await fill(ap,'code',stamp);await fill(ap,'source','verification');const campaign=await save(ap,'campaigns');records.push({collection:'campaigns',id:campaign.id})
 await open(ap,'expenses');await select(ap,'campaign',stamp,true);await fill(ap,'amountCents','100000');await date(ap,'spentAt');await fill(ap,'reference',stamp+'-E');const expense=await save(ap,'expenses');records.push({collection:'expenses',id:expense.id})
 await commercial(sp,'quotes',stamp+'-Q',company);await select(sp,'status','已发出');await date(sp,'validUntil');await fill(sp,'terms','虚拟测试单据，不构成实际报价。');const quote=await save(sp,'quotes');records.push({collection:'quotes',id:quote.id});assert.equal(quote.totalCents,1234500);assert.equal((await find('leads','id',lead.id)).status,'quoted');await screenshot(sp,'03-quote')
 const print=sp.getByRole('link',{name:'打印已保存单据 / 保存 PDF'});await print.waitFor();const printHref=await print.getAttribute('href');await sp.goto(base+printHref);assert.match(await sp.locator('body').innerText(),/12,?345\.00/);await screenshot(sp,'04-quote-print')
 await pass('UI quotation calculates CNY 12345 and advances lead to quoted; print verified')
 await open(sp,'samples');await fill(sp,'number',stamp+'-S');await select(sp,'lead',company,true);await select(sp,'product',product.name,true);await fill(sp,'quantity','2');await fill(sp,'recipient','虚拟收件人，仅用于本地验收');await fill(sp,'trackingNumber',stamp+'-TRACK');await date(sp,'shippedAt');await select(sp,'status','已寄出');const sample=await save(sp,'samples');records.push({collection:'samples',id:sample.id});assert.equal((await find('leads','id',lead.id)).status,'sampling');await select(sp,'status','验证通过');await fill(sp,'feedback','虚拟测试：读写和温度验证通过。');await save(sp,'samples');await screenshot(sp,'05-sample')
 await pass('UI sample shipment advances lead and validation result persists')
 await commercial(sp,'orders',stamp+'-O',company);await select(sp,'quote',stamp+'-Q',true);await select(sp,'campaign',stamp,true);await date(sp,'dueAt');await select(sp,'status','已确认');const order=await save(sp,'orders');records.push({collection:'orders',id:order.id});assert.equal(order.totalCents,1234500);assert.equal((await find('leads','id',lead.id)).status,'closed_won');await screenshot(sp,'06-order')
 await pass('UI confirmed order retains quote and campaign and closes the same lead as won')
 await open(sp,'payments');await fill(sp,'number',stamp+'-P');await select(sp,'order',stamp+'-O',true);await fill(sp,'amountCents','1234500');await date(sp,'receivedAt');await fill(sp,'reference',stamp+'-BANK');const payment=await save(sp,'payments');records.push({collection:'payments',id:payment.id});assert.equal(payment.status,'pending')
 const denied=await sp.request.patch(`${base}/api/payments/${payment.id}`,{data:{status:'confirmed'}});assert.equal(denied.status(),403)
 const mp=await login(manager.email);await open(mp,'payments',payment.id);await select(mp,'status','已确认');await save(mp,'payments');await screenshot(mp,'07-payment-confirmed')
 const summary=await businessSummary(p,admin),row=summary.marketing.find(x=>x.campaign===stamp)!;assert.equal(row.received,1234500);assert.equal(row.spend,100000);assert.equal(row.roi,11.345);assert.equal(row.leads,1);assert.equal(row.orders,1)
 const tasks=(await p.find({collection:'follow-ups',where:{lead:{equals:lead.id}},depth:0})).docs;assert.equal(tasks.length,3)
 const savedLead=await find('leads','id',lead.id);assert.deepEqual(savedLead.stageHistory.map((s:any)=>s.status),['new','contacted','tech_review','quoted','sampling','closed_won']);assert.deepEqual(summarizeLeads([savedLead]).funnel.map(r=>r.count),[1,1,1,1]);assert.equal(savedLead.notes[0].text,'虚拟测试：已确认容量、接口和交付时间。')
 await ap.goto(base+'/admin/business');await ap.getByText(stamp,{exact:true}).waitFor();await screenshot(ap,'08-business-summary')
 await pass('UI manager confirms full payment; finance, ROI, attribution, three tasks and full stage history agree',{amountCents:1234500,spendCents:100000,roi:row.roi})
 for(const task of tasks){await open(sp,'follow-ups',task.id);await select(sp,'status','已完成');await fill(sp,'note','虚拟验收：跟进完成。');await save(sp,'follow-ups')}
 await open(sp,'orders',order.id);await select(sp,'status','已完成');await save(sp,'orders');assert.equal((await businessSummary(p,admin)).tasks.filter(t=>t.lead===lead.id).length,0)
 await pass('UI completes order and all generated follow-ups')
 const op=await login(other.email);for(const [collection,id] of [['leads',lead.id],['quotes',quote.id],['orders',order.id],['payments',payment.id]] as const){assert.ok([403,404].includes((await op.request.get(`${base}/api/${collection}/${id}`)).status()))}
 for(const route of ['/api/business-summary','/api/business-export?collection=quotes'])assert.equal((await customer.request.get(base+route)).status(),403)
 const exportResponse=await ap.request.get(base+'/api/business-export?collection=orders');assert.equal(exportResponse.status(),200);assert.match(await exportResponse.text(),new RegExp(stamp+'-O'))
 const immutable=await mp.request.patch(`${base}/api/payments/${payment.id}`,{data:{amountCents:1}});assert.equal(immutable.status(),400)
 await open(mp,'payments',payment.id);await select(mp,'status','已冲销');await fill(mp,'note','虚拟验收：测试冲销统计回退。');await save(mp,'payments');assert.equal((await businessSummary(p,admin)).marketing.find(x=>x.campaign===stamp)!.received,0);await screenshot(mp,'09-payment-void')
 await pass('Cross-team and anonymous access denied; export, immutable receipt and UI reversal verified')
 // All public routes, including actual detail slugs, at phone/tablet/desktop widths.
 const routes=['/','/products','/applications','/blog','/about','/inquiry','/privacy'];for(const collection of ['products','applications'] as const){const rows=await p.find({collection,where:{publicationStatus:{equals:'published'}},limit:100,depth:0});for(const d of rows.docs)routes.push('/'+collection+'/'+d.slug)}for(const d of (await p.find({collection:'posts',where:{publicationStatus:{equals:'published'}},limit:100,depth:0})).docs)routes.push('/blog/'+d.slug)
 for(const width of [390,768,1440]){await customer.setViewportSize({width,height:900});for(const route of routes){lastPage=customer;assert.equal((await customer.goto(base+route))?.status(),200,route);await customer.locator('h1').first().waitFor();await customer.locator('footer').scrollIntoViewIfNeeded();await customer.evaluate(()=>window.scrollTo(0,0));await customer.waitForTimeout(200);assert.ok(await customer.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`${route} overflows ${width}`);const broken=await customer.locator('img').evaluateAll(imgs=>imgs.filter(i=>i instanceof HTMLImageElement&&i.complete&&i.naturalWidth===0).map(i=>i.getAttribute('src')));assert.deepEqual(broken,[],`${route} broken images`);await screenshot(customer,'responsive-'+width+'-'+route.replaceAll('/','_'))}
 await ap.setViewportSize({width,height:900});for(const route of ['/admin/business','/admin/pipeline','/admin/image-guide','/admin/collections/quotes/'+quote.id,'/admin/collections/orders/'+order.id,'/admin/collections/payments/'+payment.id]){lastPage=ap;await ap.goto(base+route);await ap.locator('main').first().waitFor();assert.ok(await ap.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`${route} overflows ${width}`);await screenshot(ap,'admin-'+width+'-'+route.replaceAll('/','_'))}}
 await pass('Public routes and key administration pages verified at 390, 768 and 1440',{publicRoutes:routes})
 assert.deepEqual(errors,[]);await pass('No browser runtime errors')
}catch(e){failure=e;console.error(e);if(lastPage){await screenshot(lastPage,'failure').catch(()=>{});await fs.writeFile(folder+'/failure.txt',String(e)+'\n'+await lastPage.locator('body').innerText().catch(()=>''))}}
finally{
 for(const c of contexts)await c.close();await browser.close()
 try{
  if(templateChanged){await p.updateGlobal({slug:'theme-config',data:{activeTemplate:originalTheme.activeTemplate}});await p.updateGlobal({slug:'site-builder',data:{...originalDesign,_status:'published'}});if(originalDraft._status==='draft')await p.updateGlobal({slug:'site-builder',draft:true,data:{...originalDraft,_status:'draft'}})}
  if(leadId)await p.delete({collection:'follow-ups',where:{lead:{equals:leadId}}})
  // Recover any UI-created fixture if a response assertion failed before it was registered.
  const fields:any={payments:'number',orders:'number',samples:'number',quotes:'number',expenses:'reference',campaigns:'code',leads:'email',users:'email',teams:'name'}
  for(const collection of ['payments','orders','samples','quotes','expenses','campaigns','leads','users','teams'] as const){const rows=await p.find({collection,where:{[fields[collection]]:{contains:stamp}},limit:1000,depth:0});for(const d of rows.docs){if(collection==='leads')await p.delete({collection:'follow-ups',where:{lead:{equals:d.id}}});await p.delete({collection,id:d.id})}}
  await p.delete({collection:'analytics',where:{or:[{userAgent:{contains:stamp}},{utmCampaign:{equals:stamp}},{session:{in:sessions}}]}})
  const after=await counts(),afterFiles=[...await assets('public/media'),...await assets('private'),...await assets('public/videos/uploads')].sort()
  assert.deepEqual(after,before,'All collection counts must return to baseline');assert.deepEqual(afterFiles,beforeFiles,'No test uploads may remain')
  if(admin&&baselineSummary){const remainingAdmin=(await p.find({collection:'users',where:{role:{equals:'admin'}},limit:1})).docs[0];const summary=await businessSummary(p,{...remainingAdmin,collection:'users'});for(const key of ['counts','financial','marketing'])assert.deepEqual((summary as any)[key],baselineSummary[key],key+' restored')}
  await pass('Cleanup verified: collection counts, upload files and business totals restored')
  await saveReport({success:!failure,before,after,beforeFileCount:beforeFiles.length,afterFileCount:afterFiles.length,cleanupVerified:true,failure:failure?String(failure):null})
 }catch(e){failure=failure||e;await saveReport({success:false,cleanupVerified:false,failure:String(failure),cleanupError:String(e)});console.error('CLEANUP FAILED',e)}
 await p.destroy()
}
console.log('REPORT',folder+'/report.json');process.exit(failure?1:0)
