import nextEnv from '@next/env'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'

nextEnv.loadEnvConfig(process.cwd())
const BASE='http://127.0.0.1:3100'
const email=process.env.LOCAL_TEST_EMAIL
const password=process.env.LOCAL_TEST_PASSWORD
assert.ok(BASE.startsWith('http://127.0.0.1'),'只允许验证本地实例')
assert.ok(email&&password,'需要 LOCAL_TEST_EMAIL / LOCAL_TEST_PASSWORD')
const browser=await chromium.launch({headless:true,channel:'msedge'})
const context=await browser.newContext({viewport:{width:1440,height:900},locale:'zh-CN'})
const page=await context.newPage()
const errors:string[]=[]
page.on('pageerror',error=>errors.push(error.message))

await page.goto(`${BASE}/products/selection`,{waitUntil:'networkidle'})
const trigger=page.locator('.sc-detail-actions button').filter({hasText:'申请样品'}).first()
await trigger.click()
const dialog=page.locator('dialog.sc-modal-backdrop[open]')
await dialog.waitFor()
assert.equal(await dialog.evaluate(el=>el.contains(document.activeElement)),true,'弹窗打开后焦点必须进入弹窗')
for(let index=0;index<24;index++){
 await page.keyboard.press('Tab')
 const trapped=await dialog.evaluate(el=>el.contains(document.activeElement))
 assert.equal(trapped,true,`第 ${index+1} 次 Tab 不得离开弹窗`)
}
assert.equal(await page.evaluate(()=>document.body.style.overflow),'hidden')
await page.keyboard.press('Escape')
await dialog.waitFor({state:'hidden'})
assert.equal(await trigger.evaluate(el=>el===document.activeElement),true)
assert.notEqual(await page.evaluate(()=>document.body.style.overflow),'hidden')
await page.screenshot({path:'scratch/ui-review/fixed-selection-desktop.png',fullPage:true})

await page.goto(`${BASE}/__ui_remediation_missing_page__`,{waitUntil:'networkidle'})
assert.equal(await page.locator('h1').innerText(),'这个页面暂时找不到。')
assert.equal((await page.title()).length>0,true)

const mediaPage=await context.newPage()
mediaPage.on('pageerror',error=>errors.push(error.message))
await mediaPage.setViewportSize({width:390,height:844})
const mediaRequests:string[]=[]
mediaPage.on('request',request=>mediaRequests.push(request.url()))
await mediaPage.goto(`${BASE}/`,{waitUntil:'networkidle'})
const heroImage=mediaPage.locator('img[data-hero-poster]').first()
await heroImage.waitFor()
assert.match(await heroImage.getAttribute('srcset')||'',/\/_next\/image/, 'Hero 必须生成响应式图片候选')
assert.ok(mediaRequests.some(url=>url.includes('/_next/image')),'移动端必须实际请求优化图片')
assert.equal(mediaRequests.some(url=>/\/(?:api\/media\/file|videos\/sy\.webp)/.test(new URL(url).pathname)),false,'移动端不得绕过优化器下载桌面原图')
const footerVideo=mediaPage.locator('#footer-bg-video')
assert.equal(await footerVideo.count(),1,'页面只能渲染一个页脚视频节点')
assert.equal(await footerVideo.getAttribute('src'),null,'页脚视频进入视口前不得绑定 src')
assert.equal(await footerVideo.getAttribute('preload'),'none')
assert.equal(mediaRequests.some(url=>new URL(url).pathname.endsWith('/videos/footer-bg.mp4')),false,'页脚视频离屏时不得请求 MP4')
await mediaPage.locator('footer.ts-site-footer').scrollIntoViewIfNeeded()
await mediaPage.waitForFunction(()=>{const video=document.querySelector<HTMLVideoElement>('#footer-bg-video');return !!video?.currentSrc})
assert.ok(mediaRequests.some(url=>new URL(url).pathname.endsWith('/videos/footer-bg.mp4')),'页脚进入视口后必须加载视频')
await mediaPage.close()

const catalogPage=await context.newPage()
catalogPage.on('pageerror',error=>errors.push(error.message))
await catalogPage.setViewportSize({width:390,height:844})
await catalogPage.goto(`${BASE}/products/catalog`,{waitUntil:'networkidle'})
const catalogRows=catalogPage.locator('.spec-catalog-table tbody tr')
assert.ok(await catalogRows.count()>0,'目录必须有已发布型号')
assert.ok(await catalogRows.count()<=20,'目录每页最多渲染 20 行')
assert.equal(await catalogPage.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true,'390px 目录不得整页横向溢出')
const toolbar=catalogPage.locator('.spec-catalog-toolbar')
assert.equal(await toolbar.evaluate(element=>getComputedStyle(element).position),'sticky')
await catalogPage.locator('.spec-catalog-tablewrap').first().scrollIntoViewIfNeeded()
const toolbarBox=await toolbar.boundingBox()
assert.ok(toolbarBox&&toolbarBox.y>=63&&toolbarBox.y<100,'移动端目录工具条必须吸顶')
const nextPage=catalogPage.getByRole('button',{name:'下一页',exact:true})
if(await nextPage.count()){
 const firstModel=await catalogRows.first().innerText()
 await nextPage.click()
 assert.notEqual(await catalogRows.first().innerText(),firstModel,'下一页必须切换到不同型号')
 await catalogPage.getByRole('button',{name:'上一页',exact:true}).click()
}
const seriesTabs=catalogPage.locator('.spec-catalog-tabs button')
if(await seriesTabs.count()>2){
 await seriesTabs.nth(1).click()
 await catalogPage.locator('.spec-catalog-table tbody input[type=checkbox]').first().check()
 await seriesTabs.nth(2).click()
 await catalogPage.locator('.spec-catalog-table tbody input[type=checkbox]').first().check()
 const compare=catalogPage.locator('.spec-compare')
 await compare.waitFor()
 assert.ok(await compare.locator('thead th').count()>=3,'跨系列对比必须同时显示所选型号')
 const compareWrap=compare.locator('.spec-catalog-tablewrap').first()
 await compareWrap.waitFor()
 assert.equal(await compareWrap.evaluate(element=>element.scrollWidth>element.clientWidth&&['auto','scroll'].includes(getComputedStyle(element).overflowX)),true,'对比表必须在自身容器内横向滚动')
 assert.equal(await catalogPage.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true,'跨系列对比不得撑宽整个页面')
}
await catalogPage.screenshot({path:'scratch/ui-review/fixed-catalog-mobile.png',fullPage:true})
await catalogPage.close()

await page.goto(`${BASE}/admin/login`,{waitUntil:'networkidle'})
if(new URL(page.url()).pathname==='/admin/login'){
 await page.locator('input[name=email]').fill(email)
 await page.locator('input[name=password]').fill(password)
 await page.locator('button[type=submit]').click()
}
await page.waitForURL(`${BASE}/admin`,{timeout:60000})
await page.goto(`${BASE}/admin/builder`,{waitUntil:'networkidle'})
const builderFrame=page.locator('iframe.ic-canvas-iframe')
await builderFrame.waitFor({timeout:60000})
const sandbox=(await builderFrame.getAttribute('sandbox')||'').split(/\s+/)
for(const permission of ['allow-scripts','allow-same-origin','allow-modals','allow-downloads'])assert.ok(sandbox.includes(permission),`搭建器 iframe 缺少 ${permission}`)
for(const permission of ['allow-top-navigation','allow-top-navigation-by-user-activation','allow-popups','allow-forms'])assert.equal(sandbox.includes(permission),false,`搭建器 iframe 不应开放 ${permission}`)

await page.goto(`${BASE}/admin`,{waitUntil:'networkidle'})
await page.locator('.ic-nav-shell').waitFor()
const expectedCollections=['users','teams','leads','products','cross-brand-parts','part-records','part-queries','series','media','videos','documents','document-requests','applications','analytics','quotes','samples','orders','payments','follow-ups','campaigns','expenses','business-files','posts']
const linkedCollections=new Set<string>()
const groupHeaders=page.locator('.ic-nav-group-header')
for(let index=0;index<await groupHeaders.count();index++){
 const header=groupHeaders.nth(index)
 const expanded=await header.getAttribute('aria-expanded')
 const controls=await header.getAttribute('aria-controls')
 assert.ok(controls&&expanded!==null,'后台手风琴必须暴露 aria-expanded 与 aria-controls')
 if(expanded!=='true')await header.click()
 const region=page.locator(`#${controls}`)
 await region.waitFor()
 for(const href of await region.locator('a[href*="/admin/collections/"]').evaluateAll(links=>links.map(link=>link.getAttribute('href')||''))){
  linkedCollections.add(href.split('/').pop()||'')
 }
}
for(const collection of expectedCollections)assert.ok(linkedCollections.has(collection),`后台缺少集合入口 ${collection}`)
assert.equal(await page.getByRole('button',{name:'收起菜单'}).getAttribute('aria-expanded'),'true')
await page.setViewportSize({width:390,height:844})
await page.goto(`${BASE}/admin/globals/site-builder`,{waitUntil:'networkidle'})
await page.locator('.global-edit--site-builder').waitFor({timeout:60000})
assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true,'390px 后台不得整页横向溢出')
const save=page.getByRole('button',{name:'保存草稿'})
const publish=page.getByRole('button',{name:'发布修改'})
for(const button of [save,publish]){
 const box=await button.boundingBox()
 assert.ok(box&&box.x>=0&&box.x+box.width<=390&&box.y>=0&&box.y+box.height<=844,'保存与发布必须完整可达')
}
const navToggle=page.getByRole('button',{name:'打开导航'})
await navToggle.click()
await page.locator('.nav--nav-open').waitFor()
await page.screenshot({path:'scratch/ui-review/fixed-admin-builder-mobile.png',fullPage:true})
assert.deepEqual(errors,[])
console.log('PASS 弹窗初始焦点、24 次 Tab 陷阱、Escape 焦点恢复与滚动恢复')
console.log('PASS 前台缺失 URL 显示中文 404')
console.log('PASS 390px 后台编辑页无横向溢出、保存/发布可达与导航展开')
console.log('PASS Hero 移动端使用响应式优化图，页脚视频离屏不加载、入视口后加载')
console.log('PASS 移动目录吸顶工具、20 行分页与跨系列对比')
console.log('PASS iframe 最小 sandbox、后台 23 个集合入口与手风琴 ARIA')
await browser.close()
