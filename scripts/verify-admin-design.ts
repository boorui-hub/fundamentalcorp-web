import nextEnv from '@next/env'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import fs from 'node:fs/promises'
nextEnv.loadEnvConfig(process.cwd())
const base=process.env.TEST_BASE_URL||'http://127.0.0.1:3100'
assert.ok(['localhost','127.0.0.1','[::1]'].includes(new URL(base).hostname))
const {getPayload}=await import('payload'),{default:config}=await import('../payload.config')
const p=await getPayload({config}),stamp=crypto.randomUUID(),email=`design-${stamp}@example.com`,password=crypto.randomUUID()+'Aa1!'
let userID:number|undefined,leadID:number|undefined,browser
try{
 const user=await p.create({collection:'users',data:{email,password,role:'admin'}});userID=user.id
 const lead=await p.create({collection:'leads',data:{companyName:'页面验收 · 工业存储项目',contactName:'验证工程师',email,application:'industrial',status:'tech_review',assignedTo:user.id}});leadID=lead.id
 browser=await chromium.launch({channel:'chrome',headless:true})
 const context=await browser.newContext({viewport:{width:1440,height:1000},colorScheme:'dark',reducedMotion:'reduce'})
 await context.addCookies([{name:'payload-theme',value:'dark',url:base}])
 const page=await context.newPage(),errors:string[]=[];page.on('pageerror',error=>errors.push(error.message))
 await fs.mkdir('docs/verification',{recursive:true})
 await page.goto(base+'/admin/login?manual=1');await page.locator('input[name=email]').fill(email);await page.locator('input[name=password]').fill(password);await page.locator('button[type=submit]').click();await page.waitForURL(base+'/admin')
 await page.locator('.nav--nav-open').waitFor()
 assert.equal(await page.locator('html').getAttribute('data-theme'),'light')
 assert.equal(await page.locator('.ic-admin-topbar').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(255, 255, 255)')
 await page.screenshot({path:'docs/verification/admin-dashboard-tabler.png',fullPage:true})
 await page.goto(base+'/admin/collections/leads');await page.locator('.table').waitFor()
 if(!await page.locator('.nav--nav-open').count())await page.locator('.template-default__nav-toggler').click()
 await page.locator('.nav--nav-open').waitFor()
 assert.equal(await page.locator('.ic-admin-shortcuts [aria-current=page]').count(),0)
 const search=page.locator('.search-filter input');await search.fill('页面验收')
 await page.waitForFunction(()=>document.querySelectorAll('.table tbody tr').length===1)
 assert.match(await page.locator('.table tbody').innerText(),/页面验收/)
 const rowBackground=await page.locator('.table tbody tr').first().evaluate(el=>getComputedStyle(el).backgroundColor)
 assert.equal(rowBackground,'rgb(255, 255, 255)')
 assert.equal(await page.locator('.list-create-new-doc__create-new-button').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(6, 111, 209)')
 await page.getByRole('button',{name:'过滤条件',exact:true}).click()
 await page.screenshot({path:'docs/verification/admin-filters-tabler.png',fullPage:true})
 await page.getByRole('button',{name:'过滤条件',exact:true}).click()
 for(const [name,width,height] of [['desktop',1440,1000],['tablet',1000,900],['mobile',390,844]] as const){
  await page.setViewportSize({width,height})
  if(width===1440){
   const toggle=page.locator('.template-default__nav-toggler')
   if((await toggle.getAttribute('aria-label'))?.includes('打开'))await toggle.click()
   await page.waitForFunction(()=>{const nav=document.querySelector('.nav--nav-open');return nav&&nav.getBoundingClientRect().left>=0})
   assert.equal(await page.locator('.nav--nav-open').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(31, 41, 55)')
  }
  if(width<=800){
   await page.locator('.nav--nav-open').waitFor({state:'hidden'})
   await page.waitForFunction(()=>document.querySelector('.collection-list')!.getBoundingClientRect().left<20)
  }
  await page.evaluate(()=>window.scrollTo(0,0))
  assert.equal(await page.locator('body').evaluate(el=>el.scrollWidth<=window.innerWidth),true)
  await page.screenshot({path:`docs/verification/admin-list-tabler-${name}.png`,fullPage:false})
 }
 await page.setViewportSize({width:1440,height:1000})
 await page.goto(base+`/admin/collections/leads/${lead.id}`)
 await page.locator('input[name=companyName]').waitFor()
 await page.locator('[contenteditable=true]').first().waitFor()
 await page.screenshot({path:'docs/verification/admin-edit-tabler.png',fullPage:true})
 await page.setViewportSize({width:390,height:844});await page.locator('.nav--nav-open').waitFor({state:'hidden'})
 assert.equal(await page.locator('body').evaluate(el=>el.scrollWidth<=window.innerWidth),true)
 await page.screenshot({path:'docs/verification/admin-edit-tabler-mobile.png',fullPage:true})
 await page.goto(base+'/admin/pipeline');await page.getByLabel(`${lead.companyName} 销售阶段`).waitFor()
 assert.equal(await page.locator('body').evaluate(el=>el.scrollWidth<=window.innerWidth),true)
 await page.screenshot({path:'docs/verification/admin-pipeline-tabler-mobile.png',fullPage:true})
 assert.deepEqual(errors,[])
 console.log('PASS: forced light theme with dark OS and cookie, navigation state, search/filter controls, desktop/tablet/mobile lists, edit form and mobile pipeline.')
}finally{await browser?.close();if(leadID!==undefined)await p.delete({collection:'leads',id:leadID});if(userID!==undefined)await p.delete({collection:'users',id:userID});await p.destroy()}
process.exit(0)





