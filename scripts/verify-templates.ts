import nextEnv from '@next/env'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
nextEnv.loadEnvConfig(process.cwd())
const base=process.env.TEST_BASE_URL||'http://127.0.0.1:3100'
assert.ok(['localhost','127.0.0.1','[::1]'].includes(new URL(base).hostname))
const {getPayload}=await import('payload'),{default:config}=await import('../payload.config')
const p=await getPayload({config}),original=await p.findGlobal({slug:'theme-config'})
const stamp=crypto.randomUUID(),email=`template-${stamp}@example.com`,password=crypto.randomUUID()+'Aa1!'
let userID:number|undefined,browser
const sessions=new Set<string>(),createdLeads:number[]=[]
async function snapshot(){
 const result:Record<string,unknown>={settings:await p.findGlobal({slug:'site-settings'})}
 for(const collection of ['products','applications','news','media','leads','users'] as const){
  let page=1,more=true;const docs:unknown[]=[]
  while(more){const batch=await p.find({collection,depth:0,limit:500,page,sort:'id',...(collection==='users'&&userID?{where:{id:{not_equals:userID}}}:{})});docs.push(...batch.docs);more=batch.hasNextPage;page++}
  result[collection]=docs
 }
 return result
}
try{
 const user=await p.create({collection:'users',data:{email,password,role:'admin'}});userID=user.id
 const before=await snapshot()
 browser=await chromium.launch({channel:'chrome',headless:true})
 const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'}),errors:string[]=[]
 page.on('pageerror',error=>errors.push(error.message))
 page.on('request',request=>{if(new URL(request.url()).pathname==='/api/analytics'){try{const event=request.postDataJSON();if(event?.session)sessions.add(event.session)}catch{}}})
 await page.goto(base+'/admin/login?manual=1');await page.locator('input[name=email]').fill(email);await page.locator('input[name=password]').fill(password);await page.locator('button[type=submit]').click();await page.waitForURL(base+'/admin')
 for(const id of ['default','minimal','dark-tech'] as const){
  assert.equal((await page.request.post(base+'/api/globals/theme-config',{data:{activeTemplate:id}})).status(),200)
  const saved=await p.findGlobal({slug:'theme-config'})
  for(const field of ['primaryColor','accentColor','fontFamily','heroStyle','enable3D'] as const)assert.equal(saved[field],original[field])
  for(const route of ['/','/products','/products/emmc','/applications','/applications/industrial','/blog','/blog/storage-selection','/inquiry','/about','/privacy']){
   assert.equal((await page.goto(base+route))?.status(),200)
   assert.equal(await page.locator('body').getAttribute('data-template'),id)
   assert.equal(await page.locator('link[rel=stylesheet][href*="/templates/"]').count(),1)
   assert.ok((await page.locator('link[rel=stylesheet][href*="/templates/"]').getAttribute('href'))?.includes(`/templates/${id}/`))
   assert.equal(await page.locator('body').evaluate(el=>el.scrollWidth<=innerWidth),true,`${id} ${route}`)
  }
  await page.goto(base+'/products?category=UFS');assert.equal(await page.locator('.catalog-item').count(),1)
  await page.goto(base+'/products/emmc');await page.getByRole('link',{name:'咨询产品与样品'}).click()
  assert.ok((await page.getByLabel('项目需求',{exact:true}).inputValue()).length>0)
  await page.getByLabel('公司名称',{exact:true}).fill(`模板验证 ${id}`)
  await page.getByLabel('联系人',{exact:true}).fill('engineer')
  await page.getByLabel('电子邮箱',{exact:true}).fill(`${id}-${email}`)
  await page.getByLabel('应用领域',{exact:true}).selectOption('industrial')
  await page.getByLabel('项目需求',{exact:true}).fill('采购量 1000，计划 Q1 量产，模板切换验证。')
  await page.locator('input[name=consent]').check();await page.getByRole('button',{name:'提交需求'}).click();await page.getByRole('status').waitFor()
  const lead=(await p.find({collection:'leads',where:{email:{equals:`${id}-${email}`}}})).docs[0]
  assert.ok(lead);createdLeads.push(lead.id);assert.equal(lead.bantScore,100);assert.equal(lead.status,'new')
  await p.delete({collection:'leads',id:lead.id});createdLeads.pop()
  for(const [size,width,height] of [['desktop',1440,1000],['mobile',390,844]] as const){
   await page.setViewportSize({width,height})
   for(const route of ['/','/products','/inquiry']){
    await page.goto(base+route)
    assert.equal(await page.locator('body').evaluate(el=>el.scrollWidth<=innerWidth),true)
    await page.screenshot({path:`docs/verification/template-${id}-${size}-${route==='/'?'home':route.slice(1)}.png`,fullPage:true})
    if(size==='mobile'&&route==='/'){
     await page.getByRole('button',{name:'打开菜单'}).click()
     await page.locator('header nav').getByRole('link',{name:'产品中心'}).click()
     await page.waitForURL(base+'/products')
    }
   }
  }
  await page.setViewportSize({width:1440,height:1000})
  assert.deepEqual(await snapshot(),before,`Business data changed after ${id}`)
 }
 await page.request.post(base+'/api/globals/theme-config',{data:{activeTemplate:'automotive'}})
 await page.goto(base+'/');assert.equal(await page.locator('body').getAttribute('data-template'),'default')
 await page.goto(base+'/products/template-missing');assert.equal(await page.getByRole('heading',{name:'这个页面暂时找不到。'}).count(),1)
 await page.goto(base+'/admin/collections/leads');await page.locator('.table').waitFor()
 assert.equal(await page.locator('link[href*="/templates/"]').count(),0)
 assert.deepEqual(await snapshot(),before)
 assert.deepEqual(errors,[])
 console.log('PASS: three templates, independent CSS, 10 routes, responsive screenshots, product prefill/filter, real inquiry+BANT, legacy fallback, admin CSS isolation, unchanged business data.')
}finally{
 await browser?.close()
 await p.updateGlobal({slug:'theme-config',data:{activeTemplate:original.activeTemplate}})
 for(const id of createdLeads)await p.delete({collection:'leads',id})
 // Catch any submission that succeeded before a later assertion failed.
 await p.delete({collection:'leads',where:{email:{in:[`default-${email}`,`minimal-${email}`,`dark-tech-${email}`]}}})
 for(const session of sessions)await p.delete({collection:'analytics',where:{session:{equals:session}}})
 if(userID!==undefined)await p.delete({collection:'users',id:userID})
 await p.destroy()
}
process.exit(0)


