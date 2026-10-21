import nextEnv from '@next/env'
import {chromium} from 'playwright'
import {verifyBusiness} from './verify-business'
import {richText} from '../lib/lead'
nextEnv.loadEnvConfig(process.cwd())
const {getPayload}=await import('payload'),{default:config}=await import('../payload.config')
const p=await getPayload({config}),base='http://127.0.0.1:3100',stamp=crypto.randomUUID(),password=crypto.randomUUID()+'Aa1!'
const users:number[]=[];let leadID:number|undefined;let browser
try{
 const admin=await p.create({collection:'users',data:{email:`release-admin-${stamp}@example.com`,password,role:'admin'}});users.push(admin.id)
 const sales=await p.create({collection:'users',data:{email:`release-sales-${stamp}@example.com`,password,role:'sales'}});users.push(sales.id)
 const lead=await p.create({collection:'leads',data:{status:'new',companyName:`发布验收 ${stamp}`,contactName:'engineer',email:`release-${stamp}@example.com`,application:'industrial',requirement:richText('采购量 1000，计划 Q1 量产。')}});leadID=lead.id
 browser=await chromium.launch({channel:'chrome',headless:true});const page=await browser.newPage({viewport:{width:1440,height:1000}})
 await page.goto(base+'/admin/login?manual=1');await page.locator('input[name=email]').fill(admin.email);await page.locator('input[name=password]').fill(password);await page.locator('button[type=submit]').click();await page.waitForURL(base+'/admin')
 await verifyBusiness(page,p,base,lead.id,sales.id,password)
 console.log('PASS release business flow')
}finally{await browser?.close();if(leadID)await p.delete({collection:'leads',id:leadID});for(const id of users.reverse())await p.delete({collection:'users',id});await p.destroy()}
process.exit(0)


