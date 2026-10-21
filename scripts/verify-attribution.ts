import nextEnv from '@next/env'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
nextEnv.loadEnvConfig(process.cwd())
const {getPayload}=await import('payload'),{default:config}=await import('../payload.config')
const p=await getPayload({config}),base='http://127.0.0.1:3100',stamp=crypto.randomUUID(),email=`attribution-${stamp}@example.com`
const sessions=new Set<string>();let browser
async function event(session:string,path?:string){for(let i=0;i<50;i++){const r=await p.find({collection:'analytics',where:{and:[{session:{equals:session}},{name:{equals:'pageview'}},...(path?[{path:{equals:path}}]:[])]},sort:'-createdAt',limit:1});if(r.docs[0])return r.docs[0];await new Promise(r=>setTimeout(r,100))}throw new Error('Missing captured visit')}
try{browser=await chromium.launch({channel:'chrome',headless:true});
 for(const [url,referrer,channel,source] of [
 ['/','https://www.google.com/search?q=storage','organic_search','google'],
 ['/','https://www.linkedin.com/feed/','organic_social','linkedin'],
 ['/?utm_source=google&utm_medium=cpc&utm_campaign='+stamp,'','paid_search','google'],
 ['/?gclid=not-stored','', 'paid_search','google'],
 ['/','', 'direct_unknown','direct']]){const context=await browser.newContext();const page=await context.newPage();await page.goto(base+url,referrer?{referer:referrer}:{});await page.waitForFunction(()=>!!sessionStorage.getItem('ic-session'));const session=await page.evaluate(()=>sessionStorage.getItem('ic-session'));assert.ok(session);sessions.add(session);const row=await event(session);assert.equal(row.channel,channel);assert.equal(row.source,source);assert.ok(!row.referrer?.includes('?'));await context.close()}
 const context=await browser.newContext();const page=await context.newPage();await page.goto(base+'/?utm_source=linkedin&utm_medium=paid_social&utm_campaign='+stamp);await page.waitForFunction(()=>!!sessionStorage.getItem('ic-session'));const session=await page.evaluate(()=>sessionStorage.getItem('ic-session'));assert.ok(session);sessions.add(session);assert.equal((await event(session)).channel,'paid_social');await page.goto(base+'/inquiry');await page.getByLabel('公司名称',{exact:true}).fill('归因验证');await page.getByLabel('联系人',{exact:true}).fill('engineer');await page.getByLabel('电子邮箱',{exact:true}).fill(email);await page.getByLabel('应用领域',{exact:true}).selectOption('industrial');await page.getByLabel('项目需求',{exact:true}).fill('采购量 1000，计划 Q1 量产，验证广告来源。');await page.locator('input[name=consent]').check();await page.getByRole('button',{name:'提交需求'}).click();await page.getByRole('status').waitFor();const lead=(await p.find({collection:'leads',where:{email:{equals:email}}})).docs[0];assert.equal(lead.channel,'paid_social');assert.equal(lead.utmSource,'linkedin');assert.equal(lead.utmCampaign,stamp);assert.equal(lead.landingPath,'/');assert.equal((await event(session,'/inquiry')).channel,'paid_social')
 await page.goto(base+'/products?utm_source=google&utm_medium=cpc&utm_campaign=second');const switched=await event(session,'/products');assert.equal(switched.source,'google');assert.equal(switched.utmCampaign,'second');await page.addInitScript(()=>{const saved=sessionStorage.getItem('ic-attribution-v1');if(saved){const a=JSON.parse(saved);a.at=Date.now()-31*60*1000;sessionStorage.setItem('ic-attribution-v1',JSON.stringify(a))}});await page.goto(base+'/about');assert.equal((await event(session,'/about')).channel,'direct_unknown')
 await page.goto(base+'/admin/login');await page.waitForURL('**/admin');await page.goto(base+'/admin/visitors');await page.locator('select[name=channel]').selectOption('paid_social');await page.getByLabel('来源平台',{exact:true}).fill('linkedin');await page.getByRole('button',{name:'筛选',exact:true}).click();await page.waitForTimeout(500);assert.ok((await page.locator('tbody').innerText()).includes(stamp));await page.screenshot({path:'docs/verification/attribution-visitors-desktop.png',fullPage:true});await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth));await page.screenshot({path:'docs/verification/attribution-visitors-mobile.png',fullPage:true});await context.close();console.log('PASS natural search/social, paid UTM/click, unknown, session persistence/expiry/new campaign, real lead attribution and channel filtering')
}finally{await browser?.close();await p.delete({collection:'leads',where:{email:{equals:email}}});for(const session of sessions)await p.delete({collection:'analytics',where:{session:{equals:session}}});await p.destroy()}
process.exit(0)



