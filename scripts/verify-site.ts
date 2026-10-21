import nextEnv from '@next/env'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import fs from 'node:fs/promises'
import {verifyBusiness} from './verify-business'
import {seedTraffic,verifyTraffic} from './verify-traffic'
nextEnv.loadEnvConfig(process.cwd())
const base=process.env.TEST_BASE_URL||'http://127.0.0.1:3100'
assert.ok(['127.0.0.1','localhost','[::1]'].includes(new URL(base).hostname),'Use a local test server; this script changes temporary content and settings.')
const {getPayload}=await import('payload')
const {default:config}=await import('../payload.config')
const p=await getPayload({config})
const stamp=crypto.randomUUID();const email=`verify-${stamp}@example.com`;const password=crypto.randomUUID()+'Aa1!'
const users:number[]=[];const leadIDs:number[]=[];const analyticsSessions=new Set<string>();let browser
try{
 const admin=await p.create({collection:'users',data:{email,password,role:'admin',name:'临时验证管理员'}});users.push(admin.id)
 const sales=await p.create({collection:'users',data:{email:`sales-${email}`,password,role:'sales'}});users.push(sales.id)
 browser=await chromium.launch({headless:true,channel:'chrome'});const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'})
 await fs.mkdir('docs/verification',{recursive:true});const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message))
 page.on('request',request=>{if(new URL(request.url()).pathname==='/api/analytics'){try{const data=request.postDataJSON();if(data?.session)analyticsSessions.add(data.session)}catch{}}})
 for(const route of ['/','/products','/products/emmc','/applications','/applications/industrial','/blog','/blog/storage-selection','/about','/privacy','/inquiry']){const res=await page.goto(base+route);assert.equal(res?.status(),200,route);assert.equal(await page.locator('body').evaluate(el=>el.scrollWidth<=window.innerWidth),true,`overflow: ${route}`)}
 await page.getByLabel('公司名称',{exact:true}).fill('自动化验证 '+stamp)
 await page.getByLabel('联系人',{exact:true}).fill('engineer')
 await page.getByLabel('电子邮箱',{exact:true}).fill(email)
 await page.getByLabel('应用领域',{exact:true}).selectOption('industrial')
 await page.getByLabel('项目需求',{exact:true}).fill('采购量 1000，Q1 量产。这是一条自动化验证数据。')
 await page.locator('input[name="consent"]').check();await page.getByRole('button',{name:'提交需求'}).click();await page.getByRole('status').waitFor()
 const {docs}=await p.find({collection:'leads',where:{email:{equals:email}}});assert.equal(docs.length,1);const lead=docs[0];leadIDs.push(lead.id);assert.equal(lead.bantScore,100);assert.equal(lead.status,'new')
 const duplicate=await fetch(base+'/api/lead',{method:'POST',body:JSON.stringify({companyName:'自动化验证',contactName:'engineer',email,application:'industrial',requirement:'采购量 1000，Q1 量产。',consent:true,submissionId:lead.submissionId,status:'closed_won'})});assert.equal(duplicate.status,200);assert.equal((await p.count({collection:'leads',where:{email:{equals:email}}})).totalDocs,1)
 assert.equal((await fetch(base+'/api/lead',{method:'POST',body:JSON.stringify({})})).status,400)
 const concurrentEmail=`concurrent-${email}`;const concurrentSubmissionId=crypto.randomUUID()
 const concurrentBody=JSON.stringify({companyName:'并发验证',contactName:'engineer',email:concurrentEmail,application:'industrial',requirement:'采购量 1000，Q1 量产。',consent:true,submissionId:concurrentSubmissionId})
 const concurrent=await Promise.all(Array.from({length:4},()=>fetch(base+'/api/lead',{method:'POST',body:concurrentBody})))
 assert.deepEqual(concurrent.map(response=>response.status),[200,200,200,200])
 const concurrentLeads=await p.find({collection:'leads',where:{submissionId:{equals:concurrentSubmissionId}}});assert.equal(concurrentLeads.totalDocs,1);leadIDs.push(concurrentLeads.docs[0].id)
 assert.ok([401,403].includes((await fetch(base+'/api/leads')).status))
 assert.ok([401,403].includes((await fetch(base+`/api/leads/${lead.id}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({status:'closed_won'})})).status))
 await p.update({collection:'users',id:sales.id,overrideAccess:false,user:{...sales,collection:'users'},data:{role:'admin'}});assert.equal((await p.findByID({collection:'users',id:sales.id})).role,'sales')
 const trafficSession=crypto.randomUUID();analyticsSessions.add(trafficSession);await seedTraffic(p,trafficSession)
 await page.goto(base+'/admin/login?manual=1');await page.locator('input[name="email"]').fill(email);await page.locator('input[name="password"]').fill(password);await page.locator('button[type=submit]').click();await page.waitForURL(base+'/admin');await page.getByRole('heading',{name:'业务概览'}).waitFor();await page.getByRole('region',{name:'用户资料看板',exact:true}).waitFor();await page.screenshot({path:'docs/verification/admin-desktop.png',fullPage:true})
 await verifyTraffic(page,trafficSession)
 await page.getByLabel('搜索公司或联系人').fill(stamp);assert.equal(await page.locator('.ic-overview-card').count(),1);assert.equal(await page.locator('.ic-overview-column').count(),7);
 await page.setViewportSize({width:390,height:844});await page.locator('.nav--nav-open').waitFor({state:'hidden'});await page.waitForFunction(()=>document.querySelector('.ic-workspace')!.getBoundingClientRect().left<20);await page.screenshot({path:'docs/verification/admin-mobile.png',fullPage:true});assert.equal(await page.locator('body').evaluate(el=>el.scrollWidth<=window.innerWidth),true)
 await page.setViewportSize({width:1440,height:1000})
 await page.goto(base+'/admin/pipeline');const stage=page.getByLabel(`自动化验证 ${stamp} 销售阶段`);await stage.waitFor();await page.screenshot({path:'docs/verification/pipeline-desktop.png',fullPage:true});await stage.selectOption('quoted');await page.waitForFunction(()=>!document.querySelector('select:disabled'));assert.equal((await p.findByID({collection:'leads',id:lead.id})).status,'quoted');assert.equal((await p.findByID({collection:'leads',id:lead.id})).bantScore,100);const historyBefore=(await p.findByID({collection:'leads',id:lead.id})).stageHistory;const historyUpdate=await page.evaluate(async(id)=>{const r=await fetch('/api/leads/'+id,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({stageHistory:[]})});return r.status},lead.id);assert.equal(historyUpdate,200);assert.deepEqual((await p.findByID({collection:'leads',id:lead.id})).stageHistory,historyBefore)
 await page.goto(base+'/admin/collections/leads');await page.locator('.table').waitFor();await page.screenshot({path:'docs/verification/admin-leads.png',fullPage:true})
 await page.goto(base+`/admin/collections/leads/${lead.id}`);await page.locator('input[name="companyName"]').waitFor();assert.equal(await page.locator('input[name="companyName"]').inputValue(),'自动化验证 '+stamp);await page.screenshot({path:'docs/verification/admin-lead-edit.png',fullPage:true})
 await verifyBusiness(page,p,base,lead.id,sales.id,password)
 for(const [name,width,height] of [['desktop',1440,1000],['mobile',390,844]] as const){await page.setViewportSize({width,height});for(const route of ['/','/products','/inquiry']){await page.goto(base+route);await page.screenshot({path:`docs/verification/${name}-${route==='/'?'home':route.slice(1)}.png`,fullPage:true});assert.equal(await page.locator('body').evaluate(el=>el.scrollWidth<=window.innerWidth),true)}}
 assert.deepEqual(errors,[]);console.log('PASS: routes, desktop/mobile layout, inquiry UI + database, BANT=100, concurrent duplicate prevention, anonymous access, role protection, admin login, pipeline persistence, admin lead view.')
}finally{if(browser)await browser.close();for(const session of analyticsSessions)await p.delete({collection:'analytics',where:{session:{equals:session}}});for(const id of leadIDs)await p.delete({collection:'leads',id});for(const id of users.reverse())await p.delete({collection:'users',id});await p.destroy()}
process.exit(0)








