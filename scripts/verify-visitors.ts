import nextEnv from '@next/env'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
nextEnv.loadEnvConfig(process.cwd())
Object.assign(process.env,{NODE_ENV:'production'})
const {getPayload}=await import('payload'),{default:config}=await import('../payload.config')
const p=await getPayload({config}),session=crypto.randomUUID(),email=`visitors-${session}@example.com`,password=crypto.randomUUID()+'Aa1!'
let userID:number|undefined,browser
const base='http://127.0.0.1:3000',trusted='http://127.0.0.1:3200'
try{
 const body={name:'pageview',path:'/visitor-test?email=private',source:session,session,referrer:'https://example.com/catalog?token=private#top',ipAddress:'1.2.3.4',createdAt:'2000-01-01'}
 const headers={'content-type':'application/json','x-forwarded-for':'203.0.113.42, 10.0.0.1','user-agent':'Visitor verification browser'}
 assert.equal((await fetch(trusted+'/api/analytics',{method:'POST',headers,body:JSON.stringify(body)})).status,204)
 const first=(await p.find({collection:'analytics',where:{session:{equals:session}}})).docs[0]
 assert.equal(first.ipAddress,'203.0.113.42');assert.equal(first.path,'/visitor-test');assert.equal(first.referrer,'https://example.com/catalog');assert.equal(first.userAgent,'Visitor verification browser');assert.ok(first.createdAt.startsWith('2026-'))
 assert.equal((await fetch(base+'/api/analytics',{method:'POST',headers,body:JSON.stringify(body)})).status,204)
 const untrusted=(await p.find({collection:'analytics',where:{session:{equals:session}},sort:'-id'})).docs[0];assert.equal(untrusted.ipAddress,null)
 assert.ok([401,403].includes((await fetch(base+'/api/analytics')).status))
 for(let i=0;i<25;i++)await p.create({collection:'analytics',data:{name:'pageview',path:'/visitor-test',session,source:session,ipAddress:'203.0.113.42'}})
 await p.create({collection:'analytics',data:{name:'LCP',value:100,session,ipAddress:'203.0.113.42',path:'/performance-only'}})
 const user=await p.create({collection:'users',data:{email,password,role:'admin'}});userID=user.id
 browser=await chromium.launch({channel:'chrome',headless:true});const page=await browser.newPage({viewport:{width:1440,height:1000}})
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message))
 await page.goto(base+'/admin/login?manual=1');await page.locator('input[name=email]').fill(email);await page.locator('input[name=password]').fill(password);await page.locator('button[type=submit]').click();await page.waitForURL(base+'/admin')
 await page.goto(base+'/admin/visitors');await page.getByLabel('IP 地址',{exact:true}).fill('203.0.113.42');await page.getByRole('button',{name:'筛选',exact:true}).click();await page.getByText('共 26 条访问记录',{exact:true}).waitFor();assert.equal(await page.locator('tbody tr').count(),25)
 await page.getByRole('button',{name:'下一页'}).click();await page.getByText('第 2 / 2 页',{exact:true}).waitFor();await page.waitForFunction(()=>document.querySelectorAll('tbody tr').length===1)
 await page.getByRole('button',{name:'上一页'}).click();await page.getByText('第 1 / 2 页',{exact:true}).waitFor();await page.waitForFunction(()=>document.querySelectorAll('tbody tr').length===25);await page.screenshot({path:'docs/verification/visitors-desktop.png',fullPage:true})
 await page.getByLabel('开始日期').fill('2000-01-01');await page.getByLabel('结束日期').fill('2000-01-02');await page.getByRole('button',{name:'筛选',exact:true}).click();await page.getByText('暂无符合条件的访问记录。',{exact:true}).waitFor()
 await page.getByRole('button',{name:'清除',exact:true}).click();await page.getByLabel('IP 地址',{exact:true}).fill('203.0.113.42');await page.getByRole('button',{name:'筛选',exact:true}).click();await page.getByText('共 26 条访问记录',{exact:true}).waitFor()
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:'docs/verification/visitors-mobile.png',fullPage:true});assert.equal(await page.evaluate(()=>document.body.scrollWidth<=innerWidth),true);assert.deepEqual(errors,[])
 console.log('PASS: trusted IP, untrusted header rejection, server timestamp, source stripping, access control, visitor-only records, IP/date filtering, pagination, desktop/mobile screenshots.')
}finally{await browser?.close();await p.delete({collection:'analytics',where:{session:{equals:session}}});if(userID)await p.delete({collection:'users',id:userID});await p.destroy()}
process.exit(0)



