import nextEnv from '@next/env'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {seedTraffic,verifyTraffic} from './verify-traffic'
nextEnv.loadEnvConfig(process.cwd())
const base=process.env.TEST_BASE_URL||'http://127.0.0.1:3000'
assert.ok(['127.0.0.1','localhost','[::1]'].includes(new URL(base).hostname))
const {getPayload}=await import('payload')
const {default:config}=await import('../payload.config')
const p=await getPayload({config})
const session=crypto.randomUUID(),email=`traffic-${session}@example.com`,password=crypto.randomUUID()+'Aa1!'
let userID:number|undefined,browser
try{
 const user=await p.create({collection:'users',data:{email,password,role:'admin'}});userID=user.id
 await seedTraffic(p,session)
 browser=await chromium.launch({channel:'chrome',headless:true})
 const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'})
 await page.goto(base+'/admin/login?manual=1')
 await page.locator('input[name="email"]').fill(email);await page.locator('input[name="password"]').fill(password)
 await page.locator('button[type=submit]').click();await page.waitForURL(base+'/admin')
 await verifyTraffic(page,session)
}finally{
 await browser?.close()
 await p.delete({collection:'analytics',where:{session:{equals:session}}})
 assert.equal((await p.count({collection:'analytics',where:{session:{equals:session}}})).totalDocs,0)
 if(userID!==undefined)await p.delete({collection:'users',id:userID})
 await p.destroy()
}
process.exit(0)

