import assert from 'node:assert/strict'
import type {Payload} from 'payload'
import type {Page} from 'playwright'

export async function seedTraffic(p:Payload,session:string){
 // More than one dashboard query page, including a zero-valued performance sample.
 for(let index=0;index<505;index++)await p.create({collection:'analytics',data:{name:'pageview',path:'/verify-traffic',source:session,session}})
 await p.create({collection:'analytics',data:{name:'CLS',value:0,path:'/verify-traffic',source:session,session}})
}

export async function verifyTraffic(page:Page,session:string){
 const panel=page.getByRole('region',{name:'网站访问分析'})
 await panel.getByRole('heading',{name:'每日浏览量'}).waitFor()
 const source=panel.locator('.ic-metric-row').filter({hasText:session})
 assert.match(await source.innerText(),/505 次/)
 assert.match(await panel.locator('.ic-metric-row').filter({hasText:'/verify-traffic'}).innerText(),/505 次/)
 await panel.locator('summary').click()
 assert.ok(await panel.locator('.ic-traffic__daily time').count()>=28)
 assert.equal(await panel.locator('.ic-traffic__vitals>div').count(),5)
 await page.waitForFunction(()=>{const rect=document.querySelector('.ic-traffic')!.getBoundingClientRect();return rect.left>=0&&rect.right<=window.innerWidth})
 await page.evaluate(()=>window.scrollTo(0,0))
 await page.screenshot({path:'docs/verification/traffic-desktop.png',fullPage:true})
 await page.setViewportSize({width:390,height:844})
 await page.locator('.nav--nav-open').waitFor({state:'hidden'})
 await page.waitForFunction(()=>document.querySelector('.ic-workspace')!.getBoundingClientRect().left<20)
 assert.equal(await page.locator('body').evaluate(el=>el.scrollWidth<=window.innerWidth),true)
 await panel.screenshot({path:'docs/verification/traffic-mobile.png',animations:'disabled'})
 await page.setViewportSize({width:1440,height:1000})
 console.log('PASS: dashboard aggregates >500 traffic events, source/page counts, daily details, performance samples and responsive traffic panel.')
}


