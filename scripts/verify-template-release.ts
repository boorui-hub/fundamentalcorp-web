import nextEnv from '@next/env'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {chromium} from 'playwright'

nextEnv.loadEnvConfig(process.cwd())
const base=process.env.TEST_BASE_URL||'http://127.0.0.1:3100'
const url=new URL(base)
assert.ok(['localhost','127.0.0.1','[::1]'].includes(url.hostname),'只允许验证本地实例')
const email=process.env.LOCAL_TEST_EMAIL
const password=process.env.LOCAL_TEST_PASSWORD
assert.ok(email&&password,'需要 LOCAL_TEST_EMAIL / LOCAL_TEST_PASSWORD')

const browser=await chromium.launch({headless:true,channel:'msedge'})
const context=await browser.newContext({viewport:{width:1440,height:900},locale:'zh-CN',reducedMotion:'reduce'})
const page=await context.newPage()
const errors:string[]=[]
const writes:string[]=[]
page.on('pageerror',error=>errors.push(error.message))
page.on('request',request=>{if(request.method()==='POST')writes.push(new URL(request.url()).pathname)})
const ids=['default','minimal','dark-tech','chip-atlas'] as const
const results:Array<{template:string;viewport:string;route:string;status:number}>= []
let originalTemplate:string|undefined

async function setTemplate(id:string){
 const response=await page.request.post(`${base}/api/globals/theme-config`,{data:{activeTemplate:id}})
 assert.equal(response.status(),200,`切换模板 ${id} 失败`)
}

async function verifyRoute(id:string,route:string,width:number,height:number){
 await page.setViewportSize({width,height})
 const response=await page.goto(`${base}${route}`,{waitUntil:'networkidle'})
 assert.equal(response?.status(),200,`${id} ${route} 返回 ${response?.status()}`)
 assert.equal(await page.locator('body').getAttribute('data-template'),id,`${id} ${route} 模板标识错误`)
 assert.equal(await page.locator('h1').first().count(),1,`${id} ${route} 缺少唯一主标题`)
 const stylesheet=page.locator('link[rel=stylesheet][href*="/templates/"]')
 assert.equal(await stylesheet.count(),1,`${id} ${route} 必须只加载一份模板样式`)
 assert.ok((await stylesheet.getAttribute('href'))?.includes(`/templates/${id}/style.css?v=`),`${id} ${route} 样式路径或版本缺失`)
 assert.equal(await page.locator('body').evaluate(element=>element.scrollWidth<=innerWidth),true,`${id} ${route} 在 ${width}px 整页横向溢出`)
 if(route==='/inquiry'){
  const consent=page.locator('form input[name=consent][type=checkbox][required]')
  assert.equal(await consent.count(),1,`${id} 询盘必须提供强制隐私同意`)
  assert.equal(await consent.isChecked(),false,`${id} 隐私同意不得默认勾选`)
 }
 results.push({template:id,viewport:`${width}x${height}`,route,status:response?.status()||0})
}

try{
 await page.goto(`${base}/admin/login?manual=1`,{waitUntil:'networkidle'})
 await page.locator('input[name=email]').fill(email)
 await page.locator('input[name=password]').fill(password)
 await page.locator('button[type=submit]').click()
 await page.waitForURL(`${base}/admin`,{timeout:60000})
 const themeResponse=await page.request.get(`${base}/api/globals/theme-config`)
 assert.equal(themeResponse.status(),200,'无法读取本地主题配置')
 originalTemplate=(await themeResponse.json()).activeTemplate
 assert.ok(originalTemplate,'本地主题配置缺少 activeTemplate')
 const productsResponse=await page.request.get(`${base}/api/products?limit=1&depth=1&where[publicationStatus][equals]=published`)
 assert.equal(productsResponse.status(),200,'无法读取本地已发布产品')
 const product=(await productsResponse.json()).docs?.[0]
 assert.ok(product?.slug,'本地没有可用于关键路径验证的已发布产品')
 const productRoute=`/products/${product.slug}`
 const routes=['/','/products',productRoute,'/applications','/blog','/inquiry','/about','/privacy','/cookie-policy']
 const mobileRoutes=['/','/products',productRoute,'/inquiry','/cookie-policy']
 await fs.mkdir('scratch/ui-review',{recursive:true})

 for(const id of ids){
  await setTemplate(id)
  for(const route of routes)await verifyRoute(id,route,1440,900)
  for(const route of mobileRoutes)await verifyRoute(id,route,390,844)
  if(id==='dark-tech'){
   await verifyRoute(id,'/products/selection',390,844)
   await verifyRoute(id,'/documents',390,844)
  }
  if(id==='chip-atlas'){
   await page.goto(`${base}${productRoute}`,{waitUntil:'networkidle'})
   const productText=await page.locator('.product-detail-page').innerText()
   assert.doesNotMatch(productText,/二维码|IC Storage QR|全球主流SoC平台|全流程自主固件|平台认证支持/)
   assert.equal(await page.locator('.pro-main-card img').count(),1,'芯片产品页必须显示当前型号或明确标注的通用示意图')
  }
  await page.setViewportSize({width:1440,height:900})
  await page.goto(`${base}/`,{waitUntil:'networkidle'})
  await page.screenshot({path:`scratch/ui-review/template-release-${id}-desktop.png`,fullPage:true})
  await page.setViewportSize({width:390,height:844})
  await page.goto(`${base}/`,{waitUntil:'networkidle'})
  await page.screenshot({path:`scratch/ui-review/template-release-${id}-mobile.png`,fullPage:true})
 }
 assert.deepEqual(errors,[])
 assert.equal(writes.includes('/api/lead'),false,'模板发布验收不得提交询盘')
 await fs.writeFile('scratch/ui-review/template-release.json',JSON.stringify({base,checkedAt:new Date().toISOString(),routes:results,pageErrors:errors,leadSubmissions:0},null,2))
 console.log(`PASS 四套模板、${results.length} 个桌面/移动关键路径、独立样式版本、显式隐私同意、无横向溢出、无询盘写入。`)
}finally{
 if(originalTemplate)await setTemplate(originalTemplate)
 await browser.close()
}
