import nextEnv from '@next/env'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {chromium} from 'playwright'
nextEnv.loadEnvConfig(process.cwd());Object.assign(process.env,{NODE_ENV:'production'})
const {getPayload}=await import('payload');const {default:config}=await import('../payload.config');const p=await getPayload({config})
const base='http://127.0.0.1:3100',stamp='builder-'+Date.now(),folder='docs/verification/builder'
const browser=await chromium.launch({channel:'chrome',headless:true}),context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'}),page=await context.newPage(),publicContext=await browser.newContext(),visitor=await publicContext.newPage()
const original=await p.findGlobal({slug:'site-builder',draft:false,depth:0}),originalDraft=await p.findGlobal({slug:'site-builder',draft:true,depth:0})
const users:number[]=[],checks:string[]=[],errors:string[]=[]
page.on('pageerror',e=>errors.push(e.message));visitor.on('pageerror',e=>errors.push(e.message))
const pass=(message:string)=>{checks.push(message);console.log('PASS',message)}
await fs.mkdir(folder,{recursive:true})
async function save(data:any,draft=false){return p.updateGlobal({slug:'site-builder',draft,data:{...data,_status:draft?'draft':'published'}})}
try{
 for(const role of ['sales','editor'] as const){
  const user=await p.create({collection:'users',data:{email:`${stamp}-${role}@example.com`,password:stamp+'-Pass9!',approved:true,role}});users.push(user.id)
  const login=await publicContext.request.post(base+'/api/users/login',{data:{email:user.email,password:stamp+'-Pass9!'}});assert.equal(login.status(),200)
  const token=(await login.json()).token
  const response=await fetch(base+'/api/globals/site-builder?draft=true',{headers:{Authorization:`JWT ${token}`}})
  assert.equal(response.status,role==='editor'?200:403)
  if(role==='sales'){
   assert.equal((await fetch(base+'/api/site-preview',{headers:{Authorization:`JWT ${token}`},redirect:'manual'})).status,403)
   await assert.rejects(()=>p.updateGlobal({slug:'site-builder',user:{...user,collection:'users'},overrideAccess:false,data:{enabled:false}}))
  }
 }
 await publicContext.clearCookies()
 for(const route of ['/api/globals/site-builder','/api/globals/site-builder?draft=true','/api/globals/site-builder/versions','/api/site-preview'])assert.ok([401,403].includes((await fetch(base+route,{redirect:'manual'})).status),route)
 pass('Only editors/admins read designs and versions, edit or enter preview')
 const candidate={...original,enabled:true,template:'dark-tech',customNavigation:true,navigation:[{label:'解决方案',url:'/applications',children:[{label:'汽车存储',url:'/applications/smart-car'}]},{label:'质量信息',url:'/#quality'}],customStyles:true,styles:{primary:'#164b8a',accent:'#c99832',background:'#f8fafc',fontSize:17,headingScale:'normal',contentWidth:1200,sectionSpacing:64,font:'sans'},layout:[{blockType:'hero',title:'方寸之间，',subtitle:'承载无限可能。',enabled:true},{blockType:'text',blockName:'质量信息',anchor:'quality',title:stamp,text:'用于验证区块编排的临时内容。',enabled:true,tone:'muted',spacing:'normal',alignment:'left'},{blockType:'cta',title:'讨论项目需求',enabled:true}]}
 await save(candidate,true)
 assert.notEqual((await p.findGlobal({slug:'site-builder',draft:false,depth:0})).layout?.[1]?.title,stamp)
 await visitor.goto(base);assert.ok(!(await visitor.locator('body').innerText()).includes(stamp))
 pass('Saving draft leaves published homepage unchanged')
 await page.goto(base+'/admin/login');await page.waitForURL(base+'/admin');await page.goto(base+'/admin/globals/site-builder')
 await page.getByText('模板与样式',{exact:true}).click();await page.getByLabel('正文字号（px）').fill('18')
 await page.locator('button.save-draft').click();await page.waitForFunction(()=>document.body.innerText.includes('成功'))
 assert.equal((await p.findGlobal({slug:'site-builder',draft:true,depth:0})).styles?.fontSize,18)
 await page.screenshot({path:folder+'/editor-styles-desktop.png',fullPage:true})
 pass('CMS style editing and Save Draft button persist changes')
 await page.goto(base+'/api/site-preview');await page.waitForURL(base+'/');await page.getByRole('heading',{name:stamp,exact:true}).waitFor()
 assert.equal(await page.locator('body').evaluate(el=>getComputedStyle(el).fontSize),'18px')
 assert.match(await page.locator('meta[name=robots]').getAttribute('content')||'',/noindex/)
 await page.locator('summary').filter({hasText:'解决方案'}).click();await page.getByRole('link',{name:'汽车存储',exact:true}).waitFor()
 await page.locator('summary').filter({hasText:'解决方案'}).press('Escape');assert.equal(await page.locator('details[open]').count(),0)
 for(const width of [1440,390]){
  await page.setViewportSize({width,height:900});await page.goto(base+'/');await page.getByRole('heading',{name:stamp,exact:true}).waitFor()
  if(width===390){await page.getByRole('button',{name:'打开菜单',exact:true}).click();await page.locator('summary').filter({hasText:'解决方案'}).click();await page.getByRole('link',{name:'汽车存储',exact:true}).waitFor()}
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  await page.screenshot({path:`${folder}/preview-${width}.png`,fullPage:true})
 }
 pass('Authenticated preview renders draft, styles, responsive dropdown and keyboard dismissal')
 await page.setViewportSize({width:1440,height:1000});await page.goto(base+'/admin/globals/site-builder');await page.getByRole('button',{name:/发布更改|发布变更|发布修改|Publish changes/}).first().click()
 await page.waitForFunction(()=>document.body.innerText.includes('成功'))
 await visitor.goto(base+'/');await visitor.getByRole('heading',{name:stamp,exact:true}).waitFor();assert.equal(await visitor.locator('.builder-preview').count(),0)
 pass('CMS Publish makes the saved design visible to anonymous visitors')
 const nextDraft={...candidate,layout:[candidate.layout[0],{...candidate.layout[2],enabled:false},{...candidate.layout[1],title:stamp+'-reordered'}]}
 await save(nextDraft,true);await visitor.reload();assert.ok(!(await visitor.locator('body').innerText()).includes(stamp+'-reordered'))
 await page.goto(base+'/');assert.equal(await page.locator('[data-block]').count(),2);assert.deepEqual(await page.locator('[data-block]').evaluateAll(els=>els.map(e=>e.getAttribute('data-block'))),['hero','text'])
 pass('Further edits and disabled/reordered blocks remain private until publication')
 for(const template of ['default','minimal'] as const){await save({...candidate,template},true);await page.goto(base+'/');await page.getByRole('heading',{name:stamp,exact:true}).waitFor();assert.equal(await page.locator('body').getAttribute('data-template'),template)}
 pass('All three templates support the draft block layout')
 await assert.rejects(()=>save({...candidate,navigation:[{label:'Bad',url:'javascript:alert(1)'}]},true))
 await assert.rejects(()=>save({...candidate,layout:[candidate.layout[1],candidate.layout[0]]},true))
 await assert.rejects(()=>save({...candidate,layout:[candidate.layout[0],candidate.layout[1],candidate.layout[1]]},true))
 pass('Invalid links, misplaced hero and duplicate anchors rejected server-side')
 await page.goto(base+'/api/site-preview?exit=1');await page.waitForURL(base+'/');assert.equal(await page.locator('.builder-preview').count(),0)
 assert.deepEqual(errors,[])
 await fs.writeFile(folder+'/report.json',JSON.stringify({at:new Date().toISOString(),checks,errors},null,2))
}finally{
 await save(original)
 if(originalDraft._status==='draft')await save(originalDraft,true)
 for(const id of users)await p.delete({collection:'users',id})
 await browser.close();await p.destroy()
}
console.log('Builder verification complete; original design restored');process.exit(0)
