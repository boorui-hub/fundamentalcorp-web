import nextEnv from '@next/env'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {chromium} from 'playwright'
nextEnv.loadEnvConfig(process.cwd())
const base='http://127.0.0.1:3100',out='docs/verification/uiux-pro-max'
await fs.mkdir(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true})
const errors:string[]=[],sessions=new Set<string>()
const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
page.on('pageerror',error=>errors.push(error.message))
page.on('request',request=>{if(new URL(request.url()).pathname==='/api/analytics'){try{const session=request.postDataJSON()?.session;if(session)sessions.add(session)}catch{}}})
const {getPayload}=await import('payload'),{default:config}=await import('../payload.config')
const payload=await getPayload({config})
const stamp=crypto.randomUUID(),email=`uiux-${stamp}@example.com`,password=crypto.randomUUID()+'Aa1!'
const users:number[]=[]
let leadID:number|undefined
const report:{checks:string[];screenshots:string[];errors:string[]}={checks:[],screenshots:[],errors}
async function shot(name:string,fullPage=true){
 await page.evaluate(async()=>{await Promise.all(Array.from(document.images).filter(i=>i.loading!=='lazy'||i.getBoundingClientRect().top<innerHeight).map(i=>i.decode().catch(()=>{})))})
 const file=`${out}/${name}.png`;await page.screenshot({path:file,fullPage,animations:'disabled'});report.screenshots.push(file)
}
try{
 for(const width of [1440,1024,768,390,375]){
  await page.setViewportSize({width,height:width>1000?900:844})
  for(const route of ['/','/products','/products/emmc','/applications','/applications/industrial','/blog','/blog/storage-selection','/about','/inquiry','/privacy']){
   const response=await page.goto(base+route);assert.equal(response?.status(),200,route)
   assert.equal(await page.locator('body').getAttribute('data-template-version'),'3.0.1')
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`overflow ${width} ${route}`)
   if([1440,390].includes(width)&&['/','/products','/inquiry','/about','/applications'].includes(route))await shot(`${width}-${route==='/'?'home':route.slice(1)}`)
  }
 }
 report.checks.push('10 routes × 5 viewport widths: HTTP 200, v3.0.1, no horizontal overflow')
 await page.setViewportSize({width:390,height:844});await page.goto(base)
 await page.getByRole('button',{name:'打开菜单',exact:true}).click()
 await page.locator('#site-navigation').getByRole('link',{name:'联系工程师',exact:true}).waitFor({state:'visible'})
 await page.keyboard.press('Escape');assert.equal(await page.getByRole('button',{name:'打开菜单',exact:true}).evaluate(el=>el===document.activeElement),true)
 await page.getByRole('button',{name:'搜索产品',exact:true}).click();await page.getByLabel('您在寻找哪一款存储？').fill('UFS');await page.getByRole('button',{name:'搜索',exact:true}).click();await page.waitForURL('**/products?q=UFS')
 assert.ok((await page.locator('.industry-table tbody').innerText()).includes('UFS'))
 await page.getByRole('button',{name:'打开菜单',exact:true}).click();await page.locator('#site-navigation').getByRole('link',{name:'产品中心',exact:true}).click();await page.waitForURL(base+'/products');assert.equal(await page.getByRole('button',{name:'打开菜单',exact:true}).getAttribute('aria-expanded'),'false')
 report.checks.push('Mobile menu, Escape/focus return, visible inquiry entry, product search and route close')
 await page.goto(base+'/products');const checks=page.locator('.industry-table input[type=checkbox]');await checks.nth(0).check();await checks.nth(1).check();assert.equal(await page.locator('.product-comparison thead th').count(),3);await page.getByRole('button',{name:'清空',exact:false}).click();assert.equal(await page.locator('.product-comparison').count(),0)
 await page.goto(base+'/products?q=not-a-real-product-uiux');await page.getByRole('heading',{name:'没有匹配的产品'}).waitFor();await page.getByRole('link',{name:'清除筛选',exact:true}).click();await page.waitForURL(base+'/products')
 await page.locator('.catalog-categories').getByRole('link',{name:'UFS',exact:false}).click();await page.waitForURL('**/products?category=UFS');assert.ok((await page.locator('.industry-table tbody').innerText()).includes('UFS'));await page.goBack();assert.equal(new URL(page.url()).search,'')
 report.checks.push('Catalog query, empty/reset, browser back, compare selection and clear')
 await page.setViewportSize({width:1440,height:900});await page.emulateMedia({reducedMotion:'no-preference'});await page.goto(base)
 await page.locator('.industry-hero h1').waitFor();await shot('1440-hero',false)
 await page.locator('.series-tabs button').nth(1).click();assert.ok((await page.locator('.series-copy').innerText()).includes('UNIVERSAL FLASH STORAGE'))
 await page.locator('.application-switcher button').filter({hasText:'汽车电子'}).click();assert.ok((await page.locator('.application-stage').innerText()).includes('AUTOMOTIVE'))
 await page.locator('.application-stage').scrollIntoViewIfNeeded();await shot('1440-application',false)
 await page.locator('#technology').evaluate(el=>window.scrollTo(0,el.getBoundingClientRect().top+scrollY-88))
 await page.getByRole('button',{name:'展开结构',exact:true}).click();assert.equal(await page.getByRole('button',{name:'展开结构',exact:true}).getAttribute('aria-pressed'),'true')
 await page.locator('.technology-view canvas').waitFor({timeout:30000});await page.waitForFunction(()=>document.querySelector('.technology-view .model-ready'))
 await shot('1440-technology',false)
 await page.getByRole('button',{name:'完整封装',exact:true}).click();await page.getByRole('button',{name:'跟随滚动',exact:true}).click()
 await page.setViewportSize({width:390,height:844});await page.reload();await page.locator('.technology-view').scrollIntoViewIfNeeded();await page.getByRole('button',{name:'开启 3D',exact:false}).click();await page.locator('.technology-view canvas').waitFor();await shot('390-technology',false);await page.getByRole('button',{name:'关闭 3D',exact:false}).click();assert.equal(await page.locator('.technology-view canvas').count(),0)
 report.checks.push('Product/app selection, desktop real WebGL, expand/reset, mobile 3D on/off, reduced-motion static fallback')
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto(base+'/products/emmc');await page.getByRole('link',{name:'咨询产品与样品',exact:false}).click();assert.ok((await page.getByLabel('项目需求',{exact:true}).inputValue()).includes('咨询产品'))
 await page.getByRole('button',{name:'提交需求',exact:false}).click();assert.equal(await page.locator('.inquiry-form').evaluate(el=>(el as HTMLFormElement).checkValidity()),false)
 await page.getByLabel('公司名称',{exact:true}).fill(`UIUX 验收 ${stamp}`);await page.getByLabel('联系人',{exact:true}).fill('engineer');await page.getByLabel('电子邮箱',{exact:true}).fill(email);await page.getByLabel('应用领域',{exact:true}).selectOption('industrial');await page.getByLabel('项目需求',{exact:true}).fill('采购量 1000，计划 Q1 量产，UIUX 改版回归验证。');await page.locator('input[name=consent]').check()
 await page.route('**/api/lead',route=>route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({error:'测试服务暂时不可用，请重试。'})}));await page.getByRole('button',{name:'提交需求',exact:false}).click();await page.locator('.inquiry-form').getByRole('alert').waitFor();assert.equal(await page.getByLabel('电子邮箱',{exact:true}).inputValue(),email);await page.unroute('**/api/lead')
 await page.getByRole('button',{name:'提交需求',exact:false}).click();await page.getByRole('status').waitFor();const lead=(await payload.find({collection:'leads',where:{email:{equals:email}}})).docs[0];assert.ok(lead);leadID=lead.id;assert.equal(lead.bantScore,100);assert.equal(lead.status,'new');assert.equal(await page.getByRole('button',{name:'已提交',exact:true}).isDisabled(),true)
 report.checks.push('Product prefill, invalid input, simulated 503 retains data, real inquiry persisted, BANT=100, disabled after success')
 for(const c of ['leads','users','analytics'])assert.ok([401,403].includes((await fetch(base+'/api/'+c)).status))
 const admin=await payload.create({collection:'users',data:{email:`admin-${email}`,password,role:'admin'}});users.push(admin.id)
 const sales=await payload.create({collection:'users',data:{email:`sales-${email}`,password,role:'sales'}});users.push(sales.id)
 const login=await fetch(base+'/api/users/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:sales.email,password})});const {token}=await login.json();assert.ok(token)
 assert.ok([401,403].includes((await fetch(base+'/api/leads/'+lead.id,{method:'DELETE',headers:{Authorization:`JWT ${token}`}})).status))
 await page.setViewportSize({width:1440,height:900});await page.goto(base+'/admin/login?manual=1');await page.locator('input[name=email]').fill(admin.email);await page.locator('input[name=password]').fill(password);await page.locator('button[type=submit]').click();await page.waitForURL(base+'/admin')
 await page.goto(base+'/admin/pipeline');await page.getByLabel(lead.companyName+' 销售阶段',{exact:true}).selectOption('tech_review');await page.waitForFunction(()=>!document.querySelector('select:disabled'));const updated=await payload.findByID({collection:'leads',id:lead.id});assert.equal(updated.status,'tech_review');assert.equal(updated.bantScore,100);assert.equal(updated.stageHistory?.at(-1)?.status,'tech_review')
 await page.goto(base+'/admin/collections/leads/'+lead.id);await page.locator('input[name=companyName]').waitFor();assert.equal(await page.locator('link[href*="/templates/"]').count(),0)
 report.checks.push('Public access denied, sales delete denied, admin login/edit flow, pipeline stage persists without changing score, admin CSS isolation')
 const hashes=JSON.parse(await fs.readFile('backups/ui-before-uiux-pro-max-20260926/preserved-hashes.json','utf8').then(s=>s.replace(/^\uFEFF/,'')))
 const {createHash}=await import('node:crypto')
 for(const row of hashes)assert.equal(createHash('sha256').update(await fs.readFile(row.Path)).digest('hex').toUpperCase(),row.Hash,row.Path)
 report.checks.push('Legacy default/minimal sources and GLB files unchanged (SHA256)')
 assert.deepEqual(errors,[])
 console.log('PASS',JSON.stringify(report.checks,null,2))
}finally{
 if(!leadID){const existing=(await payload.find({collection:'leads',where:{email:{equals:email}}})).docs[0];leadID=existing?.id}
 if(leadID)await payload.delete({collection:'leads',id:leadID})
 for(const id of users.reverse())await payload.delete({collection:'users',id})
 await browser.close()
 for(const session of sessions)await payload.delete({collection:'analytics',where:{session:{equals:session}}})
 await fs.writeFile(out+'/report.json',JSON.stringify(report,null,2))
 await payload.destroy()
}
process.exit(0)
