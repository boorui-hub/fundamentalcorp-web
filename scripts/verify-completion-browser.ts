import nextEnv from '@next/env'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {chromium} from 'playwright'
nextEnv.loadEnvConfig(process.cwd());Object.assign(process.env,{NODE_ENV:'production'})
const base='http://127.0.0.1:3100',stamp='completion-browser-'+Date.now(),email=stamp+'@example.com'
const {getPayload}=await import('payload');const {default:config}=await import('../payload.config');const p=await getPayload({config})
const browser=await chromium.launch({channel:'chrome',headless:true})
const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'})
const checks:string[]=[],errors:string[]=[]
let quoteId:number|undefined
page.on('pageerror',e=>errors.push(e.message))
const pass=(name:string)=>{checks.push(name);console.log('PASS',name)}
const folder='docs/verification/business';await fs.mkdir(folder,{recursive:true})
try{
 for(const width of [1440,390]){
  await page.setViewportSize({width,height:900})
  for(const [route,name] of [['/','home'],['/products','products'],['/applications/smart-car','scene']]){
   const response=await page.goto(base+route);assert.equal(response?.status(),200)
   await page.locator('h1').first().waitFor();await page.screenshot({path:`${folder}/${name}-${width}.png`,fullPage:true})
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`${route} overflow at ${width}`)
  }
 }
 pass('Homepage, catalog and CMS scene render without overflow at 1440 / 390')
 await page.getByRole('link',{name:'讨论应用需求'}).click();await page.waitForURL('**/inquiry?application=smart-car')
 assert.equal(await page.locator('select[name=application]').inputValue(),'automotive')
 assert.match(await page.locator('textarea[name=requirement]').inputValue(),/智能汽车/)
 await page.locator('[name=companyName]').fill(stamp);await page.locator('[name=contactName]').fill('验收工程师');await page.locator('[name=email]').fill(email)
 await page.locator('[name=requirement]').fill('智能汽车存储验证，预计采购 10000 个，Q1 量产。');await page.locator('[name=consent]').check()
 await page.getByRole('button',{name:'提交需求'}).click();await page.getByRole('status').filter({hasText:'需求已成功提交'}).waitFor()
 const lead=(await p.find({collection:'leads',where:{email:{equals:email}},depth:0})).docs[0]
 assert.ok(lead.scenario);assert.equal(lead.application,'automotive');assert.equal(lead.bantScore,50)
 pass('Scene prefill and real browser inquiry persist device context and score')
 await page.goto(base+'/admin/login');await page.waitForURL(base+'/admin');await page.getByRole('heading',{name:'业务概览',exact:true}).waitFor()
 for(const width of [1440,390]){
  await page.setViewportSize({width,height:900})
  for(const [route,name,heading] of [['/admin/business','business','销售业务与回款'],['/admin/image-guide','image-guide','图片尺寸指南'],['/admin/collections/quotes/create','quote-create','报价单']]){
   assert.equal((await page.goto(base+route))?.status(),200)
   if(name==='quote-create')await page.locator('#field-number').waitFor();else await page.getByRole('heading').filter({hasText:heading}).first().waitFor()
   if(name==='business')await page.getByRole('heading',{name:'订单与回款',exact:true}).waitFor()
   if(name==='image-guide')assert.match(await page.locator('main').innerText(),/1920 × 1080/)
   await page.screenshot({path:`${folder}/${name}-${width}.png`,fullPage:true})
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`${route} overflow at ${width}`)
  }
 }
 pass('Business dashboard, image guide and quote editor render on desktop / mobile')
 const quoteResponse=await page.request.post(base+'/api/quotes',{data:{number:stamp,lead:lead.id,currency:'CNY',items:[{description:'验收型号',quantity:2,unitPriceCents:12345}],validUntil:new Date(Date.now()+86400000).toISOString(),status:'draft'}})
 assert.equal(quoteResponse.status(),201);quoteId=(await quoteResponse.json()).doc.id
 await page.goto(base+'/admin/collections/quotes/'+quoteId);await page.locator('#field-terms').fill('浏览器验收条款')
 await page.getByRole('button',{name:'保存',exact:true}).click()
 await page.waitForFunction(()=>document.body.innerText.includes('成功'))
 assert.equal((await p.findByID({collection:'quotes',id:quoteId!})).terms,'浏览器验收条款')
 const printLink=page.getByRole('link',{name:'打印已保存单据 / 保存 PDF'});await printLink.waitFor()
 await page.goto(base+(await printLink.getAttribute('href')));await page.getByRole('heading',{name:'报价单 · '+stamp}).waitFor();assert.match(await page.locator('main, .business-print').last().innerText(),/246\.90/)
 pass('Quote editor saves terms and exposes printable saved document')
 await page.goto(base+'/admin/collections/leads/'+lead.id)
 const status=await page.request.patch(base+'/api/leads/'+lead.id,{data:{status:'contacted'}});assert.equal(status.status(),200)
 assert.equal((await p.findByID({collection:'leads',id:lead.id})).status,'contacted')
 const csv=await page.request.get(base+'/api/business-export?collection=quotes');assert.equal(csv.status(),200);assert.match(await csv.text(),/编号/)
 pass('Authenticated stage update and CSV export work through HTTP')
 const anonymous=await browser.newContext()
 for(const route of ['/api/business-summary','/api/business-export?collection=quotes'])assert.equal((await anonymous.request.get(base+route)).status(),403)
 await anonymous.close();pass('Anonymous business summary and export denied')
 assert.deepEqual(errors,[])
 await fs.writeFile(folder+'/browser.json',JSON.stringify({at:new Date().toISOString(),checks,errors},null,2))
}finally{
 if(quoteId)await p.delete({collection:'quotes',id:quoteId})
 const leads=await p.find({collection:'leads',where:{email:{equals:email}},depth:0})
 for(const lead of leads.docs){await p.delete({collection:'follow-ups',where:{lead:{equals:lead.id}}});await p.delete({collection:'leads',id:lead.id})}
 await browser.close();await p.destroy()
}
console.log(`Completed ${checks.length} browser checks`);process.exit(0)
