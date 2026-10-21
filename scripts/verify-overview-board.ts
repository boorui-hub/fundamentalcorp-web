import nextEnv from '@next/env'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
nextEnv.loadEnvConfig(process.cwd());Object.assign(process.env,{NODE_ENV:'production'})
const {getPayload}=await import('payload'),{default:config}=await import('../payload.config')
const p=await getPayload({config}),key=crypto.randomUUID(),email=`board-${key}@example.com`,password=crypto.randomUUID()+'Aa1!'
let userID:number|undefined,leadID:number|undefined,browser
try{const user=await p.create({collection:'users',data:{email,password,role:'admin'}});userID=user.id
 const lead=await p.create({collection:'leads',data:{companyName:`看板测试 ${key}`,contactName:'测试联系人',email,application:'industrial',status:'new'}});leadID=lead.id
 browser=await chromium.launch({channel:'chrome',headless:true});const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});await page.goto('http://127.0.0.1:3100/admin/login?manual=1');await page.locator('input[name=email]').fill(email);await page.locator('input[name=password]').fill(password);await page.locator('button[type=submit]').click();await page.waitForURL('**/admin')
 const select=page.getByLabel(`${lead.companyName} 销售阶段`);await select.waitFor();assert.equal(await page.locator('.ic-overview-column').count(),7)
 await page.getByLabel('搜索公司或联系人').fill(key);assert.equal(await page.locator('.ic-overview-card').count(),1)
 await select.selectOption('contacted');await page.getByText('已保存为已联系。',{exact:true}).waitFor();assert.equal((await p.findByID({collection:'leads',id:lead.id})).status,'contacted')
 await page.locator('.ic-overview-card').dragTo(page.locator('[data-stage="tech_review"]'));await page.getByText('已保存为技术评估。',{exact:true}).waitFor();assert.equal((await p.findByID({collection:'leads',id:lead.id})).status,'tech_review')
 await page.route('**/api/leads/'+lead.id,route=>route.request().method()==='PATCH'?route.fulfill({status:503,body:'{}'}):route.continue());await select.selectOption('quoted');await page.getByRole('alert').waitFor();assert.equal(await select.inputValue(),'tech_review');await page.unroute('**/api/leads/'+lead.id)
 await page.getByRole('button',{name:'刷新看板'}).click();await select.waitFor();await page.getByLabel('搜索公司或联系人').fill('');await page.screenshot({path:'docs/verification/overview-board-desktop.png',fullPage:true})
 await page.setViewportSize({width:390,height:844});await page.waitForFunction(()=>document.querySelector('.ic-workspace')!.getBoundingClientRect().left<30);assert.equal(await page.evaluate(()=>document.body.scrollWidth<=innerWidth),true);await page.screenshot({path:'docs/verification/overview-board-mobile.png',fullPage:true});console.log('PASS: overview seven-stage board, search, persisted select/drag changes, failed-save state preservation, desktop/mobile layout.')
}finally{await browser?.close();if(leadID)await p.delete({collection:'leads',id:leadID});if(userID)await p.delete({collection:'users',id:userID});await p.destroy()}
process.exit(0)


