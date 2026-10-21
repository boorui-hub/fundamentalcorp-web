import nextEnv from '@next/env'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
nextEnv.loadEnvConfig(process.cwd())
const {getPayload}=await import('payload'),{default:config}=await import('../payload.config')
const {default:sitemap}=await import('../app/sitemap')
const {productMetadata,jsonLD}=await import('../lib/seo')
const p=await getPayload({config}),base='http://127.0.0.1:3100',stamp=crypto.randomUUID(),password=crypto.randomUUID()+'Aa1!'
let userID:number|undefined,productID:number|undefined,mediaID:number|undefined,browser
try{const user=await p.create({collection:'users',data:{email:`seo-${stamp}@example.com`,password,role:'admin'}});userID=user.id
const d=await p.create({collection:'products',data:{publicationStatus:'draft',name:'发布验收产品',slug:`seo-${stamp}`,category:'UFS',seoTitle:'独立搜索标题',seoDescription:'产品搜索摘要验证',isSample:false}});productID=d.id;assert.equal(d.publicationStatus,'draft')
assert.equal((await fetch(`${base}/products/${d.slug}`)).status,404);const publicAPI=await fetch(`${base}/api/products/${d.id}`);assert.ok([403,404].includes(publicAPI.status));assert.ok((await fetch(base+`/preview/products/${d.id}`)).url.endsWith('/admin/login'))
browser=await chromium.launch({channel:'chrome',headless:true});const page=await browser.newPage({viewport:{width:1440,height:1000}});await page.goto(base+'/admin/login?manual=1');await page.locator('input[name=email]').fill(user.email);await page.locator('input[name=password]').fill(password);await page.locator('button[type=submit]').click();await page.waitForURL(base+'/admin')
await page.goto(base+`/admin/collections/products/${d.id}`);await page.locator('#field-publicationStatus').waitFor();await page.screenshot({path:'docs/verification/product-publishing-admin.png',fullPage:true})
await page.goto(base+`/preview/products/${d.id}`);assert.equal(await page.getByRole('heading',{name:d.name,exact:true}).count(),1);assert.match(await page.locator('meta[name=robots]').getAttribute('content')||'',/noindex/)
const media=await p.create({collection:'media',data:{alt:'产品主图验收'},filePath:'public/images/chip.png'});mediaID=media.id
const result=await page.request.patch(base+`/api/products/${d.id}`,{data:{publicationStatus:'published',image:media.id}});assert.equal(result.status(),200)
await page.goto(base+`/products/${d.slug}`);assert.match(await page.title(),/独立搜索标题/);assert.equal(await page.locator('meta[name=description]').getAttribute('content'),'产品搜索摘要验证');assert.equal(await page.locator('.detail-image img').getAttribute('alt'),'产品主图验收');assert.equal(JSON.parse(await page.locator('script[type="application/ld+json"]').innerText())['@type'],'Product')
assert.match(await (await fetch(base+'/robots.txt')).text(),/Disallow: \//)
process.env.SITE_URL='https://ic.example.com';assert.ok((await sitemap()).some(e=>e.url.endsWith('/'+d.slug)));assert.equal(productMetadata(d).alternates?.canonical,'https://ic.example.com/products/'+d.slug)
await p.update({collection:'products',id:d.id,data:{noIndex:true}});assert.ok(!(await sitemap()).some(e=>e.url.endsWith('/'+d.slug)))
await p.update({collection:'products',id:d.id,data:{publicationStatus:'draft'}});assert.equal((await fetch(base+`/products/${d.slug}`)).status,404)
assert.ok(!jsonLD({name:'</script><script>alert(1)</script>'}).includes('<'))
console.log('PASS: draft privacy REST/page, authenticated preview, publishing API, image upload, metadata, Product JSON-LD, canonical, sitemap inclusion/exclusion, unpublish, local robots, JSON-LD escaping')
}finally{await browser?.close();if(productID)await p.delete({collection:'products',id:productID});if(mediaID)await p.delete({collection:'media',id:mediaID});if(userID)await p.delete({collection:'users',id:userID});await p.destroy()}
process.exit(0)



